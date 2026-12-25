# Báo cáo tổng kết cải tổ InterviewAI 2.0

## 1. Danh sách vấn đề phát hiện trước khi chỉnh sửa

| Mức độ | Khu vực | Vấn đề gốc |
| --- | --- | --- |
| **P0** | `ChatbotWidget.jsx` | Khai báo `useState` (`confirmClear`) nằm **sau** `if (shouldHide) return null;` gây vi phạm Rules of Hooks và crash trắng màn hình khi chuyển route. Điều kiện ẩn `pathname.includes("/phong")` quá rộng, ẩn nhầm cả trang so sánh & kết quả. |
| **P0** | `InsightsScreen.jsx` | Ánh xạ `session.status === "failed"` (lỗi chấm điểm kỹ thuật của AI) thành `rejected` (`"Từ chối"`), và tự gắn `"Đạt yêu cầu"` chỉ dựa trên điểm AI `>= 80`. |
| **P0** | `demo.js` | Trả về bản ghi đầu tiên (`analyses[0]`, `sessions[0]`) khi ID không tồn tại thay vì trả HTTP `404`. |
| **P0** | Toàn ứng dụng | Thiếu React Error Boundary ở cấp Root & Route và thiếu boot shell ban đầu, dẫn đến màn hình trắng khi xảy ra lỗi runtime hoặc lỗi tải chunk động. |
| **P1** | `AdminInterviewsPage.jsx` | Kiểm tra `session.overall_score !== null` khiến giá trị `undefined` hiển thị `NaN%`; gán mặc định `"Luyện tập tự do"` khi thiếu `job_posting_title`; hardcode màu sáng (`bg-indigo-50`, `text-purple-600`). |
| **P1** | `CandidateJobPages.jsx` | Bộ lọc `"full-time"` so sánh chuỗi thô không khớp `"Toàn thời gian"` / `"full_time"`. |
| **P1** | `InsightsScreen.jsx` | Bộ lọc vị trí dùng `job.id` thay vì `jobPostingId`, dễ lệch với `candidate.jdId`. |
| **P1** | `MainLayout.css`, `OverviewScreen.jsx`, `AdminDashboardScreen.jsx` | Nội dung bị bó hẹp trên màn hình rộng; lặp tiêu đề trang giữa Topbar và Header nội dung; lạm dụng KPI card, banner gradient lớn và ảnh minh họa 3D trang trí. |

## 2. Danh sách file & module đã thay đổi

- **Kiến trúc trạng thái & điểm số tập trung**: `frontend/src/utils/interviewStatus.js`
- **Chống màn hình trắng (Zero White Screen)**: `frontend/src/components/ui/AppErrorBoundary.jsx`, `frontend/src/main.jsx`, `frontend/src/App.jsx`, `frontend/index.html`
- **Design System & Neutral Surface Theme (Light/Dark/System)**: `frontend/src/styles/tokens.css`, `frontend/src/utils/themeController.js`, `frontend/src/components/ui/ThemeToggleButton.jsx`, `frontend/src/index.css`, `frontend/src/components/ui/Button.css`, `frontend/src/pages/DesignSystemPreviewPage.jsx`
- **Fluid App Shell & Navigation**: `frontend/src/components/layout/MainLayout.css`, `frontend/src/components/layout/Sidebar.jsx`, `frontend/src/components/layout/Sidebar.css`, `frontend/src/components/layout/Header.jsx`, `frontend/src/components/layout/Header.css`
- **Role Workspaces & Bug Fixes**: `frontend/src/components/ui/ChatbotWidget.jsx`, `frontend/src/features/aiInterview/screens/OverviewScreen.jsx`, `frontend/src/features/aiInterview/screens/InsightsScreen.jsx`, `frontend/src/features/admin/dashboard/AdminDashboardScreen.jsx`, `frontend/src/features/admin/interviews/AdminInterviewsPage.jsx`, `frontend/src/features/candidateJobs/CandidateJobPages.jsx`, `frontend/src/features/interview/session/InterviewSessionRoomPage.jsx`, `frontend/src/features/interview/session/useVieNeu.js`, `frontend/src/api/demo.js`, `frontend/src/api/authClient.js`
- **Unit Tests**: `frontend/tests/interviewStatus.test.mjs`, `frontend/package.json`

## 3. Thay đổi UI/UX, Design System & Theme

- **Unified Neutral Surface + Role Accent**: Dark Mode sử dụng nền charcoal trung tính (`#121417`, Sidebar `#171A1F`, Surface `#1B1F26`, Elevated `#232831`, Border `#303640`, Text `#F1F3F5` / `#AEB6C2` / `#929CAA`) kết hợp accent theo vai trò (Candidate `#A5A9F5`, HR `#8FC9B3`, Admin `#91B7E8`) với chữ tối `#121417` trên nút primary đạt WCAG 2.2 AA.
- **Light / Dark / System Preference & Chống FOUC**: Inline script trong `index.html` đồng bộ theme trước khi paint; `themeController.js` hỗ trợ `light`, `dark`, `system`.
- **Single Source of Information**: Loại bỏ lặp tiêu đề trang giữa Topbar và Dashboard HR/Admin, loại bỏ lặp `RoleBadge` trên Header, thay 4 KPI card giống nhau bằng `.ds-metric-strip` và card lồng card bằng `.ds-list-divider`.
- **Fluid Layout**: Sidebar `236px`, Topbar `60px`, Main Content của HR và Admin mở rộng `100%` fluid theo viewport, Candidate giữ bề rộng đọc thoải mái `1440px`.

## 4. Lỗi nghiệp vụ & dữ liệu đã sửa

1. Sửa vi phạm React Hooks tại `ChatbotWidget.jsx` và thu hẹp điều kiện ẩn chatbot chỉ cho phòng phỏng vấn trực tiếp (`/^\/(phong-van|luyen-tap)\/[^/]+\/phong\/?$/`).
2. Tách biệt lỗi chấm điểm kỹ thuật AI (`eval_error` — `"Lỗi chấm điểm AI"`) khỏi quyết định tuyển dụng của HR tại `InsightsScreen.jsx`.
3. Chuẩn hóa `extractSessionScore` và `formatScorePercent` trong `interviewStatus.js` để loại bỏ hoàn toàn `NaN%` và giá trị `undefined`.
4. Chuẩn hóa bộ lọc việc làm `matchesWorkFilter` hỗ trợ cả tiếng Việt (`Toàn thời gian`, `Từ xa`) và tiếng Anh (`Full-time`, `Hybrid`, `Remote`).
5. Sửa `demo.js` trả về đúng HTTP `404` khi ID không tồn tại và mở luồng demo đầy đủ cho đối chiếu CV–JD, so sánh ứng viên và phỏng vấn không bắt buộc microphone.

## 5. Kết quả kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| --- | --- | --- |
| **Static Build (`vite build`)** | **Pass** | `2075 modules transformed`, `0 errors`, hoàn tất trong `3.44s`. |
| **Unit Tests (`npm test`)** | **Pass (7/7)** | 7/7 test cases trong `frontend/tests/interviewStatus.test.mjs` đạt (`fail: 0`, `123ms`). |
| **Backend Integration Tests** | **Not Tested** | Backend server thực tế không chạy trong phiên làm việc hiện tại. |
| **Playwright E2E / Visual Screenshots** | **Blocked** | Dự án hiện chưa cài đặt Playwright trong `package.json`. |

## 6. Hướng dẫn chạy dự án và chạy lại test

```bash
# Chạy unit tests frontend
npm --prefix frontend test

# Kiểm tra production build
npm --prefix frontend run build

# Chạy môi trường phát triển (hỗ trợ sẵn chế độ demo)
npm --prefix frontend run dev
```
