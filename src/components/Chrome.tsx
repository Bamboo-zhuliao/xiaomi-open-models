export function Header() {
  return (
    <header className="nav">
      <div className="container nav-inner">
        <a className="brand" href="#top">
          <span className="brand-mark">米</span>
          <span>小米开源模型图谱</span>
        </a>
        <nav className="nav-links">
          <a href="#selector">选型器</a>
          <a href="#licenses">许可分布</a>
          <a href="#traps">三个坑</a>
          <a
            href="https://github.com/Bamboo-zhuliao/xiaomi-open-models"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </nav>
        <a className="nav-cta" href="#selector">
          开始选型
        </a>
      </div>
    </header>
  );
}

export function Hero({ count, verifiedOn }: { count: number; verifiedOn: string }) {
  return (
    <section className="hero" id="top">
      <div className="container">
        <div className="hero-eyebrow">开源权重 · 私有化部署 · 许可合规</div>
        <h1>
          哪些小米模型真的能
          <br />
          <em>跑起来</em>、能<em>商用</em>？
        </h1>
        <p className="hero-sub">
          模型越多，选择越困难。这个图谱只回答一件事——每个型号的权重能不能拿、
          许可允不允许商用、要多少显存、跑在什么栈上。逐条核验，可回溯到一手来源。
        </p>
        <div className="hero-stats">
          <div>
            <div className="stat-value">{count}</div>
            <div className="stat-label">已核验型号</div>
          </div>
          <div>
            <div className="stat-value">5</div>
            <div className="stat-label">可用性分档</div>
          </div>
          <div>
            <div className="stat-value">3</div>
            <div className="stat-label">已知许可陷阱</div>
          </div>
          <div>
            <div className="stat-value" style={{ fontSize: 22, letterSpacing: 0 }}>
              {verifiedOn}
            </div>
            <div className="stat-label">核验日期</div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer({ version, generated }: { version: string; generated: string }) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>关于这个图谱</h4>
            <p>
              全部数据来自 Hugging Face 模型卡、GitHub 官方仓、arXiv、MiMo 开放平台等公开源交叉核验。
              不含任何内部资料，与小米及其关联组织无隶属或背书关系。
            </p>
          </div>
          <div>
            <h4>数据</h4>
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
          <div>
            <h4>许可</h4>
            <p>数据 CC BY 4.0</p>
            <p>代码 MIT</p>
            <p>被收录模型的许可以各自 license 字段为准</p>
          </div>
        </div>
        <div className="footer-note">
          v{version} · 数据生成于 {generated} · 快照，不承诺持续追踪。商用决策前必须回到 HF / GitHub
          模型卡复核。显存为估算量级，不是实测。license 为 unverified 的记录不得据此做商用判断。
        </div>
      </div>
    </footer>
  );
}
