(function () {
  "use strict";

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function link(href, text, cls) {
    var a = el("a", cls);
    a.href = href;
    a.textContent = text;
    if (/^https?:/.test(href)) { a.target = "_blank"; a.rel = "noreferrer"; }
    return a;
  }

  /* ------------------------------ bio ------------------------------- */
  function renderBio() {
    var bio = document.getElementById("bio-text");
    bio.querySelector(".brand-name").setAttribute("aria-label", SITE.name);
    SITE.bio.forEach(function (p) { bio.appendChild(el("p", null, p)); });

    var row = el("p", "contact-row");
    SITE.contact.forEach(function (c, i) {
      if (i) row.appendChild(el("span", "sep", "/"));
      row.appendChild(link(c.href, c.label));
    });
    bio.appendChild(row);

    var img = document.getElementById("portrait");
    img.src = SITE.photo;
    img.parentNode.href = SITE.photo;
    document.getElementById("research-blurb").textContent = SITE.researchBlurb;
  }

  function typeName() {
    var target = document.getElementById("typed");
    var cursor = document.getElementById("cursor");
    var text = SITE.name;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      target.textContent = text;
      cursor.classList.add("typing-cursor-blink");
      return;
    }
    var i = 0;
    setTimeout(function step() {
      i += 1;
      target.textContent = text.slice(0, i);
      if (i >= text.length) { cursor.classList.add("typing-cursor-blink"); return; }
      setTimeout(step, 90);
    }, 200);
  }

  /* ------------------------------ news ------------------------------ */
  function newsText(t) { return typeof t === "string" ? t : t.text; }

  function renderRecentNews() {
    var ul = document.getElementById("recent-news");
    var items = [];
    NEWS.forEach(function (y) {
      y.items.forEach(function (t) { items.push({ when: t.date || String(y.year), text: newsText(t) }); });
    });
    items.slice(0, NEWS_RECENT || 5).forEach(function (n) {
      var li = el("li");
      li.appendChild(el("span", "news-date", "(" + n.when + "):"));
      li.appendChild(document.createTextNode(" "));
      li.appendChild(el("span", null, n.text));
      ul.appendChild(li);
    });
  }

  function renderNews() {
    var list = document.getElementById("news-list");
    NEWS.forEach(function (y) {
      var row = el("div", "news-year");
      row.appendChild(el("div", "news-year-label", String(y.year)));
      var ul = el("ul", "plain-list");
      y.items.forEach(function (t) { ul.appendChild(el("li", null, newsText(t))); });
      row.appendChild(ul);
      list.appendChild(row);
    });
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
      var label = el("div", "paper-thumb-label");
      label.textContent = p.short || p.venue.split(",").pop().trim();
      label.appendChild(el("small", null, String(p.year)));
      wrap.appendChild(label);
    }
    card.appendChild(wrap);

    var body = el("div", "paper-body");
    body.appendChild(p.url ? link(p.url, p.title, "paper-title") : Object.assign(el("span", "paper-title"), { textContent: p.title }));

    var authors = el("p", "paper-authors");
    p.authors.forEach(function (a, i) {
      var node = a === SITE.name ? el("strong") : el("span");
      node.textContent = a;
      authors.appendChild(node);
      if (i < p.authors.length - 1) authors.appendChild(document.createTextNode(", "));
    });
    body.appendChild(authors);

    var venue = el("p", "paper-venue");
    var em = el("em");
    em.textContent = p.venue;
    venue.appendChild(em);
    venue.appendChild(document.createTextNode(", " + p.year));
    if (p.award) {
      venue.appendChild(document.createTextNode(" "));
      venue.appendChild(Object.assign(el("span", "paper-award"), { textContent: "(" + p.award + ")" }));
    }
    if (p.note) venue.appendChild(document.createTextNode(" (" + p.note + ")"));
    [].concat(p.kind || []).forEach(function (k) {
      venue.appendChild(document.createTextNode(" "));
      venue.appendChild(el("span", "paper-kind kind-" + k.replace(/\s+/g, "-"), k));
    });
    body.appendChild(venue);

    if (p.links && p.links.length) {
      var links = el("p", "paper-links");
      p.links.forEach(function (l, i) {
        links.appendChild(link(l.href, l.label));
        if (i < p.links.length - 1) links.appendChild(document.createTextNode(" / "));
      });
      body.appendChild(links);
    }
    if (p.blurb) body.appendChild(Object.assign(el("p", "paper-blurb"), { textContent: p.blurb }));

    card.appendChild(body);
    return card;
  }

  function renderPapers() {
    var list = document.getElementById("paper-list");
    var tabs = document.querySelectorAll(".paper-tab");
    tabs.forEach(function (t) {
      t.querySelector(".count").textContent = "(" + PAPERS[t.dataset.group].length + ")";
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
  function renderExperience() {
    var ul = document.getElementById("experience-list");
    EXPERIENCE.forEach(function (x) {
      ul.appendChild(el("li", null,
        "<strong>" + x.role + " (" + x.org + ")</strong>, " + x.dates + ". " + x.text));
    });
  }

  /* ------------------------------ misc ------------------------------ */
  function renderMisc() {
    var box = document.getElementById("misc");
    MISC.forEach(function (m) {
      var block = el("div", "misc-block");
      block.dataset.cat = m.key;
      var head = el("div", "misc-head");
      head.appendChild(el("span", "misc-tag", m.tag));
      head.appendChild(el("span", "misc-count", String(m.items.length)));
      block.appendChild(head);

      var ul = el("ul", "misc-items");
      m.items.forEach(function (it) {
        if (typeof it === "string") it = { text: it };
        var li = el("li", "misc-item");
        var main = el("div", "misc-main");
        main.appendChild(el("div", "misc-text", it.text));
        if (it.sub) main.appendChild(el("div", "misc-sub", it.sub));
        li.appendChild(main);
        if (it.meta) li.appendChild(el("span", "misc-meta", it.meta));
        ul.appendChild(li);
      });
      block.appendChild(ul);
      box.appendChild(block);
    });
  }

  /* ------------------------------ blog ------------------------------ */
  function renderBlog() {
    var list = document.getElementById("blog-list");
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
      (b.tags || []).forEach(function (t, j) { tags.appendChild(Object.assign(el("span", "blog-tag tag-" + (j % 4)), { textContent: t })); });
      body.appendChild(tags);
      body.appendChild(Object.assign(el("h3", "blog-title"), { textContent: b.title }));
      if (b.subtitle) body.appendChild(Object.assign(el("p", "blog-subtitle"), { textContent: b.subtitle }));
      body.appendChild(Object.assign(el("p", "blog-blurb"), { textContent: b.blurb }));
      var foot = el("p", "blog-foot");
      foot.appendChild(Object.assign(el("span", "blog-meta"), { textContent: b.date + (b.read ? " \u00b7 " + b.read : "") }));
      foot.appendChild(Object.assign(el("span", "blog-read"), { textContent: "read the post \u2192" }));
      body.appendChild(foot);
      card.appendChild(body);
      list.appendChild(card);
    });
  }

  function has(id) { return document.getElementById(id) !== null; }

  if (has("bio-text")) { renderBio(); typeName(); }
  if (has("recent-news")) renderRecentNews();
  if (has("news-list")) renderNews();
  if (has("paper-list")) renderPapers();
  if (has("experience-list")) renderExperience();
  if (has("misc")) renderMisc();
  if (has("blog-list")) renderBlog();
  document.getElementById("year").textContent = new Date().getFullYear();
})();
