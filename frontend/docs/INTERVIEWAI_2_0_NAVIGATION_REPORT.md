# Báo cáo nghiệm thu — InterviewAI 2.0 Role-Based Navigation & Functional Completion

## 1. Navigation Registry & Collapsible Sidebar

- **Navigation Registry tập trung** (`frontend/src/config/navigationRegistry.js`): Quản lý toàn bộ nhóm menu, đường dẫn, icon, từ khóa tìm kiếm và quy tắc active state cho 3 vai trò (`user`, `hr`, `admin`).
- **Collapsible Sidebar** (`frontend/src/components/layout/Sidebar.jsx`, `Sidebar.css`):
  - Chiều rộng desktop `244px`, thu gọn xuống `68px` kèm tooltip cho từng icon; ghi nhớ trạng thái thu gọn Sidebar và trạng thái mở/đóng từng nhóm vào `localStorage`.
  - Tự động mở nhóm chứa route đang active; không có border bao quanh từng menu item.
- **Command Palette (`Ctrl+K` / `Cmd+K`)** (`frontend/src/components/layout/CommandPalette.jsx`): Tìm kiếm nhanh danh mục trong phạm vi quyền hạn của role hiện tại, hỗ trợ phím mũi tên và Enter.

## 2. Danh mục & Trang chức năng theo từng Vai trò

### Candidate / User (`allowedRoles: ["user", "admin"]`)
- **Tổng quan**: Trang chủ (`/dashboard`)
- **Phỏng vấn**: Luyện phỏng vấn (`/luyen-phong-van`), Lịch sử phỏng vấn (`/dashboard?screen=interviewHistory`)
- **Nghề nghiệp**: Tìm việc làm (`/viec-lam`), **Việc làm đã lưu** (`/viec-lam-da-luu` — `SavedJobsPage.jsx`, lưu/bỏ lưu thật vào `localStorage`)
- **Phát triển cá nhân**: Hồ sơ CV (`/dashboard?screen=profileCv`), **Hồ sơ năng lực** (`/ho-so-nang-luc` — `CandidateCompetencyProfilePage.jsx`, structured editor lưu thật và kết nối thẳng vào Luyện phỏng vấn)
- **Tài khoản**: Gói dịch vụ (`/dashboard?screen=servicePlans`), Cài đặt (`/thong-tin-nguoi-dung`), Trợ giúp (`/faq`)

### HR / Recruiter (`allowedRoles: ["hr"]`)
- **Tổng quan**: Tổng quan tuyển dụng (`/dashboard`)
- **Tuyển dụng**: Tin tuyển dụng & JD (`/dashboard?screen=profileCv`), Ứng viên (`/dashboard?screen=insights`), **Quy trình tuyển dụng** (`/hr/pipeline` — `HrPipelinePage.jsx`, bảng Kanban 4 cột phân tách rõ lỗi chấm điểm AI với quyết định HR)
- **Phỏng vấn**: Phiên phỏng vấn (`/dashboard?screen=interviewHistory`)
- **Doanh nghiệp**: **Mẫu email** (`/hr/email-templates` — `HrEmailTemplatesPage.jsx`, chỉnh sửa/lưu/sao chép/soạn email thật), Cài đặt tài khoản (`/thong-tin-nguoi-dung`), Trợ giúp (`/faq`)

### Administrator (`allowedRoles: ["admin"]`)
- **Tổng quan**: Tổng quan hệ thống (`/dashboard`)
- **Quản lý hệ thống**: Người dùng (`/admin/users`), Tài liệu CV & JD (`/admin/documents`)
- **Danh mục & AI**: **Danh mục ngành nghề** (`/admin/industries` — `AdminIndustriesPage.jsx`, quản lý 34 ngành nghề, bật/tắt trạng thái, xem vị trí & rubric), Phiên phỏng vấn (`/admin/interviews`)
- **Dịch vụ & Vận hành**: Gói dịch vụ (`/admin/plans`), Design System (`/design-system`), Tài khoản quản trị (`/thong-tin-nguoi-dung`)

## 3. Kết quả kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| --- | --- | --- |
| **Unit Tests (`npm test`)** | **Pass (14/14)** | 7 test status/score + 3 test personalization + 4 test Navigation Registry & RBAC isolation. |
| **Production Build (`vite build`)** | **Pass** | Biên dịch không lỗi. |
| **Playwright E2E & Visual Screenshots** | **Blocked** | Dự án hiện chưa cài đặt Playwright. |
| **Backend Live API Persistence (Profile/SavedJobs/Industries)** | **Not Tested / Local Storage** | Các trang mới hiện lưu trữ cục bộ an toàn cho chế độ demo/client và sẵn sàng kết nối API backend khi backend bổ sung endpoint tương ứng. |
