import { useMemo, useState } from "react";
import {
  DEFAULT_ASSUMPTIONS,
  estimate,
  fmt,
  fmtYuan,
  MODEL_PROFILES,
  type Assumptions,
  type GpuClass,
} from "../lib/cost";

function Slider(props: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="slider-row">
      <div className="slider-head">
        <label className="t-label" htmlFor={props.id}>
          {props.label}
        </label>
        <span className="t-data slider-val">
          {fmt(props.value)}
          {props.unit ? ` ${props.unit}` : ""}
        </span>
      </div>
      <input
        id={props.id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
    </div>
  );
}

export function CostEstimator() {
  const [dau, setDau] = useState(5000);
  const [reqPerUser, setReqPerUser] = useState(20);
  const [inTokens, setInTokens] = useState(1200);
  const [outTokens, setOutTokens] = useState(600);
  const [peakFactor, setPeakFactor] = useState(3);
  const [modelId, setModelId] = useState("mimo-v2.6-flash-rl");

  const [a, setA] = useState<Assumptions>({
    ...DEFAULT_ASSUMPTIONS,
    gpuPrice: { ...DEFAULT_ASSUMPTIONS.gpuPrice },
  });

  const r = useMemo(
    () =>
      estimate(
        { dau, reqPerUser, inTokens, outTokens, peakFactor, modelId },
        a,
      ),
    [dau, reqPerUser, inTokens, outTokens, peakFactor, modelId, a],
  );

  const setPrice = (k: GpuClass, v: number) =>
    setA((prev) => ({ ...prev, gpuPrice: { ...prev.gpuPrice, [k]: v } }));

  return (
    <section className="shell section" id="cost">
      <div className="section-head">
        <span className="t-label">INSTRUMENT 03</span>
        <h2 className="t-h1">部署成本估算器</h2>
      </div>
      <p className="t-lede" style={{ marginBottom: 32 }}>
        拖动滑块看自建与调 API 哪个划算。<b>所有价格与吞吐都是可编辑的假设值</b>，
        不是厂商报价——量级取自《技术尽调》WP2 的区间中值，生产决策必须询价与实测替换。
      </p>

      <div className="instrument instrument-cost">
        <div className="instrument-controls">
          <div className="field" style={{ marginBottom: 24 }}>
            <label className="t-label field-label" htmlFor="ct-model">
              模型（A 档 · 可自部署主链路）
            </label>
            <div className="field-select-wrap">
              <select
                id="ct-model"
                className="field-select"
                value={modelId}
                onChange={(e) => setModelId(e.target.value)}
              >
                {Object.entries(MODEL_PROFILES).map(([id, p]) => (
                  <option key={id} value={id}>
                    {id}　·　{p.gpuClass}　×{p.minGpus}
                  </option>
                ))}
              </select>
            </div>
            <p className="t-body-sm" style={{ marginTop: 8 }}>
              {r.profile.note}
            </p>
          </div>

          <Slider id="ct-dau" label="日活用户" value={dau} min={100} max={100000} step={100} onChange={setDau} />
          <Slider id="ct-req" label="人均日请求" value={reqPerUser} min={1} max={200} step={1} unit="次" onChange={setReqPerUser} />
          <Slider id="ct-in" label="平均输入 token" value={inTokens} min={100} max={8000} step={100} onChange={setInTokens} />
          <Slider id="ct-out" label="平均输出 token" value={outTokens} min={50} max={4000} step={50} onChange={setOutTokens} />
          <Slider id="ct-peak" label="峰值并发倍数" value={peakFactor} min={1} max={15} step={1} unit="×" onChange={setPeakFactor} />

          <details className="assume">
            <summary className="t-label">假设值（可编辑，务必询价替换）</summary>
            <div className="assume-grid">
              {(["48G", "80G", "96G+"] as GpuClass[]).map((k) => (
                <div className="field" key={k}>
                  <label className="t-label field-label" htmlFor={`p-${k}`}>
                    {k} 级 · 元/卡/月
                  </label>
                  <input
                    id={`p-${k}`}
                    className="field-input"
                    type="number"
                    value={a.gpuPrice[k]}
                    onChange={(e) => setPrice(k, Number(e.target.value))}
                  />
                </div>
              ))}
              <div className="field">
                <label className="t-label field-label" htmlFor="p-api-o">
                  API 输出 · 元/百万 token
                </label>
                <input
                  id="p-api-o"
                  className="field-input"
                  type="number"
                  value={a.apiOutputPerM}
                  onChange={(e) => setA({ ...a, apiOutputPerM: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label className="t-label field-label" htmlFor="p-api-i">
                  API 输入 · 元/百万 token
                </label>
                <input
                  id="p-api-i"
                  className="field-input"
                  type="number"
                  value={a.apiInputPerM}
                  onChange={(e) => setA({ ...a, apiInputPerM: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label className="t-label field-label" htmlFor="p-util">
                  GPU 利用率（0–1）
                </label>
                <input
                  id="p-util"
                  className="field-input"
                  type="number"
                  step="0.05"
                  min="0.05"
                  max="0.95"
                  value={a.utilization}
                  onChange={(e) => setA({ ...a, utilization: Number(e.target.value) })}
                />
              </div>
            </div>
          </details>
        </div>

        <div className="instrument-result">
          <div className="cost-verdict">
            <div className="t-label">结论 / VERDICT</div>
            <div className="cost-verdict-t">
              {r.cheaper === "self" ? "自建更省" : "调 API 更省"}
              <span className="cost-verdict-s">
                月省约 {fmtYuan(r.saving)}
              </span>
            </div>
            <p className="t-body-sm">
              按当前假设，自建 {fmtYuan(r.monthlySelfHost)}/月，API {fmtYuan(r.monthlyApi)}/月。
              口径为 {r.gpusDeployed} × {r.gpuClass} 级卡 · 利用率 {Math.round(a.utilization * 100)}%。
            </p>
          </div>

          <section className="drawer-sec">
            <span className="t-label">用量 / VOLUME</span>
            <dl className="deflist">
              <dt>日请求</dt>
              <dd>{fmt(r.dailyRequests)} 次</dd>
              <dt>日输出</dt>
              <dd>{fmt(r.dailyOutTokens)} token</dd>
              <dt>月输出</dt>
              <dd>{fmt(r.monthlyOutTokens)} token</dd>
              <dt>峰值吞吐</dt>
              <dd>{fmt(r.peakThroughput)} tok/s</dd>
            </dl>
          </section>

          <section className="drawer-sec">
            <span className="t-label">自建 / SELF-HOST</span>
            <dl className="deflist">
              <dt>卡型</dt>
              <dd>
                {r.gpuClass} 级 · 最小 {r.profile.minGpus} 卡一组
              </dd>
              <dt>理论卡数</dt>
              <dd>{r.rawGpusNeeded} 张</dd>
              <dt>实际部署</dt>
              <dd>{r.gpusDeployed} 张（按张量并行对齐）</dd>
              <dt>月租金</dt>
              <dd>{fmtYuan(r.monthlySelfHost)}</dd>
              <dt>单位成本</dt>
              <dd>{r.selfHostPerKOut.toFixed(2)} 元 / 千输出 token</dd>
            </dl>
          </section>

          <section className="drawer-sec">
            <span className="t-label">调 API / PLATFORM API</span>
            <dl className="deflist">
              <dt>月成本</dt>
              <dd>{fmtYuan(r.monthlyApi)}</dd>
              <dt>单位成本</dt>
              <dd>{r.apiPerKOut.toFixed(2)} 元 / 千输出 token</dd>
              <dt>代价</dt>
              <dd>
                受限流与调价约束，不能自控 SLA；无权重即无迁移自由度
              </dd>
            </dl>
          </section>

          <p className="t-label" style={{ marginTop: 20 }}>
            免责：本估算仅用于量级判断。GPU 价格为云厂商公开区间中值，吞吐为工程估计，
            均未询价、未实测。单位成本公式：月租金 ÷（月输出 token ÷ 1000）。
          </p>
        </div>
      </div>
    </section>
  );
}
