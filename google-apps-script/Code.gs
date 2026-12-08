/**
 * Google Apps Script (Tùy chọn)
 * -------------------------------------------------------------------------
 * Dán đoạn mã này vào Extensions -> Apps Script trong file Google Sheet CMS:
 * - GET  : Trả về dữ liệu tab "CMS" dạng JSON (nếu muốn đọc qua Apps Script)
 * - POST : Tự động lưu đơn hàng từ form landing page vào tab "Orders"
 *
 * Triển khai: Deploy -> New deployment -> Web app
 * - Execute as: Me
 * - Who has access: Anyone
 * Sau đó copy Web App URL dán vào `form_webhook_url` (trong Google Sheet hoặc js/cms-config.js).
 */

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetName = (e && e.parameter && e.parameter.sheet) || "CMS";
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    return ContentService.createTextOutput(
      JSON.stringify({ error: "Sheet not found: " + sheetName })
    ).setMimeType(ContentService.MimeType.JSON);
  }

  var values = sheet.getDataRange().getValues();
  var headers = values[0].map(function (h) {
    return String(h).trim().toLowerCase();
  });
  var rows = [];

  for (var i = 1; i < values.length; i++) {
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      obj[headers[j]] = values[i][j] !== undefined ? String(values[i][j]).trim() : "";
    }
    if (obj.key) rows.push(obj);
  }

  return ContentService.createTextOutput(
    JSON.stringify({ rows: rows })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("Orders");
    if (!sheet) {
      sheet = ss.insertSheet("Orders");
      sheet.appendRow(["Thời gian", "Họ và Tên", "Số điện thoại", "Địa chỉ", "Combo", "URL trang"]);
    }

    var data = JSON.parse(e.postData.contents || "{}");
    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.name || "",
      "'" + (data.phone || ""),
      data.address || "",
      data.combo || "",
      data.page_url || ""
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ status: "ok" })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: "error", message: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
