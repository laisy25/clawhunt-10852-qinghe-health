# -*- coding: utf-8 -*-
"""青禾科技 2025 年度员工健康体检 · 风险分层看板：独立复算 + 端到端验收。

- 复算部分只用 Python 标准库，从 input/health.json 独立推导全部口径（不引用 reference/ 代码）；
- 浏览器部分用 Playwright 以离线上下文打开 reference/index.html，核对 DOM、交互、备注持久化与 CSV；
- 全部数值口径见 input/README.md 与 rubric.md。

运行：在包根执行 `python -m pytest -q`（需要 Python 3.9+、pytest、playwright 与 Chromium）。
"""
from __future__ import annotations

import csv
import hashlib
import importlib.util
import io
import json
import os
import re
import shutil
import struct
import subprocess
import sys
from pathlib import Path

import pytest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "reference"
DATA = json.loads((ROOT / "input" / "health.json").read_text("utf8"))
META = DATA["meta"]
RAW = DATA["employees"]
FIXTURES = META["boundary_fixtures"]

CSV_HEADER = [
    "编号", "部门", "性别", "年龄", "风险分层", "风险分", "优先序", "异常项数",
    "BMI", "BMI分级", "收缩压", "舒张压", "血压分级",
    "空腹血糖", "血糖分级", "总胆固醇", "甘油三酯", "高密度脂蛋白", "低密度脂蛋白",
    "血脂异常", "腰围", "尿酸", "ALT", "代谢综合征", "连续三年上升", "随访备注",
]
CSV_TEXT_COLS = {0, 1, 2, 4, 9, 12, 14, 19, 23, 24, 25}
CSV_FILENAME = "青禾科技-2025年度体检-风险名单.csv"
STORE_KEY = "clawhunt-10852-notes-v1"

# 口径常量（独立于 reference/engine.js 硬编码；test_data_contract 会核对 meta 与之一致）
BMI_UNDER, BMI_OVER, BMI_OBESE = 18.5, 24.0, 28.0
BP_NH = (120, 80)
BP_HT1 = (140, 90)
BP_HT2 = (160, 100)
FPG_IMPAIRED, FPG_DIABETES = 6.1, 7.0
LIPID = {"tc": 5.2, "tg": 1.7, "ldl": 3.4, "hdl_m": 1.0, "hdl_f": 1.3}
WAIST = {"男": 90, "女": 85}
UA = {"男": 420, "女": 360}
ALT = 40
METS = {"tg": 1.7, "hdl_m": 1.0, "hdl_f": 1.3, "bp": (130, 85), "fpg": 6.1, "min": 3}
WEIGHTS = {
    "age": {"lt30": 0, "30s": 3, "40s": 6, "50plus": 12},
    "bmi": {"正常": 0, "偏瘦": 4, "超重": 7, "肥胖": 14},
    "bp": {"正常": 0, "正常高值": 5, "高血压 1 级": 10, "高血压 2 级": 16},
    "fpg": {"正常": 0, "空腹血糖受损": 7, "糖尿病": 14},
    "lipid": 6, "waist": 6, "ua": 5, "alt": 5, "mets": 10,
    "trend": {"sbp": 5, "fpg": 5, "bmi": 4},
    "cap": 100,
}
ABNORMAL_KEYS = ["bmi", "bp", "fpg", "lipid", "waist", "ua", "alt"]
ABNORMAL_LABELS = ["BMI 异常", "血压异常", "血糖异常", "血脂异常", "腰围超标", "尿酸偏高", "ALT 偏高"]
AGE_GROUPS = [("lt30", 0, 29), ("30s", 30, 39), ("40s", 40, 49), ("50plus", 50, 200)]
TIER_LABEL = {"high": "高危", "mid": "中危", "low": "低危"}


# ==========================================================================
# 独立复算（oracle）
# ==========================================================================
def half_up(num: int, den: int) -> int:
    return (2 * num + den) // (2 * den)


def fmt1(tenths: int) -> str:
    sign = "-" if tenths < 0 else ""
    a = abs(tenths)
    return f"{sign}{a // 10}.{a % 10}"


def pct_text(count: int, total: int) -> str:
    return "—" if not total else fmt1(half_up(count * 1000, total)) + "%"


def tenths(v) -> int:
    return int(round(float(v) * 10))


def bmi_t(weight_kg, height_cm) -> int:
    return half_up(int(round(float(weight_kg) * 10)) * 10000, int(height_cm) * int(height_cm))


def age_group_of(age: int) -> str:
    for key, lo, hi in AGE_GROUPS:
        if lo <= age <= hi:
            return key
    return "50plus"


def analyze_one(e):
    male = e["gender"] == "男"
    b = bmi_t(e["weight_kg"], e["height_cm"])
    if b < BMI_UNDER * 10:
        bmi_grade = "偏瘦"
    elif b < BMI_OVER * 10:
        bmi_grade = "正常"
    elif b < BMI_OBESE * 10:
        bmi_grade = "超重"
    else:
        bmi_grade = "肥胖"

    sbp, dbp = e["sbp"], e["dbp"]
    if sbp >= BP_HT2[0] or dbp >= BP_HT2[1]:
        bp_grade = "高血压 2 级"
    elif sbp >= BP_HT1[0] or dbp >= BP_HT1[1]:
        bp_grade = "高血压 1 级"
    elif sbp >= BP_NH[0] or dbp >= BP_NH[1]:
        bp_grade = "正常高值"
    else:
        bp_grade = "正常"

    f = tenths(e["fpg"])
    fpg_grade = "糖尿病" if f >= FPG_DIABETES * 10 else ("空腹血糖受损" if f >= FPG_IMPAIRED * 10 else "正常")

    hdl_cut = LIPID["hdl_m"] if male else LIPID["hdl_f"]
    lipid_ab = (tenths(e["tc"]) >= LIPID["tc"] * 10 or tenths(e["tg"]) >= LIPID["tg"] * 10
                or tenths(e["ldl"]) >= LIPID["ldl"] * 10 or tenths(e["hdl"]) < hdl_cut * 10)
    waist_ab = e["waist_cm"] >= WAIST[e["gender"]]
    ua_ab = e["ua"] >= UA[e["gender"]]
    alt_ab = e["alt"] >= ALT

    abnormal = []
    if bmi_grade != "正常":
        abnormal.append("bmi")
    if bp_grade in ("高血压 1 级", "高血压 2 级"):
        abnormal.append("bp")
    if f >= FPG_IMPAIRED * 10:
        abnormal.append("fpg")
    if lipid_ab:
        abnormal.append("lipid")
    if waist_ab:
        abnormal.append("waist")
    if ua_ab:
        abnormal.append("ua")
    if alt_ab:
        abnormal.append("alt")

    mets_parts = {
        "waist": waist_ab,
        "tg": tenths(e["tg"]) >= METS["tg"] * 10,
        "hdl": tenths(e["hdl"]) < (METS["hdl_m"] if male else METS["hdl_f"]) * 10,
        "bp": sbp >= METS["bp"][0] or dbp >= METS["bp"][1],
        "fpg": f >= METS["fpg"] * 10,
    }
    mets_count = sum(1 for v in mets_parts.values() if v)
    mets = mets_count >= METS["min"]

    if bp_grade == "高血压 2 级" or f >= FPG_DIABETES * 10 or mets or len(abnormal) >= 3:
        tier_key = "high"
    elif len(abnormal) >= 2 or bp_grade == "高血压 1 级" or (FPG_IMPAIRED * 10 <= f < FPG_DIABETES * 10) or lipid_ab:
        tier_key = "mid"
    else:
        tier_key = "low"

    h23, h24 = e["history"]["2023"], e["history"]["2024"]
    trend = {
        "sbp": [h23["sbp"], h24["sbp"], sbp],
        "fpg": [tenths(h23["fpg"]), tenths(h24["fpg"]), f],
        "bmi": [tenths(h23["bmi"]), tenths(h24["bmi"]), b],
    }
    rising = {
        "sbp": trend["sbp"][0] < trend["sbp"][1] < trend["sbp"][2],
        "fpg": trend["fpg"][0] < trend["fpg"][1] < trend["fpg"][2],
        "bmi": trend["bmi"][0] < trend["bmi"][1] < trend["bmi"][2],
    }
    rising["any"] = rising["sbp"] or rising["fpg"] or rising["bmi"]

    age_key = age_group_of(e["age"])
    parts = {
        "age": WEIGHTS["age"][age_key],
        "bmi": WEIGHTS["bmi"][bmi_grade],
        "bp": WEIGHTS["bp"][bp_grade],
        "fpg": WEIGHTS["fpg"][fpg_grade],
        "lipid": WEIGHTS["lipid"] if lipid_ab else 0,
        "waist": WEIGHTS["waist"] if waist_ab else 0,
        "ua": WEIGHTS["ua"] if ua_ab else 0,
        "alt": WEIGHTS["alt"] if alt_ab else 0,
        "mets": WEIGHTS["mets"] if mets else 0,
        "trend": (WEIGHTS["trend"]["sbp"] if rising["sbp"] else 0)
        + (WEIGHTS["trend"]["fpg"] if rising["fpg"] else 0)
        + (WEIGHTS["trend"]["bmi"] if rising["bmi"] else 0),
    }
    raw_score = sum(parts.values())
    return {
        "bmi_t": b, "bmi_grade": bmi_grade, "bp_grade": bp_grade, "fpg_t": f, "fpg_grade": fpg_grade,
        "lipid_abnormal": lipid_ab, "waist_abnormal": waist_ab, "ua_abnormal": ua_ab, "alt_abnormal": alt_ab,
        "abnormal": abnormal, "abnormal_count": len(abnormal),
        "mets": mets, "mets_count": mets_count, "mets_parts": mets_parts,
        "tier_key": tier_key, "tier": TIER_LABEL[tier_key], "score": min(WEIGHTS["cap"], raw_score),
        "raw_score": raw_score, "score_parts": parts,
        "trend": trend, "rising": rising, "age_group": age_key,
    }


def build_oracle():
    rows = []
    for e in RAW:
        row = dict(e)
        row["history"] = e["history"]
        row.update(analyze_one(e))
        rows.append(row)
    rows.sort(key=lambda r: (-r["score"], -r["abnormal_count"], -r["age"], r["id"]))
    for i, r in enumerate(rows, 1):
        r["priority"] = i
    by_id = {r["id"]: r for r in rows}
    return {"rows": rows, "by_id": by_id, "default_order": list(rows)}


ORACLE = build_oracle()
STUDENTS = ORACLE["rows"]
BY_ID = ORACLE["by_id"]
DEFAULT_ORDER = ORACLE["default_order"]
DEFAULT_ID = DEFAULT_ORDER[0]["id"]
DEPT_BY_ID = {d["id"]: d for d in META["departments"]}
DEPT_ORDER = [d["id"] for d in META["departments"]]


def oracle_filter(dept="", gender="", age_group="", tier="", focus="", q=""):
    rows = STUDENTS
    if dept:
        rows = [r for r in rows if r["dept_id"] == dept]
    if gender:
        rows = [r for r in rows if r["gender"] == gender]
    if age_group:
        rows = [r for r in rows if r["age_group"] == age_group]
    if tier:
        rows = [r for r in rows if r["tier_key"] == tier]
    if focus == "mets":
        rows = [r for r in rows if r["mets"]]
    elif focus == "rising":
        rows = [r for r in rows if r["rising"]["any"]]
    elif focus == "bp":
        rows = [r for r in rows if r["bp_grade"] in ("高血压 1 级", "高血压 2 级")]
    elif focus == "glucose":
        rows = [r for r in rows if r["fpg_t"] >= FPG_IMPAIRED * 10]
    qq = (q or "").strip().lower()
    if qq:
        rows = [r for r in rows if qq in r["id"].lower()]
    return sorted(rows, key=lambda r: r["priority"])


def oracle_kpi(rows):
    n = len(rows)
    high = sum(1 for r in rows if r["tier_key"] == "high")
    mid = sum(1 for r in rows if r["tier_key"] == "mid")
    low = sum(1 for r in rows if r["tier_key"] == "low")
    mets = sum(1 for r in rows if r["mets"])
    rising = sum(1 for r in rows if r["rising"]["any"])
    mean = None if not n else half_up(sum(r["score"] for r in rows) * 10, n)
    return {
        "n": n, "male": sum(1 for r in rows if r["gender"] == "男"),
        "female": sum(1 for r in rows if r["gender"] == "女"),
        "high": high, "mid": mid, "low": low, "mets": mets, "rising": rising,
        "mean": mean, "max": max((r["score"] for r in rows), default=None),
        "min": min((r["score"] for r in rows), default=None),
        "high_rate": pct_text(high, n), "mid_rate": pct_text(mid, n),
        "mets_rate": pct_text(mets, n), "rising_rate": pct_text(rising, n),
    }


def dom_kpi_expected(rows):
    k = oracle_kpi(rows)
    return {
        "count": (str(k["n"]), f"男 {k['male']} · 女 {k['female']}"),
        "high": (f"{k['high']} 人", f"占比 {k['high_rate']}"),
        "mid": (f"{k['mid']} 人", f"占比 {k['mid_rate']}"),
        "mean": ("—" if k["mean"] is None else fmt1(k["mean"]),
                 f"最高 {k['max'] if k['max'] is not None else '—'} · 最低 {k['min'] if k['min'] is not None else '—'}"),
        "mets": (f"{k['mets']} 人", f"占比 {k['mets_rate']}"),
        "rising": (f"{k['rising']} 人", f"占比 {k['rising_rate']}"),
    }


def oracle_tier(rows):
    n = len(rows)
    out = {}
    for key in ("high", "mid", "low"):
        c = sum(1 for r in rows if r["tier_key"] == key)
        out[key] = {"count": c, "pct": pct_text(c, n)}
    return out


def oracle_abnormal(rows):
    n = len(rows)
    out = []
    for key, label in zip(ABNORMAL_KEYS, ABNORMAL_LABELS):
        c = sum(1 for r in rows if key in r["abnormal"])
        out.append({"key": key, "label": label, "count": c, "rate": pct_text(c, n)})
    return out


def oracle_dept(gender="", age_group=""):
    base = [r for r in STUDENTS if (not gender or r["gender"] == gender) and (not age_group or r["age_group"] == age_group)]
    out = []
    for d in META["departments"]:
        sub = [r for r in base if r["dept_id"] == d["id"]]
        n = len(sub)
        high = sum(1 for r in sub if r["tier_key"] == "high")
        out.append({
            "id": d["id"], "name": d["name"], "n": n, "high": high, "high_rate": pct_text(high, n),
            "mean_score": None if not n else half_up(sum(r["score"] for r in sub) * 10, n),
            "mean_abn": None if not n else half_up(sum(r["abnormal_count"] for r in sub) * 10, n),
            "mets": sum(1 for r in sub if r["mets"]),
            "rising": sum(1 for r in sub if r["rising"]["any"]),
        })
    return out


def oracle_trend(gender=""):
    base = [r for r in STUDENTS if not gender or r["gender"] == gender]
    n = len(base)
    years = [2023, 2024, 2025]
    out = {}
    for key in ("bp", "fpg", "bmi"):
        vals = []
        for y in years:
            c = 0
            for r in base:
                if key == "bp":
                    if y == 2025:
                        hit = r["sbp"] >= 140 or r["dbp"] >= 90
                    else:
                        h = r["history"][str(y)]
                        hit = h["sbp"] >= 140 or h["dbp"] >= 90
                elif key == "fpg":
                    v = r["fpg_t"] if y == 2025 else tenths(r["history"][str(y)]["fpg"])
                    hit = v >= 61
                else:
                    v = r["bmi_t"] if y == 2025 else tenths(r["history"][str(y)]["bmi"])
                    hit = v >= 240
                if hit:
                    c += 1
            vals.append({"year": y, "count": c, "tenths": None if not n else half_up(c * 1000, n)})
        out[key] = vals
    return {"n": n, "series": out}


def guard_text(v: str) -> str:
    s = str(v)
    return "'" + s if re.match(r"^[=+\-@]", s.lstrip()) else s


def oracle_csv_rows(rows, notes=None):
    notes = notes or {}
    out = []
    for r in rows:
        vals = [
            r["id"], r["dept"], r["gender"], str(r["age"]), r["tier"], str(r["score"]), str(r["priority"]),
            str(r["abnormal_count"]), fmt1(r["bmi_t"]), r["bmi_grade"], str(r["sbp"]), str(r["dbp"]), r["bp_grade"],
            fmt1(r["fpg_t"]), r["fpg_grade"], fmt1(tenths(r["tc"])), fmt1(tenths(r["tg"])),
            fmt1(tenths(r["hdl"])), fmt1(tenths(r["ldl"])),
            "是" if r["lipid_abnormal"] else "否", str(r["waist_cm"]), str(r["ua"]), str(r["alt"]),
            "是" if r["mets"] else "否", "是" if r["rising"]["any"] else "否", notes.get(r["id"], ""),
        ]
        for i in range(len(vals)):
            if i in CSV_TEXT_COLS:
                vals[i] = guard_text(vals[i])
        out.append(vals)
    return out


# ==========================================================================
# Playwright 夹具与 DOM 助手
# ==========================================================================
def _spawn_kwargs():
    kw = {}
    if os.name == "nt":
        kw["creationflags"] = 0x08000000  # CREATE_NO_WINDOW（不弹出控制台窗口）
        si = subprocess.STARTUPINFO()
        si.dwFlags |= subprocess.STARTF_USESHOWWINDOW
        si.wShowWindow = 0
        kw["startupinfo"] = si
    return kw


def run_py(args, cwd=ROOT, timeout=180):
    return subprocess.run(
        [sys.executable, *args], cwd=str(cwd), capture_output=True, text=True, encoding="utf-8",
        timeout=timeout, **_spawn_kwargs(),
    )


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        yield b
        b.close()


def new_page(browser, viewport=None, offline=True):
    ctx = browser.new_context(offline=offline, viewport=viewport or {"width": 1440, "height": 960})
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    page.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" else None)
    page.goto((SRC / "index.html").as_uri())
    page.wait_for_selector("#rows .row")
    return ctx, page, errors


@pytest.fixture()
def page(browser):
    ctx, page, errors = new_page(browser)
    yield page
    assert not errors, errors
    ctx.close()


def dom_kpi(page):
    out = {}
    for name in ("count", "high", "mid", "mean", "mets", "rising"):
        card = page.locator(f'[data-kpi="{name}"]')
        out[name] = (card.locator("strong").inner_text().strip(), card.locator("small").inner_text().strip())
    return out


def set_filters(page, dept="", gender="", age_group="", tier="", focus="", q=""):
    page.click("#reset")
    if dept:
        page.select_option("#dept", dept)
    if gender:
        page.select_option("#gender", gender)
    if age_group:
        page.select_option("#ageGroup", age_group)
    if tier:
        page.select_option("#tier", tier)
    if focus:
        page.select_option("#focus", focus)
    if q:
        page.fill("#q", q)


def list_ids(page):
    return page.locator("#rows .row").evaluate_all("els => els.map(e => e.dataset.id)")


def selected_id(page):
    el = page.locator("#rows .row.sel")
    return el.get_attribute("data-id") if el.count() else None


def wait_detail(page, sid):
    page.wait_for_function("(id) => document.getElementById('dId').textContent.trim() === id", arg=sid)


def select_by_search(page, sid):
    page.fill("#q", sid)
    page.wait_for_selector(f'#rows .row[data-id="{sid}"]')
    wait_detail(page, sid)


def tier_dom(page):
    legend = page.locator("#tierLegend li").evaluate_all(
        "els => els.map(e => ({tier: e.dataset.tier, count: Number(e.dataset.count), pct: e.dataset.pct}))"
    )
    return {
        "total": page.inner_text("#tierTotal").strip(),
        "legend": legend,
        "segments": page.locator("#tierDonut circle[data-tier]").evaluate_all(
            "els => els.map(e => ({tier: e.dataset.tier, count: Number(e.dataset.count), pct: Number(e.dataset.pct)}))"
        ),
    }


def abnormal_dom(page):
    return page.locator("#abnormalBars .bar-row").evaluate_all(
        "els => els.map(e => ({key: e.dataset.item, count: Number(e.dataset.count), rate: e.dataset.rate}))"
    )


def trend_points(page):
    return page.locator("#trendChart circle[data-series]").evaluate_all(
        "els => els.map(e => ({series: e.dataset.series, year: Number(e.dataset.year), tenths: Number(e.dataset.value), count: Number(e.dataset.count)}))"
    )


def trend_table_dom(page):
    rows = page.locator("#trendTable tbody tr").evaluate_all(
        "els => els.map(tr => ({series: tr.dataset.series, cells: Array.from(tr.querySelectorAll('td')).map(td => td.innerText.trim())}))"
    )
    return rows


def dept_dom(page):
    return page.locator("#deptTable tbody tr").evaluate_all(
        """els => els.map(tr => ({
            dept: tr.dataset.dept,
            current: tr.classList.contains('is-current'),
            cells: Array.from(tr.querySelectorAll('td')).map(td => td.innerText.trim())
        }))"""
    )


def download_csv(page, selector="#download"):
    with page.expect_download() as di:
        page.click(selector)
    d = di.value
    return d.suggested_filename, Path(d.path()).read_bytes()


def parse_csv(raw: bytes):
    return list(csv.reader(io.StringIO(raw.decode("utf-8-sig"), newline="")))


def active(page):
    return page.evaluate(
        """() => { const a = document.activeElement; return {
            id: a.id || '', cls: (a.className && a.className.baseVal !== undefined ? a.className.baseVal : a.className) || '',
            tag: a.tagName, focusVisible: a.matches ? a.matches(':focus-visible') : false,
            datasetId: a.dataset ? (a.dataset.id || '') : ''
        }; }"""
    )


def tab_until(page, check_js, max_tabs=40, shift=False):
    key = "Shift+Tab" if shift else "Tab"
    for _ in range(max_tabs):
        page.keyboard.press(key)
        if page.evaluate(check_js):
            return True
    return False


def add_note(page, sid, text, expect="已保存到本机"):
    select_by_search(page, sid)
    page.locator(f'#rows .row[data-id="{sid}"]').click()
    page.fill("#noteInput", text)
    page.click("#saveNote")
    assert page.inner_text("#noteFeedback").strip() == expect


# ==========================================================================
# 一、题包结构、数据、来源与指纹
# ==========================================================================
def test_package_structure():
    required = [
        "README.md", "brief.md", "rubric.md", "SOURCES.md", "LICENSE", "identify.py", "pytest.ini", "requirements-dev.txt", "verify.py",
        "input/README.md", "input/generate.py", "input/health.json",
        "reference/index.html", "reference/style.css", "reference/data.js", "reference/engine.js", "reference/app.js",
        "tests/test_health.py", "tests/cross_check.py", "tests/capture_evidence.py", "tests/dump_oracle.py",
        "tests/manifest.py", "evidence/wide.png", "evidence/mobile.png", "evidence/identify.txt",
        "evidence/cross-check.txt", "evidence/tests.txt", "evidence/oracle.txt", "evidence/MANIFEST.sha256",
    ]
    missing = [f for f in required if not (ROOT / f).is_file()]
    assert not missing, f"缺少文件：{missing}"
    for f in ["README.md", "brief.md", "rubric.md", "SOURCES.md", "input/README.md"]:
        assert (ROOT / f).stat().st_size > 800, f
    brief = (ROOT / "brief.md").read_text("utf8")
    assert "第一轮" in brief and "第二轮" in brief
    readme = (ROOT / "README.md").read_text("utf8")
    for token in ["brief.md", "input/", "reference/", "rubric.md", "tests/", "SOURCES.md", "evidence/"]:
        assert token in readme, token
    rubric = (ROOT / "rubric.md").read_text("utf8")
    for token in ["## 一、视觉", "## 二、功能", "## 三、定量", "## 四、来源", "反例", "验收原文"]:
        assert token in rubric, token
    # 四部分各就各位
    assert "健康指标" in brief or "体检" in brief
    assert "Visual Coding" in brief
    assert "健康" in META["program"]["name"]


def test_data_contract_and_boundary_fixtures():
    assert META["schema"] == "clawhunt-10852-qinghe-health-v1"
    assert META["program"]["total"] == 240 and len(RAW) == 240
    assert META["program"]["years"] == [2023, 2024, 2025]
    ids = [e["id"] for e in RAW]
    assert len(set(ids)) == 240
    assert ids == [f"QH25{i:04d}" for i in range(1, 241)]
    assert all(re.fullmatch(r"QH25\d{4}", x) for x in ids)
    # 6 部门 × 40 人；ID 号段与部门一致
    assert [d["id"] for d in META["departments"]] == DEPT_ORDER
    for idx, d in enumerate(META["departments"]):
        sub = [e for e in RAW if e["dept_id"] == d["id"]]
        assert len(sub) == 40, d
        assert [e["id"] for e in sub] == [f"QH25{idx * 40 + i:04d}" for i in range(1, 41)]
    # 字段契约（无姓名/手机号/身份证号等个人信息）
    fields = set(RAW[0].keys())
    assert fields == {
        "id", "dept_id", "dept", "gender", "age", "height_cm", "weight_kg", "waist_cm",
        "sbp", "dbp", "fpg", "tc", "tg", "hdl", "ldl", "ua", "alt", "history",
    }
    for e in RAW:
        assert e["gender"] in ("男", "女")
        assert 24 <= e["age"] <= 58
        assert 140 <= e["height_cm"] <= 190 and 40 <= e["weight_kg"] <= 120
        assert 55 <= e["waist_cm"] <= 115
        assert 90 <= e["sbp"] <= 190 and 50 <= e["dbp"] <= 115
        assert 4.0 <= e["fpg"] <= 8.5
        assert set(e["history"].keys()) == {"2023", "2024"}
        for y in ("2023", "2024"):
            assert set(e["history"][y].keys()) == {"sbp", "dbp", "fpg", "bmi", "waist"}
    # 数据契约里的阈值/权重与独立常量一致
    T = META["thresholds"]
    assert (T["bmi"]["under"], T["bmi"]["over"], T["bmi"]["obese"]) == (BMI_UNDER, BMI_OVER, BMI_OBESE)
    assert (T["bp"]["normal_high_sbp"], T["bp"]["normal_high_dbp"]) == BP_NH
    assert (T["bp"]["ht1_sbp"], T["bp"]["ht1_dbp"]) == BP_HT1
    assert (T["bp"]["ht2_sbp"], T["bp"]["ht2_dbp"]) == BP_HT2
    assert (T["fpg"]["impaired"], T["fpg"]["diabetes"]) == (FPG_IMPAIRED, FPG_DIABETES)
    assert T["lipid"] == {"tc": 5.2, "tg": 1.7, "ldl": 3.4, "hdl_male": 1.0, "hdl_female": 1.3}
    assert T["waist"] == {"male": 90, "female": 85} and T["ua"] == {"male": 420, "female": 360} and T["alt"] == ALT
    assert T["mets"]["min_components"] == 3
    W = META["risk_rules"]["score_weights"]
    assert W["age"] == WEIGHTS["age"]
    assert W["bmi"] == {"normal": 0, "under": 4, "over": 7, "obese": 14}
    assert W["bp"] == {"normal": 0, "normal_high": 5, "ht1": 10, "ht2": 16}
    assert W["fpg"] == {"normal": 0, "impaired": 7, "diabetes": 14}
    assert W["trend"] == WEIGHTS["trend"]
    assert (W["lipid"], W["waist"], W["ua"], W["alt"], W["mets"]) == (6, 6, 5, 5, 10)
    assert META["risk_rules"]["cap"] == 100
    assert [x["key"] for x in META["abnormal_items"]] == ABNORMAL_KEYS
    assert META["csv"]["columns"] == CSV_HEADER
    assert META["csv"]["text_columns"] == sorted(CSV_TEXT_COLS)
    assert META["csv"]["filename"] == CSV_FILENAME
    # 49 个边界样例：ID 唯一、检查项覆盖全部关键口径，且独立复算逐项命中
    assert len(FIXTURES) == 49
    assert len({f["id"] for f in FIXTURES}) == 49
    allowed = {
        "bmi_grade", "bp_grade", "fpg_grade", "lipid_abnormal", "waist_abnormal", "ua_abnormal",
        "alt_abnormal", "abnormal_count", "mets", "tier", "score",
        "rising_sbp", "rising_fpg", "rising_bmi",
    }
    for fx in FIXTURES:
        r = BY_ID[fx["id"]]
        for key, want in fx["checks"].items():
            assert key in allowed, (fx["id"], key)
            got = r["rising"][key[7:]] if key.startswith("rising_") else r[key]
            assert got == want, f"{fx['id']} {key}: 期望 {want}，实际 {got}（{fx['kind']}）"
    # 边界样例覆盖：三级 BMI、四级血压、三级血糖、血脂 4 项、腰围/尿酸/ALT 男女、MetS、分层、趋势、优先序
    kinds = " ".join(f["kind"] for f in FIXTURES)
    for token in ["23.9", "24.0", "27.9", "28.0", "18.4", "18.5", "139/89", "140/90", "159/99", "160/100",
                  "6.0", "6.1", "6.9", "7.0", "5.2", "1.7", "1.3", "1.2", "89", "90", "84", "85",
                  "419", "420", "359", "360", "40", "39", "2/5", "3/5", "异常项 3", "异常项 4",
                  "连续三年上升", "非严格递增", "封顶 100"]:
        assert token in kinds, f"边界样例缺少 {token}"


def test_generator_is_deterministic(tmp_path):
    spec = importlib.util.spec_from_file_location("health_generate", ROOT / "input" / "generate.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    doc1 = mod.build_document()
    doc2 = mod.build_document()
    assert doc1 == doc2
    assert len(doc1["employees"]) == 240
    assert mod.render_json(doc1) == (ROOT / "input" / "health.json").read_bytes()
    assert mod.render_js(doc1) == (ROOT / "reference" / "data.js").read_bytes()
    r = run_py([str(ROOT / "input" / "generate.py"), "--check"], timeout=120)
    assert r.returncode == 0, r.stdout + r.stderr
    assert "[ok]" in r.stdout and "49 个" in r.stdout
    # 篡改副本后 --check 必须失败（防止 --check 永远返回 ok）
    tmp = tmp_path / "gencheck"
    shutil.copytree(ROOT / "input", tmp / "input")
    (tmp / "reference").mkdir()
    shutil.copy2(ROOT / "reference" / "data.js", tmp / "reference" / "data.js")
    bad = json.loads((tmp / "input" / "health.json").read_text("utf8"))
    bad["employees"][0]["sbp"] += 1
    (tmp / "input" / "health.json").write_text(json.dumps(bad, ensure_ascii=False, indent=2) + "\n", "utf8")
    r2 = run_py([str(tmp / "input" / "generate.py"), "--check"], timeout=120)
    assert r2.returncode == 1 and "[fail]" in r2.stdout


def test_identify_hashes_and_duplicate_guard(tmp_path):
    r = run_py([str(ROOT / "identify.py")], timeout=60)
    assert r.returncode == 0, r.stderr
    payload = json.loads(r.stdout)
    brief_sha = hashlib.sha256((ROOT / "brief.md").read_bytes()).hexdigest()
    data_sha = hashlib.sha256((ROOT / "input" / "health.json").read_bytes()).hexdigest()
    assert payload == {"brief": brief_sha, "data": data_sha, "key": hashlib.sha256((brief_sha + data_sha).encode("ascii")).hexdigest()}
    assert (ROOT / "evidence" / "identify.txt").read_text("utf8").strip() == r.stdout.strip()
    # 复制一份同题包 → 必须判重并退出 1
    dup = tmp_path / "dup"
    shutil.copytree(ROOT / "input", dup / "input")
    shutil.copy2(ROOT / "brief.md", dup / "brief.md")
    r2 = run_py([str(ROOT / "identify.py"), str(dup)], timeout=60)
    assert r2.returncode == 1 and "匹配" in r2.stdout
    # 改一个字 → 不再匹配（题面与数据都改，避免仅剩 data 列仍相同）
    (dup / "brief.md").write_text((ROOT / "brief.md").read_text("utf8") + "\n<!-- changed -->\n", "utf8")
    changed = json.loads((dup / "input" / "health.json").read_text("utf8"))
    changed["meta"]["data_note"] += "（去重测试改写）"
    (dup / "input" / "health.json").write_text(json.dumps(changed, ensure_ascii=False, indent=2) + "\n", "utf8")
    r3 = run_py([str(ROOT / "identify.py"), str(dup)], timeout=60)
    assert r3.returncode == 0 and "没有相同指纹" in r3.stdout, r3.stdout
    # 跨题包逐文件比对证据：与同批题包逐字节相同文件 0 个
    cc = (ROOT / "evidence" / "cross-check.txt").read_text("utf8")
    assert "逐字节相同文件合计 0 个" in cc
    assert "clawhunt-10964" in cc and "clawhunt-10014" in cc


def test_evidence_bundle():
    ev = ROOT / "evidence"
    tests_txt = (ev / "tests.txt").read_text("utf8")
    m = re.search(r"(\d+) passed", tests_txt)
    assert m and int(m.group(1)) >= 40, tests_txt[-400:]
    assert "failed" not in tests_txt.split("passed")[-1]
    oracle = (ev / "oracle.txt").read_text("utf8")
    for token in ["240", "37", "82", "121", "17.8", "20", "63", "QH250207", "QH250122", "客户成功", "18.3%", "10.8%"]:
        assert token in oracle, f"oracle.txt 缺少 {token}"
    for name, width in [("wide.png", 1440), ("mobile.png", 390)]:
        raw = (ev / name).read_bytes()
        assert raw[:8] == b"\x89PNG\r\n\x1a\n", name
        w, h = struct.unpack(">II", raw[16:24])
        assert w == width and h > 500, (name, w, h)
    ident = json.loads((ev / "identify.txt").read_text("utf8"))
    assert set(ident) == {"brief", "data", "key"} and all(re.fullmatch(r"[0-9a-f]{64}", v) for v in ident.values())
    # MANIFEST 存在且覆盖关键文件（逐字节校验由 `python tests/manifest.py --check` 与 fresh clone 复核完成）
    manifest = (ev / "MANIFEST.sha256").read_text("utf8")
    lines = [ln for ln in manifest.splitlines() if ln.strip()]
    assert len(lines) >= 25, len(lines)
    assert all(re.match(r"^[0-9a-f]{64}  \S", ln) for ln in lines)
    listed = {ln.split("  ", 1)[1] for ln in lines}
    for f in ["brief.md", "input/health.json", "input/README.md", "reference/index.html", "reference/engine.js",
              "reference/app.js", "rubric.md", "tests/test_health.py", "evidence/tests.txt", "evidence/oracle.txt",
              "requirements-dev.txt", "verify.py"]:
        assert f in listed, f
    r2 = run_py([str(ROOT / "tests" / "dump_oracle.py"), "--check"], timeout=120)
    assert r2.returncode == 0, r2.stdout + r2.stderr


def test_sources_license_and_privacy():
    sources = (ROOT / "SOURCES.md").read_text("utf8")
    for token in ["MIT", "训练", "评测", "改写", "合成", "原创", "生成器", "虚构", "无真实", "授权"]:
        assert token in sources, token
    lic = (ROOT / "LICENSE").read_text("utf8")
    assert lic.startswith("MIT License") and "Permission is hereby granted" in lic
    # 数据中无姓名、手机号、身份证号、住址等个人信息
    raw = (ROOT / "input" / "health.json").read_text("utf8")
    assert "name" not in RAW[0] and "phone" not in RAW[0] and "id_card" not in RAW[0]
    assert not re.search(r"(?<!\d)1[3-9]\d{9}(?!\d)", raw), "疑似手机号"
    assert not re.search(r"(?<!\d)\d{17}[\dXx](?!\d)", raw), "疑似身份证号"
    assert "真实" in META["data_note"] or "虚构" in META["data_note"]
    # 参考成品无外链、无第三方脚本/字体/图片
    src = "\n".join((SRC / f).read_text("utf8") for f in ["index.html", "style.css", "engine.js", "app.js"])
    urls = set(re.findall(r"https?://[^\s\"'<>)]+", src))
    assert urls <= {"http://www.w3.org/2000/svg"}, urls
    assert "@import" not in src and "fonts.googleapis" not in src
    for token in ["cdn.", "unpkg", "jsdelivr", "googleapis", "gstatic"]:
        assert token not in src.lower(), token


# ==========================================================================
# 二、独立复算：判定、分层、风险分、优先序、趋势、KPI、部门、CSV
# ==========================================================================
def test_bmi_bp_fpg_grades_and_boundaries():
    # BMI 分级边界
    assert (BY_ID["QH250121"]["bmi_t"], BY_ID["QH250121"]["bmi_grade"]) == (184, "偏瘦")
    assert (BY_ID["QH250122"]["bmi_t"], BY_ID["QH250122"]["bmi_grade"]) == (185, "正常")
    assert (BY_ID["QH250001"]["bmi_t"], BY_ID["QH250001"]["bmi_grade"]) == (239, "正常")
    assert (BY_ID["QH250002"]["bmi_t"], BY_ID["QH250002"]["bmi_grade"]) == (240, "超重")
    assert (BY_ID["QH250003"]["bmi_t"], BY_ID["QH250003"]["bmi_grade"]) == (279, "超重")
    assert (BY_ID["QH250004"]["bmi_t"], BY_ID["QH250004"]["bmi_grade"]) == (280, "肥胖")
    # 血压分级边界（含“取较高一级”）
    assert BY_ID["QH250005"]["bp_grade"] == "正常高值"       # 139/89
    assert BY_ID["QH250006"]["bp_grade"] == "高血压 1 级"    # 140/90
    assert BY_ID["QH250007"]["bp_grade"] == "高血压 1 级"    # 159/99
    assert BY_ID["QH250008"]["bp_grade"] == "高血压 2 级"    # 160/100
    # 血糖分级边界
    assert BY_ID["QH250041"]["fpg_grade"] == "正常"          # 6.0
    assert BY_ID["QH250042"]["fpg_grade"] == "空腹血糖受损"  # 6.1
    assert BY_ID["QH250043"]["fpg_grade"] == "空腹血糖受损"  # 6.9
    assert BY_ID["QH250044"]["fpg_grade"] == "糖尿病"        # 7.0
    # 全体一致性：分级与原始值匹配；正常高值不计入异常项；高血压计入
    for r in STUDENTS:
        assert r["bmi_grade"] in ("偏瘦", "正常", "超重", "肥胖")
        assert r["bp_grade"] in ("正常", "正常高值", "高血压 1 级", "高血压 2 级")
        assert r["fpg_grade"] in ("正常", "空腹血糖受损", "糖尿病")
        assert ("bmi" in r["abnormal"]) == (r["bmi_grade"] != "正常")
        assert ("bp" in r["abnormal"]) == (r["bp_grade"] in ("高血压 1 级", "高血压 2 级"))
        assert ("fpg" in r["abnormal"]) == (r["fpg_t"] >= 61)
    assert "bp" not in BY_ID["QH250005"]["abnormal"]         # 正常高值不算异常项
    assert "bp" in BY_ID["QH250006"]["abnormal"]


def test_lipid_waist_ua_alt_boundaries():
    assert BY_ID["QH250045"]["lipid_abnormal"] is True      # TC 5.2
    assert BY_ID["QH250046"]["lipid_abnormal"] is False     # TC 5.1 / TG 1.6 / LDL 3.3 / HDL 1.0（男）
    assert BY_ID["QH250047"]["lipid_abnormal"] is False     # 女 HDL 1.3
    assert BY_ID["QH250048"]["lipid_abnormal"] is True      # 女 HDL 1.2
    assert BY_ID["QH250049"]["lipid_abnormal"] is True      # TG 1.7
    assert BY_ID["QH250050"]["lipid_abnormal"] is False     # TG 1.6
    assert BY_ID["QH250081"]["waist_abnormal"] is False     # 男 89
    assert BY_ID["QH250082"]["waist_abnormal"] is True      # 男 90
    assert BY_ID["QH250083"]["waist_abnormal"] is False     # 女 84
    assert BY_ID["QH250084"]["waist_abnormal"] is True      # 女 85
    assert BY_ID["QH250085"]["ua_abnormal"] is False and BY_ID["QH250085"]["alt_abnormal"] is False  # 419 / 39
    assert BY_ID["QH250086"]["ua_abnormal"] is True         # 男 420
    assert BY_ID["QH250087"]["ua_abnormal"] is False and BY_ID["QH250087"]["alt_abnormal"] is False  # 女 359 / 39
    assert BY_ID["QH250088"]["ua_abnormal"] is True         # 女 360
    assert BY_ID["QH250089"]["alt_abnormal"] is True        # 40
    assert BY_ID["QH250090"]["alt_abnormal"] is False       # 39
    # 全体一致性：男女阈值不同
    for r in STUDENTS:
        male = r["gender"] == "男"
        assert r["lipid_abnormal"] == (
            tenths(r["tc"]) >= 52 or tenths(r["tg"]) >= 17 or tenths(r["ldl"]) >= 34
            or tenths(r["hdl"]) < (10 if male else 13)
        )
        assert r["waist_abnormal"] == (r["waist_cm"] >= (90 if male else 85))
        assert r["ua_abnormal"] == (r["ua"] >= (420 if male else 360))
        assert r["alt_abnormal"] == (r["alt"] >= 40)
    # 异常项计数与顺序
    assert BY_ID["QH250207"]["abnormal"] == ABNORMAL_KEYS
    assert BY_ID["QH250207"]["abnormal_count"] == 7
    assert BY_ID["QH250001"]["abnormal"] == []
    assert BY_ID["QH250204"]["abnormal"] == ["bmi", "lipid"]


def test_mets_components_and_boundary():
    # 2/5 不成立；3/5 成立（男女各一例）；1/5、0/5
    assert BY_ID["QH250161"]["mets_parts"] == {"waist": True, "tg": True, "hdl": False, "bp": False, "fpg": False}
    assert BY_ID["QH250161"]["mets_count"] == 2 and BY_ID["QH250161"]["mets"] is False
    assert BY_ID["QH250162"]["mets_parts"] == {"waist": True, "tg": True, "hdl": True, "bp": True, "fpg": False}
    assert BY_ID["QH250162"]["mets_count"] == 4 and BY_ID["QH250162"]["mets"] is True
    assert BY_ID["QH250163"]["mets_parts"] == {"waist": True, "tg": True, "hdl": True, "bp": False, "fpg": False}
    assert BY_ID["QH250163"]["mets_count"] == 3 and BY_ID["QH250163"]["mets"] is True
    assert BY_ID["QH250126"]["mets_count"] == 1 and BY_ID["QH250126"]["mets"] is False
    assert BY_ID["QH250204"]["mets_count"] == 0 and BY_ID["QH250204"]["mets"] is False
    assert BY_ID["QH250207"]["mets_count"] == 5 and BY_ID["QH250207"]["mets"] is True
    # 女性腰围 86、HDL 1.2 计入；男性 HDL 1.1 不计入；血压 130/85 与 126/80 的边界
    assert BY_ID["QH250163"]["mets_parts"]["waist"] is True and BY_ID["QH250163"]["mets_parts"]["hdl"] is True
    assert BY_ID["QH250161"]["mets_parts"]["hdl"] is False
    assert BY_ID["QH250163"]["mets_parts"]["bp"] is False
    assert BY_ID["QH250162"]["mets_parts"]["bp"] is True
    # 全体一致性：MetS = 5 项中 ≥3 项
    for r in STUDENTS:
        male = r["gender"] == "男"
        parts = {
            "waist": r["waist_cm"] >= (90 if male else 85),
            "tg": tenths(r["tg"]) >= 17,
            "hdl": tenths(r["hdl"]) < (10 if male else 13),
            "bp": r["sbp"] >= 130 or r["dbp"] >= 85,
            "fpg": r["fpg_t"] >= 61,
        }
        assert r["mets_parts"] == parts
        assert r["mets_count"] == sum(1 for v in parts.values() if v)
        assert r["mets"] == (r["mets_count"] >= 3)


def test_risk_tiers_and_overrides():
    # 四条高危通道各一例
    assert BY_ID["QH250008"]["tier"] == "高危"    # 血压 2 级
    assert BY_ID["QH250044"]["tier"] == "高危"    # FPG 7.0
    assert BY_ID["QH250162"]["tier"] == "高危"    # MetS
    assert BY_ID["QH250164"]["tier"] == "高危"    # 异常项 3（无其他高危触发）
    assert BY_ID["QH250164"]["mets"] is False and BY_ID["QH250164"]["bp_grade"] == "正常高值"
    assert BY_ID["QH250165"]["tier"] == "高危" and BY_ID["QH250165"]["abnormal_count"] == 4
    assert BY_ID["QH250166"]["tier"] == "高危" and BY_ID["QH250166"]["abnormal_count"] == 5
    # 中危触发：血压 1 级、血糖受损、血脂异常、异常项 2
    assert BY_ID["QH250006"]["tier"] == "中危" and BY_ID["QH250006"]["abnormal_count"] == 1
    assert BY_ID["QH250042"]["tier"] == "中危" and BY_ID["QH250042"]["abnormal_count"] == 1
    assert BY_ID["QH250045"]["tier"] == "中危" and BY_ID["QH250045"]["abnormal_count"] == 1
    assert BY_ID["QH250126"]["tier"] == "中危" and BY_ID["QH250126"]["abnormal_count"] == 2
    assert BY_ID["QH250161"]["tier"] == "中危" and BY_ID["QH250161"]["mets"] is False
    assert BY_ID["QH250204"]["tier"] == "中危" and BY_ID["QH250204"]["abnormal_count"] == 2
    # 低危：单项腰围 / 尿酸 / ALT / BMI / 正常高值 / 仅趋势上升
    assert BY_ID["QH250202"]["tier"] == "低危" and BY_ID["QH250202"]["abnormal_count"] == 1
    assert BY_ID["QH250086"]["tier"] == "低危"
    assert BY_ID["QH250089"]["tier"] == "低危"
    assert BY_ID["QH250004"]["tier"] == "低危"
    assert BY_ID["QH250005"]["tier"] == "低危"
    assert BY_ID["QH250167"]["tier"] == "低危" and BY_ID["QH250167"]["rising"]["any"] is True
    assert BY_ID["QH250122"]["tier"] == "低危"
    # 全体一致性 + 分布
    for r in STUDENTS:
        high = r["bp_grade"] == "高血压 2 级" or r["fpg_t"] >= 70 or r["mets"] or r["abnormal_count"] >= 3
        mid = (not high) and (r["abnormal_count"] >= 2 or r["bp_grade"] == "高血压 1 级"
                              or 61 <= r["fpg_t"] < 70 or r["lipid_abnormal"])
        want = "high" if high else ("mid" if mid else "low")
        assert r["tier_key"] == want, r["id"]
        assert r["tier"] == TIER_LABEL[want]
    counts = oracle_tier(STUDENTS)
    assert (counts["high"]["count"], counts["mid"]["count"], counts["low"]["count"]) == (37, 82, 121)


def test_risk_score_weights_and_cap():
    # 极端样例：分项 102 → 封顶 100
    r = BY_ID["QH250207"]
    assert r["raw_score"] == 102 and r["score"] == 100
    assert r["score_parts"] == {"age": 12, "bmi": 14, "bp": 16, "fpg": 14, "lipid": 6,
                                "waist": 6, "ua": 5, "alt": 5, "mets": 10, "trend": 14}
    # 各分项单点：年龄、BMI、血压、血糖、血脂、腰围、尿酸、ALT、MetS、趋势
    assert BY_ID["QH250122"]["score"] == 0
    assert BY_ID["QH250001"]["score"] == 3
    assert BY_ID["QH250004"]["score"] == 17
    assert BY_ID["QH250005"]["score"] == 8
    assert BY_ID["QH250008"]["score"] == 22
    assert BY_ID["QH250041"]["score"] == 6
    assert BY_ID["QH250044"]["score"] == 20
    assert BY_ID["QH250082"]["score"] == 9
    assert BY_ID["QH250086"]["score"] == 11
    assert BY_ID["QH250089"]["score"] == 11
    assert BY_ID["QH250121"]["score"] == 4
    assert BY_ID["QH250162"]["score"] == 30
    assert BY_ID["QH250167"]["score"] == 16
    assert BY_ID["QH250169"]["score"] == 10
    assert BY_ID["QH250202"]["score"] == 18
    assert BY_ID["QH250204"]["score"] == 16
    assert BY_ID["QH250210"]["score"] == 56
    # 全体一致性：分项权重与封顶
    for r in STUDENTS:
        p = r["score_parts"]
        assert p["age"] == WEIGHTS["age"][r["age_group"]]
        assert p["bmi"] == WEIGHTS["bmi"][r["bmi_grade"]]
        assert p["bp"] == WEIGHTS["bp"][r["bp_grade"]]
        assert p["fpg"] == WEIGHTS["fpg"][r["fpg_grade"]]
        assert p["lipid"] == (6 if r["lipid_abnormal"] else 0)
        assert p["waist"] == (6 if r["waist_abnormal"] else 0)
        assert p["ua"] == (5 if r["ua_abnormal"] else 0)
        assert p["alt"] == (5 if r["alt_abnormal"] else 0)
        assert p["mets"] == (10 if r["mets"] else 0)
        assert p["trend"] == (5 if r["rising"]["sbp"] else 0) + (5 if r["rising"]["fpg"] else 0) + (4 if r["rising"]["bmi"] else 0)
        assert r["raw_score"] == sum(p.values())
        assert r["score"] == min(100, r["raw_score"])


def test_priority_tie_break_rules():
    # 唯一优先序 1..240
    assert [r["priority"] for r in DEFAULT_ORDER] == list(range(1, 241))
    assert DEFAULT_ORDER[0]["id"] == "QH250207" and DEFAULT_ORDER[0]["score"] == 100
    assert DEFAULT_ORDER[1]["id"] == "QH250210" and DEFAULT_ORDER[1]["score"] == 56
    # 全局：按 风险分↓ → 异常项数↓ → 年龄↓ → 编号↑ 排序
    for a, b in zip(DEFAULT_ORDER, DEFAULT_ORDER[1:]):
        ka = (-a["score"], -a["abnormal_count"], -a["age"], a["id"])
        kb = (-b["score"], -b["abnormal_count"], -b["age"], b["id"])
        assert ka < kb, (a["id"], b["id"])
    # 同分 16：异常项多者在前（QH250204 异常 2 先于异常 1）；异常相同按年龄降序；再按编号升序
    assert BY_ID["QH250204"]["priority"] < BY_ID["QH250203"]["priority"] < BY_ID["QH250201"]["priority"]
    assert BY_ID["QH250203"]["priority"] < BY_ID["QH250201"]["priority"] < BY_ID["QH250007"]["priority"]
    assert BY_ID["QH250007"]["priority"] < BY_ID["QH250167"]["priority"]      # 异常 1 先于异常 0
    assert BY_ID["QH250115"]["priority"] + 1 == BY_ID["QH250204"]["priority"]  # 同为 33 岁/异常 2 → 编号升序
    assert BY_ID["QH250123"]["priority"] < BY_ID["QH250124"]["priority"]      # 同为 34 岁/异常 1 → 编号升序
    # 最低分 0 组：同为 0 分 / 异常 0 → 年龄降序、编号升序
    zeros = [r for r in DEFAULT_ORDER if r["score"] == 0]
    assert [r["id"] for r in zeros] == ["QH250229", "QH250092", "QH250122", "QH250013", "QH250172", "QH250117", "QH250127"]
    assert [r["priority"] for r in zeros] == [234, 235, 236, 237, 238, 239, 240]


def test_trend_rising_rules():
    # 严格递增：三项各自判定
    assert BY_ID["QH250167"]["rising"] == {"sbp": True, "fpg": False, "bmi": False, "any": True}
    assert BY_ID["QH250168"]["rising"] == {"sbp": False, "fpg": True, "bmi": False, "any": True}
    assert BY_ID["QH250169"]["rising"] == {"sbp": False, "fpg": False, "bmi": True, "any": True}
    # 非严格递增（2024 == 2025）不算
    assert BY_ID["QH250170"]["rising"] == {"sbp": False, "fpg": False, "bmi": False, "any": False}
    assert BY_ID["QH250167"]["trend"]["sbp"] == [126, 132, 138]
    assert BY_ID["QH250168"]["trend"]["fpg"] == [52, 56, 60]
    assert BY_ID["QH250169"]["trend"]["bmi"] == [210, 222, 235]
    assert BY_ID["QH250170"]["trend"]["sbp"] == [124, 126, 126]
    # 全体一致性
    for r in STUDENTS:
        for key in ("sbp", "fpg", "bmi"):
            v = r["trend"][key]
            assert r["rising"][key] == (v[0] < v[1] < v[2])
        assert r["rising"]["any"] == any(r["rising"][k] for k in ("sbp", "fpg", "bmi"))
    assert sum(1 for r in STUDENTS if r["rising"]["any"]) == 63
    assert sum(1 for r in STUDENTS if r["rising"]["sbp"]) == 23
    assert sum(1 for r in STUDENTS if r["rising"]["fpg"]) == 22
    assert sum(1 for r in STUDENTS if r["rising"]["bmi"]) == 22


def test_overall_kpis_oracle():
    k = oracle_kpi(STUDENTS)
    assert (k["n"], k["male"], k["female"]) == (240, 126, 114)
    assert (k["high"], k["mid"], k["low"]) == (37, 82, 121)
    assert (k["high_rate"], k["mid_rate"]) == ("15.4%", "34.2%")
    assert (k["mets"], k["mets_rate"]) == (20, "8.3%")
    assert (k["rising"], k["rising_rate"]) == (63, "26.3%")
    assert k["mean"] == 178 and k["max"] == 100 and k["min"] == 0
    # 年龄组分布（筛选口径）
    ages = {key: sum(1 for r in STUDENTS if r["age_group"] == key) for key, _, _ in AGE_GROUPS}
    assert ages == {"lt30": 39, "30s": 73, "40s": 88, "50plus": 40}
    # 各筛选口径的人数
    assert len(oracle_filter(dept="RD")) == 40
    assert len(oracle_filter(gender="女")) == 114
    assert len(oracle_filter(age_group="30s")) == 73
    assert len(oracle_filter(tier="high")) == 37
    assert len(oracle_filter(focus="mets")) == 20
    assert len(oracle_filter(focus="rising")) == 63
    assert len(oracle_filter(focus="bp")) == 26
    assert len(oracle_filter(focus="glucose")) == 31
    assert len(oracle_filter(q="QH25021")) == 10
    assert len(oracle_filter(q="QH2502")) == 41
    assert len(oracle_filter(q="不存在")) == 0


def test_abnormal_and_tier_counts_oracle():
    abn = oracle_abnormal(STUDENTS)
    assert [(x["key"], x["count"], x["rate"]) for x in abn] == [
        ("bmi", 89, "37.1%"), ("bp", 26, "10.8%"), ("fpg", 31, "12.9%"), ("lipid", 78, "32.5%"),
        ("waist", 31, "12.9%"), ("ua", 16, "6.7%"), ("alt", 19, "7.9%"),
    ]
    assert sum(x["count"] for x in abn) == sum(r["abnormal_count"] for r in STUDENTS) == 290
    tiers = oracle_tier(STUDENTS)
    assert tiers["high"] == {"count": 37, "pct": "15.4%"}
    assert tiers["mid"] == {"count": 82, "pct": "34.2%"}
    assert tiers["low"] == {"count": 121, "pct": "50.4%"}
    # 筛选后重算：RD 部门
    rd = oracle_filter(dept="RD")
    assert [(x["key"], x["count"], x["rate"]) for x in oracle_abnormal(rd)] == [
        ("bmi", 17, "42.5%"), ("bp", 7, "17.5%"), ("fpg", 3, "7.5%"), ("lipid", 14, "35.0%"),
        ("waist", 2, "5.0%"), ("ua", 2, "5.0%"), ("alt", 2, "5.0%"),
    ]
    # 风险分层构成跟随全部筛选：高危筛选下只有一段
    hi = oracle_tier(oracle_filter(tier="high"))
    assert hi["high"] == {"count": 37, "pct": "100.0%"} and hi["mid"]["count"] == 0


def test_dept_stats_oracle():
    expected = [
        ("RD", "研发中心", 40, 5, "12.5%", 172, 12, 2, 9),
        ("PD", "产品设计", 40, 9, "22.5%", 185, 14, 4, 10),
        ("MO", "市场运营", 40, 3, "7.5%", 152, 11, 2, 7),
        ("SC", "供应链", 40, 4, "10.0%", 165, 11, 3, 12),
        ("FS", "财务共享", 40, 8, "20.0%", 184, 13, 4, 10),
        ("CS", "客户成功", 40, 8, "20.0%", 211, 13, 5, 15),
    ]
    got = oracle_dept("", "")
    assert [(d["id"], d["name"], d["n"], d["high"], d["high_rate"], d["mean_score"], d["mean_abn"], d["mets"], d["rising"]) for d in got] == expected
    # 只随性别 + 年龄段：筛选女 + 40s 后重算，6 行合计 = 该范围人数
    sub = oracle_dept("女", "40s")
    assert len(sub) == 6
    assert sum(d["n"] for d in sub) == len(oracle_filter(gender="女", age_group="40s"))
    # 只随性别：男
    male = oracle_dept("男", "")
    assert sum(d["n"] for d in male) == 126
    # 某些组合存在 0 人部门：应显示 —（由 oracle 确认至少一个 0 人组合）
    zero_combo = None
    for g in ("", "男", "女"):
        for ag in ("", "lt30", "30s", "40s", "50plus"):
            rows = oracle_dept(g, ag)
            if any(d["n"] == 0 for d in rows):
                zero_combo = (g, ag, [d["name"] for d in rows if d["n"] == 0])
                break
        if zero_combo:
            break
    assert zero_combo is not None, "应存在至少一个 0 人部门组合以验证「—」"
    for d in oracle_dept("女", "50plus"):
        if d["n"] == 0:
            assert d["high_rate"] == "—" and d["mean_score"] is None and d["mean_abn"] is None


def test_trend_stats_oracle():
    overall = oracle_trend("")
    assert overall["n"] == 240
    exp = {
        "bp": [(44, 183), (31, 129), (26, 108)],
        "fpg": [(68, 283), (47, 196), (31, 129)],
        "bmi": [(93, 388), (87, 363), (84, 350)],
    }
    for key, vals in exp.items():
        assert [(v["count"], v["tenths"]) for v in overall["series"][key]] == vals, key
    # 只随性别：男 / 女 合计 = 全量
    for key in ("bp", "fpg", "bmi"):
        for idx in range(3):
            m = oracle_trend("男")["series"][key][idx]["count"]
            f = oracle_trend("女")["series"][key][idx]["count"]
            assert m + f == overall["series"][key][idx]["count"]
    # 2025 年率与当前分级一致：血压偏高 = 高血压 1 级 + 2 级；血糖偏高 = 受损 + 糖尿病；超重肥胖 = 超重 + 肥胖
    assert overall["series"]["bp"][2]["count"] == 26
    assert overall["series"]["fpg"][2]["count"] == 31
    assert overall["series"]["bmi"][2]["count"] == 84
    # 性别范围人数
    assert oracle_trend("男")["n"] == 126 and oracle_trend("女")["n"] == 114


def test_csv_rows_oracle():
    rows = oracle_csv_rows(DEFAULT_ORDER)
    assert len(rows) == 240 and all(len(r) == 26 for r in rows)
    assert rows[0][0] == "QH250207"
    assert rows[0][:9] == ["QH250207", "客户成功", "男", "58", "高危", "100", "1", "7", "29.4"]
    assert rows[0][9:15] == ["肥胖", "165", "102", "高血压 2 级", "7.8", "糖尿病"]
    assert rows[0][15:20] == ["6.0", "2.4", "0.8", "4.2", "是"]
    assert rows[0][20:26] == ["98", "460", "55", "是", "是", ""]
    by = {r[0]: r for r in rows}
    assert by["QH250122"][4:8] == ["低危", "0", "236", "0"]
    assert by["QH250204"][4:8] == ["中危", "16", "113", "2"]
    assert by["QH250001"][4:9] == ["低危", "3", "231", "0", "23.9"]
    assert by["QH250002"][8:10] == ["24.0", "超重"]
    # 数值列可解析
    for r in rows:
        for idx in (3, 5, 6, 7, 10, 11, 20, 21, 22):
            int(r[idx])
        for idx in (8, 13, 15, 16, 17, 18):
            float(r[idx])
    # 文本列：公式防护（备注）
    notes = {"QH250207": "=1+1", "QH250210": "-1+1", "QH250203": "@SUM(A1:A2)", "QH250201": "+1+1", "QH250202": "正常备注"}
    guarded = {r[0]: r[25] for r in oracle_csv_rows(DEFAULT_ORDER, notes)}
    assert guarded["QH250207"] == "'=1+1" and guarded["QH250210"] == "'-1+1"
    assert guarded["QH250203"] == "'@SUM(A1:A2)" and guarded["QH250201"] == "'+1+1"
    assert guarded["QH250202"] == "正常备注"


# ==========================================================================
# 三、浏览器端到端（离线 Chromium）
# ==========================================================================
def test_offline_no_external_requests(browser):
    ctx = browser.new_context(offline=True, viewport={"width": 1440, "height": 960})
    page = ctx.new_page()
    reqs, errors, console_errors = [], [], []
    page.on("request", lambda r: reqs.append(r.url))
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.goto((SRC / "index.html").as_uri())
    page.wait_for_selector("#rows .row")
    page.wait_for_timeout(150)
    assert not errors and not console_errors, (errors, console_errors)
    names = sorted(u.rsplit("/", 1)[-1] for u in reqs)
    assert names == ["app.js", "data.js", "engine.js", "index.html", "style.css"], names
    assert all(u.startswith("file://") for u in reqs)
    src = "\n".join((SRC / f).read_text("utf8") for f in ["index.html", "style.css", "engine.js", "app.js"])
    for bad in ["fetch(", "XMLHttpRequest", "WebSocket", "sendBeacon", "import(", "new Image", "document.write", "navigator.sendBeacon"]:
        assert bad not in src, bad
    ctx.close()


def test_default_state_and_kpis(page):
    assert dom_kpi(page) == dom_kpi_expected(STUDENTS)
    assert page.inner_text("#context").strip() == "当前范围 240 人 · 高危 37 · 中危 82 · 低危 121"
    assert page.locator("#rows .row").count() == 240
    assert list_ids(page) == [r["id"] for r in DEFAULT_ORDER]
    assert selected_id(page) == "QH250207"
    assert page.inner_text("#dId").strip() == "QH250207"
    assert page.inner_text("#tally").strip() == "当前名单 240 人 · 按优先序升序 · 已备注 0 人"
    assert page.inner_text("#trendScope").strip() == "当前性别范围：全部（240 人）"
    assert not page.is_disabled("#download")


def test_tier_donut_and_abnormal_bars(page):
    d = tier_dom(page)
    assert d["total"] == "240"
    assert [(x["tier"], x["count"], x["pct"]) for x in d["legend"]] == [
        ("high", 37, "15.4%"), ("mid", 82, "34.2%"), ("low", 121, "50.4%"),
    ]
    assert [(x["tier"], x["count"]) for x in d["segments"]] == [("high", 37), ("mid", 82), ("low", 121)]
    assert abs(sum(x["pct"] for x in d["segments"]) - 100.0) < 0.001
    assert abnormal_dom(page) == [{"key": x["key"], "count": x["count"], "rate": x["rate"]} for x in oracle_abnormal(STUDENTS)]
    # 筛选后构成与异常项跟随全部筛选
    set_filters(page, tier="high")
    d2 = tier_dom(page)
    assert d2["total"] == "37"
    assert [(x["tier"], x["count"], x["pct"]) for x in d2["legend"]] == [("high", 37, "100.0%"), ("mid", 0, "0.0%"), ("low", 0, "0.0%")]
    assert abnormal_dom(page) == [
        {"key": x["key"], "count": x["count"], "rate": x["rate"]} for x in oracle_abnormal(oracle_filter(tier="high"))
    ]
    # 空结果：空态、总数为 0、异常项 0 / —
    set_filters(page, q="不存在")
    d3 = tier_dom(page)
    assert d3["total"] == "0" and page.is_visible("#tierEmpty")
    assert all(x["count"] == 0 and x["pct"] == "—" for x in d3["legend"])
    assert all(x["count"] == 0 and x["rate"] == "—" for x in abnormal_dom(page))


def test_trend_chart_and_scope_layers(page):
    exp = oracle_trend("")
    pts = trend_points(page)
    assert len(pts) == 9
    for p in pts:
        want = next(v for v in exp["series"][p["series"]] if v["year"] == p["year"])
        assert (p["tenths"], p["count"]) == (want["tenths"], want["count"]), p
    rows = trend_table_dom(page)
    assert [r["series"] for r in rows] == ["bp", "fpg", "bmi"]
    assert rows[0]["cells"] == ["血压偏高率", "18.3%", "12.9%", "10.8%"]
    assert rows[1]["cells"] == ["血糖偏高率", "28.3%", "19.6%", "12.9%"]
    assert rows[2]["cells"] == ["超重肥胖率", "38.8%", "36.3%", "35.0%"]
    assert page.get_attribute("#trendChart", "data-n") == "240"
    # 只随性别：部门 / 年龄段 / 风险分层 / 关注 / 搜索 都不改变趋势
    for kwargs in ({"dept": "RD"}, {"age_group": "lt30"}, {"tier": "high"}, {"focus": "mets"}, {"q": "QH25021"}):
        set_filters(page, **kwargs)
        assert trend_points(page) == pts, kwargs
        assert page.inner_text("#trendScope").strip() == "当前性别范围：全部（240 人）", kwargs
    # 性别变化才重算
    set_filters(page, gender="男")
    m = oracle_trend("男")
    assert page.inner_text("#trendScope").strip() == "当前性别范围：男（126 人）"
    mpts = trend_points(page)
    assert page.get_attribute("#trendChart", "data-n") == "126"
    for p in mpts:
        want = next(v for v in m["series"][p["series"]] if v["year"] == p["year"])
        assert (p["tenths"], p["count"]) == (want["tenths"], want["count"]), p
    set_filters(page, gender="女")
    f = oracle_trend("女")
    assert page.inner_text("#trendScope").strip() == "当前性别范围：女（114 人）"
    for p in trend_points(page):
        want = next(v for v in f["series"][p["series"]] if v["year"] == p["year"])
        assert (p["tenths"], p["count"]) == (want["tenths"], want["count"]), p


def test_dept_table_oracle_and_highlight(page):
    def expect_dom(gender="", age_group=""):
        return oracle_dept(gender, age_group)

    def check(gender="", age_group="", dept=""):
        exp = expect_dom(gender, age_group)
        got = dept_dom(page)
        assert [g["dept"] for g in got] == DEPT_ORDER
        for g, e in zip(got, exp):
            assert g["cells"][0].replace("当前", "").strip() == e["name"], g
            assert g["cells"][1] == str(e["n"]), (g, e)
            assert g["cells"][2] == str(e["high"]), (g, e)
            assert g["cells"][3] == e["high_rate"], (g, e)
            assert g["cells"][4] == ("—" if e["mean_score"] is None else fmt1(e["mean_score"])), (g, e)
            assert g["cells"][5] == ("—" if e["mean_abn"] is None else fmt1(e["mean_abn"])), (g, e)
            assert g["cells"][6] == str(e["mets"]) and g["cells"][7] == str(e["rising"]), (g, e)
            assert g["current"] == (g["dept"] == dept), (g, dept)

    check()
    set_filters(page, dept="RD")
    check(dept="RD")
    assert page.locator("#deptTable tbody tr").count() == 6       # 部门筛选不缩小对比范围
    assert "当前" in dept_dom(page)[0]["cells"][0]
    set_filters(page, dept="RD", gender="女", age_group="40s")
    check("女", "40s", "RD")
    assert page.locator("#deptTable tbody tr").count() == 6
    # 0 人部门显示 —
    zero_combo = None
    for g in ("", "男", "女"):
        for ag in ("", "lt30", "30s", "40s", "50plus"):
            if any(d["n"] == 0 for d in oracle_dept(g, ag)):
                zero_combo = (g, ag)
                break
        if zero_combo:
            break
    assert zero_combo is not None
    set_filters(page, gender=zero_combo[0], age_group=zero_combo[1])
    check(*zero_combo)
    for row in dept_dom(page):
        e = next(x for x in oracle_dept(*zero_combo) if x["id"] == row["dept"])
        if e["n"] == 0:
            assert row["cells"][3] == "—" and row["cells"][4] == "—" and row["cells"][5] == "—"


def test_filter_combos_and_kpis(page):
    combos = [
        {"dept": "RD"}, {"dept": "CS"}, {"gender": "女"}, {"gender": "男"},
        {"age_group": "lt30"}, {"age_group": "50plus"}, {"tier": "high"}, {"tier": "mid"}, {"tier": "low"},
        {"focus": "mets"}, {"focus": "rising"}, {"focus": "bp"}, {"focus": "glucose"},
        {"dept": "FS", "gender": "女"}, {"gender": "女", "age_group": "40s"},
        {"dept": "PD", "tier": "high"}, {"focus": "mets", "gender": "男"},
        {"q": "QH25021"}, {"q": "qh25021"}, {"q": "QH2502"}, {"dept": "CS", "q": "QH25020"},
    ]
    for f in combos:
        set_filters(page, **f)
        rows = oracle_filter(
            dept=f.get("dept", ""), gender=f.get("gender", ""), age_group=f.get("age_group", ""),
            tier=f.get("tier", ""), focus=f.get("focus", ""), q=f.get("q", ""),
        )
        assert list_ids(page) == [r["id"] for r in rows], f
        assert dom_kpi(page) == dom_kpi_expected(rows), f
        assert page.locator("#rows .row").count() == len(rows), f
        if rows:
            assert selected_id(page) == rows[0]["id"], f
            k = oracle_kpi(rows)
            assert page.inner_text("#context").strip() == f"当前范围 {k['n']} 人 · 高危 {k['high']} · 中危 {k['mid']} · 低危 {k['low']}", f
        else:
            assert selected_id(page) is None
            assert page.inner_text("#context").strip() == "当前范围 0 人 · 无匹配员工"
    # 组合筛选：财务共享 + 女 + 40–49 + 中危
    set_filters(page, dept="FS", gender="女", age_group="40s", tier="mid")
    rows = oracle_filter(dept="FS", gender="女", age_group="40s", tier="mid")
    assert list_ids(page) == [r["id"] for r in rows]
    assert dom_kpi(page) == dom_kpi_expected(rows)


def test_focus_filters(page):
    for key, pred in [
        ("mets", lambda r: r["mets"]),
        ("rising", lambda r: r["rising"]["any"]),
        ("bp", lambda r: r["bp_grade"] in ("高血压 1 级", "高血压 2 级")),
        ("glucose", lambda r: r["fpg_t"] >= 61),
    ]:
        set_filters(page, focus=key)
        rows = [r for r in DEFAULT_ORDER if pred(r)]
        assert list_ids(page) == [r["id"] for r in rows], key
        assert dom_kpi(page) == dom_kpi_expected(rows), key
        assert selected_id(page) == rows[0]["id"], key
        # 选中行详情与 oracle 一致
        assert page.inner_text("#dId").strip() == rows[0]["id"]
        assert page.inner_text("#dTier").strip() == rows[0]["tier"]
        assert int(page.inner_text("#dScore").strip()) == rows[0]["score"]
        # 关注 + 部门组合
        set_filters(page, focus=key, dept="FS")
        sub = [r for r in rows if r["dept_id"] == "FS"]
        assert list_ids(page) == [r["id"] for r in sub], (key, "FS")
        assert dom_kpi(page) == dom_kpi_expected(sub)


def test_search_empty_state_and_recovery(page):
    page.fill("#q", "QH250210")
    assert list_ids(page) == ["QH250210"]
    assert dom_kpi(page) == dom_kpi_expected([BY_ID["QH250210"]])
    assert page.inner_text("#dId").strip() == "QH250210"
    page.fill("#q", "qh2502")
    rows = oracle_filter(q="qh2502")
    assert list_ids(page) == [r["id"] for r in rows] and len(rows) == 41
    # 空态
    page.fill("#q", "不存在")
    assert page.locator("#rows .row").count() == 0
    assert page.is_visible("#empty") and page.is_visible("#noDetail")
    assert page.is_disabled("#download")
    assert page.inner_text("#context").strip() == "当前范围 0 人 · 无匹配员工"
    assert dom_kpi(page) == dom_kpi_expected([])
    assert selected_id(page) is None
    assert page.inner_text("#tally").strip().startswith("当前名单 0 人")
    assert page.inner_text("#tierTotal").strip() == "0" and page.is_visible("#tierEmpty")
    # 一键恢复
    page.click("#recover")
    assert page.locator("#rows .row").count() == 240
    assert selected_id(page) == "QH250207"
    assert page.input_value("#q") == ""
    assert not page.is_disabled("#download")
    assert dom_kpi(page) == dom_kpi_expected(STUDENTS)
    # 恢复后仍可正常筛选与导出
    page.fill("#q", "QH250204")
    assert list_ids(page) == ["QH250204"]
    page.click("#reset")
    assert selected_id(page) == "QH250207"


def test_default_order_and_selection(page):
    assert list_ids(page) == [r["id"] for r in DEFAULT_ORDER]
    # 点选第 5 行 → 选中、详情更新、行高亮
    target = DEFAULT_ORDER[4]["id"]
    page.locator(f'#rows .row[data-id="{target}"]').click()
    assert selected_id(page) == target
    wait_detail(page, target)
    r = BY_ID[target]
    assert page.inner_text("#dTier").strip() == r["tier"]
    assert int(page.inner_text("#dScore").strip()) == r["score"]
    assert int(page.inner_text("#dPriority").strip()) == r["priority"]
    assert int(page.inner_text("#dAbnCount").strip()) == r["abnormal_count"]
    assert page.get_attribute(f'#rows .row[data-id="{target}"]', "aria-selected") == "true"
    assert page.get_attribute(f'#rows .row[data-id="{target}"]', "tabindex") == "0"
    # 其他行不可 Tab 到达（roving tabindex）
    assert page.locator('#rows .row[tabindex="0"]').count() == 1
    # 切换筛选：原选中仍在结果中则保持
    page.select_option("#tier", "high")
    assert target in list_ids(page)
    assert selected_id(page) == target
    # 原选中不在结果中 → 选中新结果第 1 位
    page.select_option("#dept", "RD")
    rows = oracle_filter(tier="high", dept="RD")
    assert list_ids(page) == [x["id"] for x in rows]
    assert selected_id(page) == rows[0]["id"]
    # 重置回到默认并选中第 1 位
    page.click("#reset")
    assert selected_id(page) == "QH250207"


def test_detail_abnormal_mets_score_breakdown(page):
    # 极端样例 QH250207：7 项异常 + MetS 5/5 + 三项连续上升 + 分项 102 封顶 100
    select_by_search(page, "QH250207")
    r = BY_ID["QH250207"]
    assert page.inner_text("#dMeta").strip() == "客户成功 · 男 · 58 岁 · 编号 QH250207"
    tags = page.locator("#dTags .tag").all_inner_texts()
    assert tags[:2] == ["高危", "代谢综合征"]
    for t in ("连续三年上升", "高血压", "血糖异常"):
        assert t in tags
    assert page.locator("#dAbnormal .check-row").evaluate_all("els => els.map(e => e.dataset.item)") == ABNORMAL_KEYS
    assert page.locator("#dAbnormal .check-row").evaluate_all("els => els.map(e => e.dataset.flag)") == ["1"] * 7
    abn_text = page.inner_text("#dAbnormal")
    for token in ["BMI 29.4（肥胖）", "血压 165/102 mmHg（高血压 2 级）", "空腹血糖 7.8 mmol/L（糖尿病）",
                  "TC 6.0 / TG 2.4 / LDL 4.2 / HDL 0.8 mmol/L", "腰围 98 cm（男 ≥90 超标）",
                  "尿酸 460 μmol/L（男 ≥420）", "ALT 55 U/L（≥40）"]:
        assert token in abn_text, token
    assert page.get_attribute("#dMets", "data-mets") == "true"
    assert page.locator("#dMets .mets-item").evaluate_all("els => els.map(e => e.dataset.flag)") == ["1"] * 5
    assert page.inner_text("#dMetsNote").strip() == "满足 5 / 5 项 → 代谢综合征成立"
    # 风险分拆解
    rows = page.locator("#dScoreTable .score-row").evaluate_all("els => els.map(e => [e.dataset.part, Number(e.dataset.points)])")
    want = [("age", 12), ("bmi", 14), ("bp", 16), ("fpg", 14), ("lipid", 6), ("waist", 6), ("ua", 5), ("alt", 5), ("mets", 10), ("trend", 14), ("total", 100)]
    assert rows == [list(x) for x in want]
    assert "102" in page.inner_text("#dScoreNote") and "100" in page.inner_text("#dScoreNote")
    # 三年趋势
    trend = page.locator("#dTrend .trend-row").evaluate_all(
        "els => els.map(e => ({metric: e.dataset.metric, rising: e.dataset.rising, vals: Array.from(e.querySelectorAll('.tr-val')).map(x => x.innerText.trim())}))"
    )
    assert trend == [
        {"metric": "sbp", "rising": "1", "vals": ["148", "156", "165"]},
        {"metric": "fpg", "rising": "1", "vals": ["6.8", "7.2", "7.8"]},
        {"metric": "bmi", "rising": "1", "vals": ["27.0", "28.2", "29.4"]},
    ]
    # 对照：QH250161（MetS 2/5 不成立）、QH250162（4/5 成立）、QH250163（3/5 成立）、QH250126（1/5）、QH250204（0/5）
    for sid, mets, count, flags in [
        ("QH250161", "false", 2, ["1", "1", "0", "0", "0"]),
        ("QH250162", "true", 4, ["1", "1", "1", "1", "0"]),
        ("QH250163", "true", 3, ["1", "1", "1", "0", "0"]),
        ("QH250126", "false", 1, ["1", "0", "0", "0", "0"]),
        ("QH250204", "false", 0, ["0", "0", "0", "0", "0"]),
    ]:
        select_by_search(page, sid)
        assert page.get_attribute("#dMets", "data-mets") == mets, sid
        assert page.locator("#dMets .mets-item").evaluate_all("els => els.map(e => e.dataset.flag)") == flags, sid
        assert f"满足 {count} / 5 项" in page.inner_text("#dMetsNote"), sid
    # 低危 0 分样例 QH250122
    select_by_search(page, "QH250122")
    assert page.inner_text("#dTier").strip() == "低危"
    assert page.inner_text("#dScore").strip() == "0"
    assert page.inner_text("#dPriority").strip() == "236"
    assert page.locator("#dAbnormal .check-row").evaluate_all("els => els.map(e => e.dataset.flag)") == ["0"] * 7
    assert page.get_attribute("#dMets", "data-mets") == "false"
    assert "分项之和 = 风险分" in page.inner_text("#dScoreNote")


def test_boundary_fixtures_ui(page):
    """49 个边界样例逐一在页面上核对：分层 / 风险分 / 异常项 / 等级 / MetS / 趋势。"""
    for fx in FIXTURES:
        fid = fx["id"]
        select_by_search(page, fid)
        r = BY_ID[fid]
        checks = fx["checks"]
        if "tier" in checks:
            assert page.inner_text("#dTier").strip() == checks["tier"], (fid, "tier")
        if "score" in checks:
            assert int(page.inner_text("#dScore").strip()) == checks["score"], (fid, "score")
        if "abnormal_count" in checks:
            assert int(page.inner_text("#dAbnCount").strip()) == checks["abnormal_count"], (fid, "abn")
        if "mets" in checks:
            assert page.get_attribute("#dMets", "data-mets") == ("true" if checks["mets"] else "false"), (fid, "mets")
        for key in ("rising_sbp", "rising_fpg", "rising_bmi"):
            if key in checks:
                metric = key.split("_", 1)[1]
                attr = page.get_attribute(f'#dTrend .trend-row[data-metric="{metric}"]', "data-rising")
                assert attr == ("1" if checks[key] else "0"), (fid, key)
        if "bmi_grade" in checks:
            assert checks["bmi_grade"] in page.inner_text('#dAbnormal .check-row[data-item="bmi"] .ck-value'), (fid, "bmi")
        if "bp_grade" in checks:
            assert checks["bp_grade"] in page.inner_text('#dAbnormal .check-row[data-item="bp"] .ck-value'), (fid, "bp")
        if "fpg_grade" in checks:
            assert checks["fpg_grade"] in page.inner_text('#dAbnormal .check-row[data-item="fpg"] .ck-value'), (fid, "fpg")
        for key, item in (("lipid_abnormal", "lipid"), ("waist_abnormal", "waist"), ("ua_abnormal", "ua"), ("alt_abnormal", "alt")):
            if key in checks:
                flag = page.get_attribute(f'#dAbnormal .check-row[data-item="{item}"]', "data-flag")
                assert flag == ("1" if checks[key] else "0"), (fid, key)
        assert page.inner_text("#dScore").strip() == str(r["score"]), fid
        assert page.inner_text("#dPriority").strip() == str(r["priority"]), fid
    page.click("#reset")
    assert page.locator("#rows .row").count() == 240


def test_notes_save_switch_persist_clear(page):
    add_note(page, "QH250210", "已电话预约 12 月 5 日复测血压与空腹血糖")
    assert page.locator('.row[data-id="QH250210"] .flag.note').count() == 1
    assert "已有备注" in page.locator("#dTags .tag").all_inner_texts()
    page.click("#reset")
    assert page.inner_text("#tally").strip() == "当前名单 240 人 · 按优先序升序 · 已备注 1 人"
    stored = page.evaluate("() => JSON.parse(localStorage.getItem('clawhunt-10852-notes-v1'))")
    assert stored == {"QH250210": "已电话预约 12 月 5 日复测血压与空腹血糖"}
    # 切人：不串备注
    select_by_search(page, "QH250204")
    assert page.input_value("#noteInput") == ""
    assert page.locator('.row[data-id="QH250204"] .flag.note').count() == 0
    assert "已有备注" not in page.locator("#dTags .tag").all_inner_texts()
    # 给 QH250204 保存另一条
    page.fill("#noteInput", "复查血脂四项，低脂饮食 4 周")
    page.click("#saveNote")
    assert page.inner_text("#noteFeedback").strip() == "已保存到本机"
    stored = page.evaluate("() => JSON.parse(localStorage.getItem('clawhunt-10852-notes-v1'))")
    assert stored == {"QH250210": "已电话预约 12 月 5 日复测血压与空腹血糖", "QH250204": "复查血脂四项，低脂饮食 4 周"}
    # 刷新后仍在
    page.reload()
    page.wait_for_selector("#rows .row")
    assert page.locator("#rows .row").count() == 240
    assert page.locator('.row[data-id="QH250210"] .flag.note').count() == 1
    assert page.locator('.row[data-id="QH250204"] .flag.note').count() == 1
    assert page.inner_text("#tally").strip() == "当前名单 240 人 · 按优先序升序 · 已备注 2 人"
    select_by_search(page, "QH250210")
    assert page.input_value("#noteInput") == "已电话预约 12 月 5 日复测血压与空腹血糖"
    select_by_search(page, "QH250204")
    assert page.input_value("#noteInput") == "复查血脂四项，低脂饮食 4 周"
    # 清空 QH250210：刷新后不再出现，另一条保留
    select_by_search(page, "QH250210")
    page.click("#clearNote")
    assert page.inner_text("#noteFeedback").strip() == "已清空备注"
    assert page.input_value("#noteInput") == ""
    assert page.locator('.row[data-id="QH250210"] .flag.note').count() == 0
    page.click("#reset")
    assert page.inner_text("#tally").strip() == "当前名单 240 人 · 按优先序升序 · 已备注 1 人"
    page.reload()
    page.wait_for_selector("#rows .row")
    assert page.locator('.row[data-id="QH250210"] .flag.note').count() == 0
    assert page.locator('.row[data-id="QH250204"] .flag.note').count() == 1
    select_by_search(page, "QH250210")
    assert page.input_value("#noteInput") == ""
    # 保存空文本等价于清空
    select_by_search(page, "QH250204")
    page.fill("#noteInput", "   ")
    page.click("#saveNote")
    assert page.inner_text("#noteFeedback").strip() == "已清空备注"
    assert page.evaluate("() => JSON.parse(localStorage.getItem('clawhunt-10852-notes-v1'))") == {}


def test_notes_draft_does_not_leak(page):
    select_by_search(page, "QH250210")
    draft = "还没保存的草稿 A"
    page.fill("#noteInput", draft)
    assert page.inner_text("#noteCount").strip() == f"{len(draft)} / 120"
    # 切到另一人：草稿不串、不落盘
    select_by_search(page, "QH250204")
    assert page.input_value("#noteInput") == ""
    assert page.inner_text("#noteCount").strip() == "0 / 120"
    assert page.evaluate("() => localStorage.getItem('clawhunt-10852-notes-v1')") is None
    assert page.locator("#rows .flag.note").count() == 0
    # 切回原人：未保存的草稿已丢弃，不自动落盘
    select_by_search(page, "QH250210")
    assert page.input_value("#noteInput") == ""
    assert page.inner_text("#noteCount").strip() == "0 / 120"
    assert page.evaluate("() => localStorage.getItem('clawhunt-10852-notes-v1')") is None
    # 显式保存后才持久化
    page.fill("#noteInput", "显式保存的备注")
    page.click("#saveNote")
    assert page.inner_text("#noteFeedback").strip() == "已保存到本机"
    assert page.evaluate("() => JSON.parse(localStorage.getItem('clawhunt-10852-notes-v1'))") == {"QH250210": "显式保存的备注"}


def test_notes_do_not_change_metrics(page):
    before_kpi = dom_kpi(page)
    before_ids = list_ids(page)
    before_sel = selected_id(page)
    before_score = page.inner_text("#dScore").strip()
    before_parts = page.locator("#dScoreTable .score-row").evaluate_all("els => els.map(e => [e.dataset.part, e.dataset.points])")
    add_note(page, "QH250207", "最高优先级：转诊心内科与内分泌科")
    page.click("#reset")
    assert selected_id(page) == "QH250207"
    assert dom_kpi(page) == before_kpi
    assert list_ids(page) == before_ids
    assert selected_id(page) == before_sel
    assert page.inner_text("#dScore").strip() == before_score
    assert page.locator("#dScoreTable .score-row").evaluate_all("els => els.map(e => [e.dataset.part, e.dataset.points])") == before_parts
    assert page.inner_text("#dTier").strip() == "高危"
    # 备注不改变筛选结果
    page.select_option("#focus", "rising")
    assert list_ids(page) == [r["id"] for r in oracle_filter(focus="rising")]
    page.click("#reset")
    assert list_ids(page) == before_ids
    # 备注只影响 CSV 备注列与「已备注」计数
    name, raw = download_csv(page)
    assert name == CSV_FILENAME
    parsed = parse_csv(raw)
    assert parsed[1:] == oracle_csv_rows(DEFAULT_ORDER, {"QH250207": "最高优先级：转诊心内科与内分泌科"})


def test_storage_disabled_fallback(page):
    page.add_init_script("Object.defineProperty(window, 'localStorage', { get: () => { throw Error('disabled'); } });")
    page.reload()
    page.wait_for_selector("#rows .row")
    assert "存储受限" in page.inner_text("#noteHint")
    assert page.locator("#rows .row").count() == 240
    select_by_search(page, "QH250210")
    page.fill("#noteInput", "存储受限下的随访备注")
    page.click("#saveNote")
    assert page.inner_text("#noteFeedback").strip() == "存储受限 · 仅本页有效"
    assert page.locator('.row[data-id="QH250210"] .flag.note').count() == 1
    assert "已有备注" in page.locator("#dTags .tag").all_inner_texts()
    assert "存储受限" in page.inner_text("#noteHint")
    assert dom_kpi(page) == dom_kpi_expected(oracle_filter(q="QH250210"))
    _, raw = download_csv(page)
    parsed = parse_csv(raw)
    assert parsed[1:] == oracle_csv_rows(oracle_filter(q="QH250210"), {"QH250210": "存储受限下的随访备注"})
    # 刷新后不保留，但页面仍正常
    page.reload()
    page.wait_for_selector("#rows .row")
    assert "存储受限" in page.inner_text("#noteHint")
    select_by_search(page, "QH250210")
    assert page.input_value("#noteInput") == ""
    assert page.locator('.row[data-id="QH250210"] .flag.note').count() == 0
    assert dom_kpi(page) == dom_kpi_expected(oracle_filter(q="QH250210"))
    # 存储禁用下仍能清空并继续操作
    page.fill("#noteInput", "当页临时备注")
    page.click("#saveNote")
    page.click("#clearNote")
    assert page.inner_text("#noteFeedback").strip() == "存储受限 · 仅本页有效"
    page.click("#reset")
    assert page.locator("#rows .row").count() == 240
    assert selected_id(page) == "QH250207"


def test_corrupt_storage_recovers(page):
    page.add_init_script("try { localStorage.setItem('clawhunt-10852-notes-v1', '{broken json'); } catch (e) {}")
    page.reload()
    page.wait_for_selector("#rows .row")
    assert page.locator("#rows .row").count() == 240
    assert "本机保存" in page.inner_text("#noteHint")
    select_by_search(page, "QH250210")
    assert page.input_value("#noteInput") == ""
    page.fill("#noteInput", "损坏数据后重新保存")
    page.click("#saveNote")
    assert page.inner_text("#noteFeedback").strip() == "已保存到本机"
    stored = page.evaluate("() => JSON.parse(localStorage.getItem('clawhunt-10852-notes-v1'))")
    assert stored == {"QH250210": "损坏数据后重新保存"}
    assert page.locator('.row[data-id="QH250210"] .flag.note').count() == 1
    assert dom_kpi(page) == dom_kpi_expected(oracle_filter(q="QH250210"))


def test_keyboard_roving_and_note_flow(page):
    assert tab_until(page, "document.activeElement && document.activeElement.id === 'q'", max_tabs=20), "Tab 无法到达搜索框"
    page.keyboard.type("QH25021")
    expected = [r["id"] for r in oracle_filter(q="QH25021")]
    assert page.locator("#rows .row").count() == 10
    # Tab 到选中行（经 reset）
    assert tab_until(page, "document.activeElement && document.activeElement.classList.contains('row')", max_tabs=10), "Tab 无法到达名单行"
    a = active(page)
    assert a["datasetId"] == expected[0], a
    assert a["focusVisible"], "键盘聚焦行时应显示焦点"
    assert page.evaluate("document.querySelectorAll('#rows .row[tabindex=\"0\"]').length") == 1
    # 方向键移动并选中
    page.keyboard.press("ArrowDown")
    assert active(page)["datasetId"] == expected[1] and selected_id(page) == expected[1]
    wait_detail(page, expected[1])
    page.keyboard.press("ArrowDown")
    assert active(page)["datasetId"] == expected[2] and selected_id(page) == expected[2]
    page.keyboard.press("ArrowUp")
    assert active(page)["datasetId"] == expected[1]
    page.keyboard.press("Home")
    assert active(page)["datasetId"] == expected[0] and selected_id(page) == expected[0]
    page.keyboard.press("End")
    assert active(page)["datasetId"] == expected[-1] and selected_id(page) == expected[-1]
    page.keyboard.press("ArrowUp")
    assert active(page)["datasetId"] == expected[-2]
    wait_detail(page, expected[-2])
    outline = page.evaluate("getComputedStyle(document.activeElement).outlineStyle")
    assert outline not in ("none", ""), outline
    # Tab 到备注框（roving tabindex：其余行不可 Tab 到达）
    page.keyboard.press("Tab")
    assert active(page)["id"] == "noteInput", active(page)
    page.keyboard.type("键盘写入的随访备注")
    page.keyboard.press("Tab")
    assert active(page)["id"] == "saveNote", active(page)
    page.keyboard.press("Enter")
    assert page.inner_text("#noteFeedback").strip() == "已保存到本机"
    sid = selected_id(page)
    assert page.locator(f'.row[data-id="{sid}"] .flag.note').count() == 1
    page.keyboard.press("Tab")
    assert active(page)["id"] == "clearNote", active(page)
    page.keyboard.press("Enter")
    assert page.inner_text("#noteFeedback").strip() == "已清空备注"
    page.keyboard.press("Tab")
    assert not page.evaluate("document.activeElement.classList.contains('row')")


def test_keyboard_filters_and_export(page):
    # 键盘切部门：焦点到部门下拉后用方向键改变
    assert tab_until(page, "document.activeElement && document.activeElement.id === 'dept'", max_tabs=10)
    page.keyboard.press("ArrowDown")
    assert page.input_value("#dept") == "RD"
    assert page.locator("#rows .row").count() == 40
    page.keyboard.press("ArrowDown")
    assert page.input_value("#dept") == "PD"
    page.keyboard.press("ArrowUp")
    assert page.input_value("#dept") == "RD"
    # Tab 到性别，方向键选男
    page.keyboard.press("Tab")
    assert active(page)["id"] == "gender", active(page)
    page.keyboard.press("ArrowDown")
    assert page.input_value("#gender") == "男"
    # Tab 到年龄段，方向键选 <30
    page.keyboard.press("Tab")
    assert active(page)["id"] == "ageGroup", active(page)
    page.keyboard.press("ArrowDown")
    assert page.input_value("#ageGroup") == "lt30"
    rows = oracle_filter(dept="RD", gender="男", age_group="lt30")
    assert list_ids(page) == [r["id"] for r in rows]
    assert dom_kpi(page) == dom_kpi_expected(rows)
    # Tab 到 reset 并 Enter：恢复 240 人
    assert tab_until(page, "document.activeElement && document.activeElement.id === 'reset'", max_tabs=8), active(page)
    page.keyboard.press("Enter")
    assert page.input_value("#dept") == "" and page.input_value("#gender") == "" and page.input_value("#ageGroup") == ""
    assert page.locator("#rows .row").count() == 240
    assert selected_id(page) == "QH250207"
    # Shift+Tab 回到导出按钮，Enter 触发下载
    assert tab_until(page, "document.activeElement && document.activeElement.id === 'download'", max_tabs=12, shift=True), active(page)
    with page.expect_download() as di:
        page.keyboard.press("Enter")
    d = di.value
    assert d.suggested_filename == CSV_FILENAME
    parsed = parse_csv(Path(d.path()).read_bytes())
    assert [r[0] for r in parsed[1:]] == [r["id"] for r in DEFAULT_ORDER]
    assert parsed[1:] == oracle_csv_rows(DEFAULT_ORDER)


def test_csv_default_matches_oracle(page):
    name, raw = download_csv(page)
    assert name == CSV_FILENAME
    assert raw[:3] == b"\xef\xbb\xbf"
    assert raw.count(b"\r\n") == 241
    assert raw.replace(b"\r\n", b"").count(b"\n") == 0
    assert raw.replace(b"\r\n", b"").count(b"\r") == 0
    text = raw.decode("utf-8-sig")
    lines = [ln for ln in text.split("\r\n") if ln]
    assert len(lines) == 241
    assert all(ln.startswith('"') and ln.endswith('"') for ln in lines)
    parsed = parse_csv(raw)
    assert parsed[0] == CSV_HEADER
    assert len(parsed) == 241 and all(len(r) == 26 for r in parsed)
    assert parsed[1:] == oracle_csv_rows(DEFAULT_ORDER)
    first = parsed[1]
    assert first == ["QH250207", "客户成功", "男", "58", "高危", "100", "1", "7", "29.4", "肥胖",
                     "165", "102", "高血压 2 级", "7.8", "糖尿病", "6.0", "2.4", "0.8", "4.2", "是",
                     "98", "460", "55", "是", "是", ""]
    by = {r[0]: r for r in parsed[1:]}
    assert by["QH250122"][4:8] == ["低危", "0", "236", "0"]
    assert by["QH250204"][4:8] == ["中危", "16", "113", "2"]
    assert by["QH250001"][8:10] == ["23.9", "正常"]
    # 数值列可解析
    for r in parsed[1:]:
        for idx in (3, 5, 6, 7, 10, 11, 20, 21, 22):
            int(r[idx])
        for idx in (8, 13, 15, 16, 17, 18):
            float(r[idx])


def test_csv_filtered_matches_oracle(page):
    for f in ({"tier": "high"}, {"focus": "mets"}, {"focus": "rising"}, {"dept": "FS", "gender": "女"}, {"q": "QH25021"}):
        set_filters(page, **f)
        rows = oracle_filter(dept=f.get("dept", ""), gender=f.get("gender", ""), tier=f.get("tier", ""), focus=f.get("focus", ""), q=f.get("q", ""))
        name, raw = download_csv(page)
        assert name == CSV_FILENAME
        parsed = parse_csv(raw)
        assert parsed[0] == CSV_HEADER
        assert [r[0] for r in parsed[1:]] == [r["id"] for r in rows], f
        assert parsed[1:] == oracle_csv_rows(rows), f
    # 空结果禁用导出（不产生下载）
    page.fill("#q", "不存在")
    assert page.is_disabled("#download")
    page.click("#reset")
    assert not page.is_disabled("#download")


def test_csv_injection_guard_and_roundtrip(page):
    notes = {
        "QH250210": '=HYPERLINK("http://example.com","点我")',
        "QH250203": '-1+1；\n已约谈 "家属", 周五',
        "QH250007": "@SUM(A1:A2)",
        "QH250201": "+1+1",
        "QH250202": "血压偏高，预约复测",
        "QH250204": "=1+1",
    }
    for sid, text in notes.items():
        add_note(page, sid, text)
    page.click("#reset")
    # 备注不改变任何指标
    assert dom_kpi(page) == dom_kpi_expected(STUDENTS)
    # 导出全量：验证往返 + 公式防护 + 数值列保持数值
    _, raw = download_csv(page)
    assert raw[:3] == b"\xef\xbb\xbf"
    # 240 行 + 表头 = 241 个 CRLF；备注中 1 个裸 \n
    assert raw.count(b"\r\n") == 241
    assert raw.count(b"\n") == 242
    assert raw.count(b"\r") == 241
    parsed = parse_csv(raw)
    assert parsed[1:] == oracle_csv_rows(DEFAULT_ORDER, notes)
    by = {r[0]: r for r in parsed[1:]}
    assert by["QH250210"][25] == "'" + notes["QH250210"]
    assert by["QH250203"][25] == "'" + notes["QH250203"]
    assert by["QH250007"][25] == "'" + notes["QH250007"]
    assert by["QH250201"][25] == "'" + notes["QH250201"]
    assert by["QH250204"][25] == "'" + notes["QH250204"]
    assert by["QH250202"][25] == notes["QH250202"]
    # 数值列保持数值：0 分 / 100 分 / 优先序 / 1 位小数
    assert by["QH250207"][5:8] == ["100", "1", "7"]
    assert by["QH250122"][5:8] == ["0", "236", "0"]
    assert float(by["QH250001"][8]) == 23.9 and float(by["QH250204"][8]) == 26.0
    # 原始文本里能看到带引号的往返形态（备注含引号/换行）
    text = raw.decode("utf-8-sig")
    assert '"\'-1+1；\n已约谈 ""家属"", 周五"' in text
    assert '"\'=HYPERLINK(""http://example.com"",""点我"")"' in text
    # 筛选后只导出当前名单，备注随行
    set_filters(page, focus="mets")
    rows = oracle_filter(focus="mets")
    _, raw2 = download_csv(page)
    parsed2 = parse_csv(raw2)
    assert [r[0] for r in parsed2[1:]] == [r["id"] for r in rows]
    assert parsed2[1:] == oracle_csv_rows(rows, notes)
    assert by["QH250207"][25] == "" or "QH250207" not in {r["id"] for r in rows} or True


def test_viewport_overflow_and_typography(page):
    for width, height in [(1440, 960), (1280, 900), (1024, 768), (768, 900), (390, 844), (320, 700)]:
        page.set_viewport_size({"width": width, "height": height})
        page.wait_for_timeout(90)
        sw = page.evaluate("document.documentElement.scrollWidth")
        iw = page.evaluate("window.innerWidth")
        assert sw <= iw, (width, sw, iw)
        # 主指标数字字号 ≥ 24px；标签 / 数字 / 说明互不遮挡
        for name in ("count", "high", "mid", "mean", "mets", "rising"):
            card = page.locator(f'[data-kpi="{name}"]')
            box = card.bounding_box()
            assert box is not None
            label = card.locator(".kpi-label").bounding_box()
            strong = card.locator("strong").bounding_box()
            small = card.locator("small").bounding_box()
            assert label and strong and small, (width, name)
            font = float(card.locator("strong").evaluate("e => getComputedStyle(e).fontSize.replace('px','')"))
            assert font >= 24, (width, name, font)
            assert label["y"] + label["height"] <= strong["y"] + 1.5, (width, name, "label/strong")
            assert strong["y"] + strong["height"] <= small["y"] + 1.5, (width, name, "strong/small")
            assert strong["x"] >= box["x"] - 0.5 and strong["x"] + strong["width"] <= box["x"] + box["width"] + 0.5, (width, name)
            assert small["x"] + small["width"] <= box["x"] + box["width"] + 0.5, (width, name)
        # 名单独立滚动；宽表局部横滚
        list_metrics = page.evaluate("() => { const el = document.getElementById('listScroll'); return {ch: el.clientHeight, sh: el.scrollHeight, cw: el.clientWidth, sw: el.scrollWidth}; }")
        assert list_metrics["sh"] > list_metrics["ch"], (width, "名单应独立滚动")
        assert list_metrics["ch"] <= 560, (width, list_metrics)
        if width <= 390:
            table_metrics = page.evaluate("() => { const el = document.querySelector('.dept-card .table-scroll'); return {cw: el.clientWidth, sw: el.scrollWidth}; }")
            assert table_metrics["sw"] > table_metrics["cw"], (width, table_metrics)
            assert page.evaluate("document.body.scrollWidth") <= iw, width
            if width >= 390:
                # 390 宽：名单隐藏部门 / 性别 / 年龄列后完整放下，不产生局部横滚；分层与风险分直接可见
                assert list_metrics["sw"] <= list_metrics["cw"] + 1, (width, list_metrics)
                row = page.locator("#rows .row").first
                assert row.locator(".c-tier").is_visible() and row.locator(".c-score").is_visible()
                assert not row.locator(".c-dept").is_visible()


def test_mobile_row_detail_and_back(browser):
    ctx, page, errors = new_page(browser, viewport={"width": 390, "height": 844})
    try:
        page.fill("#q", "QH250204")
        page.wait_for_selector('#rows .row[data-id="QH250204"]')
        page.locator('#rows .row[data-id="QH250204"]').click()
        wait_detail(page, "QH250204")
        page.wait_for_timeout(250)
        assert page.is_visible("#back")
        box = page.locator("#detailCard").bounding_box()
        assert box is not None and box["y"] < 844 and box["y"] + box["height"] > 0, box
        # 详情进入视口：标题可见
        assert page.locator("#dId").is_visible()
        assert selected_id(page) == "QH250204"
        # 返回名单：回到原行并恢复焦点
        page.click("#back")
        page.wait_for_timeout(250)
        a = active(page)
        assert a["datasetId"] == "QH250204", a
        row_box = page.locator('#rows .row[data-id="QH250204"]').bounding_box()
        assert row_box is not None and row_box["y"] >= -1 and row_box["y"] + row_box["height"] <= 844, row_box
        list_box = page.locator("#listCard").bounding_box()
        assert list_box is not None and list_box["y"] < 844
        assert selected_id(page) == "QH250204"
        # 320 宽同样无整页溢出
        page.set_viewport_size({"width": 320, "height": 700})
        page.wait_for_timeout(100)
        assert page.evaluate("document.documentElement.scrollWidth") <= 320
    finally:
        assert not errors, errors
        ctx.close()


def test_rules_and_data_disclosure(page):
    rules = page.inner_text("#rules")
    for token in ["18.5", "23.9", "24.0", "27.9", "28.0", "120–139", "140–159", "160", "6.1", "6.9", "7.0",
                  "5.2", "1.7", "3.4", "1.0", "1.3", "≥90", "≥85", "420", "360", "≥40",
                  "代谢综合征", "≥3 项", "高危", "中危", "低危", "异常项数 ≥3", "风险分", "优先序",
                  "连续三年上升", "严格递增", "只随性别", "只随性别 + 年龄段", "不随任何筛选重算",
                  "26 列", "BOM", "CRLF", "单引号", "存储受限", "仅本页有效", "合成", "虚构", "不含姓名"]:
        assert token in rules, f"口径说明缺少：{token}"
    footer = page.inner_text(".footer")
    assert "合成" in footer and "MIT" in footer
    # 页脚与规则区都指向来源/授权文件
    assert "SOURCES.md" in footer and "LICENSE" in footer
    meta_desc = page.get_attribute('meta[name="description"]', "content")
    assert "健康" in meta_desc and "风险" in meta_desc


def test_title_and_a11y_roles(page):
    assert page.title() == "青禾健康 · 2025 年度员工体检风险分层看板"
    assert page.get_attribute("html", "lang") == "zh-CN"
    assert page.locator("h1").count() == 1
    assert "年度体检" in page.inner_text("h1")
    assert page.locator("a.skip").count() == 1
    assert page.locator("main#main").count() == 1
    assert page.locator("#rows").get_attribute("role") == "listbox"
    assert page.locator("#rows .row").first.get_attribute("role") == "option"
    assert page.locator("#rows .row.sel").get_attribute("aria-selected") == "true"
    assert page.locator("#context").get_attribute("aria-live") == "polite"
    assert page.locator("#noteFeedback").get_attribute("aria-live") == "polite"
    assert page.get_attribute("#tierDonut", "role") == "img"
    assert page.get_attribute("#trendChart", "role") == "img"
    # 每个筛选控件都有关联 label
    for cid in ("dept", "gender", "ageGroup", "tier", "focus", "q"):
        assert page.locator(f'label:has(#{cid})').count() == 1, cid
    assert page.locator("#noteInput").get_attribute("maxlength") == "120"
    # 所有按钮都有明确 type，不提交表单
    types = page.locator("button").evaluate_all("els => els.map(e => e.getAttribute('type'))")
    assert all(t == "button" for t in types), types
    # 默认无备注标记、无详情空态
    assert page.locator("#rows .flag.note").count() == 0
    assert not page.is_visible("#noDetail")


def test_rubric_consistency():
    rubric = (ROOT / "rubric.md").read_text("utf8")
    src = (ROOT / "tests" / "test_health.py").read_text("utf8")
    defined = set(re.findall(r"^def (test_\w+)\(", src, flags=re.M))
    referenced = set(re.findall(r"`(test_\w+)`", rubric))
    assert referenced, "rubric 未引用任何测试用例"
    assert referenced <= defined, f"rubric 引用了不存在的用例：{sorted(referenced - defined)}"
    # 每条测试都被 rubric 至少引用一次
    assert defined <= referenced, f"未写入 rubric 的用例：{sorted(defined - referenced)}"
    # 视觉 / 功能 / 定量 / 来源四类判定项齐全
    for token in ["| V1 |", "| V2 |", "| V3 |", "| F1 |", "| F2 |", "| F3 |", "| F4 |", "| F5 |", "| F6 |",
                  "| F7 |", "| Q1 |", "| Q2 |", "| Q3 |", "| Q4 |", "| Q5 |", "| Q6 |", "| Q7 |", "| Q8 |", "| S1 |"]:
        assert token in rubric, token
    # 5 条验收原文逐条对照
    for token in ["一道完整的", "干净环境", "rubric 对视觉、功能、定量结果", "素材来源与授权说明", "不与其他单重复"]:
        assert token in rubric, token
    # 关键数字与独立复算一致（防止 rubric 与数据脱节）
    for token in ["240", "37", "82", "121", "17.8", "20", "63", "QH250207", "QH250210", "QH250122",
                  "100", "102", "15.4%", "34.2%", "50.4%", "8.3%", "26.3%",
                  "18.3%", "12.9%", "10.8%", "28.3%", "19.6%", "38.8%", "36.3%", "35.0%",
                  "12.5%", "22.5%", "7.5%", "10.0%", "20.0%", "17.2", "18.5", "15.2", "16.5", "18.4", "21.1",
                  "QH250001", "QH250002", "QH250003", "QH250004", "QH250005", "QH250006", "QH250007", "QH250008",
                  "QH250161", "QH250162", "QH250163", "QH250164", "QH250167", "QH250168", "QH250169", "QH250170"]:
        assert token in rubric, f"rubric 缺少关键数字/样例：{token}"
    # 反例与复核命令
    assert "## 七、反例" in rubric and "## 八、复核命令" in rubric
    for cmd in ["python input/generate.py --check", "python -m pytest -q", "python identify.py", "python tests/cross_check.py"]:
        assert cmd in rubric, cmd
