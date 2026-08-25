# Artifacts — Knowledge & Evidence System

> **Artifact First** (CLAUDE.md §8): mọi quyết định quan trọng phải thành file bền vững, không nằm trong context hội thoại.

## Phân biệt hai loại

| Loại | Thư mục | Ý nghĩa |
|---|---|---|
| **Artifact** (evidence) | `artifacts/` | Báo cáo, memo, review, decision — bằng chứng ra quyết định |
| **Product source** (implementation) | `products/` | Code, PRD, SKU, changelog của từng sản phẩm |

**Không trộn hai thứ này.** Evidence nằm ở `artifacts/`, implementation nằm ở `products/`.

## Các thư mục con

| Thư mục | Chứa gì | Agent tạo |
|---|---|---|
| `research/` | Research Memo, market/competitor report | R&D |
| `product/` | PRD snapshot, pricing decisions | Product |
| `quant/` | Quant Report, backtest, validation | Quant |
| `risk/` | Risk Report, limits, kill switch | Risk |
| `security/` | Security Report, credential boundary | Security |
| `qa/` | QA Report, regression | QA |
| `legal/` | Compliance Report (PASS/FLAG/BLOCK) | Legal |
| `beta/` | Beta plan & evaluation | Founder + Product |
| `release/` | Release records (transaction) | Founder |
| `monitoring/` | Incident & monitoring reports | Ops |

## Naming convention

```
<YYYYMMDD>-<product-slug>-<artifact-type>.md
Ví dụ: 20260825-h4-spot-system-research-memo.md
```

Release record dùng dạng: `releases/<product>-<version>.md` (vd `h4-btc-spot-v1.3.0.md`).
