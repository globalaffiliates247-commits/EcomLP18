/**
 * Configurable Tracking Manager
 * Hỗ trợ: TikTok Pixel, Facebook/Meta Pixel, Google Analytics 4 (GA4),
 * Google Tag Manager (GTM), Google Ads Conversion và Custom Head Script.
 * (Toàn bộ mã tracking cũ của LadiPage / TikTok đã được gỡ bỏ.)
 */
(function (window, document) {
  "use strict";

  var state = {
    initialized: false,
    config: {}
  };

  function splitIds(val) {
    if (!val) return [];
    return String(val)
      .split(/[,;\s]+/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }

  function loadTikTokPixel(pixelIds) {
    if (!pixelIds.length) return;
    if (!window.ttq) {
      !(function (w, d, t) {
        w.TiktokAnalyticsObject = t;
        var ttq = (w[t] = w[t] || []);
        ttq.methods = [
          "page", "track", "identify", "instances", "debug", "on", "off",
          "once", "ready", "alias", "group", "enableCookie", "disableCookie"
        ];
        ttq.setAndDefer = function (obj, method) {
          obj[method] = function () {
            obj.push([method].concat(Array.prototype.slice.call(arguments, 0)));
          };
        };
        for (var i = 0; i < ttq.methods.length; i++) {
          ttq.setAndDefer(ttq, ttq.methods[i]);
        }
        ttq.instance = function (id) {
          var inst = ttq._i[id] || [];
          for (var n = 0; n < ttq.methods.length; n++) {
            ttq.setAndDefer(inst, ttq.methods[n]);
          }
          return inst;
        };
        ttq.load = function (id, opts) {
          var src = "https://analytics.tiktok.com/i18n/pixel/events.js";
          ttq._i = ttq._i || {};
          ttq._i[id] = [];
          ttq._i[id]._u = src;
          ttq._t = ttq._t || {};
          ttq._t[id] = +new Date();
          ttq._o = ttq._o || {};
          ttq._o[id] = opts || {};
          var script = d.createElement("script");
          script.type = "text/javascript";
          script.async = true;
          script.src = src + "?sdkid=" + encodeURIComponent(id) + "&lib=" + t;
          var first = d.getElementsByTagName("script")[0];
          first.parentNode.insertBefore(script, first);
        };
      })(window, document, "ttq");
    }

    pixelIds.forEach(function (id) {
      window.ttq.load(id);
    });
    window.ttq.page();
    window.ttq.track("ViewContent", {
      content_id: window.location.pathname,
      content_name: document.title,
      content_type: "product"
    });
  }

  function loadFacebookPixel(pixelIds) {
    if (!pixelIds.length) return;
    if (!window.fbq) {
      !(function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = "2.0";
        n.queue = [];
        t = b.createElement(e);
        t.async = true;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s);
      })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    }

    pixelIds.forEach(function (id) {
      window.fbq("init", id);
    });
    window.fbq("track", "PageView");
    window.fbq("track", "ViewContent", {
      content_name: document.title
    });
  }

  function loadGtag(ids) {
    if (!ids.length) return;
    if (!window.gtag) {
      var script = document.createElement("script");
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ids[0]);
      document.head.appendChild(script);

      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
      window.gtag("js", new Date());
    }
    ids.forEach(function (id) {
      window.gtag("config", id);
    });
  }

  function loadGTM(gtmIds) {
    gtmIds.forEach(function (id) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
      var script = document.createElement("script");
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(id);
      document.head.appendChild(script);
    });
  }

  function injectCustomHead(html) {
    if (!html || !html.trim()) return;
    var tpl = document.createElement("template");
    tpl.innerHTML = html.trim();
    Array.prototype.slice.call(tpl.content.childNodes).forEach(function (node) {
      if (node.tagName === "SCRIPT") {
        var s = document.createElement("script");
        Array.prototype.slice.call(node.attributes).forEach(function (attr) {
          s.setAttribute(attr.name, attr.value);
        });
        if (node.textContent) s.textContent = node.textContent;
        document.head.appendChild(s);
      } else {
        document.head.appendChild(node.cloneNode(true));
      }
    });
  }

  function init(trackingConfig) {
    if (state.initialized) return;
    state.initialized = true;
    state.config = trackingConfig || {};

    loadTikTokPixel(splitIds(state.config.tiktokPixelId));
    loadFacebookPixel(splitIds(state.config.facebookPixelId));

    var gtagIds = splitIds(state.config.ga4Id).concat(splitIds(state.config.googleAdsId));
    loadGtag(gtagIds);
    loadGTM(splitIds(state.config.gtmId));
    injectCustomHead(state.config.customHeadScript);
  }

  function trackOrder(orderData) {
    var payload = orderData || {};
    var value = Number(payload.value || 0);
    var currency = payload.currency || "VND";

    if (window.ttq) {
      window.ttq.track("CompletePayment", {
        content_name: payload.combo || document.title,
        value: value,
        currency: currency
      });
    }
    if (window.fbq) {
      window.fbq("track", "Lead", {
        content_name: payload.combo || document.title,
        value: value,
        currency: currency
      });
    }
    if (window.gtag) {
      window.gtag("event", "generate_lead", {
        currency: currency,
        value: value,
        item_name: payload.combo || document.title
      });
      if (state.config.googleAdsId && state.config.googleAdsConversionLabel) {
        window.gtag("event", "conversion", {
          send_to: state.config.googleAdsId + "/" + state.config.googleAdsConversionLabel,
          value: value,
          currency: currency
        });
      }
    }
  }

  window.LPTracking = {
    init: init,
    trackOrder: trackOrder
  };
})(window, document);
