import type { LicenseId, Model } from "../types";
import { tone } from "../lib/license";

const ORDER: LicenseId[] = ["MIT", "Apache-2.0", "platform-tos", "CC-BY-NC-4.0", "unverified"];

const DESC: Record<string, string> = {
  MIT: "最宽松。保留版权声明即可商用、可闭源衍生。",
  "Apache-2.0": "可商用、可闭源衍生，含专利授权条款，需保留 NOTICE。",
  "platform-tos": "无公开权重，只能通过平台 API 调用，受服务条款与计费约束。",
  "CC-BY-NC-4.0": "禁止商用。仅限研究/非商业用途，商用需另行谈判授权。",
  unverified: "一手源未核实。不得据此做商用判断，必须先查模型卡。",
};

const TONE_CLASS: Record<string, string> = {
  ok: "lic-ok",
  warn: "lic-warn",
  danger: "lic-danger",
  unknown: "lic-unknown",
};

export function LicenseCensus({ models }: { models: Model[] }) {
  const counts = new Map<string, number>();
  for (const m of models) counts.set(m.license, (counts.get(m.license) ?? 0) + 1);
  const total = models.length;

  return (
    <>
      <div className="census-bar" role="img" aria-label="许可分布普查条">
        {ORDER.map((lic) => {
          const n = counts.get(lic) ?? 0;
          if (n === 0) return null;
          return (
            <div
              key={lic}
              className="census-seg"
              data-tone={tone(lic as LicenseId)}
              style={{ width: `${(n / total) * 100}%` }}
              title={`${lic} × ${n}`}
            />
          );
        })}
      </div>

      <table className="census-legend">
        <thead>
          <tr>
            <th style={{ width: "22%" }}>许可</th>
            <th style={{ width: "10%" }}>数量</th>
            <th>释义</th>
          </tr>
        </thead>
        <tbody>
          {ORDER.map((lic) => {
            const n = counts.get(lic) ?? 0;
            return (
              <tr key={lic}>
                <td className="c-lic">
                  <span className={`lic-mark ${TONE_CLASS[tone(lic as LicenseId)]}`}>{lic}</span>
                </td>
                <td className="c-n">{n}</td>
                <td className="c-d">{DESC[lic]}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}

export function TrapsNotes() {
  return (
    <div className="annotations">
      <article className="annotation">
        <div className="annotation-n">01</div>
        <div>
          <h3 className="t-h2 annotation-t">MiMo 语言线是 MIT，不是 Apache-2.0</h3>
          <p className="t-body annotation-b">
            MiMo-7B、V2-Flash、V2.5、V2.5-Pro、V2.5-ASR、V2.6-Pro-RL、V2.6-Flash-RL、
            V2.6-Distill-Qwen-9B、V2L、Audio 全线是 <code>MIT</code>。
            而 <code>U0 / U1 / TabLDM / MiDashengLM</code> 才是 <code>Apache-2.0</code>。
            两者都宽松，但<b>不要张冠李戴</b>——合规材料要按实际许可写。
          </p>
        </div>
      </article>

      <article className="annotation">
        <div className="annotation-n">02</div>
        <div>
          <h3 className="t-h2 annotation-t">ControlFoley 代码可商用，权重不行</h3>
          <p className="t-body annotation-b">
            代码是 <code>Apache-2.0</code>，但<b>权重是 CC BY-NC 4.0</b>。以权重许可为准，
            <b>商用禁止</b>，需另行谈判授权。看到「Apache-2.0」就以为能商用，是最常见的误判。
          </p>
        </div>
      </article>

      <article className="annotation">
        <div className="annotation-n">03</div>
        <div>
          <h3 className="t-h2 annotation-t">没核实到的，就写没核实</h3>
          <p className="t-body annotation-b">
            8 个型号（OCR-0、CocktailASR-1、Dasheng 族、CED、lens-0 等）许可未见一手声明，
            一律标 <code>unverified</code>。它们可能没问题，但在拿到模型卡之前不能商用决策。
            <b>宁可留白，不编数据。</b>
          </p>
        </div>
      </article>
    </div>
  );
}
