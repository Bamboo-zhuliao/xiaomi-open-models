import type { LicenseId, Model } from "../types";
import { tone } from "./license";

/**
 * 许可合规速查 —— 决策逻辑。
 * 输入「型号 × 用途」，输出「能不能用 / 必须做什么 / 有什么坑」。
 *
 * 判定口径严格取自 models.json 的 license 与 commercial_use 字段，
 * 不做超出一手来源的推断。unverified 一律不出商用结论。
 */

export type Usage =
  | "internal"
  | "saas"
  | "closed-source"
  | "open-source"
  | "redistribute-weights"
  | "white-label";

export const USAGES: Array<{ id: Usage; label: string; hint: string }> = [
  { id: "internal", label: "内部使用 / 研究", hint: "不分发、不对外提供服务" },
  { id: "saas", label: "商用 SaaS 服务", hint: "对外提供服务，但不分发软件或权重" },
  { id: "closed-source", label: "商用闭源产品", hint: "分发软件/集成，不公开衍生代码" },
  { id: "open-source", label: "商用开源衍生", hint: "分发软件且公开衍生代码" },
  { id: "redistribute-weights", label: "再分发权重", hint: "把模型权重打包再发给别人" },
  { id: "white-label", label: "转售 / 白标", hint: "以他人品牌再销售或交付" },
];

export type Verdict = "yes" | "conditional" | "no" | "unknown";

export interface ComplianceResult {
  verdict: Verdict;
  headline: string;
  mustDo: string[];
  risks: string[];
  basis: string;
}

const VERDICT_TEXT: Record<Verdict, string> = {
  yes: "可以用",
  conditional: "有条件可用",
  no: "不可以用",
  unknown: "不得据此决策",
};

export function verdictLabel(v: Verdict): string {
  return VERDICT_TEXT[v];
}

export function verdictTone(v: Verdict): "ok" | "warn" | "danger" | "unknown" {
  switch (v) {
    case "yes":
      return "ok";
    case "conditional":
      return "warn";
    case "no":
      return "danger";
    default:
      return "unknown";
  }
}

function baseFor(license: LicenseId): { must: string[]; risks: string[]; basis: string } {
  switch (license) {
    case "MIT":
      return {
        basis: "MIT 许可：可商用、可闭源衍生、可再分发。",
        must: ["在软件与文档中保留原始版权声明与 MIT 许可文本"],
        risks: [],
      };
    case "Apache-2.0":
      return {
        basis: "Apache-2.0 许可：可商用、可闭源衍生、可再分发，含专利授权。",
        must: [
          "保留版权声明",
          "随分发物附上 NOTICE 文件（若有）",
          "保留专利授权与商标条款声明",
          "对被修改的文件作出标注",
        ],
        risks: ["专利授权在发起专利诉讼时可能终止，涉诉前请法务确认"],
      };
    case "CC-BY-NC-4.0":
      return {
        basis: "CC BY-NC 4.0：禁止商业用途。仅限研究/非商业场景。",
        must: ["署名原作者", "标注是否修改", "附上 CC BY-NC 4.0 许可链接"],
        risks: [
          "「非商业」界定以许可原文为准，企业内部降本也可能被认定为商业目的",
          "若代码与权重许可不同（如 ControlFoley 代码 Apache-2.0 / 权重 CC BY-NC），以权重为准",
        ],
      };
    case "platform-tos":
      return {
        basis: "平台服务条款：无公开权重，仅能通过官方 API 调用。",
        must: ["遵守平台服务条款与可接受使用政策", "按平台要求标注 AI 生成内容"],
        risks: [
          "价格、限流、可用性由平台单方面决定，随时可变",
          "不能把模型打包进自己的产品再分发",
          "模型下线风险（V2.5 / V2.5-Pro 的 API 已有下线先例）",
        ],
      };
    default:
      return {
        basis: "许可未核实：一手模型卡未给出明确许可声明。",
        must: ["先到 Hugging Face / GitHub 模型卡确认 license 字段", "确认后再重新评估"],
        risks: [
          "在拿到一手许可声明之前，任何商用判断都缺乏依据",
          "社区镜像/转载仓库可能与官方许可不一致",
        ],
      };
  }
}

export function evaluate(model: Model, usage: Usage): ComplianceResult {
  const base = baseFor(model.license);

  if (model.license === "unverified") {
    return {
      verdict: "unknown",
      headline: "许可未核实 · 不得据此决策",
      mustDo: base.must,
      risks: base.risks,
      basis: base.basis,
    };
  }

  if (model.license === "CC-BY-NC-4.0") {
    if (usage === "internal") {
      return {
        verdict: "conditional",
        headline: "仅限非商业用途 · 企业商用不可",
        mustDo: base.must,
        risks: base.risks,
        basis: base.basis,
      };
    }
    return {
      verdict: "no",
      headline: "禁止商用 · 该用途超出许可范围",
      mustDo: base.must,
      risks: [
        ...base.risks,
        "如确需商用，必须与权利人另行谈判取得授权（不是补个声明就能解决）",
      ],
      basis: base.basis,
    };
  }

  if (model.license === "platform-tos") {
    if (usage === "redistribute-weights" || usage === "white-label") {
      return {
        verdict: "no",
        headline: "无权重可分发 · 该用途不成立",
        mustDo: base.must,
        risks: [...base.risks, "该型号无公开权重，「再分发/白标权重」这一项无从谈起"],
        basis: base.basis,
      };
    }
    return {
      verdict: "conditional",
      headline: "可用，但完全受平台条款约束",
      mustDo: base.must,
      risks: base.risks,
      basis: base.basis,
    };
  }

  // MIT / Apache-2.0
  const isApache = model.license === "Apache-2.0";
  const must = [...base.must];
  const risks = [...base.risks];

  if (usage === "white-label") {
    risks.push("白标交付前请法务确认商标与品牌归属，开源许可不授予商标权");
  }
  if (usage === "open-source" && !isApache) {
    risks.push("MIT 不含专利授权，若下游涉专利风险需单独评估");
  }
  if (usage === "redistribute-weights") {
    must.push("确认权重本身（而非仅代码）也在该许可覆盖范围内");
    risks.push("个别仓库代码与权重许可不同，务必逐文件核对");
  }

  return {
    verdict: "yes",
    headline: `可以用 · ${model.license} 覆盖该用途`,
    mustDo: must,
    risks,
    basis: base.basis,
  };
}

/** 导出报告用的一行摘要 */
export function summaryLine(model: Model, usage: Usage): string {
  const r = evaluate(model, usage);
  const u = USAGES.find((x) => x.id === usage);
  return `${model.display_name} × ${u?.label ?? usage} → ${r.headline}`;
}

/** 该型号的许可语气色阶（复用语义系统） */
export function modelTone(m: Model) {
  return tone(m.license);
}
