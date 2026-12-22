# 验收表 · 青禾科技 2025 年度员工体检风险分层看板

> 适用：ClawHunt #10852「B1 Visual Coding 数据看板 · 健康指标 · 专家」题包。逐行判定「是 / 否」，全部为「是」才通过；任一项为「否」时记录实际结果与复现步骤。
> 判定基准：`input/health.json` + `input/README.md` 的规则。分级、异常项、MetS、分层、风险分、优先序、人数与率必须精确一致；均分、比率、百分比按 1 位小数四舍五入，允许显示层 0.1 的末位误差（参考成品与独立复算逐项一致）。
> 复核方式：包根执行 `python -m pytest -q`（44 项自动检查：结构 / 数据契约 / 独立复算 / 离线 E2E / CSV / 备注 / 键盘 / 响应式）；再人工核对 V1、V3 的观感与 `SOURCES.md`。证据见 `evidence/tests.txt`、`evidence/oracle.txt`、`evidence/wide.png`、`evidence/mobile.png`、`evidence/identify.txt`、`evidence/cross-check.txt`。

## 一、视觉与可用性

> 视觉项参考截图：`evidence/wide.png`（1440×960，默认全员）与 `evidence/mobile.png`（390×844，默认全员），由 `tests/capture_evidence.py` 在离线上下文重建；截图为默认视图、未加标注，请按本表逐项核对，需要时由验收方在截图上标注 V1–V3 对应位置。其余状态（筛选、空态、边界样例、备注、键盘、CSV）以 `tests/test_health.py` 的自动断言为准。

| 项 | 判定为「是」的条件 | 主要验证 |
|---|---|---|
| V1 | 1440×960 与 390×844 下均无整页横向溢出（另测 1280×900、1024×768、768×900、320×700）；判据：`document.documentElement.scrollWidth ≤ window.innerWidth`；六项指标卡（240、37 人、82 人、17.8、20 人、63 人）的标签、数字、说明互不遮挡（三者矩形不相交）；主指标数字 computed font-size ≥ 24px（本包桌面 30px、手机 26px、320 宽 24px）；宽表在卡片内局部横滚、名单在卡片内独立滚动；手机点选员工后详情进入视口，并可一键「返回名单」回到原行 | `test_viewport_overflow_and_typography`、`test_mobile_row_detail_and_back` |
| V2 | 风险构成环形图含 3 段（高危 37 / 中危 82 / 低危 121，中心 240，图例含人数与占比）；异常项检出 7 根条（BMI 89 / 血压 26 / 血糖 31 / 血脂 78 / 腰围 31 / 尿酸 16 / ALT 19，各标人数与率）；年度趋势 3 条折线（9 个数据点、图例、0–yMax 百分比纵轴与网格、年份轴、数值表）；部门对比 6 行 + 高危率条；详情含风险分 10 项拆解、7 项异常、MetS 5 项、三年趋势 3 行 | `test_default_state_and_kpis`、`test_tier_donut_and_abnormal_bars`、`test_trend_chart_and_scope_layers`、`test_dept_table_oracle_and_highlight`、`test_detail_abnormal_mets_score_breakdown` |
| V3 | 语义配色一致：青绿主色 `#0e6f63`；高危珊瑚 `#c94f3d`、中危琥珀 `#c58a1e`、低危苔绿 `#2f8f6b`；备注蓝、连续上升琥珀；分层、异常、备注、上升、MetS 都有文字，不只靠颜色；选中行有底色与左线且可辨；键盘焦点可见（computed `outline-style` 非 `none`）；系统字体渲染正常、对比清楚；无外链字体 / 图片 | `test_keyboard_roving_and_note_flow`、`test_title_and_a11y_roles`、`test_rules_and_data_disclosure` |

## 二、功能与交互

| 项 | 判定为「是」的条件 | 主要验证 |
|---|---|---|
| F1 | 断网 `file://` 打开零报错、零外部请求（仅 5 个本地文件）；默认 240 人并选中 `QH250207`；筛选组合（部门 / 性别 / 年龄段 / 风险分层 / 关注 / 搜索）后的名单、KPI、上下文与独立复算一致：研发中心 40、女 114、30–39 岁 73、高危 37、MetS 20、连续上升 63、高血压 26、血糖异常 31、`QH25021` 10 人、`QH2502` 41 人；搜索 `不存在` 显示空态、导出禁用、一键恢复 240 人 | `test_default_state_and_kpis`、`test_filter_combos_and_kpis`、`test_focus_filters`、`test_search_empty_state_and_recovery` |
| F2 | 口径分层正确：部门对比只随性别 + 年龄段（筛研发中心或搜索后仍 6 行；当前部门高亮并标「当前」；女+40–49 仍 6 行；0 人部门显示 `—`）；年度趋势只随性别（筛部门 / 年龄段 / 风险分层 / 关注 / 搜索后 9 个点不变；切男 126 人、女 114 人重算）；风险构成与异常项跟随全部筛选；判定 / 风险分 / 优先序 / 连续上升不随筛选重算 | `test_trend_chart_and_scope_layers`、`test_dept_table_oracle_and_highlight`、`test_filter_combos_and_kpis`、`test_tier_donut_and_abnormal_bars` |
| F3 | 名单默认按优先序升序（`QH250207` 第 1、`QH250210` 第 2、`QH250122` 第 236、`QH250127` 第 240）；点选与键盘方向键 / Home / End 可切换；详情含编号、部门、性别、年龄、风险分层、风险分、优先序、异常项数、10 项风险分拆解、7 项异常判定、MetS 5 项、三年趋势；49 个边界样例逐一在页面上核对分层 / 风险分 / 异常项 / 等级 / MetS / 趋势全部正确；原选中仍在结果中则保持，否则选中新结果第一名 | `test_default_order_and_selection`、`test_detail_abnormal_mets_score_breakdown`、`test_boundary_fixtures_ui`、`test_keyboard_roving_and_note_flow` |
| F4 | 备注保存→切人→刷新仍在；清空后刷新不再出现；不同员工互不串；未保存草稿不串人、不落盘；禁用本地存储时提示「存储受限 · 仅本页有效」且当页可用；本地数据损坏不崩、可覆盖保存；备注不改变指标、分层、风险分、优先序与筛选；行标「备」、详情标签「已有备注」；保存空文本等价清空 | `test_notes_save_switch_persist_clear`、`test_notes_draft_does_not_leak`、`test_notes_do_not_change_metrics`、`test_storage_disabled_fallback`、`test_corrupt_storage_recovers` |
| F5 | CSV 26 列、UTF-8 BOM、CRLF（241 个）、全字段加引号；默认 241 行（含表头）与独立复算逐格一致；筛选后只含当前名单（高危 37、MetS 20、连续上升 63、财务共享女、`QH25021` 10 人）；备注中的逗号、引号、换行往返一致；文本列以 `=`、`+`、`-`、`@` 开头时前置单引号；数值列（0 分、100 分、优先序、1 位小数）保持数值；空结果时导出按钮禁用 | `test_csv_default_matches_oracle`、`test_csv_filtered_matches_oracle`、`test_csv_injection_guard_and_roundtrip` |
| F6 | 键盘可完成：Tab 到搜索 / 部门 / 性别 / 年龄段；方向键改下拉并联动；名单 roving tabindex（仅选中行可 Tab 进入）、方向键 / Home / End 切换并选中；Tab 到备注、Enter 保存、Tab 到清空、Enter 清空；Shift+Tab 回导出按钮并 Enter 下载；`reset` 清空筛选；焦点可见；手机「返回名单」后焦点回到选中行 | `test_keyboard_roving_and_note_flow`、`test_keyboard_filters_and_export`、`test_mobile_row_detail_and_back`、`test_viewport_overflow_and_typography` |
| F7 | 页面有「口径与数据说明」区，含分级阈值、7 项异常、MetS 5 项、三层分层、风险分权重与封顶、优先序并列、趋势严格递增、口径分层、CSV 格式、备注降级、合成数据与隐私；空态、恢复、默认选中、a11y 角色与 label 齐全；无外部请求、无外链、无第三方库 | `test_rules_and_data_disclosure`、`test_search_empty_state_and_recovery`、`test_title_and_a11y_roles`、`test_offline_no_external_requests` |

## 三、定量结果（独立复算核对）

| 项 | 判定为「是」的条件 | 主要验证 |
|---|---|---|
| Q1 | 全量：240 人（男 126 · 女 114）；高危 37（15.4%）、中危 82（34.2%）、低危 121（50.4%）；平均风险分 17.8（最高 100、最低 0）；代谢综合征 20（8.3%）；连续三年上升 63（26.3%）；异常项合计 290、人均 1.2；年龄组 <30 39 / 30–39 73 / 40–49 88 / ≥50 40 | `test_default_state_and_kpis`、`test_overall_kpis_oracle` |
| Q2 | 分级边界：BMI `QH250121` 18.4 偏瘦 / `QH250122` 18.5 正常 / `QH250001` 23.9 正常 / `QH250002` 24.0 超重 / `QH250003` 27.9 超重 / `QH250004` 28.0 肥胖；血压 `QH250005` 139/89 正常高值 / `QH250006` 140/90 与 `QH250007` 159/99 高血压 1 级 / `QH250008` 160/100 高血压 2 级；血糖 6.0 正常 / 6.1 与 6.9 受损 / 7.0 糖尿病；血脂 TC 5.2、TG 1.7 为异常，TC 5.1 + TG 1.6 + LDL 3.3 + HDL 1.0（男）正常，女 HDL 1.3 正常 / 1.2 异常；腰围男 89/90、女 84/85；尿酸男 419/420、女 359/360；ALT 39/40；49 个边界样例逐项命中 `meta.boundary_fixtures.checks` | `test_bmi_bp_fpg_grades_and_boundaries`、`test_lipid_waist_ua_alt_boundaries`、`test_boundary_fixtures_ui` |
| Q3 | MetS：`QH250161` 2/5 不成立（腰围 + TG；中危，20 分）；`QH250162` 4/5 成立（腰围 + TG + HDL + 血压 132/84；高危，30 分）；`QH250163` 3/5 成立（女：腰围 86 + TG 1.8 + HDL 1.2；高危，33 分）；`QH250126` 1/5、`QH250204` 0/5 不成立；`QH250207` 5/5 成立。分层：`QH250008` 血压 2 级 → 高危；`QH250044` 血糖 7.0 → 高危；`QH250164` 异常 3 项（无其他触发）→ 高危；`QH250006` 血压 1 级、`QH250042` 血糖受损、`QH250045` 血脂异常、`QH250126` 异常 2 项 → 中危；`QH250202` 仅腰围超标 → 低危；`QH250167` 仅趋势上升 → 低危；`QH250122` 0 分 → 低危 | `test_mets_components_and_boundary`、`test_risk_tiers_and_overrides`、`test_detail_abnormal_mets_score_breakdown` |
| Q4 | 风险分：`QH250207` 12+14+16+14+6+6+5+5+10+14 = 原始 102 → 封顶 100；`QH250210` 56；`QH250008` 22；`QH250044` 20；`QH250162` 30；`QH250163` 33；`QH250164` 30；`QH250165` 35；`QH250166` 40；`QH250204` 16；`QH250122` 0。优先序唯一 1…240：`QH250207` 第 1、`QH250210` 第 2、`QH250122` 第 236、`QH250127` 第 240；同分 16 组次序 `QH250115`（异常 2）→ `QH250204`（异常 2，编号升序）→ `QH250152`（58 岁）→ `QH250231`（48 岁）→ `QH250203`（47 岁）→ `QH250201`（46 岁）→ `QH250182`（42 岁）→ `QH250007`（40 岁）→ `QH250219`（40 岁）→ `QH250167`（异常 0）→ `QH250227`；`QH250123` 在 `QH250124` 前 | `test_risk_score_weights_and_cap`、`test_priority_tie_break_rules`、`test_detail_abnormal_mets_score_breakdown` |
| Q5 | 趋势：`QH250167` 收缩压 126→132→138 连续上升；`QH250168` 血糖 5.2→5.6→6.0 连续上升；`QH250169` BMI 21.0→22.2→23.5 连续上升；`QH250170` 2024 与 2025 相等 → 三项均不上升；全量三项率 18.3%（44）→ 12.9%（31）→ 10.8%（26）、28.3%（68）→ 19.6%（47）→ 12.9%（31）、38.8%（93）→ 36.3%（87）→ 35.0%（84）；2025 年三项率人数与分级一致（26 / 31 / 84）；男 + 女 = 全量；性别范围 126 / 114 | `test_trend_rising_rules`、`test_trend_stats_oracle`、`test_trend_chart_and_scope_layers` |
| Q6 | 部门对比（全量）：研发中心 40 / 5 / 12.5% / 17.2 / 1.2 / 2 / 9；产品设计 40 / 9 / 22.5% / 18.5 / 1.4 / 4 / 10；市场运营 40 / 3 / 7.5% / 15.2 / 1.1 / 2 / 7；供应链 40 / 4 / 10.0% / 16.5 / 1.1 / 3 / 12；财务共享 40 / 8 / 20.0% / 18.4 / 1.3 / 4 / 10；客户成功 40 / 8 / 20.0% / 21.1 / 1.3 / 5 / 15；女+40–49 合计 = 该范围人数；男+30–39 时产品设计 0 人 → 高危率 / 均分 / 均异常显示 `—`。异常项：BMI 89（37.1%）、血压 26（10.8%）、血糖 31（12.9%）、血脂 78（32.5%）、腰围 31（12.9%）、尿酸 16（6.7%）、ALT 19（7.9%）；研发中心异常项 17 / 7 / 3 / 14 / 2 / 2 / 2；风险构成 37 / 82 / 121 | `test_dept_stats_oracle`、`test_dept_table_oracle_and_highlight`、`test_abnormal_and_tier_counts_oracle` |
| Q7 | CSV：默认 241 行 × 26 列，首行 `QH250207` 为 `客户成功, 男, 58, 高危, 100, 1, 7, 29.4, 肥胖, 165, 102, 高血压 2 级, 7.8, 糖尿病, 6.0, 2.4, 0.8, 4.2, 是, 98, 460, 55, 是, 是`；`QH250122` 为 `低危, 0, 236, 0`；`QH250204` 为 `中危, 16, 113, 2`；`QH250001` BMI `23.9` 正常；筛选导出行数与名单一致；备注 `=HYPERLINK(...)` / `-1+1；\n已约谈 "家属", 周五` / `@SUM(A1:A2)` / `+1+1` / `=1+1` 前置单引号并往返一致；数值列可解析 | `test_csv_rows_oracle`、`test_csv_default_matches_oracle`、`test_csv_filtered_matches_oracle`、`test_csv_injection_guard_and_roundtrip` |
| Q8 | 筛选与选中：21 组筛选组合的名单、KPI、上下文逐项一致；关注筛选 20 / 63 / 26 / 31；组合筛选（财务共享 + 女 + 40–49 + 中危）正确；默认选中 `QH250207`；原选中在结果中保持、不在则选新结果第一名；空结果不选中、KPI 为 0 / `—`、`—` 不显示 0；恢复后 240 人并选中 `QH250207`；备注不改变任何指标 | `test_filter_combos_and_kpis`、`test_focus_filters`、`test_search_empty_state_and_recovery`、`test_default_order_and_selection` |

## 四、来源、授权与去重

| 项 | 判定为「是」的条件 | 主要验证 |
|---|---|---|
| S1 | 四部分齐全（原始需求 `brief.md`、输入素材 `input/`、参考成品 `reference/`、验收 rubric `rubric.md`），放在一个目录 / 仓库；素材、代码与成品来源可追溯（生成器、数据、文档、测试与许可）；无真实数据、隐私、凭证或无权对外交付的第三方内容；授权覆盖 AI 训练、评测与改写加工；与同批题包不重复（`identify.py` 指纹 + `evidence/cross-check.txt` 逐字节相同文件 0 个，场景 / 数据 / 核心机制 / 交互均不同）；`generate.py --check` 一致；44 项测试全绿 | `test_package_structure`、`test_data_contract_and_boundary_fixtures`、`test_generator_is_deterministic`、`test_identify_hashes_and_duplicate_guard`、`test_sources_license_and_privacy`、`test_evidence_bundle`、`test_rubric_consistency`、`test_offline_no_external_requests` |

## 五、验收原文 → 交付物 / 证据 / 测试

| 验收原文 | 交付物与证据 | 测试用例 |
|---|---|---|
| 1 一道完整的「健康指标·Visual Coding 数据看板·专家」题：原始需求、输入素材、参考成品、rubric 四部分齐全，放一个目录/仓库 | `brief.md`（两轮演进）；`input/health.json` + `generate.py` + `README.md`（数据字典、口径、49 个边界样例、视觉约定）；`reference/`（离线成品）；`rubric.md`（V1–V3 / F1–F7 / Q1–Q8 / S1）；仓库 URL 见 `README.md` | `test_package_structure`、`test_data_contract_and_boundary_fixtures`、`test_generator_is_deterministic`、`test_rubric_consistency` |
| 2 参考成品能在干净环境启动运行，与原始需求逐条对应，达可交付水准 | `reference/index.html` 离线打开（仅 5 个本地文件、零外部请求）；`tests/test_health.py` 44 项（独立复算 + 离线 Playwright E2E）；`evidence/tests.txt` 原始输出；`evidence/wide.png`、`evidence/mobile.png` 参考截图 | `test_offline_no_external_requests`、`test_default_state_and_kpis`、`test_trend_chart_and_scope_layers`、`test_detail_abnormal_mets_score_breakdown`、`test_csv_default_matches_oracle`、`test_keyboard_roving_and_note_flow`、`test_viewport_overflow_and_typography` |
| 3 rubric 对视觉、功能、定量结果各有可判定（是/否）的达标条件 | `rubric.md`：V1–V3 视觉、F1–F7 功能、Q1–Q8 定量、S1 来源；每条写明判定条件与对应测试；`tests/test_health.py` 对 Q1–Q8 数值逐项断言；`evidence/oracle.txt` 独立复算输出 | `test_rubric_consistency`、`test_overall_kpis_oracle`、`test_bmi_bp_fpg_grades_and_boundaries`、`test_mets_components_and_boundary`、`test_risk_score_weights_and_cap`、`test_priority_tie_break_rules`、`test_trend_stats_oracle`、`test_dept_stats_oracle`、`test_csv_rows_oracle` |
| 4 附素材来源与授权说明（覆盖训练并允许改写） | `SOURCES.md`：素材来源、制作方式、授权范围（复制、AI 训练、评测、改写加工）、合规声明；`LICENSE`（MIT，正式交付后生效）；数据生成器可完整重建 | `test_sources_license_and_privacy`、`test_identify_hashes_and_duplicate_guard` |
| 5 属指定场景与题型，不与其他单重复 | 场景：员工年度体检与慢病风险分层（健康指标）；核心机制：7 项异常判定、MetS 5 项、三层分层、十项加权风险分与唯一优先序、三年严格递增、口径三层分层、安全 CSV、本机备注；`identify.py` 三列哈希 + `tests/cross_check.py` 文件级比对（`evidence/cross-check.txt`，逐字节相同 0 个） | `test_identify_hashes_and_duplicate_guard`、`test_evidence_bundle`、`test_data_contract_and_boundary_fixtures` |

**范围外（如实声明，不视为缺口）**：Firefox / WebKit / 真机、Docker / 云 CI 未实跑；本机等价验证为 Windows 11 x64 + Chromium 151.0.7922.34 离线（`offline=True`）；Linux / macOS 可按 `README.md` 命令复跑但未声称已运行。**平台全量去重口径**：`python tests/cross_check.py --out <输出> <平台既有题包目录...>` 可对任意题包目录逐文件哈希比对；本包已比对 7 个本机可得同批 B1 题包（0 个逐字节相同，`evidence/cross-check.txt` 逐包列出仓库 URL 与 brief/data 哈希前缀）；全平台唯一性由平台侧按同一口径批量核验。**一键复核**：`python verify.py`（数据 → 清单 → 独立复算 → 44 项 E2E）。

## 六、需求 → 检查项 → 测试

| 需求条目 | 落点 | 检查项 | 测试 |
|---|---|---|---|
| 1 概览与筛选联动 | 六项 KPI、筛选栏、`input/README.md` §2.6 / §2.7 | F1、Q1、Q8 | `test_default_state_and_kpis`、`test_focus_filters`、`test_filter_combos_and_kpis` |
| 2 风险分层与异常项 | 环形图、7 根条、规则区 | V2、F2、Q3、Q6 | `test_tier_donut_and_abnormal_bars`、`test_risk_tiers_and_overrides`、`test_abnormal_and_tier_counts_oracle` |
| 3 风险分与优先序 | 名单默认排序、详情拆解、并列规则 | F3、Q4 | `test_risk_score_weights_and_cap`、`test_priority_tie_break_rules`、`test_detail_abnormal_mets_score_breakdown` |
| 4 年度趋势 | 折线图 + 数值表、性别范围 | V2、F2、Q5 | `test_trend_chart_and_scope_layers`、`test_trend_stats_oracle` |
| 5 部门对比 | 6 行表 + 高危率条 + 当前高亮 | V2、F2、Q6 | `test_dept_table_oracle_and_highlight`、`test_dept_stats_oracle` |
| 6 导出当前名单 | 导出按钮、CSV 26 列 | F5、Q7 | `test_csv_default_matches_oracle`、`test_csv_filtered_matches_oracle`、`test_csv_injection_guard_and_roundtrip` |
| 7 大屏、手机与键盘 | 响应式、roving tabindex、返回名单 | V1、V3、F6 | `test_viewport_overflow_and_typography`、`test_mobile_row_detail_and_back`、`test_keyboard_roving_and_note_flow`、`test_keyboard_filters_and_export` |
| 8 代谢综合征 | MetS 5 项、阈值男女差异 | Q3 | `test_mets_components_and_boundary`、`test_detail_abnormal_mets_score_breakdown` |
| 9 三年趋势与连续上升 | 三项严格递增、关注筛选、风险分 | Q5 | `test_trend_rising_rules`、`test_trend_chart_and_scope_layers` |
| 10 随访备注 | 本地存储、备注区、行标与标签 | F4 | `test_notes_save_switch_persist_clear`、`test_notes_draft_does_not_leak`、`test_storage_disabled_fallback`、`test_corrupt_storage_recovers` |
| 11 口径、空态与数据说明 | 规则区、空态、默认选中、恢复 | F7、Q8 | `test_search_empty_state_and_recovery`、`test_rules_and_data_disclosure`、`test_title_and_a11y_roles` |
| 12 独立复核 | `generate.py --check`、`identify.py`、独立 oracle | S1、Q1–Q8 | `test_generator_is_deterministic`、`test_identify_hashes_and_duplicate_guard`、`test_evidence_bundle` |

## 七、反例（出现即判「否」）

- 窄屏出现整页横向滚动条、指标卡文字重叠，或把宽表挤成不可读的一列；名单把整页撑到几千像素。
- 筛选了某个部门、风险分层或关键词后，部门对比表被缩成一行、年度趋势只剩该部门 / 该人；或筛选后重新给全员排名、重算风险分层 / 风险分 / 优先序。
- 把 BMI 分级用错阈值（如 24.0 判正常、28.0 判超重）；血压 139/89 判成高血压或 140/90 判成正常高值；血糖 6.1 判正常或 7.0 判受损；女性 HDL 1.2 判正常；男性腰围 89 判超标。
- 把正常高值算进异常项；把 MetS 的 130/85、6.1 门槛与分级门槛混用；男女腰围 / HDL / 尿酸阈值不区分。
- 风险分把 102 直接显示为 102 而不是封顶 100；优先序出现并列序号、同分不按异常项数 / 年龄 / 编号打破；把「异常项数 3」判成中危或把「仅血脂异常」判成低危。
- 把 2024 与 2025 相等的指标算作连续三年上升；把 2023→2024→2025 的严格递增写成「任意两年上升」；把趋势图按部门 / 风险分层重算。
- 默认不选中员工、筛选后仍保留已不可见员工、空结果仍可导出或导出只有表头；人数为 0 时显示 `0.0%` / `0.0`。
- CSV 缺 BOM、用 LF、字段不加引号、备注中的引号 / 换行破坏结构；或对数值列（0 分、100 分、优先序、1 位小数）加单引号；或文本列以 `=` / `+` / `-` / `@` 开头未防护。
- 备注串员工、清空后刷新复活、禁用本地存储时白屏或报错、损坏的本地数据让页面崩溃；备注改变风险分层 / 风险分 / 优先序。
- 键盘无法进入名单、方向键不改变选中、焦点不可见、手机看完详情无法回到原行；页面发起任何网络请求或加载外链资源。

## 八、复核命令

```sh
python verify.py                          # 一键复核：数据/清单/独立复算/44 项 E2E（或 python verify.py --skip-tests）
python input/generate.py --check          # 数据与生成器一致
python -m pytest -q                       # 44 passed（离线 Chromium；参考 time 约 25–40s）
python tests/dump_oracle.py --check       # 关键数字与独立复算一致
python tests/capture_evidence.py          # 可选：重建 evidence/wide.png、mobile.png
python identify.py                        # 题面 / 数据 / 联合指纹
python tests/cross_check.py --out evidence/cross-check.txt ../clawhunt-10964 ../clawhunt-10014 ../clawhunt-10047 ../clawhunt-10718 ../clawhunt-11679 ../clawhunt-12309 ../clawhunt-8439
```

复算与端到端断言均以 `input/health.json` 为唯一数据源；`tests/test_health.py` 不引用 `reference/` 的计算代码，`reference/` 不引用任何测试常量。
