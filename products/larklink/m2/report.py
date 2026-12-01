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
    status = {"draft": "Bản nháp", "approved": "Đã duyệt", "delivered": "Đã bàn giao"}
    outcomes = {"meets_policy": "Đạt điều kiện", "stale": "Quá hạn", "unreadable": "Không đọc được",
                "config_mismatch": "Cấu hình không phù hợp", "invalid_data": "Dữ liệu không hợp lệ"}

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
        p("Báo cáo kiểm chính sách feed", title),
        p(f"{report['requestId']}  /  Phiên bản {report['version']}  /  {status[report['status']]}", label),
        Spacer(1, 12),
        fields([
            ("Phạm vi", report["scope"]), ("Mục đích", report["purpose"]),
            ("Người nhận dự kiến", report["intendedRecipient"]),
            ("Lập báo cáo (UTC)", f"{report['createdBy']} · {report['createdAt']}"),
            ("Duyệt (UTC)", f"{review['actor']} · {review['at']}" if review else None),
            ("Bàn giao (UTC)", f"{delivery['recipient']} · {delivery['at']} · {delivery['reference']}" if delivery else None),
            ("Phiên bản trước", report.get("previousVersion")), ("Lý do phiên bản", report["revisionReason"]),
        ]),
        p("Ma trận ca kiểm", section),
        grid([[p("Ca", label), p("Lần chạy feed", label), p("Ứng dụng khách", right)]] + [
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
        heading = p(outcomes.get(run["outcome"], "Lỗi hệ thống"), section)
        row = fields([
            ("Lần chạy", run["runId"]), ("Lý do", run["reason"]),
            ("Giá và độ mới", f"{observation['price']} {observation['unit']} · {age}/{observation['maxAgeSec']} giây" if age is not None else None),
            ("Feed", f"Mạng {run['chainId']} · decimals {run['decimals'] if run['decimals'] is not None else '-'}" if run.get("chainId") else None),
            ("Proxy và round", " / ".join(filter(None, [run.get("proxy"), run.get("roundId")]))),
            ("Cập nhật (UTC)", observation.get("updatedAt")), ("Quan sát (UTC)", run.get("observedAt")),
            ("Block", " / ".join(filter(None, [block.get("number"), block.get("hash")]))),
            ("Chính sách và build", f"{policy.get('policyId', '-')} v{policy.get('policyVersion', '-')} / {build.get('buildId', '-')}"),
            ("Mã và SHA-256", " / ".join(filter(None, [run.get("evidenceId"), run.get("evidenceSha256")]))),
            ("Trạng thái bằng chứng", "Có bản gốc" if run["evidenceStatus"] == "available" else "Thiếu hoặc không khớp"),
        ])
        story.append(KeepTogether([heading, row]))

    def footer(canvas, document):
        canvas.setStrokeColor(rule)
        canvas.line(48, 40, 547, 40)
        canvas.setFont("Text", 8)
        canvas.setFillColor(muted)
        canvas.drawString(48, 26, "Larklink · Báo cáo kiểm feed")
        canvas.drawRightString(547, 26, f"Trang {document.page}")

    document = SimpleDocTemplate(target, pagesize=A4, leftMargin=42, rightMargin=42,
                                 topMargin=39, bottomMargin=52, title="Larklink Feed Policy Check",
                                 author="Larklink", pageCompression=1, invariant=1)
    document.build(story, onFirstPage=footer, onLaterPages=footer)


if __name__ == "__main__":
    render(json.loads(sys.stdin.buffer.read()), sys.stdout.buffer)
