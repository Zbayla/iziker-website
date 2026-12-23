/* Iziker motion. Runs on file:// and on the host build. No network. */
window.__izikerMotion = true;

(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 760;
  var scriptSrc = document.currentScript && document.currentScript.src;
  var KEY = "iziker-trans";

  function asset(path) {
    try {
      return new URL(path, scriptSrc || location.href).href;
    } catch (e) {
      return path;
    }
  }

  function canWrite() {
    return location.protocol === "file:" || window.__izikerHydrated;
  }

  var NAMES = {
    "": "Home",
    work: "Work",
    apps: "Apps",
    plans: "Plans",
    about: "About",
    contact: "Contact",
    privacy: "Privacy",
    cookies: "Cookies",
    impresszum: "Impresszum",
    "work/kovacs-blade": "Kovács & Blade",
    "work/sora-day-spa": "Sóra Day Spa",
    "work/haz-a-dombon": "Ház a Dombon",
    "work/duna-walks": "Duna Walks",
    "work/molnar-dental": "Molnár Dental",
    "work/pince-19": "Pince 19"
  };
  var ORDER = ["kovacs-blade", "sora-day-spa", "haz-a-dombon", "duna-walks", "molnar-dental", "pince-19"];
  var TILE = '<svg viewBox="0 0 200 200" width="112" height="112" aria-hidden="true"><rect width="200" height="200" rx="46" fill="#D4AF37"/><path transform="translate(30.4,147.24)" fill="#0B0B0B" d="M6.27 -55.86H33.63V0H6.27ZM132.24 -38.76 81.97 -17.1H132.92V0H44.46V-17.1L94.39 -38.76H44.46V-55.86H132.24Z"/><rect x="35" y="52.8" width="55.2" height="30.6" rx="15.3" fill="#0B0B0B"/><circle class="iz-knob" cx="50" cy="68" r="10.4" fill="#D4AF37"/></svg>';
  var busy = false;
  // Back/forward cache: a page restored mid-transition must come back clean and usable.
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    busy = false;
    ["iz-cover", "iz-fly"].forEach(function (id) { var n = document.getElementById(id); if (n) n.remove(); });
    document.querySelectorAll(".iz-blob").forEach(function (n) { n.remove(); });
    if (sling) sling.reset();
    document.querySelectorAll("[data-project-hero]").forEach(function (h) { h.style.visibility = ""; });
    document.documentElement.classList.remove("iz-hold");
    document.body.style.overflow = "";
    try { sessionStorage.removeItem("iziker-trans"); } catch (err) {}
  });

  function pathOf(url) {
    var u;
    try { u = new URL(url, location.href); } catch (e) { return ""; }
    var parts = u.pathname.split("/").filter(Boolean);
    var known = { apps: 1, work: 1, plans: 1, about: 1, contact: 1, privacy: 1, cookies: 1, impresszum: 1 };
    var idx = -1;
    for (var i = parts.length - 1; i >= 0; i--) {
      if (parts[i] === "index.html") continue;
      if (known[parts[i]] || (i > 0 && parts[i - 1] === "work")) { idx = parts[i - 1] === "work" ? i - 1 : i; break; }
    }
    if (idx === -1) return "";
    var slice = parts.slice(idx).filter(function (part) { return part !== "index.html"; });
    return slice.join("/");
  }

  function pageName(path) {
    return NAMES[path] || "Iziker";
  }

  function readSpec() {
    var spec = "";
    var h = location.hash || "";
    if (h.indexOf("#iz?") === 0) spec = h.slice(4);
    else if (h === "#switch") spec = "k=switch&n=Contact";
    if (!spec) {
      try { spec = sessionStorage.getItem(KEY) || ""; } catch (e) {}
    }
    if (!spec) return null;
    try { return new URLSearchParams(spec); } catch (e) { return null; }
  }

  function esc(value) {
    return String(value).replace(/[&<>]/g, function (c) {
      return c === "&" ? "&amp;" : c === "<" ? "&lt;" : "&gt;";
    });
  }

  function finish() {
    try { sessionStorage.removeItem(KEY); } catch (e) {}
    try {
      if ((location.hash || "").indexOf("#iz") === 0 || location.hash === "#switch") {
        history.replaceState(null, "", location.pathname + location.search);
      }
    } catch (e) {}
    document.documentElement.classList.remove("iz-hold");
  }

  function goTo(url, kind, extra) {
    extra = extra || {};
    var q = "k=" + encodeURIComponent(kind) + "&n=" + encodeURIComponent(extra.n || "");
    if (extra.d) q += "&d=" + encodeURIComponent(extra.d);
    if (extra.rect) {
      q += "&x=" + Math.round(extra.rect.x) + "&y=" + Math.round(extra.rect.y) + "&w=" + Math.round(extra.rect.w) + "&h=" + Math.round(extra.rect.h);
    }
    try { sessionStorage.setItem(KEY, q); } catch (e) {}
    var base = String(url).split("#")[0];
    if (/(?:^|[?&])preview=mobile(?:&|$)/.test(location.search) && !/[?&]preview=mobile(?:&|$)/.test(base)) {
      base += (base.indexOf("?") === -1 ? "?" : "&") + "preview=mobile";
    }
    location.href = kind === "switch" ? base + "#switch" : base + "#iz?" + q;
  }

  function coverHTML(name) {
    return '<i class="iz-a"></i><i class="iz-b"></i><i class="iz-c"></i><div class="iz-stage"><div class="iz-brand">' + TILE + '</div><p class="iz-dest">' + esc(name) + "</p></div>";
  }

  function makeCover(name, kind, dir) {
    var cover = document.createElement("div");
    cover.id = "iz-cover";
    cover.setAttribute("data-kind", kind || "page");
    cover.className = kind === "slide" ? "iz-slide" + (dir === "-1" ? " iz-dir-prev" : "") : "";
    cover.innerHTML = coverHTML(name);
    document.body.appendChild(cover);
    return cover;
  }

  function playEnter() {
    var spec = readSpec();
    if (!spec) {
      revealHero();
      return;
    }
    var kind = spec.get("k") || "page";
    if (reduce || kind === "fade") {
      var veil = document.getElementById("iz-cover") || document.getElementById("iz-fly");
      if (veil) {
        veil.style.transition = "opacity .28s ease";
        veil.style.opacity = "0";
        setTimeout(function () { veil.remove(); finish(); }, 300);
      } else finish();
      return;
    }
    if (kind === "switch") {
      openFromKnob();
      staggerFields();
      return;
    }
    if (kind === "project") {
      playProject(spec);
      return;
    }
    var cover = document.getElementById("iz-cover");
    if (!cover) cover = makeCover(spec.get("n") || "", kind, spec.get("d") || "1");
    cover.classList.add("is-held");
    if (kind === "slide") cover.classList.add("iz-slide");
    if (spec.get("d") === "-1") cover.classList.add("iz-dir-prev");
    requestAnimationFrame(function () {
      cover.classList.add("is-out");
      staggerIn();
    });
    setTimeout(function () {
      cover.remove();
      finish();
    }, 820);
  }

  function playProject(spec) {
    var hero = document.querySelector("[data-project-hero]");
    var fly = document.getElementById("iz-fly");
    if (!fly) {
      fly = document.createElement("div");
      fly.id = "iz-fly";
      document.body.appendChild(fly);
    }
    if (hero) {
      hero.style.visibility = "hidden";
      fly.innerHTML = "";
      var clone = hero.cloneNode(true);
      clone.removeAttribute("data-project-hero");
      clone.style.cssText = "position:absolute;inset:0;width:100%;height:100%;visibility:visible";
      fly.appendChild(clone);
    }
    var x = spec.get("x") || "0";
    var y = spec.get("y") || "0";
    var w = spec.get("w") || String(window.innerWidth);
    var h = spec.get("h") || String(window.innerHeight);
    fly.style.left = x + "px";
    fly.style.top = y + "px";
    fly.style.width = w + "px";
    fly.style.height = h + "px";
    fly.style.borderRadius = "22px";
    fly.style.clipPath = "inset(0 round 22px)";
    staggerIn();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (!hero) { fly.remove(); finish(); return; }
        var rect = hero.getBoundingClientRect();
        fly.style.transition = "left .8s cubic-bezier(.77,0,.18,1), top .8s cubic-bezier(.77,0,.18,1), width .8s cubic-bezier(.77,0,.18,1), height .8s cubic-bezier(.77,0,.18,1), border-radius .8s ease, clip-path .8s ease";
        fly.style.left = rect.left + "px";
        fly.style.top = rect.top + "px";
        fly.style.width = rect.width + "px";
        fly.style.height = rect.height + "px";
        fly.style.borderRadius = "28px";
        fly.style.clipPath = "inset(0 round 28px)";
      });
    });
    setTimeout(function () {
      if (hero) hero.style.visibility = "";
      fly.remove();
      finish();
    }, 880);
  }

  function staggerIn() {
    if (reduce) return;
    document.querySelectorAll("main h1, [data-project-hero] h1, [data-work-root] h2").forEach(function (el) {
      if (el.querySelector("a, button") || el.dataset.split) return;
      splitWords(el, el.textContent.trim());
    });
    var hero = document.querySelector("[data-project-hero]");
    if (!hero) return;
    hero.style.clipPath = "inset(100% 0 0 0)";
    requestAnimationFrame(function () {
      hero.style.transition = "clip-path .9s cubic-bezier(.16,1,.3,1)";
      hero.style.clipPath = "inset(0 0 0 0)";
    });
  }

  function splitWords(el, text) {
    if (!el || !canWrite()) return;
    el.dataset.split = "1";
    el.textContent = "";
    var word = 0;
    String(text || "").split(/(\s+)/).forEach(function (part) {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        el.appendChild(document.createTextNode(" "));
        return;
      }
      var outer = document.createElement("span");
      outer.style.cssText = "display:inline-block;overflow:hidden;vertical-align:bottom";
      var inner = document.createElement("span");
      inner.textContent = part;
      inner.style.cssText = "display:inline-block;animation:rise .7s cubic-bezier(.16,1,.3,1) both;animation-delay:" + (word * 45) + "ms";
      word += 1;
      outer.appendChild(inner);
      el.appendChild(outer);
    });
  }

  function openFromKnob() {
    var blob = document.createElement("div");
    blob.className = "iz-blob";
    var size = Math.hypot(window.innerWidth, window.innerHeight) * 2.2;
    blob.style.left = "50%";
    blob.style.top = "42%";
    blob.style.width = size + "px";
    blob.style.height = size + "px";
    blob.style.transform = "translate(-50%, -50%) scale(1)";
    document.body.appendChild(blob);
    document.documentElement.classList.add("iz-ready");
    requestAnimationFrame(function () {
      blob.style.transition = "transform .75s cubic-bezier(.77,0,.18,1), opacity .75s ease";
      blob.style.transform = "translate(-50%, -50%) scale(0.02)";
      blob.style.opacity = "0";
    });
    setTimeout(function () {
      blob.remove();
      finish();
    }, 780);
  }

  function staggerFields() {
    var fields = document.querySelectorAll("#name, #email, #business, #plan, #message, form button[type='submit']");
    fields.forEach(function (field, index) {
      field.style.animation = "rise .6s cubic-bezier(.16,1,.3,1) both";
      field.style.animationDelay = 80 + index * 70 + "ms";
    });
    var first = document.querySelector("#name");
    if (first) setTimeout(function () { first.focus(); }, 520);
  }

  // Grow the green "on" dot from a point until it fills the screen, then open Contact.
  function bloomTo(url, cx, cy, size) {
    var blob = document.createElement("div");
    blob.className = "iz-blob";
    blob.style.left = cx + "px";
    blob.style.top = cy + "px";
    blob.style.width = size + "px";
    blob.style.height = size + "px";
    blob.style.transform = "translate(-50%, -50%) scale(1)";
    document.body.appendChild(blob);
    void blob.offsetWidth;
    var scale = (Math.hypot(window.innerWidth, window.innerHeight) * 2.4) / size;
    blob.style.transition = "transform .7s cubic-bezier(.77,0,.18,1)";
    blob.style.transform = "translate(-50%, -50%) scale(" + scale + ")";
    setTimeout(function () { goTo(url, "switch", { n: "Contact" }); }, 740);
  }

  function goSwitch(anchor) {
    if (busy) return;
    if (reduce || !sling) {
      busy = true;
      goTo(anchor.href, "switch", { n: "Contact" });
      return;
    }
    sling.fire();
  }

  /* Hero slingshot. Pull the ball back and let go, or just click: it flies, bounces
     and opens Contact. Physics adapted from "Slingshot" by Bencho
     (https://bencho.dev/blocks/slingshot), MIT licence, copyright Lorenzo Cabra.
     Lengths are in the block's own units, where the socket radius is 38;
     `unit` converts them to pixels. The origin is the centre of the socket. */
  function makeSling(anchor) {
    var root = anchor && anchor.querySelector(".sling");
    if (!root || reduce) return null;
    var ball = root.querySelector(".sling-ball");
    var arrow = root.querySelector(".sling-arrow");
    var band = root.querySelector(".sling-band");
    var dust = root.querySelector(".sling-dust");
    var SOCKET = 38, BALL = 29, TAIL = 35, REACH = 118;
    var GRAVITY = 700, BOUNCE = 0.58, SPECKS = 30;
    var MIN_SHOT = 0.2;    // a shorter pull goes home instead of firing
    var MAX_FLIGHT = 0.62; // seconds in the air before Contact opens
    var unit = 1, raf = 0, last = 0, timers = [], grip = null, skipClick = false;
    var phase, x, y, vx, vy, bx, by, bvx, bvy, aim, strain, air, hits, fired, pull, ox, oy, specks, tug;

    for (var n = 0; n < SPECKS; n++) {
      dust.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "line")).setAttribute("opacity", "0");
    }

    function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function measure() { unit = (root.offsetWidth || 76) / (SOCKET * 2); }

    // The button sits near the edge of the page, so a pull stops where the ball would leave the window.
    function inView(px, py) {
      var rect = root.getBoundingClientRect(), pad = BALL + 5;
      var cx = (rect.left + rect.width / 2) / unit, cy = (rect.top + rect.height / 2) / unit;
      return {
        x: clamp(px, Math.min(0, pad - cx), Math.max(0, document.documentElement.clientWidth / unit - cx - pad)),
        y: clamp(py, Math.min(0, pad - cy), Math.max(0, window.innerHeight / unit - cy - pad))
      };
    }

    function reset() {
      timers.forEach(clearTimeout);
      timers = [];
      cancelAnimationFrame(raf);
      raf = 0;
      grip = tug = null;
      phase = "rest";
      x = y = vx = vy = bx = by = bvx = bvy = strain = air = hits = pull = 0;
      fired = true;
      aim = -Math.PI / 4;
      specks = [];
      anchor.classList.remove("is-held");
      ball.classList.remove("is-flying", "is-green");
      ball.style.cssText = "";
      root.appendChild(ball);
      measure();
      draw();
    }

    // The band is the hull of two circles, socket and ball, joined by their outer tangents.
    function hull(tx, ty) {
      var R = SOCKET * unit, r = TAIL * unit, d = Math.hypot(tx, ty);
      if (d <= R - r + 0.5) return "M" + -R + ",0a" + R + "," + R + " 0 1,0 " + 2 * R + ",0a" + R + "," + R + " 0 1,0 " + -2 * R + ",0Z";
      var a = Math.atan2(ty, tx), t = Math.acos(clamp((R - r) / d, -1, 1));
      function at(cx, cy, rad, ang) { return (cx + rad * Math.cos(ang)).toFixed(2) + "," + (cy + rad * Math.sin(ang)).toFixed(2); }
      return "M" + at(0, 0, R, a + t) + "L" + at(tx, ty, r, a + t) + "A" + r + "," + r + " 0 0,0 " + at(tx, ty, r, a - t) +
        "L" + at(0, 0, R, a - t) + "A" + R + "," + R + " 0 1,0 " + at(0, 0, R, a + t) + "Z";
    }

    function draw() {
      var now = performance.now() / 1000, jx = 0, jy = 0, move;
      if (phase === "held") {
        jx = strain * 0.7 * Math.sin(now * 60);
        jy = strain * 0.7 * Math.cos(now * 49);
      }
      if (phase === "fly") {
        var dir = Math.atan2(vy, vx), s = clamp(Math.hypot(vx, vy) / 2400, 0, 0.22), r = ball.offsetWidth / 2;
        move = "translate(" + (ox + x * unit - r).toFixed(2) + "px," + (oy + y * unit - r).toFixed(2) + "px) rotate(" + dir + "rad) scale(" + (1 + s) + "," + (1 - s * 0.7) + ") rotate(" + -dir + "rad)";
      } else {
        move = "translate(" + ((x + jx) * unit).toFixed(2) + "px," + ((y + jy) * unit).toFixed(2) + "px)";
      }
      ball.style.transform = move;
      arrow.style.transform = "rotate(" + (aim + Math.PI / 2) + "rad)";
      band.setAttribute("d", hull((bx + jx) * unit, (by + jy) * unit));
      for (var i = 0; i < SPECKS; i++) {
        var line = dust.children[i], p = specks[i];
        if (!p) { line.setAttribute("opacity", "0"); continue; }
        var v = Math.hypot(p.vx, p.vy) || 1, len = clamp(v * 0.028, 1.5, 12);
        line.setAttribute("x1", (p.x * unit).toFixed(1));
        line.setAttribute("y1", (p.y * unit).toFixed(1));
        line.setAttribute("x2", ((p.x - (p.vx / v) * len) * unit).toFixed(1));
        line.setAttribute("y2", ((p.y - (p.vy / v) * len) * unit).toFixed(1));
        line.setAttribute("stroke-width", (p.r * unit).toFixed(2));
        line.setAttribute("opacity", (0.75 * Math.pow(1 - p.t / p.life, 1.4)).toFixed(3));
      }
    }

    function turn(to, amount) {
      var d = Math.atan2(Math.sin(to - aim), Math.cos(to - aim));
      aim += d * amount;
    }

    function puff(dir) {
      for (var i = 0; i < Math.round(14 + pull * 14) && specks.length < SPECKS; i++) {
        var a = dir + (Math.random() - 0.5) * 1.7, v = (150 + pull * 170) * (0.45 + Math.random() * 0.9);
        specks.push({ x: Math.cos(dir) * SOCKET, y: Math.sin(dir) * SOCKET, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.35 + Math.random() * 0.35, r: 1.1 + Math.random() * 0.9 });
      }
    }

    function walls() {
      var r = BALL;
      var l = -ox / unit + r, rt = (document.documentElement.clientWidth - ox) / unit - r;
      var t = -oy / unit + r, b = (window.innerHeight - oy) / unit - r;
      if (x < l) { x = l; if (vx < 0) { vx *= -BOUNCE; hits++; } }
      if (x > rt) { x = rt; if (vx > 0) { vx *= -BOUNCE; hits++; } }
      if (y < t) { y = t; if (vy < 0) { vy *= -BOUNCE; hits++; } }
      if (y > b) { y = b; if (vy > 0) { vy *= -BOUNCE; vx *= 0.9; hits++; } }
    }

    function step(dt) {
      var alive = false;
      if (phase === "held" || phase === "auto") {
        if (tug) {
          tug.t = Math.min(tug.ms, tug.t + dt * 1000);
          var k = tug.t / tug.ms;
          k = 1 - Math.pow(1 - k, 3);
          x = tug.x * k;
          y = tug.y * k;
        }
        bx = x; by = y; bvx = bvy = 0;
        if (Math.hypot(x, y) > 4) turn(Math.atan2(-y, -x), 1 - Math.exp(-28 * dt));
        alive = true;
      } else {
        bvx += (-900 * bx - 19.2 * bvx) * dt;
        bvy += (-900 * by - 19.2 * bvy) * dt;
        bx += bvx * dt;
        by += bvy * dt;
        if (Math.abs(bx) + Math.abs(by) + (Math.abs(bvx) + Math.abs(bvy)) * 0.01 > 0.05) alive = true;
        else bx = by = bvx = bvy = 0;
        if (phase === "rest") {
          x = bx; y = by;
          turn(-Math.PI / 4, 1 - Math.exp(-9 * dt));
          if (Math.abs(aim + Math.PI / 4) > 0.01) alive = true;
        }
      }
      var drag = Math.exp(-4 * dt);
      specks.forEach(function (p) {
        p.t += dt;
        p.vx *= drag;
        p.vy = p.vy * drag + 60 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      });
      specks = specks.filter(function (p) { return p.t < p.life; });
      if (specks.length) alive = true;
      if (phase === "fly") {
        alive = true;
        vy += GRAVITY * dt;
        x += vx * dt;
        y += vy * dt;
        air += dt;
        if (!fired && x * vx + y * vy >= 0) { fired = true; puff(Math.atan2(vy, vx)); }
        walls();
        turn(Math.atan2(vy, vx), 1 - Math.exp(-16 * dt));
        if (hits) ball.classList.add("is-green");
      }
      return alive;
    }

    function run() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(function tick(now) {
        var dt = clamp((now - last) / 1000, 0, 0.033), alive = false;
        last = now;
        for (var i = 0; i < 3; i++) alive = step(dt / 3) || alive;
        draw();
        if (phase === "fly" && fired && (hits > 1 || air > MAX_FLIGHT)) { land(); return; }
        raf = alive ? requestAnimationFrame(tick) : 0;
      });
    }

    function land() {
      if (phase !== "fly") return;
      cancelAnimationFrame(raf);
      raf = 0;
      phase = "done";
      var size = ball.offsetWidth;
      ball.style.visibility = "hidden";
      bloomTo(anchor.href, ox + x * unit, oy + y * unit, size);
    }

    function launch() {
      var d = Math.hypot(x, y), size = ball.offsetWidth, rect = root.getBoundingClientRect();
      busy = true;
      tug = null;
      pull = clamp(d / REACH, 0, 1);
      var power = 13 * (0.7 + 1.1 * pull * pull);
      vx = -x * power;
      vy = -y * power;
      ox = rect.left + rect.width / 2;
      oy = rect.top + rect.height / 2;
      air = hits = strain = 0;
      fired = false;
      phase = "fly";
      anchor.classList.remove("is-held");
      // In the air the ball lives on the body, so no section can clip or cover it.
      ball.style.width = ball.style.height = size + "px";
      ball.style.margin = "0";
      ball.classList.add("is-flying");
      document.body.appendChild(ball);
      draw();
      run();
      later(land, 900); // slow devices drop frames; never keep the visitor waiting
    }

    // Click, tap or Enter: the ball winds itself up and shoots.
    function fire() {
      if (skipClick) { skipClick = false; return; }
      if (busy || grip) return;
      busy = true;
      measure();
      phase = "auto";
      var from = inView(-52, 78);
      tug = { x: from.x, y: from.y, t: 0, ms: 230 };
      run();
      later(launch, 270);
    }

    // A small tug that shows the ball can be pulled.
    function hint() {
      if (phase !== "rest" || busy || raf || document.hidden) return;
      phase = "auto";
      tug = { x: -20, y: 14, t: 0, ms: 260 };
      run();
      later(function () { if (phase === "auto" && !busy) { tug = null; phase = "rest"; } }, 300);
    }

    anchor.addEventListener("dragstart", function (e) { e.preventDefault(); });
    anchor.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hint(); });
    anchor.addEventListener("pointerdown", function (e) {
      if (busy || grip || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      measure();
      tug = null;
      skipClick = false;
      phase = "held";
      grip = { id: e.pointerId, x: e.clientX - x * unit, y: e.clientY - y * unit, sx: e.clientX, sy: e.clientY, moved: false };
      try { anchor.setPointerCapture(e.pointerId); } catch (err) {}
      anchor.classList.add("is-held");
      run();
    });
    anchor.addEventListener("pointermove", function (e) {
      if (!grip || e.pointerId !== grip.id) return;
      if (Math.hypot(e.clientX - grip.sx, e.clientY - grip.sy) > 6) grip.moved = true;
      var dx = (e.clientX - grip.x) / unit, dy = (e.clientY - grip.y) / unit;
      var d = Math.hypot(dx, dy), far = d / REACH;
      // Past 60% of the reach the band resists more and more.
      var give = far <= 0.6 ? far : 0.6 + 0.4 * Math.tanh(((far - 0.6) / 0.4) * 0.7);
      if (d > 0) { dx *= (give * REACH) / d; dy *= (give * REACH) / d; }
      var spot = inView(dx, dy);
      x = spot.x;
      y = spot.y;
      strain = clamp((give - 0.9) / 0.08, 0, 1);
      run();
    });
    function drop(e) {
      if (!grip || e.pointerId !== grip.id) return;
      var moved = grip.moved;
      // Measure the visitor's own drag too: the ball may have been grabbed mid-hint, already off centre.
      var drawn = Math.min(Math.hypot(x, y), Math.hypot(e.clientX - grip.sx, e.clientY - grip.sy) / unit);
      grip = null;
      strain = 0;
      anchor.classList.remove("is-held");
      if (moved) {
        // The browser sends a click after a drag; it must not fire a second shot.
        skipClick = true;
        setTimeout(function () { skipClick = false; }, 400);
      }
      if (moved && e.type === "pointerup" && drawn / REACH >= MIN_SHOT) { launch(); return; }
      phase = "rest";
      run();
    }
    anchor.addEventListener("pointerup", drop);
    anchor.addEventListener("pointercancel", drop);
    anchor.addEventListener("lostpointercapture", drop);
    window.addEventListener("resize", function () { if (phase === "rest") { measure(); draw(); } });

    reset();
    root.classList.add("is-live");
    // Show the hint once, shortly after the ball first scrolls into view.
    if (window.IntersectionObserver) {
      var seen = new IntersectionObserver(function (entries) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        seen.disconnect();
        setTimeout(hint, 900);
      }, { threshold: 1 });
      seen.observe(root);
    }
    return { fire: fire, reset: reset };
  }

  var sling = makeSling(document.querySelector("[data-hero-switch]"));

  function revealHero() {
    var hero = document.querySelector("[data-project-hero]");
    if (!hero || reduce) return;
    hero.style.clipPath = "inset(14% 10% 14% 10% round 28px)";
    hero.style.transform = "scale(.97)";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        hero.style.transition = "clip-path .8s cubic-bezier(.16,1,.3,1), transform .8s cubic-bezier(.16,1,.3,1)";
        hero.style.clipPath = "inset(0% 0% 0% 0% round 28px)";
        hero.style.transform = "none";
      });
    });
  }

  function leave(url, kind, extra, hold) {
    if (busy) return;
    busy = true;
    extra = extra || {};
    if (!extra.n) extra.n = pageName(pathOf(url));
    if (reduce) {
      var veil = document.createElement("div");
      veil.id = "iz-cover";
      veil.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:#0B0B0B;opacity:0;transition:opacity .22s ease";
      document.body.appendChild(veil);
      requestAnimationFrame(function () { veil.style.opacity = "1"; });
      setTimeout(function () { goTo(url, "fade", extra); }, 200);
      return;
    }
    if (kind === "project" && extra.frame) {
      var rect = extra.frame.getBoundingClientRect();
      var fly = extra.frame.cloneNode(true);
      fly.id = "iz-fly";
      fly.style.cssText = "position:fixed;z-index:2147483002;margin:0;overflow:hidden;pointer-events:none;background:#161618;left:" + rect.left + "px;top:" + rect.top + "px;width:" + rect.width + "px;height:" + rect.height + "px;border-radius:28px;clip-path:inset(0 round 28px);transition:left .7s cubic-bezier(.77,0,.18,1),top .7s cubic-bezier(.77,0,.18,1),width .7s cubic-bezier(.77,0,.18,1),height .7s cubic-bezier(.77,0,.18,1),border-radius .7s ease,clip-path .7s ease";
      document.body.appendChild(fly);
      requestAnimationFrame(function () {
        fly.style.left = "4vw";
        fly.style.top = "8vh";
        fly.style.width = "92vw";
        fly.style.height = "78vh";
        fly.style.borderRadius = "28px";
        fly.style.clipPath = "inset(0 round 28px)";
      });
      setTimeout(function () {
        var now = fly.getBoundingClientRect();
        goTo(url, "project", { n: extra.n, rect: { x: now.left, y: now.top, w: now.width, h: now.height } });
      }, hold || 720);
      return;
    }
    var cover = makeCover(extra.n, kind, extra.d);
    void cover.offsetWidth;
    requestAnimationFrame(function () {
      cover.classList.add("is-in");
      setTimeout(function () { cover.classList.add("is-on"); }, 420);
    });
    setTimeout(function () { goTo(url, kind, extra); }, hold || 1040);
  }

  document.addEventListener(
    "click",
    function (event) {
      if (busy) return;
      var node = event.target;
      if (node && node.nodeType !== 1) node = node.parentElement;
      while (node && node.tagName !== "A") node = node.parentElement;
      if (!node) return;
      if (node.target === "_blank" || node.hasAttribute("download")) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      var href = node.getAttribute("href") || "";
      if (!href || href.charAt(0) === "#" || href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0) return;
      var dest;
      try { dest = new URL(node.href, location.href); } catch (e) { return; }
      if (dest.protocol !== location.protocol) return;
      if (dest.protocol !== "file:" && dest.origin !== location.origin) return;
      if (dest.pathname === location.pathname && dest.search === location.search) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      if (busy) return;
      if (node.hasAttribute("data-hero-switch")) {
        goSwitch(node);
        return;
      }
      var here = pathOf(location.href);
      var there = pathOf(dest.href);
      var name = pageName(there);
      var project = /^work\/[^/]+$/.test(there);
      var fromProject = /^work\/[^/]+$/.test(here);
      if (fromProject && project && here !== there) {
        var dir = ORDER.indexOf(there.split("/")[1]) >= ORDER.indexOf(here.split("/")[1]) ? "1" : "-1";
        leave(dest.href, "slide", { n: name, d: dir }, 980);
        return;
      }
      if (project) {
        var frame = node.querySelector("[data-frame]");
        if (!frame || frame.getBoundingClientRect().width < 8) {
          frame = document.querySelector(".gallery-card.is-active [data-frame]");
        }
        if (frame && frame.getBoundingClientRect().width > 8) {
          leave(dest.href, "project", { n: name, frame: frame }, 760);
          return;
        }
      }
      leave(dest.href, "page", { n: name }, 1040);
    },
    true
  );

  function splitTitle(el) {
    if (!el || el.dataset.split || reduce) return;
    el.dataset.split = "1";
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach(function (word, index) {
      var outer = document.createElement("span");
      outer.style.cssText = "display:inline-block;overflow:hidden;vertical-align:bottom";
      var inner = document.createElement("span");
      inner.textContent = word;
      inner.style.cssText = "display:inline-block;animation:rise .8s cubic-bezier(.16,1,.3,1) both;animation-delay:" + index * 70 + "ms";
      outer.appendChild(inner);
      if (index < words.length - 1) outer.style.marginRight = "0.28em";
      el.appendChild(outer);
    });
  }

  function placeGallery(progress) {
    var cards = document.querySelectorAll(".gallery-card");
    if (!cards.length) return;
    var n = cards.length;
    var pos = progress * (n - 1);
    var index = Math.max(0, Math.min(n - 1, Math.round(pos)));
    var spread = window.innerWidth < 760 ? 42 : 88;
    cards.forEach(function (card, i) {
      var delta = i - pos;
      var distance = Math.abs(delta);
      var y = delta * spread;
      var rot = delta * -16;
      var scale = Math.max(0.78, 1 - distance * 0.08);
      card.style.transform = "translate(-50%, calc(-50% + " + y + "px)) rotateX(" + rot + "deg) scale(" + scale + ")";
      card.style.opacity = String(Math.max(0, 1 - distance * 0.34));
      card.style.zIndex = String(30 - Math.round(distance * 8));
      card.style.pointerEvents = distance < 0.55 ? "auto" : "none";
      card.classList.toggle("is-active", i === index);
      var face = card.querySelector("[data-frame]");
      if (face) {
        var inset = Math.max(0, Math.min(22, (distance - 0.15) * 16));
        face.style.clipPath = "inset(" + inset.toFixed(2) + "% " + (inset * 0.45).toFixed(2) + "% " + inset.toFixed(2) + "% " + (inset * 0.45).toFixed(2) + "% round " + (distance < 0.2 ? 28 : 18) + "px)";
        var visual = face.firstElementChild;
        if (visual) visual.style.transform = "translate3d(0," + (delta * -18).toFixed(2) + "px,0) scale(" + (1.12 - Math.min(distance, 1) * 0.08).toFixed(3) + ")";
      }
    });
    var active = cards[index];
    var box = document.querySelector(".caption-swap");
    if (canWrite() && active && box) {
      var num = box.querySelector("p");
      var title = box.querySelector("h2");
      var meta = box.querySelector("p.text-ash, p.mt-2");
      if (num) num.textContent = "0" + (index + 1) + " / 0" + n;
      if (title && title.dataset.label !== active.dataset.name) {
        title.dataset.label = active.dataset.name || "";
        title.textContent = active.dataset.name || title.textContent;
      }
      if (meta) meta.textContent = (active.dataset.niche || "") + " · " + (active.dataset.city || "");
      document.querySelectorAll("[data-jump]").forEach(function (btn, i) {
        btn.classList.toggle("text-gold", i === index);
        btn.classList.toggle("text-smoke", i !== index);
      });
    }
  }

  function galleryProgress() {
    var stage = document.querySelector("[data-work-root]");
    var gallery = document.querySelector("[data-work-gallery]");
    if (!stage || !gallery || gallery.classList.contains("hidden")) return;
    var total = stage.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    var run = stage._runPx || 0;
    var galleryTotal = Math.max(1, total - run);
    var scrolled = Math.min(total, Math.max(0, -stage.getBoundingClientRect().top));
    placeGallery(Math.min(1, scrolled / galleryTotal));
  }

  function flowProgress() {
    var rail = document.querySelector("#flow .rail");
    var line = document.querySelector("#flow .rail-draw");
    if (!rail || !line) return;
    if (reduce) {
      line.style.transform = "scaleX(1) scaleY(1)";
      rail.querySelectorAll(".node").forEach(function (node) {
        node.style.transform = "";
        node.classList.add("is-on");
      });
      return;
    }
    var rect = rail.getBoundingClientRect();
    var view = window.innerHeight || 800;
    var p = 1 - (rect.top + rect.height * 0.15) / view;
    p = Math.max(0, Math.min(1, p));
    var horizontal = window.innerWidth >= 768;
    line.style.transform = horizontal ? "scaleX(" + p + ")" : "scaleY(" + p + ")";
    var bead = rail.querySelector(":scope > .absolute, :scope > div.rounded-full");
    if (!bead) {
      var kids = rail.children;
      for (var k = 0; k < kids.length; k++) {
        if (kids[k].classList.contains("rounded-full")) { bead = kids[k]; break; }
      }
    }
    if (bead) {
      bead.style.opacity = p > 0.02 ? "1" : "0";
      if (horizontal) {
        bead.style.left = (8 + p * 84) + "%";
        bead.style.top = "1.35rem";
      } else {
        bead.style.left = "1.35rem";
        bead.style.top = (8 + p * 78) + "%";
      }
    }
    var nodes = rail.querySelectorAll(".node");
    var n = nodes.length || 1;
    nodes.forEach(function (node, i) {
      var span = 1 / n;
      var local = clamp01((p - i * span) / (span * 0.85));
      var shift = (1 - local) * (horizontal ? 56 : 28);
      node.style.transform = "translate3d(" + shift.toFixed(1) + "px,0,0)";
      node.classList.toggle("is-on", p >= (i + 0.55) * span);
    });
  }

  function armToggles() {
    document.querySelectorAll("main > section:first-of-type .toggle").forEach(function (toggle, i) {
      if (toggle.closest("[data-hero-switch]")) return;
      setTimeout(function () {
        toggle.classList.add("is-on");
      }, reduce ? 0 : 500 + i * 180);
    });
  }

  var hoverX = 0;
  var hoverY = 0;
  var previewX = 0;
  var previewY = 0;
  var hovering = null;

  function bindIndex() {
    var rows = document.querySelectorAll("[data-work-index] a[data-slug]");
    var preview = document.querySelector("[data-live-preview]");
    rows.forEach(function (row) {
      row.addEventListener("mouseenter", function () {
        hovering = row.getAttribute("data-slug");
        if (!preview) return;
        var card = document.querySelector('.gallery-card[data-slug="' + hovering + '"] [data-frame]');
        if (card) {
          preview.innerHTML = "";
          var clone = card.cloneNode(true);
          clone.style.position = "absolute";
          clone.style.inset = "0";
          preview.appendChild(clone);
        }
        preview.style.opacity = "1";
        preview.dataset.open = "true";
        preview.dataset.slug = hovering;
        preview.style.clipPath = "inset(28% 12% 28% 12%)";
        requestAnimationFrame(function () {
          preview.style.transition = "clip-path .45s cubic-bezier(.16,1,.3,1)";
          preview.style.clipPath = "inset(0% 0% 0% 0%)";
        });
      });
      row.addEventListener("mousemove", function (event) {
        hoverX = event.clientX + 24;
        hoverY = event.clientY - 40;
      });
    });
    var index = document.querySelector("[data-work-index]");
    if (index) {
      index.addEventListener("mouseleave", function () {
        hovering = null;
        if (preview) {
          preview.style.opacity = "0";
          preview.dataset.open = "false";
        }
      });
    }
  }

  function followPreview() {
    var preview = document.querySelector("[data-live-preview]");
    if (!preview || !hovering) return;
    previewX += (hoverX - previewX) * 0.16;
    previewY += (hoverY - previewY) * 0.16;
    var skew = Math.max(-7, Math.min(7, (hoverX - previewX) * 0.08));
    preview.style.right = "auto";
    preview.style.left = "0";
    preview.style.top = "0";
    preview.style.transform = "translate3d(" + previewX + "px," + previewY + "px,0) skewX(" + skew + "deg)";
  }

  function switchMode(mode) {
    var gallery = document.querySelector("[data-work-gallery]");
    var index = document.querySelector("[data-work-index]");
    var frame = document.querySelector("[data-work-frame]");
    var root = document.querySelector("[data-work-root]");
    if (!gallery || !index || !frame || !root) return;
    var showIndex = mode === "index";
    gallery.classList.toggle("hidden", showIndex);
    index.classList.toggle("hidden", !showIndex);
    if (showIndex) {
      frame.className = "pt-28";
      root.style.height = "auto";
    } else {
      frame.className = "sticky top-0 flex h-[100svh] flex-col overflow-hidden";
      root.style.height = "calc(100svh + " + (document.querySelectorAll(".gallery-card").length - 1) * 78 + "svh + 100vh)";
      placeGallery(0);
    }
    document.querySelectorAll('[role="tab"]').forEach(function (tab) {
      var on = tab.textContent.trim().toLowerCase() === mode;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.className = "rounded-full px-4 py-2 text-sm capitalize " + (on ? "bg-gold text-ink" : "text-ash");
    });
  }

  document.querySelectorAll('[role="tab"]').forEach(function (tab) {
    tab.addEventListener("click", function () {
      switchMode(tab.textContent.trim().toLowerCase());
    });
  });
  document.querySelectorAll("[data-jump]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var stage = document.querySelector("[data-work-root]");
      var n = document.querySelectorAll(".gallery-card").length;
      var i = Number(btn.getAttribute("data-jump"));
      if (!stage || n < 2) return;
      var distance = stage.offsetHeight - window.innerHeight;
      var y = stage.offsetTop + (i / (n - 1)) * distance;
      window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
    });
  });

  if (!reduce) armToggles();
  else document.querySelectorAll(".toggle").forEach(function (toggle) { toggle.classList.add("is-on"); });

  function dressLinks(root) {
    (root || document).querySelectorAll("a, button").forEach(function (el) {
      if (el.closest("[data-iz-view]")) return;
      if (el.classList.contains("iz-nav") || el.classList.contains("iz-btn") || el.classList.contains("iz-link")) return;
      if (el.classList.contains("logo-lockup") || el.classList.contains("gallery-card") || el.hasAttribute("data-hero-switch")) return;
      var cls = el.className || "";
      var isButton = el.tagName === "BUTTON" || cls.indexOf("rounded-full") !== -1;
      if (isButton) {
        el.classList.add("iz-btn");
        return;
      }
      var inNav = el.closest("header nav, #mobile-nav");
      if (inNav && !el.querySelector(".iz-roll")) {
        var label = el.textContent.trim();
        if (!label) return;
        el.textContent = "";
        var roll = document.createElement("span");
        roll.className = "iz-roll";
        var top = document.createElement("span");
        top.textContent = label;
        var bottom = document.createElement("span");
        bottom.textContent = label;
        bottom.setAttribute("aria-hidden", "true");
        roll.appendChild(top);
        roll.appendChild(bottom);
        el.appendChild(roll);
        el.classList.add("iz-nav");
        return;
      }
      el.classList.add("iz-link");
    });
  }

  function bindMagnet() {
    var current = null;
    document.addEventListener("mousemove", function (event) {
      var node = event.target && event.target.closest ? event.target.closest(".iz-btn") : null;
      if (current && current !== node) {
        current.style.translate = "";
        current = null;
      }
      if (!node) return;
      var rect = node.getBoundingClientRect();
      var dx = Math.max(-12, Math.min(12, (event.clientX - (rect.left + rect.width / 2)) * 0.28));
      var dy = Math.max(-8, Math.min(8, (event.clientY - (rect.top + rect.height / 2)) * 0.22));
      node.style.translate = dx + "px " + dy + "px";
      current = node;
    });
  }

  function startDress() {
    dressLinks();
    bindMagnet();
    if (window.MutationObserver && !window.__izDress) {
      window.__izDress = true;
      var dresser = new MutationObserver(function () { dressLinks(); });
      dresser.observe(document.body, { childList: true, subtree: true });
    }
  }
  if (location.protocol === "file:") startDress();
  else {
    var dressTries = 0;
    var dressTimer = setInterval(function () {
      dressTries += 1;
      if (window.__izikerHydrated || dressTries > 40) {
        clearInterval(dressTimer);
        startDress();
        if (!reduce) placeGallery(0);
        document.querySelectorAll("main h1, [data-project-hero] h1").forEach(function (el) {
          if (!el.dataset.split && !el.querySelector("a, button")) splitWords(el, el.textContent.trim());
        });
      }
    }, 50);
  }

  bindIndex();
  playEnter();
  if (!reduce) placeGallery(0);

  var panes = [];
  var spotX = 0;
  var spotY = 0;
  var haveSpot = false;

  function installSceneCss() {
    if (document.getElementById("iz-scene-css")) return;
    var style = document.createElement("style");
    style.id = "iz-scene-css";
    style.textContent = [
      ".iz-pin{position:sticky;top:0}",
      ".iz-rel{position:relative}",
      ".iz-stage{position:relative}",
      ".iz-stick-out{position:sticky;top:0;z-index:1}",
      ".iz-over{position:relative;z-index:4}",
      ".marquee.iz-over{background:#0B0B0B;border-top:2px solid #D4AF37;box-shadow:0 -28px 70px rgba(0,0,0,.55)}",
      ".iz-giant{position:absolute;left:2vw;right:2vw;top:8%;z-index:0;pointer-events:none;font-family:var(--font-syne),Syne,sans-serif;font-weight:800;letter-spacing:-.06em;line-height:.8;font-size:clamp(4.5rem,18vw,13rem);text-transform:lowercase;color:transparent;background-image:linear-gradient(#D4AF37,#D4AF37);background-repeat:no-repeat;background-position:left center;background-size:100% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;opacity:0}",
      ".iz-hair{position:absolute;left:0;right:0;top:0;height:2px;background:#D4AF37;transform:scaleX(0);transform-origin:left center;z-index:4;pointer-events:none}",
      "html,body{overflow-x:clip}",
      ".iz-wave{position:absolute;left:-1%;width:102%;top:-28vh;height:32vh;z-index:6;pointer-events:none;overflow:visible}",
      ".iz-slats{position:absolute;inset:-2px;z-index:6;display:flex;flex-direction:column;pointer-events:none;overflow:hidden}",
      ".iz-slats i{flex:1 1 0;background:#0B0B0B;margin-bottom:-6px;transform-origin:center center}",
      ".iz-veil{position:absolute;inset:0;background:#0B0B0B;opacity:0;pointer-events:none;z-index:3}",
      ".iz-sweep{position:absolute;top:-30%;left:0;width:11vw;min-width:72px;height:160%;z-index:6;pointer-events:none;background:linear-gradient(90deg,transparent,#D4AF37 20%,#F4E7B5 50%,#D4AF37 80%,transparent);opacity:0}",
      ".iz-line{display:block;overflow:hidden;padding-bottom:.06em}",
      ".iz-mask{display:inline-block;overflow:hidden;vertical-align:bottom;margin-right:.28em}",
      ".iz-rise{display:inline-block;will-change:transform}",
      ".iz-mini-toggle{position:relative;display:inline-block;width:1.28em;height:.7em;margin:0 .22em 0 .04em;border-radius:99px;background:#2A2A2E;vertical-align:-.04em}",
      ".iz-mini-toggle i{position:absolute;left:.08em;top:.08em;width:.54em;height:.54em;border-radius:99px;background:#F4F2EE}",
      ".gallery-card:not(.is-active) .concept-chip{visibility:hidden}",
      "header.iz-header-solid{background:rgba(11,11,11,.85)!important;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border-bottom:1px solid #2A2A2E}",
      "#home-02,#flow,#services,#selected-work,#home-07{background:#0B0B0B}",
      "#iz-spot{position:fixed;z-index:30;width:38vw;height:38vw;margin:0;border-radius:999px;pointer-events:none;background:radial-gradient(circle,rgba(212,175,55,.18),transparent 68%);transform:translate(-50%,-50%);opacity:0}",
      "html.iz-scroll .reveal{animation:none!important;opacity:1!important;transform:none!important}"
    ].join("");
    document.head.appendChild(style);
  }

  var panes = [];

  function clamp01(n) { return Math.max(0, Math.min(1, n)); }

  function approach(el) {
    if (!el) return -1;
    var top = el.getBoundingClientRect().top;
    var vh = window.innerHeight || 800;
    if (top >= vh - 8) return -1;
    if (top <= 12) return 1;
    return clamp01(1 - top / vh);
  }

  function release(el) {
    if (!el) return;
    el.classList.remove("iz-pin");
    if (!el.classList.contains("iz-stick-out")) {
      el.style.position = "";
      el.style.top = "";
    }
    el.style.transform = "";
    el.style.transformOrigin = "";
    el.style.willChange = "auto";
    el.style.opacity = "";
    var veil = el.querySelector(":scope > .iz-veil");
    if (veil) veil.style.opacity = "0";
  }

  function hold(el) {
    if (!el || el.hasAttribute("data-work-root")) return;
    el.classList.add("iz-pin");
    el.style.position = "sticky";
    el.style.top = "0px";
    el.style.willChange = "transform";
  }

  function runPx() { return Math.round(window.innerHeight || 800); }

  function armPair(outEl, inEl, z) {
    if (!outEl || !inEl || outEl._izPair) return;
    outEl._izPair = true;
    var stage = document.createElement("div");
    stage.className = "iz-stage";
    outEl.parentNode.insertBefore(stage, outEl);
    stage.appendChild(outEl);
    var runway = document.createElement("div");
    runway.className = "iz-runway";
    runway.setAttribute("aria-hidden", "true");
    stage.appendChild(runway);
    outEl.classList.add("iz-stick-out");
    inEl.classList.add("iz-over");
    function size() {
      var px = runPx();
      runway.style.height = px + "px";
      inEl.style.marginTop = "-" + px + "px";
      inEl.style.position = "relative";
      inEl.style.zIndex = String(z);
      inEl._runPx = px;
    }
    size();
    window.addEventListener("resize", size);
  }

  function armWork() {
    var work = document.getElementById("selected-work");
    var plans = document.getElementById("home-07");
    if (!work || !plans) return;
    var stage = plans.parentElement && plans.parentElement.classList.contains("iz-stage") ? plans.parentElement : plans;
    function size() {
      var px = runPx();
      var n = Math.max(2, document.querySelectorAll(".gallery-card").length);
      work.style.height = "calc(100svh + " + (n - 1) * 78 + "svh + " + px + "px)";
      work._runPx = px;
      stage.style.marginTop = "-" + px + "px";
      stage.style.position = "relative";
      stage.style.zIndex = "5";
    }
    size();
    window.addEventListener("resize", size);
  }

  function armScenes() {
    if (reduce || window.__izScenes) return;
    window.__izScenes = true;
    var hero = document.getElementById("home-01");
    var marquee = document.querySelector(".marquee");
    var point = document.getElementById("home-02");
    var services = document.getElementById("services");
    var who = document.getElementById("home-04");
    var plans = document.getElementById("home-07");
    var close = document.getElementById("home-08");
    armPair(hero, marquee, 4);
    if (point) point.style.zIndex = "4";
    var flow = document.getElementById("flow");
    if (flow) flow.style.zIndex = "5";
    armPair(point, services, 4);
    armPair(services, who, 4);
    armPair(plans, close, 6);
    armWork();
  }

  function pairProgress(el) {
    if (!el) return 0;
    var top = el.getBoundingClientRect().top;
    var vh = window.innerHeight || 800;
    var run = el._runPx || vh;
    if (top >= vh - 2) return 0;
    if (top <= vh - run) return 1;
    return (vh - top) / run;
  }

  function ensureFace(el) {
    if (!el) return null;
    var face = el.querySelector(":scope > .iz-face");
    if (face) return face;
    face = document.createElement("div");
    face.className = "iz-face guide";
    while (el.firstChild) face.appendChild(el.firstChild);
    el.appendChild(face);
    el.style.background = "transparent";
    el.style.overflow = "visible";
    face.style.backgroundColor = "#0B0B0B";
    face.style.minHeight = "100%";
    face.style.transformOrigin = "50% 40%";
    face.style.willChange = "transform";
    return face;
  }

  function scrubStack(p) {
    var hero = document.getElementById("home-01");
    var face = ensureFace(hero);
    if (!face) return;
    var t = Math.max(0, Math.min(1, p));
    var s = 1 - t * 0.42;
    face.style.transform = "scale(" + s.toFixed(3) + ") translateY(" + (-t * 5).toFixed(2) + "%)";
    face.style.borderRadius = (t * 40).toFixed(1) + "px";
    face.style.overflow = t > 0.04 ? "hidden" : "visible"; // the hero slingshot reaches past the margin
    face.style.backgroundColor = t > 0.04 ? "#141416" : "#0B0B0B";
    face.style.boxShadow = t > 0.04 ? "0 0 0 1px rgba(212,175,55," + (0.35 + t * 0.45).toFixed(2) + "), 0 36px 90px rgba(0,0,0," + (0.35 * t).toFixed(2) + ")" : "";
  }

  function ensureWave(el) {
    if (!el || el.querySelector(":scope > .iz-wave")) return;
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "iz-wave");
    svg.setAttribute("viewBox", "0 0 1440 320");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    var fill = document.createElementNS("http://www.w3.org/2000/svg", "path");
    fill.setAttribute("fill", "#0B0B0B");
    var line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.setAttribute("fill", "none");
    line.setAttribute("stroke", "#D4AF37");
    line.setAttribute("stroke-width", "16");
    svg.appendChild(fill);
    svg.appendChild(line);
    el.insertBefore(svg, el.firstChild);
    el._waveFill = fill;
    el._waveLine = line;
  }

  function scrubWave(el, p) {
    if (!el) return;
    ensureWave(el);
    var svg = el.querySelector(":scope > .iz-wave");
    if (p <= 0.01 || p >= 0.99) {
      svg.style.opacity = "0";
      return;
    }
    svg.style.opacity = "1";
    var t = Math.max(0, Math.min(1, p));
    var crest = 230 - Math.sin(t * Math.PI) * 180;
    var slide = t * 480;
    var edge = "M0," + crest.toFixed(0) + " C" + (240 + slide).toFixed(0) + "," + (crest - 70).toFixed(0) + " " + (1000 - slide * 0.4).toFixed(0) + "," + (crest + 110).toFixed(0) + " 1440," + (crest + 8).toFixed(0);
    el._waveFill.setAttribute("d", edge + " L1440,320 L0,320 Z");
    el._waveLine.setAttribute("d", edge);
  }

  function ensureSlats(el) {
    if (!el || el.querySelector(":scope > .iz-slats")) return;
    var box = document.createElement("div");
    box.className = "iz-slats";
    box.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 8; i++) box.appendChild(document.createElement("i"));
    el.appendChild(box);
  }

  function scrubSlats(el, p) {
    if (!el) return;
    ensureSlats(el);
    var box = el.querySelector(":scope > .iz-slats");
    if (p <= 0.01 || p >= 0.98) {
      box.style.opacity = "0";
      return;
    }
    box.style.opacity = "1";
    var bars = box.querySelectorAll("i");
    var n = bars.length || 1;
    bars.forEach(function (bar, i) {
      var local = clamp01((p - (i / n) * 0.38) / 0.5);
      bar.style.transform = "scaleY(" + (1 - local).toFixed(3) + ")";
    });
  }

  function ensureVeil(el) {
    if (!el || el.querySelector(":scope > .iz-veil")) return;
    var veil = document.createElement("div");
    veil.className = "iz-veil";
    veil.setAttribute("aria-hidden", "true");
    el.appendChild(veil);
  }

  function scrubFold(el, prev, p) {
    ensureVeil(prev);
    var veil = prev ? prev.querySelector(":scope > .iz-veil") : null;
    if (!prev || p < 0 || p >= 1) {
      release(prev);
      return;
    }
    hold(prev);
    prev.style.transformOrigin = "50% 100%";
    prev.style.transform = "rotateX(" + (p * 18).toFixed(2) + "deg) scale(" + (1 - p * 0.1).toFixed(3) + ")";
    if (veil) veil.style.opacity = (p * 0.7).toFixed(3);
    if (prev.parentElement) prev.parentElement.style.perspective = "1400px";
  }

  function scrubZoom(p) {
    var work = document.getElementById("selected-work");
    var plans = document.getElementById("home-07");
    var frame = work && work.querySelector("[data-work-frame]");
    var giant = plans && plans.querySelector(":scope > .iz-giant");
    var t = Math.max(0, Math.min(1, p));
    if (frame) {
      if (t <= 0) {
        frame.style.transform = "";
        frame.style.borderRadius = "";
        frame.style.zIndex = "";
      } else {
        frame.style.zIndex = "4";
        frame.style.transformOrigin = "50% 42%";
        frame.style.transform = "scale(" + (1 - t * 0.34).toFixed(3) + ")";
        frame.style.borderRadius = (t * 32).toFixed(1) + "px";
      }
    }
    if (giant) {
      giant.style.backgroundSize = "100% 100%";
      giant.style.opacity = (0.2 + t * 0.75).toFixed(3);
      giant.style.transform = "scale(" + (0.55 + t * 0.6).toFixed(3) + ")";
      if (t > 0.02 && t < 0.98) {
        giant.style.position = "fixed";
        giant.style.top = "12%";
        giant.style.left = "2vw";
        giant.style.right = "2vw";
        giant.style.zIndex = "2";
      } else {
        giant.style.position = "";
        giant.style.zIndex = "";
      }
    }
  }

  function ensureSweep(el) {
    if (!el || el.querySelector(":scope > .iz-sweep")) return;
    var band = document.createElement("div");
    band.className = "iz-sweep";
    band.setAttribute("aria-hidden", "true");
    el.appendChild(band);
  }

  function scrubSweep(el, p) {
    if (!el) return;
    ensureSweep(el);
    var band = el.querySelector(":scope > .iz-sweep");
    if (p <= 0.02 || p >= 0.96) {
      band.style.opacity = "0";
      return;
    }
    band.style.opacity = "1";
    band.style.transform = "translate3d(" + (-90 + p * 420).toFixed(1) + "%,0,0) rotate(-18deg)";
  }

  function mixHex(a, b, t) {
    function ch(h, i) { return parseInt(h.slice(i, i + 2), 16); }
    function hex(n) { var s = Math.round(n).toString(16); return s.length < 2 ? "0" + s : s; }
    return "#" + hex(ch(a, 1) + (ch(b, 1) - ch(a, 1)) * t) + hex(ch(a, 3) + (ch(b, 3) - ch(a, 3)) * t) + hex(ch(a, 5) + (ch(b, 5) - ch(a, 5)) * t);
  }

  function buildRise(el) {
    if (!el || el._riseReady) return;
    var h2 = el.querySelector("h2");
    if (!h2) return;
    el._riseReady = true;
    h2.textContent = "";
    [["Switch"], ["on", "your"], ["bookings."]].forEach(function (words) {
      var line = document.createElement("span");
      line.className = "iz-line";
      words.forEach(function (word) {
        var mask = document.createElement("span");
        mask.className = "iz-mask";
        var inner = document.createElement("span");
        inner.className = "iz-rise";
        inner.textContent = word;
        inner.style.transform = "translateY(110%)";
        mask.appendChild(inner);
        line.appendChild(mask);
        if (word === "on") {
          var tog = document.createElement("span");
          tog.className = "iz-mini-toggle";
          tog.innerHTML = "<i></i>";
          tog.style.opacity = "0";
          line.appendChild(tog);
          el._riseToggle = tog;
        }
      });
      h2.appendChild(line);
    });
  }

  function scrubRise(el, p) {
    if (!el || reduce) return;
    if (p < 0) return;
    buildRise(el);
    el.querySelectorAll(".iz-rise").forEach(function (word, i) {
      var local = clamp01((p - i * 0.12) / 0.4);
      word.style.transform = "translateY(" + ((1 - local) * 110).toFixed(1) + "%)";
    });
    var tog = el._riseToggle;
    if (tog) {
      var tp = clamp01((p - 0.58) / 0.34);
      tog.style.opacity = tp.toFixed(3);
      tog.style.background = tp > 0.82 ? "#D4AF37" : "#2A2A2E";
      var knob = tog.querySelector("i");
      if (knob) {
        knob.style.transform = "translateX(" + (tp * 0.66).toFixed(3) + "em)";
        knob.style.background = tp > 0.82 ? "#34C759" : "#F4F2EE";
      }
    }
    var h2 = el.querySelector("h2");
    if (h2) h2.style.color = mixHex("#0B0B0B", "#86691A", clamp01((p - 0.35) / 0.6));
  }

  function collectPanes() {
    installSceneCss();
    if (!reduce) document.documentElement.classList.add("iz-scroll");
    armScenes();
    panes = Array.prototype.slice.call(document.querySelectorAll("main section, main [data-iz-block]")).filter(function (el) {
      return el.offsetHeight > 24;
    });
    if (reduce) {
      var rio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          entry.target.style.transition = "opacity 200ms linear";
          entry.target.style.opacity = entry.isIntersecting ? "1" : "0.2";
        });
      }, { threshold: 0.15 });
      panes.forEach(function (el) { rio.observe(el); });
      return;
    }
    panes.forEach(function (el) {
      el.classList.add("iz-rel");
      if (el.getAttribute("data-iz-word") && !el.querySelector(":scope > .iz-giant")) {
        var giant = document.createElement("div");
        giant.className = "iz-giant";
        giant.setAttribute("aria-hidden", "true");
        giant.textContent = el.getAttribute("data-iz-word");
        el.appendChild(giant);
        if (el.firstElementChild) {
          el.firstElementChild.style.position = "relative";
          el.firstElementChild.style.zIndex = "1";
        }
      }
      if (el.dataset.izFx === "hairline" && !el.querySelector(":scope > .iz-hair")) {
        var hair = document.createElement("div");
        hair.className = "iz-hair";
        hair.setAttribute("aria-hidden", "true");
        el.appendChild(hair);
      }
      el._izKids = Array.prototype.slice.call(el.querySelectorAll("h2, h3, article")).filter(function (kid) {
        return !kid.closest(".gallery-card, [data-frame], .iz-giant, .iz-line");
      });
    });
    if (!document.getElementById("iz-spot")) {
      var spot = document.createElement("div");
      spot.id = "iz-spot";
      spot.setAttribute("aria-hidden", "true");
      document.body.appendChild(spot);
    }
  }

  function scrubLoose(el, vh) {
    if (reduce) return;
    var enter = 1 - clamp01(el.getBoundingClientRect().top / vh);
    var fx = el.dataset.izFx || "";
    if (fx === "hairline") {
      var hair = el.querySelector(":scope > .iz-hair");
      if (hair) hair.style.transform = "scaleX(" + clamp01(enter).toFixed(3) + ")";
    }
    (el._izKids || []).forEach(function (kid) {
      if (kid.closest("#home-08, #home-01")) return;
      var top = kid.getBoundingClientRect().top;
      if (top < vh * 0.82) {
        kid.style.translate = "0 0";
        kid.style.opacity = "1";
      }
    });
    if (enter > 0.45 && el.id !== "flow" && el.id !== "home-08") {
      el.querySelectorAll(".toggle").forEach(function (toggle) {
        if (toggle.closest("[data-hero-switch]")) return;
        toggle.classList.add("is-on");
      });
    }
  }

  function scrubPanes(velocity) {
    var vh = window.innerHeight || 800;
    var header = document.querySelector("header");
    var hero = document.getElementById("home-01");
    var past = !hero || hero.getBoundingClientRect().bottom <= 80;
    if (header) header.classList.toggle("iz-header-solid", past);
    if (!reduce) {
      var marquee = document.querySelector(".marquee");
      var services = document.getElementById("services");
      var who = document.getElementById("home-04");
      var flow = document.getElementById("flow");
      var plans = document.getElementById("home-07");
      var close = document.getElementById("home-08");
      scrubStack(pairProgress(marquee));
      scrubWave(services, pairProgress(services));
      scrubSlats(who, pairProgress(who));
      scrubFold(flow, who, approach(flow));
      scrubZoom(pairProgress(plans));
      var sweepP = pairProgress(close);
      scrubSweep(close, sweepP);
      scrubRise(close, sweepP);
      panes.forEach(function (el) { scrubLoose(el, vh); });
    }
    var counter = document.querySelector("[data-iz-count]");
    if (counter) {
      var host = counter.closest("section") || document.body;
      var hp = 1 - clamp01(host.getBoundingClientRect().top / vh);
      counter.textContent = String(Math.round((Number(counter.getAttribute("data-iz-count")) || 0) * clamp01((hp - 0.15) / 0.7)));
    }
    var ticker = document.querySelector(".marquee");
    if (ticker && !reduce && pairProgress(ticker) <= 0) ticker.style.transform = "skewX(" + Math.max(-6, Math.min(6, -velocity * 0.015)).toFixed(2) + "deg)";
    else if (ticker && pairProgress(ticker) > 0) ticker.style.transform = "";
    var spot = document.getElementById("iz-spot");
    if (spot) {
      spot.style.opacity = haveSpot && !reduce ? "1" : "0";
      spot.style.left = spotX + "px";
      spot.style.top = spotY + "px";
    }
  }

  document.addEventListener("pointermove", function (event) {
    if (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    haveSpot = true;
    spotX = event.clientX;
    spotY = event.clientY;
  });
  document.addEventListener("touchmove", function (event) {
    var touch = event.touches && event.touches[0];
    if (!touch) return;
    haveSpot = true;
    spotX = touch.clientX;
    spotY = touch.clientY;
  }, { passive: true });

  collectPanes();

  var targetY = window.scrollY;
  var currentY = window.scrollY;
  var ownScroll = false;
  var smoothing = !reduce && fine && location.protocol === "file:";

  window.addEventListener("scroll", function () {
    if (ownScroll) return;
    if (smoothing) {
      targetY = window.scrollY;
      currentY = window.scrollY;
    }
    galleryProgress();
    scrubPanes((window.scrollY - (window.__izLastY || window.scrollY)));
    window.__izLastY = window.scrollY;
  }, { passive: true });

  function frame() {
    if (smoothing) {
      currentY += (targetY - currentY) * 0.12;
      if (Math.abs(targetY - currentY) < 0.35) currentY = targetY;
      if (Math.abs(window.scrollY - currentY) > 0.6) {
        ownScroll = true;
        window.scrollTo(0, currentY);
        requestAnimationFrame(function () { ownScroll = false; });
      }
    }
    galleryProgress();
    var velocity = window.scrollY - (window.__izLastY || window.scrollY);
    scrubPanes(velocity);
    window.__izLastY = window.scrollY;
    flowProgress();
    followPreview();
    var hero = document.querySelector("[data-project-hero] svg");
    if (hero && !reduce) {
      var top = hero.closest("[data-project-hero]").getBoundingClientRect().top;
      hero.style.transform = "translateY(" + Math.max(-24, Math.min(24, -top * 0.06)) + "px)";
    }
    syncView();
    requestAnimationFrame(frame);
  }

  function mobileSrc() {
    var params;
    try { params = new URLSearchParams(location.search); } catch (e) { params = new URLSearchParams(); }
    params.set("preview", "mobile");
    return (location.protocol === "file:" ? "index.html" : location.pathname) + "?" + params.toString();
  }

  function syncView() {
    var on = document.documentElement.classList.contains("iz-mobile-view");
    document.querySelectorAll("[data-iz-view] .iz-view-switch").forEach(function (btn) {
      if (btn.getAttribute("aria-pressed") !== (on ? "true" : "false")) btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function fitFrame(frame) {
    if (!frame) return;
    var avail = Math.max(320, window.innerHeight - 96);
    var scale = Math.min(1, avail / 844, (window.innerWidth - 48) / 390);
    frame.style.transform = scale < 0.995 ? "scale(" + scale.toFixed(3) + ")" : "";
  }

  function ensureDevice() {
    var shell = document.querySelector(".iz-device");
    if (shell) return shell;
    shell = document.createElement("div");
    shell.className = "iz-device";
    shell.innerHTML = '<div class="iz-device-frame"><iframe title="Mobile preview"></iframe></div>';
    document.body.appendChild(shell);
    return shell;
  }

  function openMobile(immediate) {
    if (document.documentElement.classList.contains("iz-preview") || window.innerWidth < 768) return;
    var shell = ensureDevice();
    var frame = shell.querySelector(".iz-device-frame");
    var iframe = shell.querySelector("iframe");
    if (iframe && !iframe.getAttribute("src")) iframe.setAttribute("src", mobileSrc());
    document.documentElement.classList.add("iz-mobile-view");
    shell.classList.add("is-live");
    syncView();
    if (immediate || reduce) {
      shell.classList.add("is-on");
      fitFrame(frame);
      return;
    }
    shell.classList.remove("is-on");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        shell.classList.add("is-on");
        fitFrame(frame);
      });
    });
  }

  function closeMobile(immediate) {
    document.documentElement.classList.remove("iz-mobile-view");
    syncView();
    var shell = document.querySelector(".iz-device");
    if (!shell) return;
    var frame = shell.querySelector(".iz-device-frame");
    if (frame) frame.style.transform = "";
    if (immediate || reduce) {
      shell.classList.remove("is-live", "is-on");
      return;
    }
    shell.classList.remove("is-on");
    setTimeout(function () {
      if (!document.documentElement.classList.contains("iz-mobile-view")) shell.classList.remove("is-live");
    }, 640);
  }

  function setView(mode) {
    try { localStorage.setItem("iziker-view", mode === "mobile" ? "mobile" : "desktop"); } catch (e) {}
    if (mode === "mobile") openMobile(false);
    else closeMobile(false);
  }

  document.addEventListener("click", function (event) {
    var host = event.target && event.target.closest ? event.target.closest("[data-iz-view]") : null;
    if (!host || document.documentElement.classList.contains("iz-preview")) return;
    var side = event.target.closest ? event.target.closest("[data-side]") : null;
    var next = side ? side.getAttribute("data-side") : (document.documentElement.classList.contains("iz-mobile-view") ? "desktop" : "mobile");
    setView(next === "mobile" ? "mobile" : "desktop");
  });

  window.addEventListener("resize", function () {
    if (document.documentElement.classList.contains("iz-preview")) return;
    var saved = "desktop";
    try { saved = localStorage.getItem("iziker-view") || "desktop"; } catch (e) {}
    if (window.innerWidth < 768) closeMobile(true);
    else if (saved === "mobile") openMobile(true);
    var frame = document.querySelector(".iz-device.is-on .iz-device-frame");
    if (frame) fitFrame(frame);
  });

  function bootView() {
    if (document.documentElement.classList.contains("iz-preview")) return;
    var mode = "desktop";
    try { mode = localStorage.getItem("iziker-view") || "desktop"; } catch (e) {}
    if (mode === "mobile" && window.innerWidth >= 768) openMobile(true);
  }
  if (location.protocol === "file:") bootView();
  else {
    var viewTries = 0;
    var viewTimer = setInterval(function () {
      viewTries += 1;
      if (window.__izikerHydrated || viewTries > 60) {
        clearInterval(viewTimer);
        bootView();
      }
    }, 50);
  }

  if (smoothing) {
    window.addEventListener(
      "wheel",
      function (event) {
        if (event.ctrlKey) return;
        event.preventDefault();
        var max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        targetY = Math.max(0, Math.min(max, targetY + event.deltaY));
      },
      { passive: false }
    );
  }
  requestAnimationFrame(frame);
})();
