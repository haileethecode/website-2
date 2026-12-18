/* Bản duyệt: mọi trang nằm chung một link, địa chỉ từng trang ghi sau dấu # */
(function () {
  'use strict';
  var T = {}; window.PAGES_HTML.forEach(function (p) { T[p.f] = p; });
  var PARAM = { tour: 'id', 'bai-viet': 'id', visa: 'nuoc', tours: 'region' };
  var mem = {}, n = 0, cur = null, maps = [];

  // Ảnh trong dữ liệu ghi dạng x-img:ten.jpg, đổi thành anh/lon/ten.jpg hoặc anh/nho/ten.jpg
  var BIG = window.ANH_LON, SMALL = window.ANH_NHO;
  window.__anh = function (src, cb, small) {
    var k = String(src).replace('x-img:', '');
    if (small && SMALL[k]) cb('anh/nho/' + k); else if (BIG[k]) cb('anh/lon/' + k); else if (SMALL[k]) cb('anh/nho/' + k);
  };
  function swap(i) {
    var s = i.getAttribute('src') || ''; if (s.indexOf('x-img:') !== 0) return;
    i.removeAttribute('src'); i.dataset.anh = s;
    window.__anh(s, function (u) { if (i.dataset.anh === s) i.src = u; }, !!i.closest('.card, .sg-item, .mn-bai, .hang, .o-anh'));
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === 'attributes') return swap(m.target);
      m.addedNodes.forEach(function (x) { if (x.nodeType !== 1) return; if (x.tagName === 'IMG') swap(x); else x.querySelectorAll('img').forEach(swap); });
    });
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });

  function split(url) {
    var m = url.match(/^([\w-]+)\.html(?:\?([^#]*))?(?:#(.*))?$/);
    return m ? { b: m[1], q: m[2] || '', h: m[3] || '' } : null;
  }
  function keyOf(u) {
    if (u.b === 'index') return 'p-home';
    if (!u.q) return 'p-' + u.b;
    var e = Array.from(new URLSearchParams(u.q));
    if (e.length === 1 && /^[a-z0-9-]+$/i.test(e[0][1]) && (e[0][0] === PARAM[u.b] || e[0][1] === 'doc-la')) return 'p-' + u.b + '--' + e[0][1];
    for (var k in mem) if (mem[k] === u.b + '?' + u.q) return k;
    k = 'p-' + u.b + '--m' + (++n); mem[k] = u.b + '?' + u.q; return k;
  }
  function fromKey(k) {
    if (!k || k === 'p-home') return { b: 'index', q: '', h: '' };
    if (mem[k]) { var s = mem[k].split('?'); return { b: s[0], q: s.slice(1).join('?'), h: '' }; }
    var m = k.match(/^p-([a-z-]+?)(?:--(.+))?$/);
    if (!m || !T[m[1] + '.html']) return { b: 'index', q: '', h: '' };
    if (!m[2] || /^m\d+$/.test(m[2])) return { b: m[1], q: '', h: '' };
    return { b: m[1], q: (m[2] === 'doc-la' ? 'style' : PARAM[m[1]]) + '=' + m[2], h: '' };
  }
  function render(u) {
    var p = T[u.b + '.html'] || T['index.html'];
    maps.splice(0).forEach(function (m) { try { m.remove(); } catch (e) { } });
    window.__Q = u.q;
    document.title = p.t;
    document.body.dataset.page = p.p;
    Array.from(document.body.children).forEach(function (e) { if (e.id !== 'lightbox' && e.tagName !== 'SCRIPT') e.remove(); });
    document.body.insertAdjacentHTML('afterbegin', p.h);
    document.body.classList.remove('tren-phim');
    window.__render();
    if (p.p !== 'home') document.body.insertAdjacentHTML('beforeend', '<p class="duyet">Bản duyệt nội bộ. Form chưa gửi đi, bản đồ là bản rút gọn.</p>');
    var el = u.h && document.getElementById(u.h);
    if (el) el.scrollIntoView({ behavior: 'instant' }); else window.scrollTo({ top: 0, behavior: 'instant' });
  }
  window.__go = function (url) {
    var u = split(url); if (!u) return;
    cur = keyOf(u); render(u);
    if (location.hash !== '#' + cur) location.hash = cur;
  };
  window.__stay = function (url) {
    var u = split(url); if (!u) return;
    cur = keyOf(u);
    try { history.replaceState(null, '', '#' + cur); } catch (e) { }
  };
  // Nền bản đồ: chỉ có đất liền và biển, không vẽ biên giới
  window.__land = function (L) {
    var g = L.geoJSON(window.LAND, { interactive: false, renderer: L.canvas({ padding: .5 }), attribution: 'Natural Earth', style: { color: '#9dbb6a', weight: 1, fillColor: '#f4f8e6', fillOpacity: 1 } });
    g.on('add', function () { if (g._map && maps.indexOf(g._map) < 0) maps.push(g._map); });
    return g;
  };
  // Ảnh vệ tinh NASA Blue Marble (miễn phí bản quyền), thay cho ảnh Esri vì bản duyệt không gọi được máy chủ ngoài
  window.__anhthat = function (L, id) {
    var g = L.featureGroup();
    function lop(k, b) { var C = L.CRS.EPSG3857; g.addLayer(L.imageOverlay('anh/bando/' + k + '.jpg', [C.unproject(L.point(b[0], b[1])), C.unproject(L.point(b[2], b[3]))], { interactive: false, zIndex: k === 'the-gioi' ? 1 : 2, attribution: 'Ảnh vệ tinh NASA Blue Marble' })); }
    var R = 20037508.34; lop('the-gioi', [-R, -R, R, R]); if (id && window.BANDO[id]) lop(id, window.BANDO[id]);
    g.on('add', function () { if (g._map && maps.indexOf(g._map) < 0) maps.push(g._map); });
    return g;
  };
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.button) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    if (split(a.getAttribute('href'))) { e.preventDefault(); window.__go(a.getAttribute('href')); }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target; if (f.getAttribute('action') !== 'tours.html' || e.defaultPrevented) return;
    e.preventDefault();
    var q = new URLSearchParams(new FormData(f)).toString(); window.__go('tours.html' + (q ? '?' + q : ''));
  });
  window.addEventListener('hashchange', function () {
    var k = location.hash.slice(1); if (k && k.indexOf('p-') !== 0) return;
    k = k || 'p-home'; if (k === cur) return;
    cur = k; render(fromKey(k));
  });
  var k0 = location.hash.slice(1); cur = k0.indexOf('p-') === 0 ? k0 : 'p-home';
  render(fromKey(cur));
})();
