import type { Model } from "../types";
import {
  commercialLabel,
  DEPLOY_LABEL,
  DOMAIN_LABEL,
  licenseBadgeClass,
  licenseBody,
  licenseBannerClass,
  licenseHeadline,
  ROUTE_LABEL,
  SOURCE_LABEL,
  tierClass,
} from "../lib/license";

export interface Filters {
  domain: string;
  deploy: string;
  commercial: string;
  tier: string;
  source: string;
  q: string;
}

export const EMPTY_FILTERS: Filters = {
  domain: "",
  deploy: "",
  commercial: "",
  tier: "",
  source: "",
  q: "",
};

function Field(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
}) {
  return (
    <div className="field">
      <label>{props.label}</label>
      <select value={props.value} onChange={(e) => props.onChange(e.target.value)}>
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function FilterBar({
  filters,
  onChange,
  onReset,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  onReset: () => void;
}) {
  const set = (k: keyof Filters) => (v: string) => onChange({ ...filters, [k]: v });

  return (
    <>
      <div className="filters">
        <Field
          label="能力领域"
          value={filters.domain}
          onChange={set("domain")}
          options={[
            { value: "", label: "全部领域" },
            ...Object.entries(DOMAIN_LABEL).map(([v, l]) => ({ value: v, label: l })),
          ]}
        />
        <Field
          label="部署方式"
          value={filters.deploy}
          onChange={set("deploy")}
          options={[
            { value: "", label: "全部方式" },
            ...Object.entries(DEPLOY_LABEL).map(([v, l]) => ({ value: v, label: l })),
          ]}
        />
        <Field
          label="商用要求"
          value={filters.commercial}
          onChange={set("commercial")}
          options={[
            { value: "", label: "不限" },
            { value: "yes", label: "必须可商用" },
            { value: "no", label: "仅看禁止商用" },
            { value: "unknown", label: "仅看待核实" },
          ]}
        />
        <Field
          label="可用性分档"
          value={filters.tier}
          onChange={set("tier")}
          options={[
            { value: "", label: "全部分档" },
            { value: "A", label: "A · 可自部署主链路" },
            { value: "B", label: "B · 可自部署工具箱" },
            { value: "C", label: "C · API 商品" },
            { value: "D", label: "D · 垂直/实验室" },
            { value: "E", label: "E · 授权受限" },
          ]}
        />
        <Field
          label="权重可得性"
          value={filters.source}
          onChange={set("source")}
          options={[
            { value: "", label: "全部" },
            ...Object.entries(SOURCE_LABEL).map(([v, l]) => ({ value: v, label: l })),
          ]}
        />
        <div className="field">
          <label>搜索</label>
          <input
            type="search"
            placeholder="型号 / 组织 / 能力…"
            value={filters.q}
            onChange={(e) => set("q")(e.target.value)}
          />
        </div>
      </div>
      <div className="filter-meta">
        <button className="reset-btn" onClick={onReset}>
          重置全部筛选
        </button>
      </div>
    </>
  );
}

export function ModelCard({ model, onOpen }: { model: Model; onOpen: () => void }) {
  return (
    <button className="card" onClick={onOpen} type="button">
      <div className="card-badges">
        <span className={licenseBadgeClass(model.license)}>{model.license}</span>
        <span className={tierClass(model.usability_tier)}>档 {model.usability_tier}</span>
      </div>
      <h3>{model.display_name}</h3>
      <div className="card-org">
        {model.org} · {model.family}
      </div>
      <p className="card-cap">{model.capability}</p>
      <div className="card-specs">
        <div>
          <div className="spec-k">规模</div>
          <div className="spec-v">{model.params}</div>
        </div>
        <div>
          <div className="spec-k">显存（估算）</div>
          <div className="spec-v">{model.vram_estimate}</div>
        </div>
      </div>
      <div className="card-foot">
        <span className="card-link">查看详情 →</span>
        {model.risks.length > 0 && <span className="risk-dot">{model.risks.length} 项风险</span>}
      </div>
    </button>
  );
}

export function ModelModal({ model, onClose }: { model: Model; onClose: () => void }) {
  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={model.display_name}>
        <div className="modal-head">
          <div>
            <div className="card-badges" style={{ marginBottom: 10 }}>
              <span className={licenseBadgeClass(model.license)}>{model.license}</span>
              <span className={tierClass(model.usability_tier)}>档 {model.usability_tier}</span>
            </div>
            <h3>{model.display_name}</h3>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="关闭">
            ×
          </button>
        </div>

        <div className="modal-body">
          <div className={licenseBannerClass(model.license)}>
            <strong>{licenseHeadline(model.license)}</strong>
            {licenseBody(model)}
          </div>

          <dl className="kv">
            <dt>发布组织</dt>
            <dd>{model.org}</dd>
            <dt>系列</dt>
            <dd>{model.family}</dd>
            <dt>规模</dt>
            <dd>{model.params}</dd>
            <dt>能力</dt>
            <dd>{model.capability}</dd>
            {model.variants.length > 0 && (
              <>
                <dt>归并变体</dt>
                <dd>{model.variants.join(" / ")}</dd>
              </>
            )}
            <dt>领域</dt>
            <dd>{DOMAIN_LABEL[model.domain] ?? model.domain}</dd>
            <dt>权重可得</dt>
            <dd>{SOURCE_LABEL[model.source] ?? model.source}</dd>
            <dt>能否商用</dt>
            <dd>{commercialLabel(model.commercial_use)}</dd>
            <dt>部署形态</dt>
            <dd>{DEPLOY_LABEL[model.deploy] ?? model.deploy}</dd>
            <dt>显存估算</dt>
            <dd>{model.vram_estimate}</dd>
            <dt>推理栈</dt>
            <dd>{model.inference_stack}</dd>
            <dt>产品路由</dt>
            <dd>{ROUTE_LABEL[model.product_route] ?? model.product_route}</dd>
            <dt>置信度</dt>
            <dd>{model.confidence}</dd>
            <dt>核验日期</dt>
            <dd>{model.verified_on}</dd>
          </dl>

          {model.risks.length > 0 && (
            <>
              <p className="block-title">已知风险</p>
              <ul className="risk-list">
                {model.risks.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </>
          )}

          <p className="block-title">来源（可回溯）</p>
          <ul className="source-list">
            {model.sources.map((s) => (
              <li key={s}>
                <a href={s} target="_blank" rel="noreferrer">
                  {s}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
