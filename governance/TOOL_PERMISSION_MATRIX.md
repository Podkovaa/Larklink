# Tool Permission Matrix

> **P0-H01.** Công cụ mỗi agent được gọi. Agent chỉ gọi tool trong danh sách này — KHÔNG gọi exchange trực tiếp.

## Nguyên tắc

- `Agent → approved tool → service` — không có đường `Agent → Exchange`.
- Không agent nào có tool `place_order`, `cancel_order`, `read_credential`, `withdraw`, `transfer`.

## Matrix (Tool layer)

| Agent | Tools được cấp |
|---|---|
| R&D | `market_data_read`, `web_search`, `literature_read` |
| Quant | `market_data_read`, `backtest_engine`, `calc` |
| Product | `prd_write`, `pricing_calc` |
| Engineering | `code_edit`, `test_run`, `dev_deploy` |
| QA | `test_run`, `backtest_verify`, `simulation_run` |
| Risk | `risk_simulate`, `limit_calc`, `kill_switch_spec` |
| Security | `security_scan`, `secret_policy_review` |
| Legal | `source_lookup`, `compliance_report_write` |
| Media / Sales / Support / Finance | (Phase 2+ — định nghĩa sau) |

## Tools bị cấm với MỌI agent

| Tool | Chỉ thuộc về |
|---|---|
| `place_order` / `cancel_order` | Execution Service |
| `read_credential` / `write_credential` | Secret Manager |
| `withdraw` / `transfer` | Không tồn tại (Constitution Rule #7) |
| `change_risk_config` / `disable_kill_switch` | Founder (hoặc service được Founder uỷ quyền) |
