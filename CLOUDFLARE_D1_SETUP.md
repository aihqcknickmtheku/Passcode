# Kết nối Passcode với Cloudflare D1

Sau thay đổi này, nội dung xuất bản được lưu trong D1. Việc lưu nội dung **không tạo commit GitHub và không cần deploy lại**. File `content.enc.txt` cũ vẫn được dùng làm dữ liệu dự phòng cho tới lần xuất bản đầu tiên.

## 1. Tạo database

1. Mở Cloudflare Dashboard → **Storage & databases → D1 SQL Database**.
2. Chọn **Create database**, đặt tên `passcode-content`.
3. Mở database vừa tạo → **Console**.
4. Chạy toàn bộ SQL trong `migrations/0001_create_content.sql`.

## 2. Gắn D1 vào Pages

1. Mở **Workers & Pages → Pages → zimbes → Settings → Bindings**.
2. Chọn **Add → D1 database**.
3. Đặt **Variable name** chính xác là `PASSCODE_DB`.
4. Chọn database `passcode-content`, lưu thay đổi.
5. Cloudflare có thể yêu cầu redeploy để binding có hiệu lực. Chỉ cần deploy một lần sau khi cấu hình.

## 3. Tạo mật khẩu Admin phía máy chủ

1. Trong Pages → **Settings → Variables and secrets**.
2. Chọn **Add → Secret**.
3. Đặt tên chính xác: `PASSCODE_ADMIN_SECRET`.
4. Nhập một mật khẩu Admin mới, dài và khó đoán. Không dùng passcode người xem, không đưa mật khẩu vào GitHub.
5. Lưu và redeploy nếu Cloudflare yêu cầu.

Mật khẩu Admin được kiểm tra trong Pages Function, không còn nằm trong mã HTML công khai. Mỗi lần xuất bản, trình duyệt gửi mật khẩu qua HTTPS và máy chủ xác thực trước khi ghi D1.

## 4. Cách sử dụng

- Mở website → nhập **mật khẩu Admin** → nhấn **Chỉnh sửa nội dung công khai**.
- Nếu được hỏi, nhập thêm passcode người xem hiện tại để giải mã nội dung đã xuất bản.
- Chỉnh sửa nội dung rồi nhấn **Lưu và xuất bản**.
- Người xem tiếp tục nhập passcode người xem như trước. Họ nhận nội dung mới ngay từ D1, không cần GitHub commit hoặc deploy.

## Lưu ý quan trọng

- D1 lưu gói nội dung đã mã hóa AES-GCM; passcode người xem vẫn cần thiết để giải mã.
- Dữ liệu cũ trong `content.enc.txt` không bị xóa. Lần đầu mở Admin, API dùng file này nếu D1 chưa có bản ghi; lần xuất bản thành công sẽ tạo bản ghi D1.
- Binding phải có tên `PASSCODE_DB`; Secret phải có tên `PASSCODE_ADMIN_SECRET`. Sai tên sẽ khiến API báo thiếu cấu hình.
- Các file media cục bộ trên điện thoại không tự đồng bộ. Hãy tải media lên R2 và dùng URL công khai trước khi xuất bản.
- Nếu đổi passcode người xem trong ô biên tập, người xem phải dùng passcode mới để giải mã nội dung tiếp theo.
- Không gửi mật khẩu Admin cho người xem. Ai biết mật khẩu Admin có thể thay nội dung website.
