# Passcode — thiết lập Cloudflare R2

Giao diện tải media và mã Worker đã được thêm vào repo. **Chưa thể tải lên cho tới khi bạn tạo bucket và triển khai Worker theo các bước dưới đây.** Không đưa giá trị bí mật vào file này, GitHub hay `index.html`.

## 1. Tạo bucket R2

1. Mở https://dash.cloudflare.com/ trên điện thoại.
2. Vào **Storage & databases → R2 Object Storage**. Nếu được yêu cầu, hoàn tất bước kích hoạt R2.
3. Chọn **Create bucket**; đặt tên ví dụ `passcode-media`, chọn **Standard**.
4. Mở bucket → **Settings → Public access**. Với website cá nhân thử nghiệm, bật **R2.dev subdomain**. Sao chép URL công khai dạng `https://pub-....r2.dev`.
   - R2.dev là URL phát triển và có thể bị giới hạn tốc độ. Không tải lên nội dung riêng tư: mọi ai có URL đều có thể xem.
   - Không cần cấu hình CORS cho bucket khi trình duyệt tải tệp qua Worker binding như hướng dẫn này.

## 2. Tạo Worker tải tệp

1. Trong repo GitHub, mở file `r2-upload-worker.js`: https://github.com/aihqcknickmtheku/Passcode/blob/main/r2-upload-worker.js
2. Trong Cloudflare Dashboard, vào **Workers & Pages → Create → Worker**; đặt tên ví dụ `passcode-r2-upload`.
3. Mở **Edit code** của Worker. Thay toàn bộ mã mẫu bằng nội dung file `r2-upload-worker.js` trên GitHub rồi **Deploy**.
4. Mở Worker → **Settings → Bindings → Add → R2 bucket**:
   - Variable name: `MEDIA_BUCKET`
   - Bucket: `passcode-media` (hoặc tên bạn đã chọn)
   - Lưu và deploy/redeploy nếu Dashboard yêu cầu.

## 3. Đặt URL công khai và bí mật an toàn

Trong Worker → **Settings → Variables and Secrets**:

- Thêm **Text variable** `PUBLIC_BASE_URL` = URL R2.dev đã sao chép, ví dụ `https://pub-xxxx.r2.dev` (không thêm dấu `/` cuối cũng được).
- Thêm **Secret** tên `R2_UPLOAD_TOKEN`. Tự tạo một chuỗi ngẫu nhiên dài, khó đoán (tối thiểu 32 ký tự). Không dùng passcode xem/chỉnh sửa website. Lưu secret rồi deploy lại nếu Dashboard yêu cầu.
- Không gửi secret cho người khác và không commit secret vào GitHub. Nếu lộ, thay giá trị Secret trong Worker và cập nhật token trong website.

Worker chỉ cho phép upload ảnh JPEG/PNG/WebP/GIF/AVIF, video MP4/WebM/OGG/MOV và các định dạng âm thanh phổ biến; giới hạn phía giao diện là 100 MB mỗi tệp.

## 4. Kết nối Passcode trên Android

Sau khi Cloudflare triển khai Worker:

1. Mở website Passcode → đăng nhập chế độ quản trị.
2. Trong **Kho media Cloudflare R2**, dán URL Worker dạng `https://passcode-r2-upload.<tên-tài-khoản>.workers.dev`.
3. Nhập chính xác giá trị `R2_UPLOAD_TOKEN` vào ô mã tải lên. Mã này chỉ giữ trong phiên tab hiện tại, không được lưu vào cấu hình website hoặc file HTML.
4. Trong một sự kiện **Hình nền / Video nền / Âm thanh**, chọn tệp từ điện thoại rồi nhấn **Tải lên R2**. Khi thành công, URL công khai sẽ tự điền vào sự kiện.
5. Nhấn **Lưu thay đổi**. Dùng **Xem thử** để kiểm tra; mở website trên thiết bị khác để xác nhận URL hoạt động.

Nút **Lưu cục bộ** vẫn giữ cách cũ nhưng chỉ dùng được trên trình duyệt/thiết bị đó. Hãy chọn **Tải lên R2** nếu muốn người xem từ thiết bị khác thấy media.

## 5. Kiểm tra lỗi thường gặp

- **401 Unauthorized**: token nhập vào Passcode không khớp Secret `R2_UPLOAD_TOKEN`.
- **Worker setup is incomplete**: kiểm tra binding `MEDIA_BUCKET`, biến `PUBLIC_BASE_URL` và Secret.
- **Failed to fetch / CORS**: kiểm tra URL Worker có đúng `https://...` và Worker đã deploy. Endpoint đã trả CORS cho `POST` và `OPTIONS`; không dán URL bucket vào ô URL Worker.
- **Video/ảnh trả 404 hoặc Access denied**: kiểm tra bật public R2.dev và URL `PUBLIC_BASE_URL` đúng với bucket.
- **Định dạng chưa hỗ trợ**: dùng MP4 cho video, MP3 cho âm thanh, JPG/PNG/WebP cho ảnh.
- **Chi phí**: R2 Standard hiện có hạn mức miễn phí hằng tháng, nhưng nếu vượt hạn mức có thể phát sinh phí. Kiểm tra Usage/Billing định kỳ và xóa tệp không còn dùng trong R2 Dashboard.

## An toàn

- Bucket public nghĩa là ai có URL đều có thể đọc tệp; chỉ upload media bạn muốn chia sẻ công khai.
- Worker có mã upload bí mật nhưng không có chức năng liệt kê hoặc xóa tệp. Quản lý/xóa tệp thủ công trong R2 Dashboard.
- Passcode quản trị hiện tại được kiểm tra ở phía trình duyệt, nên bản thân nó không phải lớp bảo mật thực sự. Token R2 là bí mật riêng, nhưng người dùng có quyền quản trị và biết token có thể tải tệp lên bucket.
