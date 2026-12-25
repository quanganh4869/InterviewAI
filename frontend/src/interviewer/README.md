# Phòng thử nhân vật Lan

Chạy `python dev.py ai` và `python dev.py frontend` tại thư mục gốc trong hai terminal. Mở http://localhost:3000/interviewer. Trang thử không cần đăng nhập. Phòng phỏng vấn chính vẫn dùng API phiên, câu hỏi và ghi âm hiện có.

## Dựng lại tài nguyên

Trong thư mục frontend sau khi cài các gói phát triển, chạy lần lượt

```powershell
node scripts/interviewer.mjs
node scripts/interviewer.mjs --low
node scripts/check-interviewer.mjs
npm run build
```

GLB gốc và bản nhẹ đều dùng EXT_meshopt_compression. Loader chọn bản nhẹ lúc khởi tạo nếu khung hiển thị dưới 520 px hoặc trình duyệt báo tối đa 4 luồng CPU.

## Kiểm tra đồng bộ

- Chọn eSpeak NG và nhập “Ba mươi phút văn phòng” hoặc “Please verify my profile”. Thử ở 0,75× và 1,5×. Quan sát MBP và FV, nhấn từng ô trên timeline để tua trong đoạn hiện tại.
- Kiểm tra tạm dừng, ngắt lời và thay giọng giữa hai câu. Miệng cần trở về nghỉ ngay khi âm thanh dừng.
- Với VieNeu, dùng câu tiếng Việt. API POST /api/v1/tts/timed trả WAV mã hóa base64 và các cặp [giây, IPA]. Audio được tải trước một đoạn. Mỗi đoạn có đồng hồ riêng.
- eSpeak NG trả mốc trực tiếp. DTW ước lượng mốc VieNeu bằng phổ âm thanh tham chiếu. Một số nguyên âm đôi được chia đều trong một mốc. Những trường hợp này cần đối chiếu với bản đánh dấu thủ công nếu dùng để đo sai số.

## Giới hạn

Tạo hình thủ tục có các morph target theo một phần tên ARKit và ba clip gật đầu. Da dùng ánh sáng khuếch tán xấp xỉ. Chưa có bộ FACS đầy đủ, vật liệu da quét, SSS thể tích hay kiểm định FPS trên GPU thật. Đối thoại dựa vào lượt hỏi đáp của phiên. Ngắt lời bằng điều khiển phát hoặc bắt đầu ghi âm.
