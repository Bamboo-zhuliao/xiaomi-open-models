import type { Model } from "../types";
import { rowToneVar, toneInkClass } from "../lib/license";

export function ModelIndex({
  models,
  onOpen,
}: {
  models: Model[];
  onOpen: (m: Model) => void;
}) {
  return (
    <table className="index">
      <colgroup>
        <col style={{ width: "31%" }} />
        <col style={{ width: "18%" }} />
        <col className="col-params" style={{ width: "19%" }} />
        <col className="col-vram" style={{ width: "18%" }} />
        <col style={{ width: "5%" }} />
        <col style={{ width: "12%" }} />
        <col className="col-risk" style={{ width: "7%" }} />
      </colgroup>
      <thead>
        <tr>
          <th>型号 / 组织</th>
          <th>系列</th>
          <th className="col-params">规模</th>
          <th className="col-vram">显存估算</th>
          <th>档</th>
          <th>许可</th>
          <th className="col-risk" style={{ textAlign: "right" }}>
            风险
          </th>
        </tr>
      </thead>
      <tbody>
        {models.map((m) => (
          <tr
            key={m.model_id}
            tabIndex={0}
            role="button"
            aria-label={`查看 ${m.display_name} 详情`}
            style={{ ["--row-sev" as string]: rowToneVar(m.license) }}
            onClick={() => onOpen(m)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpen(m);
              }
            }}
          >
            <td className="cell-name">
              <div className="cell-name-name">{m.display_name}</div>
              <div className="cell-name-org">{m.org}</div>
            </td>
            <td className="cell-mono">{m.family}</td>
            <td className="cell-mono col-params">{m.params}</td>
            <td className="cell-mono col-vram">{m.vram_estimate}</td>
            <td className="cell-tier" data-tier={m.usability_tier}>
              {m.usability_tier}
            </td>
            <td>
              <span className={`cell-lic ${toneInkClass(m.license)}`}>
                <span className="cell-lic-dot" aria-hidden="true" />
                {m.license}
              </span>
            </td>
            <td className="cell-risk" data-has={m.risks.length > 0 ? "1" : "0"}>
              {m.risks.length > 0 ? `${m.risks.length} 项` : "—"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function IndexEmpty({ onReset }: { onReset: () => void }) {
  return (
    <div className="index-empty">
      <div className="index-empty-mark">[ 0 ]</div>
      <p className="t-body-sm" style={{ marginBottom: 16 }}>
        当前筛选条件下没有记录。放宽条件，或清空检索词。
      </p>
      <button className="filter-reset" onClick={onReset}>
        重置全部筛选
      </button>
    </div>
  );
}
