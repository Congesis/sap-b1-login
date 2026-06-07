from __future__ import annotations

from pathlib import Path
import re


def ensure_docx():
    try:
        import docx  # noqa: F401
    except Exception as e:
        raise RuntimeError(
            "Dependência ausente: python-docx. Instale com: python -m pip install python-docx"
        ) from e


def md_to_docx(md_text: str, output_path: Path) -> None:
    from docx import Document
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.shared import Pt, Inches

    doc = Document()
    # Margens
    for section in doc.sections:
        section.top_margin = Inches(0.7)
        section.bottom_margin = Inches(0.7)
        section.left_margin = Inches(0.9)
        section.right_margin = Inches(0.7)

    def add_heading(text: str, level: int):
        p = doc.add_paragraph(text)
        if level == 1:
            p.style = doc.styles["Title"] if "Title" in doc.styles else doc.styles["Normal"]
        else:
            p.style = doc.styles["Heading %d" % min(level, 3)] if ("Heading %d" % min(level, 3)) in doc.styles else doc.styles["Normal"]
        return p

    def add_paragraph(text: str, bullet: bool = False):
        if bullet:
            p = doc.add_paragraph(text, style="List Bullet")
        else:
            p = doc.add_paragraph(text)
        p.paragraph_format.space_after = Pt(3)
        if not bullet:
            # Justificado
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        for run in p.runs:
            run.font.size = Pt(11)
            run.font.name = "Calibri"
        return p

    lines = md_text.splitlines()
    i = 0
    while i < len(lines):
        ln = lines[i].rstrip()
        if not ln.strip():
            doc.add_paragraph("")
            i += 1
            continue
        if ln.startswith("# "):
            add_heading(ln[2:].strip(), 1)
            i += 1
            continue
        if ln.startswith("## "):
            add_heading(ln[3:].strip(), 2)
            i += 1
            continue
        if ln.startswith("### "):
            add_heading(ln[4:].strip(), 3)
            i += 1
            continue
        if ln.strip() == "---":
            # Separador simples (linha em branco)
            doc.add_paragraph("")
            i += 1
            continue
        if ln.lstrip().startswith("- "):
            # lista até encontrar linha que não seja bullet
            add_paragraph(ln.lstrip()[2:].strip(), bullet=True)
            i += 1
            while i < len(lines) and lines[i].lstrip().startswith("- "):
                add_paragraph(lines[i].lstrip()[2:].strip(), bullet=True)
                i += 1
            continue
        add_paragraph(ln)
        i += 1

    doc.save(str(output_path))


def main() -> int:
    root = Path(__file__).resolve().parents[1]
    documents = root / "documents"
    md_path = documents / "Contrato de Prestação de Serviços - Desenvolvimento e Manutenção (Exomed Licitação).md"
    docx_path = documents / "Contrato de Prestação de Serviços - Desenvolvimento e Manutenção (Exomed Licitação).docx"
    if not md_path.exists():
        raise FileNotFoundError(str(md_path))
    ensure_docx()
    md_to_docx(md_path.read_text(encoding="utf-8"), docx_path)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

