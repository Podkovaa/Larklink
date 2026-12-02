# -*- coding: utf-8 -*-
"""Generate the Larklink capability-statement PDFs (EN + EN-VI) with a polished layout."""
import os, html

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph,
                                Spacer, Table, TableStyle, Flowable, NextPageTemplate,
                                PageBreak)
from reportlab.lib.fonts import addMapping

OUT_DIR = os.path.dirname(os.path.abspath(__file__))
FONTS = r"C:/Windows/Fonts"

# ---------------------------------------------------------------- fonts
pdfmetrics.registerFont(TTFont("Seg",     f"{FONTS}/segoeui.ttf"))
pdfmetrics.registerFont(TTFont("SegB",    f"{FONTS}/segoeuib.ttf"))
pdfmetrics.registerFont(TTFont("SegL",    f"{FONTS}/segoeuil.ttf"))
pdfmetrics.registerFont(TTFont("SegI",    f"{FONTS}/segoeuii.ttf"))
addMapping("Seg", 0, 0, "Seg")
addMapping("Seg", 1, 0, "SegB")
addMapping("Seg", 0, 1, "SegI")
addMapping("Seg", 1, 1, "SegB")

# ---------------------------------------------------------------- palette
NAVY   = colors.HexColor("#0E2A47")
NAVY2  = colors.HexColor("#143759")
BLUE   = colors.HexColor("#1F6FEB")
TEAL   = colors.HexColor("#0E9F8D")
INK    = colors.HexColor("#22344B")
GRAY   = colors.HexColor("#5B6C7E")
FAINT  = colors.HexColor("#93A3B3")
PALE   = colors.HexColor("#F2F6FA")
PALE2  = colors.HexColor("#E7EEF6")
LINE   = colors.HexColor("#D4DEE9")

TEXT_W = A4[0] - 92  # A4 minus 46pt margins

def esc(s):
    return html.escape(s, quote=True)

def bi(en, vi=None, vi_color=GRAY, vi_size=9.2, en_size=9.6, bold_en=False):
    """Return an escaped paragraph body: EN, with VI underneath when present."""
    main = esc(en)
    if bold_en:
        main = f"<b>{main}</b>"
    if vi is None:
        return main
    return (f"{main}<br/><font name='Seg' size='{vi_size}' color='#5B6C7E'>{esc(vi)}</font>")

# ---------------------------------------------------------------- styles
def st(name, **kw):
    base = dict(fontName="Seg", fontSize=9.6, leading=14.4, textColor=INK)
    base.update(kw)
    return ParagraphStyle(name, **base)

S = {
    "kicker":  st("kicker", fontName="SegB", fontSize=8.6, leading=12, textColor=BLUE, spaceBefore=6, spaceAfter=3),
    "h2":      st("h2", fontName="SegB", fontSize=13.2, leading=18, textColor=NAVY, spaceBefore=10, spaceAfter=4),
    "lead":    st("lead", fontSize=10.4, leading=16, textColor=INK, spaceAfter=6),
    "body":    st("body", fontSize=9.6, leading=14.6, spaceAfter=5),
    "small":   st("small", fontSize=8.4, leading=12.4, textColor=GRAY),
    "th":      st("th", fontName="SegB", fontSize=9.2, leading=13, textColor=colors.white),
    "note":    st("note", fontSize=9.0, leading=13.6, textColor=GRAY),
}

# ---------------------------------------------------------------- custom flowables
PAGE_LOG = {}   # section id -> first page it appears on

class SectionBanner(Flowable):
    """Numbered section banner with a long rule."""
    def __init__(self, number, en, vi=None):
        super().__init__()
        self.number, self.en, self.vi = number, en, vi
        self.width, self.height = 0, 0

    def wrap(self, availWidth, availHeight):
        h = 44 if not self.vi else 58
        self.width, self.height = availWidth, h
        return (availWidth, h)

    def draw(self):
        c = self.canv
        PAGE_LOG.setdefault(self.en, c.getPageNumber())
        if self.vi:
            c.setFont("SegB", 9)
            c.setFillColor(BLUE)
            c.drawString(0, self.height - 12, f"SECTION {self.number}  ·  PHẦN {self.number}")
            c.setFont("SegB", 19)
            c.setFillColor(NAVY)
            c.drawString(0, self.height - 30, self.en)
            c.setFont("Seg", 10.5)
            c.setFillColor(GRAY)
            c.drawString(0, self.height - 44, self.vi)
            c.setStrokeColor(BLUE)
            c.setLineWidth(2)
            c.line(0, self.height - 52, self.width, self.height - 52)
        else:
            c.setFont("SegB", 9)
            c.setFillColor(BLUE)
            c.drawString(0, self.height - 12, f"SECTION {self.number}")
            c.setFont("SegB", 19)
            c.setFillColor(NAVY)
            c.drawString(0, self.height - 32, self.en)
            c.setStrokeColor(BLUE)
            c.setLineWidth(2)
            c.line(0, self.height - 39, self.width, self.height - 39)

class Kicker(Paragraph):
    pass

class CodeBlock(Flowable):
    def __init__(self, title_lines, body, width=None):
        super().__init__()
        self.title_lines, self.body = title_lines, body

    def wrap(self, w, h):
        nlines = self.body.count("\n") + 1
        self.width = w
        self.height = (len(self.title_lines) * 14) + nlines * 11.6 + 26
        return (w, self.height)

    def draw(self):
        c = self.canv
        y = self.height - 14
        c.setFont("SegB", 9)
        c.setFillColor(TEAL)
        for tl in self.title_lines:
            c.drawString(2, y, tl)
            y -= 14
        y += 4
        c.setFillColor(PALE)
        c.rect(0, 0, self.width, max(y, 0), fill=1, stroke=0)
        c.setFont("Courier", 8.6)
        c.setFillColor(NAVY)
        yy = max(y, 0) - 12
        for line in self.body.split("\n"):
            c.drawString(6, yy, line)
            yy -= 11.6

class Diagram(Flowable):
    """Client backend -> Larklink API -> Ethereum RPC -> Chainlink feed."""
    def __init__(self, labels, width):
        super().__init__()
        self.labels = labels          # dict: "0".."3" box text, "legend" bottom row
        self.w, self.h = width, 96

    def wrap(self, w, h):
        self.w, self.h = w, 96
        return (w, 96)

    def draw(self):
        c = self.canv
        n = 4
        gap = 34
        boxw, boxh = (self.w - 3 * gap) / n, 44
        top = self.h - 18
        xs = []
        for i in range(n):
            x = i * (boxw + gap)
            xs.append(x)
            c.setFillColor(NAVY if i in (0, 3) else BLUE)
            c.roundRect(x, top - boxh, boxw, boxh, 6, fill=1, stroke=0)
            c.setFillColor(colors.white)
            c.setFont("SegB", 7.4)
            yy = top - 15
            for ln in self.labels[str(i)].split("|"):
                c.drawCentredString(x + boxw / 2, yy, ln)
                yy -= 10.5
        for i in range(n - 1):
            x0, x1 = xs[i] + boxw, xs[i + 1]
            y = top - boxh / 2
            c.setStrokeColor(BLUE)
            c.setLineWidth(1.3)
            c.line(x0 + 3, y, x1 - 10, y)
            c.setFillColor(BLUE)
            c.circle((x0 + x1) / 2, y, 8, fill=1, stroke=0)
            arrow = c.beginPath()
            arrow.moveTo(x1 - 4, y); arrow.lineTo(x1 - 10, y + 3.2); arrow.lineTo(x1 - 10, y - 3.2); arrow.close()
            c.drawPath(arrow, fill=1, stroke=0)
            c.setFillColor(colors.white)
            c.setFont("SegB", 7)
            c.drawCentredString((x0 + x1) / 2, y - 2.4, str(i + 1))
        parts = self.labels.get("legend", "").split(";;")
        if parts and parts[0]:
            colw = self.w / len(parts)
            for j, part in enumerate(parts):
                c.setFont("Seg", 7.4)
                c.setFillColor(GRAY)
                c.drawString(j * colw, 6, part)

# ---------------------------------------------------------------- table builder
def make_table(headers, rows, col_fracs, doc_width, bilingual=True):
    hdr = []
    for h in headers:
        if isinstance(h, tuple):
            hdr.append(Paragraph(bi(h[0], h[1] if bilingual else None),
                                 st("th", fontSize=9.0, leading=12.6, textColor=colors.white)))
        else:
            hdr.append(Paragraph(esc(h), S["th"]))
    data = [hdr]
    for r in rows:
        cells = []
        for cell in r:
            cstyle = st("c", fontSize=9.0, leading=13.2)
            if isinstance(cell, tuple):
                en, vi = cell
                body = bi(en, vi if bilingual else None, vi_size=8.4)
                if r is rows[0]:
                    cstyle.fontName = "SegB"
                    cstyle.fontSize = 9.2
                cells.append(Paragraph(body, cstyle))
            else:
                cstyle.fontName = "SegB" if r is rows[0] else "Seg"
                cstyle.fontSize = 9.2 if r is rows[0] else 9.0
                cells.append(Paragraph(esc(str(cell)), cstyle))
        data.append(cells)
    total = sum(col_fracs)
    widths = [doc_width * f / total for f in col_fracs]
    t = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    stl = [
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("GRID", (0, 0), (-1, -1), 0.6, LINE),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, PALE]),
    ]
    t.setStyle(TableStyle(stl))
    return t

def card(title_en, title_vi, bullets, bilingual):
    rows = [[(b[0], b[1]) if bilingual else b[0]] for b in bullets]
    body = []
    for b in bullets:
        body.append(Paragraph(bi(b[0], b[1] if bilingual else None), S["body"]))
    return body

# ---------------------------------------------------------------- content
def build_flow(mode):
    """mode: 'en' or 'bilingual'. Returns list of flowables."""
    B = mode == "bilingual"
    story = []
    for part in (sec_toc(mode,),) if False else []:
        pass

    # ---- 01 Executive Summary
    story.append(PageBreak()); story.append(SectionBanner("01", "Executive Summary", "Tổng quan năng lực" if B else None))
    story.append(Paragraph(bi("Know how your app handles a price feed",
                              "Hiểu ứng dụng xử lý dữ liệu giá ra sao" if B else None) if B
                           else "Know how your app handles a price feed", S["h2"]))
    story.append(Paragraph(bi(
        "Larklink helps Web3 product and engineering teams test how one staging workflow handles a Chainlink Data Feed before launch. "
        "We agree on the rules for using the price, run four scenarios with your engineer, and deliver evidence you can use in your release review.",
        "Larklink giúp đội sản phẩm và kỹ thuật Web3 kiểm thử cách một luồng staging xử lý dữ liệu giá từ Chainlink Data Feed trước khi ra mắt. "
        "Hai bên thống nhất quy tắc sử dụng giá, kiểm thử bốn tình huống cùng kỹ sư của bạn và bàn giao bằng chứng phục vụ quyết định phát hành." if B else None), S["lead"]))
    story.append(Spacer(1, 4))
    story.append(make_table(
        [("Pilot scope", "Phạm vi pilot") if B else "Pilot scope"],
        [["One ETH/USD feed on Ethereum Mainnet. One staging workflow. Four acceptance scenarios. One versioned evidence pack."
          if not B else ("One ETH/USD feed on Ethereum Mainnet. One staging workflow. Four acceptance scenarios. One versioned evidence pack.",
                         "Một feed ETH/USD trên Ethereum Mainnet. Một luồng staging. Bốn tình huống nghiệm thu. Một bộ bằng chứng có quản lý phiên bản.")]],
        [1.0], TEXT_W, B))
    story.append(Spacer(1, 8))
    story.append(make_table(
        [(("", "")) if B else "", ],
        [],  [1], TEXT_W, B) if False else Spacer(1, 2))
    story.append(make_table(
        [("For the technical lead", "Dành cho phụ trách kỹ thuật") if B else "For the technical lead",
         ("For the release owner", "Dành cho người phụ trách phát hành") if B else "For the release owner"],
        [[("A documented HTTPS connection, a reference client, and machine-readable results. Engineers can trace a result to the policy version, run and evidence record.",
           "Có hướng dẫn kết nối HTTPS, mã tích hợp tham khảo và kết quả để hệ thống xử lý. Kỹ sư có thể truy vết mỗi kết quả về phiên bản chính sách, lần chạy và bản ghi bằng chứng.") if B else
          "A documented HTTPS connection, a reference client, and machine-readable results. Engineers can trace a result to the policy version, run and evidence record.",
          ("A PDF summary and scenario matrix show the observed behavior, unresolved items and evidence available for the agreed test window. Your team owns the launch decision.",
           "Báo cáo PDF và ma trận tình huống ghi rõ hành vi quan sát được, mục cần xử lý và bằng chứng trong khung giờ đã thống nhất. Đội của bạn quyết định phát hành.") if B else
          "A PDF summary and scenario matrix show the observed behavior, unresolved items and evidence available for the agreed test window. Your team owns the launch decision."]],
        [1, 1], TEXT_W, B))
    story.append(Spacer(1, 10))
    story.append(Paragraph(bi("Larklink provides independent Chainlink integration and support. The current pilot is an on-demand, read-only feed check.",
                              "Larklink cung cấp dịch vụ tích hợp và hỗ trợ Chainlink độc lập. Pilot hiện tại kiểm tra feed theo yêu cầu và chỉ đọc dữ liệu on-chain." if B else None), S["note"]))

    # ---- 02 Use Cases
    story.append(Spacer(1, 4))
    story.append(PageBreak()); story.append(SectionBanner("02", "Use Cases", "Khi nào nên dùng" if B else None))
    story.append(Paragraph(bi("Where Feed Policy Check fits", "Khi nào nên dùng Feed Policy Check" if B else None) if B else "Where Feed Policy Check fits", S["h2"]))
    story.append(Paragraph(bi(
        "Start with a staging workflow where a price changes a business decision and your team can observe what the backend does with the result.",
        "Hãy bắt đầu từ một luồng staging mà giá ảnh hưởng đến quyết định nghiệp vụ và đội kỹ thuật có thể quan sát cách backend sử dụng kết quả." if B else None), S["body"]))
    story.append(Spacer(1, 2))
    story.append(make_table(
        [("Use case", "Tình huống") if B else "Use case",
         ("What you verify", "Cần xác minh") if B else "What you verify"],
        [[("Add a price feed before launch", "Tích hợp nguồn giá trước khi ra mắt") if B else "Add a price feed before launch",
          ("Verify how a valid ETH/USD observation reaches the selected business step. Record the run ID where the workflow uses the result.",
           "Xác minh giá ETH/USD hợp lệ đi đến bước nghiệp vụ đã chọn như thế nào. Ghi run ID tại bước sử dụng kết quả.") if B else
          "Verify how a valid ETH/USD observation reaches the selected business step. Record the run ID where the workflow uses the result."],
         [("Change a freshness rule or feed setting", "Thay đổi ngưỡng độ mới hoặc cấu hình feed") if B else "Change a freshness rule or feed setting",
          ("Agree on the feed address, unit, expected decimals and maximum age. Check separately how the application responds to stale values and configuration mismatches.",
           "Thống nhất địa chỉ feed, đơn vị, số chữ số thập phân và tuổi dữ liệu tối đa. Kiểm tra riêng phản ứng của ứng dụng khi giá quá hạn hoặc sai cấu hình.") if B else
          "Agree on the feed address, unit, expected decimals and maximum age. Check separately how the application responds to stale values and configuration mismatches."],
         [("Rehearse a source failure", "Diễn tập khi nguồn dữ liệu lỗi") if B else "Rehearse a source failure",
          ("Observe how the backend handles an RPC timeout or a source error. Verify that it takes the agreed review path and keeps the evidence needed for follow-up.",
           "Quan sát cách backend xử lý khi RPC hết thời gian chờ hoặc nguồn bị lỗi. Xác nhận hệ thống chuyển sang bước rà soát đã thống nhất và giữ bằng chứng để xử lý tiếp.") if B else
          "Observe how the backend handles an RPC timeout or a source error."],
         [("Check fit in the first call", "Xác định mức độ phù hợp trong buổi đầu") if B else "Check fit in the first call",
          ("Bring a proposed feed, one workflow, an engineer who can exercise it, and an approximate launch date. We can use those inputs to define observable acceptance criteria.",
           "Chuẩn bị feed dự kiến, một luồng ứng dụng, kỹ sư có thể chạy thử và ngày ra mắt dự kiến. Hai bên dùng thông tin đó để xác định tiêu chí nghiệm thu có thể quan sát được.") if B else
          "Bring a proposed feed, one workflow, an engineer who can exercise it, and an approximate launch date."]],
        [1, 2.2], TEXT_W, B))

    # ---- 03 Flagship service
    story.append(Spacer(1, 4))
    story.append(PageBreak()); story.append(SectionBanner("03", "Flagship Service — Feed Policy Check", None if not B else "Dịch vụ chủ lực — Kiểm tra feed theo chính sách"))
    story.append(Paragraph(bi(
        "We test one ETH/USD feed on Ethereum Mainnet against a versioned policy approved for one staging workflow. "
        "The policy makes the expected behavior explicit before we run the checks.",
        "Hai bên kiểm thử một feed ETH/USD trên Ethereum Mainnet theo chính sách có phiên bản, đã được duyệt cho một luồng staging. "
        "Chính sách xác định hành vi mong đợi trước khi kiểm thử." if B else None), S["body"]))
    story.append(Spacer(1, 2))
    story.append(make_table(
        [("Policy area", "Nội dung") if B else "Policy area",
         ("What we agree", "Hai bên thống nhất") if B else "What we agree"],
        [[("Feed identity", "Định danh feed") if B else "Feed identity",
          ("Network and chain ID, feed address, ETH/USD unit and expected decimals.",
           "Mạng và chain ID, địa chỉ feed, đơn vị ETH/USD và số chữ số thập phân.") if B else
          "Network and chain ID, feed address, ETH/USD unit and expected decimals."],
         [("Freshness", "Độ mới dữ liệu") if B else "Freshness",
          ("Feed heartbeat, any allowed grace period and the business limit for using an observation.",
           "Chu kỳ cập nhật dự kiến, thời gian gia hạn nếu có và giới hạn tuổi dữ liệu theo nghiệp vụ.") if B else
          "Feed heartbeat, grace period and the business limit for using an observation."],
         [("Application behavior", "Hành vi ứng dụng") if B else "Application behavior",
          ("What the workflow does with a valid price and how it routes each failure for review.",
           "Cách luồng dùng giá hợp lệ và cách chuyển từng trường hợp lỗi sang rà soát.") if B else
          "What the workflow does with a valid price and how it routes each failure for review."],
         [("Evidence and access", "Bằng chứng và truy cập") if B else "Evidence and access",
          ("Application version, test window, endpoint access, evidence references and the designated confirmer.",
           "Phiên bản ứng dụng, khung kiểm thử, quyền truy cập endpoint, mã tham chiếu bằng chứng và người xác nhận.") if B else
          "Application version, test window, endpoint access, evidence references and the designated confirmer."]],
        [1, 2.4], TEXT_W, B))
    story.append(Spacer(1, 8))
    story.append(Paragraph(bi("How the result is evaluated", "Cách đánh giá kết quả" if B else None) if B else "How the result is evaluated", S["h2"]))
    story.append(Paragraph(bi(
        "The API reads the feed at a fixed block, applies the approved policy and records the observation, timestamps and outcome. "
        "The acceptance matrix records the behavior observed in the staging application.",
        "API đọc feed tại một block cố định, áp dụng chính sách đã duyệt và lưu dữ liệu quan sát, thời điểm và kết quả. "
        "Ma trận nghiệm thu ghi hành vi quan sát được trong ứng dụng staging." if B else None), S["body"]))

    # ---- 03b Acceptance matrix
    story.append(Spacer(1, 4))
    story.append(Paragraph("<b>AC-23 ACCEPTANCE MATRIX</b>" + ("  /  MA TRẬN NGHIỆM THU AC‑23" if B else ""), S["kicker"]))
    story.append(Paragraph(bi("Four scenarios to verify", "Bốn tình huống cần xác minh" if B else None) if B else "Four scenarios to verify", S["h2"]))
    story.append(Paragraph(bi(
        "Each row pairs the expected API result with an application behavior for the client engineer to confirm. Controlled failures are exercised in an agreed isolated setup or test window.",
        "Mỗi dòng ghép kết quả API dự kiến với hành vi ứng dụng mà kỹ sư khách hàng cần xác nhận. Các lỗi có kiểm soát được tạo trong môi trường cô lập hoặc khung giờ đã thống nhất." if B else None), S["body"]))
    story.append(Spacer(1, 2))
    story.append(make_table(
        ["Scenario" if not B else ("Scenario", "Tình huống"),
         "Expected API result" if not B else ("Expected API result", "Kết quả API"),
         "What the backend should do" if not B else ("What the backend should do", "Hành vi backend cần xác minh")],
        [["01  Valid price" if not B else ("01  Valid price", "01  Giá hợp lệ"),
          "completed / meets_policy",
          ("Use the approved price in the selected business step. Record the run ID.",
           "Dùng giá hợp lệ ở bước nghiệp vụ đã chọn. Ghi run ID.") if B else "Use the approved price in the selected business step. Record the run ID."],
         ["02  Stale price" if not B else ("02  Stale price", "02  Giá quá hạn"),
          "completed / stale",
          ("Pause the price-dependent step or route to review. Keep the stale observation for comparison.",
           "Tạm dừng bước dùng giá hoặc chuyển sang rà soát. Giữ quan sát cũ để đối chiếu.") if B else "Pause the price-dependent step or route to review."],
         ["03  RPC failure" if not B else ("03  RPC failure", "03  Lỗi RPC"),
          "system_error / unreadable",
          ("Record the source interruption and route to review. Retry only under agreed conditions.",
           "Ghi nhận nguồn gián đoạn và chuyển sang rà soát. Chỉ thử lại theo điều kiện đã thống nhất.") if B else "Record the source interruption and route to review."],
         ["04  Configuration mismatch" if not B else ("04  Configuration mismatch", "04  Sai cấu hình"),
          "completed / config_mismatch",
          ("Block use of the price and send the mismatch to an engineer for investigation.",
           "Chặn sử dụng giá và chuyển thông tin sai lệch cho kỹ sư kiểm tra.") if B else "Block use of the price and send the mismatch to an engineer."]],
        [1.1, 1.1, 1.9], TEXT_W, B))
    story.append(Spacer(1, 6))
    story.append(Paragraph(bi(
        "Each row states the expectation, observed behavior and evidence reference. The reviewer assigns Passed, Needs action or Not checked. "
        "An item without staging evidence remains Not checked for that environment.",
        "Mỗi ca ghi kỳ vọng, hành vi quan sát và mã bằng chứng. Người rà soát đánh dấu Đạt, Cần xử lý hoặc Chưa kiểm tra. "
        "Ca thiếu bằng chứng staging được ghi là Chưa kiểm tra tại môi trường đó." if B else None), S["note"]))

    # ---- 04 Engagement workflow
    story.append(Spacer(1, 4))
    story.append(PageBreak()); story.append(SectionBanner("04", "Engagement Workflow", "Quy trình phối hợp" if B else None))
    story.append(Paragraph(bi(
        "A named technical contact on each side keeps the work tied to one application flow and a clear acceptance record.",
        "Mỗi bên chỉ định một đầu mối kỹ thuật để công việc bám sát một luồng ứng dụng và có hồ sơ nghiệm thu rõ ràng." if B else None), S["body"]))
    story.append(Spacer(1, 2))
    story.append(make_table(
        ["Phase" if not B else ("Phase", "Giai đoạn"),
         "Larklink" ,
         "Your team" if not B else ("Your team", "Đội của bạn")],
        [[  "01  Scope" if not B else ("01  Scope", "01  Chốt phạm vi"),
            ("Document the policy, test scenarios, deliverables and evidence requirements.",
             "Ghi chính sách, ca kiểm thử, đầu ra và yêu cầu bằng chứng.") if B else "Document the policy, test scenarios, deliverables and evidence requirements.",
            ("Identify the feed, workflow, application build and technical contact.",
             "Chọn feed, luồng, phiên bản ứng dụng và đầu mối kỹ thuật.") if B else "Identify the feed, workflow, application build and technical contact."],
         [ "02  Connect" if not B else ("02  Connect", "02  Kết nối"),
            ("Provide the HTTPS endpoint, scoped key and integration guide for the agreed window.",
             "Cấp endpoint HTTPS, key theo hồ sơ và hướng dẫn tích hợp cho khung giờ đã chốt.") if B else "Provide the HTTPS endpoint, scoped key and integration guide.",
            ("Configure the staging backend and confirm it can call the endpoint.",
             "Cấu hình backend staging và xác nhận gọi được endpoint.") if B else "Configure the staging backend and confirm it can call the endpoint."],
         [ "03  Exercise" if not B else ("03  Exercise", "03  Kiểm thử"),
            ("Run the agreed cases, capture the API evidence and review exceptions.",
             "Chạy các ca đã thống nhất, thu thập bằng chứng API và rà soát ngoại lệ.") if B else "Run the agreed cases, capture the API evidence and review exceptions.",
            ("Observe application behavior, capture sanitized evidence and confirm each applicable row.",
             "Quan sát hành vi ứng dụng, chuẩn hóa bằng chứng và xác nhận từng ca.") if B else "Observe application behavior and confirm each applicable row."],
         [ "04  Deliver" if not B else ("04  Deliver", "04  Bàn giao"),
            ("Review and deliver the versioned pack. Record unresolved items and close the agreed access window.",
             "Rà soát và bàn giao bộ hồ sơ có phiên bản. Ghi việc tồn đọng và đóng cửa sổ truy cập.") if B else "Review and deliver the versioned pack.",
            ("Review the evidence, assign follow-ups and decide whether to proceed with release.",
             "Xem bằng chứng, phân công việc cần xử lý và quyết định phát hành.") if B else "Review the evidence and decide whether to proceed with release."]],
        [0.9, 1.5, 1.5], TEXT_W, B))

    # ---- 05 Integration + diagram
    story.append(Spacer(1, 4))
    story.append(PageBreak()); story.append(SectionBanner("05", "Technical Integration", "Kết nối kỹ thuật" if B else None))
    story.append(Paragraph(bi("Connect from your staging backend", "Kết nối từ backend staging của bạn" if B else None) if B else "Connect from your staging backend", S["h2"]))
    story.append(Paragraph(bi(
        "The backend calls a private, agreed HTTPS endpoint with a request-scoped Bearer key. Larklink reads the approved feed through Ethereum RPC and returns a result your application can reference.",
        "Backend gọi endpoint HTTPS riêng đã thống nhất bằng Bearer key giới hạn theo hồ sơ. Larklink đọc feed đã duyệt qua Ethereum RPC và trả về kết quả có mã tham chiếu cho ứng dụng." if B else None), S["body"]))
    story.append(Spacer(1, 6))
    en_lbls = ["Client staging backend", "Larklink Feed Policy Check API", "Ethereum RPC node", "Chainlink ETH/USD Data Feed"]
    vi_lbls = ["Backend staging của khách", "API Larklink", "RPC Ethereum", "Chainlink Data Feed"]
    if B:
        labels = ["Client staging|Backend staging" , "Larklink Check API", "Ethereum RPC", "Chainlink Feed"]
    else:
        labels = ["Client staging backend", "Larklink Check API", "Ethereum RPC", "Chainlink Feed"]
    labels = {
        "0": "Client staging|Backend staging của khách" if B else "Client staging backend",
        "1": "Larklink Check API|Feed Policy Check" if B else "Larklink Check API",
        "2": "Ethereum RPC",
        "3": "Chainlink ETH/USD|Data Feed",
        
        
        "legend": "1  HTTPS · POST run + GET result;;2  Ethereum RPC read (eth_call);;3  answer() view at a fixed block" + (" / Bước 2 đọc dữ liệu qua RPC, bước 3 đọc feed" if B else ""),
    }
    story.append(Diagram(labels, TEXT_W))
    story.append(Spacer(1, 8))
    story.append(Paragraph(bi("Submit and retrieve", "Gửi yêu cầu và đọc kết quả" if B else None) if B else "Submit and retrieve", S["h2"]))
    story.append(Paragraph(bi(
        "POST /v1/feed-checks starts a run for the agreed request and policy. The 202 response includes a run ID and Location. GET the run to retrieve its final status, outcome and evidence ID.",
        "POST /v1/feed-checks tạo lần chạy cho hồ sơ và chính sách đã chốt. Phản hồi 202 trả run ID và Location. Dùng GET để đọc trạng thái cuối, kết quả và evidence ID." if B else None), S["body"]))
    story.append(Paragraph(bi("Repeat safely after a lost response", "Gửi lại an toàn khi mất phản hồi" if B else None) if B else "Repeat safely after a lost response", S["h2"]))
    story.append(Paragraph(bi(
        "If the POST result is unknown, resend the same payload and idempotency key. The existing run ID is returned. For a new check, the operator marks the request Ready again and the backend uses a new key.",
        "Nếu chưa biết POST đã được tiếp nhận hay chưa, gửi lại cùng payload và idempotency key để nhận lại run ID cũ. Với lần kiểm tra mới, Operator chuyển hồ sơ về Ready và backend dùng idempotency key mới." if B else None), S["body"]))

    # ---- runtime behavior
    story.append(Spacer(1, 6))
    story.append(Paragraph("<b>RUNTIME BEHAVIOR</b>" + ("  /  HÀNH VI KHI CHẠY" if B else ""), S["kicker"]))
    story.append(make_table(
        ["Event" if not B else ("Event", "Tình huống"),
         "Backend action" if not B else ("Backend action", "Hành động của backend")],
        [[("POST acknowledged", "Đã nhận phản hồi POST") if B else "POST acknowledged",
          ("Persist the run ID and poll the Location endpoint until the agreed deadline.",
           "Lưu run ID và gọi endpoint trong Location cho đến hạn đã thống nhất.") if B else "Persist the run ID and poll the Location endpoint."],
         [("POST response lost", "Mất phản hồi POST") if B else "POST response lost",
          ("Resend the identical payload and idempotency key. Reuse the run ID returned by the API.",
           "Gửi lại nguyên payload và idempotency key. Dùng lại run ID mà API trả về.") if B else "Resend the identical payload and idempotency key."],
         [("Price meets policy", "Giá đạt chính sách") if B else "Price meets policy",
          ("Use the price for the agreed step. Preserve decimal string precision when storing the result.",
           "Dùng giá ở bước đã thống nhất. Giữ nguyên độ chính xác của chuỗi thập phân.") if B else "Use the price for the agreed step."],
         [("Failure or missing result", "Lỗi hoặc thiếu kết quả") if B else "Failure or missing result",
          ("Keep the run ID or evidence reference and route to review under the agreed policy.",
           "Giữ run ID hoặc mã bằng chứng và chuyển sang rà soát theo chính sách đã chốt.") if B else "Keep the run ID or evidence reference and route to review."]],
        [1, 2.6], TEXT_W, B))
    story.append(Spacer(1, 5))
    story.append(Paragraph(bi("Repeating the check", "Thực hiện lần kiểm tra mới" if B else None) if B else "Repeating the check", S["h2"]))
    story.append(Paragraph(bi(
        "A new check uses a new idempotency key after the operator returns the request to Ready. An approved retry can also link the failed run through retryOfRunId.",
        "Lần kiểm tra mới dùng idempotency key mới sau khi Operator chuyển hồ sơ về Ready. Lần thử lại đã được duyệt có thể liên kết lần chạy lỗi qua retryOfRunId." if B else None), S["body"]))

    # ---- 06 Deliverables
    story.append(Spacer(1, 4))
    story.append(PageBreak()); story.append(SectionBanner("06", "Deliverables & Evidence", "Sản phẩm bàn giao" if B else None))
    story.append(Paragraph(bi(
        "The handoff gives decision-makers a readable summary and engineers the identifiers needed to review individual results.",
        "Bộ bàn giao cung cấp bản tổng hợp cho người duyệt và các mã tham chiếu để kỹ sư rà soát từng kết quả." if B else None), S["body"]))
    story.append(Spacer(1, 2))
    story.append(make_table(
        ["Deliverable" if not B else ("Deliverable", "Hạng mục"),
         "What it contains" if not B else ("What it contains", "Nội dung bàn giao")],
        [[("Versioned PDF report", "Báo cáo PDF có phiên bản") if B else "Versioned PDF report",
          ("Agreed scope, policy, findings, open issues and outcome summary for the test window.",
           "Phạm vi, chính sách, phát hiện, vấn đề còn mở và tổng hợp kết quả trong khung kiểm thử.") if B else "Agreed scope, policy, findings, open issues and outcome summary."],
         [("Structured JSON", "JSON có cấu trúc") if B else "Structured JSON",
          ("Machine-readable report with scope, results, traceability references and review metadata.",
           "Báo cáo để hệ thống xử lý, gồm phạm vi, kết quả, mã truy vết và thông tin rà soát.") if B else "Machine-readable report with traceability references."],
         [("AC-23 appendix", "Phụ lục AC-23") if B else "AC-23 appendix",
          ("Scenario-level expectations, observed behavior, status, confirmer and evidence references.",
           "Kỳ vọng, hành vi quan sát, trạng thái, người xác nhận và mã bằng chứng của từng ca.") if B else "Scenario-level expectations, observed behavior, status, confirmer and evidence."],
         [("Integration handoff", "Bàn giao kết nối") if B else "Integration handoff",
          ("Approved endpoint and access window, policy identifiers, request and response guidance, and retry behavior.",
           "Endpoint và cửa sổ truy cập đã duyệt, mã chính sách, hướng dẫn request/response và cách thử lại.") if B else "Approved endpoint, access window and retry behavior."]],
        [1, 2.6], TEXT_W, B))
    story.append(Spacer(1, 5))
    story.append(Paragraph(bi(
        "The evidence record links a run to its policy and build context. Delivered PDF and JSON files have SHA-256 verification. If a correction is needed, a new version preserves the original delivery history.",
        "Bản ghi bằng chứng liên kết lần chạy với chính sách và bản build. Tệp PDF và JSON bàn giao được đối chiếu bằng SHA-256. Khi cần sửa, phiên bản mới giữ lịch sử bàn giao ban đầu." if B else None), S["note"]))

    # ---- 07 Sample report
    story.append(Spacer(1, 4))
    story.append(PageBreak()); story.append(SectionBanner("07", "Sample Report — Stale-price Finding", "Báo cáo mẫu — Giá quá hạn" if B else None))
    story.append(Paragraph(bi(
        "This sample page summarizes one controlled run from Larklink's internal rehearsal. It illustrates the format of a finding and the evidence trail your team would receive.",
        "Trang mẫu tóm tắt một lần chạy có kiểm soát trong buổi diễn tập nội bộ của Larklink. Nội dung minh họa cách trình bày phát hiện và đường dẫn truy vết bằng chứng khi bàn giao." if B else None), S["body"]))
    badge = "INTERNAL REHEARSAL  /  CONTROLLED RPC"
    badge_vi = "DIỄN TẬP NỘI BỘ  /  RPC CÓ KIỂM SOÁT"
    badge_txt = badge if not B else f"{badge}  ·  {badge_vi}"
    bt = Paragraph(f"<font name='SegB' color='{'#0E9F8D'}' size='8.4'>{esc(badge_txt)}</font>", st("bd", textColor=TEAL))
    story.append(bt)
    story.append(Spacer(1, 4))
    story.append(make_table(
        ["Field" if not B else ("Field", "Trường"), "Sample report extract" if not B else ("Sample report extract", "Trích báo cáo mẫu")],
        [[("Request and version", "Hồ sơ và phiên bản") if B else "Request and version", "HS-DF-E2E-SAMPLE  /  v2"],
         [("Application build", "Phiên bản ứng dụng") if B else "Application build", "e2e-local-sample-v1"],
         [("Case / API outcome", "Ca / Kết quả API") if B else "Case / API outcome", "AC-23.2  /  completed, stale"],
         [("Observed behavior", "Hành vi quan sát") if B else "Observed behavior",
          ("The sample application routed the case to review.", "Ứng dụng mẫu đã chuyển ca sang rà soát.") if B else "The sample application routed the case to review."],
         [("Rehearsal assessment", "Đánh giá diễn tập") if B else "Rehearsal assessment",
          ("Passed in the controlled sample. Client staging confirmation is pending.", "Đạt trong mẫu có kiểm soát. Chờ xác nhận trên staging của khách.") if B else "Passed in the controlled sample. Staging confirmation pending."],
         ["Run ID", "LC-f77c56ec-bea3-4d0d-893f-e5ca180f8568"],
         ["Evidence ID", "EV-f77c56ec-bea3-4d0d-893f-e5ca180f8568"]][:6],
        [1, 2.4], TEXT_W, B))
    story.append(Spacer(1, 5))
    story.append(Paragraph(bi("Follow-up in your staging session", "Việc kiểm tra tiếp trên staging của bạn" if B else None) if B else "Follow-up in your staging session", S["h2"]))
    story.append(Paragraph(bi(
        "Confirm that your application records the run ID, holds the price-dependent action and routes the case to the agreed reviewer. Record that observation in your acceptance matrix.",
        "Xác nhận ứng dụng lưu run ID, tạm dừng thao tác phụ thuộc vào giá và chuyển ca cho người rà soát đã thống nhất. Ghi nhận quan sát đó trong ma trận nghiệm thu." if B else None), S["body"]))

    # ---- 08 Acceptance & handoff + data
    story.append(Spacer(1, 4))
    story.append(PageBreak()); story.append(SectionBanner("08", "Acceptance, Handoff & Data Handling", "Nghiệm thu, bàn giao và dữ liệu" if B else None))
    story.append(Paragraph(bi(
        "The review focuses on the approved policy and what happened in the specific application build, environment and test window.",
        "Buổi rà soát bám theo chính sách đã duyệt và hành vi quan sát được trong phiên bản ứng dụng, môi trường và khung giờ kiểm thử cụ thể." if B else None), S["body"]))
    story.append(Spacer(1, 2))
    story.append(make_table(
        ["Topic" if not B else ("Topic", "Chủ đề"),
         "How it works" if not B else ("How it works", "Cách triển khai")],
        [[("Compare expected vs observed", "Đối chiếu kỳ vọng và kết quả") if B else "Compare expected vs observed",
          ("For each scenario, review the API outcome, the backend action and the evidence linked to the run. Confirm the scenario only when its application behavior has been observed.",
           "Với từng ca, đối chiếu kết quả API, hành động của backend và bằng chứng gắn với lần chạy. Xác nhận ca khi đã quan sát được hành vi của ứng dụng.") if B else "For each scenario, review the API outcome and the evidence linked to the run."],
         [("Record open items", "Ghi lại các mục còn mở") if B else "Record open items",
          ("For Needs action or Not checked, record the reason, the next step and who owns it. A follow-up run is recorded against the relevant scope and report version.",
           "Với ca Cần xử lý hoặc Chưa kiểm tra, ghi lý do, bước tiếp theo và người phụ trách. Lần chạy tiếp theo được ghi theo phạm vi và phiên bản báo cáo.") if B else "Record the reason, next step and owner for each open item."],
         [("Access window and credentials", "Cửa sổ truy cập và xác thực") if B else "Access window and credentials",
          ("Use a private HTTPS route and a request-scoped key loaded from the backend secret store. Agree on UTC opening/closing times, key expiry and who revokes it.",
           "Dùng đường HTTPS riêng và key theo hồ sơ. Thống nhất giờ mở/đóng theo UTC, hạn key và người thu hồi.") if B else "Private HTTPS route, request-scoped key, agreed UTC window."],
         [("Evidence and retention", "Bằng chứng và thời hạn lưu") if B else "Evidence and retention",
          ("Exchange the minimum configuration and evidence needed. Sanitize shared logs and screenshots. Agree on recipients, storage and retention before the session.",
           "Chỉ trao đổi cấu hình và bằng chứng cần thiết. Ẩn thông tin nhạy cảm. Thống nhất người nhận, nơi lưu và thời hạn lưu trước buổi kiểm thử.") if B else "Exchange the minimum needed; sanitize shared artifacts."],
         [("Read-only pilot boundary", "Phạm vi chỉ đọc") if B else "Read-only pilot boundary",
          ("The pilot reads feed observations on demand. Internal operations and evidence storage stay within Larklink's approved environment.",
           "Pilot đọc dữ liệu feed theo yêu cầu. Công cụ vận hành và kho bằng chứng được giữ trong môi trường đã duyệt của Larklink.") if B else "The pilot reads feed observations on demand only."]],
        [1, 2.6], TEXT_W, B))

    # ---- 09 Additional capabilities
    story.append(Spacer(1, 4))
    story.append(PageBreak()); story.append(SectionBanner("09", "Additional Capabilities", "Năng lực mở rộng" if B else None))
    story.append(Paragraph(bi(
        "The status below describes the evidence currently available for each capability. Any separate engagement requires an agreed scope and approval.",
        "Trạng thái dưới đây phản ánh bằng chứng hiện có cho từng năng lực. Mỗi hạng mục triển khai riêng cần có phạm vi và phê duyệt tương ứng." if B else None), S["body"]))
    story.append(Spacer(1, 2))
    story.append(make_table(
        ["Capability" if not B else ("Capability", "Năng lực"),
         "What it covers" if not B else ("What it covers", "Phạm vi"),
         "Current status" if not B else ("Current status", "Trạng thái")],
        [[("Feed check CLI", "CLI kiểm tra feed") if B else "Feed check CLI",
          ("Feed health and integration configuration checks.", "Kiểm tra tình trạng feed và cấu hình tích hợp.") if B else "Feed health and configuration checks.",
          ("Local implementation and tests. Release requires approval.", "Đã triển khai và kiểm thử local. Phát hành cần phê duyệt.") if B else "Local implementation and tests. Release requires approval."],
         [("ETH valuation", "Định giá ETH") if B else "ETH valuation",
          ("A client-supplied ETH balance and a fresh ETH/USD observation.", "Số dư ETH do khách cung cấp và giá ETH/USD còn hiệu lực.") if B else "Client-supplied balance + fresh ETH/USD observation.",
          ("Planned DF add-on. Rehearsal and approval required.", "Hạng mục bổ sung. Cần diễn tập và được duyệt.") if B else "Planned DF add-on. Rehearsal and approval required."],
         [("Reserve feed check", "Kiểm tra feed dự trữ") if B else "Reserve feed check",
          ("One on-demand reserve observation with unit, timestamp and threshold.", "Đọc dữ liệu dự trữ theo yêu cầu, kèm đơn vị, thời điểm, ngưỡng.") if B else "One on-demand reserve observation.",
          ("Defined scope. Rehearsal and approval required.", "Đã xác định phạm vi. Cần diễn tập và được duyệt.") if B else "Defined scope. Rehearsal and approval required."],
         [("Chainlink CRE", "Chainlink CRE") if B else "Chainlink CRE",
          ("Workflow intake, simulation evidence and follow-up issues.", "Tiếp nhận workflow, bằng chứng mô phỏng và mục cần xử lý.") if B else "Workflow intake and simulation evidence.",
          ("Prototype and local preparation. Live scope requires approval.", "Đã có nguyên mẫu và chuẩn bị local. Cần phê duyệt.") if B else "Prototype and local preparation."],
         [("Report attestation", "Xác thực báo cáo on-chain") if B else "Report attestation",
          ("Records a version reference and SHA-256 manifest hash.", "Ghi nhận mã phiên bản và SHA-256 của manifest.") if B else "Records version reference and SHA-256 manifest hash.",
          ("Local Hardhat tests. Network deployment pending.", "Đã kiểm thử Hardhat local. Chờ triển khai mạng.") if B else "Local Hardhat tests. Network deployment pending."]],
        [1.1, 1.6, 1.4], TEXT_W, B))

    # ---- 10 API appendix
    story.append(Spacer(1, 4))
    story.append(PageBreak()); story.append(SectionBanner("10", "Technical Appendix", "Phụ lục kỹ thuật" if B else None))
    story.append(Paragraph(bi(
        "The sample below shows the three identifiers in the request body and the subset of result fields a backend can use for routing and traceability. Values are illustrative.",
        "Ví dụ dưới đây cho thấy ba mã định danh trong request và một phần các trường kết quả để backend điều hướng và truy vết. Các giá trị dùng để minh họa." if B else None), S["body"]))
    story.append(Spacer(1, 4))
    story.append(CodeBlock(["POST /v1/feed-checks"],
                           '{  "requestId": "HS-STAGING-EXAMPLE",\n  "policyId": "ETH-USD-STAGING-EXAMPLE",\n  "policyVersion": "1"}'))
    story.append(Spacer(1, 6))
    story.append(CodeBlock(["GET /v1/feed-checks/<runId>"],
                           '{  "runId": "LC-00000000-0000-4000-8000-000000000001",\n  "status": "completed",\n  "observationResult": "meets_policy",\n  "evidenceId": "EV-00000000-0000-4000-8000-000000000001"}'))
    story.append(Spacer(1, 6))
    story.append(Paragraph(bi("Polling and error handling", "Polling và xử lý lỗi" if B else None) if B else "Polling and error handling", S["h2"]))
    story.append(Paragraph(bi(
        "Poll no more often than once every two seconds. For a terminal failure or an agreed timeout, retain the run ID and route to review. If the run ID is known after a restart, resume GET for that run.",
        "Gọi GET cách nhau ít nhất hai giây. Khi có lỗi cuối hoặc hết thời gian đã chốt, giữ run ID và chuyển sang rà soát. Nếu biết run ID sau khi khởi động lại, tiếp tục GET theo ID đó." if B else None), S["body"]))

    # ---- contact
    story.append(Spacer(1, 6))
    story.append(Paragraph("<b>NEXT STEP</b>" + ("  /  BƯỚC TIẾP THEO" if B else ""), S["kicker"]))
    story.append(Paragraph(bi("Discuss a staging pilot", "Trao đổi về pilot trên staging" if B else None) if B else "Discuss a staging pilot", S["h2"]))
    story.append(Paragraph(bi(
        "Tell us what your team plans to launch and where an ETH/USD price affects the workflow. We can use a scoping conversation to confirm the pilot fit, responsibilities and acceptance evidence.",
        "Hãy cho Larklink biết đội của bạn dự kiến phát hành gì và giá ETH/USD ảnh hưởng ở bước nào. Buổi trao đổi phạm vi sẽ giúp hai bên thống nhất mức độ phù hợp, trách nhiệm và bằng chứng nghiệm thu." if B else None), S["body"]))
    story.append(Spacer(1, 2))
    story.append(make_table(
        ["Send us" if not B else ("Send us", "Thông tin gửi trước"),
         "What is useful" if not B else ("What is useful", "Chi tiết cần có")],
        [[("Feed and network", "Feed và mạng") if B else "Feed and network",
          ("The feed, chain and expected unit.", "Feed, blockchain và đơn vị dự kiến.") if B else "The feed, chain and expected unit."],
         [("Staging workflow", "Luồng staging") if B else "Staging workflow",
          ("The business step that consumes the price and how it should handle a failure.", "Bước nghiệp vụ sử dụng giá và cách dự kiến xử lý lỗi.") if B else "The business step that consumes the price."],
         [("Timing", "Thời điểm") if B else "Timing",
          ("Tentative release date and a proposed test window.", "Ngày phát hành dự kiến và khung kiểm thử đề xuất.") if B else "Tentative release date and a proposed test window."],
         [("Technical contact", "Đầu mối kỹ thuật") if B else "Technical contact",
          ("The engineer who can exercise the staging workflow and confirm observations.", "Kỹ sư có thể chạy luồng staging và xác nhận kết quả.") if B else "The engineer who can exercise the staging workflow."]],
        [1, 2.6], TEXT_W, B))
    story.append(Spacer(1, 6))
    story.append(Paragraph(bi("Commercial terms", "Điều kiện thương mại" if B else None) if B else "Commercial terms", S["h2"]))
    story.append(Paragraph(bi(
        "Pricing is provided in a separate, scope-based quotation. The scope confirmation covers deliverables, schedule, responsibilities and acceptance criteria.",
        "Chi phí được gửi trong báo giá riêng theo phạm vi. Hai bên xác nhận sản phẩm bàn giao, lịch, trách nhiệm và tiêu chí nghiệm thu trước khi triển khai." if B else None), S["body"]))
    story.append(Spacer(1, 10))
    story.append(ContactCard(B))
    return story

class ContactCard(Flowable):
    """Navy banner card with the call to action and contact details."""
    def __init__(self, bilingual):
        super().__init__()
        self.bilingual = bilingual
        self.w, self.h = 0, 118

    def wrap(self, availWidth, availHeight):
        self.w = availWidth
        self.h = 118 if not self.bilingual else 130
        return (availWidth, self.h)

    def draw(self):
        c = self.canv
        w, h = self.w, self.h
        c.setFillColor(NAVY)
        c.roundRect(0, 0, w, h, 8, fill=1, stroke=0)
        c.setFillColor(TEAL)
        c.roundRect(0, h - 6, w, 6, 3, fill=1, stroke=0)
        c.setFillColor(colors.white)
        c.setFont("SegB", 13)
        c.drawString(16, h - 34, "Ninh \"Eddy\" Quang Thành")
        c.setFont("Seg", 9.5)
        c.setFillColor(colors.HexColor("#BFDCF9"))
        c.drawString(16, h - 52, "mr.ninhquangthanh@gmail.com   ·   Larklink · Independent Chainlink Integration & Support")
        c.setFillColor(TEAL)
        c.setFont("SegB", 10.5)
        label = "Discuss a staging pilot" if not self.bilingual else "Trao đổi về pilot trên staging"
        c.drawString(16, 30, label)
        c.setFillColor(colors.HexColor("#8FB0CC"))
        c.setFont("Seg", 8.6)
        note = ("Bring one feed, one workflow, one engineer — we define observable acceptance together."
                if not self.bilingual else
                "Cần một feed, một luồng ứng dụng, một kỹ sư — hai bên cùng thống nhất tiêu chí nghiệm thu.")
        c.drawString(16, 14, note)


# ---------------------------------------------------------------- page furniture
def cover(cv, doc, bilingual):
    W, H = A4
    cv.saveState()
    cv.setFillColor(NAVY)
    cv.rect(0, 0, W, H, fill=1, stroke=0)
    # decorative shapes
    cv.setFillColor(NAVY2)
    cv.circle(W * 1.06, H * 0.18, W * 0.55, fill=1, stroke=0)
    cv.setFillColor(colors.HexColor("#1C5A99"))
    cv.circle(W * -0.12, H * 1.05, W * 0.5, fill=1, stroke=0)
    cv.setStrokeColor(BLUE)
    cv.setLineWidth(3)
    cv.line(60, H - 210, 240, H - 210)
    cv.setFillColor(colors.HexColor("#8FB8E8"))
    cv.setFont("SegB", 10)
    cv.drawString(60, H - 190, "CAPABILITY STATEMENT  /  " + ("ENGLISH" if not bilingual else "ENGLISH + VIETNAMESE"))
    cv.setFillColor(colors.white)
    cv.setFont("Seg", 56)
    cv.drawString(56, H - 300, "Larklink")
    cv.setFont("SegL", 17.5)
    cv.setFillColor(colors.HexColor("#BFDCF9"))
    cv.drawString(60, H - 336, "Independent Chainlink Integration & Support")
    if bilingual:
        cv.setFont("SegL", 13)
        cv.drawString(60, H - 358, "Tích hợp và hỗ trợ Chainlink độc lập")
    cv.setFont("Seg", 11.5)
    cv.setFillColor(colors.white)
    cv.drawString(60, H - 402, "Staging acceptance testing for Chainlink Data Feeds")
    if bilingual:
        cv.setFont("Seg", 9.5)
        cv.setFillColor(colors.HexColor("#9FC3EA"))
        cv.drawString(60, H - 420, "Kiểm thử nghiệm thu Chainlink Data Feeds trên staging")
    cv.setFont("Seg", 9.5)
    cv.setFillColor(colors.HexColor("#8FB0CC"))
    cv.drawString(60, 120, "For teams evaluating how a price feed behaves in one application workflow before launch.")
    if bilingual:
        cv.drawString(60, 104, "Dành cho đội dự án cần xác minh cách ứng dụng xử lý một nguồn giá trước khi phát hành.")
    cv.setStrokeColor(BLUE)
    cv.setLineWidth(1.2)
    cv.line(60, 88, W - 60, 88)
    cv.setFillColor(colors.HexColor("#8FB0CC"))
    cv.setFont("Seg", 9.5)
    cv.drawString(60, 66, 'Ninh "Eddy" Quang Thành   ·   mr.ninhquangthanh@gmail.com')
    cv.setFont("SegB", 8.5)
    cv.drawString(60, 48, "LARKLINK · CAPABILITY STATEMENT")
    cv.restoreState()

def body_page(cv, doc, title):
    cv.saveState()
    W, H = A4
    cv.setStrokeColor(BLUE)
    cv.setLineWidth(2.2)
    cv.line(46, H - 24, W - 46, H - 24)
    cv.setFillColor(colors.HexColor("#7F94A8"))
    cv.setFont("SegB", 7.6)
    cv.drawString(46, H - 34, "LARKLINK · CAPABILITY STATEMENT")
    cv.setFont("Seg", 7.6)
    cv.drawRightString(W - 46, 30, f"Page {cv.getPageNumber():02d}")
    cv.setFont("SegB", 7.2)
    cv.drawString(46, 30, "Larklink · Independent Chainlink Integration & Support")
    cv.setStrokeColor(LINE)
    cv.setLineWidth(0.8)
    cv.line(46, 42, W - 46, 42)
    cv.restoreState()

# ---------------------------------------------------------------- doc build
def build(mode, out_name, title_header):
    doc_mode = mode
    snapshot = {}
    for attempt in range(2):
        PAGE_LOG.clear()
        PAGE_LOG.update(snapshot)
        doc_path = out_name if attempt else out_name + "_pass1.pdf"
        doc = BaseDocTemplate(os.path.join(OUT_DIR, doc_path), pagesize=A4,
                              leftMargin=46, rightMargin=46, topMargin=64, bottomMargin=52,
                              title=title_header, author="Larklink")
        frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="f")
        doc.addPageTemplates([
            PageTemplate(id="cover", frames=[frame], onPage=lambda c, d, m=mode: cover(c, d, m == "bilingual")),
            PageTemplate(id="body", frames=[frame], onPage=lambda c, d: body_page(c, d, "")),
        ])
        story = [NextPageTemplate("body")]
        story.append(Spacer(1, 1))       # cover page: furniture drawn on canvas
        story.append(PageBreak())
        story.append(Paragraph("IN THIS DOCUMENT" + ("  /  TRONG HỒ SƠ NÀY" if mode == "bilingual" else ""), S["kicker"]))
        titles = [(n, en, vi) for n, (en, vi) in enumerate([
            ("Executive Summary", "Tổng quan năng lực"),
            ("Use Cases", "Khi nào nên dùng"),
            ("Flagship Service — Feed Policy Check", "Dịch vụ chủ lực — Kiểm tra feed"),
            ("Engagement Workflow", "Quy trình phối hợp"),
            ("Technical Integration", "Kết nối kỹ thuật"),
            ("Deliverables & Evidence", "Sản phẩm bàn giao"),
            ("Sample Report — Stale-price Finding", "Báo cáo mẫu — Giá quá hạn"),
            ("Acceptance, Handoff & Data Handling", "Nghiệm thu, bàn giao và dữ liệu"),
            ("Additional Capabilities", "Năng lực mở rộng"),
            ("Technical Appendix", "Phụ lục kỹ thuật"),
        ], start=1)]
        rows = []
        for n, en, vi in titles:
            title_cell = (f"{n:02d}  {en}", f"{n:02d}  {vi}") if mode == "bilingual" else f"{n:02d}  {en}"
            pg = str(PAGE_LOG.get(en, "00")).zfill(2)
            rows.append([title_cell, pg])
        story.append(make_table(["Section", "Page"], rows, [3, 0.6], doc.width, mode == "bilingual"))
        story.append(Spacer(1, 14))
        story.append(Paragraph(
            f"<font name='SegL' size='12.5' color='#22344b'>"
            "This statement describes the Feed Policy Check pilot: how an application can be checked against a Chainlink price feed before launch, "
            "and the evidence pack a release owner receives.</font>", S["lead"]))
        story.extend(build_flow(mode))
        doc.build(story)
        if attempt == 0:
            snapshot = dict(PAGE_LOG)
    os.remove(os.path.join(OUT_DIR, out_name + "_pass1.pdf"))
    return os.path.join(OUT_DIR, out_name)

if __name__ == "__main__":
    p1 = build("en", "Larklink-Capability-Statement-EN.pdf", "Larklink Capability Statement (EN)")
    p2 = build("bilingual", "Larklink-Capability-Statement-EN-VI.pdf", "Hồ sơ năng lực Larklink (EN+VI)")
    print(p1)
    print(p2)
