import { useEffect } from "react";
import type { Model } from "../types";
import {
  COMMERCIAL_LABEL,
  DEPLOY_LABEL,
  DOMAIN_LABEL,
  ROUTE_LABEL,
  SOURCE_LABEL,
  tone,
  verdictBody,
  verdictTitle,
} from "../lib/license";

export function DetailDrawer({ model, onClose }: { model: Model; onClose: () => void }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <>
      <div className="drawer-scrim" onClick={onClose} role="presentation" />
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`${model.display_name} 详情`}
      >
        <div className="drawer-verdict" data-tone={tone(model.license)}>
          <div className="drawer-verdict-k">LICENSE VERDICT</div>
          <div className="drawer-verdict-t">{verdictTitle(model.license)}</div>
          <div className="drawer-verdict-b">{verdictBody(model)}</div>
        </div>

        <div className="drawer-head">
          <div className="drawer-head-main">
            <h2 className="t-h2">{model.display_name}</h2>
            <p className="t-label" style={{ marginTop: 8 }}>
              {model.org} · {model.family}
            </p>
          </div>
          <button className="drawer-close" onClick={onClose} aria-label="关闭">
            ×
          </button>
        </div>

        <div className="drawer-body">
          <section className="drawer-sec">
            <span className="t-label">著录 / DESCRIPTION</span>
            <dl className="deflist">
              <dt>规模</dt>
              <dd>{model.params}</dd>
              <dt>能力</dt>
              <dd>{model.capability}</dd>
              {model.variants.length > 0 && (
                <>
                  <dt>变体</dt>
                  <dd>{model.variants.join(" / ")}</dd>
                </>
              )}
              <dt>领域</dt>
              <dd>{DOMAIN_LABEL[model.domain] ?? model.domain}</dd>
            </dl>
          </section>

          <section className="drawer-sec">
            <span className="t-label">可得性与部署 / AVAILABILITY</span>
            <dl className="deflist">
              <dt>权重可得</dt>
              <dd>{SOURCE_LABEL[model.source] ?? model.source}</dd>
              <dt>能否商用</dt>
              <dd>{COMMERCIAL_LABEL[model.commercial_use]}</dd>
              <dt>部署形态</dt>
              <dd>{DEPLOY_LABEL[model.deploy] ?? model.deploy}</dd>
              <dt>显存估算</dt>
              <dd>{model.vram_estimate}</dd>
              <dt>推理栈</dt>
              <dd>{model.inference_stack}</dd>
              <dt>产品路由</dt>
              <dd>{ROUTE_LABEL[model.product_route] ?? model.product_route}</dd>
            </dl>
          </section>

          <section className="drawer-sec">
            <span className="t-label">核验状态 / PROVENANCE</span>
            <dl className="deflist">
              <dt>许可</dt>
              <dd>{model.license}</dd>
              <dt>置信度</dt>
              <dd>{model.confidence}</dd>
              <dt>核验日期</dt>
              <dd>{model.verified_on}</dd>
            </dl>
          </section>

          {model.risks.length > 0 && (
            <section className="drawer-sec">
              <span className="t-label">已知风险 / RISKS</span>
              <ol className="notes">
                {model.risks.map((r, i) => (
                  <li className="note" key={r}>
                    <span className="note-n">{String(i + 1).padStart(2, "0")}</span>
                    <span className="note-b">{r}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section className="drawer-sec">
            <span className="t-label">来源 / SOURCES</span>
            <ol className="biblio">
              {model.sources.map((s) => (
                <li key={s}>
                  <a href={s} target="_blank" rel="noreferrer">
                    {s}
                  </a>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </aside>
    </>
  );
}
