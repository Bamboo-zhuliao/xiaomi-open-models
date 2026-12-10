import type { CommercialUse, LicenseId, Model } from "../types";

export type LicenseTone = "ok" | "ban" | "api" | "unknown";

const TONE: Record<LicenseId, LicenseTone> = {
  MIT: "ok",
  "Apache-2.0": "ok",
  "CC-BY-NC-4.0": "ban",
  "platform-tos": "api",
  unverified: "unknown",
};

export function licenseTone(license: LicenseId): LicenseTone {
  return TONE[license] ?? "unknown";
}

export function licenseBadgeClass(license: LicenseId): string {
  return `badge badge-license-${licenseTone(license)}`;
}

export function licenseBannerClass(license: LicenseId): string {
  return `license-banner ${licenseTone(license)}`;
}

export function commercialLabel(use: CommercialUse): string {
  switch (use) {
    case "yes":
      return "可商用";
    case "no":
      return "禁止商用";
    case "with-conditions":
      return "受条款约束";
    default:
      return "未确认";
  }
}

export function licenseHeadline(license: LicenseId): string {
  switch (licenseTone(license)) {
    case "ok":
      return `许可 ${license} · 可商用`;
    case "ban":
      return `许可 ${license} · 禁止商用`;
    case "api":
      return `许可 ${license} · 仅限平台 API`;
    default:
      return `许可未核实 · 禁止据此决策`;
  }
}

export function licenseBody(m: Model): string {
  if (m.license_note) return m.license_note;
  switch (licenseTone(m.license)) {
    case "ok":
      return "保留版权声明即可商用、可闭源衍生。Apache-2.0 另含专利授权条款。";
    case "ban":
      return "权重禁止商用，仅限研究/非商业用途。商用需另行谈判授权。";
    case "api":
      return "无公开权重，只能通过平台 API 调用，受平台服务条款与计费约束。";
    default:
      return "一手模型卡未核实到许可声明。必须先查模型卡，不得据此做商用判断。";
  }
}

export function tierClass(tier: string): string {
  return tier === "A" ? "badge badge-tier-a" : "badge badge-tier";
}

export const DEPLOY_LABEL: Record<string, string> = {
  single_gpu: "自建 · 单卡",
  multi_gpu: "自建 · 多卡",
  api: "平台 API",
};

export const ROUTE_LABEL: Record<string, string> = {
  main: "主路由",
  lab: "实验室",
  "internal-only": "仅内部",
};

export const SOURCE_LABEL: Record<string, string> = {
  open_weights: "公开权重",
  api_only: "仅 API",
  research_code: "研究代码",
};

export const DOMAIN_LABEL: Record<string, string> = {
  general: "通用",
  speech: "语音",
  embodied: "具身",
  tabular: "表格",
  ocr: "OCR",
  driving: "驾驶",
  mt: "翻译",
};
