/**
 * Google Sheet & Google Drive Basic CMS Loader
 * -------------------------------------------------------------------------
 * Đọc dữ liệu từ Google Sheet (dạng CSV công khai hoặc Apps Script JSON)
 * để cập nhật nội dung, hình ảnh (hỗ trợ link Google Drive), giá, combo form
 * và mã tracking động mà không cần sửa code HTML/CSS.
 */
(function (window, document) {
  "use strict";

  var cfg = window.CMS_CONFIG || {};
  var formConfig = Object.assign(
    {
      webhookUrl: "",
      thankYouMessage: "Đặt hàng thành công! Shop sẽ liên hệ xác nhận trong ít phút.",
      redirectUrl: ""
    },
    cfg.form || {}
  );
  var trackingConfig = Object.assign({}, cfg.tracking || {});

  /**
   * Tự động chuyển link chia sẻ Google Drive sang link ảnh trực tiếp
   * Hỗ trợ các định dạng:
   * - https://drive.google.com/file/d/<FILE_ID>/view?usp=sharing
   * - https://drive.google.com/open?id=<FILE_ID>
   * - https://drive.google.com/uc?id=<FILE_ID>&export=view
   * - https://drive.google.com/thumbnail?id=<FILE_ID>
   * - gdrive:<FILE_ID>
   */
  function normalizeImageUrl(rawUrl) {
    if (!rawUrl) return "";
    var url = String(rawUrl).trim();
    if (!url) return "";

    var driveId = null;
    if (url.indexOf("gdrive:") === 0) {
      driveId = url.slice(7).trim();
    } else if (/drive\.google\.com/i.test(url)) {
      var mFile = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      var mId = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
      if (mFile) driveId = mFile[1];
      else if (mId) driveId = mId[1];
    }

    if (driveId) {
      return "https://lh3.googleusercontent.com/d/" + driveId + "=w1200";
    }
    return url;
  }

  /**
   * Parser CSV chuẩn RFC 4180 (hỗ trợ dấu phẩy & xuống dòng trong dấu ngoặc kép)
   */
  function parseCSV(text) {
    var rows = [];
    var row = [];
    var cell = "";
    var inQuotes = false;

    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      var next = text[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          cell += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cell += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          row.push(cell);
          cell = "";
        } else if (ch === "\r" && next === "\n") {
          row.push(cell);
          rows.push(row);
          row = [];
          cell = "";
          i++;
        } else if (ch === "\n" || ch === "\r") {
          row.push(cell);
          rows.push(row);
          row = [];
          cell = "";
        } else {
          cell += ch;
        }
      }
    }
    if (cell.length > 0 || row.length > 0) {
      row.push(cell);
      rows.push(row);
    }

    if (rows.length < 2) return [];

    var headers = rows[0].map(function (h) {
      return h.trim().toLowerCase();
    });
    var result = [];
    for (var r = 1; r < rows.length; r++) {
      if (rows[r].every(function (c) { return !String(c || "").trim(); })) continue;
      var obj = {};
      headers.forEach(function (h, idx) {
        obj[h] = rows[r][idx] !== undefined ? String(rows[r][idx]).trim() : "";
      });
      if (obj.key) result.push(obj);
    }
    return result;
  }

  function setMeta(key, value) {
    if (!value) return;
    if (key === "page_title") {
      document.title = value;
      var ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute("content", value);
    } else if (key === "page_description") {
      var desc = document.querySelector('meta[name="description"]');
      var ogDesc = document.querySelector('meta[property="og:description"]');
      if (desc) desc.setAttribute("content", value);
      if (ogDesc) ogDesc.setAttribute("content", value);
    } else if (key === "favicon") {
      var iconUrl = normalizeImageUrl(value);
      document.querySelectorAll('link[rel*="icon"]').forEach(function (el) {
        el.setAttribute("href", iconUrl);
      });
    } else if (key === "og_image") {
      var imgUrl = normalizeImageUrl(value);
      var ogImg = document.querySelector('meta[property="og:image"]');
      if (ogImg) ogImg.setAttribute("content", imgUrl);
    }
  }

  function setTextOrHtml(elementId, value, isHtml) {
    if (!value) return;
    var root = document.getElementById(elementId);
    if (!root) return;
    var target =
      root.querySelector(".ladi-headline, .ladi-paragraph, h1, h2, h3, p") || root;
    if (isHtml) {
      target.innerHTML = value;
    } else {
      target.textContent = value;
    }
  }

  function setImage(elementId, rawUrl) {
    var imgUrl = normalizeImageUrl(rawUrl);
    if (!imgUrl) return;
    var root = document.getElementById(elementId);
    if (!root) return;
    var bg = root.querySelector(".ladi-image-background, .ladi-section-background, .ladi-box");
    if (bg) {
      bg.style.backgroundImage = 'url("' + imgUrl + '")';
    } else if (root.tagName === "IMG") {
      root.src = imgUrl;
    } else {
      root.style.backgroundImage = 'url("' + imgUrl + '")';
    }
  }

  function setGalleryImage(key, rawUrl) {
    var imgUrl = normalizeImageUrl(rawUrl);
    if (!imgUrl) return;
    // Key format: GALLERY4_0, GALLERY4_1, GALLERY4_2, GALLERY4_3
    var parts = key.split("_");
    var idx = parts.pop();
    var galleryId = parts.join("_");
    var gallery = document.getElementById(galleryId);
    if (!gallery) return;

    var viewItem = gallery.querySelector('.ladi-gallery-view-item[data-index="' + idx + '"]');
    var ctrlItem = gallery.querySelector('.ladi-gallery-control-item[data-index="' + idx + '"]');
    if (viewItem) viewItem.style.backgroundImage = 'url("' + imgUrl + '")';
    if (ctrlItem) ctrlItem.style.backgroundImage = 'url("' + imgUrl + '")';
  }

  function applyFormOptions(options) {
    if (!options.length) return;
    var container = document.querySelector("#FORM_ITEM102 .ladi-form-checkbox-box-item");
    if (!container) return;

    container.innerHTML = "";
    options.forEach(function (labelText, idx) {
      var item = document.createElement("div");
      item.className = "ladi-form-checkbox-item";

      var input = document.createElement("input");
      input.tabIndex = 4;
      input.name = "form_item16";
      input.required = true;
      input.type = "radio";
      input.value = labelText;
      if (idx === 0) input.checked = true;

      var span = document.createElement("span");
      span.setAttribute("data-checked", idx === 0 ? "true" : "false");
      span.textContent = labelText;

      item.appendChild(input);
      item.appendChild(span);
      container.appendChild(item);
    });
  }

  function applyCMSRows(rows) {
    var formOptions = [];
    var trackingKeyMap = {
      tiktok_pixel_id: "tiktokPixelId",
      facebook_pixel_id: "facebookPixelId",
      ga4_id: "ga4Id",
      gtm_id: "gtmId",
      google_ads_id: "googleAdsId",
      google_ads_label: "googleAdsConversionLabel",
      custom_head_script: "customHeadScript"
    };

    rows.forEach(function (row) {
      var key = (row.key || "").trim();
      var type = (row.type || "").trim().toLowerCase();
      var value = row.value !== undefined ? String(row.value).trim() : "";

      if (!key || !value) return;

      switch (type) {
        case "meta":
          setMeta(key, value);
          break;
        case "tracking":
          if (trackingKeyMap[key]) {
            trackingConfig[trackingKeyMap[key]] = value;
          }
          break;
        case "text":
          setTextOrHtml(key, value, false);
          break;
        case "html":
          setTextOrHtml(key, value, true);
          break;
        case "image":
          setImage(key, value);
          break;
        case "gallery":
          setGalleryImage(key, value);
          break;
        case "form_option":
          formOptions.push(value);
          break;
        case "form_config":
          if (key === "form_webhook_url") formConfig.webhookUrl = value;
          else if (key === "thank_you_message") formConfig.thankYouMessage = value;
          else if (key === "redirect_url") formConfig.redirectUrl = value;
          break;
      }
    });

    if (formOptions.length) {
      applyFormOptions(formOptions);
    }
  }

  function parsePriceNumber(str) {
    var match = String(str || "").match(/(\d[\d.,]*)/);
    if (!match) return 0;
    return Number(match[1].replace(/[.,]/g, "")) || 0;
  }

  function setupOrderForm() {
    var form = document.querySelector("#FORM24 form");
    if (!form) return;

    var submitBtn = document.getElementById("BUTTON90");
    if (submitBtn) {
      submitBtn.addEventListener("click", function (e) {
        if (!formConfig.webhookUrl) return; // Dùng mặc định nếu không cấu hình webhook
        e.preventDefault();
        e.stopImmediatePropagation();
        if (typeof form.reportValidity === "function" && !form.reportValidity()) {
          return;
        }
        submitOrderToWebhook(form);
      }, true);
    }

    form.addEventListener("submit", function (e) {
      var comboInput = form.querySelector('input[name="form_item16"]:checked');
      var comboVal = comboInput ? comboInput.value : "";

      if (window.LPTracking) {
        window.LPTracking.trackOrder({
          combo: comboVal,
          value: parsePriceNumber(comboVal),
          currency: "VND"
        });
      }

      if (!formConfig.webhookUrl) return;

      e.preventDefault();
      e.stopImmediatePropagation();
      submitOrderToWebhook(form);
    }, true);
  }

  function submitOrderToWebhook(form) {
    var name = (form.querySelector('input[name="name"]') || {}).value || "";
    var phone = (form.querySelector('input[name="phone"]') || {}).value || "";
    var address = (form.querySelector('input[name="address"]') || {}).value || "";
    var comboEl = form.querySelector('input[name="form_item16"]:checked');
    var combo = comboEl ? comboEl.value : "";

    var payload = {
      timestamp: new Date().toISOString(),
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      combo: combo,
      page_url: window.location.href
    };

    if (window.LPTracking) {
      window.LPTracking.trackOrder({
        combo: combo,
        value: parsePriceNumber(combo),
        currency: "VND"
      });
    }

    fetch(formConfig.webhookUrl, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function () {
        form.reset();
        if (formConfig.redirectUrl) {
          window.location.href = formConfig.redirectUrl;
        } else {
          alert(formConfig.thankYouMessage);
        }
      })
      .catch(function (err) {
        console.error("[CMS] Lỗi gửi đơn hàng:", err);
        alert("Có lỗi kết nối khi gửi đơn hàng. Vui lòng thử lại!");
      });
  }

  function resolveSheetSource() {
    var params = new URLSearchParams(window.location.search);
    var querySheetId = params.get("sheet_id");
    var querySheetName = params.get("sheet_name");

    var sheetId = querySheetId || cfg.sheetId;
    var sheetName = querySheetName || cfg.sheetName || "CMS";

    if (cfg.appsScriptUrl) {
      return { mode: "json", url: cfg.appsScriptUrl };
    }
    if (cfg.csvUrl) {
      return { mode: "csv", url: cfg.csvUrl };
    }
    if (sheetId) {
      var url =
        "https://docs.google.com/spreadsheets/d/" +
        encodeURIComponent(sheetId) +
        "/gviz/tq?tqx=out:csv&sheet=" +
        encodeURIComponent(sheetName);
      return { mode: "csv", url: url };
    }
    return null;
  }

  function boot() {
    var source = resolveSheetSource();
    if (!source) {
      if (window.LPTracking) window.LPTracking.init(trackingConfig);
      setupOrderForm();
      return;
    }

    fetch(source.url)
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return source.mode === "json" ? res.json() : res.text();
      })
      .then(function (data) {
        var rows = source.mode === "json" ? (data.rows || data) : parseCSV(data);
        if (Array.isArray(rows)) {
          applyCMSRows(rows);
        }
      })
      .catch(function (err) {
        console.warn("[CMS] Không thể tải dữ liệu từ Google Sheet:", err);
      })
      .finally(function () {
        if (window.LPTracking) window.LPTracking.init(trackingConfig);
        setupOrderForm();
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  // Expose helper để debug / test trên console
  window.LPCMS = {
    normalizeImageUrl: normalizeImageUrl,
    applyCMSRows: applyCMSRows
  };
})(window, document);
