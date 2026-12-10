import { useMemo, useState } from "react";
import dataset from "../models.json";
import type { Dataset, Model } from "./types";
import { Footer, Header, Hero } from "./components/Chrome";
import { FilterBar, ModelCard, ModelModal, EMPTY_FILTERS, type Filters } from "./components/Selector";
import { LicenseSection, Traps } from "./components/Insight";

const data = dataset as unknown as Dataset;

function matches(m: Model, f: Filters): boolean {
  if (f.domain && m.domain !== f.domain) return false;
  if (f.deploy && m.deploy !== f.deploy) return false;
  if (f.tier && m.usability_tier !== f.tier) return false;
  if (f.source && m.source !== f.source) return false;
  if (f.commercial) {
    if (f.commercial === "yes" && m.commercial_use !== "yes") return false;
    if (f.commercial === "no" && m.commercial_use !== "no") return false;
    if (f.commercial === "unknown" && m.commercial_use !== "unknown") return false;
  }
  if (f.q.trim()) {
    const q = f.q.trim().toLowerCase();
    const hay = [
      m.model_id,
      m.display_name,
      m.org,
      m.family,
      m.capability,
      m.params,
      m.license,
      ...m.variants,
    ]
      .join(" ")
      .toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

const TIER_RANK: Record<string, number> = { A: 0, B: 1, C: 2, D: 3, E: 4 };

export default function App() {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [active, setActive] = useState<Model | null>(null);

  const results = useMemo(() => {
    return data.models
      .filter((m) => matches(m, filters))
      .sort((a, b) => TIER_RANK[a.usability_tier] - TIER_RANK[b.usability_tier]);
  }, [filters]);

  return (
    <>
      <Header />
      <main>
        <Hero count={data.models.length} verifiedOn={data.meta.generated_on} />

        <section className="section" id="selector">
          <div className="container">
            <div className="section-head">
              <h2>选型器</h2>
              <p>
                按能力领域、显存/部署形态、商用要求、可用性分档筛选。
                默认按可用性排序——A 档是「拿起来就能跑」的主链路。
              </p>
            </div>

            <FilterBar
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(EMPTY_FILTERS)}
            />

            <div className="filter-meta">
              <span>
                共 <b>{results.length}</b> / {data.models.length} 个型号
              </span>
              <span>点击卡片查看详情、风险与一手来源</span>
            </div>

            <div className="grid">
              {results.length === 0 ? (
                <div className="empty">
                  <div className="empty-icon">⌀</div>
                  <p>没有匹配的型号。试着放宽筛选条件。</p>
                </div>
              ) : (
                results.map((m) => (
                  <ModelCard key={m.model_id} model={m} onOpen={() => setActive(m)} />
                ))
              )}
            </div>
          </div>
        </section>

        <LicenseSection models={data.models} />
        <Traps />
      </main>

      <Footer version={data.meta.version} generated={data.meta.generated_on} />

      {active && <ModelModal model={active} onClose={() => setActive(null)} />}
    </>
  );
}
