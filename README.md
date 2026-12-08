# EcomLP18 — Landing Page + Google Sheet / Google Drive CMS

Mã nguồn Landing Page đã được tách gọn thành HTML, CSS, JS, **gỡ bỏ hoàn toàn tracking cũ**, đồng thời bổ sung hệ thống **CMS cơ bản qua Google Sheets & Google Drive** và **bộ quản lý Tracking Code cấu hình động**.

---

## Cấu trúc thư mục

- `index.html` — Giao diện chính
- `css/` — Toàn bộ stylesheet đã tách riêng (`style_element.css`, `style_ladi.css`, `style_page.css`, ...)
- `js/cms-config.js` — **File cấu hình chính**: dán Google Sheet ID, Webhook nhận đơn và Tracking Code mặc định
- `js/cms-loader.js` — Tự động đọc dữ liệu từ Google Sheet, convert link ảnh Google Drive, cập nhật nội dung/ảnh/form
- `js/tracking.js` — Bộ quản lý Tracking Code (TikTok Pixel, Facebook Pixel, GA4, GTM, Google Ads, Custom Script)
- `cms-template.csv` — File mẫu import thẳng vào Google Sheets
- `google-apps-script/Code.gs` — Script tùy chọn để lưu đơn hàng từ form về tab `Orders` trong Google Sheet

---

## Hướng dẫn cấu hình CMS bằng Google Sheets & Google Drive

### Bước 1: Tạo file Google Sheet CMS
1. Tạo một Google Sheet mới, đổi tên tab đầu tiên thành **`CMS`**.
2. Chọn **File → Import → Upload** và tải file [`cms-template.csv`](./cms-template.csv) lên (chọn *Replace current sheet*).
3. Bấm **Share** → **General access** → chọn **Anyone with the link** (quyền **Viewer**).
4. Lấy `SHEET_ID` từ đường dẫn Google Sheet:
   ```text
   https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit
   ```
5. Mở [`js/cms-config.js`](./js/cms-config.js) và điền `sheetId`:
   ```js
   sheetId: "DAN_SHEET_ID_CUA_BAN_VAO_DAY",
   sheetName: "CMS",
   ```
   > **Mẹo xem trước nhanh:** Có thể test ngay bất kỳ Sheet nào mà không cần sửa code bằng cách thêm `?sheet_id=<SHEET_ID>` vào cuối URL trang web.

### Bước 2: Thay ảnh sản phẩm bằng link Google Drive
1. Upload ảnh lên Google Drive.
2. Chia sẻ ảnh ở chế độ **Anyone with the link** (Viewer) rồi copy link chia sẻ, ví dụ:
   ```text
   https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrSt/view?usp=sharing
   ```
3. Dán trực tiếp link đó vào cột `value` của các dòng ảnh trong Google Sheet (`GALLERY4_0`, `GALLERY4_1`, `GALLERY4_2`, `GALLERY4_3`, `IMAGE30`, `IMAGE278`, `IMAGE284`).
   Hệ thống sẽ **tự động chuyển đổi** sang link ảnh trực tiếp (`https://lh3.googleusercontent.com/d/<FILE_ID>=w1200`).

### Bước 3: Cấu hình Tracking Code
Điền trực tiếp vào Google Sheet (tab `CMS`) hoặc trong [`js/cms-config.js`](./js/cms-config.js):
- `tiktok_pixel_id` — TikTok Pixel (hỗ trợ nhiều ID cách nhau dấu phẩy)
- `facebook_pixel_id` — Meta / Facebook Pixel
- `ga4_id` — Google Analytics 4 (`G-XXXXXXXXXX`)
- `gtm_id` — Google Tag Manager (`GTM-XXXXXXX`)
- `google_ads_id` & `google_ads_label` — Google Ads Conversion
- `custom_head_script` — Mã script tùy chỉnh bất kỳ

Khi khách hàng đặt hàng qua form, hệ thống tự động bắn sự kiện tương ứng (`CompletePayment` cho TikTok, `Lead` cho Facebook, `generate_lead` / `conversion` cho Google).

### Bước 4 (Tùy chọn): Nhận đơn hàng từ Form về Google Sheet
1. Trong Google Sheet CMS, vào **Extensions → Apps Script**.
2. Dán toàn bộ nội dung file [`google-apps-script/Code.gs`](./google-apps-script/Code.gs) và lưu lại.
3. Bấm **Deploy → New deployment → Web app**:
   - *Execute as*: **Me**
   - *Who has access*: **Anyone**
4. Copy **Web app URL** và dán vào dòng `form_webhook_url` trong tab `CMS` (hoặc `form.webhookUrl` trong `js/cms-config.js`). Đơn hàng mới sẽ tự động ghi vào tab **`Orders`**.
