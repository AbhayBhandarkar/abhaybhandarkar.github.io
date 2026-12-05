(function () {
  "use strict";

  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var NEWS_TYPES = { paper: "paper", award: "award", role: "new role", grant: "grant" };

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function txt(tag, cls, text) {
    var n = el(tag, cls);
    n.textContent = text;
    return n;
  }
  function link(href, text, cls) {
    var a = el("a", cls);
    a.href = href;
    a.textContent = text;
    if (/^https?:/.test(href)) { a.target = "_blank"; a.rel = "noreferrer"; }
    return a;
  }
  function byId(id) { return document.getElementById(id); }

  /* ------------------------------- home ------------------------------- */
  function renderHero() {
    var topics = byId("hero-topics");
    (SITE.topics || []).forEach(function (t, i) { topics.appendChild(txt("span", "topic topic-" + (i % 3), t)); });

    var bio = byId("bio-text");
    SITE.bio.forEach(function (p) { bio.appendChild(el("p", null, p)); });

    var mentors = byId("hero-mentors");
    if (SITE.mentors && SITE.mentors.length) {
      mentors.appendChild(txt("span", "mentors-label", "mentors I'm grateful for"));
      var names = el("span", "mentors-names");
      SITE.mentors.forEach(function (m, i) {
        if (i) names.appendChild(document.createTextNode(i === SITE.mentors.length - 1 ? " and " : ", "));
        names.appendChild(m.href ? link(m.href, m.name) : txt("span", null, m.name));
        if (m.note) names.appendChild(txt("span", "mentor-note", " (" + m.note + ")"));
      });
      mentors.appendChild(names);
    } else {
      mentors.remove();
    }

    var row = byId("contact-row");
    SITE.contact.forEach(function (c) { row.appendChild(link(c.href, c.label, "contact-link" + (c.label === "cv" ? " contact-cv" : ""))); });

    var img = byId("portrait");
    img.src = SITE.photo;
    img.parentNode.href = SITE.photo;
    byId("brand-name").setAttribute("aria-label", SITE.name);
    byId("research-blurb").textContent = SITE.researchBlurb;
  }

  function typeName() {
    var target = byId("typed");
    var cursor = byId("cursor");
    var text = SITE.name;
    if (REDUCED) {
      target.textContent = text;
      cursor.classList.add("typing-cursor-blink");
      return;
    }
    var i = 0;
    setTimeout(function step() {
      i += 1;
      target.textContent = text.slice(0, i);
      if (i >= text.length) { cursor.classList.add("typing-cursor-blink"); return; }
      setTimeout(step, 85);
    }, 200);
  }

  function renderLatestPost() {
    var box = byId("latest-post");
    if (!BLOG.length) { byId("latest-post-section").remove(); return; }
    var b = BLOG[0];
    var card = el("a", "latest-post");
    card.href = b.url;
    var cover = el("div", "latest-cover");
    var img = el("img");
    img.src = b.cover;
    img.alt = "";
    cover.appendChild(img);
    card.appendChild(cover);
    var body = el("div", "latest-body");
    body.appendChild(txt("p", "latest-meta", b.date + (b.read ? " \u00b7 " + b.read : "")));
    body.appendChild(txt("h3", "latest-title", b.title));
    if (b.subtitle) body.appendChild(txt("p", "latest-sub", b.subtitle));
    body.appendChild(txt("span", "latest-read", "read the post \u2192"));
    card.appendChild(body);
    box.appendChild(card);

    var older = BLOG.slice(1, typeof BLOG_ON_HOME === "number" ? BLOG_ON_HOME : 3);
    if (older.length) {
      var ul = el("ul", "post-rows");
      older.forEach(function (p) {
        var li = el("li");
        var a = el("a", "post-row");
        a.href = p.url;
        a.appendChild(txt("span", "post-row-date", p.date));
        a.appendChild(txt("span", "post-row-title", p.title));
        if (p.tags && p.tags.length) a.appendChild(txt("span", "post-row-tag", p.tags[0]));
        li.appendChild(a);
        ul.appendChild(li);
      });
      box.appendChild(ul);
    }
    if (BLOG.length > 1) {
      var more = el("p", "section-more");
      var link = el("a");
      link.href = "blog.html";
      link.textContent = "all " + BLOG.length + " posts \u2192";
      more.appendChild(link);
      box.appendChild(more);
    }
  }

  /* ------------------------------- news ------------------------------- */
  function newsItems() {
    var out = [];
    NEWS.forEach(function (y) {
      y.items.forEach(function (t) {
        var it = typeof t === "string" ? { text: t } : t;
        out.push({ year: y.year, date: it.date, type: it.type || "other", text: it.text });
      });
    });
    return out;
  }
  function newsTag(type) { return txt("span", "news-tag tag-" + type, NEWS_TYPES[type] || type); }

  function renderRecentNews() {
    var ul = byId("recent-news");
    newsItems().slice(0, NEWS_RECENT || 6).forEach(function (n) {
      var li = el("li", "news-row");
      li.appendChild(newsTag(n.type));
      li.appendChild(el("span", "news-text", n.text));
      li.appendChild(txt("span", "news-when", n.date || String(n.year)));
      ul.appendChild(li);
    });
  }

  function renderNews() {
    var list = byId("news-list");
    var filters = byId("news-filters");
    var all = newsItems();
    var counts = {};
    all.forEach(function (n) { counts[n.type] = (counts[n.type] || 0) + 1; });

    var keys = ["all"].concat(Object.keys(NEWS_TYPES).filter(function (k) { return counts[k]; }));
    var active = "all";
    keys.forEach(function (k) {
      var b = el("button", "filter-chip" + (k === "all" ? "" : " chip-" + k));
      b.type = "button";
      b.setAttribute("aria-pressed", String(k === active));
      b.appendChild(document.createTextNode(k === "all" ? "everything" : NEWS_TYPES[k] + "s"));
      b.appendChild(txt("span", "chip-count", String(k === "all" ? all.length : counts[k])));
      b.addEventListener("click", function () {
        active = k;
        filters.querySelectorAll(".filter-chip").forEach(function (c) { c.setAttribute("aria-pressed", String(c === b)); });
        apply();
      });
      filters.appendChild(b);
    });

    var years = [];
    NEWS.forEach(function (y) {
      var block = el("section", "news-year");
      block.appendChild(txt("h2", "news-year-label", String(y.year)));
      var ol = el("ol", "news-timeline");
      all.filter(function (n) { return n.year === y.year; }).forEach(function (n) {
        var li = el("li", "news-item type-" + n.type);
        li.dataset.type = n.type;
        var meta = el("div", "news-item-meta");
        meta.appendChild(newsTag(n.type));
        if (n.date) meta.appendChild(txt("span", "news-when", n.date));
        li.appendChild(meta);
        li.appendChild(el("p", "news-text", n.text));
        ol.appendChild(li);
      });
      block.appendChild(ol);
      list.appendChild(block);
      years.push(block);
    });

    function apply() {
      years.forEach(function (block) {
        var shown = 0;
        block.querySelectorAll(".news-item").forEach(function (li) {
          var on = active === "all" || li.dataset.type === active;
          li.hidden = !on;
          if (on) shown++;
        });
        block.hidden = shown === 0;
      });
    }
  }

  /* ----------------------------- papers ----------------------------- */
  function paperCard(p) {
    var card = el("article", "paper-card");

    var wrap = el("div", "paper-thumb-wrap");
    if (p.thumb) {
      wrap.classList.add("has-img");
      var a = link(p.thumb, "");
      a.target = "_blank";
      var img = el("img", "paper-thumb");
      img.src = p.thumb;
      img.alt = p.title;
      img.loading = "lazy";
      a.appendChild(img);
      wrap.appendChild(a);
    } else {
      var label = txt("div", "paper-thumb-label", p.short || p.venue.split(",").pop().trim());
      label.appendChild(txt("small", null, String(p.year)));
      wrap.appendChild(label);
    }
    card.appendChild(wrap);

    var body = el("div", "paper-body");
    if (p.award) body.appendChild(txt("span", "paper-award", p.award));
    body.appendChild(p.url ? link(p.url, p.title, "paper-title") : txt("span", "paper-title", p.title));

    var authors = el("p", "paper-authors");
    p.authors.forEach(function (name, i) {
      authors.appendChild(txt(name === SITE.name ? "strong" : "span", null, name));
      if (i < p.authors.length - 1) authors.appendChild(document.createTextNode(", "));
    });
    body.appendChild(authors);

    var venue = el("p", "paper-venue");
    venue.appendChild(txt("em", null, p.venue));
    venue.appendChild(document.createTextNode(" \u00b7 " + p.year));
    if (p.note) venue.appendChild(txt("span", "paper-note", p.note));
    [].concat(p.kind || []).forEach(function (k) {
      venue.appendChild(txt("span", "paper-kind kind-" + k.replace(/\s+/g, "-"), k));
    });
    body.appendChild(venue);

    if (p.blurb) body.appendChild(txt("p", "paper-blurb", p.blurb));

    if (p.links && p.links.length) {
      var links = el("p", "paper-links");
      p.links.forEach(function (l) { links.appendChild(link(l.href, l.label, "pill-link")); });
      body.appendChild(links);
    }

    card.appendChild(body);
    return card;
  }

  function renderPapers() {
    var list = byId("paper-list");
    var tabs = document.querySelectorAll(".paper-tab");
    tabs.forEach(function (t) {
      t.querySelector(".count").textContent = PAPERS[t.dataset.group].length;
      t.addEventListener("click", function () { show(t.dataset.group); });
    });
    function show(group) {
      tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t.dataset.group === group)); });
      list.innerHTML = "";
      PAPERS[group].forEach(function (p) { list.appendChild(paperCard(p)); });
    }
    show("main");
  }

  /* --------------------------- experience --------------------------- */
  function parseDate(s, isEnd) {
    s = s.trim();
    if (/present/i.test(s)) { var d = new Date(); return d.getFullYear() + (d.getMonth() + 1) / 12; }
    var m = s.match(/^([A-Za-z]{3})\w*\s+(\d{4})$/);
    if (m) return +m[2] + (MONTHS.indexOf(m[1]) + (isEnd ? 1 : 0)) / 12;
    var y = s.match(/(\d{4})/);
    return y ? +y[1] + (isEnd ? 1 : 0) : NaN;
  }
  function span(x) {
    var parts = x.dates.split(/\s+-\s+/);
    return [parseDate(parts[0], false), parseDate(parts[1] || parts[0], true)];
  }
  function badge(x) {
    var b = el("div", "exp-logo" + (x.logo ? "" : " mark-" + x.kind));
    if (x.logo) {
      var img = el("img");
      img.src = x.logo;
      img.alt = x.org;
      img.loading = "lazy";
      b.appendChild(img);
    } else {
      b.textContent = x.mark || x.org.slice(0, 3);
    }
    return b;
  }

  function renderTimebar() {
    var box = byId("exp-timebar");
    var rows = EXPERIENCE.map(function (x, i) { return { x: x, i: i, s: span(x) }; });
    var lo = Math.floor(Math.min.apply(null, rows.map(function (r) { return r.s[0]; })));
    var hi = Math.ceil(Math.max.apply(null, rows.map(function (r) { return r.s[1]; })));
    var pos = function (v) { return ((v - lo) / (hi - lo) * 100) + "%"; };

    var grid = el("div", "tb-grid");
    for (var y = lo; y <= hi; y++) {
      var tick = el("div", "tb-tick");
      tick.style.left = pos(y);
      if (y < hi) tick.appendChild(txt("span", null, String(y)));
      grid.appendChild(tick);
    }
    box.appendChild(grid);

    rows.slice().reverse().forEach(function (r) {
      var row = el("div", "tb-row");
      var bar = el("a", "tb-bar kind-" + r.x.kind + (/present/i.test(r.x.dates) ? " is-now" : ""));
      bar.href = "#exp-" + r.i;
      bar.style.left = pos(r.s[0]);
      bar.style.width = "calc(" + pos(r.s[1]) + " - " + pos(r.s[0]) + ")";
      bar.title = r.x.role + ", " + r.x.org + " (" + r.x.dates + ")";
      bar.appendChild(txt("span", "tb-label", r.x.short || r.x.org));
      row.appendChild(bar);
      box.appendChild(row);
    });

    var legend = el("div", "tb-legend");
    legend.appendChild(txt("span", "tb-key kind-research", "research"));
    legend.appendChild(txt("span", "tb-key kind-industry", "industry"));
    box.appendChild(legend);

    function fitLabels() {
      box.querySelectorAll(".tb-bar").forEach(function (bar) {
        bar.classList.remove("label-right", "label-left");
        var w = bar.querySelector(".tb-label").scrollWidth;
        if (w + 4 <= bar.clientWidth) return;
        var room = bar.parentNode.clientWidth - bar.offsetLeft - bar.offsetWidth;
        bar.classList.add(room >= w + 8 ? "label-right" : "label-left");
      });
    }
    fitLabels();
    window.addEventListener("resize", fitLabels);
    if (document.fonts) document.fonts.ready.then(fitLabels);
  }

  function renderExperience() {
    renderTimebar();
    var ol = byId("experience-list");
    EXPERIENCE.forEach(function (x, i) {
      var li = el("li", "exp-item");
      li.id = "exp-" + i;
      li.appendChild(badge(x));
      var card = el("div", "exp-card");
      var head = el("div", "exp-head");
      var title = el("div", "exp-title");
      title.appendChild(txt("h3", "exp-role", x.role));
      if (/present/i.test(x.dates)) title.appendChild(txt("span", "exp-now", "now"));
      head.appendChild(title);
      head.appendChild(txt("span", "exp-dates", x.dates.replace(" - ", " \u2013 ")));
      card.appendChild(head);
      card.appendChild(txt("p", "exp-org", x.org));
      card.appendChild(txt("p", "exp-text", x.text));
      if (x.links) {
        var links = el("p", "paper-links");
        x.links.forEach(function (l) { links.appendChild(link(l.href, l.label, "pill-link")); });
        card.appendChild(links);
      }
      li.appendChild(card);
      ol.appendChild(li);
    });
  }

  /* ------------------------------ misc ------------------------------ */
  function renderMisc() {
    var box = byId("misc");
    MISC.forEach(function (m) {
      var card = el("section", "misc-card");
      card.dataset.cat = m.key;
      var head = el("header", "misc-head");
      head.appendChild(el("h2", "misc-tag", m.tag));
      head.appendChild(txt("span", "misc-count", String(m.items.length)));
      card.appendChild(head);

      var ul = el("ul", "misc-items");
      m.items.forEach(function (it) {
        if (typeof it === "string") it = { text: it };
        var li = el("li", "misc-item");
        var main = el("div", "misc-main");
        main.appendChild(el("div", "misc-text", it.text));
        if (it.sub) main.appendChild(el("div", "misc-sub", it.sub));
        li.appendChild(main);
        if (it.meta) li.appendChild(txt("span", "misc-meta", it.meta));
        ul.appendChild(li);
      });
      card.appendChild(ul);
      box.appendChild(card);
    });
  }

  /* ------------------------------ blog ------------------------------ */
  function renderBlog() {
    var list = byId("blog-list");
    BLOG.forEach(function (b, i) {
      var card = el("a", "blog-card" + (i === 0 ? " blog-featured" : ""));
      card.href = b.url;
      var wrap = el("div", "blog-cover");
      var img = el("img");
      img.src = b.cover;
      img.alt = "";
      img.loading = i === 0 ? "eager" : "lazy";
      wrap.appendChild(img);
      card.appendChild(wrap);

      var body = el("div", "blog-body");
      var tags = el("p", "blog-tags");
      (b.tags || []).forEach(function (t, j) { tags.appendChild(txt("span", "blog-tag tag-" + (j % 4), t)); });
      body.appendChild(tags);
      body.appendChild(txt("h3", "blog-title", b.title));
      if (b.subtitle) body.appendChild(txt("p", "blog-subtitle", b.subtitle));
      body.appendChild(txt("p", "blog-blurb", b.blurb));
      var foot = el("p", "blog-foot");
      foot.appendChild(txt("span", "blog-meta", b.date + (b.read ? " \u00b7 " + b.read : "")));
      foot.appendChild(txt("span", "blog-read", "read the post \u2192"));
      body.appendChild(foot);
      card.appendChild(body);
      list.appendChild(card);
    });
  }

  /* ----------------------- gentle reveal on scroll ----------------------- */
  function reveal() {
    if (REDUCED || !("IntersectionObserver" in window)) return;
    var targets = document.querySelectorAll(".section, .paper-card, .news-year, .exp-item, .misc-card, .blog-card, .exp-timebar");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (t) {
      if (t.getBoundingClientRect().top < window.innerHeight) return;
      t.classList.add("reveal");
      io.observe(t);
    });
  }

  if (byId("bio-text")) { renderHero(); typeName(); }
  if (byId("latest-post")) renderLatestPost();
  if (byId("recent-news")) renderRecentNews();
  if (byId("news-list")) renderNews();
  if (byId("paper-list")) renderPapers();
  if (byId("experience-list")) renderExperience();
  if (byId("misc")) renderMisc();
  if (byId("blog-list")) renderBlog();
  byId("year").textContent = new Date().getFullYear();
  reveal();
})();
