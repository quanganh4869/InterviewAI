# Interview AI

Giao diện React và Vite có chế độ demo cục bộ. Chạy `npm ci` rồi `npm run dev` tại thư mục này hoặc `python dev.py` từ thư mục gốc.

- Truy cập http://localhost:3000. Dùng `VITE_API_BASE_URL=/api` khi phát triển để Vite chuyển tiếp yêu cầu đến http://127.0.0.1:8000.
- Backend xử lý đăng nhập Google và chuyển người dùng về `/google-callback`. Cấu hình Google và PostgreSQL được mô tả trong [README dự án](../README.md).
- Các module `src/api` gọi FastAPI. `src/App.jsx` khai báo route và giới hạn theo vai trò. `src/features` chứa các màn hình nghiệp vụ.
- Chạy `npm run build` để đóng gói. Khi triển khai, cung cấp `VITE_API_BASE_URL` trỏ tới backend hoặc cấu hình reverse proxy cho `/api`.

## Giọng phỏng vấn

Chạy `python dev.py ai` từ thư mục gốc. Trong phòng chờ, chọn **Giọng người phỏng vấn** rồi nhấn **Nghe thử**. Trình duyệt ghi nhớ tên giọng. Khi ghi câu trả lời, ứng dụng dừng phát câu hỏi. Nếu VieNeu chưa sẵn sàng, chọn **Tải lại** hoặc chọn giọng trình duyệt.

Vite chuyển `/ai-api` đến `http://127.0.0.1:8001`. Khi triển khai, cấu hình proxy bỏ tiền tố này hoặc đặt `VITE_AI_SERVICE_URL` thành địa chỉ gốc dịch vụ AI trước khi build. Xem [hướng dẫn VieNeu](../AI/README.md).

## Xem thử ba vai trò

Chạy `python dev.py frontend` tại thư mục gốc và mở http://localhost:3000/login. Chọn Ứng viên, Nhà tuyển dụng hoặc Quản trị viên. Đổi vai trò trên thanh điều hướng. Dữ liệu minh họa chỉ dùng để xem, không gửi thay đổi lên máy chủ.

Đặt `VITE_DEMO_MODE=false` trong `frontend/.env.local` và khởi động lại Vite khi cần dùng Google và FastAPI. Bản build production luôn tắt chế độ demo.
