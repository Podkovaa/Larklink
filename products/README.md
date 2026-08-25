# Products — Source (implementation)

Đây là nơi chứa **source** (implementation) của từng sản phẩm — KHÁC với `artifacts/` (evidence).

## Convention cấu trúc một product

```
products/
└── <product-slug>/           # vd: h4-spot-system (Phase 1)
    ├── PRD.md                 # Product Requirement Document
    ├── SKU.md                 # SKU ladder & pricing
    ├── strategy/              # strategy logic, indicators
    ├── risk/                  # risk rules, limits, kill switch
    ├── docs/                  # user docs, automation guide
    └── changelog.md           # version history
```

## Quy tắc

- Product source = implementation, artifact = evidence — **không trộn**.
- Mỗi product có `changelog.md` (versioning — no mutable production truth).
- **Phase 0 chưa tạo product thật** (H4 system là Phase 1). Chỉ cần convention này.
