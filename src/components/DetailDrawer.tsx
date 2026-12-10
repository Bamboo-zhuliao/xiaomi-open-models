import { useEffect, useRef } from "react";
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

const FOCUSABLE =
  'a[href], button:not([disabled]), select, input, textarea, [tabindex]:not([tabindex="-1"])';

export function DetailDrawer({ model, onClose }: { model: Model; onClose: () => void }) {
  const panelRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // 初始焦点进入抽屉
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;

      // 焦点陷阱：Tab 只在抽屉内循环
      const panel = panelRef.current;
      if (!panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null,
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey && (active === first || !panel.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !panel.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
      // 焦点还给触发行
      opener?.focus?.();
    };
  }, [onClose]);

  return (
    <>
      <div className="drawer-scrim" onClick={onClose} role="presentation" />
      <aside
        ref={panelRef}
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
          <button ref={closeRef} className="drawer-close" onClick={onClose} aria-label="关闭">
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
