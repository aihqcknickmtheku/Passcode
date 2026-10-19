# Passcode: cấu hình dùng chung miễn phí (Supabase)

Bản tích hợp đã được thêm vào index.html, nhưng đồng bộ dùng chung chỉ hoạt động sau khi chủ website tự tạo dự án Supabase và dán thông tin công khai của dự án vào HTML. Không cần R2 và không cần gói trả phí.

## Giới hạn miễn phí — đọc trước

- Supabase Free cho phép tối đa **50 MB mỗi tệp**, 1 GB lưu trữ và 5 GB lưu lượng ra theo hạn mức hiện công bố.
- Video lớn hơn 50 MB: tải lên YouTube ở chế độ **Không công khai**, sau đó dán link YouTube vào sự kiện Video trong Passcode.
- Nếu vượt hạn mức miễn phí, dịch vụ có thể từ chối/tạm giới hạn hoạt động. Không nâng cấp gói hoặc bật billing nếu muốn giữ chi phí bằng 0.
- Tệp trong bucket được đặt public để người có link website phát video được; URL media riêng có thể được chia sẻ tiếp. Không tải nội dung nhạy cảm lên đây.

## 1. Tạo dự án

1. Mở https://supabase.com/ và tạo tài khoản/đăng nhập.
2. Tạo project mới, chọn **Free**. Không chọn gói trả phí và không bật nâng cấp billing.
3. Vào **Project Settings → API** (hoặc Connect/API Keys tuỳ giao diện).
4. Sao chép **Project URL** và **publishable key/anon key**. Không sao chép service_role, secret key hoặc database password.

## 2. Tạo bảng, bucket và chính sách bảo mật

1. Mở **SQL Editor → New query** trong dự án.
2. Mở file supabase-setup.sql trong repo Passcode, sao chép toàn bộ nội dung, dán vào SQL Editor và chạy.
3. Mở **Authentication → Users** và tạo một user chỉ dành cho chủ website, với email/mật khẩu riêng.
4. Sau khi user được tạo, quay lại SQL Editor và chạy truy vấn sau, thay email bằng đúng email chủ website:

~~~sql
insert into public.passcode_owner (user_id)
select id from auth.users where email = 'EMAIL_CHU_WEBSITE'
on conflict (user_id) do nothing;
~~~

5. Trong **Authentication → Settings / Sign In**, tắt đăng ký công khai (Disable signups) nếu tuỳ chọn này có trong giao diện. Chỉ giữ user chủ website.
6. Không tạo chính sách cho phép người dùng tự thêm mình vào passcode_owner. Không đưa service-role key vào HTML.

## 3. Kết nối website

Mở file index.html trên GitHub → Edit, tìm hai dòng:

~~~js
const SUPABASE_URL = "";
const SUPABASE_ANON_KEY = "";
~~~

Dán Project URL và publishable/anon key tương ứng vào giữa dấu ngoặc kép. Ví dụ cấu trúc (không dùng giá trị giả này):

~~~js
const SUPABASE_URL = "https://PROJECT_REF.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY";
~~~

Lưu commit. Đây là key công khai dành cho trình duyệt; an toàn phụ thuộc vào các chính sách RLS đã chạy. **Không bao giờ dán service-role key**.

## 4. Cách dùng sau khi Cloudflare Pages cập nhật

- **Chủ website:** mở link, đăng nhập ở mục “Chủ website” bằng email/mật khẩu Supabase. Sau đó chỉnh nội dung và nhấn **Lưu thay đổi** để đồng bộ.
- **Đính kèm media:** chọn tệp từ điện thoại → nhấn **Tải lên dùng chung** → chờ tải xong → nhấn **Lưu thay đổi**.
- **Video trên 50 MB:** tải lên YouTube, đặt chế độ Không công khai, dán link vào URL của sự kiện Video, rồi nhấn Lưu thay đổi.
- **Người xem:** nhập passcode xem như trước. Website tải cấu hình chung mới nhất. Họ không có quyền ghi dữ liệu theo RLS.
- **Lưu cục bộ** chỉ giữ tệp trên thiết bị hiện tại, không phải media dùng chung.

## 5. Kiểm tra trước khi chia sẻ

1. Đợi Cloudflare Pages deploy commit mới nhất.
2. Đăng nhập chủ website, lưu thử cấu hình.
3. Mở website trong tab ẩn danh/thiết bị khác, nhập passcode xem và kiểm tra nội dung mới.
4. Thử thay đổi dữ liệu từ thiết bị xem; không có quyền sửa/lưu chung.
5. Nếu thấy “đã lưu cục bộ nhưng chưa đồng bộ”, kiểm tra Project URL/key, RLS policies và tài khoản owner đã được thêm vào passcode_owner.

## Giới hạn kỹ thuật

- Gói miễn phí Supabase có thể tạm dừng dự án sau thời gian không hoạt động; lần mở đầu sau đó có thể cần chờ dự án hoạt động lại.
- Video lưu trong bucket công khai; chỉ quyền tải lên/xoá bị giới hạn, còn người có URL có thể phát/tải tệp.
- Những media đã lưu trong IndexedDB trước đây vẫn ở thiết bị gốc. Muốn dùng chung, cần tải lại từ thiết bị đó.
- Thay đổi cấu hình dùng chung không đồng nghĩa website sẽ tự reload ngay trong tab đang mở; mở lại trang sẽ tải cấu hình mới.
