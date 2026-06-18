#!/usr/bin/env python3
"""Construit un document détaillé et actionnable (PDF par défaut, DOCX en option)
à partir d'un JSON structuré qui distille un appel de coaching/consulting orienté
contenu.

Même approche technique que le skill viral-moments-finder : un JSON intermédiaire
propre -> un script de rendu. Ici le rendu n'est pas une liste de clips mais un
document riche : titre, sommaire des thèmes, sections, bullets, étapes numérotées
et verbatims encadrés.

Usage:
    python build_report.py --input distillation.json --output report.pdf
    python build_report.py --input distillation.json --output report.docx --format docx

Si --format n'est pas fourni, il est déduit de l'extension de --output.

Dépendances:
    PDF  -> reportlab   (pip install reportlab)
    DOCX -> python-docx (pip install python-docx)
Le script signale clairement la dépendance manquante au lieu de planter sèchement.

Schéma JSON: voir example_structure.json (fichier voisin).
"""

import argparse
import json
import sys
from pathlib import Path


# --------------------------------------------------------------------------- #
# Chargement / validation légère du JSON
# --------------------------------------------------------------------------- #
def load_data(input_path: str) -> dict:
    path = Path(input_path)
    if not path.exists():
        sys.exit(f"[erreur] Fichier JSON introuvable : {input_path}")
    try:
        with path.open(encoding="utf-8") as fh:
            data = json.load(fh)
    except json.JSONDecodeError as exc:
        sys.exit(f"[erreur] JSON invalide ({input_path}) : {exc}")

    data.setdefault("title", "Distillation d'appel")
    data.setdefault("context", "")
    data.setdefault("sections", [])
    data.setdefault("actions", [])
    # Le sommaire peut être fourni, sinon on le dérive des titres de section.
    if not data.get("themes"):
        data["themes"] = [s.get("title", "") for s in data["sections"] if s.get("title")]
    return data


def tc_suffix(item: dict) -> str:
    """Retourne ' [timecode]' ou '' selon disponibilité."""
    tc = item.get("timecode")
    return f"  [{tc}]" if tc else ""


# --------------------------------------------------------------------------- #
# Rendu PDF (reportlab)
# --------------------------------------------------------------------------- #
def build_pdf(data: dict, output_path: str) -> None:
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.units import mm
        from reportlab.lib import colors
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.enums import TA_LEFT
        from reportlab.platypus import (
            SimpleDocTemplate,
            Paragraph,
            Spacer,
            Table,
            TableStyle,
            ListFlowable,
            ListItem,
            HRFlowable,
        )
        from xml.sax.saxutils import escape
    except ImportError:
        sys.exit(
            "[erreur] reportlab n'est pas installé.\n"
            "         Installe-le avec :  pip install reportlab\n"
            "         (ou génère un .docx à la place : --format docx)"
        )

    def esc(text: str) -> str:
        return escape(str(text))

    def with_tc(text: str, item: dict) -> str:
        tc = item.get("timecode")
        if tc:
            return f"{esc(text)} <font size=8 color='#888888'>[{esc(tc)}]</font>"
        return esc(text)

    styles = getSampleStyleSheet()
    accent = colors.HexColor("#1f6feb")
    dark = colors.HexColor("#222222")
    grey = colors.HexColor("#555555")

    styles.add(ParagraphStyle(
        "DocTitle", parent=styles["Title"], fontSize=22, leading=26,
        textColor=dark, spaceAfter=4,
    ))
    styles.add(ParagraphStyle(
        "ContextLine", parent=styles["Normal"], fontSize=10, leading=14,
        textColor=grey, spaceAfter=10,
    ))
    styles.add(ParagraphStyle(
        "TocHead", parent=styles["Heading2"], fontSize=13, textColor=accent,
        spaceBefore=4, spaceAfter=6,
    ))
    styles.add(ParagraphStyle(
        "TocItem", parent=styles["Normal"], fontSize=10.5, leading=16,
        leftIndent=8, textColor=dark,
    ))
    styles.add(ParagraphStyle(
        "SectionHead", parent=styles["Heading1"], fontSize=15, leading=19,
        textColor=accent, spaceBefore=14, spaceAfter=4,
    ))
    styles.add(ParagraphStyle(
        "SectionIntro", parent=styles["Normal"], fontSize=10, leading=14,
        textColor=grey, spaceAfter=6,
    ))
    styles.add(ParagraphStyle(
        "SubHead", parent=styles["Heading3"], fontSize=11.5, leading=15,
        textColor=dark, spaceBefore=6, spaceAfter=3,
    ))
    styles.add(ParagraphStyle(
        "Body", parent=styles["Normal"], fontSize=10.5, leading=15,
        textColor=dark, alignment=TA_LEFT,
    ))
    styles.add(ParagraphStyle(
        "Verbatim", parent=styles["Normal"], fontSize=10.5, leading=15,
        textColor=colors.HexColor("#0b3d6b"), fontName="Helvetica-Oblique",
        leftIndent=4, rightIndent=4,
    ))
    styles.add(ParagraphStyle(
        "VerbatimMeta", parent=styles["Normal"], fontSize=8, leading=11,
        textColor=grey, leftIndent=4,
    ))
    styles.add(ParagraphStyle(
        "ActionItem", parent=styles["Body"],
    ))

    story = []

    # 1. Titre + contexte
    story.append(Paragraph(esc(data["title"]), styles["DocTitle"]))
    if data.get("context"):
        story.append(Paragraph(esc(data["context"]), styles["ContextLine"]))
    story.append(HRFlowable(width="100%", thickness=1, color=accent,
                            spaceBefore=2, spaceAfter=10))

    # 2. Sommaire des thèmes
    if data.get("themes"):
        story.append(Paragraph("Sommaire des thèmes", styles["TocHead"]))
        for i, theme in enumerate(data["themes"], 1):
            story.append(Paragraph(f"{i}.&nbsp;&nbsp;{esc(theme)}", styles["TocItem"]))
        story.append(Spacer(1, 6))
        story.append(HRFlowable(width="100%", thickness=0.5,
                                color=colors.HexColor("#cccccc"),
                                spaceBefore=4, spaceAfter=8))

    # 3. Sections
    def render_items(items):
        for item in items:
            itype = item.get("type", "bullet")

            if itype == "bullet":
                text = with_tc(item.get("text", ""), item)
                children = item.get("children") or []
                if children:
                    sub = ListFlowable(
                        [ListItem(Paragraph(esc(c), styles["Body"]), leftIndent=10)
                         for c in children],
                        bulletType="bullet", start="circle", leftIndent=14,
                    )
                    story.append(ListFlowable(
                        [ListItem([Paragraph(text, styles["Body"]), sub])],
                        bulletType="bullet", leftIndent=10,
                    ))
                else:
                    story.append(ListFlowable(
                        [ListItem(Paragraph(text, styles["Body"]))],
                        bulletType="bullet", leftIndent=10,
                    ))

            elif itype == "steps":
                if item.get("title"):
                    story.append(Paragraph(with_tc(item["title"], item), styles["SubHead"]))
                steps = [ListItem(Paragraph(esc(s), styles["Body"]))
                         for s in item.get("steps", [])]
                story.append(ListFlowable(steps, bulletType="1", leftIndent=14))
                story.append(Spacer(1, 3))

            elif itype == "verbatim":
                inner = [Paragraph("&#8220;" + esc(item.get("text", "")) + "&#8221;",
                                   styles["Verbatim"])]
                meta_bits = []
                if item.get("speaker"):
                    meta_bits.append(esc(item["speaker"]))
                if item.get("timecode"):
                    meta_bits.append("[" + esc(item["timecode"]) + "]")
                if meta_bits:
                    inner.append(Paragraph(" — ".join(meta_bits), styles["VerbatimMeta"]))
                box = Table([[inner]], colWidths="100%")
                box.setStyle(TableStyle([
                    ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#eef4fb")),
                    ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#1f6feb")),
                    ("LINEBEFORE", (0, 0), (0, -1), 2.5, accent),
                    ("LEFTPADDING", (0, 0), (-1, -1), 8),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                    ("TOPPADDING", (0, 0), (-1, -1), 6),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                ]))
                story.append(Spacer(1, 2))
                story.append(box)
                story.append(Spacer(1, 4))

            elif itype == "note":
                story.append(Paragraph(with_tc(item.get("text", ""), item), styles["SectionIntro"]))

    for section in data["sections"]:
        if section.get("title"):
            story.append(Paragraph(esc(section["title"]), styles["SectionHead"]))
        if section.get("intro"):
            story.append(Paragraph(esc(section["intro"]), styles["SectionIntro"]))
        render_items(section.get("items", []))

    # 5. Actions concrètes pour moi
    if data.get("actions"):
        story.append(Spacer(1, 8))
        story.append(HRFlowable(width="100%", thickness=1, color=accent,
                                spaceBefore=2, spaceAfter=8))
        story.append(Paragraph("Actions concrètes pour moi", styles["SectionHead"]))
        actions = [ListItem(Paragraph(esc(a), styles["ActionItem"]))
                   for a in data["actions"]]
        story.append(ListFlowable(actions, bulletType="bullet", leftIndent=12))

    doc = SimpleDocTemplate(
        output_path, pagesize=A4,
        leftMargin=18 * mm, rightMargin=18 * mm,
        topMargin=16 * mm, bottomMargin=16 * mm,
        title=data.get("title", ""),
    )
    doc.build(story)
    print(f"[ok] PDF généré : {output_path}")


# --------------------------------------------------------------------------- #
# Rendu DOCX (python-docx) — alternative éditable
# --------------------------------------------------------------------------- #
def build_docx(data: dict, output_path: str) -> None:
    try:
        from docx import Document
        from docx.shared import Pt, RGBColor
        from docx.enum.text import WD_ALIGN_PARAGRAPH
    except ImportError:
        sys.exit(
            "[erreur] python-docx n'est pas installé.\n"
            "         Installe-le avec :  pip install python-docx\n"
            "         (ou génère un .pdf à la place : --format pdf)"
        )

    accent = RGBColor(0x1F, 0x6F, 0xEB)
    doc = Document()

    # 1. Titre + contexte
    h = doc.add_heading(data["title"], level=0)
    if data.get("context"):
        p = doc.add_paragraph(data["context"])
        p.runs[0].italic = True

    # 2. Sommaire
    if data.get("themes"):
        doc.add_heading("Sommaire des thèmes", level=1)
        for i, theme in enumerate(data["themes"], 1):
            doc.add_paragraph(f"{i}. {theme}")

    def tc(item):
        return f"  [{item['timecode']}]" if item.get("timecode") else ""

    # 3. Sections
    for section in data["sections"]:
        if section.get("title"):
            doc.add_heading(section["title"], level=1)
        if section.get("intro"):
            ip = doc.add_paragraph(section["intro"])
            ip.runs[0].italic = True
        for item in section.get("items", []):
            itype = item.get("type", "bullet")
            if itype == "bullet":
                doc.add_paragraph(item.get("text", "") + tc(item), style="List Bullet")
                for child in item.get("children") or []:
                    cp = doc.add_paragraph(child, style="List Bullet 2")
            elif itype == "steps":
                if item.get("title"):
                    doc.add_heading(item["title"] + tc(item), level=2)
                for step in item.get("steps", []):
                    doc.add_paragraph(step, style="List Number")
            elif itype == "verbatim":
                q = doc.add_paragraph(style="Intense Quote")
                run = q.add_run("“" + item.get("text", "") + "”")
                run.italic = True
                meta = []
                if item.get("speaker"):
                    meta.append(item["speaker"])
                if item.get("timecode"):
                    meta.append("[" + item["timecode"] + "]")
                if meta:
                    m = doc.add_paragraph(" — ".join(meta))
                    m.runs[0].italic = True
                    m.runs[0].font.size = Pt(8)
            elif itype == "note":
                np = doc.add_paragraph(item.get("text", "") + tc(item))
                np.runs[0].italic = True

    # 5. Actions
    if data.get("actions"):
        doc.add_heading("Actions concrètes pour moi", level=1)
        for action in data["actions"]:
            doc.add_paragraph(action, style="List Bullet")

    doc.save(output_path)
    print(f"[ok] DOCX généré : {output_path}")


# --------------------------------------------------------------------------- #
def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, help="JSON structuré de distillation")
    parser.add_argument("--output", required=True, help="Fichier de sortie (.pdf ou .docx)")
    parser.add_argument("--format", choices=["pdf", "docx"], default=None,
                        help="Format de sortie (déduit de l'extension si absent)")
    args = parser.parse_args()

    fmt = args.format
    if fmt is None:
        ext = Path(args.output).suffix.lower()
        fmt = "docx" if ext == ".docx" else "pdf"

    data = load_data(args.input)
    if fmt == "docx":
        build_docx(data, args.output)
    else:
        build_pdf(data, args.output)


if __name__ == "__main__":
    main()
