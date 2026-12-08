/**
 * CMS & Tracking Configuration
 * -------------------------------------------------------------------------
 * 1. Import file `cms-template.csv` vào Google Sheets (File -> Import).
 * 2. Bấm Share -> General access -> "Anyone with the link" (Viewer).
 * 3. Copy SHEET_ID từ URL Google Sheet:
 *    https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit
 * 4. Dán vào `sheetId` bên dưới (hoặc dán link CSV đã Publish vào `csvUrl`).
 *
 * Mẹo test nhanh: Có thể truyền trực tiếp `?sheet_id=YOUR_SHEET_ID` trên URL!
 */
window.CMS_CONFIG = {
  // === GOOGLE SHEET CMS ===
  sheetId: "",            // Ví dụ: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
  sheetName: "CMS",       // Tên tab trong Google Sheet
  csvUrl: "",             // Tùy chọn: Link Published CSV (ưu tiên nếu có)
  appsScriptUrl: "",      // Tùy chọn: Link Web App Google Apps Script trả về JSON

  // === FORM ĐẶT HÀNG (Nhận đơn về Google Sheet / Webhook) ===
  form: {
    webhookUrl: "",       // Dán URL Web App của Google Apps Script (xem google-apps-script/Code.gs)
    thankYouMessage: "Đặt hàng thành công! Shop sẽ liên hệ xác nhận trong ít phút.",
    redirectUrl: ""       // Tùy chọn: chuyển trang sau khi đặt hàng thành công
  },

  // === CẤU HÌNH TRACKING CODE MẶC ĐỊNH ===
  // (Đã gỡ toàn bộ tracking cũ. Bạn điền ID tại đây hoặc cấu hình ngay trong Google Sheet)
  tracking: {
    tiktokPixelId: "",          // Ví dụ: "CXXXXXXXXXXXXX" (nhiều pixel cách nhau dấu phẩy)
    facebookPixelId: "",        // Ví dụ: "123456789012345"
    ga4Id: "",                  // Ví dụ: "G-XXXXXXXXXX"
    gtmId: "",                  // Ví dụ: "GTM-XXXXXXX"
    googleAdsId: "",            // Ví dụ: "AW-XXXXXXXXX"
    googleAdsConversionLabel: "", // Ví dụ: "AbCdEfGhIjKlMnOpQrSt"
    customHeadScript: ""        // Tùy chọn: mã tracking HTML/JS tùy chỉnh chèn vào <head>
  }
};
