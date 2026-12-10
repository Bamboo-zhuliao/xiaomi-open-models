/* ── 报头 ───────────────────────────────────────────────── */

export type ViewId = "atlas" | "compliance" | "cost";

export const VIEWS: Array<{ id: ViewId; label: string }> = [
  { id: "atlas", label: "图谱" },
  { id: "compliance", label: "合规" },
  { id: "cost", label: "成本" },
];

export function Masthead({
  theme,
  onToggleTheme,
  view,
  onView,
}: {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  view: ViewId;
  onView: (v: ViewId) => void;
}) {
  return (
    <header className="masthead">
      <div className="shell masthead-in">
        <a className="wordmark" href="#top" onClick={() => onView("atlas")}>
          <span className="wordmark-mark" aria-hidden="true" />
          <span className="t-tag wordmark-text">XIAOMI OPEN MODEL ATLAS</span>
        </a>
        <nav className="masthead-nav" aria-label="仪器切换">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              className={`t-label nav-tab${view === v.id ? " is-on" : ""}`}
              aria-current={view === v.id ? "page" : undefined}
              onClick={() => onView(v.id)}
            >
              {v.label}
            </button>
          ))}
          <a
            className="t-label nav-link"
            href="https://github.com/Bamboo-zhuliao/xiaomi-open-models"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <button
            className="theme-toggle t-tag"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "切换到亮色" : "切换到暗色"}
          >
            {theme === "dark" ? "DARK" : "LIGHT"}
          </button>
        </nav>
      </div>
    </header>
  );
}

/* ── Hero ───────────────────────────────────────────────── */

export function Hero({
  count,
  verifiedOn,
}: {
  count: number;
  verifiedOn: string;
}) {
  return (
    <section className="shell hero" id="top">
      <p className="t-label hero-eyebrow">
        可部署性与许可鉴证 · VERIFIED AGAINST FIRST-PARTY SOURCES
      </p>

      <h1 className="t-display hero-title">
        哪些小米模型真的
        <br />
        能跑起来、能商用？
      </h1>

      <div className="hero-lede">
        <p className="t-lede">
          模型越多，选择越困难。这份图谱只回答一件事——每个型号的权重能不能拿、许可允不允许商用、
          要多少显存、跑在什么栈上。逐条核验，可回溯到一手来源。宁可留白，不编数据。
        </p>
        <p className="t-label hero-annot">
          本页共 {count} 条记录 · 每条附一手来源链接
        </p>
      </div>

      <div className="stat-strip">
        <div className="stat-item">
          <div className="stat-value">{count}</div>
          <div className="t-label stat-key">已核验型号</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">5</div>
          <div className="t-label stat-key">可用性分档</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">3</div>
          <div className="t-label stat-key">已知许可陷阱</div>
        </div>
        <div className="stat-item">
          <div className="stat-value" style={{ fontSize: "var(--fs-h3)", letterSpacing: 0 }}>
            {verifiedOn}
          </div>
          <div className="t-label stat-key">核验日期</div>
        </div>
      </div>
    </section>
  );
}

/* ── 版本记 ─────────────────────────────────────────────── */

export function Colophon({ version, generated }: { version: string; generated: string }) {
  return (
    <footer className="shell colophon">
      <div className="colophon-grid">
        <div className="colophon-col">
          <span className="t-label">关于这份图谱</span>
          <p>
            全部数据来自 Hugging Face 模型卡、GitHub 官方仓、arXiv、
            <br />
            MiMo 开放平台等公开源交叉核验。不含任何内部资料，
            <br />
            与小米及其关联组织无隶属或背书关系。
          </p>
        </div>
        <div className="colophon-col">
          <span className="t-label">数据</span>
          <a
            href="https://github.com/Bamboo-zhuliao/xiaomi-open-models/blob/main/models.json"
            target="_blank"
            rel="noreferrer"
          >
            models.json
          </a>
          <a
            href="https://github.com/Bamboo-zhuliao/xiaomi-open-models/blob/main/README.md"
            target="_blank"
            rel="noreferrer"
          >
            字段说明
          </a>
          <a
            href="https://github.com/Bamboo-zhuliao/xiaomi-open-models/blob/main/validate.py"
            target="_blank"
            rel="noreferrer"
          >
            validate.py
          </a>
        </div>
        <div className="colophon-col">
          <span className="t-label">许可</span>
          <p>数据 CC BY 4.0</p>
          <p>代码 MIT</p>
          <p>被收录模型的许可以各自字段为准</p>
        </div>
      </div>
      <p className="colophon-fine">
        v{version} · 数据生成于 {generated} · 快照，不承诺持续追踪。
        商用决策前必须回到 Hugging Face / GitHub 模型卡复核。
        显存为估算量级，不是实测。license 为 unverified 的记录不得据此做商用判断。
      </p>
    </footer>
  );
}
