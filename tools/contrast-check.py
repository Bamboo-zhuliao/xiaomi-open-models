"""
对比度核验 —— 「纸与仪器」UI 的收工门槛。
从 tokens.css 解析 OKLCH 角色，换算到 sRGB 亮度，按 WCAG 2.1 判定：
  正文 ≥ 4.5:1   大字（≥24px 或 ≥19px bold）≥ 3:1
用法： python tools/contrast-check.py
"""
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOKENS = ROOT / "src" / "styles" / "tokens.css"

# ── OKLCH → sRGB ─────────────────────────────────────────

def oklch_to_srgb(L: float, C: float, H: float):
    """L 0-1, C >= 0, H in degrees. Returns (r,g,b) each 0-1 (may be out of gamut)."""
    h = math.radians(H)
    a = C * math.cos(h)
    b = C * math.sin(h)

    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b

    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3

    rl = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    gl = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s

    def gam(x):
        if x <= 0.0031308:
            return 12.92 * x
        return 1.055 * (x ** (1 / 2.4)) - 0.055

    return gam(rl), gam(gl), gam(bl)


def luminance(srgb):
    def lin(c):
        c = min(max(c, 0.0), 1.0)
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    r, g, b = (lin(c) for c in srgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(fg, bg):
    l1, l2 = luminance(fg), luminance(bg)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


# ── 解析 tokens.css ──────────────────────────────────────

OKLCH = re.compile(
    r"oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)\s*(?:/\s*([\d.]+))?\s*\)", re.I
)


def parse_blocks(css: str):
    """同主题可能有多个块（如末尾的打印 token），变量需合并而非覆盖。"""
    out = {}
    for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", css):
        sel, body = m.group(1).strip(), m.group(2)
        last = sel.splitlines()[-1].strip() if sel.splitlines() else sel
        themes = []
        if last == ":root" or last == "html":
            themes.append("light")
        if 'data-theme="dark"' in sel:
            themes.append("dark")
        if not themes:
            continue
        vals = {}
        for line in body.splitlines():
            if ":" not in line or not line.strip().startswith("--"):
                continue
            name, raw = line.split(":", 1)
            name = name.strip()
            raw = raw.split(";")[0].strip()
            mm = OKLCH.search(raw)
            if mm:
                L = float(mm.group(1)) / 100.0
                C = float(mm.group(2))
                H = float(mm.group(3))
                alpha = float(mm.group(4)) if mm.group(4) else 1.0
                vals[name] = (L, C, H, alpha)
        for t in themes:
            out.setdefault(t, {}).update(vals)
    return out


# ── 待检配对：(前景角色, 背景角色, 最小比, 用途) ───────────

PAIRS = [
    ("--ink", "--paper", 4.5, "标题 / 页面底"),
    ("--text", "--paper", 4.5, "正文 / 页面底"),
    ("--text-muted", "--paper", 4.5, "次要文字 / 页面底"),
    ("--text-faint", "--paper", 4.5, "标签元信息 / 页面底"),
    ("--text-faint", "--paper-deep", 4.5, "表头标签 / 下沉带"),
    ("--accent", "--paper", 4.5, "链接文字 / 页面底"),
    ("--accent-ink", "--paper", 4.5, "强调文字 / 页面底"),
    ("--accent-on", "--accent", 4.5, "主按钮文字 / 主按钮底"),
    ("--sev-ok-ink", "--paper", 4.5, "可商用标识文字 / 页面底"),
    ("--sev-warn-ink", "--paper", 4.5, "受限标识文字 / 页面底"),
    ("--sev-danger-ink", "--paper", 4.5, "禁止标识文字 / 页面底"),
    ("--sev-unknown-ink", "--paper", 4.5, "未核实标识文字 / 页面底"),
    ("--sev-ok-on", "--sev-ok", 4.5, "判定条文字 / 可商用底"),
    ("--sev-warn-on", "--sev-warn", 4.5, "判定条文字 / 受限底"),
    ("--sev-danger-on", "--sev-danger", 4.5, "判定条文字 / 禁止底"),
    ("--sev-unknown-on", "--sev-unknown", 4.5, "判定条文字 / 未核实底"),
    ("--text", "--paper-raised", 4.5, "正文 / 抬升面"),
    ("--text-muted", "--paper-raised", 4.5, "次要文字 / 抽屉底"),
    ("--text-faint", "--paper-raised", 4.5, "抽屉标签 / 抽屉底"),
]


def main():
    css = TOKENS.read_text(encoding="utf-8")
    themes = parse_blocks(css)
    if "light" not in themes:
        print("FATAL: 未解析到 :root 变量")
        return 2

    failures = 0
    rows = []

    for theme in ("light", "dark"):
        vals = themes.get(theme)
        if not vals:
            print("FATAL: 未解析到 [%s] 变量" % theme)
            return 2
        print()
        print("=" * 78)
        print("主题：%s" % theme.upper())
        print("=" * 78)
        print("%-26s %-26s %8s %6s  %s" % ("前景", "背景", "对比度", "下限", "判定"))
        print("-" * 78)
        for fg_name, bg_name, need, use in PAIRS:
            if fg_name not in vals or bg_name not in vals:
                print("%-26s %-26s %8s %6s  缺变量" % (fg_name, bg_name, "-", need))
                failures += 1
                continue
            fg = vals[fg_name]
            bg = vals[bg_name]
            # 半透明角色不参与文本对比度判定
            if fg[3] < 1.0 or bg[3] < 1.0:
                continue
            ratio = contrast(oklch_to_srgb(*fg[:3]), oklch_to_srgb(*bg[:3]))
            ok = ratio >= need
            mark = "PASS" if ok else "FAIL"
            if not ok:
                failures += 1
            print(
                "%-26s %-26s %7.2f:1 %5.1f  %s  %s"
                % (fg_name, bg_name, ratio, need, mark, use)
            )
            rows.append((theme, fg_name, bg_name, ratio, need, ok))

    print()
    print("=" * 78)
    if failures:
        print("结果：FAIL —— %d 处未达 WCAG 下限，不许收工。" % failures)
        return 1
    print("结果：PASS —— 全部文字/底色配对达标（正文 4.5:1，大字 3:1）。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
