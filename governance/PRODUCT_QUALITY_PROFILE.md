# Product Quality Profile

> **P0-H04.** Thay "một bộ score cố định cho mọi sản phẩm" bằng **profile theo loại sản phẩm**. Giữ hard gate.

## Vấn đề

`CLAUDE.md` §5 có 8 dimension + threshold chung. Nhưng:
- Risk Calculator không cần `Execution = 80`.
- Automated Trading System cần đủ 8 dimension.

## Đề xuất

Chia: **Core dimensions** (áp mọi sản phẩm) + **Product-specific dimensions** (theo SKU type).

### Core (luôn áp dụng)

`Methodology`, `Transparency`, `Documentation`, `Compliance`.

### Product-specific

| SKU type | Dimensions áp dụng |
|---|---|
| **Indicator / Strategy** (SKU 001) | Core + `Robustness` |
| **Automated Trading System** (SKU 002) | Core + `Robustness`, `Risk`, `Execution`, `Security` |
| **AI Trading System** (SKU 003) | SKU 002 + AI explainability / monitoring |

### Threshold (giữ từ `CLAUDE.md` §5)

| Dimension | Minimum |
|---|---|
| Methodology | 75 |
| Robustness | 80 |
| Risk | 85 |
| Execution | 80 |
| Transparency | 90 |
| Documentation | 85 |
| Security | 90 |
| Compliance | 90 |

## Quy tắc

1. Dimension nào **áp dụng** → phải đạt minimum. Không dimension nào áp dụng mà dưới minimum → **BLOCK**.
2. Quality Profile **không override hard gate** (Security / Compliance / Legal).
3. Profile cụ thể của từng product ghi trong `PRD` (xem `products/README.md`).
