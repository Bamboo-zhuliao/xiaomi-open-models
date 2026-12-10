import type { LicenseId, Model } from "../types";
import { licenseTone } from "../lib/license";

const TONE_COLOR: Record<string, string> = {
  ok: "var(--mi-green)",
  ban: "var(--mi-red)",
  api: "var(--mi-amber)",
  unknown: "var(--mi-text-tertiary)",
};

const ORDER: LicenseId[] = ["MIT", "Apache-2.0", "platform-tos", "CC-BY-NC-4.0", "unverified"];

const DESC: Record<string, string> = {
  MIT: "最宽松。保留版权声明即可商用、可闭源衍生。",
  "Apache-2.0": "可商用、可闭源衍生，含专利授权条款，需保留 NOTICE。",
  "platform-tos": "无公开权重，只能通过平台 API 调用，受服务条款与计费约束。",
  "CC-BY-NC-4.0": "禁止商用。仅限研究/非商业用途，商用需另行谈判授权。",
  unverified: "一手源未核实。不得据此做商用判断，必须先查模型卡。",
};

export function LicenseSection({ models }: { models: Model[] }) {
  const counts = new Map<string, number>();
  for (const m of models) counts.set(m.license, (counts.get(m.license) ?? 0) + 1);
  const total = models.length;

  return (
    <section className="section section-tinted" id="licenses">
      <div className="container">
        <div className="section-head">
          <h2>许可不是统一的，是分散的</h2>
          <p>
            任何「小米开源 = 某个许可」的说法都是错的。下图是 {total} 个已核验型号的实际分布——
            这份分布本身就是这个项目存在的最大理由。
          </p>
        </div>
        <div className="legend-grid">
          {ORDER.map((lic) => {
            const n = counts.get(lic) ?? 0;
            const tone = licenseTone(lic as LicenseId);
            return (
              <div className="legend-card" key={lic}>
                <div className="legend-count" style={{ color: TONE_COLOR[tone] }}>
                  {n}
                </div>
                <div className="legend-name">{lic}</div>
                <div className="legend-desc">{DESC[lic]}</div>
                <div
                  className="legend-bar"
                  style={{
                    width: `${Math.max(4, (n / total) * 100)}%`,
                    background: TONE_COLOR[tone],
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Traps() {
  return (
    <section className="section" id="traps">
      <div className="container">
        <div className="section-head">
          <h2>三个真实的坑</h2>
          <p>都是踩过才知道的。写在这里，是为了不让别人再踩一遍。</p>
        </div>
        <div className="traps">
          <article className="trap">
            <h4>MiMo 语言线是 MIT，不是 Apache-2.0</h4>
            <p>
              MiMo-7B、V2-Flash、V2.5、V2.5-Pro、V2.5-ASR、V2.6-Pro-RL、V2.6-Flash-RL、
              V2.6-Distill-Qwen-9B、V2L、Audio 全线是 <code>MIT</code>。
              而 <code>U0 / U1 / TabLDM / MiDashengLM</code> 才是 <code>Apache-2.0</code>。
              两者都宽松，但不要张冠李戴——合规材料要按实际许可写。
            </p>
          </article>
          <article className="trap">
            <h4>ControlFoley 代码可商用，权重不行</h4>
            <p>
              代码是 <code>Apache-2.0</code>，但<b>权重是 CC BY-NC 4.0</b>。以权重许可为准，
              <b>商用禁止</b>，需另行谈判授权。看到「Apache-2.0」就以为能商用，是最常见的误判。
            </p>
          </article>
          <article className="trap">
            <h4>没核实到的，就写没核实</h4>
            <p>
              8 个型号（OCR-0、CocktailASR-1、Dasheng 族、CED、lens-0 等）许可未见一手声明，
              一律标 <code>unverified</code>。它们可能没问题，但在拿到模型卡之前不能商用决策。
              <b>宁可留白，不编数据。</b>
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
