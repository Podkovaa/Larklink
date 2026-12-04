import json
import os
import sys
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


def report_font(variable, candidates):
    configured = os.environ.get(variable)
    if configured:
        return configured
    for candidate in candidates:
        if candidate.is_file():
            return str(candidate)
    raise ValueError(f"Set {variable} to a TrueType font with Vietnamese glyphs")


def render(report, target):
    windows = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"
    mac = Path("/System/Library/Fonts/Supplemental")
    linux = Path("/usr/share/fonts/truetype/dejavu")
    pdfmetrics.registerFont(TTFont("Text", report_font("LARKLINK_M2_FONT", (
        windows / "arial.ttf", mac / "Arial.ttf", linux / "DejaVuSans.ttf"))))
    pdfmetrics.registerFont(TTFont("Bold", report_font("LARKLINK_M2_FONT_BOLD", (
        windows / "arialbd.ttf", mac / "Arial Bold.ttf", linux / "DejaVuSans-Bold.ttf"))))
    ink, muted, accent, rule = map(colors.HexColor, ("#152F35", "#496269", "#095B58", "#D7E5E2"))
    body = ParagraphStyle("body", fontName="Text", fontSize=9, leading=13, textColor=ink, wordWrap="LTR")
    label = ParagraphStyle("label", parent=body, fontName="Bold", textColor=muted)
    title = ParagraphStyle("title", parent=body, fontName="Bold", fontSize=25, leading=30, spaceAfter=6)
    section = ParagraphStyle("section", parent=body, fontName="Bold", fontSize=13, leading=17, textColor=accent, spaceBefore=14, spaceAfter=7)
    right = ParagraphStyle("right", parent=body, alignment=TA_RIGHT)
    status = {"draft": "Draft", "approved": "Approved", "delivered": "Delivered"}
    outcomes = {"meets_policy": "Meets policy", "stale": "Stale", "unreadable": "Unreadable",
                "config_mismatch": "Configuration mismatch", "invalid_data": "Invalid data"}

    def p(value, style=body):
        return Paragraph(escape(str(value)) if value is not None and value != "" else "-", style)

    def grid(rows, widths):
        table = Table(rows, colWidths=widths, hAlign="LEFT")
        table.setStyle(TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ("ROWBACKGROUNDS", (0, 0), (-1, -1), [colors.HexColor("#F2F8F6"), colors.white]),
            ("LINEBELOW", (0, -1), (-1, -1), 0.5, rule),
        ]))
        return table

    def fields(entries):
        return grid([[p(key, label), p(value)] for key, value in entries], (131, 368))

    review = report.get("review") or {}
    delivery = report.get("delivery") or {}
    story = [
        p("LARKLINK  /  FEED POLICY CHECK", label), Spacer(1, 8),
        p("Feed Policy Check Report", title),
        p(f"{report['requestId']}  /  Version {report['version']}  /  {status[report['status']]}", label),
        Spacer(1, 12),
        fields([
            ("Scope", report["scope"]), ("Purpose", report["purpose"]),
            ("Intended recipient", report["intendedRecipient"]),
            ("Created (UTC)", f"{report['createdBy']} · {report['createdAt']}"),
            ("Approved (UTC)", f"{review.get('actor','')} · {review.get('at','')}" if review.get('actor') and review.get('at') else None),
            ("Delivered (UTC)", f"{delivery.get('recipient','')} · {delivery.get('at','')} · {delivery.get('reference','')}" if delivery.get('recipient') and delivery.get('at') and delivery.get('reference') else None),
            ("Previous version", report.get("previousVersion")), ("Revision reason", report.get("revisionReason", "")),
        ]),
        p("Acceptance scenarios", section),
        grid([[p("Scenario", label), p("Feed run", label), p("Client application", right)]] + [
            [p(case["label"]), p(", ".join(case["feedRunIds"])), p(case["applicationLabel"], right)]
            for case in report["scenarios"]
        ], (115, 275, 109)),
    ]
    for run in report["runs"]:
        observation = run.get("observation") or {}
        policy = run.get("policy") or {}
        build = run.get("build") or {}
        block = run.get("block") or {}
        age = observation.get("ageSec")
        heading = p(outcomes.get(run["outcome"], "System error"), section)
        row = fields([
            ("Run ID", run["runId"]), ("Reason", run["reason"]),
            ("Price and freshness", f"{observation['price']} {observation['unit']} · {age}/{observation['maxAgeSec']} seconds" if age is not None else None),
            ("Feed", f"Network {run['chainId']} · decimals {run['decimals'] if run['decimals'] is not None else '-'}" if run.get("chainId") else None),
            ("Proxy and round", " / ".join(filter(None, [run.get("proxy"), run.get("roundId")]))),
            ("Updated (UTC)", observation.get("updatedAt")), ("Observed (UTC)", run.get("observedAt")),
            ("Block", " / ".join(filter(None, [block.get("number"), block.get("hash")]))),
            ("Policy and build", f"{policy.get('policyId', '-')} v{policy.get('policyVersion', '-')} / {build.get('buildId', '-')}"),
            ("ID and SHA-256", " / ".join(filter(None, [run.get("evidenceId"), run.get("evidenceSha256")]))),
            ("Evidence status", "Original available" if run["evidenceStatus"] == "available" else "Missing or mismatched"),
        ])
        story.append(KeepTogether([heading, row]))

    def footer(canvas, document):
        canvas.setStrokeColor(rule)
        canvas.line(48, 40, 547, 40)
        canvas.setFont("Text", 8)
        canvas.setFillColor(muted)
        canvas.drawString(48, 26, "Larklink · Feed Check Report")
        canvas.drawRightString(547, 26, f"Page {document.page}")

    document = SimpleDocTemplate(target, pagesize=A4, leftMargin=42, rightMargin=42,
                                 topMargin=39, bottomMargin=52, title="Larklink Feed Policy Check",
                                 author="Larklink", pageCompression=1, invariant=1)
    document.build(story, onFirstPage=footer, onLaterPages=footer)


if __name__ == "__main__":
    render(json.loads(sys.stdin.buffer.read()), sys.stdout.buffer)
