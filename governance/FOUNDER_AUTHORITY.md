# Founder Authority Model

> Nguồn: `CLAUDE.md` §3-A, §6 (Constitution Rule #13).

## Ai là Founder

**Ninh Quang Thanh** — CEO / Founder của OPC. Founder không phải là AI Agent.

## Quyền duy nhất của Founder

| Quyền | Ghi chú |
|---|---|
| **RELEASE** | Chỉ Founder được RELEASE sản phẩm (Release Gate → Founder Approval) |
| **Approve mọi gate** | Build Gate / Beta Gate / Release Gate |
| **Override** | Chỉ được override verdict của Agent khi có documented rationale |
| **Sửa Constitution** | Chỉ Founder được sửa `CLAUDE.md` |
| **Sửa governance** | Chỉ Founder được sửa layer này |
| **Vốn & priority** | Strategy, capital, product priority |

## Giới hạn của Founder (không được tự override tùy tiện)

- **KHÔNG được override `BLOCK`** của Legal Agent nếu không có **documented qualified legal review** (xem `CLAUDE.md` §4).
- **KHÔNG được bypass Risk Engine** (Constitution Rule #2).
- **KHÔNG được release thiếu evidence** (Constitution Rule #1).

## Mô hình

```
FOUNDER (final authority)
   │
   ├── CONSTITUTION   (CLAUDE.md)
   ├── STRATEGY       (capital, priority, product direction)
   └── RELEASE        (Release Gate duy nhất)
        │
   GOVERNANCE LAYER
        │
   PRODUCT FACTORY (agents chỉ đề xuất/thực thi, không tự release)
```

## Rule bất biến

> **AI agents may recommend and execute approved workflows, but may not redefine governance, the Constitution, or release authority.**
