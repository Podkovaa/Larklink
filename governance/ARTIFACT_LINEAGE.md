# Artifact Lineage

> **P0-H02.** Mỗi artifact phải trace được nguồn gốc (parent → child) và có metadata chuẩn.
> Nguồn: `CLAUDE.md` §8 (Artifact First, Versioning).

## Lineage mẫu — H4-BTC-SPOT v1.0

```
Research Memo (RND-001)
   ↓
PRD v1.0
   ↓
Strategy v1.2
   ↓
Quant Report Q-2026-001
   ↓
Risk Report R-2026-001
   ↓
Security Report S-2026-001
   ↓
Legal Report L-2026-001
   ↓
Beta Report B-2026-001
   ↓
Release RLS-2026-001
```

## Metadata chuẩn (YAML frontmatter, đầu mỗi artifact)

```yaml
artifact_id: Q-2026-001
product_id: h4-btc-spot
product_version: 1.0
artifact_type: quant-report
created_by: QUANT-001
created_at: 2026-08-25
input_artifacts: ["RND-memo-2026-001", "PRD-h4-btc-spot-v1.0"]
parent_artifacts: ["PRD-h4-btc-spot-v1.0"]
status: draft            # draft | reviewed | approved | superseded
approved_by: Founder     # nếu cần
approval_ref: ""         # link tới artifact approval
```

## Quy tắc

1. Mọi artifact phải có metadata trên.
2. `input_artifacts` = thứ đã dùng làm input; `parent_artifacts` = thứ trực tiếp sinh ra artifact này.
3. Không có artifact "mồ côi" (thiếu lineage) được vào release.
4. Lineage phải khớp `governance/PRODUCT_LIFECYCLE.md` (mỗi state có artifact tương ứng).
5. `status: superseded` dùng khi có phiên bản mới — giữ nguyên để audit, không xoá.
