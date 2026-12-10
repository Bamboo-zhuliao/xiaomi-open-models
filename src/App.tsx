import { useEffect, useMemo, useState } from "react";
import dataset from "../models.json";
import type { Dataset, Model } from "./types";
import { Colophon, Hero, Masthead, type ViewId } from "./components/Chrome";
import { FilterBar, EMPTY_FILTERS, type Filters } from "./components/FilterBar";
import { IndexEmpty, ModelIndex } from "./components/ModelIndex";
import { DetailDrawer } from "./components/DetailDrawer";
import { LicenseCensus, TrapsNotes } from "./components/Census";
import { Compliance } from "./components/Compliance";
import { CostEstimator } from "./components/CostEstimator";
import { TIER_RANK } from "./lib/license";

const data = dataset as unknown as Dataset;

function matches(m: Model, f: Filters): boolean {
  if (f.domain && m.domain !== f.domain) return false;
  if (f.deploy && m.deploy !== f.deploy) return false;
  if (f.tier && m.usability_tier !== f.tier) return false;
  if (f.source && m.source !== f.source) return false;
  if (f.commercial && m.commercial_use !== f.commercial) return false;
  if (f.q.trim()) {
    const q = f.q.trim().toLowerCase();
    const hay = [m.model_id, m.display_name, m.org, m.family, m.capability, m.params, m.license, ...m.variants]
      .join(" ")
      .toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

type Theme = "light" | "dark";

function initialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem("atlas-theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function initialView(): ViewId {
  if (typeof window === "undefined") return "atlas";
  const h = window.location.hash.replace("#", "");
  return h === "compliance" || h === "cost" ? (h as ViewId) : "atlas";
}

export default function App() {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [active, setActive] = useState<Model | null>(null);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [view, setView] = useState<ViewId>(initialView);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("atlas-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (view === "atlas") {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    } else {
      window.history.replaceState(null, "", "#" + view);
    }
  }, [view]);

  const results = useMemo(
    () =>
      data.models
        .filter((m) => matches(m, filters))
        .sort((a, b) => TIER_RANK[a.usability_tier] - TIER_RANK[b.usability_tier]),
    [filters],
  );

  return (
    <>
      <Masthead
        theme={theme}
        onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
        view={view}
        onView={setView}
      />

      <main>
        <div className="view" hidden={view !== "atlas"}>
          <Hero count={data.models.length} verifiedOn={data.meta.generated_on} />

          <div id="index">
            <FilterBar
              filters={filters}
              shown={results.length}
              total={data.models.length}
              onChange={setFilters}
              onReset={() => setFilters(EMPTY_FILTERS)}
            />
            <div className="shell" style={{ paddingBlock: 0 }}>
              {results.length === 0 ? (
                <IndexEmpty onReset={() => setFilters(EMPTY_FILTERS)} />
              ) : (
                <ModelIndex models={results} onOpen={setActive} />
              )}
            </div>
          </div>

          <section className="shell section" id="census">
            <div className="section-head">
              <span className="t-label">CENSUS</span>
              <h2 className="t-h1">许可不是统一的，是分散的</h2>
            </div>
            <p className="t-lede" style={{ marginBottom: 32 }}>
              任何「小米开源 = 某个许可」的说法都是错的。下图是 {data.models.length} 个已核验型号的实际分布——
              这份分布本身就是这个项目存在的最大理由。
            </p>
            <LicenseCensus models={data.models} />
          </section>

          <section className="shell section" id="notes">
            <div className="section-head">
              <span className="t-label">MARGINALIA</span>
              <h2 className="t-h1">三个真实的坑</h2>
            </div>
            <p className="t-lede" style={{ marginBottom: 32 }}>
              都是踩过才知道的。写在这里，是为了不让别人再踩一遍。
            </p>
            <TrapsNotes />
          </section>
        </div>

        <div className="view" hidden={view !== "compliance"}>
          <Compliance models={data.models} defaultModelId="controlfoley" />
        </div>

        <div className="view" hidden={view !== "cost"}>
          <CostEstimator />
        </div>
      </main>

      <Colophon version={data.meta.version} generated={data.meta.generated_on} />

      {active && <DetailDrawer model={active} onClose={() => setActive(null)} />}
    </>
  );
}
