# INTERVIEWAI 2.0 — BÁO CÁO NGHIỆM THU ADMIN OPERATIONS, SECURITY & OBSERVABILITY CENTER

**Ngày lập:** 2026-12-26  
**Nhánh Git:** `feat/frontend-ui-redesign`  
**Phạm vi:** Tái cấu trúc Admin Portal thành Trung tâm Quản trị, Bảo mật, Giám sát và Vận hành hệ thống (System Administration, Security, Observability & Operations Center) trên cả Backend (`backend/chat-backend`) và Frontend (`frontend/`).

---

## 1. Tóm tắt kiến trúc đã triển khai

### 1.1. Backend Operations & Security (`backend/chat-backend`)
1. **Telemetry, IP Access Control & Audit Engine** — [`ops_telemetry.py`](../../backend/chat-backend/app/services/ops_telemetry.py)
   - **Trusted Proxy IP Extraction (`extract_trusted_client_ip`)**: Chỉ đọc `X-Forwarded-For` / `X-Real-IP` khi `peer_ip` thuộc tập `TRUSTED_PROXY_IPS` (mặc định `127.0.0.1`, `::1`, cấu hình qua biến môi trường). Ngăn chặn hoàn toàn hành vi client giả mạo header `X-Forwarded-For`.
   - **IPv4 / IPv6 / CIDR Access Control (`parse_ip_or_cidr`, `add_ip_rule`, `evaluate_ip_access`)**:
     - Hỗ trợ chặn hoặc cho phép theo IP đơn lẻ hoặc dải CIDR (IPv4/IPv6), hỗ trợ thời hạn hết hạn tự động (`expires_at`).
     - Ưu tiên `allowlist` trước `denylist` để giảm rủi ro khóa nhầm mạng nội bộ.
     - **Chống tự khóa (Self-Lockout Prevention)**: Từ chối tạo luật `denylist` nếu mục tiêu khớp chính IP đang thao tác của Admin hoặc địa chỉ loopback (`127.0.0.1`, `::1`).
     - Theo dõi số lượt chặn thực tế (`hit_count`) cho từng quy tắc.
   - **Structured Request Telemetry & Log Ring Buffer**:
     - Ghi nhận `request_id`, `method`, `path`, `status_code`, `latency_ms`, `ip`, `user_id`, `role`, `category` (`api`, `auth`, `security`, `error`, `system`), `level`.
     - **Secret Stripping**: Tuyệt đối không lưu request body, `Authorization`, `Cookie`, mật khẩu, OTP hoặc token trong log.
   - **Real Resource Metrics (Không số liệu giả)**:
     - Trả về `uptime_seconds`, `process_id`, `python_version`, `platform`.
     - Chỉ đọc `cpu_percent`, `ram_percent`, `disk_percent` khi môi trường cài `psutil` và có quyền đọc; nếu không, trả về `null` và nêu rõ `metrics_source` để UI hiển thị trạng thái minh bạch thay vì bịa đặt số liệu.
   - **Append-Only Audit Logs**: Ghi nhận bất biến mọi hành động quản trị (tạo/xóa luật IP, bật/tắt Maintenance Mode, thay đổi Feature Flag) kèm `actor`, `actor_ip`, `action`, `target`, `reason`, `timestamp`.
   - **Maintenance Mode & Feature Flags**: Quản lý tập trung trạng thái bảo trì và cờ tính năng vận hành.

2. **Real Enforcement Middleware** — [`ops_telemetry_middleware.py`](../../backend/chat-backend/app/configuration/middleware/ops_telemetry_middleware.py)
   - Đăng ký vào FastAPI app tại [`main.py`](../../backend/chat-backend/app/main.py).
   - Thực thi chặn IP thực tế (trả về HTTP `403 Forbidden` khi khớp `denylist`).
   - Thực thi Maintenance Mode thực tế (trả về HTTP `503 Service Unavailable`, miễn trừ `/health`, `/auth`, `/admin/ops` để Admin luôn có đường phục hồi).
   - Tự động gắn `X-Request-ID` vào response header và ghi telemetry theo thời gian thực.

3. **Admin Operations API (RBAC Protected)** — [`admin_ops_api.py`](../../backend/chat-backend/app/api/admin_ops_api.py) & [`routes.py`](../../backend/chat-backend/app/api/routes.py)
   - Mọi endpoint dưới `/v1_0/admin/ops/*` đều bảo vệ bởi `require_role([UserRole.ADMIN])` phía backend:
     - `GET /v1_0/admin/ops/overview` — Tình trạng vận hành, request/latency/error rate, tài nguyên thực, cảnh báo bảo mật, Maintenance Mode & Feature Flags.
     - `GET /v1_0/admin/ops/logs` — Tra cứu nhật ký tập trung theo `category`, `level`, `status_code`, `ip`, `search`.
     - `GET /v1_0/admin/ops/ips` — Danh sách IP thực tế kèm tổng request, lỗi, đăng nhập thất bại và trạng thái chặn.
     - `GET / POST / DELETE /v1_0/admin/ops/ip-rules` — Quản lý Allowlist / Denylist kèm xác thực chống tự khóa và ghi Audit Log.
     - `GET /v1_0/admin/ops/audit-logs` — Truy xuất nhật ký kiểm toán bất biến.
     - `POST /v1_0/admin/ops/maintenance` — Bật/tắt chế độ bảo trì có lý do bắt buộc.
     - `POST /v1_0/admin/ops/feature-flags` — Bật/tắt feature flag có ghi Audit Log.

---

### 1.2. Frontend Admin Operations Center (`frontend/`)
1. **Tái cấu trúc Admin Navigation** — [`navigationRegistry.js`](../src/config/navigationRegistry.js)
   - Gỡ bỏ hoàn toàn mục `/design-system` khỏi Sidebar của Admin (Admin tập trung vào vận hành, bảo mật và giám sát, không quản lý UI/Design System).
   - Bổ sung 4 danh mục vận hành chuyên biệt với phân quyền chặt `allowedRoles={["admin"]}` trong [`App.jsx`](../src/App.jsx) và tiêu đề ngữ cảnh trong [`Header.jsx`](../src/components/layout/Header.jsx):
     - `/admin/observability` — [`AdminObservabilityPage.jsx`](../src/pages/AdminObservabilityPage.jsx): Giám sát thời gian thực (có nút Tạm dừng/Tiếp tục polling, chọn khung thời gian 15m/1h/6h/24h/7d/30d, hiển thị minh bạch khi `cpu_percent`/`ram_percent`/`disk_percent` là `null`, bật/tắt Maintenance Mode và Feature Flags có xác nhận).
     - `/admin/security/ips` — [`AdminIpSecurityPage.jsx`](../src/pages/AdminIpSecurityPage.jsx): IP Intelligence & Quản lý Allowlist/Denylist (hỗ trợ IPv4/IPv6/CIDR, thời hạn hết hạn, cảnh báo không đồng nhất IP với danh tính người dùng, xem chi tiết timeline IP).
     - `/admin/logs` — [`AdminLogExplorerPage.jsx`](../src/pages/AdminLogExplorerPage.jsx): Trung tâm nhật ký tập trung (lọc theo nhóm System/Error/API/Auth/Security, level, IP, từ khóa; mở rộng chi tiết từng log với mã `X-Request-ID`).
     - `/admin/audit-logs` — [`AdminAuditLogsPage.jsx`](../src/pages/AdminAuditLogsPage.jsx): Nhật ký kiểm toán quản trị bất biến (chỉ đọc, tìm kiếm theo hành động, người thực hiện, đối tượng, lý do).
2. **Demo Adapter minh bạch** — [`demo.js`](../src/api/demo.js)
   - Cung cấp hợp đồng phản hồi `/v1_0/admin/ops/*` khi chạy ở chế độ Frontend-only Demo với `metrics_source: "demo_adapter"`, `cpu_percent: null`, `ram_percent: null`, `disk_percent: null` (không bịa đặt thông số phần cứng).

---

## 2. Kết quả kiểm thử (Test Matrix)

| Hạng mục kiểm thử | Công cụ / Phạm vi | Kết quả | Chi tiết xác minh |
| :--- | :--- | :---: | :--- |
| Backend Ops Telemetry & Security Unit Tests | `python -m pytest backend/chat-backend/app/tests/test_ops_telemetry.py` | **Pass** | **3/3 passed (0.32s)**: Chống giả mạo `X-Forwarded-For`, kiểm tra CIDR/Allowlist/Self-Lockout + Audit Logs, lọc log & không lưu secret. |
| Frontend Domain & Navigation Unit Tests | `npm --prefix frontend test` (`node --test tests/*.test.mjs`) | **Pass** | **14/14 passed**: Xác nhận cô lập route 3 vai trò, kiểm tra 4 route Admin Ops mới và khẳng định Admin không còn `/design-system`. |
| Frontend Production Build | `npm --prefix frontend run build` (`vite build`) | **Pass** | **Exit code 0 (5.71s)**: 2090 modules transformed, không có lỗi cú pháp hoặc thiếu import. |
| Live Multi-Node Persistence (PostgreSQL / Redis) | Lưu trữ IP rules, rate limiting phân tán và logs qua restart server | **Blocked** | Hạ tầng hiện tại đang dùng in-memory store (`OpsTelemetryStore`) trong tiến trình FastAPI; cần migration DB/Redis thực tế trên môi trường triển khai để đồng bộ đa worker. |
| External GeoIP / ASN / Cloud Billing Integration | Tra cứu GeoIP, ASN, chi phí token theo provider | **Not Tested** | Chưa kết nối cơ sở dữ liệu MaxMind GeoIP2 hoặc API billing của nhà cung cấp cloud/LLM trong môi trường local. |
| End-to-End Browser & Visual Regression | Playwright E2E trên desktop/tablet/mobile & contrast axe-core | **Not Tested** | Chưa chạy trình duyệt tự động Playwright trong phiên này. |

---

## 3. Rủi ro còn tồn đọng & Hướng phát triển tiếp theo
1. **Persistence cho `OpsTelemetryStore`**: Cần tạo bảng PostgreSQL (`ip_access_rules`, `admin_audit_logs`, `auth_events`) và đồng bộ qua Redis Pub/Sub khi chạy nhiều worker Gunicorn/Uvicorn.
2. **Session & Device Revocation**: Cần lưu danh sách `jti` (JWT ID) vào Redis/DB để thu hồi phiên đăng nhập tức thì trước khi access token hết hạn.
3. **GeoIP & Rate Limiting phân tán**: Bổ sung `slowapi` + Redis backend cho rate limiting HTTP `429` theo từng endpoint nhạy cảm (`/auth/login`, `/cv/upload`, `/interview/start`).
