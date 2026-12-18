(function () {
  /* 1) Download button. When the file exists, set url (and a label if you want) and nothing else changes. */
  var DOWNLOAD = { url: "", label: "" };
  var dls = document.querySelectorAll(".js-dl");
  dls.forEach(function (a) {
    if (DOWNLOAD.url) {
      a.setAttribute("href", DOWNLOAD.url);
      a.setAttribute("download", "");
      a.removeAttribute("aria-disabled");
      a.removeAttribute("role");
      a.removeAttribute("tabindex");
      if (DOWNLOAD.label) a.querySelector(".dl-label").textContent = DOWNLOAD.label;
    } else {
      a.addEventListener("click", function (e) { e.preventDefault(); });
      a.addEventListener("keydown", function (e) {

        if (e.key === "Enter" || e.key === " ") e.preventDefault();
      });
    }
  });


  /* 3) version from latest.json */
  fetch('latest.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !d.version) return;
      document.querySelectorAll('[data-version]').forEach(function (el) { el.textContent = d.version; });
    }).catch(function () {});

  /* 2) Contact form: endpoint is the form's action attribute. */
  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");
  var btn = form.querySelector(".send");
  var btnText = btn.textContent;
  var loadedAt = Date.now();
  var MIN_MS = 3000; // client-side time check; elapsed is also sent so the server can verify

  function show(kind, text) {
    status.className = "status " + kind;
    status.textContent = (kind === "ok" ? "✓ " : "✕ ") + text;
    status.hidden = false;
    status.focus();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var elapsed = Date.now() - loadedAt;
    if (form.elements['website'].value || elapsed < MIN_MS) { // bots: pretend success, send nothing
      show("ok", "وصلتنا رسالتك، شكراً لك.");
      return;
    }
    var type = form.querySelector('input[name="type"]:checked');
    var fname = form.elements['name'].value.trim();
    var femail = form.elements['email'].value.trim();
    var ftype = type ? type.label.textContent.trim() : "";
    var payload = {
      access_key: "0f9b072f-f35d-426e-a6ac-e9106aef31c7",
      subject: "عدّاد — " + ftype + " من " + fname,
      from_name: "صفحة عدّاد",
      name: fname,
      email: femail || "لا يوجد إيميل",
      replyto: femail || "add.egy.1@gmail.com",
      type: ftype,
      message: form.elements['message'].value.trim(),
      botcheck: ""
    };
    btn.setAttribute("aria-busy", "true");
    btn.textContent = "جاري الإرسال…";
    status.hidden = true;
    fetch(form.getAttribute("action"), {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      form.reset();
      show("ok", "وصلتنا رسالتك، شكراً لك.");
    }).catch(function () {
      show("err", "الرسالة ما وصلتش. اتأكد من الاتصال بالإنترنت وجرّب تاني. اللي كتبته لسه موجود.");
    }).then(function () {
      btn.removeAttribute("aria-busy");
      btn.textContent = btnText;
    });
  });
})();
