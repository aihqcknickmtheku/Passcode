# Passcode — dùng Google Drive để chia sẻ video miễn phí

## 1. Tải video từ Android lên Drive
1. Mở ứng dụng Google Drive.
2. Nhấn **+** → **Tải lên** → chọn video trong điện thoại.
3. Chờ tải xong và chờ Drive xử lý video nếu cần.

## 2. Bật quyền xem bằng liên kết
1. Nhấn dấu **⋮** cạnh video → **Quản lý quyền truy cập** (hoặc **Chia sẻ**).
2. Ở mục **Quyền truy cập chung**, nhấn **Thay đổi**.
3. Chọn **Bất kỳ ai có đường liên kết**; vai trò là **Người xem**.
4. Nhấn **Sao chép đường liên kết**.

Người có link có thể xem video mà không cần đăng nhập Google. Tuy nhiên, link video không được bảo vệ bởi passcode của website; bất kỳ ai có link Drive đều có thể mở link đó.

## 3. Dán link vào Passcode
1. Mở website Passcode và nhập passcode quản trị.
2. Trong **Media theo mốc thời gian**, thêm hoặc sửa sự kiện loại **Video nền**.
3. Dán link vừa sao chép vào ô **Dán link chia sẻ Google Drive hoặc YouTube**.
4. Đặt thời điểm bắt đầu, thêm chú thích nếu muốn.
5. Nhấn **Lưu thay đổi**, rồi **Xem thử**.

Passcode chuyển các dạng link Drive như `https://drive.google.com/file/d/FILE_ID/view?usp=sharing`, `https://drive.google.com/open?id=FILE_ID` và `https://drive.google.com/uc?id=FILE_ID` sang khung xem trước `https://drive.google.com/file/d/FILE_ID/preview`.

## 4. Nếu video không phát
- Mở link Drive trực tiếp trong trình duyệt để kiểm tra quyền chia sẻ.
- Đảm bảo quyền là **Bất kỳ ai có đường liên kết — Người xem**, không phải **Bị hạn chế**.
- Nếu vừa tải lên video lớn, đợi Drive xử lý xong rồi thử lại.
- Một số trình duyệt chặn tự phát có tiếng. Nếu video không tự phát, bấm phát trong khung video hoặc nhấn **Mở video gốc** bên dưới khung.
- Google Drive có thể áp dụng giới hạn phát khi nhiều người xem video; đây không phải lỗi của Passcode.

## 5. Giới hạn cần biết
- Nút **Lưu cục bộ** chỉ lưu file trong trình duyệt trên thiết bị hiện tại; không dùng nút này cho video cần chia sẻ.
- Video qua Drive được chia sẻ bằng link, nhưng **cấu hình timeline hiện vẫn lưu trong localStorage của trình duyệt**. Vì vậy, sửa timeline trên một thiết bị không tự đồng bộ sang điện thoại người xem khác. Google Drive tự nó không cung cấp quyền ghi cấu hình cho website tĩnh mà không thiết lập thêm cơ chế xác thực/API.
- Để đồng bộ cấu hình dùng chung thực sự mà vẫn chỉ cho chủ website sửa, cần bổ sung một backend có xác thực hoặc một quy trình xuất/cập nhật cấu hình. Bản chuyển đổi này bỏ cấu hình Supabase chưa hoàn tất, không tuyên bố đã giải quyết đồng bộ cấu hình.

Tài liệu chính thức:
- [Chia sẻ file trên Android](https://support.google.com/drive/answer/2494822?co=GENIE.Platform%3DAndroid)
- [Lưu và phát video trong Google Drive](https://support.google.com/drive/answer/2423694)
