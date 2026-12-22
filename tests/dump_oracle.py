# -*- coding: utf-8 -*-
"""独立复算关键数字：输出与 rubric.md 的 Q1–Q8 逐项对应，供验收方快速对账。

用法（包根）：
    python tests/dump_oracle.py                       # 打印到标准输出
    python tests/dump_oracle.py --out evidence/oracle.txt
    python tests/dump_oracle.py --check               # 校验 evidence/oracle.txt 与当前输出一致
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

import test_health as T  # noqa: E402  （复用独立复算，不引用 reference/ 代码）


def render() -> str:
    out = []
    add = out.append
    add("# 青禾科技 2025 年度员工健康体检 · 独立复算关键数字")
    add(f"# 数据：input/health.json（schema={T.META['schema']}，{len(T.RAW)} 名员工，{len(T.FIXTURES)} 个边界样例）")
    add("# 由 tests/dump_oracle.py 生成；只使用 Python 标准库独立复算，不引用 reference/ 代码。")
    add("")
    add("[1] 总体（全量 240 人）")
    k = T.oracle_kpi(T.STUDENTS)
    add(f"参检人数: {k['n']}（男 {k['male']} · 女 {k['female']}）")
    add(f"风险分层: 高危 {k['high']}（{k['high_rate']}）· 中危 {k['mid']}（{k['mid_rate']}）· 低危 {k['low']}（{k['low'] / k['n'] * 100:.1f}%）")
    add(f"平均风险分: {T.fmt1(k['mean'])}（最高 {k['max']} · 最低 {k['min']}）")
    add(f"代谢综合征: {k['mets']}（{k['mets_rate']}）")
    add(f"连续三年上升: {k['rising']}（{k['rising_rate']}）")
    add(f"异常项总数: {sum(r['abnormal_count'] for r in T.STUDENTS)}；人均 {T.fmt1(T.half_up(sum(r['abnormal_count'] for r in T.STUDENTS) * 10, k['n']))}")
    ages = {key: sum(1 for r in T.STUDENTS if r['age_group'] == key) for key, _, _ in T.AGE_GROUPS}
    add(f"年龄组: <30 {ages['lt30']} · 30–39 {ages['30s']} · 40–49 {ages['40s']} · ≥50 {ages['50plus']}")
    add("")
    add("[2] 异常项检出（7 项；全量）")
    for x in T.oracle_abnormal(T.STUDENTS):
        add(f"  {x['key']:<6} {x['label']:<8} {x['count']:>3} 人 · {x['rate']}")
    add("")
    add("[3] 风险分层构成（全量）")
    tiers = T.oracle_tier(T.STUDENTS)
    for key in ("high", "mid", "low"):
        add(f"  {T.TIER_LABEL[key]}: {tiers[key]['count']} 人 · {tiers[key]['pct']}")
    add("")
    add("[4] 部门对比（全量；只随性别 + 年龄段变化）")
    add("  部门 | 人数 | 高危 | 高危率 | 平均风险分 | 平均异常项 | MetS | 连续三年上升")
    for d in T.oracle_dept("", ""):
        add(f"  {d['name']} | {d['n']} | {d['high']} | {d['high_rate']} | {T.fmt1(d['mean_score'])} | {T.fmt1(d['mean_abn'])} | {d['mets']} | {d['rising']}")
    add("")
    add("[5] 三年趋势（只随性别变化；全量）")
    tr = T.oracle_trend("")
    for key, label in (("bp", "血压偏高率"), ("fpg", "血糖偏高率"), ("bmi", "超重肥胖率")):
        vals = tr["series"][key]
        add(f"  {label}: " + " · ".join(f"{v['year']} {T.fmt1(v['tenths'])}%（{v['count']} 人）" for v in vals))
    for g in ("男", "女"):
        tg = T.oracle_trend(g)
        add(f"  {g}（{tg['n']} 人）: " + " · ".join(
            f"{key} " + "/".join(f"{T.fmt1(v['tenths'])}%" for v in tg["series"][key]) for key in ("bp", "fpg", "bmi")))
    add("")
    add("[6] 优先序前 10（风险分↓ → 异常项数↓ → 年龄↓ → 编号↑）")
    for r in T.DEFAULT_ORDER[:10]:
        add(f"  {r['priority']:>2}. {r['id']} {r['dept']} {r['gender']} {r['age']} 岁 · {r['tier']} · 风险分 {r['score']} · 异常 {r['abnormal_count']} · MetS {'是' if r['mets'] else '否'} · 上升 {'是' if r['rising']['any'] else '否'}")
    add("")
    add("[7] 同分 16 组（验证 异常项数 → 年龄 → 编号；节选）")
    for sid in ("QH250115", "QH250204", "QH250152", "QH250231", "QH250203", "QH250201", "QH250182", "QH250007", "QH250219", "QH250167", "QH250227"):
        r = T.BY_ID[sid]
        add(f"  优先序 {r['priority']:>3} · {sid} · {r['age']} 岁 · 异常 {r['abnormal_count']} · 风险分 {r['score']} · {r['tier']}")
    add("")
    add("[8] 边界样例 49 个（独立复算结果）")
    add("  id | 分层 | 风险分 | 异常项 | MetS | 上升(SBP/FPG/BMI) | 说明")
    for fx in T.FIXTURES:
        r = T.BY_ID[fx["id"]]
        add(f"  {fx['id']} | {r['tier']} | {r['score']} | {r['abnormal_count']} | {'是' if r['mets'] else '否'} | "
            f"{'是' if r['rising']['sbp'] else '否'}/{'是' if r['rising']['fpg'] else '否'}/{'是' if r['rising']['bmi'] else '否'} | {fx['kind']}")
    add("")
    add("[9] 明细样例（风险分拆解 / 趋势 / 判定）")
    for sid in ("QH250207", "QH250210", "QH250122", "QH250204", "QH250161", "QH250162", "QH250163", "QH250164", "QH250167", "QH250168", "QH250169", "QH250170"):
        r = T.BY_ID[sid]
        parts = " + ".join(f"{k}={v}" for k, v in r["score_parts"].items())
        add(f"  {sid} · {r['dept']} · {r['gender']} · {r['age']} 岁 · 优先序 {r['priority']} · {r['tier']} · 风险分 {r['score']}（原始 {r['raw_score']}）")
        add(f"    拆解: {parts}")
        add(f"    BMI {T.fmt1(r['bmi_t'])}（{r['bmi_grade']}）· 血压 {r['sbp']}/{r['dbp']}（{r['bp_grade']}）· 血糖 {T.fmt1(r['fpg_t'])}（{r['fpg_grade']}）· 血脂异常 {'是' if r['lipid_abnormal'] else '否'} · 腰围 {r['waist_cm']} · 尿酸 {r['ua']} · ALT {r['alt']}")
        add(f"    异常项: {', '.join(r['abnormal']) or '无'} · MetS {r['mets_count']}/5 {'成立' if r['mets'] else '不成立'}")
        add(f"    趋势: SBP {r['trend']['sbp']} · FPG {[T.fmt1(x) for x in r['trend']['fpg']]} · BMI {[T.fmt1(x) for x in r['trend']['bmi']]} · 连续上升 {r['rising']['any']}")
    add("")
    add("[10] CSV 行数与首行（26 列，独立复算）")
    rows = T.oracle_csv_rows(T.DEFAULT_ORDER)
    add(f"  数据行 {len(rows)} + 表头 1 行 = {len(rows) + 1} 行；列数 {len(T.CSV_HEADER)}")
    add("  表头: " + ",".join(T.CSV_HEADER))
    add("  首行: " + ",".join(rows[0]))
    add("  末行: " + ",".join(rows[-1]))
    add("")
    add("[11] 去重与来源")
    add("  同批 B1 题包逐字节相同文件 0 个（见 evidence/cross-check.txt）；brief / 数据指纹见 evidence/identify.txt。")
    return "\n".join(out) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description="输出/校验独立复算关键数字")
    ap.add_argument("--out", default="")
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()
    text = render()
    target = T.ROOT / "evidence" / "oracle.txt"
    if args.check:
        if not target.exists():
            print("[fail] evidence/oracle.txt 不存在")
            return 1
        if target.read_text("utf8") != text:
            print("[fail] evidence/oracle.txt 与当前独立复算不一致，请重新生成")
            return 1
        print("[ok] evidence/oracle.txt 与独立复算一致")
        return 0
    if args.out:
        out = T.ROOT / args.out
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_bytes(text.encode("utf-8"))
        print(f"[ok] 已写入 {args.out}（{len(text)} 字符）")
    else:
        print(text, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
