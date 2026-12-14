/* Blog lists: show each article's first picture under its row.
   Reads the article page itself (only when the row is close to view),
   so new posts get their picture with no extra step. Rows whose
   article has no picture stay as they are. */
(function () {
  var css = document.createElement('style');
  css.textContent =
    '.issue-img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;' +
    'border-radius:10px;margin-top:14px;border:1px solid #1e1e1e;background:#111;' +
    'transition:border-color .15s}' +
    '.issue-row:hover .issue-img{border-color:#c9a84c88}';
  document.head.appendChild(css);

  function fill(row) {
    var url = row.href;
    fetch(url).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      if (!t) return;
      var d = new DOMParser().parseFromString(t, 'text/html');
      var imgs = d.querySelectorAll('main img, article img, body img');
      var pick = null;
      for (var i = 0; i < imgs.length; i++) {
        var s = imgs[i].getAttribute('src') || '';
        if (!s || /r2\.dev\/covers|\.svg$|^data:/.test(s)) continue;
        if (imgs[i].closest('#sbp-hdr, nav, header.site, footer')) continue;
        pick = imgs[i]; break;
      }
      if (!pick) return;
      var img = document.createElement('img');
      img.className = 'issue-img';
      img.loading = 'lazy';
      img.alt = pick.getAttribute('alt') || '';
      img.src = new URL(pick.getAttribute('src'), url).href;
      img.onerror = function () { img.remove(); };
      row.appendChild(img);
    }).catch(function () {});
  }

  var rows = document.querySelectorAll('a.issue-row');
  if (!('IntersectionObserver' in window)) { rows.forEach(fill); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { io.unobserve(e.target); fill(e.target); }
    });
  }, { rootMargin: '800px 0px' });
  rows.forEach(function (r) { io.observe(r); });
})();
