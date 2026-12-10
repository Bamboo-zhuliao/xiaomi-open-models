# xiaomi-open-models

> 小米 AI 模型族 · **可部署性与许可数据集 + 选型器**
>
> 回答一个问题：*哪些小米开源权重能私有化部署？许可允不允许商用？要多少显存？跑在什么栈上？*

**[在线选型器](https://bamboo-zhuliao.github.io/xiaomi-open-models/)** · [数据 models.json](models.json) · [字段说明](#数据结构) · [许可纪律](#️-许可纪律这个仓库存在的最大理由)

[![data](https://img.shields.io/badge/models-28-blue)](models.json)
[![license-data](https://img.shields.io/badge/data--license-CC%20BY%204.0-green)](LICENSE)
[![verified](https://img.shields.io/badge/verified--on-2026--12--10-orange)]()
[![stack](https://img.shields.io/badge/stack-React%20%2B%20TypeScript%20%2B%20Vite-61dafb)]()

---

## 为什么有这个仓库

今天想用开源权重做私有化部署的企业，卡在同一件事上：**模型越多，选择越困难。**

- 同一个系列，有的许可是 MIT，有的是 Apache-2.0，有的权重是 CC BY-NC **不能商用**；
- 有的说「开源」但其实只有代码、权重见仓库；
- 有的能用 vLLM 一行跑起来，有的要打特定版本补丁；
- 显存要多少，模型卡不写，只能自己猜。

百度在 2026 百度世界专门做了个「词元所」（模型交易平台，主打验真 + 征信）就为了这个痛点——说明这事真实存在，而且还没被解决好。

这个仓库是**只做小米一家的、可回溯的、结构化答案**。

## 这个数据集哪里来的

全部来自**一手公开源交叉核验**，不含任何内部资料：

| 来源 | 用途 |
|------|------|
| Hugging Face 模型卡（`XiaomiMiMo` / `mispeech` / `XiaomiRobotics` / `xiaomi-research`） | 许可、权重可得性、Quick Start |
| GitHub 官方仓 | 部署形态、配套补丁、下游使用 |
| arXiv 论文 | 参数规模、任务定义 |
| MiMo 开放平台 | API 商品档、无权重型号 |
| DataLearner（国内） | 族谱与价格交叉比对 |

**归并口径**：同型号的量化版、日期变体（如 `SFT-2508` / `RL-2508`）归并到主型号，避免虚增型号数量。

每条记录带 `sources` 数组与 `verified_on` 日期，**可逐条回溯**。

## ⚠️ 许可纪律（这个仓库存在的最大理由）

**小米的开源许可是分散的，不是统一的。** 任何「小米开源 = 某个许可」的说法都是错的。实测分布：

| 许可 | 数量 | 商用 |
|------|-----:|------|
| MIT | 10 | ✅ 可（保留声明） |
| Apache-2.0 | 7 | ✅ 可（保留 NOTICE，含专利授权） |
| platform-tos | 2 | ⚠️ 仅 API，受平台条款约束 |
| **CC BY-NC 4.0** | 1 | ❌ **禁止商用** |
| `unverified` | 8 | ❓ 未核实，**禁止据此决策** |

### 三个真实的坑

1. **MiMo 语言线是 MIT，不是 Apache-2.0。**
   MiMo-7B、V2-Flash、V2.5、V2.5-Pro、V2.5-ASR、V2.6-Pro-RL、V2.6-Flash-RL、V2.6-Distill-Qwen-9B、MiMo-VL、MiMo-Audio 全线是 **MIT**。而 U0 / U1 / TabLDM / MiDashengLM 才是 Apache-2.0。两者都很宽松，但**不要互相张冠李戴**——合规材料要按实际许可写。

2. **ControlFoley 代码是 Apache-2.0，权重是 CC BY-NC 4.0。**
   以**权重**许可为准，**商用禁止**，需另行谈判授权。看到「Apache-2.0」就以为能商用是常见误判。

3. **8 个型号的许可我们没核实到一手来源，如实标 `unverified`。**
   包括 OCR-0、CocktailASR-1、Dasheng 族、CED、lens-0 等。它们可能没问题，但在拿到模型卡声明之前，**不能拿去做商用判断**。宁可留白，不编数据。

## 数据结构

`models.json` 顶层：

```
meta                  取数日期、方法、来源、免责声明
license_legends       每种许可的商用含义
usability_tiers       A–E 可用性分档
models[]              28 条模型记录
```

单条模型记录字段（对齐工程契约的模型注册表）：

| 字段 | 说明 | 取值 |
|------|------|------|
| `model_id` | 稳定标识 | kebab-case |
| `display_name` / `variants` | 展示名与归并的变体 | |
| `org` | 发布组织 | `XiaomiMiMo` `mispeech` `XiaomiRobotics` `xiaomi-research` `YJX-Xiaomi` `Xiaomi-EV` `platform` |
| `family` / `params` / `capability` | 系列、规模、能力 | |
| `domain` | 领域 | `general` `speech` `embodied` `driving` `tabular` `ocr` `mt` |
| `source` | 权重可得性 | `open_weights` `api_only` `research_code` |
| `license` / `license_note` | **许可**（关键） | `MIT` `Apache-2.0` `CC-BY-NC-4.0` `platform-tos` `unverified` |
| `commercial_use` | 能否商用 | `yes` `no` `with-conditions` `unknown` |
| `deploy` | 部署形态 | `single_gpu` `multi_gpu` `api` |
| `vram_estimate` | 显存估算（**非实测**） | 自由文本 |
| `inference_stack` | 推荐推理栈 / vLLM 类 | 自由文本 |
| `product_route` | 产品路由 | `main` `lab` `internal-only` |
| `usability_tier` | 可用性分档 | `A`–`E` |
| `risks[]` | 已知风险 | |
| `confidence` | 置信度 | `high` `medium` `low` |
| `sources[]` / `verified_on` | 可回溯来源与核验日 | |

## 可用性分档（usability_tier）

| 档 | 含义 | 代表 |
|----|------|------|
| **A** | 可自部署主链路：权重可得、许可清晰、推理栈成熟 | MiMo-7B / V2-Flash / V2.6 系（全线 MIT） |
| **B** | 可自部署工具箱：有权重，偏垂直或需额外工程 | U0/U1、MiDashengLM、TabLDM、OCR-0 |
| **C** | API 商品：无权重，仅平台调用 | UltraSpeed、V2.5-TTS 系 |
| **D** | 垂直/实验室：学术价值，不进 To C 主路由 | XR-1、Drive-o1 |
| **E** | 授权受限：许可或权属有商用障碍 | ControlFoley、CocktailASR-1 |

## 快速开始

```js
// Node / 浏览器皆可，纯 JSON，无后端
import data from './models.json' assert { type: 'json' };

// 例：筛出「能商用 + 单卡可跑」的主链路模型
const picks = data.models.filter(m =>
  m.commercial_use === 'yes' &&
  m.deploy === 'single_gpu' &&
  m.usability_tier === 'A'
);
```

```bash
# 校验数据完整性（枚举合法、必填齐全、无重复 id）
python validate.py
```

## 三件仪器

`src/` 是一个 React + TypeScript + Vite 单页应用，设计语汇取自「纸与仪器」（Paper & Instruments）：
中性纸面 + 墨字 + 发丝线，颜色只作语义「珠宝」。完整设计契约见
[`docs/compose/spec/paper-instruments-ui.md`](docs/compose/spec/paper-instruments-ui.md)。

三件仪器共享同一套 OKLCH 双主题 token：

| 仪器 | 解决什么 | 要点 |
|------|----------|------|
| **01 · 图谱** | 哪些型号能跑、许可是什么 | 六维筛选 + 密排索引表（行首语义色条）+ 右侧抽屉 + 许可普查条 + 三个坑 |
| **02 · 合规速查** | 这个型号 × 这个用途能不能用 | 决策矩阵（6 种用途 × 5 类许可）→ 判定 / 必须做的事 / 风险，一键导出 PDF |
| **03 · 成本估算** | 自建和调 API 哪个划算 | 滑块调用量 → GPU 需求 + 月成本对比；**价格与吞吐全是可编辑假设**，不冒充报价 |

设计纪律（有脚本核查）：

- 裸色值只存在于 `src/styles/tokens.css`，组件层一律走角色变量
- 语义色 `sev-*` 只出现在**许可状态**处（行首色条 / 判定条 / 普查段 / 图例）
- `accent` 只用于主操作、焦点环、选中态、链接
- 亮暗两套主题下正文 ≥ 4.5:1、大字 ≥ 3:1（`tools/contrast-check.py` 强制）

### 本地开发

```bash
npm install
npm run dev        # 开发服务器
npm run build      # 类型检查 + 构建到 dist/
npm run preview    # 预览构建产物
python validate.py # 校验数据完整性
```

推送到 `main` 后，GitHub Actions 会自动校验数据、构建并部署到 GitHub Pages（见 `.github/workflows/deploy.yml`）。

## 路线图

- [x] `models.json` — 28 个型号的结构化数据，逐条可回溯
- [x] `validate.py` — 数据完整性校验
- [x] **仪器 01 · 图谱** — 六维筛选 + 密排索引表 + 详情抽屉 + 许可普查条
- [x] **仪器 02 · 许可合规速查** — 型号 × 用途 → 能不能用 / 必须保留什么 / 有什么坑，一键导出 PDF
- [x] **仪器 03 · 部署成本估算器** — 滑块调用量 → GPU 需求与自建 vs API 成本对比（假设值可编辑）

## 免责声明

- 本数据集是 **2026-12-10 的快照**，不承诺持续追踪。权重可得性、许可、价格都会变，**商用决策前必须回到 HF / GitHub 模型卡复核**。
- `vram_estimate` 是**估算量级，不是实测**。生产选型必须自行压测。
- `license: "unverified"` 表示一手源未核实，**不得据此做商用判断**。
- 本仓库仅整理公开信息，与小米及其关联组织无任何隶属或背书关系。

## License

- **数据**（`models.json`）：[CC BY 4.0](LICENSE) — 转载请注明来源。
- **代码**（`validate.py`）：MIT。
- ⚠️ 被收录模型各自的许可以 `license` 字段为准，**与本仓库许可无关**。特别注意 ControlFoley 权重为 CC BY-NC 4.0（禁止商用）。
