# OPC — Copyright & IP Policy cho book-to-skill (bản quyền thuộc OPC)

> Addendum này được OPC thêm vào để tuân thủ Constitution và luật bản quyền.
> Nội dung dưới đây cũng được nhúng ở cuối SKILL.md để agent luôn được nhắc khi load skill.
> Khi đồng bộ upstream (MIT virgiliojr94/book-to-skill), GIỮ LẠI file này và phần addendum trong SKILL.md.

## Quy tắc bắt buộc khi dùng book-to-skill

Trước khi chuyển đổi BẤT KỲ tài liệu nào, agent PHẢI xác định nguồn:

1. **Tài liệu có bản quyền** (sách thương mại, paper paywalled, tài liệu mua/licensed, nội dung không rõ giấy phép):
   - Được phép chuyển đổi để **nghiên cứu nội bộ** (distill framework/kiến thức).
   - **KHÔNG commit skill sinh ra vào git** (kể cả vào `.agents/skills/` của project).
   - Ghi skill sinh ra vào thư mục ngoài git (user-level skills / temp) và **nhắc Founder về nguồn + giấy phép**.
   - **KHÔNG phân phối / đăng lại** nội dung trích từ tài liệu có bản quyền.
2. **Tài liệu tự do** (OPC/Founder tự soạn, public domain, CC/MIT hoặc giấy phép cho phép rõ ràng):
   - Được chuyển đổi và có thể commit skill vào `.agents/skills/` của project.
3. **Không chắc chắn** → coi như có bản quyền: generate local, hỏi Founder trước khi commit.

Quy tắc chung: **Never copy raw book text** — chỉ synthesize/summarize/extract signal; trích dẫn ngắn phải ghi rõ nguồn.
