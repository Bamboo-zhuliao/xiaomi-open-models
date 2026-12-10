import { useMemo, useState } from "react";
import type { Model } from "../types";
import {
  evaluate,
  summaryLine,
  USAGES,
  verdictTone,
  type Usage,
} from "../lib/compliance";

export function Compliance({
  models,
  defaultModelId,
}: {
  models: Model[];
  defaultModelId: string;
}) {
  const [modelId, setModelId] = useState(defaultModelId);
  const [usage, setUsage] = useState<Usage>("saas");

  const model = useMemo(
    () => models.find((m) => m.model_id === modelId) ?? models[0],
    [models, modelId],
  );
  const result = useMemo(() => evaluate(model, usage), [model, usage]);
  const tone = verdictTone(result.verdict);

  return (
    <section className="shell section" id="compliance">
      <div className="section-head">
        <span className="t-label">INSTRUMENT 02</span>
        <h2 className="t-h1">许可合规速查</h2>
      </div>
      <p className="t-lede" style={{ marginBottom: 32 }}>
        输入「型号 × 用途」，输出能不能用、必须保留什么、有什么坑。
        判定口径严格取自每个型号的一手许可声明，不做超出来源的推断——
        <b>许可未核实的一律不出商用结论</b>。
      </p>

      <div className="instrument">
        <div className="instrument-controls">
          <div className="field">
            <label className="t-label field-label" htmlFor="cp-model">
              型号
            </label>
            <div className="field-select-wrap">
              <select
                id="cp-model"
                className="field-select"
                value={modelId}
                onChange={(e) => setModelId(e.target.value)}
              >
                {models.map((m) => (
                  <option key={m.model_id} value={m.model_id}>
                    {m.display_name}　·　{m.license}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <fieldset className="usage-set">
            <legend className="t-label field-label">用途</legend>
            <div className="usage-grid">
              {USAGES.map((u) => (
                <label
                  key={u.id}
                  className={`usage-opt${usage === u.id ? " is-on" : ""}`}
                >
                  <input
                    type="radio"
                    name="usage"
                    value={u.id}
                    checked={usage === u.id}
                    onChange={() => setUsage(u.id)}
                  />
                  <span className="usage-opt-t">{u.label}</span>
                  <span className="usage-opt-h">{u.hint}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="instrument-result">
          <div className="drawer-verdict" data-tone={tone}>
            <div className="drawer-verdict-k">
              {model.display_name} × {USAGES.find((x) => x.id === usage)?.label}
            </div>
            <div className="drawer-verdict-t">{result.headline}</div>
            <div className="drawer-verdict-b">{result.basis}</div>
          </div>

          <section className="drawer-sec">
            <span className="t-label">必须做的事 / MUST DO</span>
            <ul className="notes">
              {result.mustDo.map((m, i) => (
                <li className="note" key={m}>
                  <span className="note-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="note-b">{m}</span>
                </li>
              ))}
            </ul>
          </section>

          {result.risks.length > 0 && (
            <section className="drawer-sec">
              <span className="t-label">风险与坑 / RISKS</span>
              <ul className="notes">
                {result.risks.map((r, i) => (
                  <li className="note" key={r}>
                    <span className="note-n">{String(i + 1).padStart(2, "0")}</span>
                    <span className="note-b">{r}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="drawer-sec">
            <span className="t-label">依据 / BASIS</span>
            <dl className="deflist">
              <dt>许可</dt>
              <dd>{model.license}</dd>
              <dt>能否商用</dt>
              <dd>{model.commercial_use === "yes" ? "可商用" : model.commercial_use === "no" ? "禁止商用" : model.commercial_use === "with-conditions" ? "受条款约束" : "未确认"}</dd>
              <dt>权重可得</dt>
              <dd>{model.source === "open_weights" ? "公开权重" : model.source === "api_only" ? "仅 API" : "研究代码"}</dd>
              {model.license_note && (
                <>
                  <dt>许可附注</dt>
                  <dd>{model.license_note}</dd>
                </>
              )}
              <dt>核验日期</dt>
              <dd>{model.verified_on}</dd>
            </dl>
          </section>

          <div className="instrument-actions">
            <button className="btn-primary" onClick={() => window.print()}>
              导出合规报告（打印 / PDF）
            </button>
            <p className="t-label" style={{ marginTop: 12 }}>
              本工具给出的是许可条款的机械适用结果，不构成法律意见
            </p>
          </div>
        </div>
      </div>

      <p className="t-label print-only">
        {summaryLine(model, usage)} · 核验日期 {model.verified_on}
      </p>
    </section>
  );
}
