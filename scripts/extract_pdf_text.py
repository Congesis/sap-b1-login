from __future__ import annotations

from pathlib import Path


def extract_with_pypdf(pdf_path: Path) -> str:
    from pypdf import PdfReader  # type: ignore

    reader = PdfReader(str(pdf_path))
    parts: list[str] = []
    for i, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""
        parts.append(f"\n\n===== PÁGINA {i} =====\n\n{text}")
    return "".join(parts).strip()


def extract_with_pypdf2(pdf_path: Path) -> str:
    from PyPDF2 import PdfReader  # type: ignore

    reader = PdfReader(str(pdf_path))
    parts: list[str] = []
    for i, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""
        parts.append(f"\n\n===== PÁGINA {i} =====\n\n{text}")
    return "".join(parts).strip()


def main() -> int:
    root = Path(__file__).resolve().parents[1]
    documents = root / "documents"
    pdf_path = documents / "Proposta Revisão v.1 + Escopo de Projeto_Exomed Licitação.pdf"
    out_path = documents / "Proposta Revisão v.1 + Escopo de Projeto_Exomed Licitação.txt"

    if not pdf_path.exists():
        raise FileNotFoundError(str(pdf_path))

    text = ""
    try:
        text = extract_with_pypdf(pdf_path)
    except Exception:
        text = extract_with_pypdf2(pdf_path)

    out_path.write_text(text, encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

