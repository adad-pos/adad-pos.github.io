/* عدّاد — سلوك الصفحة: زرار التنزيل + صندوق التواصل + رقم الإصدار */
(function () {
  var LABELS = { complaint: "شكوى", suggestion: "اقتراح", problem: "مشكلة" };
  var ACCESS_KEY = "0f9b072f-f35d-426e-a6ac-e9106aef31c7";

  /* 1) زرار التنزيل: مقفول لحد ما يبقى فيه ملف. لما يبقى فيه، بنحط اللينك وبس. */
  var DOWNLOAD_URL = "";
  Array.prototype.forEach.call(document.querySelectorAll(".js-dl"), function (a) {
    if (DOWNLOAD_URL) {
      a.setAttribute("href", DOWNLOAD_URL);
      a.setAttribute("download", "");
      a.removeAttribute("aria-disabled");
      a.removeAttribute("role");
      a.removeAttribute("tabindex");
    } else {
      a.addEventListener("click", function (e) { e.preventDefault(); });
      a.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); }
      });
    }
  });

  /* 2) رقم الإصدار من latest.json */
  fetch("latest.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !d.version) return;
      Array.prototype.forEach.call(document.querySelectorAll("[data-version]"), function (el) {
        el.textContent = d.version;
      });
    })
    .catch(function () {});

  /* 3) صندوق التواصل */
  var form = document.getElementById("contact-form");
  if (!form) return;

  var status = document.getElementById("form-status");
  var btn = form.querySelector(".send");
  var btnText = btn ? btn.textContent : "";
  var loadedAt = Date.now();

  function show(kind, text) {
    if (!status) return;
    status.className = "status " + kind;
    status.textContent = (kind === "ok" ? "✓ " : "✕ ") + text;
    status.hidden = false;
    try { status.focus(); } catch (e) {}
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var el = form.elements;
    var honey = el.website ? el.website.value : "";
    var name = (el.name && el.name.value || "").trim();
    var email = (el.email && el.email.value || "").trim();
    var message = (el.message && el.message.value || "").trim();
    var checked = form.querySelector('input[name="type"]:checked');
    var typeLabel = checked ? (LABELS[checked.value] || checked.value) : "رسالة";

    if (honey || Date.now() - loadedAt < 3000) {
      show("ok", "وصلتنا رسالتك، شكراً لك.");
      return;
    }
    if (name.length < 2 || message.length < 5) {
      show("err", "اكتب اسمك والرسالة الأول، وبعدها ابعت.");
      return;
    }

    if (btn) {
      btn.setAttribute("aria-busy", "true");
      btn.textContent = "جاري الإرسال…";
    }
    if (status) { status.hidden = true; status.className = "status"; status.textContent = ""; }

    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        access_key: ACCESS_KEY,
        subject: "عدّاد — " + typeLabel + " من " + name,
        from_name: "صفحة عدّاد",
        name: name,
        email: email || "لا يوجد إيميل",
        replyto: email || "add.egy.1@gmail.com",
        type: typeLabel,
        message: message,
        botcheck: ""
      })
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          return { ok: r.ok, j: j };
        });
      })
      .then(function (res) {
        if (res.ok && (res.j.success === true || res.j.success === "true")) {
          form.reset();
          show("ok", "وصلتنا رسالتك، شكراً لك" + (email ? "، وهنرد عليك على الإيميل." : "."));
        } else {
          show("err", "الرسالة ما وصلتش. جرّب تاني بعد شوية.");
        }
      })
      .catch(function () {
        show("err", "مش قادرين نبعت الرسالة دلوقتي. اتأكد من الإنترنت وجرّب تاني.");
      })
      .then(function () {
        if (btn) {
          btn.removeAttribute("aria-busy");
          btn.textContent = btnText;
        }
      });
  });
})();
