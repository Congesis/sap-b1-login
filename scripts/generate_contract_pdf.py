from __future__ import annotations

from pathlib import Path
import re


def ensure_reportlab():
    try:
        import reportlab  # noqa: F401
    except Exception as e:  # pragma: no cover
        raise RuntimeError(
            "Dependência ausente: reportlab. Instale com: python -m pip install reportlab"
        ) from e


def md_to_flowables(md_text: str):
    from reportlab.lib import colors
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.enums import TA_JUSTIFY, TA_LEFT
    from reportlab.platypus import Paragraph, Spacer, ListFlowable, ListItem, HRFlowable

    styles = getSampleStyleSheet()
    styles["Normal"].fontName = "Helvetica"
    styles["Normal"].fontSize = 10.5
    styles["Normal"].leading = 14
    styles["Normal"].alignment = TA_JUSTIFY
    styles.add(ParagraphStyle(name="H1", parent=styles["Heading1"], fontName="Helvetica-Bold", fontSize=16, leading=20, spaceBefore=10, spaceAfter=6, alignment=TA_LEFT))
    styles.add(ParagraphStyle(name="H2", parent=styles["Heading2"], fontName="Helvetica-Bold", fontSize=13, leading=18, spaceBefore=8, spaceAfter=6, alignment=TA_LEFT))
    styles.add(ParagraphStyle(name="H3", parent=styles["Heading3"], fontName="Helvetica-Bold", fontSize=12, leading=16, spaceBefore=6, spaceAfter=4, alignment=TA_LEFT))
    if "Bullet" not in styles:
        styles.add(ParagraphStyle(name="Bullet", parent=styles["Normal"], leftIndent=14, bulletIndent=6, spaceBefore=2, spaceAfter=2))

    flow = []
    lines = md_text.splitlines()
    i = 0
    bullet_buffer: list[str] = []

    def flush_bullets():
        nonlocal bullet_buffer
        if not bullet_buffer:
            return
        items = [ListItem(Paragraph(re.sub(r"^-\\s+", "", it).strip(), styles["Normal"])) for it in bullet_buffer]
        flow.append(ListFlowable(items, bulletType="bullet", start="bullet", leftIndent=10, bulletFontName="Helvetica"))
        bullet_buffer = []

    while i < len(lines):
        ln = lines[i].rstrip()
        if not ln.strip():
            flush_bullets()
            flow.append(Spacer(0, 6))
            i += 1
            continue
        if ln.startswith("# "):
            flush_bullets()
            flow.append(Paragraph(ln[2:].strip(), styles["H1"]))
            i += 1
            continue
        if ln.startswith("## "):
            flush_bullets()
            flow.append(Paragraph(ln[3:].strip(), styles["H2"]))
            i += 1
            continue
        if ln.startswith("### "):
            flush_bullets()
            flow.append(Paragraph(ln[4:].strip(), styles["H3"]))
            i += 1
            continue
        if ln.strip() == "---":
            flush_bullets()
            flow.append(Spacer(0, 6))
            flow.append(HRFlowable(width="100%", color=colors.black, thickness=0.8))
            flow.append(Spacer(0, 6))
            i += 1
            continue
        if ln.lstrip().startswith("- "):
            bullet_buffer.append(ln.strip())
            i += 1
            # coletar linhas subsequentes de bullet
            while i < len(lines) and lines[i].lstrip().startswith("- "):
                bullet_buffer.append(lines[i].strip())
                i += 1
            flush_bullets()
            continue
        # parágrafo normal
        flush_bullets()
        flow.append(Paragraph(ln, styles["Normal"]))
        i += 1
    flush_bullets()
    return flow


def render_pdf(md_text: str, output_path: Path) -> None:
    from reportlab.lib.pagesizes import A4
    from reportlab.platypus import SimpleDocTemplate, Spacer
    from reportlab.lib.units import mm
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont

    doc = SimpleDocTemplate(
        str(output_path),
        pagesize=A4,
        leftMargin=22 * mm,
        rightMargin=18 * mm,
        topMargin=18 * mm,
        bottomMargin=18 * mm,
        title=output_path.stem,
    )

    def footer(canvas, doc_):
        canvas.saveState()
        w, h = A4
        canvas.setFont("Helvetica", 9)
        canvas.drawRightString(w - 18 * mm, 12 * mm, f"Página {doc_.page}")
        canvas.restoreState()

    story = md_to_flowables(md_text)
    story.insert(0, Spacer(0, 4))
    doc.build(story, onFirstPage=footer, onLaterPages=footer)


def main() -> int:
    root = Path(__file__).resolve().parents[1]
    documents = root / "documents"
    md_path = documents / "Contrato de Prestação de Serviços - Desenvolvimento e Manutenção (Exomed Licitação).md"
    pdf_path = documents / "Contrato de Prestação de Serviços - Desenvolvimento e Manutenção (Exomed Licitação).pdf"

    if not md_path.exists():
        raise FileNotFoundError(str(md_path))

    ensure_reportlab()
    md_text = md_path.read_text(encoding="utf-8")
    render_pdf(md_text, pdf_path)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
