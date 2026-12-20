import argparse
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

from bs4 import BeautifulSoup
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

DEFAULT_REPO = r"C:\Users\test\.gemini\antigravity\scratch\portfolio_repo"
BASE_LIVE_URL = "https://subhranil-te.github.io/portfolio/"

# Corporate Palette
NAVY = RGBColor(15, 23, 42)
SLATE_800 = RGBColor(30, 41, 59)
SLATE_600 = RGBColor(71, 85, 105)
SLATE_400 = RGBColor(148, 163, 184)
BG_LIGHT = RGBColor(248, 250, 252)
BORDER = RGBColor(226, 232, 240)
WHITE = RGBColor(255, 255, 255)
EMERALD = RGBColor(5, 150, 105)
EMERALD_BG = RGBColor(236, 253, 245)
BLUE = RGBColor(29, 78, 216)
INDIGO = RGBColor(79, 70, 229)
AMBER = RGBColor(217, 119, 6)
VIOLET = RGBColor(124, 58, 237)
SKY = RGBColor(2, 132, 199)

ACCENT_CYCLE = [SKY, EMERALD, INDIGO, AMBER, VIOLET, EMERALD, BLUE]


class RateLimitError(Exception):
    """Raised when HTTP 429 is received from an upstream endpoint."""


_LAST_REQ_TIME = 0.0


def fetch_with_rate_limit(url: str, min_interval: float = 1.0, max_retries: int = 3) -> str:
    """Fetch URL with 1 req/s rate limit and exponential backoff on 429/5xx."""
    global _LAST_REQ_TIME
    for attempt in range(max_retries):
        elapsed = time.monotonic() - _LAST_REQ_TIME
        if elapsed < min_interval:
            time.sleep(min_interval - elapsed)
        _LAST_REQ_TIME = time.monotonic()
        req = urllib.request.Request(url, headers={"User-Agent": "PortfolioDeckBuilder/1.0"})
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                return resp.read().decode("utf-8", errors="replace")
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8", errors="replace")[:300]
            if exc.code == 429:
                if attempt == max_retries - 1:
                    raise RateLimitError(f"HTTP 429 rate-limited at {url} (1 req/s): {body}") from exc
                wait = 2 ** attempt
                print(f"[retry] 429 at {url}, waiting {wait}s...", file=sys.stderr)
                time.sleep(wait)
            elif 500 <= exc.code < 600:
                if attempt == max_retries - 1:
                    raise RuntimeError(f"HTTP {exc.code} at {url}: {body}") from exc
                wait = 2 ** attempt
                print(f"[retry] {exc.code} at {url}, waiting {wait}s...", file=sys.stderr)
                time.sleep(wait)
            else:
                raise RuntimeError(f"HTTP {exc.code} at {url}: {body}") from exc
        except urllib.error.URLError as exc:
            if attempt == max_retries - 1:
                raise RuntimeError(f"Network error fetching {url}: {exc}") from exc
            time.sleep(2 ** attempt)
    raise RuntimeError(f"Failed to fetch {url}")


def normalize_filename(item: str) -> str:
    item = item.strip()
    if item.startswith("http://") or item.startswith("https://"):
        item = item.rstrip("/").split("/")[-1]
    return item


def parse_html_client(filename: str, raw_html: str) -> dict:
    soup = BeautifulSoup(raw_html, "html.parser")
    title = soup.title.get_text(strip=True) if soup.title else filename
    h1 = soup.find("h1")
    headline = h1.get_text(" ", strip=True) if h1 else title

    tables = []
    for tbl in soup.find_all("table"):
        headers = [th.get_text(" ", strip=True) for th in tbl.find_all("th")]
        rows = []
        for tr in tbl.find_all("tr"):
            cells = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
            if cells:
                rows.append(cells)
        if headers or rows:
            tables.append({"headers": headers, "rows": rows[:12]})

    # Extract Chart.js label/data pairs
    charts = []
    for m in re.finditer(r"new Chart\([^)]+\)\s*,\s*\{(.*?)\}\s*\)\s*;", raw_html, re.S):
        block = m.group(1)
        labels_m = re.search(r"labels\s*:\s*\[(.*?)\]", block, re.S)
        data_m = re.findall(r"label\s*:\s*['\"]([^'\"]+)['\"].*?data\s*:\s*\[([^\]]+)\]", block, re.S)
        if labels_m and data_m:
            lbls = [x.strip().strip("'\"") for x in labels_m.group(1).split(",") if x.strip()]
            series = []
            for s_name, s_vals in data_m:
                nums = []
                for v in s_vals.split(","):
                    v = v.strip()
                    try:
                        nums.append(float(v))
                    except ValueError:
                        pass
                if nums:
                    series.append({"name": s_name, "values": nums})
            if series:
                charts.append({"labels": lbls, "series": series})

    for s in soup(["script", "style", "svg"]):
        s.decompose()
    lines = [ln.strip() for ln in soup.get_text("\n").splitlines() if ln.strip()]

    return {
        "filename": filename,
        "title": title,
        "headline": headline,
        "tables": tables,
        "charts": charts,
        "text_excerpt": lines[:120],
    }


def cmd_extract(args):
    clients = [normalize_filename(c) for c in args.clients.split(",") if c.strip()]
    if not clients:
        print("Error: --clients must specify at least one file or URL.", file=sys.stderr)
        sys.exit(1)

    extracted = []
    for fn in clients:
        local_path = os.path.join(args.repo_dir, fn)
        if os.path.exists(local_path):
            with open(local_path, "r", encoding="utf-8") as f:
                raw = f.read()
            source = local_path
        else:
            url = BASE_LIVE_URL + fn
            raw = fetch_with_rate_limit(url)
            source = url
        info = parse_html_client(fn, raw)
        info["source"] = source
        extracted.append(info)

    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    with open(args.output, "w", encoding="utf-8") as f:
        json.dump({"clients": extracted}, f, indent=2, ensure_ascii=False)
    print(f"Success! Extracted {len(extracted)} clients to: {args.output}")


def add_bg(slide, color=BG_LIGHT):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_header(slide, tag, title, subtitle, accent):
    bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(0.08))
    bar.fill.solid()
    bar.fill.fore_color.rgb = accent
    bar.line.fill.background()

    tb = slide.shapes.add_textbox(Inches(0.55), Inches(0.24), Inches(10.5), Inches(0.28))
    tf = tb.text_frame
    tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
    r = tf.paragraphs[0].add_run()
    r.text = tag.upper()
    r.font.size = Pt(9.5)
    r.font.bold = True
    r.font.color.rgb = accent

    tb2 = slide.shapes.add_textbox(Inches(0.55), Inches(0.48), Inches(11.8), Inches(0.42))
    tf2 = tb2.text_frame
    tf2.margin_left = tf2.margin_top = tf2.margin_right = tf2.margin_bottom = 0
    r2 = tf2.paragraphs[0].add_run()
    r2.text = title
    r2.font.size = Pt(21)
    r2.font.bold = True
    r2.font.color.rgb = NAVY

    tb3 = slide.shapes.add_textbox(Inches(0.55), Inches(0.90), Inches(12.2), Inches(0.28))
    tf3 = tb3.text_frame
    tf3.margin_left = tf3.margin_top = tf3.margin_right = tf3.margin_bottom = 0
    r3 = tf3.paragraphs[0].add_run()
    r3.text = subtitle
    r3.font.size = Pt(10.5)
    r3.font.color.rgb = SLATE_600


def add_footer(slide, page_num, total_pages):
    tb = slide.shapes.add_textbox(Inches(0.55), Inches(7.12), Inches(12.23), Inches(0.25))
    tf = tb.text_frame
    tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
    r = tf.paragraphs[0].add_run()
    r.text = f"Performance Marketing & Digital Growth Portfolio  |  Verified Client Case Studies  |  Slide {page_num} of {total_pages}"
    r.font.size = Pt(8.5)
    r.font.color.rgb = SLATE_400


def add_panel(slide, left, top, width, height, title, bullets, accent=NAVY):
    box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    box.adjustments[0] = 0.04
    box.fill.solid()
    box.fill.fore_color.rgb = WHITE
    box.line.color.rgb = BORDER
    box.line.width = Pt(1)

    tf = box.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.TOP
    tf.margin_left = Inches(0.18)
    tf.margin_right = Inches(0.18)
    tf.margin_top = Inches(0.14)
    tf.margin_bottom = Inches(0.12)

    r0 = tf.paragraphs[0].add_run()
    r0.text = title
    r0.font.size = Pt(11.5)
    r0.font.bold = True
    r0.font.color.rgb = accent

    for lead, body in bullets:
        p = tf.add_paragraph()
        p.space_before = Pt(5)
        rb = p.add_run()
        rb.text = f"• {lead}: " if lead else "• "
        rb.font.size = Pt(9.5)
        rb.font.bold = True
        rb.font.color.rgb = NAVY
        rt = p.add_run()
        rt.text = body
        rt.font.size = Pt(9.5)
        rt.font.color.rgb = SLATE_600


def add_table(slide, left, top, width, height, headers, rows, header_bg=NAVY, font_size=8.5):
    if not rows:
        return
    shape = slide.shapes.add_table(len(rows) + 1, len(headers), Inches(left), Inches(top), Inches(width), Inches(height))
    table = shape.table
    table.rows[0].height = Inches(0.32)
    for ci, h in enumerate(headers):
        cell = table.cell(0, ci)
        cell.fill.solid()
        cell.fill.fore_color.rgb = header_bg
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        cell.margin_top = Inches(0.03)
        cell.margin_bottom = Inches(0.03)
        r = cell.text_frame.paragraphs[0].add_run()
        r.text = str(h)
        r.font.size = Pt(font_size)
        r.font.bold = True
        r.font.color.rgb = WHITE

    for ri, row in enumerate(rows):
        table.rows[ri + 1].height = Inches(0.28)
        bg = WHITE if ri % 2 == 0 else BG_LIGHT
        for ci in range(len(headers)):
            val = row[ci] if ci < len(row) else ""
            cell = table.cell(ri + 1, ci)
            cell.fill.solid()
            cell.fill.fore_color.rgb = bg
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            cell.margin_top = Inches(0.02)
            cell.margin_bottom = Inches(0.02)
            r = cell.text_frame.paragraphs[0].add_run()
            r.text = str(val)
            r.font.size = Pt(font_size)
            r.font.bold = (ci == 0)
            r.font.color.rgb = NAVY if ci == 0 else SLATE_800


def render_chart_image(chart_spec: dict, out_path: str, accent_hex: str = "#059669"):
    labels = chart_spec.get("labels", [])[:12]
    series = chart_spec.get("series", [])
    if not labels or not series:
        return None
    fig, ax = plt.subplots(figsize=(6.0, 3.1), dpi=260)
    x = np.arange(len(labels))
    vals = series[0]["values"][:len(labels)]
    ax.bar(x[:len(vals)], vals, color=accent_hex, width=0.55, label=series[0]["name"])
    ax.set_xticks(x[:len(vals)])
    ax.set_xticklabels([l[:12] for l in labels[:len(vals)]], fontsize=7.5, rotation=18, ha="right")
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.grid(axis="y", color="#f1f5f9")
    ax.set_axisbelow(True)
    ax.set_title(series[0]["name"], fontsize=9.5, fontweight="bold", color="#0f172a", pad=8)
    fig.tight_layout()
    fig.savefig(out_path)
    plt.close(fig)
    return out_path


def cmd_build_pptx(args):
    with open(args.data, "r", encoding="utf-8") as f:
        payload = json.load(f)
    clients = payload.get("clients", [])
    if not clients:
        print("Error: No clients found in input JSON.", file=sys.stderr)
        sys.exit(1)

    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank = prs.slide_layouts[6]
    total_slides = 1 + len(clients)
    chart_tmp_dir = os.path.join(os.path.dirname(os.path.abspath(args.output)), "_tmp_charts")
    os.makedirs(chart_tmp_dir, exist_ok=True)

    # SLIDE 1: PURE-WHITE EXECUTIVE SPLIT-HERO COVER
    s1 = prs.slides.add_slide(blank)
    add_bg(s1, WHITE)
    bar1 = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(0.09))
    bar1.fill.solid()
    bar1.fill.fore_color.rgb = EMERALD
    bar1.line.fill.background()

    pill = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.75), Inches(1.65), Inches(4.55), Inches(0.38))
    pill.adjustments[0] = 0.5
    pill.fill.solid()
    pill.fill.fore_color.rgb = EMERALD_BG
    pill.line.color.rgb = RGBColor(167, 243, 208)
    ptf = pill.text_frame
    ptf.vertical_anchor = MSO_ANCHOR.MIDDLE
    ptf.margin_left = Inches(0.18)
    pp = ptf.paragraphs[0]
    pp.alignment = PP_ALIGN.LEFT
    pr = pp.add_run()
    pr.text = "AUDITED PERFORMANCE MARKETING PORTFOLIO"
    pr.font.size = Pt(9.5)
    pr.font.bold = True
    pr.font.color.rgb = EMERALD

    tb = s1.shapes.add_textbox(Inches(0.75), Inches(2.25), Inches(6.25), Inches(3.35))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
    r2 = tf.paragraphs[0].add_run()
    r2.text = args.title or "Omnichannel Growth,\nPaid Media & SEO\nCase Studies"
    r2.font.size = Pt(40)
    r2.font.bold = True
    r2.font.color.rgb = NAVY

    p3 = tf.add_paragraph()
    p3.space_before = Pt(18)
    r3 = p3.add_run()
    r3.text = f"Comprehensive quantitative breakdown of {len(clients)} audited client engagements."
    r3.font.size = Pt(12.5)
    r3.font.color.rgb = SLATE_600

    ubar = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.75), Inches(5.78), Inches(1.35), Inches(0.06))
    ubar.fill.solid()
    ubar.fill.fore_color.rgb = EMERALD
    ubar.line.fill.background()

    r_panel = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(7.35), Inches(0.60), Inches(5.35), Inches(6.32))
    r_panel.adjustments[0] = 0.03
    r_panel.fill.solid()
    r_panel.fill.fore_color.rgb = BG_LIGHT
    r_panel.line.color.rgb = BORDER
    r_panel.line.width = Pt(1.25)

    r_hdr = s1.shapes.add_textbox(Inches(7.68), Inches(0.84), Inches(4.70), Inches(0.36))
    rh_tf = r_hdr.text_frame
    rh_tf.margin_left = rh_tf.margin_top = 0
    rh_r = rh_tf.paragraphs[0].add_run()
    rh_r.text = f"{len(clients)} FEATURED CLIENT CASE STUDIES"
    rh_r.font.size = Pt(10)
    rh_r.font.bold = True
    rh_r.font.color.rgb = EMERALD

    for idx, cl in enumerate(clients[:7]):
        ccol = ACCENT_CYCLE[idx % len(ACCENT_CYCLE)]
        row_top = 1.32 + idx * 0.77
        row_card = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(7.65), Inches(row_top), Inches(4.75), Inches(0.66))
        row_card.adjustments[0] = 0.14
        row_card.fill.solid()
        row_card.fill.fore_color.rgb = WHITE
        row_card.line.color.rgb = BORDER
        row_card.line.width = Pt(1)

        nbadge = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(7.78), Inches(row_top + 0.13), Inches(0.42), Inches(0.40))
        nbadge.adjustments[0] = 0.25
        nbadge.fill.solid()
        nbadge.fill.fore_color.rgb = ccol
        nbadge.line.fill.background()
        ntf = nbadge.text_frame
        ntf.vertical_anchor = MSO_ANCHOR.MIDDLE
        ntf.margin_left = ntf.margin_right = ntf.margin_top = ntf.margin_bottom = 0
        np_p = ntf.paragraphs[0]
        np_p.alignment = PP_ALIGN.CENTER
        np_r = np_p.add_run()
        np_r.text = f"{idx + 1:02d}"
        np_r.font.size = Pt(10)
        np_r.font.bold = True
        np_r.font.color.rgb = WHITE

        ctb = s1.shapes.add_textbox(Inches(8.32), Inches(row_top + 0.08), Inches(3.98), Inches(0.50))
        ctf = ctb.text_frame
        ctf.word_wrap = True
        ctf.vertical_anchor = MSO_ANCHOR.MIDDLE
        ctf.margin_left = ctf.margin_right = ctf.margin_top = ctf.margin_bottom = 0
        rp1 = ctf.paragraphs[0]
        rp1.alignment = PP_ALIGN.LEFT
        rn = rp1.add_run()
        rn.text = cl["title"].split(" - ")[0].split(" — ")[0][:42]
        rn.font.size = Pt(11)
        rn.font.bold = True
        rn.font.color.rgb = NAVY

        rp2 = ctf.add_paragraph()
        rp2.alignment = PP_ALIGN.LEFT
        rp2.space_before = Pt(2)
        rs = rp2.add_run()
        rs.text = cl.get("headline", "")[:58]
        rs.font.size = Pt(8.5)
        rs.font.color.rgb = SLATE_600

    # CLIENT SLIDES
    for idx, cl in enumerate(clients):
        slide = prs.slides.add_slide(blank)
        add_bg(slide)
        accent = ACCENT_CYCLE[idx % len(ACCENT_CYCLE)]
        add_header(slide, f"Client {idx + 1} of {len(clients)} • {cl['filename']}", cl["title"][:72], cl.get("headline", "")[:110], accent)

        chart_path = None
        if cl.get("charts"):
            cp = os.path.join(chart_tmp_dir, f"chart_{idx}.png")
            chart_path = render_chart_image(cl["charts"][0], cp)
        if chart_path and os.path.exists(chart_path):
            slide.shapes.add_picture(chart_path, Inches(0.55), Inches(1.40), width=Inches(5.95))

        if cl.get("tables"):
            t0 = cl["tables"][0]
            add_table(slide, 6.70, 1.40, 6.08, 3.20, t0["headers"][:5], [r[:5] for r in t0["rows"][:9]], header_bg=accent)

        bullets = [("", ln[:130]) for ln in cl.get("text_excerpt", [])[10:15]]
        add_panel(slide, 0.55, 5.20, 12.23, 1.75, "Verified Highlights", bullets or [("Source", cl.get("source", ""))], accent)
        add_footer(slide, idx + 2, total_slides)

    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    prs.save(args.output)
    print(f"Success! Saved PPTX ({total_slides} slides) to: {args.output}")


def cmd_export_pdf(args):
    try:
        import win32com.client  # noqa: F401
    except ImportError:
        pass
    import subprocess
    pptx_abs = os.path.abspath(args.pptx)
    pdf_abs = os.path.abspath(args.output)
    if not os.path.exists(pptx_abs):
        print(f"Error: PPTX not found: {pptx_abs}", file=sys.stderr)
        sys.exit(1)
    os.makedirs(os.path.dirname(pdf_abs), exist_ok=True)

    ps_cmd = (
        f"$app = New-Object -ComObject PowerPoint.Application; "
        f"$pres = $app.Presentations.Open('{pptx_abs}', $true, $false, $false); "
        f"$pres.SaveAs('{pdf_abs}', 32); $pres.Close(); $app.Quit(); "
        f"[System.Runtime.Interopservices.Marshal]::ReleaseComObject($app) | Out-Null"
    )
    res = subprocess.run(["powershell", "-NoProfile", "-Command", ps_cmd], capture_output=True, text=True)
    if res.returncode != 0 or not os.path.exists(pdf_abs):
        print(f"Error exporting PDF via PowerPoint COM: {res.stderr}", file=sys.stderr)
        sys.exit(1)

    import pymupdf
    doc = pymupdf.open(pdf_abs)
    print(f"Success! Exported PDF ({len(doc)} pages) to: {pdf_abs}")

    if args.preview_slides:
        preview_dir = os.path.dirname(pdf_abs)
        for s in args.preview_slides.split(","):
            s = s.strip()
            if s.isdigit():
                idx = int(s) - 1
                if 0 <= idx < len(doc):
                    out_png = os.path.join(preview_dir, f"_qa_slide_{idx + 1}.png")
                    doc[idx].get_pixmap(dpi=130).save(out_png)
                    print(f"Rendered QA preview: {out_png}")


def main():
    parser = argparse.ArgumentParser(description="Build combined PPTX and PDF client portfolio decks.")
    sub = parser.add_subparsers(dest="command", required=True)

    p_ext = sub.add_parser("extract-clients", help="Extract metrics from local or live client HTML portfolios.")
    p_ext.add_argument("--clients", required=True, help="Comma-separated filenames or portfolio URLs.")
    p_ext.add_argument("--repo-dir", default=DEFAULT_REPO, help="Local portfolio_repo path.")
    p_ext.add_argument("--output", required=True, help="Output JSON path.")
    p_ext.set_defaults(func=cmd_extract)

    p_bld = sub.add_parser("build-pptx", help="Build 16:9 PPTX deck from extracted JSON.")
    p_bld.add_argument("--data", required=True, help="Input JSON path.")
    p_bld.add_argument("--output", required=True, help="Output PPTX path.")
    p_bld.add_argument("--title", default="", help="Optional cover title.")
    p_bld.set_defaults(func=cmd_build_pptx)

    p_pdf = sub.add_parser("export-pdf", help="Export PPTX to PDF via PowerPoint COM and render QA previews.")
    p_pdf.add_argument("--pptx", required=True, help="Input PPTX path.")
    p_pdf.add_argument("--output", required=True, help="Output PDF path.")
    p_pdf.add_argument("--preview-slides", default="", help="Comma-separated 1-based slide numbers for PNG previews.")
    p_pdf.set_defaults(func=cmd_export_pdf)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
