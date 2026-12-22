# 来源、授权与去重说明（SOURCES）

本文件说明 ClawHunt #10852「青禾科技 · 2025 年度员工体检风险分层看板」题包的素材、代码、测试与文档来源，授权范围，以及与其他题包的差异。**全部内容为原创制作与虚构合成，不含真实数据、真实个人信息、有效凭证或无权对外交付的第三方内容。**

## 1. 题面与合成数据来源

- **题面**：`brief.md` 为原创委托式题面（两轮演进），场景、公司「青禾科技」、体检机构「青禾健康管理中心」、员工编号与事件均为虚构；不含任何真实企业、体检机构或个人的委托原文。
- **输入数据**：`input/health.json` 与 `reference/data.js` 同源，由 `input/generate.py` 以固定种子 `20251114` 与纯整数 LCG 生成（无外部依赖、无网络、不依赖 Python 版本或 `random` 模块）：
  - 240 名员工 × 6 个部门 × 40 人；年龄 24–58 岁；男 126 / 女 114；2025 年本次指标（身高、体重、腰围、收缩压、舒张压、空腹血糖、TC、TG、HDL、LDL、尿酸、ALT）与 2023 / 2024 历史记录（SBP、DBP、FPG、BMI、腰围）；
  - 49 名边界样例（`meta.boundary_fixtures`）由生成器显式构造，覆盖 BMI / 血压 / 血糖 / 血脂 / 腰围 / 尿酸 / ALT 的阈值边界、男女差异、MetS 2/5 与 3/5、异常项 3/4/5、连续上升与非严格递增、同分并列、极端封顶 100；每个样例附结构化 `checks`，测试逐项断言；
  - `python input/generate.py --check` 可验证磁盘文件与重新生成结果逐字节一致；`python input/generate.py` 可完整重建。
- **口径**：`input/README.md` 与 `meta` 中的 BMI 分级、血压分级、血糖分级、血脂 / 腰围 / 尿酸 / ALT 阈值、异常项 7 项、MetS 5 项、风险分层、十项加权风险分、优先序并列规则、三年严格递增、口径分层与 CSV 规则为本题原创设定（参考常见成人健康体检筛查口径做了明确简化），仅用于演练与评测，**不构成医学诊断或真实健康管理建议**。
- **无外部采集**：未抓取任何网站、体检系统、社交媒体或第三方数据；无付费素材、无购买授权素材、无第三方图片 / 字体 / 图标 / 图表库。
- **无直接标识**：数据仅以 `QH25xxxx` 编号标识，不含姓名、手机号、身份证号、住址、照片、账号或任何可识别到真实个人的信息；如编号与真实编号重合纯属巧合。

## 2. 参考成品与测试来源

- **参考成品**（`reference/`）：`index.html`、`style.css`、`data.js`、`engine.js`、`app.js` 全部为本题原创实现（AI 辅助撰写，经独立复算、离线浏览器实跑与截图核对）。无框架、无构建、无第三方库、无外部字体 / 图片 / 埋点；图表为自绘内联 SVG 与 CSS（环形图、横向条、折线图、行内率条）；字体使用系统字体栈本地渲染；严格 CSP（`default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self' data:`）。仅 `app.js` 中的 SVG 命名空间字符串 `http://www.w3.org/2000/svg` 是标准命名空间，不产生网络请求；`tests/test_health.py` 对实际请求与源码均有断言。
- **独立复算与测试**（`tests/`）：`test_health.py` 的 oracle 只用 Python 标准库，从 `input/health.json` 独立推导全部口径（阈值、权重与 49 个样例预期在测试内硬编码，并反向核对 `meta` 与之一致），不引用参考成品的计算代码；浏览器部分使用本机可选的 pytest / Playwright / Chromium；`dump_oracle.py`、`cross_check.py`、`manifest.py`、`capture_evidence.py` 均为原创工具。测试工具与浏览器不随包分发。
- **证据**（`evidence/`）：`tests.txt` 为测试原始输出与 fresh clone 复核记录；`oracle.txt` 为独立复算输出；`wide.png` / `mobile.png` 为参考成品默认视图的整页截图；`identify.txt`、`cross-check.txt`、`MANIFEST.sha256` 为指纹、去重与清单哈希。
- **制作方式**：题面、数据、参考成品、测试与文档为本题原创；开发过程使用 AI 辅助（DeepSeek），并经过独立复算、离线浏览器实跑与截图核对；不声称有外部执业者署名或外部客户委托原件；如需从业者评审，可由验收方另行组织。

## 3. 与同批题包的差异与去重

**题型与场景**：全部为 ClawHunt「B1 Visual Coding」造题单（一单交一道题）。同批可见题包覆盖：教育成绩看板、舆情监测看板、A/B 实验看板、物流追踪看板、网页游戏、新闻资讯门户、代码生成视频、跨端适配等。本题为**健康指标 / 员工年度体检**数据看板，核心机制与交互均不同。

| 维度 | 本题 #10852（健康指标 · 体检风险分层） | 同批教育成绩看板 #10964 | 其他同批题 |
|---|---|---|---|
| 场景与数据 | 240 名员工 × 6 部门 × 3 年体检指标（BMI / 血压 / 血糖 / 血脂 / 腰围 / 尿酸 / ALT + 历史 SBP/FPG/BMI/腰围） | 216 名考生 × 6 科 × 3+1+2 选科、原始分、入口总分、模拟划线、班级目标 | 舆情 / A/B / 物流 / 游戏 / 门户 / 视频等 |
| 核心机制 | 7 项异常判定、MetS 5 项（男女腰围/HDL 阈值）、三层分层（4 条高危通道 + 3 条中危通道）、十项加权风险分（原始 102 封顶 100）、唯一优先序（风险分→异常项数→年龄→编号）、三年严格递增、口径三层分层 | 等级赋分（合并排名、同分同赋就高、单成员取上限）、方向内竞争排名、临界带、班级目标达成、位次增值（入口/出口百分位） | 各自领域机制 |
| 交互与口径分层 | 部门 / 性别 / 年龄段 / 风险分层 / 关注 / 编号搜索；部门对比只随性别+年龄段、年度趋势只随性别、判定不重算；roving tabindex 名单；随访备注 | 方向 / 班级 / 关注 / 搜索；班级对比、学科、增值只随方向；班主任备注 | 各自领域交互 |
| 视觉与图表 | 青绿健康风；环形构成图、7 根异常项条、三条率折线（0–yMax 百分比轴 + 数值表）、部门高危率行内条、详情十项拆解 / MetS 清单 / 三年趋势行 | 纸感报告风；8 段双向分布条、班级均分条、六科得分率条、入口—出口百分位散点（45° 线） | 各自领域视觉 |
| 难度来源 | 男女阈值不同、MetS 与分级门槛不同、同分并列与封顶 100、严格递增、口径三层分层、CSV 文本/数值区分防护、备注草稿隔离与存储降级 | 赋分并列跨线、方向不混排、临界踩线、增值不跨方向、筛选分层、CSV 防护 | 各自领域 |

**去重结果**：

- `python identify.py`：题面 / 输入 JSON / 联合三列 SHA-256 见 `evidence/identify.txt`；与任何同结构题包比对均无相同指纹。
- `python tests/cross_check.py --out evidence/cross-check.txt ../clawhunt-10964 ../clawhunt-10014 ../clawhunt-10047 ../clawhunt-10718 ../clawhunt-11679 ../clawhunt-12309 ../clawhunt-8439`：与本地可得的 7 个同批题包目录逐文件 SHA-256 比对，**逐字节相同文件 0 个**（含 `LICENSE`、`.gitignore`、`pytest.ini` 等通用文件亦不相同）；输出逐包列出仓库 URL、`brief` / `data` 指纹前 8 位与文件数，便于第三方独立复算去重结论。
- **覆盖范围与边界**：上述 7 个是交付时本机可得的同批 B1 题包；**全平台范围的唯一性由平台侧核验**，本单不声称比对过平台全部在办单。方法可复用于验收方手上的任何同结构或跨结构题包：同结构用 `python identify.py <目录>`（三列哈希任一相同即报匹配并退出 1）；跨结构用 `python tests/cross_check.py --out <输出文件> <目录...>`（逐字节相同文件数 > 0 即需复核）。
- **比对口径与阈值（可一步复现）**：`identify.py` 对 `brief.md` 与 `input/health.json` 计算 SHA-256，输出 `brief` / `data` / `key`（前两者拼接后再哈希）三列；任一列相同即判为逐字节重复并退出 1。`cross_check.py` 对两包全部文件（排除 `.git`、缓存、tmp，保留 evidence 指纹文件）计算 SHA-256；相同文件数 > 0 即需复核，= 0 表示无逐字节重复。哈希不同但语义近似（改写、换行、同义替换、换数据）不自动判重复，由验收方结合题面、数据与机制人工判断。
- **与 #10964 的差异**：同属 B1 数据看板造题单，但主题（健康指标 vs 教育成绩）、数据（体检指标与历史 vs 联考分数与选科）、核心机制（异常判定/MetS/分层/风险分/优先序/严格递增 vs 赋分/排名/临界/目标/位次增值）、交互（六类筛选与三层口径 vs 四类筛选）、视觉（环形/折线/异常条 vs 分布条/散点）与测试（49 个边界样例、44 项）均不同；文件逐字节相同 0 个。可核对清单落点：`evidence/MANIFEST.sha256`、`evidence/cross-check.txt`、`input/README.md` §3、`rubric.md`。

## 4. 授权范围

**独立授权声明（验收方一步判定）**：交付方确认，经平台正式交付后，本包题面 `brief.md`、合成数据 `input/health.json` 与生成器、参考成品 `reference/`、图表、测试、文档与证据，均以 **MIT License** 授权，**明确覆盖 AI 模型训练、评测与改写加工**（含对加工结果的再分发与商用）；许可为非独占，须保留版权与许可声明；预览与投标阶段不生效，以正式交付条款为准。

- 拟以 **MIT License** 授权（见 `LICENSE`）：允许复制、修改、合并、发布、分发、再许可及销售副本，须保留版权与许可声明。
- 经交付方确认并完成平台正式交付后，授权覆盖：对本包的题面、合成数据、参考成品代码、图表、生成器、测试与文档进行**复制、AI 模型训练、评测、改写加工及使用加工结果**，许可为非独占。
- 本包不包含浏览器、Python、pytest、Playwright、Chromium 或系统字体本身的授权；这些工具由验收方按各自许可自行安装。
- 引用本包时请保留 `SOURCES.md`、`LICENSE`、`evidence/identify.txt`、`evidence/cross-check.txt` 以维持可追溯性。

## 5. 合规与隐私

- 数据为程序生成的合成演练数据；无真实员工、企业、体检机构或生产数据；不含姓名、手机号、身份证号、住址、照片、账号、凭证或定位信息。
- 页面不联网、无后端、无第三方脚本 / 字体 / 图片 / 埋点；不写 Cookie、不读定位、不做统计上报。
- 随访备注仅保存在本机 `localStorage`（键 `clawhunt-10852-notes-v1`），不发送到任何服务器；清除浏览器数据即消失。
- 无真实客户委托原件、无外部采集、无购买或无权对外交付的第三方内容；如验收方要求补充从业者评审，可另行组织，本包不声称已有外部署名。

## 6. 验证环境、已知缺口与边界

- **已实跑**：Windows 11 x64；Python 3.14.0；pytest 9.2.0；Playwright 1.62.0 + Chromium 151.0.7922.34（headless、`offline=True`；版本锁定见 `requirements-dev.txt`）；`python -m pytest -q` → `44 passed`；`python input/generate.py --check` 通过；`python tests/dump_oracle.py --check` 通过；`python tests/manifest.py --check` 通过；`python tests/cross_check.py` 逐字节相同 0 个。证据见 `evidence/`，测试原始输出见 `evidence/tests.txt`。
- **fresh clone 复核**：`git clone --depth 1` 到新目录后，`generate.py --check`、`manifest.py --check`、`dump_oracle.py --check`、`python -m pytest -q` 均通过（44 passed）；原文与目录树见 `evidence/tests.txt` 末尾。**一键复核**：`python verify.py` 串起数据一致、清单一致、独立复算与 44 项 E2E；`python verify.py --skip-tests` 只跑前三步。
- **未实跑 / 不含（如实声明，不编造记录）**：
  - Docker 容器、云端 CI、Linux / macOS 实跑：本机无容器环境；成品为纯静态前端、检查脚本只用跨平台 Python 标准库 + Playwright，按 `README.md` 命令可在其他机器复跑，但未声称已在这些环境运行。
  - Firefox / WebKit / 真机：仅 Chromium 自动验收；成品使用标准 HTML / CSS / 原生 JS 与系统字体，未在 Firefox / WebKit 实跑；真机不含。
  - 真实体检 / 慢病管理系统、账号、数据库、登录、多用户、云同步、短信 / 邮件提醒：不含；本包是「一道题」而非业务系统。
  - 医学诊断、个体化治疗建议、真实临床验证：不含；阈值为筛查演练口径，不构成医疗建议。
- **数据规模边界**：240 人 × 3 年在浏览器端全量计算与渲染（无分页、无后端）；更大规模（如万人级）不在本题范围。
- **浏览器差异**：`file://` 下的 `localStorage` 在部分浏览器/隐私模式下可能受限，参考成品按 `brief.md` 要求给出「存储受限 · 仅本页有效」降级；自动验收使用 Chromium。

## 7. 可追溯与重建

| 对象 | 位置 | 重建 / 校验 |
|---|---|---|
| 合成数据与生成器 | `input/health.json`、`input/generate.py`、`reference/data.js` | `python input/generate.py` / `--check` |
| 题面与口径 | `brief.md`、`input/README.md`、`meta` | 人工核对；`tests/test_health.py` 断言 `meta` 与独立常量一致 |
| 参考成品 | `reference/index.html`、`style.css`、`data.js`、`engine.js`、`app.js` | 浏览器直接打开；`tests/test_health.py` 离线 E2E |
| 独立复算与测试 | `tests/test_health.py`、`tests/dump_oracle.py` | `python -m pytest -q`、`python tests/dump_oracle.py --check` |
| 验收表 | `rubric.md` | `test_rubric_consistency`（测试名、判定项与关键数字双向核对） |
| 指纹与清单 | `identify.py`、`tests/manifest.py`、`evidence/` | `python identify.py`、`python tests/manifest.py --check` |
| 一键复核 | `verify.py` | `python verify.py` / `python verify.py --skip-tests` |
| 授权 | `LICENSE`、本文件 §4 | MIT；独立授权声明覆盖训练 / 评测 / 改写 |

**关于来源可追溯**：全部素材由本包内生成器产生，不依赖任何外部下载；如验收方需要独立重建，在包根执行 `python input/generate.py` 即可逐字节重建数据，再执行 `python tests/manifest.py` 重建清单哈希。
