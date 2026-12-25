# Báo cáo nghiệm thu — InterviewAI 2.0 Personalized Interview Engine & Multi-Industry Experience

## 1. Hệ thống danh mục 34 ngành nghề (`Industry & Occupation Taxonomy`)

Đã xây dựng kho dữ liệu tập trung tại `frontend/src/data/industryTaxonomy.js` theo cấu trúc phân cấp `Industry → Category → Role → Specialization → Competencies & Evaluation Rubric`, hỗ trợ tìm kiếm không dấu/có dấu, alias tiếng Việt & tiếng Anh và tự nhập vị trí tùy chỉnh (`Ngành nghề khác`):

- Đầy đủ **34 nhóm ngành**: Công nghệ thông tin & phần mềm, Dữ liệu & AI, An ninh mạng, Tài chính & ngân hàng, Kế toán & kiểm toán, Bảo hiểm, Kinh doanh & bán hàng, Marketing & truyền thông, Nhân sự & tuyển dụng, Hành chính & văn phòng, Giáo dục & đào tạo, Y tế & chăm sóc sức khỏe, Dược phẩm, Du lịch & khách sạn, Nhà hàng & dịch vụ ăn uống, Logistics & chuỗi cung ứng, Xuất nhập khẩu, Vận tải, Chăm sóc khách hàng, Bán lẻ & thương mại điện tử, Thiết kế & sáng tạo, Kiến trúc & xây dựng, Bất động sản, Sản xuất & công nghiệp, Kỹ thuật & cơ khí, Điện & điện tử, Ô tô, Luật & pháp lý, Nông nghiệp & môi trường, Năng lượng, Nghiên cứu khoa học, Dịch vụ xã hội, Quản lý & điều hành, Ngành nghề khác.
- Các lĩnh vực đặc thù (**Y tế**, **Dược phẩm**, **Tài chính**, **Luật**) có khuyến cáo minh bạch về giới hạn đánh giá của AI.

## 2. Trình tạo buổi phỏng vấn cá nhân hóa & AI Personalization Engine

- **Trang Khám phá Ngành nghề & Interview Builder 6 bước** (`frontend/src/pages/PersonalizedInterviewPage.jsx`, route `/luyen-phong-van`):
  - Tích hợp trực tiếp vào thanh điều hướng **Luyện phỏng vấn** của Candidate Portal (`Sidebar.jsx`) và nút CTA chính trên Trang chủ (`OverviewScreen.jsx`).
  - Hỗ trợ **9 cấp độ kinh nghiệm** (Chưa có kinh nghiệm, Sinh viên, Mới tốt nghiệp, Đang chuyển ngành, Junior, Middle, Senior, Quản lý, Lãnh đạo), **12 trọng tâm luyện tập**, **3 cấu hình nhanh** (Luyện tập nhanh 3 câu / Tiêu chuẩn 5 câu / Chuyên sâu 7 câu) và **luyện tập không cần CV**.
  - Lưu **Interview Context Snapshot** (`frontend/src/utils/personalizationEngine.js`), tách riêng phạm vi riêng tư (`privacy_scope: "private_practice"`) không chia sẻ với HR, và chống double click khi khởi tạo phiên.
- **Tích hợp Demo Engine** (`frontend/src/api/demo.js`): Sử dụng `generatePersonalizedQuestions` và `buildPersonalizedEvaluation` để tạo câu hỏi và tiêu chí chấm điểm theo đúng ngành nghề & hồ sơ của phiên.

## 3. Interaction Audit (Rà soát nút bấm & liên kết)

- Đã quét toàn bộ `frontend/src`: **0** liên kết `href="#"`, **0** thông báo `Coming soon`, **0** nút `onClick={() => {}}`.
- Nút tạo phiên phỏng vấn có trạng thái `isLoading` + `disabled` + `submitLockRef` chống gửi trùng.

## 4. Kết quả kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| --- | --- | --- |
| **Unit Tests (`npm test`)** | **Pass (10/10)** | 7 test trạng thái/điểm số/lọc + 3 test đa ngành nghề (34 ngành, 15 nhóm hồ sơ khác nhau, 2 CV cùng vị trí & 1 CV khác vị trí). |
| **Production Build (`vite build`)** | **Pass** | Không có lỗi biên dịch. |
| **Backend Live AI & Playwright E2E** | **Not Tested / Blocked** | Chưa chạy backend AI thật và chưa cài Playwright trong workspace này. |
