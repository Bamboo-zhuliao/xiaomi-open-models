/**
 * 部署成本估算器 —— 计算内核。
 *
 * 纪律：价格、吞吐、利用率全部是**可编辑的假设值**，不是承诺报价。
 * 口径来源：《技术尽调》WP2（GPU 月租量级、API 标价），吞吐为工程估计值。
 * 生产决策必须以厂商报价与自测吞吐替换。
 */

export type GpuClass = "48G" | "80G" | "96G+";

export interface ModelProfile {
  gpuClass: GpuClass;
  minGpus: number;
  /** 单卡/单组输出吞吐（tok/s，聚合值），默认假设，可覆盖 */
  throughput: number;
  note: string;
}

/** 仅收录 A 档（可自部署主链路）。throughput 为估算，需实测替换。 */
export const MODEL_PROFILES: Record<string, ModelProfile> = {
  "mimo-7b": {
    gpuClass: "48G",
    minGpus: 1,
    throughput: 1200,
    note: "~8B bf16，vLLM 原生 MiMoForCausalLM",
  },
  "mimo-vl-7b": {
    gpuClass: "48G",
    minGpus: 1,
    throughput: 800,
    note: "图文理解，VLM 路径吞吐低于纯文本",
  },
  "mimo-audio-7b": {
    gpuClass: "48G",
    minGpus: 1,
    throughput: 600,
    note: "含 Audio tokenizer，双栈开销",
  },
  "mimo-v2.5-asr": {
    gpuClass: "48G",
    minGpus: 1,
    throughput: 1500,
    note: "ASR 流式转写，实测待补",
  },
  "mimo-v2.6-distill-qwen-9b": {
    gpuClass: "48G",
    minGpus: 1,
    throughput: 1000,
    note: "9B 蒸馏，成本敏感场景首选",
  },
  "mimo-v2-flash": {
    gpuClass: "80G",
    minGpus: 8,
    throughput: 2500,
    note: "310B MoE，8×80G TP/EP 聚合吞吐",
  },
  "mimo-v2.5": {
    gpuClass: "80G",
    minGpus: 8,
    throughput: 2200,
    note: "311B MoE，架构同 Flash，vLLM 类待实测",
  },
  "mimo-v2.6-flash-rl": {
    gpuClass: "80G",
    minGpus: 8,
    throughput: 2500,
    note: "旗舰高性价比档",
  },
  "mimo-v2.5-pro": {
    gpuClass: "96G+",
    minGpus: 16,
    throughput: 3500,
    note: "1T MoE，大集群弹性",
  },
  "mimo-v2.6-pro-rl": {
    gpuClass: "96G+",
    minGpus: 16,
    throughput: 3500,
    note: "当前旗舰开源",
  },
};

export interface Assumptions {
  /** 元 / 卡 / 月 */
  gpuPrice: Record<GpuClass, number>;
  /** 元 / 百万 token */
  apiInputPerM: number;
  apiOutputPerM: number;
  /** GPU 利用率 0–1 */
  utilization: number;
  /** 月工作天数 */
  daysPerMonth: number;
}

/**
 * 默认假设 —— 取自《技术尽调》WP2 区间中值，务必询价替换。
 * 48G 级 0.6–1.8 万 · 80G 级 1.5–3.5 万 · 96G+ 2.5–6 万+
 */
export const DEFAULT_ASSUMPTIONS: Assumptions = {
  gpuPrice: {
    "48G": 12000,
    "80G": 25000,
    "96G+": 40000,
  },
  apiInputPerM: 2,
  apiOutputPerM: 6,
  utilization: 0.5,
  daysPerMonth: 30,
};

export interface CostInputs {
  dau: number;
  reqPerUser: number;
  inTokens: number;
  outTokens: number;
  peakFactor: number;
  modelId: string;
}

export interface CostResult {
  dailyRequests: number;
  dailyOutTokens: number;
  dailyInTokens: number;
  monthlyOutTokens: number;
  monthlyInTokens: number;
  peakThroughput: number;
  rawGpusNeeded: number;
  gpusDeployed: number;
  gpuClass: GpuClass;
  monthlySelfHost: number;
  monthlyApi: number;
  selfHostPerKOut: number;
  apiPerKOut: number;
  cheaper: "self" | "api";
  saving: number;
  profile: ModelProfile;
}

export function estimate(input: CostInputs, a: Assumptions): CostResult {
  const profile = MODEL_PROFILES[input.modelId] ?? MODEL_PROFILES["mimo-7b"];

  const dailyRequests = input.dau * input.reqPerUser;
  const dailyOutTokens = dailyRequests * input.outTokens;
  const dailyInTokens = dailyRequests * input.inTokens;
  const monthlyOutTokens = dailyOutTokens * a.daysPerMonth;
  const monthlyInTokens = dailyInTokens * a.daysPerMonth;

  // 峰值吞吐：把日均输出 token 压到秒，再乘峰值倍数
  const peakThroughput = (dailyOutTokens / 86400) * input.peakFactor;

  const perGpu = profile.throughput * a.utilization;
  const rawGpusNeeded = perGpu > 0 ? Math.ceil(peakThroughput / perGpu) : 0;
  // 按最小张量并行粒度向上取整
  const units = Math.max(1, Math.ceil(rawGpusNeeded / profile.minGpus));
  const gpusDeployed = units * profile.minGpus;

  const monthlySelfHost = gpusDeployed * a.gpuPrice[profile.gpuClass];

  const monthlyApi =
    (monthlyInTokens / 1_000_000) * a.apiInputPerM +
    (monthlyOutTokens / 1_000_000) * a.apiOutputPerM;

  const kOut = monthlyOutTokens / 1000;
  const selfHostPerKOut = kOut > 0 ? monthlySelfHost / kOut : 0;
  const apiPerKOut = kOut > 0 ? monthlyApi / kOut : 0;

  const cheaper = monthlySelfHost <= monthlyApi ? "self" : "api";
  const saving = Math.abs(monthlySelfHost - monthlyApi);

  return {
    dailyRequests,
    dailyOutTokens,
    dailyInTokens,
    monthlyOutTokens,
    monthlyInTokens,
    peakThroughput,
    rawGpusNeeded,
    gpusDeployed,
    gpuClass: profile.gpuClass,
    monthlySelfHost,
    monthlyApi,
    selfHostPerKOut,
    apiPerKOut,
    cheaper,
    saving,
    profile,
  };
}

export function fmt(n: number): string {
  if (!isFinite(n)) return "—";
  const abs = Math.abs(n);
  if (abs >= 100_000_000) return (n / 100_000_000).toFixed(2) + " 亿";
  if (abs >= 10_000) return (n / 10_000).toFixed(2) + " 万";
  if (abs >= 1000) return n.toLocaleString("zh-CN", { maximumFractionDigits: 0 });
  if (abs >= 10) return n.toFixed(0);
  return n.toFixed(2);
}

export function fmtYuan(n: number): string {
  return "¥" + fmt(n);
}
