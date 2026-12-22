// 本文件由 input/generate.py 生成，请勿手改；与 input/health.json 内容一致。
window.HEALTH_DATA = {
  "meta": {
    "schema": "clawhunt-10852-qinghe-health-v1",
    "program": {
      "id": "QH-2025",
      "name": "青禾科技 2025 年度员工健康体检",
      "org": "青禾科技（虚构）",
      "center": "青禾健康管理中心（虚构）",
      "date": "2025-11-14",
      "years": [
        2023,
        2024,
        2025
      ],
      "total": 240,
      "departments": 6,
      "age_range": [
        24,
        58
      ],
      "note": "年度体检 + 2023/2024 历史指标；所有人员与数值均为合成演练数据。"
    },
    "departments": [
      {
        "id": "RD",
        "name": "研发中心"
      },
      {
        "id": "PD",
        "name": "产品设计"
      },
      {
        "id": "MO",
        "name": "市场运营"
      },
      {
        "id": "SC",
        "name": "供应链"
      },
      {
        "id": "FS",
        "name": "财务共享"
      },
      {
        "id": "CS",
        "name": "客户成功"
      }
    ],
    "department_order": [
      "RD",
      "PD",
      "MO",
      "SC",
      "FS",
      "CS"
    ],
    "gender_order": [
      "男",
      "女"
    ],
    "age_groups": [
      {
        "key": "lt30",
        "label": "<30",
        "min": 0,
        "max": 29
      },
      {
        "key": "30s",
        "label": "30–39",
        "min": 30,
        "max": 39
      },
      {
        "key": "40s",
        "label": "40–49",
        "min": 40,
        "max": 49
      },
      {
        "key": "50plus",
        "label": "≥50",
        "min": 50,
        "max": 200
      }
    ],
    "tiers": [
      {
        "key": "high",
        "label": "高危"
      },
      {
        "key": "mid",
        "label": "中危"
      },
      {
        "key": "low",
        "label": "低危"
      }
    ],
    "tier_order": [
      "high",
      "mid",
      "low"
    ],
    "focus_options": [
      {
        "key": "mets",
        "label": "代谢综合征"
      },
      {
        "key": "rising",
        "label": "连续三年上升"
      },
      {
        "key": "bp",
        "label": "高血压"
      },
      {
        "key": "glucose",
        "label": "血糖异常"
      }
    ],
    "thresholds": {
      "bmi": {
        "under": 18.5,
        "over": 24.0,
        "obese": 28.0,
        "labels": {
          "under": "偏瘦",
          "normal": "正常",
          "over": "超重",
          "obese": "肥胖"
        }
      },
      "bp": {
        "normal_high_sbp": 120,
        "normal_high_dbp": 80,
        "ht1_sbp": 140,
        "ht1_dbp": 90,
        "ht2_sbp": 160,
        "ht2_dbp": 100,
        "labels": {
          "normal": "正常",
          "normal_high": "正常高值",
          "ht1": "高血压 1 级",
          "ht2": "高血压 2 级"
        }
      },
      "fpg": {
        "impaired": 6.1,
        "diabetes": 7.0,
        "labels": {
          "normal": "正常",
          "impaired": "空腹血糖受损",
          "diabetes": "糖尿病"
        }
      },
      "lipid": {
        "tc": 5.2,
        "tg": 1.7,
        "ldl": 3.4,
        "hdl_male": 1.0,
        "hdl_female": 1.3
      },
      "waist": {
        "male": 90,
        "female": 85
      },
      "ua": {
        "male": 420,
        "female": 360
      },
      "alt": 40,
      "mets": {
        "waist": {
          "male": 90,
          "female": 85
        },
        "tg": 1.7,
        "hdl": {
          "male": 1.0,
          "female": 1.3
        },
        "bp": {
          "sbp": 130,
          "dbp": 85
        },
        "fpg": 6.1,
        "min_components": 3
      }
    },
    "abnormal_items": [
      {
        "key": "bmi",
        "label": "BMI 异常"
      },
      {
        "key": "bp",
        "label": "血压异常"
      },
      {
        "key": "fpg",
        "label": "血糖异常"
      },
      {
        "key": "lipid",
        "label": "血脂异常"
      },
      {
        "key": "waist",
        "label": "腰围超标"
      },
      {
        "key": "ua",
        "label": "尿酸偏高"
      },
      {
        "key": "alt",
        "label": "ALT 偏高"
      }
    ],
    "risk_rules": {
      "tier": {
        "high": [
          "血压 2 级",
          "空腹血糖 ≥ 7.0",
          "代谢综合征成立",
          "异常项数 ≥ 3"
        ],
        "mid": [
          "非高危，且满足任一：异常项数 = 2；血压 1 级；空腹血糖受损（6.1–6.9）；血脂异常"
        ],
        "low": "其余（非高危，且异常项数 ≤ 1，且无血压 1 级 / 血糖受损 / 血脂异常）"
      },
      "score_weights": {
        "age": {
          "lt30": 0,
          "30s": 3,
          "40s": 6,
          "50plus": 12
        },
        "bmi": {
          "normal": 0,
          "under": 4,
          "over": 7,
          "obese": 14
        },
        "bp": {
          "normal": 0,
          "normal_high": 5,
          "ht1": 10,
          "ht2": 16
        },
        "fpg": {
          "normal": 0,
          "impaired": 7,
          "diabetes": 14
        },
        "lipid": 6,
        "waist": 6,
        "ua": 5,
        "alt": 5,
        "mets": 10,
        "trend": {
          "sbp": 5,
          "fpg": 5,
          "bmi": 4
        }
      },
      "cap": 100,
      "tie_break": [
        "风险分降序",
        "异常项数降序",
        "年龄降序",
        "编号升序"
      ],
      "priority_note": "优先序 1 为最高优先级；按“风险分→异常项数→年龄→编号”唯一排序，无并列序号。"
    },
    "trend": {
      "years": [
        2023,
        2024,
        2025
      ],
      "metrics": [
        {
          "key": "sbp",
          "label": "收缩压",
          "unit": "mmHg"
        },
        {
          "key": "fpg",
          "label": "空腹血糖",
          "unit": "mmol/L"
        },
        {
          "key": "bmi",
          "label": "BMI",
          "unit": "kg/m²"
        }
      ],
      "rising_rule": "2023 < 2024 < 2025（严格递增）；任一年相等或下降即不算连续上升。",
      "chart_series": [
        {
          "key": "bp",
          "label": "血压偏高率",
          "rule": "收缩压 ≥ 140 或 舒张压 ≥ 90"
        },
        {
          "key": "fpg",
          "label": "血糖偏高率",
          "rule": "空腹血糖 ≥ 6.1"
        },
        {
          "key": "bmi",
          "label": "超重肥胖率",
          "rule": "BMI ≥ 24.0"
        }
      ]
    },
    "scope_layers": {
      "overview": {
        "label": "概览指标、风险分层构成、异常项检出、名单、详情、CSV",
        "follows": "部门 + 性别 + 年龄段 + 风险分层 + 关注 + 搜索"
      },
      "department": {
        "label": "部门对比",
        "follows": "仅性别 + 年龄段；当前部门只高亮"
      },
      "trend": {
        "label": "年度趋势（2023–2025）",
        "follows": "仅性别"
      },
      "fixed": {
        "label": "分级判定、异常项、代谢综合征、风险分、优先序、连续三年上升",
        "follows": "不随任何筛选重算"
      }
    },
    "csv": {
      "filename": "青禾科技-2025年度体检-风险名单.csv",
      "columns": [
        "编号",
        "部门",
        "性别",
        "年龄",
        "风险分层",
        "风险分",
        "优先序",
        "异常项数",
        "BMI",
        "BMI分级",
        "收缩压",
        "舒张压",
        "血压分级",
        "空腹血糖",
        "血糖分级",
        "总胆固醇",
        "甘油三酯",
        "高密度脂蛋白",
        "低密度脂蛋白",
        "血脂异常",
        "腰围",
        "尿酸",
        "ALT",
        "代谢综合征",
        "连续三年上升",
        "随访备注"
      ],
      "text_columns": [
        0,
        1,
        2,
        4,
        9,
        12,
        14,
        19,
        23,
        24,
        25
      ],
      "encoding": "UTF-8 with BOM",
      "line_ending": "CRLF",
      "quote": "所有字段都用双引号包裹，字段内双引号写成两个双引号",
      "formula_guard": "文本列去掉前导空白后若以 = + - @ 开头，前置一个英文单引号；数值列保持数值（含 1 位小数）",
      "note_column": "随访备注（文本列，参与公式防护与引号/换行往返）"
    },
    "boundary_fixtures": [
      {
        "id": "QH250001",
        "kind": "BMI 23.9（<24.0 正常边界）",
        "checks": {
          "bmi_grade": "正常",
          "abnormal_count": 0,
          "tier": "低危",
          "score": 3
        }
      },
      {
        "id": "QH250002",
        "kind": "BMI 24.0（超重下边界）",
        "checks": {
          "bmi_grade": "超重",
          "abnormal_count": 1,
          "tier": "低危",
          "score": 10
        }
      },
      {
        "id": "QH250003",
        "kind": "BMI 27.9（超重上边界）",
        "checks": {
          "bmi_grade": "超重",
          "abnormal_count": 1,
          "tier": "低危",
          "score": 10
        }
      },
      {
        "id": "QH250004",
        "kind": "BMI 28.0（肥胖下边界）",
        "checks": {
          "bmi_grade": "肥胖",
          "abnormal_count": 1,
          "tier": "低危",
          "score": 17
        }
      },
      {
        "id": "QH250005",
        "kind": "血压 139/89（正常高值上边界）",
        "checks": {
          "bp_grade": "正常高值",
          "abnormal_count": 0,
          "tier": "低危",
          "score": 8
        }
      },
      {
        "id": "QH250006",
        "kind": "血压 140/90（高血压 1 级下边界）",
        "checks": {
          "bp_grade": "高血压 1 级",
          "abnormal_count": 1,
          "tier": "中危",
          "score": 13
        }
      },
      {
        "id": "QH250007",
        "kind": "血压 159/99（高血压 1 级上边界）",
        "checks": {
          "bp_grade": "高血压 1 级",
          "abnormal_count": 1,
          "tier": "中危",
          "score": 16
        }
      },
      {
        "id": "QH250008",
        "kind": "血压 160/100（高血压 2 级下边界）",
        "checks": {
          "bp_grade": "高血压 2 级",
          "abnormal_count": 1,
          "tier": "高危",
          "score": 22
        }
      },
      {
        "id": "QH250041",
        "kind": "空腹血糖 6.0（正常上边界）",
        "checks": {
          "fpg_grade": "正常",
          "abnormal_count": 0,
          "tier": "低危",
          "score": 6
        }
      },
      {
        "id": "QH250042",
        "kind": "空腹血糖 6.1（空腹血糖受损下边界）",
        "checks": {
          "fpg_grade": "空腹血糖受损",
          "abnormal_count": 1,
          "tier": "中危",
          "score": 13
        }
      },
      {
        "id": "QH250043",
        "kind": "空腹血糖 6.9（空腹血糖受损上边界）",
        "checks": {
          "fpg_grade": "空腹血糖受损",
          "abnormal_count": 1,
          "tier": "中危",
          "score": 13
        }
      },
      {
        "id": "QH250044",
        "kind": "空腹血糖 7.0（糖尿病下边界）",
        "checks": {
          "fpg_grade": "糖尿病",
          "abnormal_count": 1,
          "tier": "高危",
          "score": 20
        }
      },
      {
        "id": "QH250045",
        "kind": "总胆固醇 5.2（男，血脂异常下边界）",
        "checks": {
          "lipid_abnormal": true,
          "abnormal_count": 1,
          "tier": "中危",
          "score": 12
        }
      },
      {
        "id": "QH250046",
        "kind": "TC 5.1 / TG 1.6 / LDL 3.3 / HDL 1.0（男，全部正常上边界）",
        "checks": {
          "lipid_abnormal": false,
          "abnormal_count": 0,
          "tier": "低危",
          "score": 6
        }
      },
      {
        "id": "QH250047",
        "kind": "女性 HDL 1.3（正常下边界）",
        "checks": {
          "lipid_abnormal": false,
          "abnormal_count": 0,
          "tier": "低危",
          "score": 6
        }
      },
      {
        "id": "QH250048",
        "kind": "女性 HDL 1.2（<1.3 异常）",
        "checks": {
          "lipid_abnormal": true,
          "abnormal_count": 1,
          "tier": "中危",
          "score": 12
        }
      },
      {
        "id": "QH250049",
        "kind": "甘油三酯 1.7（男，血脂异常下边界）",
        "checks": {
          "lipid_abnormal": true,
          "abnormal_count": 1,
          "tier": "中危",
          "score": 12
        }
      },
      {
        "id": "QH250050",
        "kind": "甘油三酯 1.6（男，正常上边界）",
        "checks": {
          "lipid_abnormal": false,
          "abnormal_count": 0,
          "tier": "低危",
          "score": 6
        }
      },
      {
        "id": "QH250081",
        "kind": "腰围 89（男，正常上边界）",
        "checks": {
          "waist_abnormal": false,
          "abnormal_count": 0,
          "tier": "低危",
          "score": 3
        }
      },
      {
        "id": "QH250082",
        "kind": "腰围 90（男，超标下边界）",
        "checks": {
          "waist_abnormal": true,
          "abnormal_count": 1,
          "tier": "低危",
          "score": 9
        }
      },
      {
        "id": "QH250083",
        "kind": "腰围 84（女，正常上边界）",
        "checks": {
          "waist_abnormal": false,
          "abnormal_count": 0,
          "tier": "低危",
          "score": 3
        }
      },
      {
        "id": "QH250084",
        "kind": "腰围 85（女，超标下边界）",
        "checks": {
          "waist_abnormal": true,
          "abnormal_count": 1,
          "tier": "低危",
          "score": 9
        }
      },
      {
        "id": "QH250085",
        "kind": "尿酸 419 + ALT 39（男，正常上边界）",
        "checks": {
          "ua_abnormal": false,
          "alt_abnormal": false,
          "abnormal_count": 0,
          "tier": "低危",
          "score": 6
        }
      },
      {
        "id": "QH250086",
        "kind": "尿酸 420（男，偏高下边界）",
        "checks": {
          "ua_abnormal": true,
          "abnormal_count": 1,
          "tier": "低危",
          "score": 11
        }
      },
      {
        "id": "QH250087",
        "kind": "尿酸 359 + ALT 39（女，正常上边界）",
        "checks": {
          "ua_abnormal": false,
          "alt_abnormal": false,
          "abnormal_count": 0,
          "tier": "低危",
          "score": 6
        }
      },
      {
        "id": "QH250088",
        "kind": "尿酸 360（女，偏高下边界）",
        "checks": {
          "ua_abnormal": true,
          "abnormal_count": 1,
          "tier": "低危",
          "score": 11
        }
      },
      {
        "id": "QH250089",
        "kind": "ALT 40（偏高下边界）",
        "checks": {
          "alt_abnormal": true,
          "abnormal_count": 1,
          "tier": "低危",
          "score": 11
        }
      },
      {
        "id": "QH250090",
        "kind": "ALT 39（正常上边界）",
        "checks": {
          "alt_abnormal": false,
          "abnormal_count": 0,
          "tier": "低危",
          "score": 6
        }
      },
      {
        "id": "QH250121",
        "kind": "BMI 18.4（偏瘦上边界）",
        "checks": {
          "bmi_grade": "偏瘦",
          "abnormal_count": 1,
          "tier": "低危",
          "score": 4
        }
      },
      {
        "id": "QH250122",
        "kind": "BMI 18.5（正常下边界）",
        "checks": {
          "bmi_grade": "正常",
          "abnormal_count": 0,
          "tier": "低危",
          "score": 0
        }
      },
      {
        "id": "QH250123",
        "kind": "同分同年龄并列 A（女，34 岁，BMI 24.5）",
        "checks": {
          "bmi_grade": "超重",
          "abnormal_count": 1,
          "tier": "低危",
          "score": 10
        }
      },
      {
        "id": "QH250124",
        "kind": "同分同年龄并列 B（男，34 岁，BMI 24.5；按编号排 A 之后）",
        "checks": {
          "bmi_grade": "超重",
          "abnormal_count": 1,
          "tier": "低危",
          "score": 10
        }
      },
      {
        "id": "QH250125",
        "kind": "血压 145/92（高血压 1 级）",
        "checks": {
          "bp_grade": "高血压 1 级",
          "abnormal_count": 1,
          "tier": "中危",
          "score": 13
        }
      },
      {
        "id": "QH250126",
        "kind": "超重 + 腰围超标（异常 2 项 → 中危，MetS 不成立）",
        "checks": {
          "abnormal_count": 2,
          "mets": false,
          "tier": "中危",
          "score": 19
        }
      },
      {
        "id": "QH250161",
        "kind": "MetS 2/5（腰围 + TG；不成立）",
        "checks": {
          "mets": false,
          "abnormal_count": 2,
          "tier": "中危",
          "score": 20
        }
      },
      {
        "id": "QH250162",
        "kind": "MetS 3/5（腰围 + TG + HDL；成立 → 高危）",
        "checks": {
          "mets": true,
          "abnormal_count": 2,
          "tier": "高危",
          "score": 30
        }
      },
      {
        "id": "QH250163",
        "kind": "MetS 3/5（女：腰围 86 + TG 1.8 + HDL 1.2；成立 → 高危）",
        "checks": {
          "mets": true,
          "abnormal_count": 2,
          "tier": "高危",
          "score": 33
        }
      },
      {
        "id": "QH250164",
        "kind": "异常项 3 项（BMI + 血脂 + 腰围）→ 高危",
        "checks": {
          "abnormal_count": 3,
          "mets": false,
          "tier": "高危",
          "score": 30
        }
      },
      {
        "id": "QH250165",
        "kind": "异常项 4 项（BMI + 血脂 + 腰围 + 尿酸；MetS 不成立）→ 高危",
        "checks": {
          "abnormal_count": 4,
          "mets": false,
          "tier": "高危",
          "score": 35
        }
      },
      {
        "id": "QH250166",
        "kind": "异常项 5 项（再加 ALT 偏高）→ 高危",
        "checks": {
          "abnormal_count": 5,
          "mets": false,
          "tier": "高危",
          "score": 40
        }
      },
      {
        "id": "QH250167",
        "kind": "连续三年上升：收缩压 126→132→138",
        "checks": {
          "rising_sbp": true,
          "rising_fpg": false,
          "rising_bmi": false,
          "abnormal_count": 0,
          "tier": "低危",
          "score": 16
        }
      },
      {
        "id": "QH250168",
        "kind": "连续三年上升：空腹血糖 5.2→5.6→6.0",
        "checks": {
          "rising_sbp": false,
          "rising_fpg": true,
          "rising_bmi": false,
          "abnormal_count": 0,
          "tier": "低危",
          "score": 11
        }
      },
      {
        "id": "QH250169",
        "kind": "连续三年上升：BMI 21.0→22.2→23.5",
        "checks": {
          "rising_sbp": false,
          "rising_fpg": false,
          "rising_bmi": true,
          "abnormal_count": 0,
          "tier": "低危",
          "score": 10
        }
      },
      {
        "id": "QH250170",
        "kind": "非严格递增：2024 与 2025 相等（不构成连续三年上升）",
        "checks": {
          "rising_sbp": false,
          "rising_fpg": false,
          "rising_bmi": false,
          "abnormal_count": 0,
          "tier": "低危",
          "score": 11
        }
      },
      {
        "id": "QH250201",
        "kind": "优先序并列：46 岁、高血压 1 级（16 分 / 异常 1）",
        "checks": {
          "abnormal_count": 1,
          "tier": "中危",
          "score": 16
        }
      },
      {
        "id": "QH250202",
        "kind": "优先序并列：53 岁、腰围超标（18 分 / 异常 1）",
        "checks": {
          "abnormal_count": 1,
          "tier": "低危",
          "score": 18
        }
      },
      {
        "id": "QH250203",
        "kind": "优先序并列：47 岁、高血压 1 级（16 分 / 异常 1）",
        "checks": {
          "abnormal_count": 1,
          "tier": "中危",
          "score": 16
        }
      },
      {
        "id": "QH250204",
        "kind": "优先序并列：33 岁、超重 + 血脂异常（16 分 / 异常 2；同分时异常项多者在前）",
        "checks": {
          "abnormal_count": 2,
          "tier": "中危",
          "score": 16
        }
      },
      {
        "id": "QH250207",
        "kind": "极端样例：7 项异常 + MetS 5/5 + 三项连续上升（原始 102 封顶 100）",
        "checks": {
          "abnormal_count": 7,
          "mets": true,
          "tier": "高危",
          "score": 100,
          "rising_sbp": true,
          "rising_fpg": true,
          "rising_bmi": true
        }
      }
    ],
    "data_note": "青禾科技、青禾健康管理中心、部门、员工编号、年龄、体检指标与历史记录均为程序生成的虚构数据，不对应任何真实个人、企业或体检机构；不含姓名、手机号、身份证号、住址等个人信息，不含真实生产数据或凭证。"
  },
  "employees": [
    {
      "id": "QH250001",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 34,
      "height_cm": 170,
      "weight_kg": 69.0,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 23.9,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 23.9,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250002",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 35,
      "height_cm": 170,
      "weight_kg": 69.4,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 24.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 24.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250003",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 36,
      "height_cm": 170,
      "weight_kg": 80.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 27.9,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 27.9,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250004",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 37,
      "height_cm": 170,
      "weight_kg": 80.9,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 28.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 28.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250005",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 38,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 139,
      "dbp": 89,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 139,
          "dbp": 89,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 139,
          "dbp": 89,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250006",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 39,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 140,
      "dbp": 90,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 140,
          "dbp": 90,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 140,
          "dbp": 90,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250007",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 40,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 159,
      "dbp": 99,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 159,
          "dbp": 99,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 159,
          "dbp": 99,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250008",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 41,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 160,
      "dbp": 100,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 160,
          "dbp": 100,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 160,
          "dbp": 100,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250009",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 56,
      "height_cm": 175,
      "weight_kg": 69.5,
      "waist_cm": 81,
      "sbp": 119,
      "dbp": 70,
      "fpg": 6.3,
      "tc": 4.0,
      "tg": 1.3,
      "hdl": 1.5,
      "ldl": 2.3,
      "ua": 380,
      "alt": 13,
      "history": {
        "2023": {
          "sbp": 121,
          "dbp": 68,
          "fpg": 6.6,
          "bmi": 22.6,
          "waist": 83
        },
        "2024": {
          "sbp": 123,
          "dbp": 70,
          "fpg": 7.0,
          "bmi": 22.4,
          "waist": 81
        }
      }
    },
    {
      "id": "QH250010",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 36,
      "height_cm": 176,
      "weight_kg": 61.0,
      "waist_cm": 75,
      "sbp": 119,
      "dbp": 69,
      "fpg": 5.2,
      "tc": 4.8,
      "tg": 1.1,
      "hdl": 1.1,
      "ldl": 1.8,
      "ua": 373,
      "alt": 33,
      "history": {
        "2023": {
          "sbp": 121,
          "dbp": 76,
          "fpg": 5.3,
          "bmi": 20.2,
          "waist": 78
        },
        "2024": {
          "sbp": 115,
          "dbp": 75,
          "fpg": 5.3,
          "bmi": 20.0,
          "waist": 80
        }
      }
    },
    {
      "id": "QH250011",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 35,
      "height_cm": 178,
      "weight_kg": 71.0,
      "waist_cm": 75,
      "sbp": 124,
      "dbp": 68,
      "fpg": 5.6,
      "tc": 4.4,
      "tg": 1.5,
      "hdl": 0.9,
      "ldl": 2.9,
      "ua": 396,
      "alt": 41,
      "history": {
        "2023": {
          "sbp": 129,
          "dbp": 72,
          "fpg": 6.1,
          "bmi": 23.0,
          "waist": 76
        },
        "2024": {
          "sbp": 127,
          "dbp": 71,
          "fpg": 5.4,
          "bmi": 22.7,
          "waist": 77
        }
      }
    },
    {
      "id": "QH250012",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 27,
      "height_cm": 180,
      "weight_kg": 70.3,
      "waist_cm": 76,
      "sbp": 107,
      "dbp": 73,
      "fpg": 5.2,
      "tc": 3.8,
      "tg": 1.0,
      "hdl": 1.1,
      "ldl": 4.3,
      "ua": 363,
      "alt": 19,
      "history": {
        "2023": {
          "sbp": 114,
          "dbp": 74,
          "fpg": 5.8,
          "bmi": 22.5,
          "waist": 86
        },
        "2024": {
          "sbp": 109,
          "dbp": 70,
          "fpg": 5.2,
          "bmi": 22.3,
          "waist": 82
        }
      }
    },
    {
      "id": "QH250013",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 27,
      "height_cm": 168,
      "weight_kg": 62.7,
      "waist_cm": 79,
      "sbp": 117,
      "dbp": 65,
      "fpg": 5.5,
      "tc": 4.2,
      "tg": 1.6,
      "hdl": 1.5,
      "ldl": 2.9,
      "ua": 417,
      "alt": 12,
      "history": {
        "2023": {
          "sbp": 125,
          "dbp": 73,
          "fpg": 5.9,
          "bmi": 22.7,
          "waist": 84
        },
        "2024": {
          "sbp": 122,
          "dbp": 70,
          "fpg": 5.2,
          "bmi": 22.5,
          "waist": 80
        }
      }
    },
    {
      "id": "QH250014",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 42,
      "height_cm": 183,
      "weight_kg": 96.4,
      "waist_cm": 89,
      "sbp": 147,
      "dbp": 78,
      "fpg": 5.1,
      "tc": 3.8,
      "tg": 1.4,
      "hdl": 1.3,
      "ldl": 2.3,
      "ua": 332,
      "alt": 27,
      "history": {
        "2023": {
          "sbp": 146,
          "dbp": 82,
          "fpg": 5.9,
          "bmi": 28.9,
          "waist": 92
        },
        "2024": {
          "sbp": 150,
          "dbp": 80,
          "fpg": 5.7,
          "bmi": 28.8,
          "waist": 87
        }
      }
    },
    {
      "id": "QH250015",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 24,
      "height_cm": 173,
      "weight_kg": 85.9,
      "waist_cm": 95,
      "sbp": 111,
      "dbp": 67,
      "fpg": 5.2,
      "tc": 4.8,
      "tg": 2.0,
      "hdl": 0.9,
      "ldl": 2.3,
      "ua": 309,
      "alt": 28,
      "history": {
        "2023": {
          "sbp": 121,
          "dbp": 66,
          "fpg": 4.8,
          "bmi": 28.6,
          "waist": 93
        },
        "2024": {
          "sbp": 115,
          "dbp": 66,
          "fpg": 5.2,
          "bmi": 29.0,
          "waist": 96
        }
      }
    },
    {
      "id": "QH250016",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 43,
      "height_cm": 177,
      "weight_kg": 67.7,
      "waist_cm": 75,
      "sbp": 112,
      "dbp": 71,
      "fpg": 5.5,
      "tc": 4.3,
      "tg": 1.4,
      "hdl": 1.3,
      "ldl": 3.2,
      "ua": 354,
      "alt": 24,
      "history": {
        "2023": {
          "sbp": 121,
          "dbp": 69,
          "fpg": 5.8,
          "bmi": 21.3,
          "waist": 76
        },
        "2024": {
          "sbp": 114,
          "dbp": 68,
          "fpg": 5.6,
          "bmi": 21.4,
          "waist": 74
        }
      }
    },
    {
      "id": "QH250017",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 52,
      "height_cm": 166,
      "weight_kg": 60.9,
      "waist_cm": 75,
      "sbp": 125,
      "dbp": 89,
      "fpg": 6.2,
      "tc": 4.1,
      "tg": 2.0,
      "hdl": 1.8,
      "ldl": 2.7,
      "ua": 354,
      "alt": 34,
      "history": {
        "2023": {
          "sbp": 130,
          "dbp": 93,
          "fpg": 6.5,
          "bmi": 21.7,
          "waist": 77
        },
        "2024": {
          "sbp": 125,
          "dbp": 87,
          "fpg": 6.6,
          "bmi": 21.8,
          "waist": 73
        }
      }
    },
    {
      "id": "QH250018",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 25,
      "height_cm": 176,
      "weight_kg": 78.1,
      "waist_cm": 81,
      "sbp": 116,
      "dbp": 71,
      "fpg": 5.8,
      "tc": 5.3,
      "tg": 1.3,
      "hdl": 1.8,
      "ldl": 1.9,
      "ua": 333,
      "alt": 12,
      "history": {
        "2023": {
          "sbp": 121,
          "dbp": 83,
          "fpg": 6.8,
          "bmi": 25.0,
          "waist": 80
        },
        "2024": {
          "sbp": 123,
          "dbp": 77,
          "fpg": 6.5,
          "bmi": 25.3,
          "waist": 80
        }
      }
    },
    {
      "id": "QH250019",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 50,
      "height_cm": 179,
      "weight_kg": 78.8,
      "waist_cm": 80,
      "sbp": 143,
      "dbp": 73,
      "fpg": 4.9,
      "tc": 4.2,
      "tg": 1.4,
      "hdl": 1.2,
      "ldl": 2.4,
      "ua": 406,
      "alt": 46,
      "history": {
        "2023": {
          "sbp": 145,
          "dbp": 74,
          "fpg": 5.9,
          "bmi": 24.9,
          "waist": 78
        },
        "2024": {
          "sbp": 146,
          "dbp": 72,
          "fpg": 5.4,
          "bmi": 25.1,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250020",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 30,
      "height_cm": 182,
      "weight_kg": 70.2,
      "waist_cm": 76,
      "sbp": 119,
      "dbp": 71,
      "fpg": 4.8,
      "tc": 4.0,
      "tg": 1.4,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 389,
      "alt": 15,
      "history": {
        "2023": {
          "sbp": 119,
          "dbp": 79,
          "fpg": 5.6,
          "bmi": 21.8,
          "waist": 80
        },
        "2024": {
          "sbp": 116,
          "dbp": 73,
          "fpg": 5.4,
          "bmi": 21.3,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250021",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 32,
      "height_cm": 176,
      "weight_kg": 92.9,
      "waist_cm": 98,
      "sbp": 122,
      "dbp": 76,
      "fpg": 5.3,
      "tc": 4.2,
      "tg": 1.3,
      "hdl": 1.3,
      "ldl": 3.3,
      "ua": 348,
      "alt": 29,
      "history": {
        "2023": {
          "sbp": 131,
          "dbp": 75,
          "fpg": 4.9,
          "bmi": 30.9,
          "waist": 99
        },
        "2024": {
          "sbp": 129,
          "dbp": 75,
          "fpg": 4.9,
          "bmi": 30.2,
          "waist": 98
        }
      }
    },
    {
      "id": "QH250022",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 45,
      "height_cm": 165,
      "weight_kg": 65.9,
      "waist_cm": 83,
      "sbp": 118,
      "dbp": 73,
      "fpg": 5.3,
      "tc": 4.0,
      "tg": 0.7,
      "hdl": 1.4,
      "ldl": 2.7,
      "ua": 356,
      "alt": 14,
      "history": {
        "2023": {
          "sbp": 130,
          "dbp": 75,
          "fpg": 5.4,
          "bmi": 24.5,
          "waist": 81
        },
        "2024": {
          "sbp": 124,
          "dbp": 71,
          "fpg": 5.8,
          "bmi": 24.3,
          "waist": 82
        }
      }
    },
    {
      "id": "QH250023",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 33,
      "height_cm": 182,
      "weight_kg": 81.8,
      "waist_cm": 84,
      "sbp": 112,
      "dbp": 67,
      "fpg": 4.8,
      "tc": 5.6,
      "tg": 0.8,
      "hdl": 1.3,
      "ldl": 2.3,
      "ua": 352,
      "alt": 27,
      "history": {
        "2023": {
          "sbp": 116,
          "dbp": 73,
          "fpg": 5.4,
          "bmi": 24.0,
          "waist": 88
        },
        "2024": {
          "sbp": 118,
          "dbp": 73,
          "fpg": 5.1,
          "bmi": 24.3,
          "waist": 84
        }
      }
    },
    {
      "id": "QH250024",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "男",
      "age": 48,
      "height_cm": 169,
      "weight_kg": 56.0,
      "waist_cm": 74,
      "sbp": 122,
      "dbp": 76,
      "fpg": 5.7,
      "tc": 4.7,
      "tg": 1.1,
      "hdl": 1.8,
      "ldl": 3.4,
      "ua": 311,
      "alt": 17,
      "history": {
        "2023": {
          "sbp": 127,
          "dbp": 85,
          "fpg": 6.6,
          "bmi": 20.3,
          "waist": 80
        },
        "2024": {
          "sbp": 126,
          "dbp": 80,
          "fpg": 6.4,
          "bmi": 20.0,
          "waist": 75
        }
      }
    },
    {
      "id": "QH250025",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 28,
      "height_cm": 167,
      "weight_kg": 71.4,
      "waist_cm": 73,
      "sbp": 119,
      "dbp": 77,
      "fpg": 5.5,
      "tc": 4.1,
      "tg": 1.6,
      "hdl": 1.1,
      "ldl": 2.1,
      "ua": 276,
      "alt": 32,
      "history": {
        "2023": {
          "sbp": 113,
          "dbp": 84,
          "fpg": 6.5,
          "bmi": 26.1,
          "waist": 76
        },
        "2024": {
          "sbp": 115,
          "dbp": 83,
          "fpg": 6.2,
          "bmi": 26.1,
          "waist": 79
        }
      }
    },
    {
      "id": "QH250026",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 40,
      "height_cm": 165,
      "weight_kg": 57.4,
      "waist_cm": 69,
      "sbp": 123,
      "dbp": 76,
      "fpg": 4.9,
      "tc": 3.9,
      "tg": 1.4,
      "hdl": 1.3,
      "ldl": 3.2,
      "ua": 299,
      "alt": 18,
      "history": {
        "2023": {
          "sbp": 119,
          "dbp": 78,
          "fpg": 5.8,
          "bmi": 21.1,
          "waist": 72
        },
        "2024": {
          "sbp": 121,
          "dbp": 76,
          "fpg": 5.6,
          "bmi": 21.0,
          "waist": 68
        }
      }
    },
    {
      "id": "QH250027",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 38,
      "height_cm": 161,
      "weight_kg": 72.1,
      "waist_cm": 81,
      "sbp": 140,
      "dbp": 78,
      "fpg": 4.9,
      "tc": 5.1,
      "tg": 1.2,
      "hdl": 1.6,
      "ldl": 1.8,
      "ua": 271,
      "alt": 13,
      "history": {
        "2023": {
          "sbp": 141,
          "dbp": 83,
          "fpg": 6.1,
          "bmi": 28.5,
          "waist": 86
        },
        "2024": {
          "sbp": 145,
          "dbp": 79,
          "fpg": 5.4,
          "bmi": 28.1,
          "waist": 84
        }
      }
    },
    {
      "id": "QH250028",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 55,
      "height_cm": 167,
      "weight_kg": 56.3,
      "waist_cm": 64,
      "sbp": 132,
      "dbp": 79,
      "fpg": 5.3,
      "tc": 3.8,
      "tg": 1.5,
      "hdl": 1.7,
      "ldl": 3.7,
      "ua": 267,
      "alt": 21,
      "history": {
        "2023": {
          "sbp": 124,
          "dbp": 91,
          "fpg": 5.3,
          "bmi": 20.1,
          "waist": 67
        },
        "2024": {
          "sbp": 128,
          "dbp": 85,
          "fpg": 4.9,
          "bmi": 19.8,
          "waist": 66
        }
      }
    },
    {
      "id": "QH250029",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 39,
      "height_cm": 154,
      "weight_kg": 57.9,
      "waist_cm": 74,
      "sbp": 122,
      "dbp": 75,
      "fpg": 5.5,
      "tc": 4.7,
      "tg": 0.9,
      "hdl": 1.8,
      "ldl": 4.0,
      "ua": 299,
      "alt": 19,
      "history": {
        "2023": {
          "sbp": 130,
          "dbp": 77,
          "fpg": 5.9,
          "bmi": 25.6,
          "waist": 75
        },
        "2024": {
          "sbp": 129,
          "dbp": 79,
          "fpg": 6.2,
          "bmi": 25.0,
          "waist": 77
        }
      }
    },
    {
      "id": "QH250030",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 44,
      "height_cm": 159,
      "weight_kg": 68.3,
      "waist_cm": 83,
      "sbp": 123,
      "dbp": 80,
      "fpg": 5.3,
      "tc": 5.0,
      "tg": 1.1,
      "hdl": 1.2,
      "ldl": 2.3,
      "ua": 283,
      "alt": 26,
      "history": {
        "2023": {
          "sbp": 126,
          "dbp": 88,
          "fpg": 6.0,
          "bmi": 26.7,
          "waist": 87
        },
        "2024": {
          "sbp": 124,
          "dbp": 86,
          "fpg": 5.8,
          "bmi": 27.0,
          "waist": 84
        }
      }
    },
    {
      "id": "QH250031",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 45,
      "height_cm": 160,
      "weight_kg": 59.6,
      "waist_cm": 73,
      "sbp": 114,
      "dbp": 70,
      "fpg": 5.4,
      "tc": 3.9,
      "tg": 0.8,
      "hdl": 1.2,
      "ldl": 2.7,
      "ua": 379,
      "alt": 17,
      "history": {
        "2023": {
          "sbp": 122,
          "dbp": 68,
          "fpg": 5.4,
          "bmi": 24.3,
          "waist": 73
        },
        "2024": {
          "sbp": 118,
          "dbp": 69,
          "fpg": 5.7,
          "bmi": 23.9,
          "waist": 73
        }
      }
    },
    {
      "id": "QH250032",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 49,
      "height_cm": 155,
      "weight_kg": 63.9,
      "waist_cm": 82,
      "sbp": 150,
      "dbp": 83,
      "fpg": 4.8,
      "tc": 4.4,
      "tg": 0.9,
      "hdl": 1.1,
      "ldl": 3.3,
      "ua": 240,
      "alt": 15,
      "history": {
        "2023": {
          "sbp": 153,
          "dbp": 85,
          "fpg": 5.1,
          "bmi": 26.1,
          "waist": 91
        },
        "2024": {
          "sbp": 153,
          "dbp": 80,
          "fpg": 5.0,
          "bmi": 26.2,
          "waist": 86
        }
      }
    },
    {
      "id": "QH250033",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 47,
      "height_cm": 154,
      "weight_kg": 59.8,
      "waist_cm": 77,
      "sbp": 128,
      "dbp": 75,
      "fpg": 5.6,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.6,
      "ldl": 3.2,
      "ua": 251,
      "alt": 25,
      "history": {
        "2023": {
          "sbp": 128,
          "dbp": 80,
          "fpg": 6.0,
          "bmi": 25.0,
          "waist": 87
        },
        "2024": {
          "sbp": 124,
          "dbp": 80,
          "fpg": 5.3,
          "bmi": 24.9,
          "waist": 83
        }
      }
    },
    {
      "id": "QH250034",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 34,
      "height_cm": 161,
      "weight_kg": 57.5,
      "waist_cm": 68,
      "sbp": 105,
      "dbp": 84,
      "fpg": 5.3,
      "tc": 4.5,
      "tg": 1.1,
      "hdl": 1.5,
      "ldl": 2.6,
      "ua": 295,
      "alt": 16,
      "history": {
        "2023": {
          "sbp": 105,
          "dbp": 84,
          "fpg": 5.1,
          "bmi": 22.6,
          "waist": 79
        },
        "2024": {
          "sbp": 101,
          "dbp": 87,
          "fpg": 5.4,
          "bmi": 22.0,
          "waist": 73
        }
      }
    },
    {
      "id": "QH250035",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 54,
      "height_cm": 169,
      "weight_kg": 66.8,
      "waist_cm": 69,
      "sbp": 131,
      "dbp": 73,
      "fpg": 6.4,
      "tc": 4.1,
      "tg": 1.6,
      "hdl": 1.5,
      "ldl": 1.8,
      "ua": 311,
      "alt": 21,
      "history": {
        "2023": {
          "sbp": 130,
          "dbp": 76,
          "fpg": 6.4,
          "bmi": 24.3,
          "waist": 70
        },
        "2024": {
          "sbp": 132,
          "dbp": 71,
          "fpg": 6.7,
          "bmi": 23.6,
          "waist": 73
        }
      }
    },
    {
      "id": "QH250036",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 31,
      "height_cm": 167,
      "weight_kg": 63.9,
      "waist_cm": 69,
      "sbp": 104,
      "dbp": 73,
      "fpg": 5.2,
      "tc": 4.9,
      "tg": 1.0,
      "hdl": 1.8,
      "ldl": 2.6,
      "ua": 428,
      "alt": 30,
      "history": {
        "2023": {
          "sbp": 110,
          "dbp": 73,
          "fpg": 5.4,
          "bmi": 23.6,
          "waist": 73
        },
        "2024": {
          "sbp": 103,
          "dbp": 75,
          "fpg": 5.6,
          "bmi": 23.0,
          "waist": 71
        }
      }
    },
    {
      "id": "QH250037",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 26,
      "height_cm": 152,
      "weight_kg": 45.5,
      "waist_cm": 67,
      "sbp": 127,
      "dbp": 73,
      "fpg": 5.0,
      "tc": 4.2,
      "tg": 0.7,
      "hdl": 1.8,
      "ldl": 2.3,
      "ua": 271,
      "alt": 30,
      "history": {
        "2023": {
          "sbp": 131,
          "dbp": 73,
          "fpg": 5.9,
          "bmi": 19.5,
          "waist": 69
        },
        "2024": {
          "sbp": 130,
          "dbp": 75,
          "fpg": 5.7,
          "bmi": 19.6,
          "waist": 67
        }
      }
    },
    {
      "id": "QH250038",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 46,
      "height_cm": 158,
      "weight_kg": 60.7,
      "waist_cm": 73,
      "sbp": 128,
      "dbp": 80,
      "fpg": 5.2,
      "tc": 4.4,
      "tg": 1.3,
      "hdl": 1.4,
      "ldl": 3.2,
      "ua": 244,
      "alt": 16,
      "history": {
        "2023": {
          "sbp": 132,
          "dbp": 79,
          "fpg": 5.7,
          "bmi": 25.6,
          "waist": 83
        },
        "2024": {
          "sbp": 128,
          "dbp": 81,
          "fpg": 5.8,
          "bmi": 24.9,
          "waist": 79
        }
      }
    },
    {
      "id": "QH250039",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 42,
      "height_cm": 154,
      "weight_kg": 51.9,
      "waist_cm": 70,
      "sbp": 123,
      "dbp": 76,
      "fpg": 4.6,
      "tc": 4.7,
      "tg": 1.5,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 263,
      "alt": 17,
      "history": {
        "2023": {
          "sbp": 119,
          "dbp": 83,
          "fpg": 5.3,
          "bmi": 22.5,
          "waist": 71
        },
        "2024": {
          "sbp": 121,
          "dbp": 82,
          "fpg": 5.2,
          "bmi": 21.9,
          "waist": 73
        }
      }
    },
    {
      "id": "QH250040",
      "dept_id": "RD",
      "dept": "研发中心",
      "gender": "女",
      "age": 37,
      "height_cm": 161,
      "weight_kg": 62.0,
      "waist_cm": 70,
      "sbp": 126,
      "dbp": 74,
      "fpg": 5.4,
      "tc": 5.5,
      "tg": 1.4,
      "hdl": 1.2,
      "ldl": 2.9,
      "ua": 299,
      "alt": 30,
      "history": {
        "2023": {
          "sbp": 125,
          "dbp": 75,
          "fpg": 6.2,
          "bmi": 24.3,
          "waist": 74
        },
        "2024": {
          "sbp": 129,
          "dbp": 73,
          "fpg": 6.0,
          "bmi": 24.5,
          "waist": 74
        }
      }
    },
    {
      "id": "QH250041",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 44,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 6.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 6.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 6.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250042",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 45,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 6.1,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 6.1,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 6.1,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250043",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 46,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 6.9,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 6.9,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 6.9,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250044",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 47,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 7.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 7.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 7.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250045",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 40,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 5.2,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250046",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 41,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 5.1,
      "tg": 1.6,
      "hdl": 1.0,
      "ldl": 3.3,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250047",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 42,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.3,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250048",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 43,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.2,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250049",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 44,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.5,
      "tg": 1.7,
      "hdl": 1.1,
      "ldl": 2.6,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250050",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 45,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.5,
      "tg": 1.6,
      "hdl": 1.1,
      "ldl": 2.6,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250051",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 45,
      "height_cm": 169,
      "weight_kg": 60.5,
      "waist_cm": 76,
      "sbp": 116,
      "dbp": 73,
      "fpg": 5.1,
      "tc": 4.1,
      "tg": 1.0,
      "hdl": 1.5,
      "ldl": 3.3,
      "ua": 455,
      "alt": 29,
      "history": {
        "2023": {
          "sbp": 122,
          "dbp": 78,
          "fpg": 5.6,
          "bmi": 21.0,
          "waist": 82
        },
        "2024": {
          "sbp": 120,
          "dbp": 74,
          "fpg": 5.5,
          "bmi": 20.9,
          "waist": 80
        }
      }
    },
    {
      "id": "QH250052",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 27,
      "height_cm": 177,
      "weight_kg": 84.9,
      "waist_cm": 87,
      "sbp": 109,
      "dbp": 74,
      "fpg": 6.7,
      "tc": 5.2,
      "tg": 0.7,
      "hdl": 1.5,
      "ldl": 3.2,
      "ua": 369,
      "alt": 25,
      "history": {
        "2023": {
          "sbp": 113,
          "dbp": 78,
          "fpg": 7.2,
          "bmi": 28.1,
          "waist": 83
        },
        "2024": {
          "sbp": 116,
          "dbp": 78,
          "fpg": 6.8,
          "bmi": 27.7,
          "waist": 84
        }
      }
    },
    {
      "id": "QH250053",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 42,
      "height_cm": 173,
      "weight_kg": 72.7,
      "waist_cm": 84,
      "sbp": 118,
      "dbp": 73,
      "fpg": 6.9,
      "tc": 5.0,
      "tg": 1.5,
      "hdl": 1.7,
      "ldl": 1.9,
      "ua": 365,
      "alt": 21,
      "history": {
        "2023": {
          "sbp": 130,
          "dbp": 78,
          "fpg": 7.2,
          "bmi": 24.7,
          "waist": 87
        },
        "2024": {
          "sbp": 124,
          "dbp": 77,
          "fpg": 6.7,
          "bmi": 24.6,
          "waist": 85
        }
      }
    },
    {
      "id": "QH250054",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 51,
      "height_cm": 184,
      "weight_kg": 69.4,
      "waist_cm": 77,
      "sbp": 114,
      "dbp": 80,
      "fpg": 5.0,
      "tc": 4.9,
      "tg": 1.4,
      "hdl": 1.2,
      "ldl": 3.1,
      "ua": 439,
      "alt": 33,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 90,
          "fpg": 5.8,
          "bmi": 20.0,
          "waist": 78
        },
        "2024": {
          "sbp": 115,
          "dbp": 84,
          "fpg": 5.6,
          "bmi": 20.4,
          "waist": 80
        }
      }
    },
    {
      "id": "QH250055",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 42,
      "height_cm": 171,
      "weight_kg": 67.3,
      "waist_cm": 95,
      "sbp": 136,
      "dbp": 92,
      "fpg": 6.3,
      "tc": 4.3,
      "tg": 2.1,
      "hdl": 0.9,
      "ldl": 2.8,
      "ua": 377,
      "alt": 28,
      "history": {
        "2023": {
          "sbp": 137,
          "dbp": 95,
          "fpg": 6.5,
          "bmi": 23.1,
          "waist": 101
        },
        "2024": {
          "sbp": 141,
          "dbp": 91,
          "fpg": 6.2,
          "bmi": 22.8,
          "waist": 98
        }
      }
    },
    {
      "id": "QH250056",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 29,
      "height_cm": 176,
      "weight_kg": 93.9,
      "waist_cm": 93,
      "sbp": 135,
      "dbp": 89,
      "fpg": 5.8,
      "tc": 4.4,
      "tg": 2.3,
      "hdl": 0.9,
      "ldl": 4.2,
      "ua": 393,
      "alt": 20,
      "history": {
        "2023": {
          "sbp": 142,
          "dbp": 90,
          "fpg": 5.9,
          "bmi": 30.5,
          "waist": 91
        },
        "2024": {
          "sbp": 139,
          "dbp": 93,
          "fpg": 5.8,
          "bmi": 30.7,
          "waist": 90
        }
      }
    },
    {
      "id": "QH250057",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 26,
      "height_cm": 165,
      "weight_kg": 62.6,
      "waist_cm": 81,
      "sbp": 106,
      "dbp": 71,
      "fpg": 5.1,
      "tc": 4.3,
      "tg": 1.1,
      "hdl": 1.2,
      "ldl": 2.7,
      "ua": 355,
      "alt": 21,
      "history": {
        "2023": {
          "sbp": 115,
          "dbp": 65,
          "fpg": 4.8,
          "bmi": 22.6,
          "waist": 82
        },
        "2024": {
          "sbp": 111,
          "dbp": 68,
          "fpg": 5.1,
          "bmi": 22.8,
          "waist": 85
        }
      }
    },
    {
      "id": "QH250058",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 44,
      "height_cm": 177,
      "weight_kg": 70.8,
      "waist_cm": 76,
      "sbp": 135,
      "dbp": 70,
      "fpg": 5.5,
      "tc": 3.8,
      "tg": 1.5,
      "hdl": 1.0,
      "ldl": 3.5,
      "ua": 339,
      "alt": 12,
      "history": {
        "2023": {
          "sbp": 138,
          "dbp": 67,
          "fpg": 5.8,
          "bmi": 23.5,
          "waist": 76
        },
        "2024": {
          "sbp": 139,
          "dbp": 70,
          "fpg": 5.7,
          "bmi": 23.3,
          "waist": 76
        }
      }
    },
    {
      "id": "QH250059",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 56,
      "height_cm": 176,
      "weight_kg": 78.4,
      "waist_cm": 86,
      "sbp": 129,
      "dbp": 74,
      "fpg": 5.0,
      "tc": 5.7,
      "tg": 1.3,
      "hdl": 1.4,
      "ldl": 2.0,
      "ua": 362,
      "alt": 30,
      "history": {
        "2023": {
          "sbp": 132,
          "dbp": 73,
          "fpg": 5.4,
          "bmi": 25.7,
          "waist": 90
        },
        "2024": {
          "sbp": 132,
          "dbp": 75,
          "fpg": 5.0,
          "bmi": 25.1,
          "waist": 92
        }
      }
    },
    {
      "id": "QH250060",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 50,
      "height_cm": 172,
      "weight_kg": 75.4,
      "waist_cm": 82,
      "sbp": 124,
      "dbp": 82,
      "fpg": 4.7,
      "tc": 4.8,
      "tg": 1.3,
      "hdl": 1.1,
      "ldl": 3.0,
      "ua": 366,
      "alt": 30,
      "history": {
        "2023": {
          "sbp": 122,
          "dbp": 89,
          "fpg": 4.2,
          "bmi": 25.8,
          "waist": 85
        },
        "2024": {
          "sbp": 125,
          "dbp": 85,
          "fpg": 4.5,
          "bmi": 25.3,
          "waist": 80
        }
      }
    },
    {
      "id": "QH250061",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 41,
      "height_cm": 183,
      "weight_kg": 68.7,
      "waist_cm": 93,
      "sbp": 133,
      "dbp": 88,
      "fpg": 6.0,
      "tc": 4.7,
      "tg": 2.5,
      "hdl": 0.9,
      "ldl": 3.0,
      "ua": 370,
      "alt": 16,
      "history": {
        "2023": {
          "sbp": 131,
          "dbp": 89,
          "fpg": 6.1,
          "bmi": 20.3,
          "waist": 98
        },
        "2024": {
          "sbp": 135,
          "dbp": 87,
          "fpg": 5.7,
          "bmi": 20.6,
          "waist": 95
        }
      }
    },
    {
      "id": "QH250062",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 28,
      "height_cm": 180,
      "weight_kg": 75.5,
      "waist_cm": 80,
      "sbp": 108,
      "dbp": 68,
      "fpg": 6.4,
      "tc": 5.0,
      "tg": 2.6,
      "hdl": 1.6,
      "ldl": 3.8,
      "ua": 399,
      "alt": 30,
      "history": {
        "2023": {
          "sbp": 114,
          "dbp": 68,
          "fpg": 7.1,
          "bmi": 24.4,
          "waist": 83
        },
        "2024": {
          "sbp": 107,
          "dbp": 69,
          "fpg": 7.1,
          "bmi": 23.9,
          "waist": 85
        }
      }
    },
    {
      "id": "QH250063",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 40,
      "height_cm": 171,
      "weight_kg": 80.1,
      "waist_cm": 90,
      "sbp": 118,
      "dbp": 80,
      "fpg": 5.2,
      "tc": 5.1,
      "tg": 1.6,
      "hdl": 1.1,
      "ldl": 3.0,
      "ua": 335,
      "alt": 39,
      "history": {
        "2023": {
          "sbp": 117,
          "dbp": 80,
          "fpg": 4.7,
          "bmi": 27.8,
          "waist": 101
        },
        "2024": {
          "sbp": 114,
          "dbp": 77,
          "fpg": 4.8,
          "bmi": 27.7,
          "waist": 95
        }
      }
    },
    {
      "id": "QH250064",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "男",
      "age": 45,
      "height_cm": 168,
      "weight_kg": 65.5,
      "waist_cm": 80,
      "sbp": 128,
      "dbp": 74,
      "fpg": 5.2,
      "tc": 3.8,
      "tg": 1.2,
      "hdl": 1.7,
      "ldl": 2.8,
      "ua": 372,
      "alt": 32,
      "history": {
        "2023": {
          "sbp": 131,
          "dbp": 72,
          "fpg": 5.3,
          "bmi": 23.7,
          "waist": 88
        },
        "2024": {
          "sbp": 124,
          "dbp": 75,
          "fpg": 5.5,
          "bmi": 23.6,
          "waist": 86
        }
      }
    },
    {
      "id": "QH250065",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 31,
      "height_cm": 162,
      "weight_kg": 66.7,
      "waist_cm": 75,
      "sbp": 113,
      "dbp": 76,
      "fpg": 5.3,
      "tc": 5.7,
      "tg": 1.3,
      "hdl": 1.9,
      "ldl": 2.8,
      "ua": 403,
      "alt": 19,
      "history": {
        "2023": {
          "sbp": 111,
          "dbp": 79,
          "fpg": 5.3,
          "bmi": 25.7,
          "waist": 76
        },
        "2024": {
          "sbp": 112,
          "dbp": 77,
          "fpg": 5.3,
          "bmi": 25.6,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250066",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 30,
      "height_cm": 157,
      "weight_kg": 66.8,
      "waist_cm": 77,
      "sbp": 123,
      "dbp": 75,
      "fpg": 5.7,
      "tc": 3.9,
      "tg": 1.2,
      "hdl": 1.7,
      "ldl": 3.3,
      "ua": 319,
      "alt": 18,
      "history": {
        "2023": {
          "sbp": 133,
          "dbp": 86,
          "fpg": 6.1,
          "bmi": 27.3,
          "waist": 83
        },
        "2024": {
          "sbp": 126,
          "dbp": 81,
          "fpg": 5.8,
          "bmi": 27.3,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250067",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 25,
      "height_cm": 159,
      "weight_kg": 53.8,
      "waist_cm": 69,
      "sbp": 102,
      "dbp": 73,
      "fpg": 5.4,
      "tc": 4.3,
      "tg": 1.7,
      "hdl": 1.5,
      "ldl": 2.1,
      "ua": 310,
      "alt": 30,
      "history": {
        "2023": {
          "sbp": 101,
          "dbp": 80,
          "fpg": 5.4,
          "bmi": 21.9,
          "waist": 68
        },
        "2024": {
          "sbp": 103,
          "dbp": 76,
          "fpg": 5.3,
          "bmi": 21.2,
          "waist": 70
        }
      }
    },
    {
      "id": "QH250068",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 39,
      "height_cm": 159,
      "weight_kg": 50.3,
      "waist_cm": 69,
      "sbp": 108,
      "dbp": 76,
      "fpg": 4.7,
      "tc": 4.8,
      "tg": 0.9,
      "hdl": 1.3,
      "ldl": 1.8,
      "ua": 279,
      "alt": 25,
      "history": {
        "2023": {
          "sbp": 108,
          "dbp": 76,
          "fpg": 4.9,
          "bmi": 21.1,
          "waist": 72
        },
        "2024": {
          "sbp": 104,
          "dbp": 77,
          "fpg": 4.9,
          "bmi": 20.5,
          "waist": 71
        }
      }
    },
    {
      "id": "QH250069",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 58,
      "height_cm": 167,
      "weight_kg": 81.2,
      "waist_cm": 81,
      "sbp": 137,
      "dbp": 80,
      "fpg": 4.8,
      "tc": 3.8,
      "tg": 1.3,
      "hdl": 1.7,
      "ldl": 2.8,
      "ua": 290,
      "alt": 14,
      "history": {
        "2023": {
          "sbp": 140,
          "dbp": 83,
          "fpg": 4.5,
          "bmi": 29.0,
          "waist": 86
        },
        "2024": {
          "sbp": 139,
          "dbp": 79,
          "fpg": 4.8,
          "bmi": 28.8,
          "waist": 81
        }
      }
    },
    {
      "id": "QH250070",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 38,
      "height_cm": 164,
      "weight_kg": 67.5,
      "waist_cm": 73,
      "sbp": 116,
      "dbp": 79,
      "fpg": 5.1,
      "tc": 4.9,
      "tg": 1.3,
      "hdl": 1.1,
      "ldl": 2.7,
      "ua": 296,
      "alt": 20,
      "history": {
        "2023": {
          "sbp": 111,
          "dbp": 90,
          "fpg": 5.0,
          "bmi": 25.5,
          "waist": 71
        },
        "2024": {
          "sbp": 113,
          "dbp": 84,
          "fpg": 5.2,
          "bmi": 25.8,
          "waist": 70
        }
      }
    },
    {
      "id": "QH250071",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 34,
      "height_cm": 162,
      "weight_kg": 64.0,
      "waist_cm": 74,
      "sbp": 118,
      "dbp": 68,
      "fpg": 5.4,
      "tc": 4.8,
      "tg": 1.3,
      "hdl": 1.8,
      "ldl": 3.0,
      "ua": 356,
      "alt": 23,
      "history": {
        "2023": {
          "sbp": 122,
          "dbp": 72,
          "fpg": 6.2,
          "bmi": 24.1,
          "waist": 74
        },
        "2024": {
          "sbp": 120,
          "dbp": 74,
          "fpg": 5.9,
          "bmi": 24.5,
          "waist": 72
        }
      }
    },
    {
      "id": "QH250072",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 25,
      "height_cm": 161,
      "weight_kg": 64.5,
      "waist_cm": 73,
      "sbp": 114,
      "dbp": 67,
      "fpg": 5.9,
      "tc": 4.4,
      "tg": 1.2,
      "hdl": 1.8,
      "ldl": 3.3,
      "ua": 242,
      "alt": 21,
      "history": {
        "2023": {
          "sbp": 111,
          "dbp": 62,
          "fpg": 6.4,
          "bmi": 25.4,
          "waist": 75
        },
        "2024": {
          "sbp": 111,
          "dbp": 64,
          "fpg": 5.8,
          "bmi": 25.2,
          "waist": 72
        }
      }
    },
    {
      "id": "QH250073",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 27,
      "height_cm": 158,
      "weight_kg": 61.7,
      "waist_cm": 87,
      "sbp": 134,
      "dbp": 90,
      "fpg": 6.5,
      "tc": 3.8,
      "tg": 2.2,
      "hdl": 1.2,
      "ldl": 2.8,
      "ua": 304,
      "alt": 44,
      "history": {
        "2023": {
          "sbp": 138,
          "dbp": 91,
          "fpg": 6.5,
          "bmi": 24.5,
          "waist": 90
        },
        "2024": {
          "sbp": 131,
          "dbp": 93,
          "fpg": 6.5,
          "bmi": 24.7,
          "waist": 84
        }
      }
    },
    {
      "id": "QH250074",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 35,
      "height_cm": 162,
      "weight_kg": 61.1,
      "waist_cm": 71,
      "sbp": 115,
      "dbp": 78,
      "fpg": 7.4,
      "tc": 4.9,
      "tg": 0.9,
      "hdl": 1.9,
      "ldl": 2.7,
      "ua": 286,
      "alt": 26,
      "history": {
        "2023": {
          "sbp": 111,
          "dbp": 80,
          "fpg": 8.3,
          "bmi": 23.3,
          "waist": 78
        },
        "2024": {
          "sbp": 112,
          "dbp": 80,
          "fpg": 8.0,
          "bmi": 23.0,
          "waist": 77
        }
      }
    },
    {
      "id": "QH250075",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 48,
      "height_cm": 161,
      "weight_kg": 58.8,
      "waist_cm": 67,
      "sbp": 117,
      "dbp": 75,
      "fpg": 6.1,
      "tc": 4.9,
      "tg": 0.8,
      "hdl": 1.4,
      "ldl": 2.1,
      "ua": 233,
      "alt": 28,
      "history": {
        "2023": {
          "sbp": 111,
          "dbp": 84,
          "fpg": 6.0,
          "bmi": 23.3,
          "waist": 67
        },
        "2024": {
          "sbp": 114,
          "dbp": 79,
          "fpg": 6.4,
          "bmi": 23.0,
          "waist": 65
        }
      }
    },
    {
      "id": "QH250076",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 36,
      "height_cm": 163,
      "weight_kg": 75.2,
      "waist_cm": 85,
      "sbp": 132,
      "dbp": 82,
      "fpg": 5.7,
      "tc": 3.9,
      "tg": 0.7,
      "hdl": 1.4,
      "ldl": 2.6,
      "ua": 370,
      "alt": 15,
      "history": {
        "2023": {
          "sbp": 128,
          "dbp": 80,
          "fpg": 6.7,
          "bmi": 28.3,
          "waist": 90
        },
        "2024": {
          "sbp": 128,
          "dbp": 82,
          "fpg": 6.3,
          "bmi": 27.9,
          "waist": 86
        }
      }
    },
    {
      "id": "QH250077",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 46,
      "height_cm": 158,
      "weight_kg": 50.7,
      "waist_cm": 68,
      "sbp": 120,
      "dbp": 78,
      "fpg": 5.1,
      "tc": 5.0,
      "tg": 1.0,
      "hdl": 1.6,
      "ldl": 1.9,
      "ua": 317,
      "alt": 13,
      "history": {
        "2023": {
          "sbp": 122,
          "dbp": 86,
          "fpg": 5.2,
          "bmi": 20.9,
          "waist": 71
        },
        "2024": {
          "sbp": 117,
          "dbp": 82,
          "fpg": 5.6,
          "bmi": 20.3,
          "waist": 67
        }
      }
    },
    {
      "id": "QH250078",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 37,
      "height_cm": 160,
      "weight_kg": 63.7,
      "waist_cm": 73,
      "sbp": 118,
      "dbp": 73,
      "fpg": 5.4,
      "tc": 4.2,
      "tg": 1.1,
      "hdl": 1.3,
      "ldl": 2.1,
      "ua": 319,
      "alt": 24,
      "history": {
        "2023": {
          "sbp": 126,
          "dbp": 76,
          "fpg": 6.5,
          "bmi": 25.1,
          "waist": 83
        },
        "2024": {
          "sbp": 121,
          "dbp": 71,
          "fpg": 6.0,
          "bmi": 24.7,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250079",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 52,
      "height_cm": 160,
      "weight_kg": 62.0,
      "waist_cm": 77,
      "sbp": 123,
      "dbp": 73,
      "fpg": 5.5,
      "tc": 5.0,
      "tg": 1.5,
      "hdl": 1.8,
      "ldl": 3.1,
      "ua": 266,
      "alt": 14,
      "history": {
        "2023": {
          "sbp": 122,
          "dbp": 70,
          "fpg": 4.7,
          "bmi": 24.8,
          "waist": 85
        },
        "2024": {
          "sbp": 120,
          "dbp": 73,
          "fpg": 5.1,
          "bmi": 24.2,
          "waist": 82
        }
      }
    },
    {
      "id": "QH250080",
      "dept_id": "PD",
      "dept": "产品设计",
      "gender": "女",
      "age": 24,
      "height_cm": 160,
      "weight_kg": 54.0,
      "waist_cm": 66,
      "sbp": 101,
      "dbp": 68,
      "fpg": 4.7,
      "tc": 5.0,
      "tg": 0.7,
      "hdl": 1.5,
      "ldl": 3.4,
      "ua": 230,
      "alt": 31,
      "history": {
        "2023": {
          "sbp": 100,
          "dbp": 72,
          "fpg": 5.1,
          "bmi": 20.7,
          "waist": 74
        },
        "2024": {
          "sbp": 102,
          "dbp": 67,
          "fpg": 5.4,
          "bmi": 21.0,
          "waist": 68
        }
      }
    },
    {
      "id": "QH250081",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 36,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 89,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 89
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 89
        }
      }
    },
    {
      "id": "QH250082",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 37,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 90,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 90
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 90
        }
      }
    },
    {
      "id": "QH250083",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 38,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 84,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 84
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 84
        }
      }
    },
    {
      "id": "QH250084",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 39,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 85,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 85
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 85
        }
      }
    },
    {
      "id": "QH250085",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 40,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 419,
      "alt": 39,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250086",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 41,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 420,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250087",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 42,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 359,
      "alt": 39,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250088",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 43,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 360,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250089",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 44,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 40,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250090",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 45,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 39,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250091",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 37,
      "height_cm": 175,
      "weight_kg": 73.5,
      "waist_cm": 80,
      "sbp": 114,
      "dbp": 67,
      "fpg": 4.6,
      "tc": 4.6,
      "tg": 0.9,
      "hdl": 1.3,
      "ldl": 2.2,
      "ua": 357,
      "alt": 26,
      "history": {
        "2023": {
          "sbp": 114,
          "dbp": 73,
          "fpg": 5.7,
          "bmi": 24.9,
          "waist": 76
        },
        "2024": {
          "sbp": 118,
          "dbp": 70,
          "fpg": 5.1,
          "bmi": 24.6,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250092",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 28,
      "height_cm": 178,
      "weight_kg": 71.3,
      "waist_cm": 76,
      "sbp": 118,
      "dbp": 71,
      "fpg": 4.8,
      "tc": 5.0,
      "tg": 1.1,
      "hdl": 1.6,
      "ldl": 2.3,
      "ua": 341,
      "alt": 16,
      "history": {
        "2023": {
          "sbp": 125,
          "dbp": 76,
          "fpg": 5.2,
          "bmi": 23.4,
          "waist": 84
        },
        "2024": {
          "sbp": 120,
          "dbp": 70,
          "fpg": 4.6,
          "bmi": 22.7,
          "waist": 82
        }
      }
    },
    {
      "id": "QH250093",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 37,
      "height_cm": 177,
      "weight_kg": 65.8,
      "waist_cm": 79,
      "sbp": 109,
      "dbp": 66,
      "fpg": 5.9,
      "tc": 4.5,
      "tg": 2.3,
      "hdl": 1.7,
      "ldl": 2.1,
      "ua": 325,
      "alt": 33,
      "history": {
        "2023": {
          "sbp": 111,
          "dbp": 74,
          "fpg": 6.0,
          "bmi": 21.3,
          "waist": 84
        },
        "2024": {
          "sbp": 108,
          "dbp": 69,
          "fpg": 6.0,
          "bmi": 20.8,
          "waist": 82
        }
      }
    },
    {
      "id": "QH250094",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 31,
      "height_cm": 181,
      "weight_kg": 64.2,
      "waist_cm": 74,
      "sbp": 117,
      "dbp": 67,
      "fpg": 5.3,
      "tc": 4.1,
      "tg": 1.5,
      "hdl": 1.6,
      "ldl": 4.1,
      "ua": 348,
      "alt": 38,
      "history": {
        "2023": {
          "sbp": 116,
          "dbp": 68,
          "fpg": 6.0,
          "bmi": 19.3,
          "waist": 78
        },
        "2024": {
          "sbp": 115,
          "dbp": 68,
          "fpg": 5.7,
          "bmi": 19.3,
          "waist": 80
        }
      }
    },
    {
      "id": "QH250095",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 53,
      "height_cm": 173,
      "weight_kg": 69.7,
      "waist_cm": 93,
      "sbp": 133,
      "dbp": 92,
      "fpg": 6.2,
      "tc": 3.8,
      "tg": 2.0,
      "hdl": 0.8,
      "ldl": 3.8,
      "ua": 357,
      "alt": 23,
      "history": {
        "2023": {
          "sbp": 138,
          "dbp": 98,
          "fpg": 7.0,
          "bmi": 24.2,
          "waist": 95
        },
        "2024": {
          "sbp": 136,
          "dbp": 97,
          "fpg": 6.7,
          "bmi": 23.7,
          "waist": 91
        }
      }
    },
    {
      "id": "QH250096",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 52,
      "height_cm": 173,
      "weight_kg": 75.7,
      "waist_cm": 86,
      "sbp": 143,
      "dbp": 74,
      "fpg": 4.6,
      "tc": 4.5,
      "tg": 1.1,
      "hdl": 1.1,
      "ldl": 3.1,
      "ua": 373,
      "alt": 27,
      "history": {
        "2023": {
          "sbp": 156,
          "dbp": 72,
          "fpg": 4.7,
          "bmi": 25.6,
          "waist": 83
        },
        "2024": {
          "sbp": 149,
          "dbp": 73,
          "fpg": 4.5,
          "bmi": 25.9,
          "waist": 83
        }
      }
    },
    {
      "id": "QH250097",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 27,
      "height_cm": 167,
      "weight_kg": 62.2,
      "waist_cm": 80,
      "sbp": 103,
      "dbp": 68,
      "fpg": 4.6,
      "tc": 5.8,
      "tg": 1.6,
      "hdl": 1.0,
      "ldl": 4.2,
      "ua": 358,
      "alt": 18,
      "history": {
        "2023": {
          "sbp": 107,
          "dbp": 68,
          "fpg": 5.8,
          "bmi": 22.2,
          "waist": 85
        },
        "2024": {
          "sbp": 103,
          "dbp": 66,
          "fpg": 5.1,
          "bmi": 21.9,
          "waist": 84
        }
      }
    },
    {
      "id": "QH250098",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 41,
      "height_cm": 179,
      "weight_kg": 74.3,
      "waist_cm": 82,
      "sbp": 118,
      "dbp": 72,
      "fpg": 4.6,
      "tc": 5.1,
      "tg": 1.1,
      "hdl": 1.3,
      "ldl": 2.3,
      "ua": 302,
      "alt": 41,
      "history": {
        "2023": {
          "sbp": 120,
          "dbp": 81,
          "fpg": 5.1,
          "bmi": 22.6,
          "waist": 83
        },
        "2024": {
          "sbp": 123,
          "dbp": 76,
          "fpg": 4.6,
          "bmi": 22.9,
          "waist": 85
        }
      }
    },
    {
      "id": "QH250099",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 26,
      "height_cm": 168,
      "weight_kg": 51.4,
      "waist_cm": 73,
      "sbp": 100,
      "dbp": 66,
      "fpg": 5.5,
      "tc": 4.7,
      "tg": 1.5,
      "hdl": 1.4,
      "ldl": 2.1,
      "ua": 377,
      "alt": 17,
      "history": {
        "2023": {
          "sbp": 109,
          "dbp": 69,
          "fpg": 5.7,
          "bmi": 19.1,
          "waist": 80
        },
        "2024": {
          "sbp": 103,
          "dbp": 64,
          "fpg": 5.2,
          "bmi": 18.4,
          "waist": 75
        }
      }
    },
    {
      "id": "QH250100",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 54,
      "height_cm": 174,
      "weight_kg": 67.5,
      "waist_cm": 82,
      "sbp": 128,
      "dbp": 79,
      "fpg": 5.0,
      "tc": 4.7,
      "tg": 0.7,
      "hdl": 1.6,
      "ldl": 2.2,
      "ua": 346,
      "alt": 42,
      "history": {
        "2023": {
          "sbp": 135,
          "dbp": 85,
          "fpg": 5.2,
          "bmi": 23.2,
          "waist": 80
        },
        "2024": {
          "sbp": 134,
          "dbp": 80,
          "fpg": 4.6,
          "bmi": 22.9,
          "waist": 79
        }
      }
    },
    {
      "id": "QH250101",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 42,
      "height_cm": 184,
      "weight_kg": 77.2,
      "waist_cm": 80,
      "sbp": 120,
      "dbp": 71,
      "fpg": 6.3,
      "tc": 4.8,
      "tg": 2.4,
      "hdl": 1.8,
      "ldl": 3.1,
      "ua": 362,
      "alt": 26,
      "history": {
        "2023": {
          "sbp": 127,
          "dbp": 69,
          "fpg": 6.2,
          "bmi": 22.9,
          "waist": 83
        },
        "2024": {
          "sbp": 126,
          "dbp": 68,
          "fpg": 6.2,
          "bmi": 23.1,
          "waist": 80
        }
      }
    },
    {
      "id": "QH250102",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 42,
      "height_cm": 165,
      "weight_kg": 66.7,
      "waist_cm": 83,
      "sbp": 150,
      "dbp": 68,
      "fpg": 6.0,
      "tc": 3.9,
      "tg": 1.0,
      "hdl": 1.1,
      "ldl": 1.9,
      "ua": 356,
      "alt": 12,
      "history": {
        "2023": {
          "sbp": 160,
          "dbp": 78,
          "fpg": 6.8,
          "bmi": 24.8,
          "waist": 88
        },
        "2024": {
          "sbp": 154,
          "dbp": 74,
          "fpg": 6.6,
          "bmi": 25.0,
          "waist": 86
        }
      }
    },
    {
      "id": "QH250103",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 29,
      "height_cm": 182,
      "weight_kg": 59.3,
      "waist_cm": 68,
      "sbp": 96,
      "dbp": 73,
      "fpg": 5.0,
      "tc": 4.2,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 3.1,
      "ua": 421,
      "alt": 23,
      "history": {
        "2023": {
          "sbp": 98,
          "dbp": 75,
          "fpg": 4.6,
          "bmi": 17.9,
          "waist": 65
        },
        "2024": {
          "sbp": 93,
          "dbp": 75,
          "fpg": 5.0,
          "bmi": 18.0,
          "waist": 66
        }
      }
    },
    {
      "id": "QH250104",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "男",
      "age": 55,
      "height_cm": 181,
      "weight_kg": 66.5,
      "waist_cm": 74,
      "sbp": 121,
      "dbp": 79,
      "fpg": 6.1,
      "tc": 4.6,
      "tg": 0.8,
      "hdl": 1.2,
      "ldl": 3.4,
      "ua": 322,
      "alt": 32,
      "history": {
        "2023": {
          "sbp": 126,
          "dbp": 82,
          "fpg": 6.5,
          "bmi": 20.4,
          "waist": 76
        },
        "2024": {
          "sbp": 121,
          "dbp": 78,
          "fpg": 6.2,
          "bmi": 20.8,
          "waist": 72
        }
      }
    },
    {
      "id": "QH250105",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 38,
      "height_cm": 166,
      "weight_kg": 72.5,
      "waist_cm": 79,
      "sbp": 112,
      "dbp": 74,
      "fpg": 6.1,
      "tc": 4.6,
      "tg": 1.6,
      "hdl": 1.6,
      "ldl": 3.2,
      "ua": 311,
      "alt": 21,
      "history": {
        "2023": {
          "sbp": 112,
          "dbp": 81,
          "fpg": 6.2,
          "bmi": 27.3,
          "waist": 90
        },
        "2024": {
          "sbp": 114,
          "dbp": 78,
          "fpg": 6.2,
          "bmi": 26.6,
          "waist": 85
        }
      }
    },
    {
      "id": "QH250106",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 58,
      "height_cm": 157,
      "weight_kg": 62.9,
      "waist_cm": 74,
      "sbp": 147,
      "dbp": 77,
      "fpg": 5.2,
      "tc": 5.0,
      "tg": 0.8,
      "hdl": 1.8,
      "ldl": 3.2,
      "ua": 368,
      "alt": 16,
      "history": {
        "2023": {
          "sbp": 147,
          "dbp": 78,
          "fpg": 5.5,
          "bmi": 25.8,
          "waist": 82
        },
        "2024": {
          "sbp": 143,
          "dbp": 77,
          "fpg": 5.0,
          "bmi": 25.4,
          "waist": 77
        }
      }
    },
    {
      "id": "QH250107",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 47,
      "height_cm": 165,
      "weight_kg": 64.3,
      "waist_cm": 75,
      "sbp": 140,
      "dbp": 81,
      "fpg": 5.0,
      "tc": 5.3,
      "tg": 0.9,
      "hdl": 1.5,
      "ldl": 3.2,
      "ua": 315,
      "alt": 20,
      "history": {
        "2023": {
          "sbp": 144,
          "dbp": 88,
          "fpg": 4.6,
          "bmi": 23.5,
          "waist": 77
        },
        "2024": {
          "sbp": 146,
          "dbp": 82,
          "fpg": 4.8,
          "bmi": 23.9,
          "waist": 74
        }
      }
    },
    {
      "id": "QH250108",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 36,
      "height_cm": 163,
      "weight_kg": 56.1,
      "waist_cm": 65,
      "sbp": 124,
      "dbp": 66,
      "fpg": 4.7,
      "tc": 6.1,
      "tg": 1.2,
      "hdl": 1.4,
      "ldl": 2.6,
      "ua": 275,
      "alt": 14,
      "history": {
        "2023": {
          "sbp": 129,
          "dbp": 78,
          "fpg": 4.9,
          "bmi": 21.2,
          "waist": 62
        },
        "2024": {
          "sbp": 123,
          "dbp": 72,
          "fpg": 4.7,
          "bmi": 21.0,
          "waist": 64
        }
      }
    },
    {
      "id": "QH250109",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 51,
      "height_cm": 154,
      "weight_kg": 48.4,
      "waist_cm": 65,
      "sbp": 125,
      "dbp": 80,
      "fpg": 6.4,
      "tc": 4.6,
      "tg": 1.6,
      "hdl": 1.5,
      "ldl": 3.3,
      "ua": 262,
      "alt": 18,
      "history": {
        "2023": {
          "sbp": 133,
          "dbp": 84,
          "fpg": 7.4,
          "bmi": 20.6,
          "waist": 75
        },
        "2024": {
          "sbp": 128,
          "dbp": 78,
          "fpg": 6.8,
          "bmi": 20.9,
          "waist": 69
        }
      }
    },
    {
      "id": "QH250110",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 35,
      "height_cm": 170,
      "weight_kg": 58.1,
      "waist_cm": 69,
      "sbp": 146,
      "dbp": 68,
      "fpg": 7.0,
      "tc": 4.0,
      "tg": 1.6,
      "hdl": 1.1,
      "ldl": 2.2,
      "ua": 290,
      "alt": 18,
      "history": {
        "2023": {
          "sbp": 154,
          "dbp": 69,
          "fpg": 7.5,
          "bmi": 20.4,
          "waist": 74
        },
        "2024": {
          "sbp": 153,
          "dbp": 69,
          "fpg": 7.0,
          "bmi": 20.5,
          "waist": 73
        }
      }
    },
    {
      "id": "QH250111",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 44,
      "height_cm": 156,
      "weight_kg": 58.2,
      "waist_cm": 70,
      "sbp": 111,
      "dbp": 75,
      "fpg": 5.6,
      "tc": 4.4,
      "tg": 1.4,
      "hdl": 1.4,
      "ldl": 2.4,
      "ua": 264,
      "alt": 24,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 84,
          "fpg": 6.8,
          "bmi": 24.7,
          "waist": 73
        },
        "2024": {
          "sbp": 114,
          "dbp": 81,
          "fpg": 6.1,
          "bmi": 24.2,
          "waist": 74
        }
      }
    },
    {
      "id": "QH250112",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 56,
      "height_cm": 163,
      "weight_kg": 53.1,
      "waist_cm": 69,
      "sbp": 131,
      "dbp": 81,
      "fpg": 5.8,
      "tc": 4.4,
      "tg": 1.6,
      "hdl": 1.4,
      "ldl": 2.3,
      "ua": 245,
      "alt": 33,
      "history": {
        "2023": {
          "sbp": 133,
          "dbp": 82,
          "fpg": 5.2,
          "bmi": 19.9,
          "waist": 80
        },
        "2024": {
          "sbp": 135,
          "dbp": 84,
          "fpg": 5.5,
          "bmi": 20.2,
          "waist": 74
        }
      }
    },
    {
      "id": "QH250113",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 43,
      "height_cm": 161,
      "weight_kg": 58.3,
      "waist_cm": 67,
      "sbp": 124,
      "dbp": 75,
      "fpg": 4.9,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.5,
      "ldl": 3.1,
      "ua": 305,
      "alt": 17,
      "history": {
        "2023": {
          "sbp": 120,
          "dbp": 85,
          "fpg": 5.4,
          "bmi": 23.2,
          "waist": 67
        },
        "2024": {
          "sbp": 122,
          "dbp": 81,
          "fpg": 5.4,
          "bmi": 22.6,
          "waist": 68
        }
      }
    },
    {
      "id": "QH250114",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 32,
      "height_cm": 168,
      "weight_kg": 74.2,
      "waist_cm": 78,
      "sbp": 129,
      "dbp": 67,
      "fpg": 5.2,
      "tc": 3.8,
      "tg": 1.6,
      "hdl": 1.8,
      "ldl": 2.3,
      "ua": 247,
      "alt": 21,
      "history": {
        "2023": {
          "sbp": 127,
          "dbp": 70,
          "fpg": 4.7,
          "bmi": 27.3,
          "waist": 76
        },
        "2024": {
          "sbp": 129,
          "dbp": 68,
          "fpg": 4.8,
          "bmi": 27.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250115",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 33,
      "height_cm": 163,
      "weight_kg": 64.8,
      "waist_cm": 71,
      "sbp": 107,
      "dbp": 75,
      "fpg": 5.9,
      "tc": 5.1,
      "tg": 1.6,
      "hdl": 1.8,
      "ldl": 3.4,
      "ua": 258,
      "alt": 24,
      "history": {
        "2023": {
          "sbp": 112,
          "dbp": 76,
          "fpg": 5.8,
          "bmi": 25.2,
          "waist": 76
        },
        "2024": {
          "sbp": 108,
          "dbp": 79,
          "fpg": 5.9,
          "bmi": 24.7,
          "waist": 70
        }
      }
    },
    {
      "id": "QH250116",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 49,
      "height_cm": 165,
      "weight_kg": 62.3,
      "waist_cm": 71,
      "sbp": 126,
      "dbp": 76,
      "fpg": 5.1,
      "tc": 4.0,
      "tg": 1.3,
      "hdl": 1.9,
      "ldl": 2.9,
      "ua": 271,
      "alt": 21,
      "history": {
        "2023": {
          "sbp": 126,
          "dbp": 85,
          "fpg": 5.2,
          "bmi": 23.3,
          "waist": 78
        },
        "2024": {
          "sbp": 124,
          "dbp": 81,
          "fpg": 5.2,
          "bmi": 23.4,
          "waist": 73
        }
      }
    },
    {
      "id": "QH250117",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 25,
      "height_cm": 153,
      "weight_kg": 49.6,
      "waist_cm": 68,
      "sbp": 119,
      "dbp": 71,
      "fpg": 5.0,
      "tc": 4.7,
      "tg": 1.5,
      "hdl": 1.5,
      "ldl": 2.3,
      "ua": 230,
      "alt": 23,
      "history": {
        "2023": {
          "sbp": 122,
          "dbp": 70,
          "fpg": 5.0,
          "bmi": 21.3,
          "waist": 65
        },
        "2024": {
          "sbp": 124,
          "dbp": 69,
          "fpg": 4.6,
          "bmi": 21.3,
          "waist": 66
        }
      }
    },
    {
      "id": "QH250118",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 34,
      "height_cm": 164,
      "weight_kg": 60.2,
      "waist_cm": 67,
      "sbp": 108,
      "dbp": 74,
      "fpg": 4.9,
      "tc": 4.3,
      "tg": 1.0,
      "hdl": 1.2,
      "ldl": 3.2,
      "ua": 258,
      "alt": 20,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 72,
          "fpg": 5.5,
          "bmi": 22.0,
          "waist": 76
        },
        "2024": {
          "sbp": 114,
          "dbp": 75,
          "fpg": 4.9,
          "bmi": 22.1,
          "waist": 70
        }
      }
    },
    {
      "id": "QH250119",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 40,
      "height_cm": 153,
      "weight_kg": 52.9,
      "waist_cm": 71,
      "sbp": 108,
      "dbp": 71,
      "fpg": 5.4,
      "tc": 4.7,
      "tg": 0.7,
      "hdl": 1.6,
      "ldl": 3.1,
      "ua": 236,
      "alt": 24,
      "history": {
        "2023": {
          "sbp": 112,
          "dbp": 73,
          "fpg": 5.3,
          "bmi": 23.6,
          "waist": 77
        },
        "2024": {
          "sbp": 105,
          "dbp": 70,
          "fpg": 5.5,
          "bmi": 22.9,
          "waist": 76
        }
      }
    },
    {
      "id": "QH250120",
      "dept_id": "MO",
      "dept": "市场运营",
      "gender": "女",
      "age": 46,
      "height_cm": 168,
      "weight_kg": 68.9,
      "waist_cm": 73,
      "sbp": 127,
      "dbp": 79,
      "fpg": 5.6,
      "tc": 4.7,
      "tg": 1.3,
      "hdl": 1.3,
      "ldl": 3.3,
      "ua": 259,
      "alt": 20,
      "history": {
        "2023": {
          "sbp": 126,
          "dbp": 81,
          "fpg": 5.1,
          "bmi": 25.0,
          "waist": 68
        },
        "2024": {
          "sbp": 126,
          "dbp": 81,
          "fpg": 5.5,
          "bmi": 24.7,
          "waist": 71
        }
      }
    },
    {
      "id": "QH250121",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 28,
      "height_cm": 170,
      "weight_kg": 53.2,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 18.4,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 18.4,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250122",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 28,
      "height_cm": 170,
      "weight_kg": 53.5,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 18.5,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 18.5,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250123",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 34,
      "height_cm": 170,
      "weight_kg": 70.8,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 24.5,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 24.5,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250124",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 34,
      "height_cm": 170,
      "weight_kg": 70.8,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 24.5,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 24.5,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250125",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 36,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 145,
      "dbp": 92,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 145,
          "dbp": 92,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 145,
          "dbp": 92,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250126",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 42,
      "height_cm": 170,
      "weight_kg": 75.1,
      "waist_cm": 86,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 26.0,
          "waist": 86
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 26.0,
          "waist": 86
        }
      }
    },
    {
      "id": "QH250127",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 25,
      "height_cm": 176,
      "weight_kg": 69.1,
      "waist_cm": 81,
      "sbp": 107,
      "dbp": 74,
      "fpg": 5.4,
      "tc": 5.0,
      "tg": 1.6,
      "hdl": 1.6,
      "ldl": 2.5,
      "ua": 399,
      "alt": 32,
      "history": {
        "2023": {
          "sbp": 107,
          "dbp": 71,
          "fpg": 6.1,
          "bmi": 22.1,
          "waist": 88
        },
        "2024": {
          "sbp": 111,
          "dbp": 74,
          "fpg": 5.9,
          "bmi": 22.3,
          "waist": 86
        }
      }
    },
    {
      "id": "QH250128",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 32,
      "height_cm": 167,
      "weight_kg": 61.9,
      "waist_cm": 92,
      "sbp": 131,
      "dbp": 86,
      "fpg": 6.0,
      "tc": 4.6,
      "tg": 2.0,
      "hdl": 0.8,
      "ldl": 2.8,
      "ua": 334,
      "alt": 27,
      "history": {
        "2023": {
          "sbp": 135,
          "dbp": 85,
          "fpg": 5.7,
          "bmi": 22.2,
          "waist": 92
        },
        "2024": {
          "sbp": 133,
          "dbp": 88,
          "fpg": 5.9,
          "bmi": 21.9,
          "waist": 89
        }
      }
    },
    {
      "id": "QH250129",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 25,
      "height_cm": 172,
      "weight_kg": 71.9,
      "waist_cm": 83,
      "sbp": 103,
      "dbp": 64,
      "fpg": 6.2,
      "tc": 4.8,
      "tg": 0.7,
      "hdl": 1.8,
      "ldl": 3.1,
      "ua": 312,
      "alt": 29,
      "history": {
        "2023": {
          "sbp": 106,
          "dbp": 66,
          "fpg": 5.8,
          "bmi": 24.8,
          "waist": 84
        },
        "2024": {
          "sbp": 108,
          "dbp": 68,
          "fpg": 6.1,
          "bmi": 24.2,
          "waist": 80
        }
      }
    },
    {
      "id": "QH250130",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 36,
      "height_cm": 171,
      "weight_kg": 77.8,
      "waist_cm": 86,
      "sbp": 114,
      "dbp": 69,
      "fpg": 5.3,
      "tc": 4.3,
      "tg": 1.5,
      "hdl": 1.1,
      "ldl": 2.5,
      "ua": 341,
      "alt": 32,
      "history": {
        "2023": {
          "sbp": 121,
          "dbp": 73,
          "fpg": 5.7,
          "bmi": 26.6,
          "waist": 86
        },
        "2024": {
          "sbp": 117,
          "dbp": 71,
          "fpg": 5.5,
          "bmi": 26.3,
          "waist": 83
        }
      }
    },
    {
      "id": "QH250131",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 30,
      "height_cm": 170,
      "weight_kg": 73.4,
      "waist_cm": 85,
      "sbp": 119,
      "dbp": 88,
      "fpg": 4.8,
      "tc": 4.9,
      "tg": 1.4,
      "hdl": 1.1,
      "ldl": 3.0,
      "ua": 332,
      "alt": 23,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 95,
          "fpg": 4.4,
          "bmi": 25.4,
          "waist": 82
        },
        "2024": {
          "sbp": 119,
          "dbp": 90,
          "fpg": 4.4,
          "bmi": 25.6,
          "waist": 84
        }
      }
    },
    {
      "id": "QH250132",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 44,
      "height_cm": 177,
      "weight_kg": 68.6,
      "waist_cm": 74,
      "sbp": 129,
      "dbp": 76,
      "fpg": 5.3,
      "tc": 3.9,
      "tg": 0.7,
      "hdl": 1.8,
      "ldl": 2.8,
      "ua": 345,
      "alt": 20,
      "history": {
        "2023": {
          "sbp": 130,
          "dbp": 84,
          "fpg": 6.6,
          "bmi": 23.0,
          "waist": 82
        },
        "2024": {
          "sbp": 134,
          "dbp": 79,
          "fpg": 5.9,
          "bmi": 22.5,
          "waist": 77
        }
      }
    },
    {
      "id": "QH250133",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 54,
      "height_cm": 165,
      "weight_kg": 60.7,
      "waist_cm": 75,
      "sbp": 127,
      "dbp": 79,
      "fpg": 4.8,
      "tc": 4.6,
      "tg": 0.9,
      "hdl": 1.0,
      "ldl": 2.8,
      "ua": 379,
      "alt": 30,
      "history": {
        "2023": {
          "sbp": 136,
          "dbp": 87,
          "fpg": 5.9,
          "bmi": 22.4,
          "waist": 74
        },
        "2024": {
          "sbp": 132,
          "dbp": 82,
          "fpg": 5.3,
          "bmi": 22.2,
          "waist": 77
        }
      }
    },
    {
      "id": "QH250134",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 26,
      "height_cm": 171,
      "weight_kg": 65.2,
      "waist_cm": 81,
      "sbp": 102,
      "dbp": 68,
      "fpg": 5.6,
      "tc": 4.0,
      "tg": 1.1,
      "hdl": 1.8,
      "ldl": 2.7,
      "ua": 326,
      "alt": 26,
      "history": {
        "2023": {
          "sbp": 95,
          "dbp": 72,
          "fpg": 6.2,
          "bmi": 22.1,
          "waist": 83
        },
        "2024": {
          "sbp": 98,
          "dbp": 72,
          "fpg": 5.7,
          "bmi": 22.5,
          "waist": 79
        }
      }
    },
    {
      "id": "QH250135",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 53,
      "height_cm": 174,
      "weight_kg": 63.3,
      "waist_cm": 72,
      "sbp": 111,
      "dbp": 81,
      "fpg": 4.7,
      "tc": 4.1,
      "tg": 1.1,
      "hdl": 1.7,
      "ldl": 1.8,
      "ua": 395,
      "alt": 38,
      "history": {
        "2023": {
          "sbp": 112,
          "dbp": 82,
          "fpg": 4.6,
          "bmi": 21.9,
          "waist": 75
        },
        "2024": {
          "sbp": 111,
          "dbp": 83,
          "fpg": 5.0,
          "bmi": 21.2,
          "waist": 72
        }
      }
    },
    {
      "id": "QH250136",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 42,
      "height_cm": 169,
      "weight_kg": 69.1,
      "waist_cm": 86,
      "sbp": 113,
      "dbp": 76,
      "fpg": 5.6,
      "tc": 3.8,
      "tg": 1.8,
      "hdl": 0.9,
      "ldl": 1.9,
      "ua": 370,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 116,
          "dbp": 79,
          "fpg": 6.6,
          "bmi": 24.2,
          "waist": 91
        },
        "2024": {
          "sbp": 115,
          "dbp": 79,
          "fpg": 6.3,
          "bmi": 23.8,
          "waist": 92
        }
      }
    },
    {
      "id": "QH250137",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 55,
      "height_cm": 169,
      "weight_kg": 72.0,
      "waist_cm": 88,
      "sbp": 135,
      "dbp": 84,
      "fpg": 5.2,
      "tc": 4.4,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 3.1,
      "ua": 337,
      "alt": 18,
      "history": {
        "2023": {
          "sbp": 140,
          "dbp": 92,
          "fpg": 4.9,
          "bmi": 24.8,
          "waist": 89
        },
        "2024": {
          "sbp": 139,
          "dbp": 87,
          "fpg": 5.0,
          "bmi": 24.8,
          "waist": 89
        }
      }
    },
    {
      "id": "QH250138",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 37,
      "height_cm": 174,
      "weight_kg": 67.8,
      "waist_cm": 77,
      "sbp": 124,
      "dbp": 67,
      "fpg": 6.2,
      "tc": 5.0,
      "tg": 1.3,
      "hdl": 1.1,
      "ldl": 2.9,
      "ua": 375,
      "alt": 36,
      "history": {
        "2023": {
          "sbp": 130,
          "dbp": 70,
          "fpg": 7.0,
          "bmi": 23.0,
          "waist": 86
        },
        "2024": {
          "sbp": 127,
          "dbp": 66,
          "fpg": 6.8,
          "bmi": 22.7,
          "waist": 81
        }
      }
    },
    {
      "id": "QH250139",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 27,
      "height_cm": 167,
      "weight_kg": 58.0,
      "waist_cm": 75,
      "sbp": 99,
      "dbp": 70,
      "fpg": 5.5,
      "tc": 5.0,
      "tg": 1.6,
      "hdl": 1.0,
      "ldl": 2.7,
      "ua": 369,
      "alt": 32,
      "history": {
        "2023": {
          "sbp": 105,
          "dbp": 77,
          "fpg": 5.2,
          "bmi": 21.0,
          "waist": 78
        },
        "2024": {
          "sbp": 106,
          "dbp": 72,
          "fpg": 5.3,
          "bmi": 21.0,
          "waist": 80
        }
      }
    },
    {
      "id": "QH250140",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 45,
      "height_cm": 171,
      "weight_kg": 76.6,
      "waist_cm": 83,
      "sbp": 125,
      "dbp": 76,
      "fpg": 5.6,
      "tc": 4.1,
      "tg": 1.4,
      "hdl": 1.2,
      "ldl": 2.8,
      "ua": 347,
      "alt": 23,
      "history": {
        "2023": {
          "sbp": 128,
          "dbp": 79,
          "fpg": 5.6,
          "bmi": 25.9,
          "waist": 92
        },
        "2024": {
          "sbp": 122,
          "dbp": 74,
          "fpg": 5.7,
          "bmi": 26.2,
          "waist": 88
        }
      }
    },
    {
      "id": "QH250141",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 27,
      "height_cm": 173,
      "weight_kg": 76.0,
      "waist_cm": 83,
      "sbp": 106,
      "dbp": 72,
      "fpg": 5.6,
      "tc": 4.2,
      "tg": 2.9,
      "hdl": 1.2,
      "ldl": 2.1,
      "ua": 332,
      "alt": 15,
      "history": {
        "2023": {
          "sbp": 109,
          "dbp": 71,
          "fpg": 6.4,
          "bmi": 26.1,
          "waist": 84
        },
        "2024": {
          "sbp": 105,
          "dbp": 74,
          "fpg": 6.2,
          "bmi": 25.6,
          "waist": 81
        }
      }
    },
    {
      "id": "QH250142",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 40,
      "height_cm": 180,
      "weight_kg": 85.2,
      "waist_cm": 87,
      "sbp": 132,
      "dbp": 72,
      "fpg": 6.1,
      "tc": 5.0,
      "tg": 0.9,
      "hdl": 1.5,
      "ldl": 2.0,
      "ua": 302,
      "alt": 15,
      "history": {
        "2023": {
          "sbp": 129,
          "dbp": 69,
          "fpg": 6.9,
          "bmi": 26.9,
          "waist": 98
        },
        "2024": {
          "sbp": 130,
          "dbp": 70,
          "fpg": 6.2,
          "bmi": 27.0,
          "waist": 93
        }
      }
    },
    {
      "id": "QH250143",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 42,
      "height_cm": 167,
      "weight_kg": 65.0,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 79,
      "fpg": 4.9,
      "tc": 4.5,
      "tg": 2.0,
      "hdl": 0.9,
      "ldl": 1.9,
      "ua": 315,
      "alt": 33,
      "history": {
        "2023": {
          "sbp": 111,
          "dbp": 75,
          "fpg": 5.1,
          "bmi": 23.2,
          "waist": 74
        },
        "2024": {
          "sbp": 115,
          "dbp": 76,
          "fpg": 4.5,
          "bmi": 22.9,
          "waist": 75
        }
      }
    },
    {
      "id": "QH250144",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "男",
      "age": 49,
      "height_cm": 165,
      "weight_kg": 69.4,
      "waist_cm": 84,
      "sbp": 150,
      "dbp": 76,
      "fpg": 5.8,
      "tc": 5.0,
      "tg": 1.0,
      "hdl": 1.0,
      "ldl": 2.1,
      "ua": 380,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 159,
          "dbp": 83,
          "fpg": 6.1,
          "bmi": 25.2,
          "waist": 87
        },
        "2024": {
          "sbp": 153,
          "dbp": 82,
          "fpg": 5.5,
          "bmi": 25.2,
          "waist": 81
        }
      }
    },
    {
      "id": "QH250145",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 46,
      "height_cm": 165,
      "weight_kg": 64.0,
      "waist_cm": 69,
      "sbp": 118,
      "dbp": 83,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.5,
      "hdl": 1.8,
      "ldl": 2.2,
      "ua": 319,
      "alt": 27,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 86,
          "fpg": 5.6,
          "bmi": 23.8,
          "waist": 71
        },
        "2024": {
          "sbp": 115,
          "dbp": 82,
          "fpg": 5.1,
          "bmi": 24.2,
          "waist": 71
        }
      }
    },
    {
      "id": "QH250146",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 34,
      "height_cm": 166,
      "weight_kg": 58.4,
      "waist_cm": 66,
      "sbp": 109,
      "dbp": 74,
      "fpg": 4.6,
      "tc": 4.0,
      "tg": 1.5,
      "hdl": 1.4,
      "ldl": 3.2,
      "ua": 263,
      "alt": 21,
      "history": {
        "2023": {
          "sbp": 107,
          "dbp": 86,
          "fpg": 4.9,
          "bmi": 21.5,
          "waist": 72
        },
        "2024": {
          "sbp": 111,
          "dbp": 80,
          "fpg": 4.7,
          "bmi": 21.7,
          "waist": 71
        }
      }
    },
    {
      "id": "QH250147",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 50,
      "height_cm": 160,
      "weight_kg": 72.2,
      "waist_cm": 85,
      "sbp": 138,
      "dbp": 86,
      "fpg": 5.1,
      "tc": 3.8,
      "tg": 0.7,
      "hdl": 1.3,
      "ldl": 2.6,
      "ua": 286,
      "alt": 28,
      "history": {
        "2023": {
          "sbp": 139,
          "dbp": 91,
          "fpg": 5.9,
          "bmi": 27.9,
          "waist": 90
        },
        "2024": {
          "sbp": 138,
          "dbp": 86,
          "fpg": 5.6,
          "bmi": 28.0,
          "waist": 91
        }
      }
    },
    {
      "id": "QH250148",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 35,
      "height_cm": 160,
      "weight_kg": 50.9,
      "waist_cm": 64,
      "sbp": 131,
      "dbp": 75,
      "fpg": 5.4,
      "tc": 4.9,
      "tg": 1.6,
      "hdl": 1.3,
      "ldl": 2.4,
      "ua": 343,
      "alt": 15,
      "history": {
        "2023": {
          "sbp": 133,
          "dbp": 78,
          "fpg": 6.7,
          "bmi": 19.4,
          "waist": 67
        },
        "2024": {
          "sbp": 131,
          "dbp": 81,
          "fpg": 6.0,
          "bmi": 19.5,
          "waist": 63
        }
      }
    },
    {
      "id": "QH250149",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 29,
      "height_cm": 164,
      "weight_kg": 78.3,
      "waist_cm": 87,
      "sbp": 144,
      "dbp": 72,
      "fpg": 4.7,
      "tc": 5.8,
      "tg": 1.3,
      "hdl": 1.9,
      "ldl": 1.9,
      "ua": 259,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 143,
          "dbp": 81,
          "fpg": 4.2,
          "bmi": 30.3,
          "waist": 88
        },
        "2024": {
          "sbp": 141,
          "dbp": 78,
          "fpg": 4.3,
          "bmi": 29.8,
          "waist": 85
        }
      }
    },
    {
      "id": "QH250150",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 52,
      "height_cm": 161,
      "weight_kg": 60.9,
      "waist_cm": 70,
      "sbp": 130,
      "dbp": 83,
      "fpg": 4.8,
      "tc": 4.5,
      "tg": 1.5,
      "hdl": 1.6,
      "ldl": 1.9,
      "ua": 357,
      "alt": 12,
      "history": {
        "2023": {
          "sbp": 129,
          "dbp": 89,
          "fpg": 4.5,
          "bmi": 24.0,
          "waist": 69
        },
        "2024": {
          "sbp": 127,
          "dbp": 85,
          "fpg": 4.8,
          "bmi": 24.1,
          "waist": 67
        }
      }
    },
    {
      "id": "QH250151",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 28,
      "height_cm": 165,
      "weight_kg": 59.6,
      "waist_cm": 72,
      "sbp": 112,
      "dbp": 69,
      "fpg": 5.5,
      "tc": 5.7,
      "tg": 1.4,
      "hdl": 1.9,
      "ldl": 3.3,
      "ua": 237,
      "alt": 12,
      "history": {
        "2023": {
          "sbp": 109,
          "dbp": 72,
          "fpg": 6.1,
          "bmi": 21.6,
          "waist": 68
        },
        "2024": {
          "sbp": 109,
          "dbp": 71,
          "fpg": 5.5,
          "bmi": 21.8,
          "waist": 71
        }
      }
    },
    {
      "id": "QH250152",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 58,
      "height_cm": 161,
      "weight_kg": 47.2,
      "waist_cm": 60,
      "sbp": 118,
      "dbp": 71,
      "fpg": 6.0,
      "tc": 4.2,
      "tg": 1.5,
      "hdl": 1.7,
      "ldl": 2.3,
      "ua": 270,
      "alt": 13,
      "history": {
        "2023": {
          "sbp": 116,
          "dbp": 78,
          "fpg": 6.4,
          "bmi": 18.4,
          "waist": 70
        },
        "2024": {
          "sbp": 120,
          "dbp": 74,
          "fpg": 6.4,
          "bmi": 18.4,
          "waist": 64
        }
      }
    },
    {
      "id": "QH250153",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 39,
      "height_cm": 164,
      "weight_kg": 54.9,
      "waist_cm": 90,
      "sbp": 138,
      "dbp": 89,
      "fpg": 6.3,
      "tc": 4.5,
      "tg": 1.9,
      "hdl": 1.0,
      "ldl": 2.1,
      "ua": 305,
      "alt": 16,
      "history": {
        "2023": {
          "sbp": 138,
          "dbp": 86,
          "fpg": 6.4,
          "bmi": 20.9,
          "waist": 94
        },
        "2024": {
          "sbp": 135,
          "dbp": 89,
          "fpg": 6.7,
          "bmi": 20.7,
          "waist": 88
        }
      }
    },
    {
      "id": "QH250154",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 51,
      "height_cm": 159,
      "weight_kg": 61.2,
      "waist_cm": 71,
      "sbp": 119,
      "dbp": 76,
      "fpg": 4.8,
      "tc": 4.5,
      "tg": 0.8,
      "hdl": 1.7,
      "ldl": 3.2,
      "ua": 265,
      "alt": 32,
      "history": {
        "2023": {
          "sbp": 127,
          "dbp": 73,
          "fpg": 4.3,
          "bmi": 25.1,
          "waist": 73
        },
        "2024": {
          "sbp": 123,
          "dbp": 75,
          "fpg": 4.6,
          "bmi": 24.9,
          "waist": 74
        }
      }
    },
    {
      "id": "QH250155",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 48,
      "height_cm": 163,
      "weight_kg": 52.1,
      "waist_cm": 62,
      "sbp": 113,
      "dbp": 79,
      "fpg": 4.8,
      "tc": 4.0,
      "tg": 1.3,
      "hdl": 1.1,
      "ldl": 3.1,
      "ua": 307,
      "alt": 15,
      "history": {
        "2023": {
          "sbp": 124,
          "dbp": 83,
          "fpg": 5.4,
          "bmi": 20.0,
          "waist": 58
        },
        "2024": {
          "sbp": 118,
          "dbp": 79,
          "fpg": 5.5,
          "bmi": 20.3,
          "waist": 61
        }
      }
    },
    {
      "id": "QH250156",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 45,
      "height_cm": 164,
      "weight_kg": 60.8,
      "waist_cm": 73,
      "sbp": 114,
      "dbp": 69,
      "fpg": 6.3,
      "tc": 5.0,
      "tg": 2.0,
      "hdl": 1.1,
      "ldl": 2.9,
      "ua": 245,
      "alt": 29,
      "history": {
        "2023": {
          "sbp": 123,
          "dbp": 76,
          "fpg": 6.9,
          "bmi": 23.4,
          "waist": 70
        },
        "2024": {
          "sbp": 120,
          "dbp": 73,
          "fpg": 7.0,
          "bmi": 22.7,
          "waist": 71
        }
      }
    },
    {
      "id": "QH250157",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 31,
      "height_cm": 157,
      "weight_kg": 64.6,
      "waist_cm": 78,
      "sbp": 127,
      "dbp": 79,
      "fpg": 4.7,
      "tc": 3.8,
      "tg": 1.6,
      "hdl": 1.2,
      "ldl": 3.0,
      "ua": 240,
      "alt": 23,
      "history": {
        "2023": {
          "sbp": 125,
          "dbp": 77,
          "fpg": 5.6,
          "bmi": 27.0,
          "waist": 76
        },
        "2024": {
          "sbp": 127,
          "dbp": 78,
          "fpg": 5.2,
          "bmi": 26.8,
          "waist": 77
        }
      }
    },
    {
      "id": "QH250158",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 37,
      "height_cm": 163,
      "weight_kg": 66.7,
      "waist_cm": 72,
      "sbp": 145,
      "dbp": 79,
      "fpg": 4.8,
      "tc": 4.4,
      "tg": 1.6,
      "hdl": 1.7,
      "ldl": 2.7,
      "ua": 276,
      "alt": 26,
      "history": {
        "2023": {
          "sbp": 149,
          "dbp": 77,
          "fpg": 5.9,
          "bmi": 25.4,
          "waist": 80
        },
        "2024": {
          "sbp": 152,
          "dbp": 79,
          "fpg": 5.5,
          "bmi": 25.6,
          "waist": 77
        }
      }
    },
    {
      "id": "QH250159",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 33,
      "height_cm": 170,
      "weight_kg": 64.4,
      "waist_cm": 70,
      "sbp": 115,
      "dbp": 86,
      "fpg": 5.7,
      "tc": 3.8,
      "tg": 1.5,
      "hdl": 1.3,
      "ldl": 3.1,
      "ua": 245,
      "alt": 14,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 90,
          "fpg": 6.6,
          "bmi": 22.5,
          "waist": 71
        },
        "2024": {
          "sbp": 121,
          "dbp": 85,
          "fpg": 6.2,
          "bmi": 21.9,
          "waist": 74
        }
      }
    },
    {
      "id": "QH250160",
      "dept_id": "SC",
      "dept": "供应链",
      "gender": "女",
      "age": 38,
      "height_cm": 159,
      "weight_kg": 49.8,
      "waist_cm": 67,
      "sbp": 119,
      "dbp": 72,
      "fpg": 5.3,
      "tc": 5.1,
      "tg": 1.0,
      "hdl": 1.7,
      "ldl": 1.9,
      "ua": 307,
      "alt": 21,
      "history": {
        "2023": {
          "sbp": 119,
          "dbp": 83,
          "fpg": 6.4,
          "bmi": 20.4,
          "waist": 62
        },
        "2024": {
          "sbp": 117,
          "dbp": 77,
          "fpg": 5.9,
          "bmi": 20.4,
          "waist": 64
        }
      }
    },
    {
      "id": "QH250161",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 38,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 92,
      "sbp": 128,
      "dbp": 82,
      "fpg": 5.6,
      "tc": 4.6,
      "tg": 1.8,
      "hdl": 1.1,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 128,
          "dbp": 82,
          "fpg": 5.6,
          "bmi": 22.0,
          "waist": 92
        },
        "2024": {
          "sbp": 128,
          "dbp": 82,
          "fpg": 5.6,
          "bmi": 22.0,
          "waist": 92
        }
      }
    },
    {
      "id": "QH250162",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 39,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 91,
      "sbp": 132,
      "dbp": 84,
      "fpg": 5.5,
      "tc": 4.6,
      "tg": 1.9,
      "hdl": 0.9,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 132,
          "dbp": 84,
          "fpg": 5.5,
          "bmi": 22.0,
          "waist": 91
        },
        "2024": {
          "sbp": 132,
          "dbp": 84,
          "fpg": 5.5,
          "bmi": 22.0,
          "waist": 91
        }
      }
    },
    {
      "id": "QH250163",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 40,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 86,
      "sbp": 126,
      "dbp": 80,
      "fpg": 5.4,
      "tc": 4.6,
      "tg": 1.8,
      "hdl": 1.2,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 126,
          "dbp": 80,
          "fpg": 5.4,
          "bmi": 22.0,
          "waist": 86
        },
        "2024": {
          "sbp": 126,
          "dbp": 80,
          "fpg": 5.4,
          "bmi": 22.0,
          "waist": 86
        }
      }
    },
    {
      "id": "QH250164",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 41,
      "height_cm": 170,
      "weight_kg": 75.1,
      "waist_cm": 88,
      "sbp": 122,
      "dbp": 78,
      "fpg": 5.2,
      "tc": 5.4,
      "tg": 1.4,
      "hdl": 1.5,
      "ldl": 3.2,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 122,
          "dbp": 78,
          "fpg": 5.2,
          "bmi": 26.0,
          "waist": 88
        },
        "2024": {
          "sbp": 122,
          "dbp": 78,
          "fpg": 5.2,
          "bmi": 26.0,
          "waist": 88
        }
      }
    },
    {
      "id": "QH250165",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 42,
      "height_cm": 170,
      "weight_kg": 75.1,
      "waist_cm": 93,
      "sbp": 122,
      "dbp": 78,
      "fpg": 5.3,
      "tc": 5.6,
      "tg": 1.5,
      "hdl": 1.2,
      "ldl": 3.6,
      "ua": 440,
      "alt": 30,
      "history": {
        "2023": {
          "sbp": 122,
          "dbp": 78,
          "fpg": 5.3,
          "bmi": 26.0,
          "waist": 93
        },
        "2024": {
          "sbp": 122,
          "dbp": 78,
          "fpg": 5.3,
          "bmi": 26.0,
          "waist": 93
        }
      }
    },
    {
      "id": "QH250166",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 43,
      "height_cm": 170,
      "weight_kg": 75.1,
      "waist_cm": 93,
      "sbp": 122,
      "dbp": 78,
      "fpg": 5.3,
      "tc": 5.6,
      "tg": 1.5,
      "hdl": 1.2,
      "ldl": 3.6,
      "ua": 440,
      "alt": 45,
      "history": {
        "2023": {
          "sbp": 122,
          "dbp": 78,
          "fpg": 5.3,
          "bmi": 26.0,
          "waist": 93
        },
        "2024": {
          "sbp": 122,
          "dbp": 78,
          "fpg": 5.3,
          "bmi": 26.0,
          "waist": 93
        }
      }
    },
    {
      "id": "QH250167",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 45,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 138,
      "dbp": 86,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 126,
          "dbp": 80,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 132,
          "dbp": 83,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250168",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 46,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 6.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.2,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.6,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250169",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 47,
      "height_cm": 170,
      "weight_kg": 67.9,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 21.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.2,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250170",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 48,
      "height_cm": 170,
      "weight_kg": 65.0,
      "waist_cm": 78,
      "sbp": 126,
      "dbp": 78,
      "fpg": 5.2,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 124,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 126,
          "dbp": 78,
          "fpg": 5.2,
          "bmi": 22.5,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250171",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 51,
      "height_cm": 168,
      "weight_kg": 63.8,
      "waist_cm": 79,
      "sbp": 127,
      "dbp": 75,
      "fpg": 5.8,
      "tc": 3.8,
      "tg": 1.1,
      "hdl": 1.8,
      "ldl": 2.9,
      "ua": 325,
      "alt": 20,
      "history": {
        "2023": {
          "sbp": 129,
          "dbp": 73,
          "fpg": 6.6,
          "bmi": 23.2,
          "waist": 83
        },
        "2024": {
          "sbp": 126,
          "dbp": 75,
          "fpg": 5.9,
          "bmi": 22.7,
          "waist": 80
        }
      }
    },
    {
      "id": "QH250172",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 27,
      "height_cm": 169,
      "weight_kg": 65.4,
      "waist_cm": 79,
      "sbp": 116,
      "dbp": 75,
      "fpg": 5.5,
      "tc": 4.9,
      "tg": 1.2,
      "hdl": 1.6,
      "ldl": 2.0,
      "ua": 370,
      "alt": 17,
      "history": {
        "2023": {
          "sbp": 119,
          "dbp": 76,
          "fpg": 5.6,
          "bmi": 24.3,
          "waist": 80
        },
        "2024": {
          "sbp": 112,
          "dbp": 79,
          "fpg": 5.1,
          "bmi": 23.6,
          "waist": 80
        }
      }
    },
    {
      "id": "QH250173",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 40,
      "height_cm": 168,
      "weight_kg": 78.7,
      "waist_cm": 93,
      "sbp": 129,
      "dbp": 91,
      "fpg": 5.4,
      "tc": 4.9,
      "tg": 1.6,
      "hdl": 1.8,
      "ldl": 2.0,
      "ua": 372,
      "alt": 29,
      "history": {
        "2023": {
          "sbp": 126,
          "dbp": 90,
          "fpg": 6.2,
          "bmi": 28.8,
          "waist": 96
        },
        "2024": {
          "sbp": 128,
          "dbp": 88,
          "fpg": 5.6,
          "bmi": 28.5,
          "waist": 95
        }
      }
    },
    {
      "id": "QH250174",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 56,
      "height_cm": 167,
      "weight_kg": 62.2,
      "waist_cm": 79,
      "sbp": 130,
      "dbp": 70,
      "fpg": 5.4,
      "tc": 5.9,
      "tg": 1.2,
      "hdl": 1.4,
      "ldl": 2.6,
      "ua": 309,
      "alt": 27,
      "history": {
        "2023": {
          "sbp": 133,
          "dbp": 70,
          "fpg": 4.9,
          "bmi": 23.2,
          "waist": 81
        },
        "2024": {
          "sbp": 134,
          "dbp": 73,
          "fpg": 5.2,
          "bmi": 22.8,
          "waist": 76
        }
      }
    },
    {
      "id": "QH250175",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 32,
      "height_cm": 181,
      "weight_kg": 64.9,
      "waist_cm": 70,
      "sbp": 113,
      "dbp": 67,
      "fpg": 5.8,
      "tc": 4.9,
      "tg": 1.6,
      "hdl": 0.9,
      "ldl": 2.5,
      "ua": 389,
      "alt": 30,
      "history": {
        "2023": {
          "sbp": 116,
          "dbp": 71,
          "fpg": 6.2,
          "bmi": 20.3,
          "waist": 74
        },
        "2024": {
          "sbp": 115,
          "dbp": 69,
          "fpg": 6.1,
          "bmi": 20.1,
          "waist": 76
        }
      }
    },
    {
      "id": "QH250176",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 34,
      "height_cm": 180,
      "weight_kg": 63.2,
      "waist_cm": 72,
      "sbp": 107,
      "dbp": 65,
      "fpg": 6.6,
      "tc": 4.9,
      "tg": 1.2,
      "hdl": 1.6,
      "ldl": 2.4,
      "ua": 371,
      "alt": 43,
      "history": {
        "2023": {
          "sbp": 110,
          "dbp": 71,
          "fpg": 6.8,
          "bmi": 20.3,
          "waist": 73
        },
        "2024": {
          "sbp": 106,
          "dbp": 70,
          "fpg": 6.4,
          "bmi": 20.2,
          "waist": 75
        }
      }
    },
    {
      "id": "QH250177",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 27,
      "height_cm": 182,
      "weight_kg": 56.3,
      "waist_cm": 93,
      "sbp": 136,
      "dbp": 85,
      "fpg": 5.8,
      "tc": 4.7,
      "tg": 1.9,
      "hdl": 0.9,
      "ldl": 1.9,
      "ua": 320,
      "alt": 32,
      "history": {
        "2023": {
          "sbp": 135,
          "dbp": 83,
          "fpg": 5.8,
          "bmi": 17.4,
          "waist": 94
        },
        "2024": {
          "sbp": 134,
          "dbp": 85,
          "fpg": 6.0,
          "bmi": 16.8,
          "waist": 96
        }
      }
    },
    {
      "id": "QH250178",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 33,
      "height_cm": 176,
      "weight_kg": 77.4,
      "waist_cm": 81,
      "sbp": 132,
      "dbp": 67,
      "fpg": 4.6,
      "tc": 3.8,
      "tg": 1.0,
      "hdl": 1.5,
      "ldl": 2.8,
      "ua": 371,
      "alt": 21,
      "history": {
        "2023": {
          "sbp": 130,
          "dbp": 79,
          "fpg": 4.3,
          "bmi": 24.7,
          "waist": 82
        },
        "2024": {
          "sbp": 129,
          "dbp": 73,
          "fpg": 4.7,
          "bmi": 24.8,
          "waist": 81
        }
      }
    },
    {
      "id": "QH250179",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 58,
      "height_cm": 174,
      "weight_kg": 69.0,
      "waist_cm": 76,
      "sbp": 126,
      "dbp": 80,
      "fpg": 5.6,
      "tc": 4.9,
      "tg": 0.9,
      "hdl": 1.5,
      "ldl": 2.8,
      "ua": 371,
      "alt": 21,
      "history": {
        "2023": {
          "sbp": 132,
          "dbp": 80,
          "fpg": 6.2,
          "bmi": 23.3,
          "waist": 75
        },
        "2024": {
          "sbp": 131,
          "dbp": 80,
          "fpg": 6.2,
          "bmi": 23.2,
          "waist": 75
        }
      }
    },
    {
      "id": "QH250180",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 42,
      "height_cm": 166,
      "weight_kg": 54.6,
      "waist_cm": 75,
      "sbp": 138,
      "dbp": 67,
      "fpg": 5.6,
      "tc": 3.8,
      "tg": 1.0,
      "hdl": 1.8,
      "ldl": 3.7,
      "ua": 392,
      "alt": 32,
      "history": {
        "2023": {
          "sbp": 146,
          "dbp": 76,
          "fpg": 5.2,
          "bmi": 20.6,
          "waist": 75
        },
        "2024": {
          "sbp": 143,
          "dbp": 71,
          "fpg": 5.5,
          "bmi": 20.4,
          "waist": 77
        }
      }
    },
    {
      "id": "QH250181",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 48,
      "height_cm": 170,
      "weight_kg": 64.2,
      "waist_cm": 78,
      "sbp": 129,
      "dbp": 77,
      "fpg": 5.2,
      "tc": 5.0,
      "tg": 1.4,
      "hdl": 1.2,
      "ldl": 2.0,
      "ua": 321,
      "alt": 23,
      "history": {
        "2023": {
          "sbp": 131,
          "dbp": 84,
          "fpg": 6.5,
          "bmi": 22.4,
          "waist": 79
        },
        "2024": {
          "sbp": 126,
          "dbp": 78,
          "fpg": 5.9,
          "bmi": 22.7,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250182",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 42,
      "height_cm": 182,
      "weight_kg": 76.5,
      "waist_cm": 81,
      "sbp": 120,
      "dbp": 74,
      "fpg": 4.7,
      "tc": 5.1,
      "tg": 1.6,
      "hdl": 1.0,
      "ldl": 2.1,
      "ua": 303,
      "alt": 49,
      "history": {
        "2023": {
          "sbp": 122,
          "dbp": 76,
          "fpg": 5.3,
          "bmi": 23.3,
          "waist": 83
        },
        "2024": {
          "sbp": 123,
          "dbp": 72,
          "fpg": 5.0,
          "bmi": 22.8,
          "waist": 79
        }
      }
    },
    {
      "id": "QH250183",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 29,
      "height_cm": 184,
      "weight_kg": 89.7,
      "waist_cm": 85,
      "sbp": 110,
      "dbp": 69,
      "fpg": 5.6,
      "tc": 3.8,
      "tg": 1.4,
      "hdl": 1.3,
      "ldl": 1.9,
      "ua": 343,
      "alt": 32,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 79,
          "fpg": 6.2,
          "bmi": 27.2,
          "waist": 94
        },
        "2024": {
          "sbp": 111,
          "dbp": 75,
          "fpg": 5.9,
          "bmi": 26.7,
          "waist": 90
        }
      }
    },
    {
      "id": "QH250184",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "男",
      "age": 35,
      "height_cm": 173,
      "weight_kg": 67.0,
      "waist_cm": 82,
      "sbp": 124,
      "dbp": 76,
      "fpg": 5.7,
      "tc": 4.0,
      "tg": 1.0,
      "hdl": 1.8,
      "ldl": 2.3,
      "ua": 302,
      "alt": 33,
      "history": {
        "2023": {
          "sbp": 134,
          "dbp": 75,
          "fpg": 5.9,
          "bmi": 22.9,
          "waist": 90
        },
        "2024": {
          "sbp": 129,
          "dbp": 76,
          "fpg": 5.7,
          "bmi": 22.9,
          "waist": 87
        }
      }
    },
    {
      "id": "QH250185",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 39,
      "height_cm": 160,
      "weight_kg": 55.3,
      "waist_cm": 69,
      "sbp": 106,
      "dbp": 76,
      "fpg": 5.7,
      "tc": 4.6,
      "tg": 2.3,
      "hdl": 1.2,
      "ldl": 2.3,
      "ua": 236,
      "alt": 15,
      "history": {
        "2023": {
          "sbp": 100,
          "dbp": 79,
          "fpg": 5.8,
          "bmi": 21.6,
          "waist": 70
        },
        "2024": {
          "sbp": 103,
          "dbp": 81,
          "fpg": 5.5,
          "bmi": 21.4,
          "waist": 67
        }
      }
    },
    {
      "id": "QH250186",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 41,
      "height_cm": 167,
      "weight_kg": 68.9,
      "waist_cm": 72,
      "sbp": 123,
      "dbp": 75,
      "fpg": 5.7,
      "tc": 4.5,
      "tg": 1.6,
      "hdl": 1.4,
      "ldl": 2.4,
      "ua": 305,
      "alt": 19,
      "history": {
        "2023": {
          "sbp": 133,
          "dbp": 78,
          "fpg": 5.5,
          "bmi": 25.0,
          "waist": 72
        },
        "2024": {
          "sbp": 129,
          "dbp": 79,
          "fpg": 5.8,
          "bmi": 24.3,
          "waist": 70
        }
      }
    },
    {
      "id": "QH250187",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 49,
      "height_cm": 153,
      "weight_kg": 54.3,
      "waist_cm": 69,
      "sbp": 115,
      "dbp": 73,
      "fpg": 4.7,
      "tc": 4.1,
      "tg": 0.9,
      "hdl": 1.3,
      "ldl": 2.7,
      "ua": 313,
      "alt": 31,
      "history": {
        "2023": {
          "sbp": 112,
          "dbp": 75,
          "fpg": 4.4,
          "bmi": 24.6,
          "waist": 67
        },
        "2024": {
          "sbp": 115,
          "dbp": 77,
          "fpg": 4.6,
          "bmi": 23.9,
          "waist": 66
        }
      }
    },
    {
      "id": "QH250188",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 54,
      "height_cm": 168,
      "weight_kg": 56.4,
      "waist_cm": 69,
      "sbp": 130,
      "dbp": 82,
      "fpg": 5.4,
      "tc": 4.0,
      "tg": 1.5,
      "hdl": 1.6,
      "ldl": 2.7,
      "ua": 300,
      "alt": 29,
      "history": {
        "2023": {
          "sbp": 133,
          "dbp": 90,
          "fpg": 6.5,
          "bmi": 21.0,
          "waist": 68
        },
        "2024": {
          "sbp": 134,
          "dbp": 85,
          "fpg": 6.0,
          "bmi": 20.6,
          "waist": 71
        }
      }
    },
    {
      "id": "QH250189",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 30,
      "height_cm": 168,
      "weight_kg": 60.7,
      "waist_cm": 71,
      "sbp": 109,
      "dbp": 67,
      "fpg": 5.7,
      "tc": 4.4,
      "tg": 1.4,
      "hdl": 1.3,
      "ldl": 2.1,
      "ua": 298,
      "alt": 26,
      "history": {
        "2023": {
          "sbp": 106,
          "dbp": 67,
          "fpg": 5.4,
          "bmi": 21.5,
          "waist": 73
        },
        "2024": {
          "sbp": 108,
          "dbp": 69,
          "fpg": 5.4,
          "bmi": 21.7,
          "waist": 70
        }
      }
    },
    {
      "id": "QH250190",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 36,
      "height_cm": 157,
      "weight_kg": 48.1,
      "waist_cm": 64,
      "sbp": 106,
      "dbp": 65,
      "fpg": 5.1,
      "tc": 4.8,
      "tg": 0.8,
      "hdl": 1.4,
      "ldl": 2.7,
      "ua": 293,
      "alt": 17,
      "history": {
        "2023": {
          "sbp": 107,
          "dbp": 68,
          "fpg": 5.7,
          "bmi": 20.6,
          "waist": 65
        },
        "2024": {
          "sbp": 104,
          "dbp": 67,
          "fpg": 5.5,
          "bmi": 20.1,
          "waist": 62
        }
      }
    },
    {
      "id": "QH250191",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 45,
      "height_cm": 161,
      "weight_kg": 63.8,
      "waist_cm": 78,
      "sbp": 138,
      "dbp": 70,
      "fpg": 4.6,
      "tc": 4.5,
      "tg": 0.7,
      "hdl": 1.9,
      "ldl": 1.9,
      "ua": 245,
      "alt": 31,
      "history": {
        "2023": {
          "sbp": 138,
          "dbp": 65,
          "fpg": 4.7,
          "bmi": 24.7,
          "waist": 89
        },
        "2024": {
          "sbp": 134,
          "dbp": 68,
          "fpg": 4.3,
          "bmi": 24.8,
          "waist": 83
        }
      }
    },
    {
      "id": "QH250192",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 53,
      "height_cm": 153,
      "weight_kg": 64.4,
      "waist_cm": 80,
      "sbp": 123,
      "dbp": 84,
      "fpg": 4.9,
      "tc": 4.5,
      "tg": 1.4,
      "hdl": 1.8,
      "ldl": 3.2,
      "ua": 270,
      "alt": 51,
      "history": {
        "2023": {
          "sbp": 125,
          "dbp": 89,
          "fpg": 4.6,
          "bmi": 27.8,
          "waist": 80
        },
        "2024": {
          "sbp": 125,
          "dbp": 84,
          "fpg": 5.0,
          "bmi": 28.0,
          "waist": 79
        }
      }
    },
    {
      "id": "QH250193",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 37,
      "height_cm": 157,
      "weight_kg": 60.1,
      "waist_cm": 71,
      "sbp": 112,
      "dbp": 80,
      "fpg": 5.6,
      "tc": 5.1,
      "tg": 1.4,
      "hdl": 1.4,
      "ldl": 1.8,
      "ua": 275,
      "alt": 18,
      "history": {
        "2023": {
          "sbp": 110,
          "dbp": 85,
          "fpg": 6.3,
          "bmi": 24.7,
          "waist": 80
        },
        "2024": {
          "sbp": 110,
          "dbp": 84,
          "fpg": 5.6,
          "bmi": 25.1,
          "waist": 75
        }
      }
    },
    {
      "id": "QH250194",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 44,
      "height_cm": 159,
      "weight_kg": 54.6,
      "waist_cm": 72,
      "sbp": 110,
      "dbp": 69,
      "fpg": 4.9,
      "tc": 4.4,
      "tg": 0.9,
      "hdl": 1.4,
      "ldl": 3.2,
      "ua": 238,
      "alt": 19,
      "history": {
        "2023": {
          "sbp": 109,
          "dbp": 74,
          "fpg": 5.0,
          "bmi": 21.4,
          "waist": 68
        },
        "2024": {
          "sbp": 110,
          "dbp": 75,
          "fpg": 4.6,
          "bmi": 21.6,
          "waist": 71
        }
      }
    },
    {
      "id": "QH250195",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 25,
      "height_cm": 169,
      "weight_kg": 65.7,
      "waist_cm": 75,
      "sbp": 101,
      "dbp": 71,
      "fpg": 5.1,
      "tc": 4.8,
      "tg": 1.8,
      "hdl": 1.6,
      "ldl": 4.3,
      "ua": 362,
      "alt": 17,
      "history": {
        "2023": {
          "sbp": 106,
          "dbp": 82,
          "fpg": 5.8,
          "bmi": 24.0,
          "waist": 82
        },
        "2024": {
          "sbp": 99,
          "dbp": 76,
          "fpg": 5.1,
          "bmi": 23.3,
          "waist": 81
        }
      }
    },
    {
      "id": "QH250196",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 31,
      "height_cm": 152,
      "weight_kg": 56.6,
      "waist_cm": 77,
      "sbp": 104,
      "dbp": 66,
      "fpg": 5.3,
      "tc": 4.2,
      "tg": 1.2,
      "hdl": 1.3,
      "ldl": 2.8,
      "ua": 241,
      "alt": 43,
      "history": {
        "2023": {
          "sbp": 104,
          "dbp": 70,
          "fpg": 5.1,
          "bmi": 24.8,
          "waist": 83
        },
        "2024": {
          "sbp": 108,
          "dbp": 70,
          "fpg": 5.4,
          "bmi": 24.3,
          "waist": 79
        }
      }
    },
    {
      "id": "QH250197",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 25,
      "height_cm": 167,
      "weight_kg": 69.2,
      "waist_cm": 72,
      "sbp": 108,
      "dbp": 67,
      "fpg": 5.7,
      "tc": 3.9,
      "tg": 1.1,
      "hdl": 1.9,
      "ldl": 3.1,
      "ua": 269,
      "alt": 28,
      "history": {
        "2023": {
          "sbp": 108,
          "dbp": 65,
          "fpg": 5.7,
          "bmi": 25.3,
          "waist": 83
        },
        "2024": {
          "sbp": 109,
          "dbp": 64,
          "fpg": 5.5,
          "bmi": 25.1,
          "waist": 77
        }
      }
    },
    {
      "id": "QH250198",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 45,
      "height_cm": 170,
      "weight_kg": 71.7,
      "waist_cm": 79,
      "sbp": 112,
      "dbp": 74,
      "fpg": 5.1,
      "tc": 4.4,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.9,
      "ua": 329,
      "alt": 48,
      "history": {
        "2023": {
          "sbp": 109,
          "dbp": 79,
          "fpg": 5.9,
          "bmi": 24.9,
          "waist": 73
        },
        "2024": {
          "sbp": 108,
          "dbp": 78,
          "fpg": 5.3,
          "bmi": 25.3,
          "waist": 76
        }
      }
    },
    {
      "id": "QH250199",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 52,
      "height_cm": 158,
      "weight_kg": 66.7,
      "waist_cm": 80,
      "sbp": 137,
      "dbp": 85,
      "fpg": 4.9,
      "tc": 4.4,
      "tg": 0.9,
      "hdl": 1.2,
      "ldl": 3.3,
      "ua": 236,
      "alt": 15,
      "history": {
        "2023": {
          "sbp": 137,
          "dbp": 92,
          "fpg": 5.2,
          "bmi": 27.4,
          "waist": 87
        },
        "2024": {
          "sbp": 141,
          "dbp": 89,
          "fpg": 4.7,
          "bmi": 26.8,
          "waist": 82
        }
      }
    },
    {
      "id": "QH250200",
      "dept_id": "FS",
      "dept": "财务共享",
      "gender": "女",
      "age": 46,
      "height_cm": 167,
      "weight_kg": 58.0,
      "waist_cm": 90,
      "sbp": 137,
      "dbp": 92,
      "fpg": 6.3,
      "tc": 4.6,
      "tg": 2.6,
      "hdl": 1.1,
      "ldl": 1.8,
      "ua": 306,
      "alt": 20,
      "history": {
        "2023": {
          "sbp": 139,
          "dbp": 97,
          "fpg": 7.2,
          "bmi": 21.0,
          "waist": 87
        },
        "2024": {
          "sbp": 137,
          "dbp": 97,
          "fpg": 6.6,
          "bmi": 21.2,
          "waist": 90
        }
      }
    },
    {
      "id": "QH250201",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 46,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 145,
      "dbp": 92,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 145,
          "dbp": 92,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 145,
          "dbp": 92,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250202",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 53,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 92,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 92
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 92
        }
      }
    },
    {
      "id": "QH250203",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 47,
      "height_cm": 170,
      "weight_kg": 63.6,
      "waist_cm": 78,
      "sbp": 142,
      "dbp": 90,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.1,
      "hdl": 1.4,
      "ldl": 2.5,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 142,
          "dbp": 90,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        },
        "2024": {
          "sbp": 142,
          "dbp": 90,
          "fpg": 5.0,
          "bmi": 22.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250204",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 33,
      "height_cm": 170,
      "weight_kg": 75.1,
      "waist_cm": 78,
      "sbp": 118,
      "dbp": 76,
      "fpg": 5.0,
      "tc": 5.6,
      "tg": 1.4,
      "hdl": 1.4,
      "ldl": 3.6,
      "ua": 320,
      "alt": 22,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 26.0,
          "waist": 78
        },
        "2024": {
          "sbp": 118,
          "dbp": 76,
          "fpg": 5.0,
          "bmi": 26.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250205",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 34,
      "height_cm": 183,
      "weight_kg": 76.7,
      "waist_cm": 79,
      "sbp": 125,
      "dbp": 73,
      "fpg": 5.8,
      "tc": 4.9,
      "tg": 1.3,
      "hdl": 1.8,
      "ldl": 2.6,
      "ua": 386,
      "alt": 33,
      "history": {
        "2023": {
          "sbp": 131,
          "dbp": 74,
          "fpg": 6.4,
          "bmi": 23.6,
          "waist": 76
        },
        "2024": {
          "sbp": 124,
          "dbp": 73,
          "fpg": 6.2,
          "bmi": 23.5,
          "waist": 76
        }
      }
    },
    {
      "id": "QH250206",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 27,
      "height_cm": 182,
      "weight_kg": 75.5,
      "waist_cm": 78,
      "sbp": 111,
      "dbp": 64,
      "fpg": 4.7,
      "tc": 4.0,
      "tg": 1.4,
      "hdl": 1.1,
      "ldl": 3.1,
      "ua": 333,
      "alt": 25,
      "history": {
        "2023": {
          "sbp": 105,
          "dbp": 69,
          "fpg": 5.4,
          "bmi": 23.2,
          "waist": 72
        },
        "2024": {
          "sbp": 109,
          "dbp": 68,
          "fpg": 5.1,
          "bmi": 23.4,
          "waist": 75
        }
      }
    },
    {
      "id": "QH250207",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 58,
      "height_cm": 170,
      "weight_kg": 85.0,
      "waist_cm": 98,
      "sbp": 165,
      "dbp": 102,
      "fpg": 7.8,
      "tc": 6.0,
      "tg": 2.4,
      "hdl": 0.8,
      "ldl": 4.2,
      "ua": 460,
      "alt": 55,
      "history": {
        "2023": {
          "sbp": 148,
          "dbp": 94,
          "fpg": 6.8,
          "bmi": 27.0,
          "waist": 94
        },
        "2024": {
          "sbp": 156,
          "dbp": 98,
          "fpg": 7.2,
          "bmi": 28.2,
          "waist": 96
        }
      }
    },
    {
      "id": "QH250208",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 45,
      "height_cm": 172,
      "weight_kg": 80.5,
      "waist_cm": 87,
      "sbp": 114,
      "dbp": 84,
      "fpg": 5.8,
      "tc": 5.0,
      "tg": 1.9,
      "hdl": 1.3,
      "ldl": 2.3,
      "ua": 312,
      "alt": 24,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 88,
          "fpg": 5.0,
          "bmi": 27.1,
          "waist": 92
        },
        "2024": {
          "sbp": 114,
          "dbp": 89,
          "fpg": 5.4,
          "bmi": 27.4,
          "waist": 93
        }
      }
    },
    {
      "id": "QH250209",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 35,
      "height_cm": 176,
      "weight_kg": 71.9,
      "waist_cm": 94,
      "sbp": 130,
      "dbp": 89,
      "fpg": 6.5,
      "tc": 4.8,
      "tg": 1.8,
      "hdl": 0.8,
      "ldl": 2.2,
      "ua": 358,
      "alt": 30,
      "history": {
        "2023": {
          "sbp": 130,
          "dbp": 86,
          "fpg": 7.1,
          "bmi": 23.7,
          "waist": 99
        },
        "2024": {
          "sbp": 132,
          "dbp": 89,
          "fpg": 6.8,
          "bmi": 23.4,
          "waist": 98
        }
      }
    },
    {
      "id": "QH250210",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 58,
      "height_cm": 178,
      "weight_kg": 72.6,
      "waist_cm": 90,
      "sbp": 134,
      "dbp": 89,
      "fpg": 6.5,
      "tc": 4.0,
      "tg": 2.5,
      "hdl": 0.9,
      "ldl": 1.9,
      "ua": 430,
      "alt": 41,
      "history": {
        "2023": {
          "sbp": 135,
          "dbp": 92,
          "fpg": 7.0,
          "bmi": 23.3,
          "waist": 94
        },
        "2024": {
          "sbp": 137,
          "dbp": 86,
          "fpg": 6.5,
          "bmi": 23.1,
          "waist": 89
        }
      }
    },
    {
      "id": "QH250211",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 41,
      "height_cm": 180,
      "weight_kg": 79.4,
      "waist_cm": 85,
      "sbp": 116,
      "dbp": 73,
      "fpg": 5.4,
      "tc": 4.2,
      "tg": 1.1,
      "hdl": 1.6,
      "ldl": 2.7,
      "ua": 306,
      "alt": 18,
      "history": {
        "2023": {
          "sbp": 121,
          "dbp": 71,
          "fpg": 6.2,
          "bmi": 23.9,
          "waist": 84
        },
        "2024": {
          "sbp": 122,
          "dbp": 72,
          "fpg": 5.7,
          "bmi": 24.3,
          "waist": 83
        }
      }
    },
    {
      "id": "QH250212",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 42,
      "height_cm": 179,
      "weight_kg": 64.4,
      "waist_cm": 73,
      "sbp": 111,
      "dbp": 82,
      "fpg": 5.0,
      "tc": 4.1,
      "tg": 1.3,
      "hdl": 1.8,
      "ldl": 1.8,
      "ua": 372,
      "alt": 20,
      "history": {
        "2023": {
          "sbp": 116,
          "dbp": 94,
          "fpg": 5.3,
          "bmi": 21.5,
          "waist": 80
        },
        "2024": {
          "sbp": 112,
          "dbp": 88,
          "fpg": 5.0,
          "bmi": 20.8,
          "waist": 75
        }
      }
    },
    {
      "id": "QH250213",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 46,
      "height_cm": 177,
      "weight_kg": 90.5,
      "waist_cm": 96,
      "sbp": 134,
      "dbp": 92,
      "fpg": 5.6,
      "tc": 4.6,
      "tg": 0.9,
      "hdl": 1.5,
      "ldl": 3.1,
      "ua": 341,
      "alt": 26,
      "history": {
        "2023": {
          "sbp": 137,
          "dbp": 94,
          "fpg": 5.8,
          "bmi": 28.7,
          "waist": 94
        },
        "2024": {
          "sbp": 132,
          "dbp": 94,
          "fpg": 5.3,
          "bmi": 29.0,
          "waist": 93
        }
      }
    },
    {
      "id": "QH250214",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 44,
      "height_cm": 183,
      "weight_kg": 76.7,
      "waist_cm": 80,
      "sbp": 123,
      "dbp": 75,
      "fpg": 5.8,
      "tc": 4.0,
      "tg": 1.6,
      "hdl": 1.2,
      "ldl": 2.4,
      "ua": 342,
      "alt": 15,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 73,
          "fpg": 6.3,
          "bmi": 23.4,
          "waist": 83
        },
        "2024": {
          "sbp": 122,
          "dbp": 73,
          "fpg": 5.6,
          "bmi": 23.0,
          "waist": 78
        }
      }
    },
    {
      "id": "QH250215",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 39,
      "height_cm": 166,
      "weight_kg": 63.1,
      "waist_cm": 82,
      "sbp": 111,
      "dbp": 70,
      "fpg": 5.7,
      "tc": 3.9,
      "tg": 1.7,
      "hdl": 1.8,
      "ldl": 3.0,
      "ua": 353,
      "alt": 24,
      "history": {
        "2023": {
          "sbp": 120,
          "dbp": 80,
          "fpg": 5.8,
          "bmi": 22.7,
          "waist": 86
        },
        "2024": {
          "sbp": 114,
          "dbp": 75,
          "fpg": 5.5,
          "bmi": 22.9,
          "waist": 81
        }
      }
    },
    {
      "id": "QH250216",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 53,
      "height_cm": 180,
      "weight_kg": 73.2,
      "waist_cm": 80,
      "sbp": 133,
      "dbp": 79,
      "fpg": 4.7,
      "tc": 4.2,
      "tg": 1.5,
      "hdl": 1.4,
      "ldl": 3.1,
      "ua": 356,
      "alt": 19,
      "history": {
        "2023": {
          "sbp": 138,
          "dbp": 85,
          "fpg": 4.5,
          "bmi": 22.1,
          "waist": 87
        },
        "2024": {
          "sbp": 131,
          "dbp": 82,
          "fpg": 4.9,
          "bmi": 22.2,
          "waist": 86
        }
      }
    },
    {
      "id": "QH250217",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 25,
      "height_cm": 183,
      "weight_kg": 71.3,
      "waist_cm": 80,
      "sbp": 109,
      "dbp": 64,
      "fpg": 5.5,
      "tc": 4.5,
      "tg": 1.6,
      "hdl": 0.9,
      "ldl": 2.1,
      "ua": 391,
      "alt": 33,
      "history": {
        "2023": {
          "sbp": 118,
          "dbp": 62,
          "fpg": 6.1,
          "bmi": 22.1,
          "waist": 89
        },
        "2024": {
          "sbp": 111,
          "dbp": 65,
          "fpg": 5.9,
          "bmi": 21.7,
          "waist": 86
        }
      }
    },
    {
      "id": "QH250218",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 55,
      "height_cm": 179,
      "weight_kg": 78.5,
      "waist_cm": 84,
      "sbp": 135,
      "dbp": 81,
      "fpg": 5.3,
      "tc": 4.1,
      "tg": 1.4,
      "hdl": 1.6,
      "ldl": 2.8,
      "ua": 334,
      "alt": 32,
      "history": {
        "2023": {
          "sbp": 138,
          "dbp": 83,
          "fpg": 6.4,
          "bmi": 24.6,
          "waist": 93
        },
        "2024": {
          "sbp": 141,
          "dbp": 79,
          "fpg": 5.8,
          "bmi": 24.7,
          "waist": 90
        }
      }
    },
    {
      "id": "QH250219",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 40,
      "height_cm": 166,
      "weight_kg": 56.2,
      "waist_cm": 78,
      "sbp": 123,
      "dbp": 74,
      "fpg": 5.1,
      "tc": 4.1,
      "tg": 0.8,
      "hdl": 1.3,
      "ldl": 2.1,
      "ua": 341,
      "alt": 52,
      "history": {
        "2023": {
          "sbp": 126,
          "dbp": 78,
          "fpg": 5.0,
          "bmi": 20.5,
          "waist": 81
        },
        "2024": {
          "sbp": 125,
          "dbp": 73,
          "fpg": 5.4,
          "bmi": 20.3,
          "waist": 75
        }
      }
    },
    {
      "id": "QH250220",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 50,
      "height_cm": 170,
      "weight_kg": 76.0,
      "waist_cm": 84,
      "sbp": 127,
      "dbp": 71,
      "fpg": 4.6,
      "tc": 4.3,
      "tg": 1.5,
      "hdl": 0.9,
      "ldl": 3.3,
      "ua": 316,
      "alt": 42,
      "history": {
        "2023": {
          "sbp": 136,
          "dbp": 76,
          "fpg": 4.7,
          "bmi": 27.5,
          "waist": 83
        },
        "2024": {
          "sbp": 133,
          "dbp": 70,
          "fpg": 5.1,
          "bmi": 26.8,
          "waist": 82
        }
      }
    },
    {
      "id": "QH250221",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 51,
      "height_cm": 174,
      "weight_kg": 66.0,
      "waist_cm": 75,
      "sbp": 120,
      "dbp": 70,
      "fpg": 4.8,
      "tc": 4.2,
      "tg": 1.5,
      "hdl": 1.5,
      "ldl": 2.2,
      "ua": 366,
      "alt": 20,
      "history": {
        "2023": {
          "sbp": 131,
          "dbp": 72,
          "fpg": 5.3,
          "bmi": 21.8,
          "waist": 74
        },
        "2024": {
          "sbp": 124,
          "dbp": 70,
          "fpg": 4.8,
          "bmi": 21.4,
          "waist": 74
        }
      }
    },
    {
      "id": "QH250222",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 26,
      "height_cm": 175,
      "weight_kg": 59.7,
      "waist_cm": 69,
      "sbp": 127,
      "dbp": 72,
      "fpg": 4.7,
      "tc": 4.8,
      "tg": 1.8,
      "hdl": 1.7,
      "ldl": 2.1,
      "ua": 314,
      "alt": 20,
      "history": {
        "2023": {
          "sbp": 131,
          "dbp": 73,
          "fpg": 4.8,
          "bmi": 20.9,
          "waist": 73
        },
        "2024": {
          "sbp": 131,
          "dbp": 69,
          "fpg": 4.9,
          "bmi": 20.2,
          "waist": 72
        }
      }
    },
    {
      "id": "QH250223",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 31,
      "height_cm": 182,
      "weight_kg": 71.5,
      "waist_cm": 74,
      "sbp": 101,
      "dbp": 82,
      "fpg": 5.5,
      "tc": 4.4,
      "tg": 1.0,
      "hdl": 1.6,
      "ldl": 2.4,
      "ua": 371,
      "alt": 36,
      "history": {
        "2023": {
          "sbp": 106,
          "dbp": 78,
          "fpg": 6.0,
          "bmi": 22.5,
          "waist": 77
        },
        "2024": {
          "sbp": 101,
          "dbp": 79,
          "fpg": 5.9,
          "bmi": 21.8,
          "waist": 74
        }
      }
    },
    {
      "id": "QH250224",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "男",
      "age": 56,
      "height_cm": 180,
      "weight_kg": 80.4,
      "waist_cm": 87,
      "sbp": 130,
      "dbp": 86,
      "fpg": 4.8,
      "tc": 4.3,
      "tg": 1.5,
      "hdl": 1.0,
      "ldl": 3.1,
      "ua": 367,
      "alt": 46,
      "history": {
        "2023": {
          "sbp": 133,
          "dbp": 90,
          "fpg": 4.3,
          "bmi": 25.2,
          "waist": 89
        },
        "2024": {
          "sbp": 137,
          "dbp": 89,
          "fpg": 4.4,
          "bmi": 24.6,
          "waist": 89
        }
      }
    },
    {
      "id": "QH250225",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 37,
      "height_cm": 163,
      "weight_kg": 62.7,
      "waist_cm": 69,
      "sbp": 109,
      "dbp": 76,
      "fpg": 5.7,
      "tc": 4.6,
      "tg": 1.3,
      "hdl": 1.1,
      "ldl": 3.3,
      "ua": 304,
      "alt": 21,
      "history": {
        "2023": {
          "sbp": 115,
          "dbp": 76,
          "fpg": 5.8,
          "bmi": 23.8,
          "waist": 66
        },
        "2024": {
          "sbp": 116,
          "dbp": 77,
          "fpg": 5.8,
          "bmi": 23.6,
          "waist": 66
        }
      }
    },
    {
      "id": "QH250226",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 37,
      "height_cm": 161,
      "weight_kg": 60.7,
      "waist_cm": 76,
      "sbp": 107,
      "dbp": 86,
      "fpg": 6.4,
      "tc": 4.3,
      "tg": 1.7,
      "hdl": 1.9,
      "ldl": 3.0,
      "ua": 300,
      "alt": 12,
      "history": {
        "2023": {
          "sbp": 102,
          "dbp": 88,
          "fpg": 7.2,
          "bmi": 23.0,
          "waist": 73
        },
        "2024": {
          "sbp": 106,
          "dbp": 83,
          "fpg": 6.6,
          "bmi": 23.3,
          "waist": 74
        }
      }
    },
    {
      "id": "QH250227",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 45,
      "height_cm": 154,
      "weight_kg": 51.7,
      "waist_cm": 66,
      "sbp": 121,
      "dbp": 80,
      "fpg": 5.2,
      "tc": 4.1,
      "tg": 0.9,
      "hdl": 1.6,
      "ldl": 2.3,
      "ua": 275,
      "alt": 26,
      "history": {
        "2023": {
          "sbp": 120,
          "dbp": 83,
          "fpg": 4.5,
          "bmi": 22.6,
          "waist": 74
        },
        "2024": {
          "sbp": 118,
          "dbp": 82,
          "fpg": 4.8,
          "bmi": 21.9,
          "waist": 72
        }
      }
    },
    {
      "id": "QH250228",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 32,
      "height_cm": 170,
      "weight_kg": 73.4,
      "waist_cm": 76,
      "sbp": 106,
      "dbp": 78,
      "fpg": 4.9,
      "tc": 4.0,
      "tg": 1.1,
      "hdl": 1.7,
      "ldl": 1.8,
      "ua": 243,
      "alt": 24,
      "history": {
        "2023": {
          "sbp": 104,
          "dbp": 78,
          "fpg": 5.1,
          "bmi": 26.0,
          "waist": 77
        },
        "2024": {
          "sbp": 106,
          "dbp": 81,
          "fpg": 4.9,
          "bmi": 25.9,
          "waist": 77
        }
      }
    },
    {
      "id": "QH250229",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 29,
      "height_cm": 164,
      "weight_kg": 60.2,
      "waist_cm": 72,
      "sbp": 118,
      "dbp": 70,
      "fpg": 5.0,
      "tc": 4.6,
      "tg": 1.0,
      "hdl": 1.6,
      "ldl": 3.2,
      "ua": 306,
      "alt": 27,
      "history": {
        "2023": {
          "sbp": 129,
          "dbp": 77,
          "fpg": 5.6,
          "bmi": 22.2,
          "waist": 78
        },
        "2024": {
          "sbp": 123,
          "dbp": 74,
          "fpg": 5.1,
          "bmi": 22.0,
          "waist": 77
        }
      }
    },
    {
      "id": "QH250230",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 24,
      "height_cm": 160,
      "weight_kg": 51.5,
      "waist_cm": 67,
      "sbp": 110,
      "dbp": 66,
      "fpg": 5.4,
      "tc": 4.1,
      "tg": 1.2,
      "hdl": 1.3,
      "ldl": 2.8,
      "ua": 287,
      "alt": 32,
      "history": {
        "2023": {
          "sbp": 105,
          "dbp": 65,
          "fpg": 6.0,
          "bmi": 20.5,
          "waist": 72
        },
        "2024": {
          "sbp": 107,
          "dbp": 67,
          "fpg": 5.8,
          "bmi": 20.2,
          "waist": 71
        }
      }
    },
    {
      "id": "QH250231",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 48,
      "height_cm": 155,
      "weight_kg": 50.7,
      "waist_cm": 69,
      "sbp": 123,
      "dbp": 81,
      "fpg": 5.6,
      "tc": 3.8,
      "tg": 1.3,
      "hdl": 1.6,
      "ldl": 2.0,
      "ua": 285,
      "alt": 46,
      "history": {
        "2023": {
          "sbp": 127,
          "dbp": 84,
          "fpg": 6.2,
          "bmi": 21.8,
          "waist": 65
        },
        "2024": {
          "sbp": 130,
          "dbp": 86,
          "fpg": 5.7,
          "bmi": 21.4,
          "waist": 67
        }
      }
    },
    {
      "id": "QH250232",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 25,
      "height_cm": 157,
      "weight_kg": 58.9,
      "waist_cm": 92,
      "sbp": 130,
      "dbp": 89,
      "fpg": 6.3,
      "tc": 4.1,
      "tg": 2.6,
      "hdl": 1.0,
      "ldl": 2.4,
      "ua": 304,
      "alt": 31,
      "history": {
        "2023": {
          "sbp": 136,
          "dbp": 91,
          "fpg": 6.0,
          "bmi": 23.6,
          "waist": 94
        },
        "2024": {
          "sbp": 136,
          "dbp": 89,
          "fpg": 6.1,
          "bmi": 23.7,
          "waist": 96
        }
      }
    },
    {
      "id": "QH250233",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 43,
      "height_cm": 160,
      "weight_kg": 73.0,
      "waist_cm": 79,
      "sbp": 136,
      "dbp": 83,
      "fpg": 5.5,
      "tc": 4.4,
      "tg": 1.5,
      "hdl": 1.6,
      "ldl": 2.8,
      "ua": 243,
      "alt": 15,
      "history": {
        "2023": {
          "sbp": 132,
          "dbp": 94,
          "fpg": 6.0,
          "bmi": 29.6,
          "waist": 77
        },
        "2024": {
          "sbp": 134,
          "dbp": 88,
          "fpg": 5.6,
          "bmi": 28.9,
          "waist": 80
        }
      }
    },
    {
      "id": "QH250234",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 35,
      "height_cm": 164,
      "weight_kg": 58.4,
      "waist_cm": 70,
      "sbp": 116,
      "dbp": 73,
      "fpg": 5.9,
      "tc": 4.6,
      "tg": 1.0,
      "hdl": 1.3,
      "ldl": 2.3,
      "ua": 281,
      "alt": 32,
      "history": {
        "2023": {
          "sbp": 121,
          "dbp": 79,
          "fpg": 6.1,
          "bmi": 22.0,
          "waist": 75
        },
        "2024": {
          "sbp": 119,
          "dbp": 76,
          "fpg": 6.5,
          "bmi": 22.1,
          "waist": 75
        }
      }
    },
    {
      "id": "QH250235",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 52,
      "height_cm": 166,
      "weight_kg": 73.3,
      "waist_cm": 75,
      "sbp": 120,
      "dbp": 87,
      "fpg": 5.3,
      "tc": 4.5,
      "tg": 2.0,
      "hdl": 1.3,
      "ldl": 2.8,
      "ua": 287,
      "alt": 21,
      "history": {
        "2023": {
          "sbp": 132,
          "dbp": 89,
          "fpg": 5.2,
          "bmi": 27.6,
          "waist": 73
        },
        "2024": {
          "sbp": 126,
          "dbp": 92,
          "fpg": 4.9,
          "bmi": 27.3,
          "waist": 72
        }
      }
    },
    {
      "id": "QH250236",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 54,
      "height_cm": 156,
      "weight_kg": 60.4,
      "waist_cm": 76,
      "sbp": 134,
      "dbp": 72,
      "fpg": 5.4,
      "tc": 4.0,
      "tg": 1.0,
      "hdl": 1.4,
      "ldl": 2.2,
      "ua": 382,
      "alt": 13,
      "history": {
        "2023": {
          "sbp": 137,
          "dbp": 76,
          "fpg": 5.4,
          "bmi": 25.0,
          "waist": 75
        },
        "2024": {
          "sbp": 136,
          "dbp": 72,
          "fpg": 5.3,
          "bmi": 25.4,
          "waist": 74
        }
      }
    },
    {
      "id": "QH250237",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 36,
      "height_cm": 160,
      "weight_kg": 61.2,
      "waist_cm": 73,
      "sbp": 108,
      "dbp": 71,
      "fpg": 5.1,
      "tc": 4.2,
      "tg": 1.4,
      "hdl": 1.5,
      "ldl": 2.8,
      "ua": 317,
      "alt": 17,
      "history": {
        "2023": {
          "sbp": 119,
          "dbp": 76,
          "fpg": 5.3,
          "bmi": 23.5,
          "waist": 76
        },
        "2024": {
          "sbp": 113,
          "dbp": 73,
          "fpg": 5.4,
          "bmi": 23.8,
          "waist": 77
        }
      }
    },
    {
      "id": "QH250238",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 47,
      "height_cm": 162,
      "weight_kg": 61.7,
      "waist_cm": 69,
      "sbp": 117,
      "dbp": 73,
      "fpg": 5.4,
      "tc": 4.4,
      "tg": 0.9,
      "hdl": 1.8,
      "ldl": 2.4,
      "ua": 291,
      "alt": 30,
      "history": {
        "2023": {
          "sbp": 114,
          "dbp": 79,
          "fpg": 5.6,
          "bmi": 23.6,
          "waist": 66
        },
        "2024": {
          "sbp": 113,
          "dbp": 78,
          "fpg": 5.5,
          "bmi": 23.5,
          "waist": 66
        }
      }
    },
    {
      "id": "QH250239",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 49,
      "height_cm": 162,
      "weight_kg": 57.5,
      "waist_cm": 68,
      "sbp": 141,
      "dbp": 81,
      "fpg": 5.7,
      "tc": 4.3,
      "tg": 0.8,
      "hdl": 1.2,
      "ldl": 1.9,
      "ua": 256,
      "alt": 52,
      "history": {
        "2023": {
          "sbp": 144,
          "dbp": 87,
          "fpg": 6.0,
          "bmi": 21.1,
          "waist": 73
        },
        "2024": {
          "sbp": 144,
          "dbp": 84,
          "fpg": 6.3,
          "bmi": 21.5,
          "waist": 71
        }
      }
    },
    {
      "id": "QH250240",
      "dept_id": "CS",
      "dept": "客户成功",
      "gender": "女",
      "age": 33,
      "height_cm": 158,
      "weight_kg": 58.2,
      "waist_cm": 70,
      "sbp": 115,
      "dbp": 70,
      "fpg": 4.8,
      "tc": 4.6,
      "tg": 1.4,
      "hdl": 1.8,
      "ldl": 3.0,
      "ua": 243,
      "alt": 31,
      "history": {
        "2023": {
          "sbp": 110,
          "dbp": 70,
          "fpg": 4.9,
          "bmi": 23.3,
          "waist": 69
        },
        "2024": {
          "sbp": 113,
          "dbp": 67,
          "fpg": 4.8,
          "bmi": 23.7,
          "waist": 69
        }
      }
    }
  ]
};
