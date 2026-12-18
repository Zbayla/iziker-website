/* iziker v3: apps switch + live sims, mobile nav, contact form. No network except the form POST. */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("iz-js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var inFrame = doc.classList.contains("iz-preview");

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }

  /* ---------- Reveal on scroll (apps section) ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -12% 0px" }) : null;
  $$("[data-iza-reveal]").forEach(function (n) { if (io && !reduce) io.observe(n); else n.classList.add("is-in"); });

  /* ---------- Apps switch ---------- */
  $$(".iza").forEach(function (root) {
    var tabs = $$("[data-iza-tab]", root);
    var knob = $(".iza-knob", root);
    var sims = {};
    function show(app, focus) {
      if (root.getAttribute("data-app") === app) return;
      root.setAttribute("data-app", app);
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-iza-tab") === app;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      if (knob) knob.setAttribute("aria-label", "Switch to " + (app === "restobar" ? "Bookings" : "Restobar"));
      $$(".iza-panel", root).forEach(function (p) {
        var on = p.getAttribute("data-panel") === app;
        p.classList.toggle("is-active", on);
        p.hidden = !on;
        if (on && !reduce) { p.classList.remove("is-entering"); void p.offsetWidth; p.classList.add("is-entering"); }
      });
      $$(".iza-sim", root).forEach(function (s) { s.classList.toggle("is-active", s.getAttribute("data-sim") === app); });
      var label = $(".iza-bar [data-iza-label]", root);
      if (label) label.textContent = app === "restobar" ? "restobar.iziker.com" : "bookings.iziker.com";
      Object.keys(sims).forEach(function (k) { sims[k].active = k === app; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(t.getAttribute("data-iza-tab")); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          var next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
          show(next.getAttribute("data-iza-tab"), true);
        }
      });
    });
    if (knob) knob.addEventListener("click", function () {
      show(root.getAttribute("data-app") === "restobar" ? "bookings" : "restobar");
    });

    /* Simulations run only while visible */
    var rbNode = $('[data-sim="restobar"]', root), bkNode = $('[data-sim="bookings"]', root);
    if (rbNode) sims.restobar = restobarSim(rbNode);
    if (bkNode) sims.bookings = bookingsSim(bkNode);
    sims.restobar && (sims.restobar.active = root.getAttribute("data-app") !== "bookings");
    sims.bookings && (sims.bookings.active = root.getAttribute("data-app") === "bookings");
    var visible = false;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.15 }).observe(root);
    } else visible = true;
    if (!reduce) {
      setInterval(function () {
        if (!visible || document.hidden) return;
        Object.keys(sims).forEach(function (k) { if (sims[k].active) sims[k].tick(); });
      }, 1100);
    }

    /* Device tilt, kept under the 8% parallax ceiling */
    var screen = $(".iza-screen", root);
    if (screen && fine && !reduce) {
      var dev = $(".iza-device", root);
      dev.addEventListener("pointermove", function (e) {
        var r = dev.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        screen.style.transform = "rotateY(" + (x * 5).toFixed(2) + "deg) rotateX(" + (-y * 4).toFixed(2) + "deg)";
      });
      dev.addEventListener("pointerleave", function () { screen.style.transform = ""; });
    }
  });

  function restobarSim(node) {
    var tables = $$(".rb-t", node);
    var rail = $(".rb-rail", node);
    var dishes = ["2× goulash", "Lángos · 1", "Paprikás · 2", "Rosé spritz · 3", "Dobos torte", "Burger · no onion", "Fish soup · 2", "Espresso · 4"];
    var states = ["free", "seated", "ordered", "paying"];
    var labels = { free: "Free", seated: "Seated", ordered: "Ordered", paying: "Paying" };
    var step = 0, tick_n = 0;
    var feed = $("[data-rb-feed]", node);
    var chat = [["Floor", "T2 seated, menus out."], ["Kitchen", "Lángos ready for T8."], ["Bar", "Two spritz for T5 are up."],
      ["Floor", "T4 asks for the bill."], ["Kitchen", "Out of fish soup tonight."], ["Bar", "T7 drinks on the pass."]];
    function setTable(t, s) {
      t.setAttribute("data-s", s);
      var em = t.querySelector("em"); if (em) em.textContent = labels[s];
      t.classList.remove("pulse"); void t.offsetWidth; t.classList.add("pulse");
    }
    function addTicket() {
      var t = tables[Math.floor(Math.random() * tables.length)];
      var tk = el("div", "rb-tk", '<span class="n">' + t.querySelector("b").textContent + '</span><span>' + dishes[tick_n % dishes.length] + '</span><span class="st" data-s="new">New</span>');
      rail.insertBefore(tk, rail.children[1] || null);
      setTable(t, "ordered");
      var ts = $$(".rb-tk", rail);
      if (ts.length > 4) { var last = ts[ts.length - 1]; last.classList.add("out"); setTimeout(function () { last.remove(); }, 360); }
      tick_n++;
    }
    function advanceTickets() {
      $$(".rb-tk .st", rail).forEach(function (st) {
        var s = st.getAttribute("data-s");
        if (s === "new" && Math.random() > 0.35) { st.setAttribute("data-s", "cooking"); st.textContent = "Cooking"; }
        else if (s === "cooking" && Math.random() > 0.5) { st.setAttribute("data-s", "ready"); st.textContent = "Ready"; }
      });
    }
    return {
      active: true,
      tick: function () {
        step++;
        advanceTickets();
        if (feed && step % 3 === 0) {
          var m = chat[(step / 3) % chat.length];
          var msg = el("div", "rb-msg is-new", "<b>" + m[0] + "</b><span>" + m[1] + "</span>");
          feed.insertBefore(msg, feed.children[1] || null);
          var ms = $$(".rb-msg", feed); if (ms.length > 2) ms[ms.length - 1].remove();
        }
        if (step % 2 === 0) addTicket();
        else {
          var t = tables[Math.floor(Math.random() * tables.length)];
          var s = t.getAttribute("data-s") || "free";
          setTable(t, states[(states.indexOf(s) + 1) % states.length]);
        }
      }
    };
  }

  function bookingsSim(node) {
    var list = $(".bk-col", node);
    var steps = $$(".bk-step", node);
    var people = [["09:30", "Anna K.", "Haircut · 45 min"], ["11:00", "Room 2", "2 nights · 2 guests"], ["12:15", "Table for 4", "Friday lunch"],
      ["14:00", "Bence T.", "Facial · 60 min"], ["16:30", "Duna walk", "Group of 6"], ["18:00", "Lea M.", "Colour · 90 min"]];
    var i = 2, phase = 0;
    function addReq() {
      var p = people[i % people.length]; i++;
      var r = el("div", "bk-req", '<time>' + p[0] + '</time><span><span class="who">' + p[1] + '</span><span class="what">' + p[2] + '</span></span><span class="st" data-s="request">Request</span>');
      list.insertBefore(r, list.children[1] || null);
      var rs = $$(".bk-req", list);
      if (rs.length > 4) { var last = rs[rs.length - 1]; last.classList.add("out"); setTimeout(function () { last.remove(); }, 360); }
      steps.forEach(function (s) { s.classList.remove("is-on"); var tg = s.querySelector(".toggle"); if (tg) tg.classList.remove("is-on"); });
      return r;
    }
    var current = null;
    return {
      active: false,
      tick: function () {
        if (phase === 0) { current = addReq(); phase = 1; return; }
        var s = steps[phase - 1];
        if (s) {
          s.classList.add("is-on");
          var tg = s.querySelector(".toggle"); if (tg) tg.classList.add("is-on");
          if (phase === 1 && current) { var st = current.querySelector(".st"); st.setAttribute("data-s", "confirmed"); st.textContent = "Confirmed"; }
          phase++;
        } else phase = 0;
      }
    };
  }

  /* ---------- Mobile nav: the static build shipped a button with no menu ---------- */
  var burger = $('header [aria-controls="mobile-nav"]');
  if (burger && !$("#mobile-nav")) {
    var base = (function () { var a = $("header a.logo-lockup"); return a ? a.getAttribute("href").replace(/index\.html$/, "") : ""; })();
    var here = location.pathname.replace(/index\.html$/, "");
    var links = [["Apps", "apps/index.html"], ["Work", "work/index.html"], ["Plans", "plans/index.html"], ["About", "about/index.html"], ["Contact", "contact/index.html"]];
    var nav = el("nav", "iz-mnav");
    nav.id = "mobile-nav"; nav.setAttribute("aria-label", "Menu");
    links.forEach(function (l) {
      var a = el("a"); a.href = base + l[1]; a.textContent = l[0];
      if (here.length > 1 && here.indexOf("/" + l[1].replace("index.html", "")) === here.length - l[1].replace("index.html", "").length - 1) a.setAttribute("aria-current", "page");
      nav.appendChild(a);
    });
    nav.appendChild(el("p", "iz-mnav-foot", 'Budapest · <a href="mailto:hello@iziker.com">hello@iziker.com</a>'));
    document.body.appendChild(nav);
    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      var sr = burger.querySelector(".sr-only"); if (sr) sr.textContent = open ? "Close menu" : "Open menu";
      document.body.style.overflow = open ? "hidden" : "";
      if (open) setTimeout(function () { var f = nav.querySelector("a"); if (f) f.focus(); }, 200);
    }
    burger.addEventListener("click", function () { setOpen(burger.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); burger.focus(); } });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setTimeout(function () { setOpen(false); }, 60); });
    window.addEventListener("pageshow", function () { if (nav.classList.contains("is-open")) setOpen(false); });
    window.addEventListener("pagehide", function () { if (nav.classList.contains("is-open")) setOpen(false); });
  }

  /* ---------- Contact form ---------- */
  var form = $("main form");
  if (form && $("#message", form)) {
    var params; try { params = new URLSearchParams(location.search); } catch (e) { params = null; }
    var plan = $("#plan", form);
    if (params && plan && params.get("plan")) {
      var want = params.get("plan").toLowerCase();
      $$("option", plan).forEach(function (o) { if (o.value === want) plan.value = want; });
    }
    var msg = el("p", "iz-form-msg"); msg.setAttribute("role", "status"); msg.setAttribute("aria-live", "polite");
    form.appendChild(msg);
    var honey = form.querySelector('.hidden input');
    function clearErrors() { $$(".iz-field-err", form).forEach(function (n) { n.remove(); }); $$("[aria-invalid='true']", form).forEach(function (n) { n.setAttribute("aria-invalid", "false"); }); }
    function fieldError(id, text) {
      var f = $("#" + id, form); if (!f) return;
      f.setAttribute("aria-invalid", "true");
      var p = el("p", "iz-field-err"); p.id = id + "-err"; p.textContent = text;
      f.setAttribute("aria-describedby", p.id);
      f.parentNode.appendChild(p);
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors(); msg.textContent = ""; msg.removeAttribute("data-kind");
      var data = {
        name: ($("#name", form) || {}).value || "",
        email: ($("#email", form) || {}).value || "",
        business: ($("#business", form) || {}).value || "",
        plan: (plan && plan.selectedIndex > 0) ? plan.options[plan.selectedIndex].text : "",
        message: ($("#message", form) || {}).value || "",
        company: honey ? honey.value : ""
      };
      var errs = {};
      if (data.name.trim().length < 2) errs.name = "Add your name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) errs.email = "That email doesn’t look complete.";
      if (!data.business) errs.business = "Choose a business type.";
      if (data.message.trim().length < 20) errs.message = "Give it at least a sentence, so the reply can be specific.";
      if (Object.keys(errs).length) {
        Object.keys(errs).forEach(function (k) { fieldError(k, errs[k]); });
        var first = $("[aria-invalid='true']", form); if (first) first.focus();
        return;
      }
      if (location.protocol === "file:") {
        msg.setAttribute("data-kind", "error");
        msg.innerHTML = 'This preview can’t send. Email <a class="text-gold" href="mailto:hello@iziker.com">hello@iziker.com</a> instead.';
        return;
      }
      form.setAttribute("data-sending", "");
      var btn = $("button[type='submit']", form); var label = btn ? btn.textContent : "";
      if (btn) btn.textContent = "Sending…";
      fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { return { status: r.status, body: j }; }); })
        .then(function (res) {
          form.removeAttribute("data-sending"); if (btn) btn.textContent = label;
          if (res.body && res.body.ok) {
            var done = el("div", "iz-sent", '<span class="toggle lg is-on" aria-hidden="true"><i></i></span><h2>Switched on. Your note is in.</h2><p>It went to hello@iziker.com, and Zakaria replies from that address.</p>');
            form.innerHTML = ""; form.appendChild(done);
            done.setAttribute("tabindex", "-1"); done.focus();
            return;
          }
          var errors = (res.body && res.body.errors) || {};
          Object.keys(errors).forEach(function (k) { fieldError(k, errors[k]); });
          msg.setAttribute("data-kind", "error");
          msg.textContent = (res.body && res.body.error) || "The note could not be sent. Try again, or email hello@iziker.com.";
        })
        .catch(function () {
          form.removeAttribute("data-sending"); if (btn) btn.textContent = label;
          msg.setAttribute("data-kind", "error");
          msg.textContent = "No connection. Try again, or email hello@iziker.com.";
        });
    });
  }
})();

/* Selected work: the call to action follows the card in front; ?app= opens that app's tab */
(function () {
  var cta = document.querySelector("[data-work-cta]") || document.querySelector(".caption-swap + a");
  var last = null;
  function sync() {
    var a = document.querySelector(".gallery-card.is-active");
    if (!a || !cta || a === last) return;
    last = a;
    cta.setAttribute("href", a.getAttribute("href"));
    var label = a.dataset.cta || "View concept";
    if (cta.firstChild && cta.firstChild.nodeType === 3) cta.firstChild.nodeValue = label;
    var sr = cta.querySelector(".sr-only"); if (sr) sr.textContent = " " + (a.dataset.name || "");
    var cards = Array.prototype.slice.call(document.querySelectorAll(".gallery-card")), i = cards.indexOf(a), box = document.querySelector(".caption-swap");
    if (box) {
      var num = box.querySelector("p"), title = box.querySelector("h2"), meta = box.querySelector("p.text-ash");
      if (num) num.textContent = "0" + (i + 1) + " / 0" + cards.length;
      if (title) title.textContent = a.dataset.name || "";
      if (meta) meta.textContent = (a.dataset.niche || "") + " · " + (a.dataset.city || "");
      if (box.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) box.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" });
    }
    document.querySelectorAll("[data-jump]").forEach(function (b, j) { b.classList.toggle("text-gold", j === i); b.classList.toggle("text-smoke", j !== i); });
  }
  if (cta) { window.addEventListener("scroll", sync, { passive: true }); window.addEventListener("resize", sync); setInterval(sync, 600); sync(); }
  try {
    var want = new URLSearchParams(location.search).get("app");
    var tab = want && document.getElementById("tab-" + want);
    if (tab && tab.getAttribute("aria-selected") !== "true") setTimeout(function () { tab.click(); }, 50);
  } catch (e) {}
})();

/* ---------- Desktop / Mobile view on phones ----------
   The header switch (site-motion.js) frames the mobile site on wide screens.
   On a phone the same choice lays the page out at desktop width instead. */
(function () {
  "use strict";
  var D = document.documentElement;
  if (D.classList.contains("iz-preview")) return;
  if (!D.classList.contains("iz-forced-desktop") && window.innerWidth >= 768) return;
  var vp = document.querySelector("meta[name=viewport]"), VP0 = "width=device-width, initial-scale=1";
  var nav = document.getElementById("mobile-nav"), burger = document.querySelector('header [aria-controls="mobile-nav"]');
  function forced() { return D.classList.contains("iz-forced-desktop"); }
  function sync() {
    var mob = !forced();
    Array.prototype.forEach.call(document.querySelectorAll(".iz-mview"), function (c) {
      c.classList.toggle("is-mobile", mob);
      var sw = c.querySelector(".iz-view-switch"); if (sw) sw.setAttribute("aria-checked", mob ? "true" : "false");
    });
  }
  function setMode(m) {
    try { localStorage.setItem("iziker-view", m); } catch (e) {}
    if (vp) vp.content = m === "desktop" ? "width=1280" : VP0;
    D.classList.toggle("iz-forced-desktop", m === "desktop");
    if (nav && nav.classList.contains("is-open")) {
      nav.classList.remove("is-open"); document.body.style.overflow = "";
      if (burger) burger.setAttribute("aria-expanded", "false");
    }
    sync(); window.scrollTo(0, 0);
  }
  /* header switch while a phone shows the desktop layout: "Mobile" goes back to the phone layout */
  window.addEventListener("click", function (e) {
    var host = e.target && e.target.closest ? e.target.closest("[data-iz-view]") : null;
    if (!host || !forced()) return;
    e.stopPropagation(); e.preventDefault();
    var side = e.target.closest("[data-side]");
    if (!side || side.getAttribute("data-side") === "mobile") setMode("mobile");
  }, true);
  if (nav) {
    var c = document.createElement("div");
    c.className = "iz-mview"; c.setAttribute("role", "group"); c.setAttribute("aria-label", "View");
    c.innerHTML = '<span class="iz-mview-t">View</span><button type="button" class="iz-view-label" data-m="desktop">Desktop</button><button type="button" class="iz-view-switch" role="switch" aria-label="Mobile view"><i></i></button><button type="button" class="iz-view-label" data-m="mobile">Mobile</button>';
    c.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      setMode(b.getAttribute("data-m") || (forced() ? "mobile" : "desktop"));
    });
    nav.insertBefore(c, nav.querySelector(".iz-mnav-foot"));
  }
  sync();
})();

/* promo films: play the visible one while it is on screen; with reduced motion, show controls instead */
(function () {
  var vs = Array.prototype.slice.call(document.querySelectorAll(".izf-v"));
  if (!vs.length) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) { vs.forEach(function (v) { v.controls = true; v.preload = "metadata"; }); return; }
  var seen = new Map();
  function vis(v) { if (v.offsetParent === null) return false; var r = v.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
  function sync() { vs.forEach(function (v) { var on = vis(v); if (on) { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); } } else if (!v.paused) v.pause(); }); }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { seen.set(e.target, e.isIntersecting); }); sync(); }, { threshold: 0.35 });
  vs.forEach(function (v) { io.observe(v); });
  vs.forEach(function (v) { v.addEventListener("click", function () { try { if (v.requestFullscreen) v.requestFullscreen(); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); } catch (e) {} }); });
  var root = document.querySelector(".iza");
  if (root && "MutationObserver" in window) new MutationObserver(function () { setTimeout(sync, 30); }).observe(root, { attributes: true, attributeFilter: ["data-app"] });
})();
