# -*- coding: utf-8 -*-
"""青禾科技 2025 年度员工健康体检：合成数据生成器（固定种子、无外部依赖）。

用法（包根）：
    python input/generate.py            # 重建 input/health.json 与 reference/data.js
    python input/generate.py --check    # 只校验磁盘文件与重新生成结果逐字节一致

数据为虚构演练数据：240 名员工 × 6 个部门 × 3 年（2023/2024/2025）体检记录，
其中 48 人为显式边界样例（见 meta.boundary_fixtures）。所有随机数来自固定种子的
纯整数 LCG，不依赖 Python 版本或 random 模块，任意 Python 3.9+ 环境可重建同一份数据。
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA_JSON = ROOT / "input" / "health.json"
DATA_JS = ROOT / "reference" / "data.js"

SEED = 20251114
TOTAL = 240
YEARS = [2023, 2024, 2025]
CSV_FILENAME = "青禾科技-2025年度体检-风险名单.csv"

DEPARTMENTS = [
    ("RD", "研发中心"),
    ("PD", "产品设计"),
    ("MO", "市场运营"),
    ("SC", "供应链"),
    ("FS", "财务共享"),
    ("CS", "客户成功"),
]

AGE_POOL = [
    24, 25, 26, 27, 28, 29, 25, 27,
    30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 35, 37,
    40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 42, 45,
    50, 51, 52, 53, 54, 55, 56, 58,
]

# 异常项（顺序即页面与 CSV 的展示顺序）
ABNORMAL_ITEMS = [
    {"key": "bmi", "label": "BMI 异常"},
    {"key": "bp", "label": "血压异常"},
    {"key": "fpg", "label": "血糖异常"},
    {"key": "lipid", "label": "血脂异常"},
    {"key": "waist", "label": "腰围超标"},
    {"key": "ua", "label": "尿酸偏高"},
    {"key": "alt", "label": "ALT 偏高"},
]

CSV_COLUMNS = [
    "编号", "部门", "性别", "年龄", "风险分层", "风险分", "优先序", "异常项数",
    "BMI", "BMI分级", "收缩压", "舒张压", "血压分级",
    "空腹血糖", "血糖分级", "总胆固醇", "甘油三酯", "高密度脂蛋白", "低密度脂蛋白",
    "血脂异常", "腰围", "尿酸", "ALT", "代谢综合征", "连续三年上升", "随访备注",
]
CSV_TEXT_COLUMNS = [0, 1, 2, 4, 9, 12, 14, 19, 23, 24, 25]

# 正常基线（用于边界样例：除显式覆盖外均为正常值）
NORMAL = {
    "height_cm": 170, "weight_kg": 63.6, "waist_cm": 78,
    "sbp": 118, "dbp": 76, "fpg": 5.0,
    "tc": 4.6, "tg": 1.1, "hdl": 1.4, "ldl": 2.5,
    "ua": 320, "alt": 22,
}
NORMAL_KEYS = tuple(NORMAL)


class Rng:
    """64 位 LCG；只做整数运算，跨 Python 版本可复现。"""

    MASK = (1 << 64) - 1

    def __init__(self, seed: int):
        self.state = seed & self.MASK

    def next(self) -> int:
        self.state = (self.state * 6364136223846793005 + 1442695040888963407) & self.MASK
        return self.state

    def int(self, n: int) -> int:
        return (self.next() >> 33) % n

    def shuffle(self, seq):
        out = list(seq)
        for i in range(len(out) - 1, 0, -1):
            j = self.int(i + 1)
            out[i], out[j] = out[j], out[i]
        return out


def half_up(num: int, den: int) -> int:
    """整数 half-up 取整（den > 0）；用于把百分位/十分位等写成整数。"""
    return (2 * num + den) // (2 * den)


def bmi_tenths(weight_kg, height_cm) -> int:
    """BMI 保留 1 位小数（half-up），返回十分位整数。"""
    weight_t = int(round(float(weight_kg) * 10))
    return half_up(weight_t * 10000, height_cm * height_cm)


def build_cohort():
    rng = Rng(SEED)
    employees = []
    for d_idx, (dept_id, dept_name) in enumerate(DEPARTMENTS):
        ages = rng.shuffle(AGE_POOL)
        for pos in range(1, 41):
            seq = d_idx * 40 + pos
            gender = "男" if pos <= 24 else "女"
            age = ages[pos - 1]
            height = 165 + rng.int(20) if gender == "男" else 152 + rng.int(19)
            # BMI 目标分布：多数 19.5–25.5，约两成超重、少量肥胖与偏瘦
            bmi_target = 195 + rng.int(61)          # 19.5–25.5
            if rng.int(5) == 0:
                bmi_target += 20 + rng.int(40)      # +2.0–5.9
            if rng.int(6) == 0:
                bmi_target += 10 + rng.int(12)      # +1.0–2.1
            if rng.int(25) == 0:
                bmi_target = 170 + rng.int(15)      # 17.0–18.4（偏瘦）
            weight_t = half_up(bmi_target * height * height, 10000)
            weight = weight_t / 10.0
            if gender == "男":
                waist = 75 + half_up((bmi_target - 210) * 21, 100) + rng.int(8) - 3
            else:
                waist = 67 + half_up((bmi_target - 210) * 20, 100) + rng.int(8) - 3
            waist = max(60, min(112, waist))

            sbp = 104 + (age - 24) // 2 + half_up((bmi_target - 210) * 12, 100) + rng.int(22) - 7
            if rng.int(8) == 0:
                sbp += 10 + rng.int(12)
            if rng.int(30) == 0:
                sbp += 18 + rng.int(10)
            sbp = max(96, min(182, sbp))
            dbp = 66 + (age - 24) // 4 + half_up((bmi_target - 210) * 8, 100) + rng.int(14) - 5
            if rng.int(10) == 0:
                dbp += 8 + rng.int(8)
            dbp = max(58, min(112, dbp))

            fpg = 46 + rng.int(13)          # 4.6–5.8
            if rng.int(7) == 0:
                fpg += 6                    # 5.2–6.4（部分受损）
            if rng.int(22) == 0:
                fpg += 12                   # 5.8–7.0（部分糖尿病）
            fpg = max(42, min(80, fpg))

            tc = 38 + rng.int(14)           # 3.8–5.1
            if rng.int(6) == 0:
                tc += 1 + rng.int(13)       # 4.8–6.4（部分 ≥5.2）
            tg = 7 + rng.int(10)            # 0.7–1.6
            if rng.int(6) == 0:
                tg += 1 + rng.int(13)       # 0.8–2.9（部分 ≥1.7）
            hdl = (9 + rng.int(10)) if gender == "男" else (11 + rng.int(9))
            ldl = 18 + rng.int(16)          # 1.8–3.3
            if rng.int(7) == 0:
                ldl += 1 + rng.int(13)      # 1.9–4.6（部分 ≥3.4）
            ua = (300 + rng.int(100)) if gender == "男" else (230 + rng.int(90))
            if rng.int(7) == 0:
                ua += (20 + rng.int(120)) if gender == "男" else (40 + rng.int(100))
            alt = 12 + rng.int(22)          # 12–33
            if rng.int(7) == 0:
                alt += 7 + rng.int(25)      # 19–58（部分 ≥40）

            # 约 7% 的自然队列呈现代谢综合征组合（腰围 + TG + HDL + 血压，部分伴血糖偏高）
            if rng.int(14) == 0:
                if gender == "男":
                    waist = 90 + rng.int(9)
                    hdl = 8 + rng.int(2)    # 0.8–0.9
                else:
                    waist = 85 + rng.int(8)
                    hdl = 10 + rng.int(3)   # 1.0–1.2
                tg = 18 + rng.int(9)        # 1.8–2.6
                sbp = 130 + rng.int(9)      # 130–138
                dbp = 85 + rng.int(8)       # 85–92
                fpg = 58 + rng.int(8)       # 5.8–6.5

            # 历史两年：用“当年较上一年变化”反推，正向变化偏少（连续三年上升约三成）
            d24_sbp, d23_sbp = rng.int(12) - 7, rng.int(12) - 7
            d24_dbp, d23_dbp = rng.int(10) - 6, rng.int(10) - 6
            d24_fpg, d23_fpg = rng.int(12) - 7, rng.int(12) - 7
            d24_bmi, d23_bmi = rng.int(12) - 7, rng.int(12) - 7
            d24_waist, d23_waist = rng.int(10) - 6, rng.int(10) - 6
            h_sbp4, h_sbp3 = sbp - d24_sbp, sbp - d24_sbp - d23_sbp
            h_dbp4, h_dbp3 = dbp - d24_dbp, dbp - d24_dbp - d23_dbp
            h_fpg4, h_fpg3 = fpg - d24_fpg, fpg - d24_fpg - d23_fpg
            cur_bmi = bmi_tenths(weight, height)
            h_bmi4, h_bmi3 = cur_bmi - d24_bmi, cur_bmi - d24_bmi - d23_bmi
            h_waist4, h_waist3 = waist - d24_waist, waist - d24_waist - d23_waist

            def clamp(v, lo, hi):
                return max(lo, min(hi, v))

            history = {
                "2023": {
                    "sbp": clamp(h_sbp3, 92, 185),
                    "dbp": clamp(h_dbp3, 55, 115),
                    "fpg": clamp(h_fpg3, 42, 85) / 10.0,
                    "bmi": clamp(h_bmi3, 160, 360) / 10.0,
                    "waist": clamp(h_waist3, 58, 115),
                },
                "2024": {
                    "sbp": clamp(h_sbp4, 92, 185),
                    "dbp": clamp(h_dbp4, 55, 115),
                    "fpg": clamp(h_fpg4, 42, 85) / 10.0,
                    "bmi": clamp(h_bmi4, 160, 360) / 10.0,
                    "waist": clamp(h_waist4, 58, 115),
                },
            }
            employees.append({
                "id": f"QH25{seq:04d}",
                "dept_id": dept_id,
                "dept": dept_name,
                "gender": gender,
                "age": age,
                "height_cm": height,
                "weight_kg": weight,
                "waist_cm": waist,
                "sbp": sbp,
                "dbp": dbp,
                "fpg": fpg / 10.0,
                "tc": tc / 10.0,
                "tg": tg / 10.0,
                "hdl": hdl / 10.0,
                "ldl": ldl / 10.0,
                "ua": ua,
                "alt": alt,
                "history": history,
            })
    return employees


def hist(sbp3, dbp3, fpg3, bmi3, waist3, sbp4, dbp4, fpg4, bmi4, waist4):
    """构造 2023 / 2024 两年历史记录。"""
    return {
        "2023": {"sbp": sbp3, "dbp": dbp3, "fpg": fpg3, "bmi": bmi3, "waist": waist3},
        "2024": {"sbp": sbp4, "dbp": dbp4, "fpg": fpg4, "bmi": bmi4, "waist": waist4},
    }


# 边界样例：id 落在各自部门号段内；未列出的字段沿用 NORMAL；history 缺省等于当年值（不构成上升）。
# checks 是“独立复算”必须命中的预期值，测试会逐项断言（防止样例与口径脱节）。
FIXTURES = [
    # ---- 研发中心：BMI 与血压边界 ----
    {"id": "QH250001", "kind": "BMI 23.9（<24.0 正常边界）", "age": 34, "gender": "男",
     "height_cm": 170, "weight_kg": 69.0,
     "checks": {"bmi_grade": "正常", "abnormal_count": 0, "tier": "低危", "score": 3}},
    {"id": "QH250002", "kind": "BMI 24.0（超重下边界）", "age": 35, "gender": "男",
     "height_cm": 170, "weight_kg": 69.4,
     "checks": {"bmi_grade": "超重", "abnormal_count": 1, "tier": "低危", "score": 10}},
    {"id": "QH250003", "kind": "BMI 27.9（超重上边界）", "age": 36, "gender": "男",
     "height_cm": 170, "weight_kg": 80.6,
     "checks": {"bmi_grade": "超重", "abnormal_count": 1, "tier": "低危", "score": 10}},
    {"id": "QH250004", "kind": "BMI 28.0（肥胖下边界）", "age": 37, "gender": "男",
     "height_cm": 170, "weight_kg": 80.9,
     "checks": {"bmi_grade": "肥胖", "abnormal_count": 1, "tier": "低危", "score": 17}},
    {"id": "QH250005", "kind": "血压 139/89（正常高值上边界）", "age": 38, "gender": "男",
     "sbp": 139, "dbp": 89,
     "checks": {"bp_grade": "正常高值", "abnormal_count": 0, "tier": "低危", "score": 8}},
    {"id": "QH250006", "kind": "血压 140/90（高血压 1 级下边界）", "age": 39, "gender": "男",
     "sbp": 140, "dbp": 90,
     "checks": {"bp_grade": "高血压 1 级", "abnormal_count": 1, "tier": "中危", "score": 13}},
    {"id": "QH250007", "kind": "血压 159/99（高血压 1 级上边界）", "age": 40, "gender": "男",
     "sbp": 159, "dbp": 99,
     "checks": {"bp_grade": "高血压 1 级", "abnormal_count": 1, "tier": "中危", "score": 16}},
    {"id": "QH250008", "kind": "血压 160/100（高血压 2 级下边界）", "age": 41, "gender": "男",
     "sbp": 160, "dbp": 100,
     "checks": {"bp_grade": "高血压 2 级", "abnormal_count": 1, "tier": "高危", "score": 22}},
    # ---- 产品设计：血糖、血脂边界 ----
    {"id": "QH250041", "kind": "空腹血糖 6.0（正常上边界）", "age": 44, "gender": "女", "fpg": 6.0,
     "checks": {"fpg_grade": "正常", "abnormal_count": 0, "tier": "低危", "score": 6}},
    {"id": "QH250042", "kind": "空腹血糖 6.1（空腹血糖受损下边界）", "age": 45, "gender": "女", "fpg": 6.1,
     "checks": {"fpg_grade": "空腹血糖受损", "abnormal_count": 1, "tier": "中危", "score": 13}},
    {"id": "QH250043", "kind": "空腹血糖 6.9（空腹血糖受损上边界）", "age": 46, "gender": "女", "fpg": 6.9,
     "checks": {"fpg_grade": "空腹血糖受损", "abnormal_count": 1, "tier": "中危", "score": 13}},
    {"id": "QH250044", "kind": "空腹血糖 7.0（糖尿病下边界）", "age": 47, "gender": "女", "fpg": 7.0,
     "checks": {"fpg_grade": "糖尿病", "abnormal_count": 1, "tier": "高危", "score": 20}},
    {"id": "QH250045", "kind": "总胆固醇 5.2（男，血脂异常下边界）", "age": 40, "gender": "男",
     "tc": 5.2, "tg": 1.1, "ldl": 2.5, "hdl": 1.4,
     "checks": {"lipid_abnormal": True, "abnormal_count": 1, "tier": "中危", "score": 12}},
    {"id": "QH250046", "kind": "TC 5.1 / TG 1.6 / LDL 3.3 / HDL 1.0（男，全部正常上边界）", "age": 41, "gender": "男",
     "tc": 5.1, "tg": 1.6, "ldl": 3.3, "hdl": 1.0,
     "checks": {"lipid_abnormal": False, "abnormal_count": 0, "tier": "低危", "score": 6}},
    {"id": "QH250047", "kind": "女性 HDL 1.3（正常下边界）", "age": 42, "gender": "女",
     "tc": 4.6, "tg": 1.1, "ldl": 2.5, "hdl": 1.3,
     "checks": {"lipid_abnormal": False, "abnormal_count": 0, "tier": "低危", "score": 6}},
    {"id": "QH250048", "kind": "女性 HDL 1.2（<1.3 异常）", "age": 43, "gender": "女",
     "tc": 4.6, "tg": 1.1, "ldl": 2.5, "hdl": 1.2,
     "checks": {"lipid_abnormal": True, "abnormal_count": 1, "tier": "中危", "score": 12}},
    {"id": "QH250049", "kind": "甘油三酯 1.7（男，血脂异常下边界）", "age": 44, "gender": "男",
     "tc": 4.5, "tg": 1.7, "ldl": 2.6, "hdl": 1.1,
     "checks": {"lipid_abnormal": True, "abnormal_count": 1, "tier": "中危", "score": 12}},
    {"id": "QH250050", "kind": "甘油三酯 1.6（男，正常上边界）", "age": 45, "gender": "男",
     "tc": 4.5, "tg": 1.6, "ldl": 2.6, "hdl": 1.1,
     "checks": {"lipid_abnormal": False, "abnormal_count": 0, "tier": "低危", "score": 6}},
    # ---- 市场运营：腰围、尿酸、ALT 边界 ----
    {"id": "QH250081", "kind": "腰围 89（男，正常上边界）", "age": 36, "gender": "男", "waist_cm": 89,
     "checks": {"waist_abnormal": False, "abnormal_count": 0, "tier": "低危", "score": 3}},
    {"id": "QH250082", "kind": "腰围 90（男，超标下边界）", "age": 37, "gender": "男", "waist_cm": 90,
     "checks": {"waist_abnormal": True, "abnormal_count": 1, "tier": "低危", "score": 9}},
    {"id": "QH250083", "kind": "腰围 84（女，正常上边界）", "age": 38, "gender": "女", "waist_cm": 84,
     "checks": {"waist_abnormal": False, "abnormal_count": 0, "tier": "低危", "score": 3}},
    {"id": "QH250084", "kind": "腰围 85（女，超标下边界）", "age": 39, "gender": "女", "waist_cm": 85,
     "checks": {"waist_abnormal": True, "abnormal_count": 1, "tier": "低危", "score": 9}},
    {"id": "QH250085", "kind": "尿酸 419 + ALT 39（男，正常上边界）", "age": 40, "gender": "男",
     "ua": 419, "alt": 39,
     "checks": {"ua_abnormal": False, "alt_abnormal": False, "abnormal_count": 0, "tier": "低危", "score": 6}},
    {"id": "QH250086", "kind": "尿酸 420（男，偏高下边界）", "age": 41, "gender": "男", "ua": 420,
     "checks": {"ua_abnormal": True, "abnormal_count": 1, "tier": "低危", "score": 11}},
    {"id": "QH250087", "kind": "尿酸 359 + ALT 39（女，正常上边界）", "age": 42, "gender": "女",
     "ua": 359, "alt": 39,
     "checks": {"ua_abnormal": False, "alt_abnormal": False, "abnormal_count": 0, "tier": "低危", "score": 6}},
    {"id": "QH250088", "kind": "尿酸 360（女，偏高下边界）", "age": 43, "gender": "女", "ua": 360,
     "checks": {"ua_abnormal": True, "abnormal_count": 1, "tier": "低危", "score": 11}},
    {"id": "QH250089", "kind": "ALT 40（偏高下边界）", "age": 44, "gender": "男", "alt": 40,
     "checks": {"alt_abnormal": True, "abnormal_count": 1, "tier": "低危", "score": 11}},
    {"id": "QH250090", "kind": "ALT 39（正常上边界）", "age": 45, "gender": "男", "alt": 39,
     "checks": {"alt_abnormal": False, "abnormal_count": 0, "tier": "低危", "score": 6}},
    # ---- 供应链：偏瘦、同分同年龄 ----
    {"id": "QH250121", "kind": "BMI 18.4（偏瘦上边界）", "age": 28, "gender": "女",
     "height_cm": 170, "weight_kg": 53.2,
     "checks": {"bmi_grade": "偏瘦", "abnormal_count": 1, "tier": "低危", "score": 4}},
    {"id": "QH250122", "kind": "BMI 18.5（正常下边界）", "age": 28, "gender": "男",
     "height_cm": 170, "weight_kg": 53.5,
     "checks": {"bmi_grade": "正常", "abnormal_count": 0, "tier": "低危", "score": 0}},
    {"id": "QH250123", "kind": "同分同年龄并列 A（女，34 岁，BMI 24.5）", "age": 34, "gender": "女",
     "height_cm": 170, "weight_kg": 70.8,
     "checks": {"bmi_grade": "超重", "abnormal_count": 1, "tier": "低危", "score": 10}},
    {"id": "QH250124", "kind": "同分同年龄并列 B（男，34 岁，BMI 24.5；按编号排 A 之后）", "age": 34, "gender": "男",
     "height_cm": 170, "weight_kg": 70.8,
     "checks": {"bmi_grade": "超重", "abnormal_count": 1, "tier": "低危", "score": 10}},
    {"id": "QH250125", "kind": "血压 145/92（高血压 1 级）", "age": 36, "gender": "男", "sbp": 145, "dbp": 92,
     "checks": {"bp_grade": "高血压 1 级", "abnormal_count": 1, "tier": "中危", "score": 13}},
    {"id": "QH250126", "kind": "超重 + 腰围超标（异常 2 项 → 中危，MetS 不成立）", "age": 42, "gender": "女",
     "height_cm": 170, "weight_kg": 75.1, "waist_cm": 86,
     "checks": {"abnormal_count": 2, "mets": False, "tier": "中危", "score": 19}},
    # ---- 财务共享：代谢综合征与风险分层 ----
    {"id": "QH250161", "kind": "MetS 2/5（腰围 + TG；不成立）", "age": 38, "gender": "男",
     "waist_cm": 92, "tg": 1.8, "hdl": 1.1, "sbp": 128, "dbp": 82, "fpg": 5.6,
     "checks": {"mets": False, "abnormal_count": 2, "tier": "中危", "score": 20}},
    {"id": "QH250162", "kind": "MetS 3/5（腰围 + TG + HDL；成立 → 高危）", "age": 39, "gender": "男",
     "waist_cm": 91, "tg": 1.9, "hdl": 0.9, "sbp": 132, "dbp": 84, "fpg": 5.5,
     "checks": {"mets": True, "abnormal_count": 2, "tier": "高危", "score": 30}},
    {"id": "QH250163", "kind": "MetS 3/5（女：腰围 86 + TG 1.8 + HDL 1.2；成立 → 高危）", "age": 40, "gender": "女",
     "waist_cm": 86, "tg": 1.8, "hdl": 1.2, "sbp": 126, "dbp": 80, "fpg": 5.4,
     "checks": {"mets": True, "abnormal_count": 2, "tier": "高危", "score": 33}},
    {"id": "QH250164", "kind": "异常项 3 项（BMI + 血脂 + 腰围）→ 高危", "age": 41, "gender": "女",
     "height_cm": 170, "weight_kg": 75.1, "waist_cm": 88,
     "tc": 5.4, "tg": 1.4, "ldl": 3.2, "hdl": 1.5, "sbp": 122, "dbp": 78, "fpg": 5.2,
     "checks": {"abnormal_count": 3, "mets": False, "tier": "高危", "score": 30}},
    {"id": "QH250165", "kind": "异常项 4 项（BMI + 血脂 + 腰围 + 尿酸；MetS 不成立）→ 高危", "age": 42, "gender": "男",
     "height_cm": 170, "weight_kg": 75.1, "waist_cm": 93,
     "tc": 5.6, "tg": 1.5, "ldl": 3.6, "hdl": 1.2, "sbp": 122, "dbp": 78, "fpg": 5.3, "ua": 440, "alt": 30,
     "checks": {"abnormal_count": 4, "mets": False, "tier": "高危", "score": 35}},
    {"id": "QH250166", "kind": "异常项 5 项（再加 ALT 偏高）→ 高危", "age": 43, "gender": "男",
     "height_cm": 170, "weight_kg": 75.1, "waist_cm": 93,
     "tc": 5.6, "tg": 1.5, "ldl": 3.6, "hdl": 1.2, "sbp": 122, "dbp": 78, "fpg": 5.3, "ua": 440, "alt": 45,
     "checks": {"abnormal_count": 5, "mets": False, "tier": "高危", "score": 40}},
    {"id": "QH250167", "kind": "连续三年上升：收缩压 126→132→138", "age": 45, "gender": "男",
     "sbp": 138, "dbp": 86,
     "history": hist(126, 80, 5.0, 22.0, 78, 132, 83, 5.0, 22.0, 78),
     "checks": {"rising_sbp": True, "rising_fpg": False, "rising_bmi": False,
                "abnormal_count": 0, "tier": "低危", "score": 16}},
    {"id": "QH250168", "kind": "连续三年上升：空腹血糖 5.2→5.6→6.0", "age": 46, "gender": "女", "fpg": 6.0,
     "history": hist(118, 76, 5.2, 22.0, 78, 118, 76, 5.6, 22.0, 78),
     "checks": {"rising_sbp": False, "rising_fpg": True, "rising_bmi": False,
                "abnormal_count": 0, "tier": "低危", "score": 11}},
    {"id": "QH250169", "kind": "连续三年上升：BMI 21.0→22.2→23.5", "age": 47, "gender": "男",
     "height_cm": 170, "weight_kg": 67.9,
     "history": hist(118, 76, 5.0, 21.0, 78, 118, 76, 5.0, 22.2, 78),
     "checks": {"rising_sbp": False, "rising_fpg": False, "rising_bmi": True,
                "abnormal_count": 0, "tier": "低危", "score": 10}},
    {"id": "QH250170", "kind": "非严格递增：2024 与 2025 相等（不构成连续三年上升）", "age": 48, "gender": "男",
     "sbp": 126, "dbp": 78, "fpg": 5.2, "height_cm": 170, "weight_kg": 65.0,
     "history": hist(124, 76, 5.0, 22.0, 78, 126, 78, 5.2, 22.5, 78),
     "checks": {"rising_sbp": False, "rising_fpg": False, "rising_bmi": False,
                "abnormal_count": 0, "tier": "低危", "score": 11}},
    # ---- 客户成功：优先序同分打破 ----
    {"id": "QH250201", "kind": "优先序并列：46 岁、高血压 1 级（16 分 / 异常 1）", "age": 46, "gender": "男",
     "sbp": 145, "dbp": 92,
     "checks": {"abnormal_count": 1, "tier": "中危", "score": 16}},
    {"id": "QH250202", "kind": "优先序并列：53 岁、腰围超标（18 分 / 异常 1）", "age": 53, "gender": "男",
     "waist_cm": 92,
     "checks": {"abnormal_count": 1, "tier": "低危", "score": 18}},
    {"id": "QH250203", "kind": "优先序并列：47 岁、高血压 1 级（16 分 / 异常 1）", "age": 47, "gender": "女",
     "sbp": 142, "dbp": 90,
     "checks": {"abnormal_count": 1, "tier": "中危", "score": 16}},
    {"id": "QH250204", "kind": "优先序并列：33 岁、超重 + 血脂异常（16 分 / 异常 2；同分时异常项多者在前）",
     "age": 33, "gender": "女",
     "height_cm": 170, "weight_kg": 75.1,
     "tc": 5.6, "tg": 1.4, "ldl": 3.6, "hdl": 1.4,
     "checks": {"abnormal_count": 2, "tier": "中危", "score": 16}},
    {"id": "QH250207", "kind": "极端样例：7 项异常 + MetS 5/5 + 三项连续上升（原始 102 封顶 100）",
     "age": 58, "gender": "男",
     "height_cm": 170, "weight_kg": 85.0, "waist_cm": 98,
     "sbp": 165, "dbp": 102, "fpg": 7.8,
     "tc": 6.0, "tg": 2.4, "hdl": 0.8, "ldl": 4.2, "ua": 460, "alt": 55,
     "history": hist(148, 94, 6.8, 27.0, 94, 156, 98, 7.2, 28.2, 96),
     "checks": {"abnormal_count": 7, "mets": True, "tier": "高危", "score": 100,
                "rising_sbp": True, "rising_fpg": True, "rising_bmi": True}},
]


def apply_fixtures(employees):
    by_id = {e["id"]: e for e in employees}
    for fx in FIXTURES:
        emp = by_id[fx["id"]]
        # 边界样例先回到“正常基线”，再应用显式覆盖；未覆盖字段不会残留自然队列的随机值。
        for key in NORMAL_KEYS:
            emp[key] = fx.get(key, NORMAL[key])
        emp["gender"] = fx.get("gender", emp["gender"])
        emp["age"] = fx.get("age", emp["age"])
        cur_bmi = bmi_tenths(emp["weight_kg"], emp["height_cm"]) / 10.0
        if "history" in fx:
            emp["history"] = fx["history"]
        else:
            base = {
                "sbp": emp["sbp"], "dbp": emp["dbp"], "fpg": emp["fpg"],
                "bmi": cur_bmi, "waist": emp["waist_cm"],
            }
            emp["history"] = {"2023": dict(base), "2024": dict(base)}
    return by_id


def build_document():
    employees = build_cohort()
    apply_fixtures(employees)
    fixtures = []
    for fx in FIXTURES:
        fixtures.append({"id": fx["id"], "kind": fx["kind"], "checks": fx["checks"]})

    meta = {
        "schema": "clawhunt-10852-qinghe-health-v1",
        "program": {
            "id": "QH-2025",
            "name": "青禾科技 2025 年度员工健康体检",
            "org": "青禾科技（虚构）",
            "center": "青禾健康管理中心（虚构）",
            "date": "2025-11-14",
            "years": YEARS,
            "total": TOTAL,
            "departments": len(DEPARTMENTS),
            "age_range": [24, 58],
            "note": "年度体检 + 2023/2024 历史指标；所有人员与数值均为合成演练数据。",
        },
        "departments": [{"id": d, "name": n} for d, n in DEPARTMENTS],
        "department_order": [d for d, _ in DEPARTMENTS],
        "gender_order": ["男", "女"],
        "age_groups": [
            {"key": "lt30", "label": "<30", "min": 0, "max": 29},
            {"key": "30s", "label": "30–39", "min": 30, "max": 39},
            {"key": "40s", "label": "40–49", "min": 40, "max": 49},
            {"key": "50plus", "label": "≥50", "min": 50, "max": 200},
        ],
        "tiers": [
            {"key": "high", "label": "高危"},
            {"key": "mid", "label": "中危"},
            {"key": "low", "label": "低危"},
        ],
        "tier_order": ["high", "mid", "low"],
        "focus_options": [
            {"key": "mets", "label": "代谢综合征"},
            {"key": "rising", "label": "连续三年上升"},
            {"key": "bp", "label": "高血压"},
            {"key": "glucose", "label": "血糖异常"},
        ],
        "thresholds": {
            "bmi": {"under": 18.5, "over": 24.0, "obese": 28.0,
                    "labels": {"under": "偏瘦", "normal": "正常", "over": "超重", "obese": "肥胖"}},
            "bp": {"normal_high_sbp": 120, "normal_high_dbp": 80,
                   "ht1_sbp": 140, "ht1_dbp": 90, "ht2_sbp": 160, "ht2_dbp": 100,
                   "labels": {"normal": "正常", "normal_high": "正常高值",
                              "ht1": "高血压 1 级", "ht2": "高血压 2 级"}},
            "fpg": {"impaired": 6.1, "diabetes": 7.0,
                    "labels": {"normal": "正常", "impaired": "空腹血糖受损", "diabetes": "糖尿病"}},
            "lipid": {"tc": 5.2, "tg": 1.7, "ldl": 3.4, "hdl_male": 1.0, "hdl_female": 1.3},
            "waist": {"male": 90, "female": 85},
            "ua": {"male": 420, "female": 360},
            "alt": 40,
            "mets": {"waist": {"male": 90, "female": 85}, "tg": 1.7,
                     "hdl": {"male": 1.0, "female": 1.3},
                     "bp": {"sbp": 130, "dbp": 85}, "fpg": 6.1, "min_components": 3},
        },
        "abnormal_items": ABNORMAL_ITEMS,
        "risk_rules": {
            "tier": {
                "high": ["血压 2 级", "空腹血糖 ≥ 7.0", "代谢综合征成立", "异常项数 ≥ 3"],
                "mid": ["非高危，且满足任一：异常项数 = 2；血压 1 级；空腹血糖受损（6.1–6.9）；血脂异常"],
                "low": "其余（非高危，且异常项数 ≤ 1，且无血压 1 级 / 血糖受损 / 血脂异常）",
            },
            "score_weights": {
                "age": {"lt30": 0, "30s": 3, "40s": 6, "50plus": 12},
                "bmi": {"normal": 0, "under": 4, "over": 7, "obese": 14},
                "bp": {"normal": 0, "normal_high": 5, "ht1": 10, "ht2": 16},
                "fpg": {"normal": 0, "impaired": 7, "diabetes": 14},
                "lipid": 6, "waist": 6, "ua": 5, "alt": 5, "mets": 10,
                "trend": {"sbp": 5, "fpg": 5, "bmi": 4},
            },
            "cap": 100,
            "tie_break": ["风险分降序", "异常项数降序", "年龄降序", "编号升序"],
            "priority_note": "优先序 1 为最高优先级；按“风险分→异常项数→年龄→编号”唯一排序，无并列序号。",
        },
        "trend": {
            "years": YEARS,
            "metrics": [
                {"key": "sbp", "label": "收缩压", "unit": "mmHg"},
                {"key": "fpg", "label": "空腹血糖", "unit": "mmol/L"},
                {"key": "bmi", "label": "BMI", "unit": "kg/m²"},
            ],
            "rising_rule": "2023 < 2024 < 2025（严格递增）；任一年相等或下降即不算连续上升。",
            "chart_series": [
                {"key": "bp", "label": "血压偏高率", "rule": "收缩压 ≥ 140 或 舒张压 ≥ 90"},
                {"key": "fpg", "label": "血糖偏高率", "rule": "空腹血糖 ≥ 6.1"},
                {"key": "bmi", "label": "超重肥胖率", "rule": "BMI ≥ 24.0"},
            ],
        },
        "scope_layers": {
            "overview": {"label": "概览指标、风险分层构成、异常项检出、名单、详情、CSV", "follows": "部门 + 性别 + 年龄段 + 风险分层 + 关注 + 搜索"},
            "department": {"label": "部门对比", "follows": "仅性别 + 年龄段；当前部门只高亮"},
            "trend": {"label": "年度趋势（2023–2025）", "follows": "仅性别"},
            "fixed": {"label": "分级判定、异常项、代谢综合征、风险分、优先序、连续三年上升", "follows": "不随任何筛选重算"},
        },
        "csv": {
            "filename": CSV_FILENAME,
            "columns": CSV_COLUMNS,
            "text_columns": CSV_TEXT_COLUMNS,
            "encoding": "UTF-8 with BOM",
            "line_ending": "CRLF",
            "quote": "所有字段都用双引号包裹，字段内双引号写成两个双引号",
            "formula_guard": "文本列去掉前导空白后若以 = + - @ 开头，前置一个英文单引号；数值列保持数值（含 1 位小数）",
            "note_column": "随访备注（文本列，参与公式防护与引号/换行往返）",
        },
        "boundary_fixtures": fixtures,
        "data_note": "青禾科技、青禾健康管理中心、部门、员工编号、年龄、体检指标与历史记录均为程序生成的虚构数据，不对应任何真实个人、企业或体检机构；不含姓名、手机号、身份证号、住址等个人信息，不含真实生产数据或凭证。",
    }
    return {"meta": meta, "employees": employees}


def render_json(doc) -> bytes:
    return (json.dumps(doc, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def render_js(doc) -> bytes:
    header = "// 本文件由 input/generate.py 生成，请勿手改；与 input/health.json 内容一致。\n"
    return (header + "window.HEALTH_DATA = " + json.dumps(doc, ensure_ascii=False, indent=2) + ";\n").encode("utf-8")


def main() -> int:
    ap = argparse.ArgumentParser(description="生成青禾科技 2025 年度体检合成数据")
    ap.add_argument("--check", action="store_true", help="只校验磁盘文件与重新生成结果一致")
    args = ap.parse_args()
    doc = build_document()
    want_json, want_js = render_json(doc), render_js(doc)
    if args.check:
        ok = True
        for path, want in ((DATA_JSON, want_json), (DATA_JS, want_js)):
            if not path.exists():
                print(f"[fail] 缺少 {path.relative_to(ROOT)}")
                ok = False
            elif path.read_bytes() != want:
                print(f"[fail] {path.relative_to(ROOT)} 与生成器不一致，请重新运行 python input/generate.py")
                ok = False
            else:
                print(f"[ok] {path.relative_to(ROOT)} 与生成器一致（{len(want)} 字节）")
        if ok:
            print(f"[ok] 员工 {len(doc['employees'])} 人 · 边界样例 {len(doc['meta']['boundary_fixtures'])} 个")
        return 0 if ok else 1
    DATA_JSON.parent.mkdir(parents=True, exist_ok=True)
    DATA_JS.parent.mkdir(parents=True, exist_ok=True)
    DATA_JSON.write_bytes(want_json)
    DATA_JS.write_bytes(want_js)
    print(f"[ok] 已写入 input/health.json（{len(want_json)} 字节）与 reference/data.js（{len(want_js)} 字节）")
    print(f"[ok] 员工 {len(doc['employees'])} 人 · 边界样例 {len(doc['meta']['boundary_fixtures'])} 个")
    return 0


if __name__ == "__main__":
    sys.exit(main())
