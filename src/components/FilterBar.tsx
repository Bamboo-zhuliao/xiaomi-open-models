import { DEPLOY_LABEL, DOMAIN_LABEL, SOURCE_LABEL } from "../lib/license";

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
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <div className="field">
      <label className="t-label field-label" htmlFor={props.id}>
        {props.label}
      </label>
      <div className="field-select-wrap">
        <select
          id={props.id}
          className="field-select"
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
        >
          {props.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function FilterBar({
  filters,
  shown,
  total,
  onChange,
  onReset,
}: {
  filters: Filters;
  shown: number;
  total: number;
  onChange: (f: Filters) => void;
  onReset: () => void;
}) {
  const set = (k: keyof Filters) => (v: string) => onChange({ ...filters, [k]: v });
  const dirty = JSON.stringify(filters) !== JSON.stringify(EMPTY_FILTERS);

  return (
    <div className="filters-wrap">
      <div className="shell">
        <div className="filters">
          <Field
            id="f-domain"
            label="领域"
            value={filters.domain}
            onChange={set("domain")}
            options={[
              { value: "", label: "全部领域" },
              ...Object.entries(DOMAIN_LABEL).map(([v, l]) => ({ value: v, label: l })),
            ]}
          />
          <Field
            id="f-deploy"
            label="部署"
            value={filters.deploy}
            onChange={set("deploy")}
            options={[
              { value: "", label: "全部方式" },
              ...Object.entries(DEPLOY_LABEL).map(([v, l]) => ({ value: v, label: l })),
            ]}
          />
          <Field
            id="f-comm"
            label="商用"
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
            id="f-tier"
            label="分档"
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
            id="f-source"
            label="权重"
            value={filters.source}
            onChange={set("source")}
            options={[
              { value: "", label: "全部" },
              ...Object.entries(SOURCE_LABEL).map(([v, l]) => ({ value: v, label: l })),
            ]}
          />
          <div className="field">
            <label className="t-label field-label" htmlFor="f-q">
              检索
            </label>
            <input
              id="f-q"
              className="field-input"
              type="search"
              placeholder="型号 / 组织 / 能力"
              value={filters.q}
              onChange={(e) => set("q")(e.target.value)}
            />
          </div>

          <div className="filter-count">
            <span className="filter-count-num" key={shown}>
              <b>{shown}</b> / {total}
            </span>
            {dirty ? (
              <button className="filter-reset" onClick={onReset}>
                重置
              </button>
            ) : (
              <span className="t-label">全部记录</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
