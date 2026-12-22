/* عدّاد — بيانات النسخة: بتتقرا من latest.json اللي جنب الصفحة */
(function () {
  var holder = document.querySelector("[data-build]");
  var links = document.querySelectorAll("[data-download]");
  var shaEls = document.querySelectorAll("[data-sha]");
  var stale = document.querySelector("[data-stale]");
  if (!holder) return;
  var build = holder.getAttribute("data-build") || "";
  // The file is on this site, so the button works even before the manifest is
  // re-signed for this version. When latest.json carries this version and a url,
  // that url wins - it is the same file either way.
  var FALLBACK = { version: "1.6.65", file: "Adad-POS-1.6.65-Setup.exe", sha256: "eb16237de620b50a76a81896038e416e39478e96bd1216c98b48b7ff98814ad3" };

  fetch("latest.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (m) {
      if (!m || !m.version) return;
      var same = m.version === build;
      if (!same && stale) {
        stale.textContent = "\u0645\u0627\u0646\u064a\u0641\u0633\u062a \u0627\u0644\u062a\u062d\u062f\u064a\u062b \u0644\u0633\u0647 \u0639\u0644\u0649 " + m.version + "\u060c \u0648\u0627\u0644\u0646\u0633\u062e\u0629 \u0627\u0644\u0644\u064a \u0647\u062a\u062a\u0646\u0632\u0651\u0644 \u0647\u064a " + build + ". \u0627\u0644\u0645\u0627\u0646\u064a\u0641\u0633\u062a \u0628\u064a\u062a\u062d\u062f\u0651\u062b \u0645\u0639 \u0627\u0644\u0646\u0634\u0631.";
        stale.hidden = false;
      }
      if (same && m.sha256) {
        shaEls.forEach(function (el) { el.textContent = m.sha256; });
      }
      if (same && m.url) {
        links.forEach(function (a) {
          a.setAttribute("href", m.url);
          a.removeAttribute("aria-disabled");
        });
      } else {
        shaEls.forEach(function (el) { el.textContent = FALLBACK.sha256; });
        links.forEach(function (a) {
          a.setAttribute("href", FALLBACK.file);
          a.setAttribute("download", "");
          a.removeAttribute("aria-disabled");
        });
      }
    })
    .catch(function () {
      shaEls.forEach(function (el) { el.textContent = FALLBACK.sha256; });
      links.forEach(function (a) {
        a.setAttribute("href", FALLBACK.file);
        a.setAttribute("download", "");
        a.removeAttribute("aria-disabled");
      });
    });
})();

/* عدّاد — سلوك الموقع: صندوق الرسائل */
(function () {
  var LABELS = { complaint: "شكوى", suggestion: "اقتراح", problem: "مشكلة" };
  var ACCESS_KEY = "0f9b072f-f35d-426e-a6ac-e9106aef31c7";

  var form = document.getElementById("contact-form");
  if (!form) return;

  var loadedAt = Date.now();

  document.addEventListener("submit", function (e) {
    if (!e.target || e.target.id !== "contact-form") return;
    var form = e.target;
    e.preventDefault();
    var status = document.getElementById("form-status");
    var btn = form.querySelector(".send");
    var btnText = btn ? btn.textContent : "";

    function show(kind, text) {
      if (!status) return;
      status.className = "status " + kind;
      status.textContent = (kind === "ok" ? "\u2713 " : "\u2715 ") + text;
      status.hidden = false;
      try { status.focus(); } catch (err) {}
    }

    var el = form.elements;
    var honey = el.website ? el.website.value : "";
    var name = (el.name && el.name.value || "").trim();
    var email = (el.email && el.email.value || "").trim();
    var message = (el.message && el.message.value || "").trim();
    var checked = form.querySelector('input[name="type"]:checked');
    var typeLabel = checked ? (LABELS[checked.value] || checked.value) : "\u0631\u0633\u0627\u0644\u0629";

    if (honey || Date.now() - loadedAt < 3000) {
      show("ok", "\u0648\u0635\u0644\u062a\u0646\u0627 \u0631\u0633\u0627\u0644\u062a\u0643\u060c \u0634\u0643\u0631\u0627\u064b \u0644\u0643.");
      return;
    }
    if (name.length < 2 || message.length < 5) {
      show("err", "\u0627\u0643\u062a\u0628 \u0627\u0633\u0645\u0643 \u0648\u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0627\u0644\u0623\u0648\u0644.");
      return;
    }

    if (btn) { btn.setAttribute("aria-busy", "true"); btn.textContent = "\u062c\u0627\u0631\u064a \u0627\u0644\u0625\u0631\u0633\u0627\u0644\u2026"; }

    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        access_key: ACCESS_KEY,
        subject: "\u0639\u062f\u0651\u0627\u062f \u2014 " + typeLabel + " \u0645\u0646 " + name,
        from_name: "\u0635\u0641\u062d\u0629 \u0639\u062f\u0651\u0627\u062f",
        name: name,
        email: email || "\u0644\u0627 \u064a\u0648\u062c\u062f \u0625\u064a\u0645\u064a\u0644",
        replyto: email || "add.egy.1@gmail.com",
        type: typeLabel,
        message: message,
        botcheck: ""
      })
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; });
      })
      .then(function (res) {
        if (res.ok && (res.j.success === true || res.j.success === "true")) {
          form.reset();
          show("ok", "\u0648\u0635\u0644\u062a\u0646\u0627 \u0631\u0633\u0627\u0644\u062a\u0643\u060c \u0634\u0643\u0631\u0627\u064b \u0644\u0643" + (email ? "\u060c \u0648\u0647\u0646\u0631\u062f \u0639\u0644\u064a\u0643 \u0639\u0644\u0649 \u0627\u0644\u0625\u064a\u0645\u064a\u0644." : "."));
        } else {
          show("err", "\u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0645\u0627 \u0648\u0635\u0644\u062a\u0634. \u062c\u0631\u0651\u0628 \u062a\u0627\u0646\u064a.");
        }
      })
      .catch(function () {
        show("err", "\u0645\u0634 \u0642\u0627\u062f\u0631\u064a\u0646 \u0646\u0628\u0639\u062a \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u062f\u0644\u0648\u0642\u062a\u064a.");
      })
      .then(function () {
        if (btn) { btn.removeAttribute("aria-busy"); btn.textContent = btnText; }
      });
  }, true);
})();

/* عدّاد — فيديو جولة البرنامج: بيشتغل لوحده أول ما القسم يبان، وبيقف لما يخرج من الشاشة */
(function () {
  var v = document.getElementById("demo");
  if (!v) return;
  var frame = v.parentNode;
  var started = false;

  function play() {
    var p = v.play();
    if (p && p.catch) {
      p.catch(function () {
        // المتصفح رفض التشغيل التلقائي: نسيب الصورة والتلميح، والضغطة بتشغّل
        if (!started) frame.classList.add("needs-tap");
      });
    }
  }

  v.addEventListener("playing", function () {
    started = true;
    frame.classList.remove("needs-tap");
    frame.classList.add("playing");
  });
  v.addEventListener("pause", function () { frame.classList.remove("playing"); });
  v.addEventListener("error", function () { frame.classList.remove("playing"); });

  // الضغط على الفيديو نفسه: تشغيل لو واقف، وإيقاف لو شغال
  frame.addEventListener("click", function () {
    if (v.paused) play(); else v.pause();
  });

  if (!("IntersectionObserver" in window)) { play(); return; }
  var io = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (e.isIntersecting && e.intersectionRatio >= 0.3) play();
      else if (!e.isIntersecting && !v.paused) v.pause();
    }
  }, { threshold: [0, 0.3] });
  io.observe(frame);
})();
