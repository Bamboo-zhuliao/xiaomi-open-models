import type { CommercialUse, LicenseId, Model } from "../types";

/** 许可语义色阶 —— Severity。仅用于许可状态，禁止挪作装饰。 */
export type Tone = "ok" | "warn" | "danger" | "unknown";

const TONE: Record<LicenseId, Tone> = {
  MIT: "ok",
  "Apache-2.0": "ok",
  "CC-BY-NC-4.0": "danger",
  "platform-tos": "warn",
  unverified: "unknown",
};

const INK: Record<Tone, string> = {
  ok: "lic-ok",
  warn: "lic-warn",
  danger: "lic-danger",
  unknown: "lic-unknown",
};

export function tone(license: LicenseId): Tone {
  return TONE[license] ?? "unknown";
}

export function toneInkClass(license: LicenseId): string {
  return INK[tone(license)];
}

export function rowToneVar(license: LicenseId): string {
  return `var(--sev-${tone(license) === "danger" ? "danger" : tone(license)})`;
}

export function verdictTitle(license: LicenseId): string {
  switch (tone(license)) {
    case "ok":
      return `许可 ${license} · 可商用`;
    case "warn":
      return `许可 ${license} · 受条款约束`;
    case "danger":
      return `许可 ${license} · 禁止商用`;
    default:
      return "许可未核实 · 不得据此决策";
  }
}

export function verdictBody(m: Model): string {
  if (m.license_note) return m.license_note;
  switch (tone(m.license)) {
    case "ok":
      return "保留版权声明即可商用、可闭源衍生。Apache-2.0 另含专利授权条款。";
    case "warn":
      return "无公开权重，只能通过平台 API 调用，受平台服务条款与计费约束。";
    case "danger":
      return "权重禁止商用，仅限研究/非商业用途。商用需另行谈判授权。";
    default:
      return "一手模型卡未核实到许可声明。必须先查模型卡，不得据此做商用判断。";
  }
}

export const COMMERCIAL_LABEL: Record<CommercialUse, string> = {
  yes: "可商用",
  no: "禁止商用",
  "with-conditions": "受条款约束",
  unknown: "未确认",
};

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

export const TIER_RANK: Record<string, number> = { A: 0, B: 1, C: 2, D: 3, E: 4 };
