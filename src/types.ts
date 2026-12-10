export type LicenseId =
  | "MIT"
  | "Apache-2.0"
  | "CC-BY-NC-4.0"
  | "platform-tos"
  | "unverified";

export type SourceKind = "open_weights" | "api_only" | "research_code";
export type DeployMode = "single_gpu" | "multi_gpu" | "api";
export type ProductRoute = "main" | "lab" | "internal-only";
export type Tier = "A" | "B" | "C" | "D" | "E";
export type Confidence = "high" | "medium" | "low";
export type CommercialUse = "yes" | "no" | "with-conditions" | "unknown";

export interface Model {
  model_id: string;
  display_name: string;
  variants: string[];
  org: string;
  family: string;
  params: string;
  capability: string;
  domain: string;
  source: SourceKind;
  license: LicenseId;
  license_note?: string;
  commercial_use: CommercialUse;
  deploy: DeployMode;
  vram_estimate: string;
  inference_stack: string;
  product_route: ProductRoute;
  usability_tier: Tier;
  risks: string[];
  confidence: Confidence;
  sources: string[];
  verified_on: string;
}

export interface Dataset {
  meta: {
    name: string;
    version: string;
    generated_on: string;
    title: string;
    purpose: string;
    method: string;
    disclaimer: string[];
    confidence_levels: Record<string, string>;
  };
  license_legends: Record<
    string,
    { commercial_use: string; share_alike: boolean; must_keep_notice: boolean; note: string }
  >;
  usability_tiers: Record<string, string>;
  models: Model[];
}
