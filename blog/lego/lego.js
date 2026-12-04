(function () {
  "use strict";

  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SVGNS = "http://www.w3.org/2000/svg";
  var A = "assets/";
  var ORDER = ["healthy", "cycle", "stats"];
  var NAMES = { healthy: "healthy lifestyle", cycle: "cycle diagram", stats: "statistics sheet" };
  var HUE = { healthy: "#e76f51", cycle: "#2a9d8f", stats: "#3d5a80" };
  var D;

  /* ------------------------------ helpers ------------------------------ */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    setAttrs(el, attrs);
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function s(tag, attrs) {
    var el = document.createElementNS(SVGNS, tag);
    setAttrs(el, attrs);
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function setAttrs(el, attrs) {
    for (var k in attrs || {}) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") el.setAttribute("class", v);
      else if (k === "style" && typeof v === "object") {
        for (var p in v) { if (p.slice(0, 2) === "--") el.style.setProperty(p, v[p]); else el.style[p] = v[p]; }
      }
      else if (k === "text") el.textContent = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
  }
  function add(el, kid) {
    if (kid == null || kid === false) return;
    if (Array.isArray(kid)) kid.forEach(function (k) { add(el, k); });
    else el.appendChild(typeof kid === "string" ? document.createTextNode(kid) : kid);
  }
  function onVisible(el, fn, threshold) {
    if (!("IntersectionObserver" in window)) return fn();
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); fn(); }
    }, { threshold: threshold || 0.35 });
    io.observe(el);
  }
  function maskColor(i, a) { return "hsla(" + Math.round((i * 137.508 + 20) % 360) + ",72%,55%," + a + ")"; }
  function pct(v, of) { return (v / of * 100) + "%"; }
  function chips(items, active, onPick, cls) {
    var row = h("div", { class: "lg-chips " + (cls || "") });
    items.forEach(function (it) {
      var b = h("button", { type: "button", class: "lg-chip", "aria-pressed": String(it.key === active), text: it.label });
      if (it.color) b.style.setProperty("--chip", it.color);
      b.addEventListener("click", function () {
        row.querySelectorAll(".lg-chip").forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        onPick(it.key);
      });
      row.appendChild(b);
    });
    return row;
  }
  function imageChips(active, onPick) {
    return chips(ORDER.map(function (k) { return { key: k, label: NAMES[k], color: HUE[k] }; }), active, onPick);
  }
  function chosenByCount(cfgs, B) {
    var best = 0;
    cfgs.forEach(function (c, k) { if (Math.abs(c.n - B) < Math.abs(cfgs[best].n - B)) best = k; });
    return best;
  }
  function chosenByBudget(cfgs, T) {
    var best = -1;
    cfgs.forEach(function (c, k) { if (c.t <= T && (best < 0 || c.n > cfgs[best].n)) best = k; });
    if (best < 0) {
      best = 0;
      cfgs.forEach(function (c, k) { if (c.t < cfgs[best].t) best = k; });
      return { k: best, fallback: true };
    }
    return { k: best, fallback: false };
  }
  function fitText(span, boxW) {
    span.style.transform = "none";
    var w = span.getBoundingClientRect().width;
    var box = boxW();
    if (w > 0 && box > 0) span.style.transform = "scaleX(" + (box / w) + ")";
  }

  /* --------------------- masks drawn over an image --------------------- */
  function maskFrame(name, opts) {
    opts = opts || {};
    var d = D[name];
    var frame = h("div", { class: "lg-frame", style: { aspectRatio: d.w + " / " + d.h } });
    if (opts.maxH) frame.style.maxWidth = Math.round(opts.maxH * d.w / d.h) + "px";
    var img = h("img", { src: A + name + ".jpg", alt: NAMES[name] + " infographic", loading: "lazy" });
    var svg = s("svg", { viewBox: "0 0 " + d.w + " " + d.h, class: "lg-overlay" });
    var gMasks = s("g", { class: "lg-masks" });
    var gPins = s("g", { class: "lg-pins" });
    svg.append(gMasks, gPins);
    frame.append(img, svg);

    function draw(k, animate) {
      var cfg = d.configs[k];
      var n = cfg.pps;
      gMasks.replaceChildren();
      gPins.replaceChildren();
      animate = animate && !REDUCED;

      var kept = {};
      cfg.masks.forEach(function (m) { kept[m.p[0] + "," + m.p[1]] = true; });
      var isKept = function (x, y) {
        for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) if (kept[(x + dx) + "," + (y + dy)]) return true;
        return false;
      };

      if (opts.pins !== false) {
        var r = Math.max(2.5, Math.min(7, d.w / (n * 7)));
        for (var i = 0; i < n; i++) {
          for (var j = 0; j < n; j++) {
            var cx = (0.5 / n + j / n) * d.w, cy = (0.5 / n + i / n) * d.h;
            var on = isKept(Math.round(cx), Math.round(cy));
            var c = s("circle", { cx: cx.toFixed(1), cy: cy.toFixed(1), r: r.toFixed(1), class: "lg-pin" + (on ? " on" : "") });
            if (animate) {
              c.classList.add("drop");
              c.style.animationDelay = Math.round((i * n + j) / (n * n) * 450) + "ms";
            }
            gPins.appendChild(c);
          }
        }
      }

      var order = cfg.masks.map(function (m, i) { return i; })
        .sort(function (a, b) { var p = cfg.masks[a].p, q = cfg.masks[b].p; return (p[1] - q[1]) || (p[0] - q[0]); });
      var rank = {};
      order.forEach(function (idx, r) { rank[idx] = r; });

      var canvas = d.w * d.h;
      cfg.masks.forEach(function (m, i) {
        var p = s("path", {
          d: m.d, "fill-rule": "evenodd", class: "lg-mask",
          style: "fill:" + maskColor(i, m.a > 0.4 * canvas ? 0.12 : 0.5) + ";transform-origin:" + m.p[0] + "px " + m.p[1] + "px"
        });
        if (animate) {
          p.classList.add("bloom");
          p.style.animationDelay = (420 + Math.round(rank[i] / Math.max(1, cfg.masks.length - 1) * 950)) + "ms";
        }
        if (opts.hover !== false) {
          p.addEventListener("mouseenter", function () { gMasks.classList.add("dim"); p.classList.add("hot"); });
          p.addEventListener("mouseleave", function () { gMasks.classList.remove("dim"); p.classList.remove("hot"); });
        }
        gMasks.appendChild(p);
      });
    }
    return { el: frame, draw: draw, svg: svg };
  }

  /* -------------------------- layered stage --------------------------- */
  function buildStage(name) {
    var d = D[name], e = d.edit, W = d.w, H = d.h;
    var stage = h("div", { class: "lg-stage", style: { aspectRatio: W + " / " + H } });
    var stack = h("div", { class: "lg-stack" });
    stage.appendChild(stack);
    var items = [];
    var bg = h("img", { class: "lg-layer lg-bgimg", src: A + name + "_bg.jpg", alt: "cleaned background", draggable: "false" });
    bg.style.setProperty("--z", 0);
    bg.style.setProperty("--i", 0);
    stack.appendChild(bg);
    [["background", 0.05], ["picture pieces", 11], ["text", 23]].forEach(function (sh, i) {
      var el = h("div", { class: "lg-layer lg-sheet" + (i ? " glass" : ""), "aria-hidden": "true" }, h("span", { text: sh[0] }));
      el.style.setProperty("--z", sh[1]);
      el.style.setProperty("--i", 0);
      stack.appendChild(el);
    });

    var counts = {};
    e.layers.forEach(function (l, i) {
      counts[l.label] = (counts[l.label] || 0) + 1;
      var el = h("img", {
        class: "lg-layer lg-piece", src: A + name + "_layers/" + String(l.id).padStart(2, "0") + ".png",
        alt: l.label, draggable: "false", title: l.label + " " + counts[l.label]
      });
      var it = { kind: "img", el: el, data: l, name: l.label + " " + counts[l.label], x: l.x, y: l.y, w: l.w, h: l.h, scale: 1, hue: 0, hidden: false };
      el.style.setProperty("--z", 11.3 + i * 0.15);
      el.style.setProperty("--i", i + 1);
      items.push(it);
      stack.appendChild(el);
    });
    e.texts.forEach(function (t, j) {
      var span = h("span", { class: "lg-txt-inner", text: t.text, spellcheck: "false" });
      var el = h("div", { class: "lg-layer lg-txt", title: "text" }, span);
      el.style.color = t.color;
      el.style.fontSize = (t.h / W * 100 * 1.02) + "cqw";
      var it = { kind: "text", el: el, span: span, data: t, name: "text \u201c" + t.text.toLowerCase() + "\u201d", x: t.x, y: t.y, w: t.w, h: t.h, scale: 1, color: t.color, hidden: false };
      el.style.setProperty("--z", 23.3);
      el.style.setProperty("--i", e.layers.length + 1 + j);
      items.push(it);
      stack.appendChild(el);
    });

    function place(it) {
      var st = it.el.style;
      st.left = pct(it.x, W); st.top = pct(it.y, H);
      st.width = pct(it.w, W); st.height = pct(it.h, H);
      st.setProperty("--s", it.scale);
      st.display = it.hidden ? "none" : "";
      if (it.kind === "img") st.filter = it.hue ? "hue-rotate(" + it.hue + "deg) saturate(1.15)" : "";
      else st.color = it.color;
    }
    items.forEach(place);

    function fitAll() {
      items.forEach(function (it) {
        if (it.kind === "text") fitText(it.span, function () { return it.el.getBoundingClientRect().width / (it.scale || 1); });
      });
    }
    var fitted = false;
    function refit() { if (!fitted && stage.getBoundingClientRect().width > 0) { fitted = true; fitAll(); } }
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { requestAnimationFrame(refit); });
    if ("ResizeObserver" in window) new ResizeObserver(refit).observe(stage);

    return { stage: stage, stack: stack, items: items, place: place, W: W, H: H, fitAll: fitAll };
  }

  /* ------------------------------- hero ------------------------------- */
  function hero(root) {
    var st = buildStage("healthy");
    var nImg = D.healthy.edit.layers.length, nTxt = D.healthy.edit.texts.length;
    var btn = h("button", { type: "button", class: "lg-btn lg-btn-primary", text: "Pull it apart" });
    var legend = h("div", { class: "lg-legend" },
      h("span", { class: "lg-key k-bg" }, "1 background"),
      h("span", { class: "lg-key k-img" }, nImg + " picture pieces"),
      h("span", { class: "lg-key k-txt" }, nTxt + " text boxes"));
    var wrap = h("div", { class: "lg-hero-wrap" }, st.stage);
    root.append(wrap, h("div", { class: "lg-controls" }, btn, legend));

    var open = false;
    function set(v) {
      open = v;
      st.stage.classList.toggle("exploded", v);
      wrap.classList.toggle("exploded", v);
      btn.textContent = v ? "Put it back" : "Pull it apart";
    }
    btn.addEventListener("click", function () { userTouched = true; set(!open); });
    var userTouched = false;
    if (!REDUCED) onVisible(root, function () {
      setTimeout(function () { if (!userTouched) set(true); }, 700);
      setTimeout(function () { if (!userTouched) set(false); }, 4600);
    }, 0.5);
  }

  /* ------------------------- granularity explorer ------------------------- */
  function granularity(root) {
    var name = "healthy", k = 1;
    var frames = {};
    var holder = h("div", { class: "lg-frame-holder" });
    var slider = h("input", { type: "range", min: 0, max: 4, step: 1, value: k, class: "lg-range", "aria-label": "preset" });
    var ticks = h("div", { class: "lg-ticks" }, [0, 1, 2, 3, 4].map(function (i) { return h("span", { text: "C" + i }); }));
    var readout = h("div", { class: "lg-readout" });
    var pinsToggle = h("input", { type: "checkbox", checked: "checked", id: "lg-pins-toggle" });
    var replay = h("button", { type: "button", class: "lg-btn", text: "Replay" });

    function frame() {
      if (!frames[name]) frames[name] = maskFrame(name, { maxH: 560 });
      return frames[name];
    }
    function render(animate) {
      var f = frame();
      holder.replaceChildren(f.el);
      f.el.classList.toggle("no-pins", !pinsToggle.checked);
      f.draw(k, animate);
      var c = D[name].configs[k];
      readout.replaceChildren(
        h("strong", { text: "C" + k }), " \u00b7 " + c.pps + " \u00d7 " + c.pps + " pins \u00b7 ",
        h("strong", { text: String(c.n) }), " pieces \u00b7 " + c.t.toFixed(2) + " s");
    }
    slider.addEventListener("input", function () { k = +slider.value; render(true); });
    pinsToggle.addEventListener("change", function () { frame().el.classList.toggle("no-pins", !pinsToggle.checked); });
    replay.addEventListener("click", function () { render(true); });

    root.append(
      imageChips(name, function (n) { name = n; render(true); }),
      holder,
      h("div", { class: "lg-slider-row" },
        h("span", { class: "lg-end", text: "coarse" }),
        h("div", { class: "lg-slider" }, slider, ticks),
        h("span", { class: "lg-end", text: "fine" })),
      h("div", { class: "lg-controls" }, readout,
        h("label", { class: "lg-check", for: "lg-pins-toggle" }, pinsToggle, " show pins"), replay));
    render(false);
    onVisible(root, function () { render(true); }, 0.4);
  }

  /* --------------------------- line-chart bits --------------------------- */
  function axisX(g, xs, y, labels) {
    labels.forEach(function (lab, i) {
      g.appendChild(s("text", { x: xs(i), y: y, class: "lg-ax", "text-anchor": "middle" }, lab));
    });
  }

  /* ------------------------------ trade-off ------------------------------ */
  function tradeoff(root) {
    var series = [
      { label: "covers designer objects (achievable IoU)", v: [0.232, 0.279, 0.301, 0.308, 0.310], c: "#2a9d8f" },
      { label: "finds designer edges (boundary recall)", v: [0.358, 0.404, 0.428, 0.434, 0.440], c: "#3d5a80" },
      { label: "one piece = one layer (Hungarian F1)", v: [0.145, 0.129, 0.123, 0.118, 0.115], c: "#e76f51" }
    ];
    var Wd = 640, Hd = 270, L = 48, R = 20, T = 18, Bm = 34;
    var xs = function (i) { return L + i * (Wd - L - R) / 4; };
    var ys = function (v) { return T + (40 - v) / 65 * (Hd - T - Bm); };
    var svg = s("svg", { viewBox: "0 0 " + Wd + " " + Hd, class: "lg-chart" });
    [-20, 0, 20, 40].forEach(function (v) {
      svg.appendChild(s("line", { x1: L, x2: Wd - R, y1: ys(v), y2: ys(v), class: v === 0 ? "lg-zero" : "lg-grid" }));
      svg.appendChild(s("text", { x: L - 8, y: ys(v) + 4, class: "lg-ax", "text-anchor": "end" }, (v > 0 ? "+" : "") + v + "%"));
    });
    axisX(svg, xs, Hd - 10, ["C0", "C1", "C2", "C3", "C4"]);
    var paths = [];
    series.forEach(function (se) {
      var pts = se.v.map(function (v, i) { return [xs(i), ys((v / se.v[0] - 1) * 100)]; });
      var p = s("path", { d: "M" + pts.map(function (q) { return q.join(" "); }).join("L"), class: "lg-line", stroke: se.c });
      svg.appendChild(p);
      paths.push(p);
      pts.forEach(function (q) { svg.appendChild(s("circle", { cx: q[0], cy: q[1], r: 3.5, fill: se.c, class: "lg-dot" })); });
    });
    var legend = h("div", { class: "lg-legend lg-legend-col" }, series.map(function (se) {
      var d = (se.v[4] / se.v[0] - 1) * 100;
      return h("span", { class: "lg-key", style: { "--k": se.c } },
        se.label + " ", h("strong", { text: (d > 0 ? "+" : "\u2212") + Math.abs(d).toFixed(0) + "%" }));
    }));
    root.append(svg, legend);
    paths.forEach(function (p) {
      var len = p.getTotalLength ? p.getTotalLength() : 600;
      p.style.strokeDasharray = len; p.style.strokeDashoffset = REDUCED ? 0 : len;
    });
    onVisible(root, function () { paths.forEach(function (p) { p.style.strokeDashoffset = 0; }); });
  }

  /* ---------------------------- predict anim ---------------------------- */
  function predict(root) {
    var name = "healthy", step = 0, timer = null;
    var STEPS = [
      ["Encode once", "SAM's encoder reads the image. LEGO needs this step anyway, because it's how SAM cuts the image later."],
      ["SAM's view", "The result is a 64 \u00d7 64 grid with 256 numbers per cell. Here it's squeezed to three colors, so similar colors mean SAM sees similar stuff."],
      ["Average it", "Every cell is averaged into a single fingerprint \u03c6(I): 256 numbers, drawn here as a barcode."],
      ["Read off the table", "One linear layer turns the fingerprint into 30 numbers: six for each preset. 7,710 weights, 0.025 ms. (Shown: the real values for this image, which LEGO predicts instead of measuring.)"]
    ];
    var view = h("div", { class: "lg-pv" });
    var photo = h("img", { class: "lg-pv-photo", alt: "" });
    var embed = h("img", { class: "lg-pv-embed", alt: "SAM embedding, PCA view" });
    var bar = h("div", { class: "lg-pv-bar" });
    var table = h("table", { class: "lg-pv-table" });
    var glyph = h("div", { class: "lg-pv-phi", html: "\u03c6(I) \u2208 \u211d<sup>256</sup>" });
    view.append(photo, embed, bar, glyph, table);

    var list = h("ol", { class: "lg-steps" });
    var items = STEPS.map(function (st, i) {
      var li = h("li", { tabindex: 0 }, h("strong", { text: st[0] }), h("span", { text: st[1] }));
      li.addEventListener("click", function () { stop(); go(i); });
      li.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { stop(); go(i); } });
      list.appendChild(li);
      return li;
    });
    var play = h("button", { type: "button", class: "lg-btn lg-btn-primary", text: "Play" });
    play.addEventListener("click", function () { run(); });

    function load() {
      var d = D[name];
      photo.src = A + name + ".jpg";
      embed.src = A + name + "_embed.png";
      var mx = Math.max.apply(null, d.pooled.map(Math.abs)) || 1;
      bar.replaceChildren.apply(bar, d.pooled.map(function (v) {
        var t = v / mx;
        var c = t >= 0 ? "rgba(231,111,81," + (0.15 + 0.85 * t) + ")" : "rgba(61,90,128," + (0.15 + 0.85 * -t) + ")";
        return h("i", { style: { background: c } });
      }));
      var head = h("tr", null, h("th", { text: "" }), ["pieces", "time", "cover", "edges", "no overlap", "stable"].map(function (x) { return h("th", { text: x }); }));
      table.replaceChildren(h("thead", null, head), h("tbody", null, d.configs.map(function (c, i) {
        return h("tr", { style: { "--r": i } }, h("th", { text: "C" + i }),
          h("td", { text: String(c.n) }), h("td", { text: c.t.toFixed(1) + "s" }),
          [c.c, c.b, c.r, c.s].map(function (v) { return h("td", { text: v.toFixed(2) }); }));
      })));
    }
    function go(i) {
      step = i;
      view.setAttribute("data-step", i);
      items.forEach(function (li, j) { li.classList.toggle("on", j === i); li.classList.toggle("done", j < i); });
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function run() {
      stop(); go(0);
      if (REDUCED) { go(3); return; }
      timer = setInterval(function () { if (step >= 3) stop(); else go(step + 1); }, 2600);
    }
    root.append(
      h("div", { class: "lg-pv-top" }, imageChips(name, function (n) { name = n; load(); run(); }), play),
      h("div", { class: "lg-pv-grid" }, view, list));
    load(); go(0);
    onVisible(root, run, 0.45);
  }

  /* ------------------------------ skill ------------------------------ */
  function skill(root) {
    var rows = [
      ["SAM (what LEGO uses)", 0.898, 0.581, true],
      ["CLIP", 0.462, 0.280],
      ["DINOv2", 0.435, 0.167],
      ["simple color/edge stats", 0.391, 0.415]
    ];
    var box = h("div", { class: "lg-bars" });
    rows.forEach(function (r) {
      box.appendChild(h("div", { class: "lg-bar-row" + (r[3] ? " hi" : "") },
        h("div", { class: "lg-bar-label", text: r[0] }),
        h("div", { class: "lg-bar-pair" },
          h("div", { class: "lg-bar a", style: { "--w": r[1] } }, h("span", { text: r[1].toFixed(2) })),
          h("div", { class: "lg-bar b", style: { "--w": r[2] } }, h("span", { text: r[2].toFixed(2) })))));
    });
    root.append(h("div", { class: "lg-legend" },
      h("span", { class: "lg-key", style: { "--k": "#2563eb" } }, "predicting piece count"),
      h("span", { class: "lg-key", style: { "--k": "#93b4f5" } }, "predicting runtime")), box);
    onVisible(root, function () { box.classList.add("go"); });
  }

  /* ----------------------------- controller ----------------------------- */
  function control(root) {
    var mode = "count", B = 40, T = 2.0, focus = "healthy";
    var body = h("div", { class: "lg-ctl-body" });
    root.append(chips([{ key: "count", label: "ask for a count" }, { key: "budget", label: "set a time budget" }], mode,
      function (m) { mode = m; render(); }, "lg-tabs"), body);

    var thumbs = {};
    function thumb(name, k) {
      if (!thumbs[name]) thumbs[name] = maskFrame(name, { pins: false, hover: false });
      thumbs[name].draw(k, false);
      return thumbs[name].el;
    }

    function render() { body.replaceChildren(mode === "count" ? countView() : budgetView()); }

    function countView() {
      var Wd = 640, Hd = 250, L = 44, R = 70, Tm = 14, Bm = 30, MAX = 100;
      var xs = function (i) { return L + i * (Wd - L - R) / 4; };
      var ys = function (v) { return Tm + (1 - v / MAX) * (Hd - Tm - Bm); };
      var slider = h("input", { type: "range", min: 10, max: 100, step: 1, value: B, class: "lg-range", "aria-label": "target count" });
      var label = h("span", { class: "lg-val" });
      var svg = s("svg", { viewBox: "0 0 " + Wd + " " + Hd, class: "lg-chart" });
      var dyn = s("g");
      var thumbsRow = h("div", { class: "lg-thumbs" });
      var math = h("div", { class: "lg-math" });

      [0, 25, 50, 75, 100].forEach(function (v) {
        svg.appendChild(s("line", { x1: L, x2: Wd - R, y1: ys(v), y2: ys(v), class: "lg-grid" }));
        svg.appendChild(s("text", { x: L - 8, y: ys(v) + 4, class: "lg-ax", "text-anchor": "end" }, String(v)));
      });
      axisX(svg, xs, Hd - 8, ["C0", "C1", "C2", "C3", "C4"]);
      ORDER.forEach(function (n) {
        var c = D[n].configs;
        svg.appendChild(s("path", { d: "M" + c.map(function (q, i) { return xs(i) + " " + ys(q.n); }).join("L"), class: "lg-line thin", stroke: HUE[n] }));
        c.forEach(function (q, i) { svg.appendChild(s("circle", { cx: xs(i), cy: ys(q.n), r: 3.2, fill: HUE[n] })); });
        svg.appendChild(s("text", { x: xs(4) + 8, y: ys(c[4].n) + 4, class: "lg-ax lg-ax-name", fill: HUE[n] }, { healthy: "healthy", cycle: "cycle", stats: "stats" }[n]));
      });
      svg.appendChild(dyn);

      function update() {
        label.textContent = B;
        dyn.replaceChildren(
          s("line", { x1: L, x2: Wd - R, y1: ys(B), y2: ys(B), class: "lg-target" }),
          s("text", { x: L + 4, y: ys(B) - 6, class: "lg-ax lg-target-lab" }, "B = " + B));
        thumbsRow.replaceChildren();
        ORDER.forEach(function (n) {
          var c = D[n].configs, k = chosenByCount(c, B);
          dyn.appendChild(s("circle", { cx: xs(k), cy: ys(c[k].n), r: 9, class: "lg-pick", stroke: HUE[n] }));
          var card = h("button", { type: "button", class: "lg-thumb" + (n === focus ? " on" : ""), style: { "--k": HUE[n] } },
            thumb(n, k),
            h("span", { class: "lg-thumb-cap" }, NAMES[n] + " \u2192 ", h("strong", { text: "C" + k }), " (" + c[k].n + " pieces)"));
          card.addEventListener("click", function () { focus = n; update(); });
          thumbsRow.appendChild(card);
        });
        var c = D[focus].configs, kb = chosenByCount(c, B);
        math.replaceChildren(
          h("div", { class: "lg-math-head" }, "k", h("sub", { text: "B" }), " = argmin |n", h("sub", { text: "k" }), " \u2212 " + B + "|  for the " + NAMES[focus]),
          h("div", { class: "lg-math-row" }, c.map(function (q, i) {
            return h("span", { class: "lg-math-cell" + (i === kb ? " win" : "") },
              h("b", { text: "C" + i }), "|" + q.n + " \u2212 " + B + "| = " + Math.abs(q.n - B));
          })));
      }
      slider.addEventListener("input", function () { B = +slider.value; update(); });
      update();
      return h("div", null,
        h("div", { class: "lg-slider-row" }, h("span", { class: "lg-end", text: "I want about" }),
          h("div", { class: "lg-slider" }, slider), h("span", { class: "lg-end" }, label, " pieces")),
        svg, math, thumbsRow);
    }

    function budgetView() {
      var Wd = 640, Hd = 250, L = 44, R = 20, Tm = 24, Bm = 30, MAX = 8;
      var bw = 70;
      var xs = function (i) { return L + 40 + i * (Wd - L - R - 80) / 4; };
      var ys = function (v) { return Tm + (1 - v / MAX) * (Hd - Tm - Bm); };
      var slider = h("input", { type: "range", min: 0.5, max: 8, step: 0.05, value: T, class: "lg-range", "aria-label": "time budget" });
      var label = h("span", { class: "lg-val" });
      var svg = s("svg", { viewBox: "0 0 " + Wd + " " + Hd, class: "lg-chart" });
      var dyn = s("g");
      var note = h("p", { class: "lg-note" });
      var side = h("div", { class: "lg-budget-thumb" });
      [0, 2, 4, 6, 8].forEach(function (v) {
        svg.appendChild(s("line", { x1: L, x2: Wd - R, y1: ys(v), y2: ys(v), class: "lg-grid" }));
        svg.appendChild(s("text", { x: L - 8, y: ys(v) + 4, class: "lg-ax", "text-anchor": "end" }, v + "s"));
      });
      axisX(svg, xs, Hd - 8, ["C0", "C1", "C2", "C3", "C4"]);
      svg.appendChild(dyn);

      function update() {
        label.textContent = T.toFixed(2);
        var c = D[focus].configs, pick = chosenByBudget(c, T);
        dyn.replaceChildren();
        c.forEach(function (q, i) {
          var ok = q.t <= T;
          var cls = "lg-tbar" + (ok ? " ok" : " no") + (i === pick.k ? " win" : "");
          dyn.appendChild(s("rect", { x: xs(i) - bw / 2, y: ys(q.t), width: bw, height: ys(0) - ys(q.t), rx: 3, class: cls, style: "--k:" + HUE[focus] }));
          dyn.appendChild(s("text", { x: xs(i), y: ys(q.t) - 6, class: "lg-ax lg-bar-n", "text-anchor": "middle" }, q.n + " pcs"));
        });
        dyn.appendChild(s("line", { x1: L, x2: Wd - R, y1: ys(T), y2: ys(T), class: "lg-target" }));
        dyn.appendChild(s("text", { x: Wd - R - 4, y: ys(T) - 6, class: "lg-ax lg-target-lab", "text-anchor": "end" }, "T = " + T.toFixed(2) + "s"));
        var fits = c.map(function (q, i) { return q.t <= T ? "C" + i : null; }).filter(Boolean);
        note.replaceChildren(pick.fallback
          ? h("span", null, "Nothing fits in " + T.toFixed(2) + " s, so LEGO falls back to the fastest preset, ", h("strong", { text: "C" + pick.k }), ".")
          : h("span", null, "Within " + T.toFixed(2) + " s: " + fits.join(", ") + ". The most pieces among those comes from ",
            h("strong", { text: "C" + pick.k }), " (" + c[pick.k].n + " pieces)."));
        side.replaceChildren(thumb(focus, pick.k));
      }
      slider.addEventListener("input", function () { T = +slider.value; update(); });
      update();
      return h("div", null,
        imageChips(focus, function (n) { focus = n; update(); }),
        h("div", { class: "lg-slider-row" }, h("span", { class: "lg-end", text: "I'll wait" }),
          h("div", { class: "lg-slider" }, slider), h("span", { class: "lg-end" }, label, " s")),
        h("div", { class: "lg-budget" }, svg, side), note);
    }
    render();
  }

  /* --------------------------- text promotion --------------------------- */
  function textSteps(root) {
    var d = D.healthy, e = d.edit, tc = e.text_crop;
    var STEPS = [
      ["OCR looks for text", "EasyOCR finds five things it believes are text. You tick the ones to make editable. Note the ring icon, read as the digit \u201c0\u201d: you'd leave that one unticked."],
      ["Take one box", "Let's follow the title. So far nothing has been touched."],
      ["Find just the ink", "Inside the box, a simple threshold (Otsu's method) separates letter pixels from background. Only the red pixels will be erased, not the whole rectangle."],
      ["Paint over the ink", "The ink is filled in from the surrounding pixels (Navier-Stokes inpainting), so the background continues smoothly underneath."],
      ["Now it's real text", "A native text box goes back on top, in a matching color. Click it and type something."]
    ];
    var view = h("div", { class: "lg-tv", style: { aspectRatio: d.w + " / " + d.h } });
    var full = h("img", { src: A + "healthy.jpg", class: "lg-tv-full", alt: "" });
    var boxes = s("svg", { viewBox: "0 0 " + d.w + " " + d.h, class: "lg-tv-boxes" });
    e.ocr.forEach(function (o, i) {
      var b = o.box, bad = !/[a-z]/i.test(o.text);
      var g = s("g", { class: "lg-ocr" + (bad ? " bad" : ""), style: "animation-delay:" + (i * 160) + "ms" });
      g.appendChild(s("rect", { x: b[0] - 4, y: b[1] - 4, width: b[2] - b[0] + 8, height: b[3] - b[1] + 8, rx: 4 }));
      var lab = (bad ? "\u2717 \u201c" + o.text + "\u201d? it's a ring" : "\u2713 \u201c" + o.text + "\u201d");
      var ty = bad ? b[3] + 34 : (b[1] - 12 < 20 ? b[3] + 30 : b[1] - 12);
      g.appendChild(s("text", { x: b[0], y: ty }, lab));
      boxes.appendChild(g);
    });
    var panel = h("div", { class: "lg-tv-panel", style: { aspectRatio: tc.w + " / " + tc.h } });
    var crops = [0, 1, 2].map(function (i) { return h("img", { src: A + "healthy_text_" + i + ".png", class: "lg-tv-crop c" + i, alt: "" }); });
    var bx = tc.box;
    var frameBox = h("div", { class: "lg-tv-box", style: {
      left: pct(bx[0] - tc.x, tc.w), top: pct(bx[1] - tc.y, tc.h), width: pct(bx[2] - bx[0], tc.w), height: pct(bx[3] - bx[1], tc.h) } });
    var txt = e.texts.filter(function (t) { return t.text === tc.text; })[0] || e.texts[0];
    var span = h("span", { class: "lg-txt-inner", contenteditable: "true", spellcheck: "false", text: txt.text });
    var live = h("div", { class: "lg-tv-live", style: {
      left: pct(bx[0] - tc.x, tc.w), top: pct(bx[1] - tc.y, tc.h), width: pct(bx[2] - bx[0], tc.w), height: pct(bx[3] - bx[1], tc.h),
      color: txt.color, fontSize: ((bx[3] - bx[1]) / tc.w * 100 * 1.02) + "cqw" } }, span);
    panel.append(crops[0], crops[1], crops[2], frameBox, live);
    view.append(full, boxes, panel);

    var step = 0, timer = null, fitted = false;
    var pills = h("div", { class: "lg-pills" });
    var cap = h("p", { class: "lg-tv-cap" });
    var prev = h("button", { type: "button", class: "lg-btn", text: "\u2190 back" });
    var next = h("button", { type: "button", class: "lg-btn lg-btn-primary", text: "next \u2192" });
    var pillEls = STEPS.map(function (st, i) {
      var p = h("button", { type: "button", class: "lg-pill", text: (i + 1) + ". " + st[0] });
      p.addEventListener("click", function () { stop(); go(i); });
      pills.appendChild(p);
      return p;
    });
    function go(i) {
      step = Math.max(0, Math.min(STEPS.length - 1, i));
      view.setAttribute("data-step", step);
      pillEls.forEach(function (p, j) { p.classList.toggle("on", j === step); });
      cap.replaceChildren(h("strong", { text: STEPS[step][0] + ". " }), STEPS[step][1]);
      prev.disabled = step === 0;
      next.disabled = step === STEPS.length - 1;
      if (step === 4 && !fitted) {
        fitted = true;
        requestAnimationFrame(function () { fitText(span, function () { return live.getBoundingClientRect().width; }); });
      }
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    prev.addEventListener("click", function () { stop(); go(step - 1); });
    next.addEventListener("click", function () { stop(); go(step + 1); });
    span.addEventListener("focus", stop);
    root.append(pills, view, cap, h("div", { class: "lg-controls" }, prev, next));
    go(0);
    if (!REDUCED) onVisible(root, function () {
      timer = setInterval(function () { if (step >= STEPS.length - 1) stop(); else go(step + 1); }, 3400);
    }, 0.5);
  }

  /* ------------------------------- editor ------------------------------- */
  function editor(root) {
    var st = buildStage("healthy");
    var stage = st.stage, items = st.items;
    stage.classList.add("lg-editable");
    var sel = null;
    var alpha = new Map();

    items.forEach(function (it) {
      if (it.kind !== "img") return;
      var im = new Image();
      im.onload = function () {
        var c = document.createElement("canvas");
        c.width = im.naturalWidth; c.height = im.naturalHeight;
        var cx = c.getContext("2d");
        cx.drawImage(im, 0, 0);
        try { alpha.set(it, cx.getImageData(0, 0, c.width, c.height).data); } catch (err) { /* opaque fallback */ }
      };
      im.src = it.el.src;
    });

    function hit(x, y) {
      var order = items.slice().sort(function (a, b) { return z(b) - z(a); });
      for (var i = 0; i < order.length; i++) {
        var it = order[i];
        if (it.hidden) continue;
        var cx = it.x + it.w / 2, cy = it.y + it.h / 2;
        var lx = (x - cx) / it.scale + it.w / 2, ly = (y - cy) / it.scale + it.h / 2;
        if (lx < 0 || ly < 0 || lx >= it.w || ly >= it.h) continue;
        if (it.kind === "text") return it;
        var a = alpha.get(it);
        if (!a) return it;
        var px = Math.floor(lx / it.w * it.data.w), py = Math.floor(ly / it.h * it.data.h);
        if (a[(py * it.data.w + px) * 4 + 3] > 20) return it;
      }
      return null;
    }
    var zTop = 100;
    function z(it) { return +(it.el.style.zIndex || items.indexOf(it) + 1); }
    items.forEach(function (it, i) { it.el.style.zIndex = i + 1; });

    var panel = h("div", { class: "lg-ed-panel" });
    var tools = h("div", { class: "lg-ed-tools" });
    var list = h("ul", { class: "lg-ed-list" });
    panel.append(tools, h("div", { class: "lg-ed-head", text: "layers" }), list);

    function select(it) {
      sel = it;
      items.forEach(function (o) { o.el.classList.toggle("sel", o === it); });
      renderTools(); renderList();
    }
    function renderTools() {
      if (!sel) {
        tools.replaceChildren(h("p", { class: "lg-ed-hint", html: "Click a piece to select it. Drag to move. Click a word to retype it." }));
        return;
      }
      var it = sel;
      var size = h("input", { type: "range", min: 0.4, max: 1.8, step: 0.01, value: it.scale, class: "lg-range" });
      size.addEventListener("input", function () { it.scale = +size.value; st.place(it); });
      var color;
      if (it.kind === "img") {
        color = h("input", { type: "range", min: -180, max: 180, step: 1, value: it.hue, class: "lg-range lg-hue" });
        color.addEventListener("input", function () { it.hue = +color.value; st.place(it); });
      } else {
        color = h("input", { type: "color", value: it.color, class: "lg-color" });
        color.addEventListener("input", function () { it.color = color.value; st.place(it); });
      }
      var front = h("button", { type: "button", class: "lg-btn", text: "to front" });
      front.addEventListener("click", function () { it.el.style.zIndex = ++zTop; });
      var del = h("button", { type: "button", class: "lg-btn", text: "delete" });
      del.addEventListener("click", function () { it.hidden = true; st.place(it); select(null); });
      tools.replaceChildren(
        h("div", { class: "lg-ed-name", text: it.name }),
        h("label", { class: "lg-ed-row" }, h("span", { text: it.kind === "img" ? "recolor" : "color" }), color),
        h("label", { class: "lg-ed-row" }, h("span", { text: "size" }), size),
        h("div", { class: "lg-ed-row lg-ed-btns" }, front, del));
    }
    function renderList() {
      list.replaceChildren.apply(list, items.slice().reverse().map(function (it) {
        var eye = h("input", { type: "checkbox", "aria-label": "visible" });
        eye.checked = !it.hidden;
        eye.addEventListener("change", function () { it.hidden = !eye.checked; st.place(it); if (it.hidden && sel === it) select(null); });
        var nm = h("button", { type: "button", class: "lg-ed-item" + (it === sel ? " on" : ""), text: it.name });
        nm.addEventListener("click", function () { if (!it.hidden) select(it); });
        return h("li", { class: it.hidden ? "off" : "" }, eye, nm);
      }));
    }

    var drag = null;
    function toImg(ev) {
      var r = stage.getBoundingClientRect();
      return [(ev.clientX - r.left) / r.width * st.W, (ev.clientY - r.top) / r.height * st.H];
    }
    stage.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0) return;
      var p = toImg(ev);
      var it = hit(p[0], p[1]);
      if (it && it.kind === "text" && document.activeElement === it.span) return;
      ev.preventDefault();
      select(it);
      if (!it) { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); return; }
      drag = { it: it, sx: p[0], sy: p[1], ox: it.x, oy: it.y, moved: false };
      stage.setPointerCapture(ev.pointerId);
    });
    stage.addEventListener("pointermove", function (ev) {
      if (!drag) return;
      var p = toImg(ev);
      var dx = p[0] - drag.sx, dy = p[1] - drag.sy;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
      drag.moved = true;
      drag.it.x = drag.ox + dx; drag.it.y = drag.oy + dy;
      st.place(drag.it);
    });
    function end() {
      if (drag && !drag.moved && drag.it.kind === "text") {
        var sp = drag.it.span;
        sp.setAttribute("contenteditable", "true");
        sp.focus();
        var range = document.createRange();
        range.selectNodeContents(sp);
        var selObj = window.getSelection();
        selObj.removeAllRanges(); selObj.addRange(range);
      }
      drag = null;
    }
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", function () { drag = null; });
    items.forEach(function (it) {
      if (it.kind !== "text") return;
      it.span.addEventListener("blur", function () { it.span.removeAttribute("contenteditable"); });
      it.span.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); it.span.blur(); } });
    });

    var reset = h("button", { type: "button", class: "lg-btn", text: "Reset" });
    reset.addEventListener("click", function () {
      items.forEach(function (it, i) {
        it.x = it.data.x; it.y = it.data.y; it.scale = 1; it.hue = 0; it.hidden = false;
        if (it.kind === "text") { it.color = it.data.color; it.span.textContent = it.data.text; }
        it.el.style.zIndex = i + 1;
        st.place(it);
      });
      select(null);
      st.fitAll();
    });
    root.append(h("div", { class: "lg-ed" }, h("div", { class: "lg-ed-main" }, stage), panel),
      h("div", { class: "lg-controls" }, reset,
        h("span", { class: "lg-note", text: "Everything here is the actual exported layer set: background, picture pieces and native text." })));
    select(null);
  }

  /* ------------------------------ results ------------------------------ */
  function results(root) {
    var rows = [
      ["ignores the image", "one fixed setting for every image", 61.6, 70.3],
      ["ignores the image", "lookup: best preset per target", 32.9, 53.1],
      ["ignores the image", "lookup: average counts per preset", 35.6, 48.4],
      ["looks at the image", "simple color/edge stats", 29.7, 49.7],
      ["looks at the image", "CLIP features", 29.0, 49.1],
      ["looks at the image", "DINOv2 features", 29.2, 50.7],
      ["looks at the image", "LEGO (SAM's own features)", 22.9, 43.5, "lego"],
      ["upper bound", "oracle (tries all five, cheats)", 20.9, 39.2, "oracle"]
    ];
    var col = 2;
    var box = h("div", { class: "lg-res" });
    var els = [];
    var group = null;
    rows.forEach(function (r) {
      if (r[0] !== group) { group = r[0]; box.appendChild(h("div", { class: "lg-res-group", text: group })); }
      var fill = h("div", { class: "lg-res-fill" + (r[4] ? " " + r[4] : "") });
      var val = h("span", { class: "lg-res-val" });
      box.appendChild(h("div", { class: "lg-res-row" + (r[4] ? " " + r[4] : "") },
        h("div", { class: "lg-res-label", text: r[1] }), h("div", { class: "lg-res-track" }, fill, val)));
      els.push([fill, val, r]);
    });
    function update() {
      els.forEach(function (x) {
        var v = x[2][col];
        x[0].style.width = (v / 75 * 100) + "%";
        x[1].textContent = v.toFixed(1);
        x[1].style.left = "calc(" + (v / 75 * 100) + "% + 8px)";
      });
    }
    root.append(chips([{ key: 2, label: "InfoVQA (549 test images)" }, { key: 3, label: "Crello, zero-shot (1,971)" }], col,
      function (c) { col = c; update(); }, "lg-tabs"), box);
    els.forEach(function (x) { x[0].style.width = "0%"; });
    onVisible(root, update);
  }

  /* ------------------------------- study ------------------------------- */
  function study(root) {
    var rows = [["easy", "recolor one thing", 4.27, 83], ["medium", "move or swap", 3.90, 67], ["hard", "compound edit", 3.60, 57]];
    var bars = h("div", { class: "lg-ease" }, rows.map(function (r) {
      return h("div", { class: "lg-ease-row" },
        h("div", { class: "lg-ease-lab" }, h("strong", { text: r[0] }), h("span", { text: r[1] })),
        h("div", { class: "lg-ease-track" }, h("div", { class: "lg-ease-fill", style: { "--w": r[2] / 5 } },
          h("span", { class: "lg-ease-val", text: r[2].toFixed(2) + " / 5" }))),
        h("div", { class: "lg-ease-pct", text: r[3] + "% rated 4+" }));
    }));
    var cards = h("div", { class: "lg-cards" },
      [["15", "participants"], ["90 / 90", "tasks completed"], ["79 / 100", "usability (UMUX-Lite)"], ["3%", "tasks where they wanted finer pieces"]]
        .map(function (c) { return h("div", { class: "lg-card" }, h("strong", { text: c[0] }), h("span", { text: c[1] })); }));
    root.append(cards, h("div", { class: "lg-ease-title", text: "how easy was it? (mean rating)" }), bars);
    onVisible(root, function () { bars.classList.add("go"); });
  }

  /* ------------------------------- boot ------------------------------- */
  var FIGS = {
    "fig-hero": hero, "fig-granularity": granularity, "fig-tradeoff": tradeoff, "fig-predict": predict,
    "fig-skill": skill, "fig-control": control, "fig-text": textSteps, "fig-editor": editor,
    "fig-results": results, "fig-study": study
  };
  function boot() {
    D = window.LEGO_DATA;
    if (!D) { console.error("LEGO_DATA missing: is assets/lego_data.js loaded?"); return; }
    Object.keys(FIGS).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      try { FIGS[id](el); } catch (err) { console.error(id, err); }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
