(function () {
  var run = function () {
    if (
      typeof window.LadiPageScript == "undefined" ||
      typeof window.ladi == "undefined" ||
      window.ladi == undefined
    ) {
      setTimeout(run, 100);
      return;
    }

    window.LadiPageApp = window.LadiPageApp || new window.LadiPageAppV2();
    window.LadiPageScript.runtime.ladipage_id = '6a9d6f1598560a00125c07d4';
    window.LadiPageScript.runtime.publish_platform = 'LADIPAGEDNS';
    window.LadiPageScript.runtime.is_mobile_only = true;
    window.LadiPageScript.runtime.version = '1795254731701';
    window.LadiPageScript.runtime.cdn_url = 'https://w.ladicdn.com/v5/source/';
    window.LadiPageScript.runtime.DOMAIN_SET_COOKIE = ["miendathua.info"];
    window.LadiPageScript.runtime.DOMAIN_FREE = ["preview.ldpdemo.com", "ldp.page"];
    window.LadiPageScript.runtime.bodyFontSize = 12;
    window.LadiPageScript.runtime.store_id = "69aa524eaddfb10012389015";
    window.LadiPageScript.runtime.store_ladiuid = "69aa524bb4081600110561a6";
    window.LadiPageScript.runtime.time_zone = 7;
    window.LadiPageScript.runtime.currency = "VND";
    window.LadiPageScript.runtime.convert_replace_str = true;
    window.LadiPageScript.runtime.desktop_width = 960;
    window.LadiPageScript.runtime.mobile_width = 420;
    window.LadiPageScript.runtime.formdata = true;
    window.LadiPageScript.runtime.tracking_button_click = false;
    window.LadiPageScript.runtime.publish_time = 1795335664589;
    window.LadiPageScript.runtime.lang = "vi";

    window.LadiPageScript.run(true);
    window.LadiPageScript.runEventScroll();
  };

  run();
})();
