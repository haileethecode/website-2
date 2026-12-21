/* HAY TOUR: script dùng chung cho mọi trang. Không cần build, mở file là chạy.
   Dữ liệu: data/tours.js (web cũ haytour.com.vn), data/catalog.js (tour + lịch từ bản nháp HAY – FIT),
            data/articles.js (Nhật ký hành trình), data/pages.js (Giới thiệu, Cẩm nang). */

/* Mã của Google Sheet "Lịch tour" (phần giữa /d/ và /edit trong link). Để trống = dùng lịch lưu sẵn trong data/. */
var HT_SHEET_ID = '';

function haytourApp() {
  'use strict';

  /* ===== Cấu hình công ty (sửa tại đây) ===== */
  var CONFIG = {
    name: 'HAY TOUR',
    legal: 'Công ty TNHH Thương mại Dịch vụ Du lịch Hay Tour',
    hotline: '0917 795 991',
    email: 'marketing@haytour.com.vn',
    zalo: 'https://zalo.me/3474899108372296019',
    facebook: 'https://www.facebook.com/dulichhaytour',
    address: '432–434 Nguyễn Đình Chiểu, Phường Bàn Cờ, TP. Hồ Chí Minh',
    // Đánh giá trên Google Maps: khi có thêm bài mới, sửa count / score / date ở đây.
    google: { score: '5,0', count: 33, date: '15/12/2026', url: 'https://www.google.com/maps/place/HAY+TOUR/@10.7727523,106.684488,17z/data=!4m8!3m7!1s0x31752f79dd9d4da5:0x9a66773d6aac26c!8m2!3d10.7727523!4d106.684488!9m1!1b1!16s%2Fg%2F11x10fhz_l?hl=vi' },
    // Điền URL (Google Apps Script / Formspree / API riêng) để form gửi thẳng về hệ thống.
    // Để trống: form mở email soạn sẵn gửi tới CONFIG.email.
    formEndpoint: '',
    // Sales chính hiện số điện thoại ở mục Liên hệ, theo đúng thứ tự này. Người khác không ghi vào đây.
    // p = số điện thoại. Chưa có p thì nút gọi dùng tổng đài.
    staff: [
      { n: 'Nguyễn Hồng Thiên', s: 'Hồng Thiên', d: 'kinh-doanh', r: 'Phòng Kinh doanh', p: '091 779 5991', e: 'kd2@haytour.com.vn' },
      { n: 'Đoàn Lê Danh', s: 'Lê Danh', d: 'kinh-doanh', r: 'Phòng Kinh doanh', p: '0911 999 317', e: 'kd12@haytour.com.vn' },
      { n: 'Trần Đỗ Dịu Thảo', s: 'Dịu Thảo', d: 'kinh-doanh', r: 'Phòng Kinh doanh', p: '0911 884 811', e: 'kd9@haytour.com.vn' },
      { n: 'Trần Ngọc Bảo Huyên (Hailee)', s: 'Bảo Huyên', d: 'kinh-doanh', r: 'Phát triển sản phẩm & Marketing', p: '0913 070 836', e: 'kd11@haytour.com.vn' },
      { n: 'Nguyễn Ngọc Trùng Dương', s: 'Trùng Dương', d: 'kinh-doanh', r: 'Phòng Kinh doanh', p: '0919 995 536', e: 'kd7@haytour.com.vn' },
      { n: 'Đào Trung Nhân', s: 'Trung Nhân', d: 'kinh-doanh', r: 'Phòng Kinh doanh', p: '0967 543 393', e: 'kd19@haytour.com.vn' }
    ]
  };
  var VISA_REGIONS = [
    ['Châu Á', ['nhat-ban', 'trung-quoc', 'han-quoc']],
    ['Châu Âu', ['phap', 'duc', 'y', 'bo-dao-nha', 'thuy-dien', 'phan-lan', 'anh']],
    ['Châu Mỹ', ['my', 'canada', 'argentina', 'brazil']],
    ['Châu Đại Dương & Châu Phi', ['uc', 'new-zealand', 'nam-phi']]
  ];

  var REGIONS = [
    { id: 'chau-a', name: 'Châu Á', sub: 'Nhật Bản, Trung Quốc, Ấn Độ, Đông Nam Á…', img: 'hokkaido-tet' },
    { id: 'chau-au', name: 'Châu Âu', sub: 'Pháp, Tây Ban Nha, Balkan, Bắc Âu', img: 'le-hoi-hoa-hong-bulgaria' },
    { id: 'trung-dong-phi', name: 'Trung Đông & Châu Phi', sub: 'Ai Cập, Iraq, Madagascar', img: 'ai-cap-song-nile' },
    { id: 'chau-my', name: 'Châu Mỹ & Nam Cực', sub: 'Nam Mỹ, Trung Mỹ, Nam Cực', img: 'nam-my-18n17d' },
    { id: 'chau-dai-duong', name: 'Châu Đại Dương', sub: 'New Zealand', img: 'new-zealand-dao-bac-tet' }
  ];
  var DRAFT_REGION = { 'Châu Á': 'chau-a', 'Châu Âu': 'chau-au', 'Châu Phi': 'trung-dong-phi', 'Châu Mỹ': 'chau-my', 'Châu Nam Cực': 'chau-my', 'Châu Đại Dương': 'chau-dai-duong' };
  var REGION_OVERRIDE = { 'iraq-luong-ha': 'trung-dong-phi', 'afghanistan-di-san': 'chau-a' };
  // Tour web cũ trùng với tour trong bản nháp → gộp làm một (ưu tiên nội dung bản nháp, lấy thêm chi tiết từ web cũ)
  var SAME = {
    'tour-nhat-ban-5n4d-hoa-tu-dang-ashikaga-hitachi': 'nhat-ban-ashikaga-hitachi',
    'tour-nhat-ban-tet-2027-hokkaido-le-hoi-bang-sounkyo': 'hokkaido-tet',
    'tour-trung-quoc-nga-10n9d': 'vladivostok-10n9d',
    'tour-no-shopping-cap-nhi-tan-lang-tuyet-huong-7n6d': 'cap-nhi-tan-thang-1',
    'tour-con-minh-dai-ly-le-giang-shangrila-8-ngay-7-dem': 'van-nam-8n7d',
    'tour-thanh-do-cuu-trai-cau-do-giang-yen-lac-son-nga-mi-son-8n7d': 'thanh-do-cuu-trai-cau-8n7d',
    'tour-bangladesh-kolkata-9n8d': 'bangladesh-kolkata',
    'tour-sri-lanka-2027-7n6d': 'sri-lanka-7n6d',
    'tour-tet-2027-borobudur': 'indonesia-java-borobudur',
    'tour-trung-a-con-duong-to-lua': 'trung-a-5-stan',
    'tour-iraq-12n11d': 'iraq-luong-ha',
    'tour-ai-cap-12n11d': 'ai-cap-song-nile',
    'tour-le-hoi-hoa-hong-bulgaria-13n12d': 'le-hoi-hoa-hong-bulgaria',
    'tour-nam-my-18n17d': 'nam-my-18n17d',
    'tour-nam-cuc': 'nam-cuc'
  };
  // Tên phân biệt cho các tour cùng tuyến nhưng khác đợt
  var TITLE_FIX = {
    'indonesia-java-borobudur': 'Indonesia dịp Tết: Java – Borobudur – Jakarta',
    'kota-kinabalu-sabah': 'Kota Kinabalu – Sabah dịp Tết',
    'myanmar-bagan-noel': 'Myanmar dịp Noel: Bagan, Yangon và Chùa Đá Vàng',
    'myanmar-tet': 'Myanmar dịp Tết: Yangon – Bagan – Chùa Đá Vàng'
  };
  var COVER_FIX = { 'nam-cuc': 'x-img:polar-nam-cuc-cung-hay-tour.webp' };
  var BUDGETS = [
    { id: 'u10', name: 'Dưới 10 triệu', min: 0, max: 10e6 },
    { id: '10-40', name: '10 – 40 triệu', min: 10e6, max: 40e6 },
    { id: '40-100', name: '40 – 100 triệu', min: 40e6, max: 100e6 },
    { id: 'o100', name: 'Trên 100 triệu', min: 100e6, max: Infinity }
  ];
  var LENGTHS = [
    { id: 'short', name: 'Ngắn ngày (dưới 6 ngày)', min: 0, max: 5 },
    { id: 'mid', name: '6 – 10 ngày', min: 6, max: 10 },
    { id: 'long', name: 'Trên 10 ngày', min: 11, max: 99 }
  ];

  /* ===== Biểu tượng SVG (không dùng emoji) ===== */
  var P = {
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    chev: '<path d="m6 9 6 6 6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    hotel: '<path d="M3 21V7l9-4 9 4v14"/><path d="M9 21v-6h6v6M8 10h.01M12 10h.01M16 10h.01"/>',
    print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    book: '<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>',
    find: '<circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.6-4.6"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>'
  };
  function icon(n, cls) { return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>'; }

  /* ===== Tiện ích ===== */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function tel(p) { return 'tel:' + p.replace(/\D/g, ''); }
  function qs(k) { return new URLSearchParams(window.__Q || '').get(k); }
  // Trang riêng của từng tour/bài (thư mục trang/) ghi sẵn mã ở <body data-id>
  function pageId(k) { return document.body.dataset.id || qs(k); }
  /* Link gọn: tour.html?id=nam-cuc -> tour-nam-cuc, visa.html -> visa (bảng địa chỉ ở data/links.js).
     Mở file trực tiếp trên máy thì giữ link .html vì không có máy chủ dịch địa chỉ. */
  var GON = false, LINK = window.HT_LINK || { tour: {}, bai: {}, visa: {} };
  function gon(u) {
    var m = GON && String(u).match(/^([\w-]+)\.html(\?[^#]*)?(#.*)?$/); if (!m) return u;
    var b = m[1], q = m[2] || '', h = m[3] || '', loai = { tour: 'tour', 'bai-viet': 'bai', visa: 'visa' }[b], x = q.match(/^\?(?:id|nuoc)=([\w-]+)$/);
    if (loai && x) return LINK[loai][x[1]] ? LINK[loai][x[1]] + h : u;
    if (b === 'tour' || b === 'bai-viet') return u;
    return (b === 'index' ? './' : b) + q + h;
  }
  function gonAll(root) {
    if (root.nodeType !== 1) return;
    (root.matches('a[href]') ? [root] : []).concat($$('a[href]', root)).forEach(function (a) { var h = a.getAttribute('href'), g = gon(h); if (g !== h) a.setAttribute('href', g); });
  }
  function initLinks() {
    if (!GON) return;
    gonAll(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(gonAll); }); }).observe(document.body, { childList: true, subtree: true });
  }
  // Ai mở địa chỉ kiểu cũ thì thanh địa chỉ đổi sang link gọn (chạy sau khi dựng xong trang)
  function tidyAddress() {
    var p = location.pathname.split('/').pop() + location.search + location.hash, g = gon(p);
    if (p && g !== p) window.__stay(g);
  }
  function fold(s) { return String(s || '').toLocaleLowerCase('vi').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); }
  function uniq(a) { var s = {}; return a.filter(function (x) { if (!x || s[x]) return false; s[x] = 1; return true; }); }
  var TODAY = new Date(); TODAY.setHours(0, 0, 0, 0);
  var MONTHS = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
  function pad(n) { return ('0' + n).slice(-2); }
  function fmtDate(d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function fmtRange(a, b) {
    if (!b || +a === +b) return fmtDate(a);
    if (a.getFullYear() === b.getFullYear()) return (a.getMonth() === b.getMonth() ? pad(a.getDate()) : pad(a.getDate()) + '/' + pad(a.getMonth() + 1)) + ' – ' + fmtDate(b);
    return fmtDate(a) + ' – ' + fmtDate(b);
  }
  function monthKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function monthLabel(k) { var a = k.split('-'); return MONTHS[+a[1] - 1] + ' / ' + a[0]; }
  function iso(s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function num(s) { var n = parseInt(String(s || '').replace(/[^\d]/g, ''), 10); return n > 100000 ? n : 0; }
  function money(n) { return n ? n.toLocaleString('vi-VN') + ' đ' : 'Liên hệ'; }
  function titleCase(s) {
    // Tiêu đề trên web cũ viết HOA toàn bộ → chuyển về dạng dễ đọc
    return s.toLocaleLowerCase('vi').replace(/(?<=^|[\s\-–(:\/])\S/g, function (b) { return b.toLocaleUpperCase('vi'); })
      .replace(/(\d+)n(\d+)([đd])/gi, function (m, a, b, c) { return a + 'N' + b + c.toUpperCase(); })
      .replace(/\bTp\.?\s?Hcm\b/gi, 'TP.HCM').replace(/\bno shopping\b/gi, 'No Shopping').replace(/\b5\*/g, '5*');
  }
  function shortTitle(s) {
    // Theo cách đặt tên của bản nháp: bỏ "Tour du lịch", bỏ mã ngày (đã có ở mục thời lượng)
    return titleCase(s).replace(/^Tour\s+(Du\s+Lịch\s+)?/i, '').replace(/\s*[-–]?\s*\(?\d+N\d+[ĐD]\)?\s*/g, ' ')
      .replace(/\s+:/g, ':').replace(/\s{2,}/g, ' ').replace(/[\s\-–:]+$/, '').trim();
  }

  /* ===== Chuẩn hóa ngày khởi hành ===== */
  function parseDepRange(s) {
    s = String(s || '').replace(/[–\u2014]/g, '-');
    var m = s.match(/(\d{1,2})(?:\/(\d{1,2}))?(?:\/(\d{4}))?\s*-\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) {
      var y2 = +m[6], mo2 = +m[5], mo1 = m[2] ? +m[2] : mo2, y1 = m[3] ? +m[3] : (mo1 > mo2 ? y2 - 1 : y2);
      return { start: new Date(y1, mo1 - 1, +m[1]), end: new Date(y2, mo2 - 1, +m[4]) };
    }
    m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    return m ? { start: new Date(+m[3], +m[2] - 1, +m[1]), end: null } : null;
  }
  function parseOldDates(t) {
    var text = (t.dep || '').replace(/[–\u2014]/g, '-'), out = [];
    if (!text) return out;
    var yearM = text.match(/20\d\d/) || (t.title || '').match(/20\d\d/), defYear = yearM ? +yearM[0] : null;
    text = text.replace(/(?<![\d\/])(\d{1,2})\s*-\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/g, function (m, a, b, mo, y) { return a + '/' + mo + '/' + y; });
    text = text.replace(/(\d{1,2}\/\d{1,2})(\/\d{4})?\s*-\s*\d{1,2}\/\d{1,2}(\/\d{4})?/g, function (m, a, y1, y2) { return a + (y1 || y2 || ''); });
    var re = /(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?/g, m;
    while ((m = re.exec(text))) {
      var d = +m[1], mo = +m[2], y = m[3] ? +m[3] : defYear;
      if (mo < 1 || mo > 12 || d < 1 || d > 31) continue;
      if (!y) { y = TODAY.getFullYear(); if (new Date(y, mo - 1, d) < TODAY) y++; }
      out.push({ start: new Date(y, mo - 1, d), end: null, price: 0, state: 'Khởi hành dự kiến' });
    }
    return out;
  }

  /* ===== Gộp dữ liệu tour ===== */
  var OLD = window.TOURS || [], DT = window.DRAFT_TOURS || [], DROWS = window.DRAFT_DEPARTURES || [];
  // Dữ liệu xuất từ PowerShell: danh sách 1 phần tử có thể bị ghi thành chuỗi/đối tượng đơn → đưa về mảng
  function A(x) { return (Array.isArray(x) ? x : [x]).filter(function (v) { return v != null && v !== '' && !(typeof v === 'object' && !Object.keys(v).length); }); }
  var ARR_KEYS = ['inc', 'exc', 'spots', 'gallery', 'days', 'ps', 'imgs', 'facts', 'deps', 'articles', 'blocks', 'relTours', 'relArticles', 'hl', 'nhan'];
  function normalize(o) { if (o && typeof o === 'object') ARR_KEYS.forEach(function (k) { if (k in o) o[k] = A(o[k]); }); A(o && o.days).forEach(normalize); return o; }
  DT = A(DT).map(normalize); OLD = A(OLD).map(normalize); DROWS = A(DROWS);
  (window.ARTICLES = A(window.ARTICLES).map(normalize));
  if (window.PAGES) Object.keys(window.PAGES).forEach(function (k) { normalize(window.PAGES[k]); });
  var OLD_BY = {}; OLD.forEach(function (o) { OLD_BY[o.slug] = o; });
  var OLD_FOR = {}; Object.keys(SAME).forEach(function (k) { OLD_FOR[SAME[k]] = OLD_BY[k]; });
  var EXTRA_ROWS = [];

  function oldItinerary(o) {
    return (o.days || []).map(function (d) {
      var nm = d.h.match(/^NGÀY\s*([\d\s–\-:]+?)\s*:?\s*(?=[^\d\s:–-]|$)/i);
      return { n: nm ? 'Ngày ' + nm[1].replace(/[\s:]+$/, '') : '', h: titleCase(d.h.replace(/^NGÀY\s*[\d\s–\-]+\s*:?\s*/i, '')), meals: d.meals || '', ps: A(d.d), imgs: [] };
    });
  }
  function routeFromDays(days) {
    var stops = [];
    days.forEach(function (d) { d.h.split(/\s+[–\-\u2014]\s+|\s*→\s*/).forEach(function (s) { s = s.replace(/\(.*?\)/g, '').trim(); if (s && s.length < 28 && !/^(Về|Ngày|Tự do)/i.test(s)) stops.push(s); }); });
    var seen = {}; stops = stops.map(function (s) { return /[a-zà-ỹ]/.test(s) ? s : titleCase(s); }).filter(function (s) { var k = fold(s); if (seen[k]) return false; seen[k] = 1; return true; });
    stops = uniq(stops.map(function (s) { return s.replace(/^Tp\.?\s?(Hồ Chí Minh|Hcm)$/i, 'TP.HCM').replace(/^TP\.?\s?Hồ Chí Minh$/i, 'TP.HCM'); }));
    return stops.filter(function (s) { return !/^(TP\.HCM|Hà Nội|Sân bay)/i.test(s) || stops.length < 4; }).slice(0, 9);
  }
  function cleanDay(d) {
    var ps = (d.ps || []).slice(), meals = '';
    if (ps.length && /^\((ăn|bữa|ăn sáng)[^)]*\)$/i.test(ps[0])) meals = ps.shift().replace(/^\(|\)$/g, '');
    var nm = (d.n || '').match(/(\d+)/);
    return { n: nm ? 'Ngày ' + pad(+nm[1]) : '', h: /[a-zà-ỹ]/.test(d.h) ? d.h : titleCase(d.h), meals: meals, ps: ps, imgs: d.imgs || [] };
  }

  var TOURS = [];
  DT.forEach(function (d) {
    var o = OLD_FOR[d.slug];
    var facts = {}; (d.facts || []).forEach(function (f) { facts[f.k] = f.v; });
    var deps = DROWS.filter(function (r) { return r.link === 'tour/' + d.slug + '.html'; }).map(function (r) {
      return { start: iso(r.a), end: iso(r.b), price: r.price || 0, state: r.state || '', ask: !r.price };
    });
    (d.deps || []).forEach(function (x) {
      var r = parseDepRange(x.d); if (!r) return;
      var have = deps.filter(function (y) { return +y.start === +r.start; })[0];
      if (have) { if (!have.price) have.price = num(x.p); return; }
      deps.push({ start: r.start, end: r.end, price: num(x.p), state: '' });
    });
    var days = (d.days || []).map(cleanDay);
    if (o) {
      var od = oldItinerary(o);
      if (!days.length) days = od;
      else days.forEach(function (x, i) { var len = x.ps.join(' ').length; if (len < 320 && od[i] && od[i].ps[0] && od[i].ps[0].length > len + 60) x.more = od[i].ps[0]; if (!x.meals && od[i]) x.meals = od[i].meals; });
    }
    var dm = (facts['Thời lượng'] || d.kicker || '').match(/(\d+)\s*ngày/i) || (o && (o.time || '').match(/(\d+)\s*ngày/i));
    var genericInc = !(d.inc || []).length || /^Đối chiếu|^Liên hệ/.test((d.inc || [])[0]);
    var route = d.route && !/bản đồ/i.test(d.route) ? d.route.split(/\s*(?:→|·)\s*/).filter(function (s) { return s && s.length < 40; }) : (d.spots || []);
    var oldHl = o ? (o.hl || []).filter(function (x) { return !/^NGÀY\s*\d/i.test(x) && x.length > 12; }) : [];
    TOURS.push({
      id: d.slug, draft: true, alias: o ? o.slug : '', src: o ? o.src : '',
      title: TITLE_FIX[d.slug] || d.title, country: d.dest || (o && o.country) || '', region: REGION_OVERRIDE[d.slug] || DRAFT_REGION[d.region] || (o && o.region) || 'chau-a',
      rare: !!d.rare, intro: d.intro || d.why || oldHl[0] || '', chip: d.chip || '',
      cover: COVER_FIX[d.slug] || d.cover || d.thumb || ((d.gallery || [])[0] || {}).src || (o && o.og), thumb: d.thumb || d.cover || ((d.gallery || [])[0] || {}).src || (o && o.og),
      days: dm ? +dm[1] : 0, time: facts['Thời lượng'] && facts['Thời lượng'] !== 'Liên hệ' ? facts['Thời lượng'] : (o ? o.time : ''),
      hotel: facts['Tiêu chuẩn khách sạn'] && facts['Tiêu chuẩn khách sạn'] !== 'Liên hệ' ? facts['Tiêu chuẩn khách sạn'] : '',
      listPrice: num(d.listPrice) || (o ? num(o.price) : 0), allDeps: deps, weekly: false, depText: '',
      spots: d.spots || [], route: route, highlights: d.intro || d.why ? oldHl : oldHl.slice(1),
      itinerary: days, inc: genericInc && o ? o.inc : d.inc, exc: (!(d.exc || []).length || /^Liên hệ/.test(d.exc[0])) && o ? o.exc : d.exc,
      genericInc: genericInc && !(o && o.inc.length), note: d.note || '',
      gallery: (d.gallery || []).length ? d.gallery : (o ? o.imgs.map(function (s) { return { src: s, cap: '' }; }) : []),
      articleIds: d.articles || []
    });
  });
  OLD.forEach(function (o) {
    if (SAME[o.slug] || o.region === 'trong-nuoc') return;   // Hay Tour không chạy tour trong nước
    var dm = (o.time || '').match(/(\d+)\s*ngày/i) || (o.title || '').match(/(\d+)N\d+[ĐD]/);
    var days = oldItinerary(o);
    var hl = (o.hl || []).filter(function (x) { return !/^NGÀY\s*\d/i.test(x) && x.length > 12; });
    TOURS.push({
      id: o.slug, alias: '', src: o.src, title: o.name || shortTitle(o.title), country: o.country, region: o.region, rare: false,
      intro: hl[0] || '', chip: '', cover: o.og || (o.imgs || [])[0] || 'assets/logo-512.png', thumb: o.og || (o.imgs || [])[0],
      days: dm ? +dm[1] : 0, time: o.time ? o.time.replace(/^./, function (c) { return c.toUpperCase(); }) : '', hotel: '',
      listPrice: num(o.price), allDeps: parseOldDates(o).map(function (x) { x.price = num(o.price); return x; }),
      weekly: /hàng tuần|trong tháng/i.test(o.dep || ''), depText: o.dep || '',
      spots: [], route: o.route && o.route.length ? o.route : routeFromDays(days), nhan: o.nhan || [], highlights: hl.slice(1), itinerary: days, inc: o.inc || [], exc: o.exc || [],
      genericInc: false, note: '', gallery: (o.imgs || []).map(function (s) { return { src: s, cap: '' }; }), articleIds: []
    });
  });
  // Lịch trong bảng tổng hợp chưa gắn trang tour
  // Tên trong bảng lịch (đã bỏ dấu) → tour tương ứng. Chỉ gắn khi chắc chắn cùng tuyến.
  var ROW_ALIAS = [
    [/^mien nam an do/, 'tour-dong-nam-an-do'], [/^thuong hai o tran hang chau/, 'thuong-hai-o-tran-hang-chau'],
    [/^con minh/, 'van-nam-8n7d'], [/^thanh do cuu trai cau/, 'thanh-do-cuu-trai-cau-8n7d'], [/^borobudur/, 'borobudur-5n4d'],
    [/^brunei$/, 'brunei-4n3d'], [/^vladivostok$/, 'vladivostok-10n9d'], [/^mong co$/, 'mong-co-9n8d'], [/^iraq$/, 'iraq-luong-ha'],
    [/^ai cap$/, 'ai-cap-song-nile'], [/^bangladesh$/, 'bangladesh-kolkata'], [/^kham pha nam cuc$/, 'nam-cuc'],
    [/^madagascar$/, 'madagascar-mauritius'], [/^new zealand bac dao$/, 'new-zealand-dao-bac-tet'], [/^nam my chile/, 'nam-my-18n17d']
  ];
  DROWS.forEach(function (r) {
    if (r.link || !r.a) return;
    var key = fold(r.n).trim(), hit = ROW_ALIAS.filter(function (x) { return x[0].test(key); })[0];
    var t = hit && TOURS.filter(function (x) { return x.id === hit[1]; })[0];
    var dep = { start: iso(r.a), end: iso(r.b), price: r.price || 0, state: r.state || '', ask: !r.price };
    r.n = r.n.replace('Liđếnbăng', 'Lebanon');
    if (t) { if (!t.allDeps.some(function (x) { return +x.start === +dep.start; })) t.allDeps.push(dep); }
    else EXTRA_ROWS.push({ name: r.n, days: r.days, dep: dep });
  });
  // Đọc được Google Sheet thì lịch, giá, ẩn/hiện tour lấy hoàn toàn từ Sheet
  var SHEET = window.HT_LICH;
  if (SHEET) {
    TOURS = TOURS.filter(function (t) { return !(SHEET.tours[t.id] && SHEET.tours[t.id].hide); });
    EXTRA_ROWS = [];
    var HAS = {};
    TOURS.forEach(function (t) { HAS[t.id] = t; t.allDeps = []; t.weekly = false; t.depText = ''; if (SHEET.tours[t.id]) t.listPrice = SHEET.tours[t.id].price; });
    SHEET.deps.forEach(function (r) {
      var dep = { start: iso(r.a), end: iso(r.b), price: r.price, state: r.state, ask: !r.price };
      if (r.id) { if (HAS[r.id]) HAS[r.id].allDeps.push(dep); }
      else EXTRA_ROWS.push({ name: r.name, days: dep.end ? Math.round((dep.end - dep.start) / 864e5) + 1 : 0, dep: dep });
    });
  }
  TOURS.forEach(function (t) {
    t.allDeps = t.allDeps.filter(function (x) { return x.start; }).sort(function (a, b) { return a.start - b.start; });
    t.deps = t.allDeps.filter(function (x) { return x.start >= TODAY; });
    var prices = t.deps.map(function (x) { return x.price; }).filter(Boolean);
    t.price = prices.length ? Math.min.apply(null, prices) : t.listPrice;
    t.open = t.deps.filter(function (x) { return !/đủ đoàn|hết chỗ/i.test(x.state); });
  });
  var BY = {}; TOURS.forEach(function (t) { BY[t.id] = t; if (t.alias) BY[t.alias] = t; });
  function byId(id) { return BY[id] || null; }

  /* ===== Tìm kiếm chịu lỗi chính tả (giống "Có phải bạn muốn tìm…" của Google) ===== */
  // Tên tiếng Anh / cách gõ quen → tên tiếng Việt dùng trên web
  var ALIAS = {
    'japan': 'Nhật Bản', 'nhat': 'Nhật Bản', 'china': 'Trung Quốc', 'tq': 'Trung Quốc', 'egypt': 'Ai Cập', 'korea': 'Hàn Quốc',
    'antarctica': 'Nam Cực', 'nam cuc': 'Nam Cực', 'india': 'Ấn Độ', 'spain': 'Tây Ban Nha', 'france': 'Pháp', 'russia': 'Nga',
    'mongolia': 'Mông Cổ', 'myanmar': 'Myanmar', 'burma': 'Myanmar', 'lao': 'Lào', 'laos': 'Lào', 'indo': 'Indonesia', 'bali': 'Indonesia',
    'nz': 'New Zealand', 'new zealand': 'New Zealand', 'tan tay lan': 'New Zealand', 'sri lanka': 'Sri Lanka', 'srilanka': 'Sri Lanka',
    'bulgari': 'Bulgaria', 'kazakhstan': 'Trung Á', 'uzbekistan': 'Trung Á', 'silk road': 'Con đường Tơ Lụa', 'europe': 'Châu Âu',
    'cap nhi tan': 'Cáp Nhĩ Tân', 'harbin': 'Cáp Nhĩ Tân', 'shanghai': 'Thượng Hải',
    'van nam': 'Vân Nam', 'yunnan': 'Vân Nam', 'kolkata': 'Kolkata', 'calcutta': 'Kolkata', 'borneo': 'Sabah', 'kinabalu': 'Kota Kinabalu'
  };
  function words(s) { return fold(s).replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean); }
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i]; var best = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev2[j - 2] + 1); // gõ đảo chữ
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      var prev2 = prev; prev = cur;
    }
    return prev[b.length];
  }
  function tol(w) { return w.length <= 3 ? 0 : w.length <= 5 ? 1 : 2; }
  // Điểm khớp của một từ khách gõ với danh sách từ của văn bản
  function wordScore(q, tw) {
    var best = 0;
    for (var i = 0; i < tw.length; i++) {
      var w = tw[i], two = w + (tw[i + 1] || ''), s = 0;
      if (w === q) s = 3;
      else if (q.length >= 2 && w.indexOf(q) === 0) s = 2.6;
      else if (q.length >= 4 && two === q) s = 2.8;                       // "nhatban" = "nhat ban"
      else { var d = lev(q, w, tol(q)); if (d <= tol(q)) s = 2.2 - d * .6; else if (q.length >= 5) { d = lev(q, two, 2); if (d <= 2) s = 2 - d * .5; } }
      if (q.length >= 4 && w.length > q.length && lev(q, w.slice(0, q.length), 1) <= 1 && s < 1.5) s = 1.5;   // đang gõ dở, có lỗi
      if (s > best) best = s;
    }
    return best;
  }
  function textScore(qw, text) {
    var tw = words(text);
    if (qw.length === 1) return wordScore(qw[0], tw);
    // Nhiều chữ: so cả cụm liền nhau ("nhat ban" ≠ "tay ban nha")
    var q = qw.join(' '), qn = qw.join(''), best = 0, max = q.length <= 9 ? 1 : q.length <= 14 ? 2 : 3;
    for (var n = Math.max(1, qw.length - 1); n <= qw.length + 1; n++) {
      for (var i = 0; i + n <= tw.length; i++) {
        var win = tw.slice(i, i + n), w = win.join(' '), s = 0;
        if (w === q) s = 3;
        else if (w.indexOf(q) === 0 || win.join('') === qn) s = 2.7;
        else { var d = Math.min(lev(q, w, max), lev(qn, win.join(''), max)); if (d <= max) s = 2.3 - d * .45; }
        if (s > best) best = s;
      }
    }
    if (!best && qw[qw.length - 1].length <= 3) {   // đang gõ dở chữ cuối: "nhat b"
      var head = qw.slice(0, -1).join(' ');
      for (var j = 0; j + qw.length <= tw.length; j++) if (tw.slice(j, j + qw.length - 1).join(' ') === head && tw[j + qw.length - 1].indexOf(qw[qw.length - 1]) === 0) best = 2.5;
    }
    return best;
  }
  function expandQuery(q) {
    var f = fold(q).trim(), out = [q];
    Object.keys(ALIAS).forEach(function (k) { if (f === k || (k.length >= 4 && f.indexOf(k) >= 0)) out.push(ALIAS[k]); });
    return out;
  }
  function tourScore(t, q) {
    var best = 0, f = fold(q).trim();
    if (!f) return 0;
    expandQuery(q).forEach(function (qq) {
      var qw = words(qq), ff = fold(qq);
      // Tên ngắn (Nga, Lào, Ý) phải khớp cả chữ, không tính "ngắm", "ngày"
      var hit = function (s) { return ff.length <= 3 ? (' ' + words(s).join(' ') + ' ').indexOf(' ' + ff.trim() + ' ') >= 0 : fold(s).indexOf(ff) >= 0; };
      if (hit(t.country)) best = Math.max(best, 5);
      if (hit(t.title + ' ' + t.route.join(' ') + ' ' + t.spots.join(' '))) best = Math.max(best, 4);
      best = Math.max(best, textScore(qw, t.country) + .3, textScore(qw, t.title), textScore(qw, t.route.concat(t.spots).join(' ')) - .2);
    });
    return best;
  }
  function searchTours(q) {
    return TOURS.map(function (t) { return { t: t, s: tourScore(t, q) }; }).filter(function (x) { return x.s >= 1.2; })
      .sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.t; });
  }
  // Danh sách "nơi đến" để gợi ý: nước, điểm dừng, vùng
  var PLACES = (function () {
    var m = {};
    function add(name, t) { name = String(name || '').trim(); if (!name || name.length > 30) return; var k = fold(name); (m[k] = m[k] || { name: name, ids: {} }).ids[t.id] = 1; }
    var PTS = window.TOUR_POINTS || {};
    TOURS.forEach(function (t) {
      t.country.split(/\s*[,–\-&·\/]\s*/).forEach(function (c) { add(c.replace(/^Châu Nam Cực$/, 'Nam Cực'), t); });
      if (t.draft) t.route.concat(t.spots).forEach(function (s) { add(s, t); });
      A(PTS[t.id]).forEach(function (p) { if (Array.isArray(p)) add(p[0], t); });
    });
    return Object.keys(m).map(function (k) { return { name: m[k].name, n: Object.keys(m[k].ids).length }; });
  })();
  function suggest(q) {
    var f = fold(q).trim(); if (f.length < 2) return { places: [], tours: [] };
    var places = [];
    expandQuery(q).forEach(function (qq) {
      var qw = words(qq);
      PLACES.forEach(function (p) { var s = fold(p.name).indexOf(fold(qq)) === 0 ? 4 : textScore(qw, p.name); if (s >= 1.2) places.push({ p: p, s: s + p.n * .05 }); });
    });
    var seen = {};
    places = places.sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.p; }).filter(function (p) { if (seen[p.name]) return false; seen[p.name] = 1; return true; }).slice(0, 3);
    return { places: places, tours: searchTours(q).slice(0, 5) };
  }
  // "Có phải Quý khách muốn tìm…": nơi đến gần nhất khi khách gõ sai
  function didYouMean(q) {
    var s = suggest(q), f = fold(q).trim();
    var p = s.places.filter(function (x) { return fold(x.name) !== f; })[0];
    return p ? p.name : '';
  }
  function attachSuggest(input, opts) {
    opts = opts || {};
    var box = document.createElement('div'), id = input.id + '-list', items = [], active = -1, tmr;
    box.className = 'suggest'; box.id = id; box.setAttribute('role', 'listbox'); box.hidden = true;
    input.parentNode.appendChild(box);
    input.setAttribute('role', 'combobox'); input.setAttribute('aria-autocomplete', 'list'); input.setAttribute('aria-expanded', 'false'); input.setAttribute('aria-controls', id);
    function close() { box.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); active = -1; }
    function go(it) {
      if (it.place && opts.onPlace) { input.value = it.place; close(); opts.onPlace(it.place); return; }
      window.__go(it.href);
    }
    function render() {
      var q = input.value, r = suggest(q);
      items = r.places.map(function (p) { return { place: p.name, href: 'tours.html?q=' + encodeURIComponent(p.name), html: icon('pin') + '<span><b>' + esc(p.name) + '</b><small>' + p.n + ' tour</small></span>' }; })
        .concat(r.tours.map(function (t) { return { href: 'tour.html?id=' + t.id, html: '<img src="' + esc(t.thumb || t.cover || '') + '" alt="" referrerpolicy="no-referrer"><span><b>' + esc(t.title) + '</b><small>' + esc([t.time, t.price ? 'từ ' + money(t.price) : ''].filter(Boolean).join(' · ')) + '</small></span>' }; }));
      if (!items.length) {
        if (fold(q).trim().length < 2) return close();
        box.innerHTML = '<p class="sg-empty">Chưa thấy tour khớp "' + esc(q) + '". Gọi <a href="' + tel(CONFIG.hotline) + '">' + CONFIG.hotline + '</a> để Hay Tour tư vấn.</p>';
      } else {
        var dym = didYouMean(q), exact = TOURS.some(function (t) { return fold(t.title + ' ' + t.country + ' ' + t.route.join(' ')).indexOf(fold(q).trim()) >= 0; });
        box.innerHTML = (dym && !exact ? '<p class="sg-dym">Có phải Quý khách muốn tìm: <b>' + esc(dym) + '</b>?</p>' : '') +
          items.map(function (it, i) { return '<a role="option" id="' + id + '-' + i + '" class="sg-item' + (it.place ? ' place' : '') + '" href="' + it.href + '" data-i="' + i + '">' + it.html + '</a>'; }).join('');
      }
      box.hidden = false; input.setAttribute('aria-expanded', 'true'); active = -1;
    }
    function mark(i) {
      var els = $$('.sg-item', box); if (!els.length) return;
      active = (i + els.length) % els.length;
      els.forEach(function (e, j) { e.classList.toggle('on', j === active); e.setAttribute('aria-selected', j === active); });
      input.setAttribute('aria-activedescendant', els[active].id);
    }
    input.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(render, 120); });
    input.addEventListener('focus', function () { if (input.value.trim().length >= 2) render(); });
    input.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); mark(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); mark(active - 1); }
      else if (e.key === 'Escape') close();
      else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); go(items[active]); }
      else if (e.key === 'Enter') close();
    });
    box.addEventListener('click', function (e) {
      var a = e.target.closest('.sg-item'); if (!a) return;
      var it = items[+a.dataset.i]; if (it.place && opts.onPlace) { e.preventDefault(); go(it); }
    });
    document.addEventListener('click', function (e) { if (!box.contains(e.target) && e.target !== input) close(); });
  }

  /* ===== Bài viết ===== */
  var JUNK = /^(Đọc thêm trên HAY TOUR|Mọi chi tiết xin|CÔNG TY TNHH|Địa chỉ\s*:|_{3,}|Hẹn gặp lại Quý khách|HAY Tour xin gửi lời|HAYTOUR\s*-)/i;
  var SIGN = /^(Trương Trần|Trường Trần|Truong Tran|TRẦN VĂN TRƯỜNG|Trần Văn Trường|Thiên Thiên)\b/i;
  var ARTICLES = (window.ARTICLES || []).map(function (a) {
    var blocks = (a.blocks || []).slice(), author = a.author;
    while (blocks.length) {
      var last = blocks[blocks.length - 1];
      if (last.t === 'img') break;
      var x = last.x || '';
      if (JUNK.test(x) || /(\d{3,4}[\s.]?\d{3}[\s.]?\d{3})|@haytour/i.test(x) && x.length < 140) { blocks.pop(); continue; }
      if (SIGN.test(x) && x.length < 50) { if (!author || author === 'HAY TOUR') author = x.replace(/[\s\-–!]*hay\s*tour!?$/i, '').replace(/!$/, '').trim(); blocks.pop(); continue; }
      break;
    }
    blocks = blocks.filter(function (b) { return !(b.t === 'p' && JUNK.test(b.x)); });
    if (author && /^TRẦN VĂN TRƯỜNG$/.test(author)) author = 'Trần Văn Trường';
    if (author && /^(Truong Tran|Trường Trần)$/i.test(author)) author = 'Trương Trần';
    var eb = (a.eyebrow || '').split('·').map(function (s) { return s.trim(); });
    var dm = (a.date || '').match(/^(\d{4})-(\d{2})-(\d{2})/), de = (a.eyebrow || '').match(/(\d{2})\/(\d{2})\/(\d{4})/);
    var date = dm ? new Date(+dm[1], +dm[2] - 1, +dm[3]) : de ? new Date(+de[3], +de[2] - 1, +de[1]) : null;
    var firstP = blocks.filter(function (b) { return b.t === 'p'; })[0];
    var cover = a.cover && a.cover.src ? a.cover : blocks.filter(function (b) { return b.t === 'img'; })[0];
    return {
      id: a.slug, title: a.title, place: eb[0] || '', kind: /Tìm hiểu/i.test(a.eyebrow) ? 'Tìm hiểu điểm đến' : 'Nhật ký hành trình',
      author: author || 'HAY TOUR', date: date, excerpt: (a.excerpt || '').replace(/^“|”$/g, '') || a.lead || (firstP ? firstP.x.slice(0, 170) + (firstP.x.length > 170 ? '…' : '') : ''),
      quote: a.excerpt || '', cover: cover, blocks: blocks, relTours: a.relTours || [], relArticles: a.relArticles || []
    };
  }).sort(function (a, b) { return (b.date || 0) - (a.date || 0); });
  var ART = {}; ARTICLES.forEach(function (a) { ART[a.id] = a; });
  function articlesForTour(t) {
    return uniq((t.articleIds || []).concat(ARTICLES.filter(function (a) { return a.relTours.indexOf(t.id) >= 0; }).map(function (a) { return a.id; }))).map(function (id) { return ART[id]; }).filter(Boolean);
  }

  /* ===== Tìm kiếm chung: tour, bài viết, visa, trang thông tin ===== */
  var SITE_PAGES = [
    { href: 'lich-khoi-hanh.html', t: 'Lịch khởi hành', d: 'Ngày đi, giá và tình trạng chỗ theo từng tháng', k: 'lịch khởi hành ngày đi giá tour' },
    { href: 'cam-nang.html', t: 'Cẩm nang Nam Cực', d: 'Hành lý, tàu, say sóng, bảo hiểm, Wi-Fi', k: 'cẩm nang nam cực hành lý tàu say sóng bảo hiểm wifi' },
    { href: 'visa.html', t: 'Hướng dẫn visa', d: 'Giấy tờ cần chuẩn bị theo từng nước', k: 'visa thị thực hộ chiếu giấy tờ' },
    { href: 've-hay-tour.html', t: 'Về Hay Tour', d: 'Câu chuyện và hồ sơ công ty', k: 'về hay tour giới thiệu công ty hồ sơ đội ngũ người dẫn đường thư ngỏ' },
    { href: 've-hay-tour.html#lien-he', t: 'Liên hệ', d: 'Số điện thoại, địa chỉ, gửi yêu cầu', k: 'liên hệ địa chỉ số điện thoại hotline văn phòng' }
  ];
  function artText(a) { return a.ft || (a.ft = ' ' + words(a.title + ' ' + a.place + ' ' + a.excerpt + ' ' + a.blocks.map(function (b) { return b.x || b.cap || ''; }).join(' ')).join(' ') + ' '); }
  function searchArticles(q) {
    return ARTICLES.map(function (a) {
      var s = 0;
      expandQuery(q).forEach(function (qq) {
        var qw = words(qq); if (!qw.length) return;
        s = Math.max(s, textScore(qw, a.title), textScore(qw, a.place) + .2);
        // Trong nội dung bài: chữ ngắn không dấu dễ trùng nghĩa khác (nga/ngã) nên bỏ qua
        if (s < 1.3 && (qw.length > 1 || qw[0].length >= 5) && artText(a).indexOf(' ' + qw.join(' ') + ' ') >= 0) s = 1.3;
      });
      return { a: a, s: s };
    }).filter(function (x) { return x.s >= 1.2; }).sort(function (x, y) { return y.s - x.s; }).map(function (x) { return x.a; });
  }
  function searchVisa(q) {
    return A(window.VISA).map(function (v) {
      var n = v.title.replace(/^Visa\s+/, ''), s = 0;
      expandQuery(q).forEach(function (qq) { var qw = words(qq); if (qw.length) s = Math.max(s, textScore(qw, n)); });
      return { v: v, n: n, s: s };
    }).filter(function (x) { return x.s >= 1.6; }).sort(function (x, y) { return y.s - x.s; });
  }
  function searchAll(q) {
    // "visa nhật", "bài viết ai cập", "tour nga": bỏ từ chỉ loại, chỉ so phần còn lại
    var f = words(q).join(' '), kind = /\b(visa|thi thuc)\b/.test(f) ? 'visa' : /\b(bai viet|nhat ky|bai)\b/.test(f) ? 'art' : '';
    var core = words(q).join(' ').replace(/\b(visa|thi thuc|xin|lam|bai viet|nhat ky hanh trinh|nhat ky|tour|du lich)\b/g, ' ').replace(/\s+/g, ' ').trim();
    var use = core && core !== f ? core : q, only = !core;
    if (ALIAS[core]) use = ALIAS[core];   // gõ tắt: nhật, tq, japan
    var r = { kind: kind, places: [], tours: [], arts: [], visa: [], pages: [], deps: [] };
    if (only) {
      if (kind === 'visa') r.visa = A(window.VISA).map(function (v) { return { v: v, n: v.title.replace(/^Visa\s+/, '') }; });
      else if (kind === 'art') r.arts = ARTICLES.slice();
      else r.tours = TOURS.slice();
    } else {
      r.places = suggest(use).places; r.tours = searchTours(use); r.arts = searchArticles(use); r.visa = searchVisa(use);
    }
    // Đợt đi có trong lịch nhưng chưa có trang tour riêng
    if (!only) r.deps = EXTRA_ROWS.filter(function (x) { return x.dep.start >= TODAY && textScore(words(use), x.name) >= 1.6; }).sort(function (a, b) { return a.dep.start - b.dep.start; });
    r.core = use;
    r.pages = SITE_PAGES.filter(function (p) { return f.length >= 4 && (' ' + fold(p.k)).indexOf(' ' + f) >= 0; });
    return r;
  }
  function initSearch() {
    document.body.insertAdjacentHTML('beforeend', '<dialog id="finder" aria-label="Tìm kiếm trên web Hay Tour"><div class="fd-head">' +
      '<form class="fd-form" role="search"><label class="sr-only" for="fd-q">Nhập nơi đến, tên tour hoặc bài viết</label>' + icon('find') +
      '<input id="fd-q" type="search" placeholder="Gõ nơi đến, ví dụ: Nhật Bản" autocomplete="off" enterkeyhint="search"></form>' +
      '<button type="button" class="fd-close">' + icon('x') + 'Đóng</button></div><p class="sr-only" role="status" id="fd-status"></p><div class="fd-body" id="fd-body"></div></dialog>');
    var dlg = $('#finder'), input = $('#fd-q'), body = $('#fd-body'), open = {}, tmr;
    function tourRow(t) { return '<a class="sg-item" href="tour.html?id=' + t.id + '"><img src="' + esc(t.thumb || t.cover || '') + '" alt="" referrerpolicy="no-referrer"><span><b>' + esc(t.title) + '</b><small>' + esc([t.time, t.price ? 'từ ' + money(t.price) : 'Giá: liên hệ'].filter(Boolean).join(' · ')) + '</small></span></a>'; }
    function artRow(a) { return '<a class="sg-item" href="bai-viet.html?id=' + a.id + '">' + (a.cover && a.cover.src ? '<img src="' + esc(a.cover.src) + '" alt="" referrerpolicy="no-referrer">' : icon('book')) + '<span><b>' + esc(a.title) + '</b><small>' + esc([a.place, a.author].filter(Boolean).join(' · ')) + '</small></span></a>'; }
    function visaRow(x) { return '<a class="sg-item" href="visa.html?nuoc=' + x.v.slug + '">' + icon('check') + '<span><b>Visa ' + esc(x.n) + '</b><small>Giấy tờ và cách nộp hồ sơ</small></span></a>'; }
    function pageRow(p) { return '<a class="sg-item" href="' + p.href + '">' + icon('right') + '<span><b>' + esc(p.t) + '</b><small>' + esc(p.d) + '</small></span></a>'; }
    function depRow(x) { return '<a class="sg-item" href="lich-khoi-hanh.html#m-' + monthKey(x.dep.start) + '">' + icon('cal') + '<span><b>' + esc(x.name) + '</b><small>' + fmtRange(x.dep.start, x.dep.end) + ' · ' + (x.dep.price ? money(x.dep.price) : 'Giá: liên hệ') + '</small></span></a>'; }
    function group(id, name, list, row, max) {
      if (!list.length) return '';
      var all = open[id] || list.length <= max + 1;
      return '<section class="fd-group"><h2>' + name + ' <span>' + list.length + '</span></h2>' + (all ? list : list.slice(0, max)).map(row).join('') +
        (all ? '' : '<button type="button" class="fd-more" data-more="' + id + '">Xem thêm ' + (list.length - max) + ' ' + name.toLowerCase() + '</button>') + '</section>';
    }
    function start() {
      var top = [].concat.apply([], REGIONS.map(function (r) { return destsOf(r.id); })).sort(function (a, b) { return b.n - a.n; }).slice(0, 8);
      body.innerHTML = '<section class="fd-group"><h2>Chọn nhanh nơi đến</h2><div class="chips">' + top.map(function (p) { return '<button type="button" class="chip" data-q="' + esc(p.name) + '">' + esc(p.name) + '</button>'; }).join('') + '</div></section>' +
        '<section class="fd-group"><h2>Xem nhanh</h2>' + SITE_PAGES.slice(0, 3).map(pageRow).join('') + '</section>';
      $('#fd-status').textContent = '';
    }
    function render() {
      var q = input.value.trim(); if (fold(q).length < 2) { start(); return; }
      var r = searchAll(q), n = r.tours.length + r.arts.length + r.visa.length + r.pages.length + r.deps.length;
      if (!n) {
        body.innerHTML = '<p class="fd-empty">Chưa thấy kết quả cho “' + esc(q) + '”. Quý khách thử gõ tên nước, hoặc gọi <a href="' + tel(CONFIG.hotline) + '">' + CONFIG.hotline + '</a> để Hay Tour tìm giúp.</p>';
      } else {
        var f = fold(r.core).trim(), exact = TOURS.some(function (t) { return fold(t.title + ' ' + t.country + ' ' + t.route.join(' ')).indexOf(f) >= 0; }) || r.arts.some(function (a) { return artText(a).indexOf(words(f).join(' ')) >= 0; }) || r.visa.some(function (x) { return fold(x.n).indexOf(f) >= 0; }) || r.deps.some(function (x) { return fold(x.name).indexOf(f) >= 0; });
        var dym = r.places.length && !exact && !r.pages.length ? r.places[0].name : '';
        var parts = { dep: group('dep', 'Lịch khởi hành khác', r.deps, depRow, 3), tour: group('tour', 'Tour', r.tours, tourRow, 5), art: group('art', 'Bài viết', r.arts, artRow, 4), visa: group('visa', 'Visa', r.visa, visaRow, 4), page: group('page', 'Trang thông tin', r.pages, pageRow, 4) };
        var order = r.kind === 'visa' ? ['visa', 'tour', 'dep', 'art', 'page'] : r.kind === 'art' ? ['art', 'tour', 'dep', 'visa', 'page'] : r.tours.length ? ['tour', 'dep', 'art', 'visa', 'page'] : ['dep', 'page', 'art', 'visa', 'tour'];
        body.innerHTML = (dym ? '<p class="fd-dym">Có phải Quý khách muốn tìm <button type="button" class="linkbtn" data-q="' + esc(dym) + '">' + esc(dym) + '</button>?</p>' : '') + order.map(function (k) { return parts[k]; }).join('');
      }
      $('#fd-status').textContent = n ? 'Có ' + n + ' kết quả' : 'Không có kết quả';
    }
    function show() {
      open = {}; input.value = ''; start(); dlg.showModal(); document.documentElement.classList.add('finding'); input.focus();
      if (!window.VISA && !$('#visa-js')) {   // hướng dẫn visa chỉ tải khi khách mở ô tìm
        var s = document.createElement('script'); s.id = 'visa-js'; s.src = 'data/visa.js'; s.onload = function () { if (dlg.open && input.value) render(); }; document.head.appendChild(s);
      }
    }
    $('.search-btn').addEventListener('click', show);
    input.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(function () { open = {}; render(); body.scrollTop = 0; }, 150); });
    $('.fd-form', dlg).addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(tmr); render(); if (matchMedia('(pointer: coarse)').matches) input.blur(); });
    dlg.addEventListener('close', function () { document.documentElement.classList.remove('finding'); });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('.fd-close') || e.target.closest('a[href]')) { dlg.close(); return; }
      var m = e.target.closest('[data-more]'), c = e.target.closest('[data-q]');
      if (m) { var at = $$('.sg-item', m.parentNode).length, id = m.dataset.more; open[id] = 1; var gi = $$('.fd-group', body).indexOf(m.parentNode); render(); var next = $$('.sg-item', $$('.fd-group', body)[gi])[at]; if (next) next.focus(); }
      if (c) { input.value = c.dataset.q; open = {}; render(); body.scrollTop = 0; input.focus(); }
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var els = $$('.sg-item', body), i = els.indexOf(document.activeElement); if (!els.length) return;
      e.preventDefault(); i += e.key === 'ArrowDown' ? 1 : -1;
      if (i < 0) input.focus(); else els[Math.min(i, els.length - 1)].focus();
    });
  }

  function depShort(t) {
    if (t.weekly) return t.depText.replace(/^./, function (c) { return c.toUpperCase(); });
    var ds = t.open && t.open.length ? t.open : t.deps; // ưu tiên các đợt còn nhận khách
    if (ds.length) return ds.slice(0, 2).map(function (x) { return fmtDate(x.start); }).join(' · ') + (ds.length > 2 ? ' và ' + (ds.length - 2) + ' đợt khác' : '');
    return 'Liên hệ để nhận lịch mới';
  }

  /* ===== Khung trang chung ===== */
  /* Đầu trang một hàng: logo, danh mục, gọi, cỡ chữ, tìm. Rê chuột (hoặc bấm mũi tên) là mở hộp danh mục. */
  var TEN_VISA = { 'nhat-ban': 'Nhật Bản', 'trung-quoc': 'Trung Quốc', 'han-quoc': 'Hàn Quốc', phap: 'Pháp', duc: 'Đức', y: 'Ý', 'bo-dao-nha': 'Bồ Đào Nha', 'thuy-dien': 'Thụy Điển', 'phan-lan': 'Phần Lan', anh: 'Anh', my: 'Mỹ', canada: 'Canada', argentina: 'Argentina', brazil: 'Brazil', uc: 'Úc', 'new-zealand': 'New Zealand', 'nam-phi': 'Nam Phi' };
  function header(active) {
    function dong(href, ten, them) { return '<li><a href="' + href + '"' + (them || '') + '>' + icon('right') + '<span>' + esc(ten) + '</span></a></li>'; }
    function cot(ten, ds, het) { return '<div class="mn-cot"><b>' + ten + '</b><ul>' + ds.join('') + (het ? '<li class="mn-het"><a href="' + het + '">Xem tất cả</a></li>' : '') + '</ul></div>'; }
    var theo = {}; REGIONS.forEach(function (r) { theo[r.id] = cot(r.name, destsOf(r.id).slice(0, r.id === 'chau-a' ? 12 : 5).map(function (d) { return dong('tours.html?q=' + encodeURIComponent(d.name), d.name); }), 'tours.html?region=' + r.id); });
    var hopTour = '<p class="mn-ten">Tour theo châu lục</p><div class="mn-luoi"><div class="mn-rong">' + theo['chau-a'] + '</div><div>' + theo['chau-au'] + '</div><div>' + theo['trung-dong-phi'] + '</div><div>' + theo['chau-my'] + theo['chau-dai-duong'] + '</div></div>' +
      '<div class="mn-chan"><a class="mn-nut" href="tours.html">Xem tất cả tour</a><a class="mn-nut vien" href="tours.html?style=doc-la">Tour độc lạ</a></div>';
    var thang = {}; TOURS.forEach(function (t) { t.open.forEach(function (d) { thang[monthKey(d.start)] = 1; }); });
    var hopLich = '<ul class="mn-doi">' + Object.keys(thang).sort().slice(0, 10).map(function (k) { return '<li><a href="lich-khoi-hanh.html#m-' + k + '">' + monthLabel(k) + '</a></li>'; }).join('') + '</ul><div class="mn-chan"><a class="mn-nut" href="lich-khoi-hanh.html">Xem toàn bộ lịch</a></div>';
    var hopBai = '<p class="mn-ten">Chuyện kể từ những chuyến đi</p><div class="mn-ba">' + ['tinh-yeu-tuoi-80-o-nam-cuc', 'noboribetsu-onsen-thien-thien', 'kristiansand-chuyen-bay-gio-moi-ke'].map(function (id) { return ART[id]; }).filter(Boolean).map(function (a) {
      return '<a class="mn-bai" href="bai-viet.html?id=' + a.id + '"><span>' + (a.cover && a.cover.src ? '<img alt="" referrerpolicy="no-referrer" data-menu="' + esc(a.cover.src) + '">' : '') + '</span><b>' + esc(a.title) + '</b></a>'; }).join('') + '</div><div class="mn-chan"><a class="mn-nut" href="nhat-ky.html">Đọc tất cả bài viết</a><a class="mn-nut vien" href="cam-nang.html">Cẩm nang Nam Cực</a></div>';
    var hopVisa = '<p class="mn-ten">Hướng dẫn visa</p><div class="mn-luoi">' + VISA_REGIONS.map(function (r) { return '<div>' + cot(r[0], r[1].map(function (s) { return dong('visa.html?nuoc=' + s, TEN_VISA[s] || s); })) + '</div>'; }).join('') + '</div><div class="mn-chan"><a class="mn-nut" href="visa.html">Xem tất cả hướng dẫn visa</a></div>';
    var hopVe = '<ul><li><a href="ve-hay-tour.html">Giới thiệu Hay Tour</a></li><li><a href="ve-hay-tour.html#team">Chuyên viên tư vấn</a></li><li><a href="ve-hay-tour.html#lien-he">Liên hệ, văn phòng</a></li><li><a href="' + CONFIG.zalo + '" target="_blank" rel="noopener">Nhắn Zalo</a></li><li><a href="' + CONFIG.facebook + '" target="_blank" rel="noopener">Facebook Hay Tour</a></li></ul>';
    var muc = [['tours.html', 'Tour', 'list', hopTour, 'to'], ['lich-khoi-hanh.html', 'Lịch khởi hành', 'sched', hopLich, 'vua'], ['nhat-ky.html', 'Nhật ký', 'journal', hopBai, 'to'], ['visa.html', 'Visa', 'visa', hopVisa, 'to'], ['ve-hay-tour.html', 'Về Hay Tour', 'about', hopVe, 'nho']];
    return '<a class="skip" href="#main">Bỏ qua, tới nội dung chính</a>' +
      '<header class="header mn"><div class="container">' +
      '<a class="brand" href="index.html"><img src="assets/logo-160.png" alt="" width="52" height="52"><span><b>HAY TOUR</b><small>Đi tour hay!</small></span></a>' +
      '<nav class="mn-nav" id="nav" aria-label="Menu chính">' + muc.map(function (m) {
        return '<div class="mn-muc ' + m[4] + '"><a class="mn-a" href="' + m[0] + '"' + (m[2] === active ? ' aria-current="page"' : '') + '>' + m[1] + '</a><button type="button" class="mn-mo" aria-expanded="false" aria-label="Mở danh mục ' + m[1] + '">' + icon('chev') + '</button><div class="mn-hop"><div>' + m[3] + '</div></div></div>';
      }).join('') + '</nav>' +
      '<a class="mn-goi" href="' + tel(CONFIG.hotline) + '">' + icon('phone') + '<span>' + CONFIG.hotline + '</span></a>' +
      '<div class="mn-muc nho mn-co"><button type="button" class="mn-mo" aria-expanded="false" aria-label="Đổi cỡ chữ">Aa</button><div class="mn-hop"><div><div class="textsize" role="group" aria-label="Cỡ chữ"><span>Cỡ chữ</span><button type="button" data-size="" aria-label="Chữ nhỏ">A</button><button type="button" data-size="text-md" aria-label="Chữ vừa" style="font-size:1.15em">A</button><button type="button" data-size="text-lg" aria-label="Chữ lớn" style="font-size:1.35em">A</button></div></div></div></div>' +
      '<button class="search-btn" type="button" aria-haspopup="dialog" aria-label="Tìm kiếm tour, bài viết, visa">' + icon('find') + '</button>' +
      '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">' + icon('menu', 'ico-md') + 'Menu</button>' +
      '</div></header>';
  }
  function initMenu() {
    var ds = $$('.mn-muc'), may = window.matchMedia('(min-width: 1081px) and (hover: hover)');
    function dat(m, on) { m.classList.toggle('mo-ra', on); $('.mn-mo', m).setAttribute('aria-expanded', on); if (on) $$('img[data-menu]', m).forEach(function (i) { var s = i.getAttribute('data-menu'); i.removeAttribute('data-menu'); i.src = s; }); }
    function dong(tru) { ds.forEach(function (m) { if (m !== tru) dat(m, false); }); }
    ds.forEach(function (m) {
      var hen;
      m.addEventListener('pointerenter', function (e) { if (!may.matches || e.pointerType !== 'mouse') return; clearTimeout(hen); dong(m); dat(m, true); });
      m.addEventListener('pointerleave', function (e) { if (!may.matches || e.pointerType !== 'mouse') return; hen = setTimeout(function () { dat(m, false); }, 180); });
      $('.mn-mo', m).addEventListener('click', function (e) { if (may.matches && e.detail) return; var on = !m.classList.contains('mo-ra'); dong(m); dat(m, on); });
      m.addEventListener('keydown', function (e) { if (e.key === 'Escape') { dat(m, false); $('.mn-mo', m).focus(); } });
      m.addEventListener('focusout', function (e) { if (may.matches && e.relatedTarget && !m.contains(e.relatedTarget)) dat(m, false); });
    });
    $$('.mn-hop a, .mn-a').forEach(function (a) { a.addEventListener('click', function () { dong(); }); });
  }
  function footer() {
    return '<footer class="footer"><div class="container cols">' +
      '<div><a class="brand" href="index.html" style="color:#fff"><img src="assets/logo-160.png" alt="" width="62" height="62"><span><b style="color:#fff">HAY TOUR</b></span></a>' +
      '<p style="margin-top:14px">' + esc(CONFIG.legal) + '<br>' + esc(CONFIG.address) + '</p>' +
      '<p>Hotline: <a href="' + tel(CONFIG.hotline) + '">' + CONFIG.hotline + '</a><br>Email: <a href="mailto:' + CONFIG.email + '">' + CONFIG.email + '</a></p></div>' +
      '<div><h3>Tour du lịch</h3><ul>' + REGIONS.map(function (r) { return '<li><a href="tours.html?region=' + r.id + '">' + r.name + '</a></li>'; }).join('') + '<li><a href="tours.html?style=doc-la">Tour độc lạ</a></li><li><a href="lich-khoi-hanh.html">Lịch khởi hành</a></li></ul></div>' +
      '<div><h3>Đọc & chuẩn bị</h3><ul><li><a href="nhat-ky.html">Nhật ký hành trình</a></li><li><a href="cam-nang.html">Cẩm nang Nam Cực</a></li><li><a href="visa.html">Hướng dẫn visa</a></li><li><a href="ve-hay-tour.html">Về Hay Tour</a></li><li><a href="ve-hay-tour.html#lien-he">Liên hệ</a></li><li><a href="' + CONFIG.zalo + '" target="_blank" rel="noopener">Zalo Hay Tour</a></li><li><a href="' + CONFIG.facebook + '" target="_blank" rel="noopener">Facebook: Du lịch Hay Tour</a></li></ul></div>' +
      '</div><div class="container" style="margin-top:28px;font-size:.9rem">© ' + new Date().getFullYear() + ' Hay Tour. Giá tham khảo theo chương trình, không phản ánh số chỗ còn, vui lòng gọi hotline để xác nhận trước khi đặt. <button type="button" class="dung-anh" hidden></button></div></footer>' +
      '<div class="dock" aria-label="Liên hệ nhanh"><a class="d-call" href="' + tel(CONFIG.hotline) + '">' + icon('phone') + 'Gọi ngay</a><a class="d-zalo" href="' + CONFIG.zalo + '" target="_blank" rel="noopener">' + icon('chat') + 'Chat Zalo</a></div>';
  }
  // Ảnh tự chuyển động trên mọi trang. Khách bấm "Dừng ảnh" thì trang sau cũng đứng yên
  function initAnhChay() {
    var nut = $$('.dung-anh'), dung = '';
    try { dung = localStorage.getItem('ht-dung-anh') || ''; } catch (e) { }
    function chay(on) {
      document.documentElement.classList.toggle('anh-chay', on);
      nut.forEach(function (b) { b.hidden = false; b.innerHTML = on ? '<span aria-hidden="true">❚❚</span> Dừng ảnh' : '<span aria-hidden="true">▶</span> Cho ảnh chạy'; });
    }
    chay(!dung);
    nut.forEach(function (b) { b.addEventListener('click', function () {
      var on = !document.documentElement.classList.contains('anh-chay'); chay(on);
      try { localStorage.setItem('ht-dung-anh', on ? '' : '1'); } catch (e) { }
    }); });
  }
  function initChrome(active) {
    document.body.insertAdjacentHTML('afterbegin', header(active));
    document.body.insertAdjacentHTML('beforeend', footer());
    initSearch();
    initAnhChay(); initMenu();
    var btn = $('.menu-btn'), nav = $('#nav');
    btn.addEventListener('click', function () { var o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
    $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }); });
    var saved = (function () { try { return localStorage.getItem('ht-size-2') || ''; } catch (e) { return ''; } })();
    function applySize(s) {
      document.documentElement.classList.remove('text-md', 'text-lg'); if (s) document.documentElement.classList.add(s);
      $$('.textsize button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.size === s); });
      try { localStorage.setItem('ht-size-2', s); } catch (e) { }
    }
    applySize(saved);
    $$('.textsize button').forEach(function (b) { b.addEventListener('click', function () { applySize(b.dataset.size); }); });
  }

  /* ===== Thẻ ===== */
  function img(src, alt, extra) { return src ? '<img src="' + esc(src) + '" alt="' + esc(alt || '') + '" loading="lazy" referrerpolicy="no-referrer"' + (extra || '') + '>' : '<span class="noimg">' + icon('pin') + '</span>'; }
  // Câu giới thiệu chỉ lặp lại số ngày ("Hành trình 6 ngày 5 đêm") thì không hiện trên thẻ
  function cardIntro(t) {
    var norm = function (s) { return (s || '').toLowerCase().replace(/^hành trình\s+/, '').replace(/[.\s]+$/, '').trim(); };
    return t.intro && norm(t.intro) !== norm(t.time) ? '<p class="intro">' + esc(t.intro) + '</p>' : '';
  }
  function card(t) {
    var nd = t.deps[0];
    var soon = nd && (nd.start - TODAY) / 864e5 <= 60;
    var full = t.deps.length && !t.open.length;
    return '<article class="card">' +
      '<a class="thumb" href="tour.html?id=' + t.id + '" tabindex="-1" aria-hidden="true">' + img(t.thumb || t.cover) +
      '<span class="badge">' + esc(t.country) + '</span>' + (full ? '<span class="badge hot full">Đã đủ đoàn</span>' : soon ? '<span class="badge hot">Sắp khởi hành</span>' : t.rare ? '<span class="badge hot rare">Tour độc lạ</span>' : '') + '</a>' +
      '<div class="body"><h3><a href="tour.html?id=' + t.id + '">' + esc(t.title) + '</a></h3>' +
      cardIntro(t) +
      '<ul class="facts">' +
      (t.time ? '<li>' + icon('clock') + '<span>' + esc(t.time) + '</span></li>' : '') +
      '<li>' + icon('cal') + '<span>Khởi hành: <b>' + esc(depShort(t)) + '</b></span></li>' +
      '</ul>' +
      '<div class="price-row"><div class="price"><small>Giá từ</small>' + money(t.price) + '</div>' +
      '<a class="btn btn-green" href="tour.html?id=' + t.id + '">Xem chương trình</a></div>' +
      '</div></article>';
  }
  function articleCard(a) {
    return '<article class="card story">' +
      '<a class="thumb" href="bai-viet.html?id=' + a.id + '" tabindex="-1" aria-hidden="true">' + img(a.cover && a.cover.src) + '<span class="badge">' + esc(a.place) + '</span></a>' +
      '<div class="body"><span class="kicker">' + esc(a.kind) + '</span><h3><a href="bai-viet.html?id=' + a.id + '">' + esc(a.title) + '</a></h3>' +
      '<p class="intro">' + esc(a.excerpt) + '</p>' +
      '<p class="byline">' + esc(a.author) + (a.date ? ' · ' + fmtDate(a.date) : '') + '</p>' +
      '<a class="readmore" href="bai-viet.html?id=' + a.id + '">Đọc bài ' + icon('right', 'ico-sm') + '</a></div></article>';
  }
  function regionOptions(sel) {
    return '<option value="">Tất cả điểm đến</option>' +
      REGIONS.map(function (r) { return '<option value="' + r.id + '"' + (sel === r.id ? ' selected' : '') + '>' + r.name + '</option>'; }).join('');
  }
  function monthOptions(sel) {
    var o = '<option value="">Tháng nào cũng được</option>', d = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1);
    for (var i = 0; i < 12; i++) { var k = monthKey(d); o += '<option value="' + k + '"' + (sel === k ? ' selected' : '') + '>' + monthLabel(k) + '</option>'; d.setMonth(d.getMonth() + 1); }
    return o;
  }
  function listOptions(arr, sel, all) { return '<option value="">' + all + '</option>' + arr.map(function (b) { return '<option value="' + b.id + '"' + (sel === b.id ? ' selected' : '') + '>' + b.name + '</option>'; }).join(''); }

  /* ===== Nội dung dạng khối (bài viết, giới thiệu, cẩm nang) ===== */
  function renderBlocks(blocks) {
    var h = '', inList = false;
    blocks.forEach(function (b) {
      if (b.t !== 'li' && inList) { h += '</ul>'; inList = false; }
      if (b.t === 'li') {
        if (!inList) { h += '<ul class="prose-list">'; inList = true; }
        var m = b.x.match(/^([^:]{3,40}):\s+(.*)$/);
        h += '<li>' + (m ? '<b>' + esc(m[1]) + ':</b> ' + esc(m[2]) : esc(b.x)) + '</li>';
      } else if (b.t === 'img') {
        if (!b.src) return;
        var cap = (b.cap || '').replace(/^Ảnh (bìa )?(trong bài|từ bài gốc)[^·]*$/i, '');
        h += '<figure class="prose-fig"><button type="button" class="zoom" data-src="' + esc(b.src) + '" data-cap="' + esc(cap) + '" aria-label="Phóng to ảnh">' + img(b.src, cap) + '</button>' + (cap ? '<figcaption>' + esc(cap) + '</figcaption>' : '') + '</figure>';
      } else if (b.t === 'quote') h += '<blockquote class="pull">' + esc(b.x) + '</blockquote>';
      else if (b.t === 'h2' || b.t === 'h3') h += '<' + b.t + '>' + esc(b.x) + '</' + b.t + '>';
      else h += '<p>' + esc(b.x) + '</p>';
    });
    if (inList) h += '</ul>';
    return h;
  }

  /* ===== Xem ảnh lớn ===== */
  function initLightbox() {
    if ($('#lightbox')) return;
    document.body.insertAdjacentHTML('beforeend', '<dialog id="lightbox" aria-label="Xem ảnh lớn"><figure><img alt=""><figcaption></figcaption></figure>' +
      '<div class="lb-bar"><button type="button" class="btn btn-outline" data-step="-1">' + icon('left') + 'Ảnh trước</button><button type="button" class="btn btn-primary" data-close>' + icon('x') + 'Đóng</button><button type="button" class="btn btn-outline" data-step="1">Ảnh sau' + icon('right') + '</button></div></dialog>');
    var dlg = $('#lightbox'), list = [], idx = 0;
    function show(i) { idx = (i + list.length) % list.length; var z = list[idx]; $('img', dlg).src = z.dataset.src; $('figcaption', dlg).textContent = z.dataset.cap || ''; }
    document.addEventListener('click', function (e) {
      var z = e.target.closest('.zoom'); if (!z) return;
      list = $$('.zoom', z.closest('[data-gallery]') || document); show(list.indexOf(z)); dlg.showModal();
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); var s = e.target.closest('[data-step]'); if (s) show(idx + +s.dataset.step); });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(idx + 1); if (e.key === 'ArrowLeft') show(idx - 1); });
  }

  /* ===== Form tư vấn ===== */
  function leadForm(tourId, topic) {
    var opts = '<option value="">Chưa chọn, nhờ tư vấn giúp</option>' + TOURS.map(function (t) { return '<option value="' + t.id + '"' + (t.id === tourId ? ' selected' : '') + '>' + esc(t.title) + '</option>'; }).join('');
    return '<form class="form" novalidate data-lead>' +
      '<div class="two"><div class="field"><label for="f-name">Họ và tên <span class="req">*</span></label><input id="f-name" name="name" autocomplete="name" required><div class="err">Xin Quý khách cho biết tên để tiện xưng hô.</div></div>' +
      '<div class="field"><label for="f-phone">Số điện thoại <span class="req">*</span></label><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required><div class="err">Số điện thoại chưa đúng (cần 10 số, ví dụ 0912 345 678).</div></div></div>' +
      (topic ? '<input type="hidden" name="tour" value=""><div class="field"><label for="f-topic">Nội dung cần tư vấn</label><input id="f-topic" name="topic" value="' + esc(topic) + '"></div>' :
        '<div class="field"><label for="f-tour">Tour quan tâm</label><select id="f-tour" name="tour">' + opts + '</select></div>') +
      '<div class="two"><div class="field"><label for="f-pax">Số người đi</label><select id="f-pax" name="pax"><option>1 người</option><option selected>2 người</option><option>3–5 người</option><option>Trên 5 người (đoàn)</option></select></div>' +
      '<div class="field"><label for="f-time">Giờ tiện nghe máy</label><select id="f-time" name="time"><option>Bất kỳ lúc nào</option><option>Buổi sáng</option><option>Buổi chiều</option><option>Buổi tối</option></select></div></div>' +
      '<div class="field"><label for="f-note">Ghi chú (không bắt buộc)</label><textarea id="f-note" name="note" placeholder="Ví dụ: cần phòng tầng thấp, ăn chay, đi cùng cha mẹ lớn tuổi…"></textarea></div>' +
      '<button class="btn btn-primary btn-block" type="submit">Gửi yêu cầu, Hay Tour gọi lại tư vấn</button>' +
      '<div class="ok-msg" role="status" aria-live="polite" tabindex="-1"></div>' +
      '</form>';
  }
  function bindLeadForms() {
    $$('form[data-lead]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = f.name.value.trim(), phone = f.phone.value.replace(/\D/g, '');
        var okName = name.length >= 2, okPhone = /^0\d{9}$/.test(phone);
        f.name.closest('.field').classList.toggle('invalid', !okName);
        f.phone.closest('.field').classList.toggle('invalid', !okPhone);
        f.name.setAttribute('aria-invalid', !okName); f.phone.setAttribute('aria-invalid', !okPhone);
        if (!okName) { f.name.focus(); return; }
        if (!okPhone) { f.phone.focus(); return; }
        var t = byId(f.tour.value);
        var data = { name: name, phone: phone, tour: t ? t.title : (f.topic ? f.topic.value : ''), pax: f.pax.value, time: f.time.value, note: f.note.value.trim(), page: location.href };
        var msg = f.querySelector('.ok-msg');
        function done(text) { msg.innerHTML = text; msg.style.display = 'block'; msg.focus(); }
        if (CONFIG.formEndpoint) {
          fetch(CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
            .then(function () { done('<b>Cảm ơn ' + esc(name) + '!</b> Hay Tour đã nhận yêu cầu và sẽ gọi lại số ' + esc(phone) + ' sớm nhất. Cần gấp, xin gọi <a href="' + tel(CONFIG.hotline) + '">' + CONFIG.hotline + '</a>.'); f.reset(); })
            .catch(function () { done('Chưa gửi được. Xin Quý khách gọi <a href="' + tel(CONFIG.hotline) + '">' + CONFIG.hotline + '</a> để được hỗ trợ ngay.'); });
        } else {
          var body = 'Họ tên: ' + data.name + '\nĐiện thoại: ' + data.phone + '\nNội dung: ' + (data.tour || 'Nhờ tư vấn') + '\nSố người: ' + data.pax + '\nGiờ gọi: ' + data.time + '\nGhi chú: ' + data.note;
          done('Đây là <b>bản duyệt nội bộ</b>: thông tin <b>chưa được gửi đi</b>. Trên web chính thức, yêu cầu sẽ chuyển tới Hay Tour.');
        }
      });
    });
  }
  /* Khối liên hệ dùng chung: cuối trang chủ, trang tour, trang Về Hay Tour */
  function contactBox(tourId, photo) {
    return '<div class="ct"><div class="box ct-call">' +
      (photo ? '<img src="x-img:team-photos-tap-the.webp" alt="Tập thể Hay Tour tại văn phòng" loading="lazy">' : '') +
      '<p class="ct-label">Gọi Hay Tour</p><a class="ct-phone" href="' + tel(CONFIG.hotline) + '">' + icon('phone') + CONFIG.hotline + '</a>' +
      '<a class="btn btn-zalo btn-block" href="' + CONFIG.zalo + '" target="_blank" rel="noopener">' + icon('chat') + 'Nhắn Zalo cho Hay Tour</a>' +
      '<ul class="ct-info"><li><b>Văn phòng:</b> ' + esc(CONFIG.address) + '</li><li><b>Email:</b> <a href="mailto:' + CONFIG.email + '">' + CONFIG.email + '</a></li></ul></div>' +
      '<div class="box ct-form"><h3>Để lại số, Hay Tour gọi lại</h3>' + leadForm(tourId) + '</div></div>';
  }
  function teamCards() {
    return CONFIG.staff.filter(function (s) { return s.d === 'kinh-doanh'; }).map(function (s) {
      return '<div class="person"><b>' + esc(s.s) + '</b><a class="btn btn-primary" href="' + tel(s.p || CONFIG.hotline) + '">' + icon('phone') + (s.p ? 'Gọi ' + s.p : 'Gọi tổng đài ' + CONFIG.hotline) + '</a><a class="mail" href="mailto:' + s.e + '">' + s.e + '</a></div>';
    }).join('');
  }

  /* ===== Khám phá điểm đến theo châu lục (cờ + bản đồ) ===== */
  // tên nước/vùng trong dữ liệu tour → [mã cờ ISO, vĩ độ, kinh độ]
  var DEST = {
    'Trung Quốc': ['cn', 34, 104], 'Nhật Bản': ['jp', 36.5, 138.5], 'Malaysia': ['my', 3.5, 102], 'Trung Á': ['', 41, 64],
    'Bangladesh': ['bd', 23.7, 90.4], 'Ấn Độ': ['in', 22, 79], 'Brunei': ['bn', 4.6, 114.7], 'Lào': ['la', 19.5, 102.5],
    'Indonesia': ['id', -2.5, 118], 'Myanmar': ['mm', 21, 96], 'Afghanistan': ['af', 34.5, 66], 'Sri Lanka': ['lk', 7.8, 80.7],
    'Bhutan': ['bt', 27.4, 90.4], 'Nga': ['ru', 55, 83], 'Mông Cổ': ['mn', 47, 104],
    'Chile': ['cl', -33.5, -70.7], 'Peru': ['pe', -10, -75.5], 'Bolivia': ['bo', -17, -65], 'Nam Cực': ['aq', -64.5, -61], 'Trung Mỹ': ['', 14, -87],
    'Bulgaria': ['bg', 42.7, 25.5], 'Nam Pháp': ['fr', 43.6, 4], 'Catalonia': ['es', 41.8, 1.6], 'Tây Ban Nha': ['es', 40, -3.7], 'Bắc Âu': ['', 63, 15],
    'Ai Cập': ['eg', 26.8, 30.8], 'Iraq': ['iq', 33, 44], 'Madagascar': ['mg', -19, 47], 'Mauritius': ['mu', -20.3, 57.6],
    'New Zealand': ['nz', -41.5, 173], 'Pakistan': ['pk', 30.4, 69.4], 'Dubai': ['ae', 24.9, 55.2], 'Thụy Sĩ': ['ch', 46.8, 8.2]
  };
  function destName(c) { return c.trim().replace(/^Châu Nam Cực$/, 'Nam Cực'); }
  function destsOf(regionId) {
    var m = {};
    TOURS.forEach(function (t) {
      if (t.region !== regionId) return;
      t.country.split(/\s*[,–\-&·\/]\s*/).forEach(function (c) { c = destName(c); if (c) m[c] = (m[c] || 0) + 1; });
    });
    return Object.keys(m).map(function (k) { return { name: k, n: m[k], geo: DEST[k] }; })
      .sort(function (a, b) { return b.n - a.n || a.name.localeCompare(b.name, 'vi'); });
  }
  function flag(geo) {
    return geo && geo[0] ? '<img class="flag" src="x-img:' + geo[0] + '.png" alt="" loading="lazy" width="36" height="27">'
      : '<span class="flag flag-pin" aria-hidden="true">' + icon('pin') + '</span>';
  }
  function initExplore() {
    var box = $('#explore'); if (!box) return;
    var regs = REGIONS.filter(function (r) { return TOURS.some(function (t) { return t.region === r.id; }); })
      .sort(function (a, b) { return (b.id === 'trung-dong-phi') - (a.id === 'trung-dong-phi'); }); // Châu Phi là thế mạnh nên đứng đầu
    box.innerHTML = '<div class="ex-tabs" role="tablist" aria-label="Chọn châu lục">' + regs.map(function (r, i) {
      var n = TOURS.filter(function (t) { return t.region === r.id; }).length;
      return '<button type="button" role="tab" id="ex-tab-' + r.id + '" aria-controls="ex-panel" aria-selected="' + (i === 0) + '" data-reg="' + r.id + '"' + (i ? ' tabindex="-1"' : '') + '>' + r.name + ' <small>' + n + ' tour</small></button>';
    }).join('') + '</div>' +
      '<div class="ex-body"><div class="ex-list" id="ex-panel" role="tabpanel"></div><div class="ex-mapbox"><div id="ex-map" class="ex-map" role="img" aria-label="Bản đồ các điểm đến"></div></div></div>';
    var map = null, layer = null, markers = {};
    function show(id) {
      var r = regs.filter(function (x) { return x.id === id; })[0], ds = destsOf(id), total = TOURS.filter(function (t) { return t.region === id; }).length;
      $$('.ex-tabs button', box).forEach(function (b) { var on = b.dataset.reg === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      $('#ex-panel').setAttribute('aria-labelledby', 'ex-tab-' + id);
      $('#ex-panel').innerHTML = '<h3>Tour <em>' + r.name + '</em></h3>' +
        '<p class="ex-sum">Hay Tour có <b>' + total + ' tour</b> đến <b>' + ds.length + ' điểm đến</b> tại ' + r.name + ':</p>' +
        '<ul class="ex-dests">' + ds.map(function (d) {
          return '<li><a href="tours.html?q=' + encodeURIComponent(d.name) + '" data-dest="' + esc(d.name) + '">' + flag(d.geo) +
            '<span><b>' + esc(d.name) + '</b><small>' + d.n + ' tour</small></span>' + icon('right', 'ico-sm') + '</a></li>';
        }).join('') + '</ul>' +
        '<a class="btn btn-green" href="tours.html?region=' + id + '">Xem tất cả ' + total + ' tour ' + r.name + icon('right', 'ico-sm') + '</a>';
      drawMap(ds);
    }
    function drawMap(ds) {
      loadLeaflet(function () {
        var L = window.L;
        if (!map) {
          map = L.map('ex-map', { scrollWheelZoom: false, tap: false, worldCopyJump: true, zoomSnap: .5 });
          window.__anhthat(L).addTo(map);
        }
        if (layer) layer.remove();
        layer = L.layerGroup().addTo(map); markers = {};
        var pts = [];
        ds.forEach(function (d) {
          if (!d.geo) return;
          var ll = [d.geo[1], d.geo[2]]; pts.push(ll);
          markers[d.name] = L.marker(ll, { icon: L.divIcon({ className: 'ex-pin', html: '<span><i>' + d.n + '</i></span>', iconSize: [36, 36], iconAnchor: [18, 36] }), title: d.name + ': ' + d.n + ' tour', alt: d.name })
            .bindTooltip('<b>' + esc(d.name) + '</b> · ' + d.n + ' tour', { direction: 'top', offset: [0, -34] })
            .on('click', function () { window.__go('tours.html?q=' + encodeURIComponent(d.name)); })
            .addTo(layer);
        });
        map.invalidateSize();
        if (pts.length === 1) map.setView(pts[0], 4);
        else if (pts.length) map.fitBounds(pts, { padding: [40, 40], maxZoom: 4.5 });
      });
    }
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-reg]'); if (b) show(b.dataset.reg); });
    box.addEventListener('keydown', function (e) {
      var b = e.target.closest('[role=tab]'); if (!b || !/Arrow(Left|Right)/.test(e.key)) return;
      var tabs = $$('[role=tab]', box), i = tabs.indexOf(b) + (e.key === 'ArrowRight' ? 1 : -1);
      var nb = tabs[(i + tabs.length) % tabs.length]; nb.focus(); show(nb.dataset.reg);
    });
    function hl(e, on) { var a = e.target.closest && e.target.closest('[data-dest]'); if (!a || !markers[a.dataset.dest]) return; var m = markers[a.dataset.dest]; if (on) m.openTooltip(); else m.closeTooltip(); m.getElement() && m.getElement().classList.toggle('on', on); }
    box.addEventListener('mouseover', function (e) { hl(e, true); });
    box.addEventListener('mouseout', function (e) { hl(e, false); });
    box.addEventListener('focusin', function (e) { hl(e, true); });
    box.addEventListener('focusout', function (e) { hl(e, false); });
    show(regs[0].id);
  }

  function googleReview() {
    var g = CONFIG.google, box = $('#greview'); if (!g || !box) return;
    var link = ' href="' + esc(g.url) + '" target="_blank" rel="noopener"';
    box.innerHTML = '<div class="gr-score"><b>' + g.score + '</b><span><span class="stars" role="img" aria-label="' + g.score + ' trên 5 sao">★★★★★</span><strong>' + g.count + ' bài đánh giá trên Google</strong><small>Số liệu Google Maps ngày ' + g.date + '</small></span></div>' +
      '<div class="gr-act"><a class="btn btn-green"' + link + '>Đọc trên Google</a><a class="btn btn-outline"' + link + '>Viết đánh giá</a></div>';
    var h = $('#hero-google'); if (h) { h.href = g.url; h.textContent = g.score + ' sao trên Google (' + g.count + ' đánh giá)'; }
  }
  /* ===== Ảnh nền đầu trang tự đổi ===== */
  // Đổi ảnh nền: thêm bớt dòng ở đây. Ảnh ngang, rộng từ 1800 px, để trong assets/img/
  var ANH_NEN = [
    ['x-img:nen-ai-cap.jpg', 'Kim tự tháp Giza, Ai Cập', 'ai-cap-song-nile'],
    ['x-img:nen-peru.jpg', 'Machu Picchu, Peru', 'nam-my-18n17d'],
    ['x-img:nen-faroe.jpg', 'Thác Múlafossur, quần đảo Faroe', 'tour-faroe-iceland-greenland-13n12d'],
    ['x-img:nen-thuy-si.jpg', 'Lâu đài Chillon, Thụy Sĩ', 'tour-thuy-si'],
    ['x-img:nen-pakistan.jpg', 'Mùa hoa ở Pakistan', 'tour-pakistan-mua-xuan-12n11d'],
    ['x-img:nen-greenland.jpg', 'Vịnh băng Ilulissat, Greenland', 'tour-faroe-iceland-greenland-13n12d']
  ];
  function anhNen() {
    var bg = $('#hero-bg'), cap = $('#hero-cap'), root = document.documentElement, i = 0;
    bg.innerHTML = ANH_NEN.map(function (a, k) { return '<img alt="" ' + (k ? 'data-' : '') + 'src="' + a[0] + '"' + (k ? '' : ' class="on" fetchpriority="high"') + '>'; }).join('');
    var ds = $$('img', bg);
    function tai(k) { var s = ds[k].getAttribute('data-src'); if (s) { ds[k].removeAttribute('data-src'); ds[k].src = s; } }
    function ghi() { cap.innerHTML = icon('pin') + '<span>' + esc(ANH_NEN[i][1]) + '</span>'; cap.setAttribute('href', gon('tour.html?id=' + ANH_NEN[i][2])); }
    ghi();
    setTimeout(function () { tai(1); }, 1500);
    var dem = setInterval(function () {
      if (!bg.isConnected) { clearInterval(dem); return; }
      if (document.hidden || !root.classList.contains('anh-chay')) return;
      var k = (i + 1) % ds.length; tai(k);
      if (!ds[k].complete || !ds[k].naturalWidth) return; // ảnh chưa tải xong thì chờ lượt sau
      ds[i].classList.remove('on'); ds[k].classList.add('on'); i = k; ghi(); tai((k + 1) % ds.length);
    }, 6000);
  }
  /* ===== TRANG CHỦ ===== */
  function pageHome() {
    var hybridMonth = $('#ht-hybrid-month');
    if (hybridMonth) hybridMonth.innerHTML = monthOptions('');
    // Không lấy "Đang nhận khách" hoặc "Lịch dự kiến" làm xác nhận.
    var up = TOURS.map(function (t) {
      var confirmed = t.open.filter(function (d) { return /^(chắc chắn(?: khởi hành)?|đã xác nhận khởi hành)$/i.test((d.state || '').trim()); });
      if (!confirmed.length) return null;
      var prices = confirmed.map(function (d) { return d.price; }).filter(Boolean);
      return Object.assign({}, t, { deps: confirmed, open: confirmed, weekly: false, price: prices.length ? Math.min.apply(null, prices) : 0 });
    }).filter(Boolean).sort(function (a, b) { return a.deps[0].start - b.deps[0].start; }).slice(0, 6);
    $('#upcoming').innerHTML = up.length ? up.map(card).join('') : '<p class="ht-hybrid__availability">Chưa có lịch được xác nhận trong dữ liệu đang hiển thị. Quý khách có thể xem toàn bộ lịch khởi hành bên dưới.</p>';
    initExplore();
    googleReview();
    var rare = TOURS.filter(function (t) { return t.rare; }).sort(function (a, b) { return (a.deps[0] ? a.deps[0].start : 9e15) - (b.deps[0] ? b.deps[0].start : 9e15); }).slice(0, 6);
    $('#special').innerHTML = rare.map(card).join('');
    var pick = ['tinh-yeu-tuoi-80-o-nam-cuc', 'noboribetsu-onsen-thien-thien', 'kristiansand-chuyen-bay-gio-moi-ke'].map(function (id) { return ART[id]; }).filter(Boolean);
    $('#journal').innerHTML = pick.map(articleCard).join('');
    $('#team').innerHTML = teamCards();
    $('#contact').innerHTML = contactBox('', true);
    bindLeadForms();
  }

  /* ===== DANH SÁCH TOUR ===== */
  function pageList() {
    var st = { region: qs('region') || (qs('scope') === 'intl' ? 'intl' : ''), month: qs('month') || '', budget: qs('budget') || '', len: qs('len') || '', q: qs('q') || '', style: qs('style') || '', sort: qs('sort') || 'date' };
    $('#f-region').innerHTML = regionOptions(st.region);
    $('#f-month').innerHTML = monthOptions(st.month);
    $('#f-budget').innerHTML = listOptions(BUDGETS, st.budget, 'Mọi mức giá');
    $('#f-len').innerHTML = listOptions(LENGTHS, st.len, 'Mọi độ dài');
    $('#f-q').value = st.q; $('#sort').value = st.sort; $('#f-rare').checked = st.style === 'doc-la';

    function apply() {
      var b = BUDGETS.filter(function (x) { return x.id === st.budget; })[0], l = LENGTHS.filter(function (x) { return x.id === st.len; })[0];
      var q = fold(st.q).trim(), hit = {}, exact = false, dym = '';
      if (q) {
        TOURS.forEach(function (t) { if (fold(t.title + ' ' + t.country + ' ' + t.route.join(' ') + ' ' + t.intro).indexOf(q) >= 0) { hit[t.id] = 1; exact = true; } });
        if (!exact) { searchTours(st.q).forEach(function (t) { hit[t.id] = 1; }); dym = didYouMean(st.q); }
      }
      var res = TOURS.filter(function (t) {
        if (st.region === 'intl' && t.region === 'trong-nuoc') return false;
        if (st.region && st.region !== 'intl' && t.region !== st.region) return false;
        if (st.style === 'doc-la' && !t.rare) return false;
        if (st.month && !(t.weekly || t.deps.some(function (d) { return monthKey(d.start) === st.month; }))) return false;
        if (b && !(t.price && t.price >= b.min && t.price < b.max)) return false;
        if (l && !(t.days >= l.min && t.days <= l.max)) return false;
        if (q && !hit[t.id]) return false;
        return true;
      });
      res.sort(function (a, c) {
        if (st.sort === 'price-asc') return (a.price || 9e12) - (c.price || 9e12);
        if (st.sort === 'price-desc') return c.price - a.price;
        if (st.sort === 'days') return a.days - c.days;
        var da = a.deps[0] ? a.deps[0].start : (a.weekly ? TODAY : null), dc = c.deps[0] ? c.deps[0].start : (c.weekly ? TODAY : null);
        if (da && dc) return da - dc; if (da) return -1; if (dc) return 1; return 0;
      });
      var reg = REGIONS.filter(function (r) { return r.id === st.region; })[0];
      $('#list-title').textContent = st.style === 'doc-la' ? 'Tour độc lạ' : st.region === 'intl' ? 'Tour nước ngoài' : reg ? 'Tour ' + reg.name : 'Tất cả tour du lịch';
      document.title = $('#list-title').textContent + ' | Hay Tour';
      $('#count').innerHTML = (q && !exact && res.length ? '<span class="dym">Không thấy đúng chữ <b>“' + esc(st.q) + '”</b>' + (dym ? '. Có phải Quý khách muốn tìm <button type="button" class="linkbtn" id="dym">' + esc(dym) + '</button>?' : '.') + ' Dưới đây là các tour gần đúng nhất.</span>' : '') + 'Tìm thấy <b>' + res.length + '</b> tour';
      $('#results').innerHTML = res.length ? '<div class="grid">' + res.map(card).join('') + '</div>' :
        '<div class="empty"><h2>Chưa có tour khớp lựa chọn</h2><p>Quý khách thử bỏ bớt điều kiện, hoặc gọi để Hay Tour tư vấn lịch phù hợp.</p><p><a class="btn btn-primary" href="' + tel(CONFIG.hotline) + '">' + icon('phone') + 'Gọi ' + CONFIG.hotline + '</a> <button class="btn btn-outline" type="button" id="reset2">Xóa bộ lọc</button></p></div>';
      var r2 = $('#reset2'); if (r2) r2.addEventListener('click', reset);
      var p = new URLSearchParams(); Object.keys(st).forEach(function (k) { if (st[k] && !(k === 'sort' && st[k] === 'date')) p.set(k, st[k]); });
      window.__stay(gon('tours.html' + (p.toString() ? '?' + p : '')));
    }
    function reset() { st = { region: '', month: '', budget: '', len: '', q: '', style: '', sort: st.sort }; ['#f-region', '#f-month', '#f-budget', '#f-len'].forEach(function (s) { $(s).value = ''; }); $('#f-q').value = ''; $('#f-rare').checked = false; apply(); }
    [['region', '#f-region'], ['month', '#f-month'], ['budget', '#f-budget'], ['len', '#f-len'], ['sort', '#sort']].forEach(function (x) { $(x[1]).addEventListener('change', function () { st[x[0]] = this.value; apply(); }); });
    $('#f-rare').addEventListener('change', function () { st.style = this.checked ? 'doc-la' : ''; apply(); });
    attachSuggest($('#f-q'), { onPlace: function (v) { st.q = v; apply(); } });
    // Nút gõ nhanh: các nơi đến có nhiều tour nhất
    var top = [].concat.apply([], REGIONS.map(function (r) { return destsOf(r.id); })).sort(function (a, b) { return b.n - a.n; }).slice(0, 8);
    $('#bigsearch').insertAdjacentHTML('beforeend', '<div class="quickq"><span>Tìm nhanh:</span>' + top.map(function (d) { return '<button type="button" class="chip" data-q="' + esc(d.name) + '">' + esc(d.name) + '</button>'; }).join('') + '</div>');
    $('#bigsearch').addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) { $('#f-q').value = st.q = b.dataset.q; apply(); $('#count').scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
    $('#count').addEventListener('click', function (e) { if (e.target.id === 'dym') { $('#f-q').value = st.q = e.target.textContent; apply(); } });
    var tmr; $('#f-q').addEventListener('input', function () { var v = this.value; clearTimeout(tmr); tmr = setTimeout(function () { st.q = v.trim(); apply(); }, 250); });
    $('#reset').addEventListener('click', reset);
    $('.filter-toggle').addEventListener('click', function () { var o = $('.filters').classList.toggle('open'); this.setAttribute('aria-expanded', o); });
    apply();
  }

  /* ===== CHI TIẾT TOUR ===== */
  function pageDetail() {
    var t = byId(pageId('id'));
    if (!t) { $('#main').innerHTML = '<div class="container section"><h1>Không tìm thấy tour</h1><p><a class="btn btn-green" href="tours.html">Xem tất cả tour</a></p></div>'; return; }
    if (!document.body.dataset.id) document.title = t.title + ' | Hay Tour';
    var reg = REGIONS.filter(function (r) { return r.id === t.region; })[0] || {};
    var arts = articlesForTour(t);
    var depRows = t.weekly ? '<p><b>' + esc(depShort(t)) + '</b></p>' : t.deps.length ?
      '<table class="sched deps"><thead><tr><th>Đợt khởi hành</th><th>Giá</th><th>Tình trạng</th></tr></thead><tbody>' + t.deps.map(function (d) {
        var full = /đủ đoàn|hết chỗ/i.test(d.state);
        return '<tr><td class="date">' + fmtRange(d.start, d.end) + '</td><td class="p">' + (d.price ? money(d.price) : d.ask ? 'Liên hệ' : money(t.price)) + '</td><td><span class="state' + (full ? ' full' : '') + '">' + esc(full ? 'Đã đủ đoàn' : (d.state || 'Khởi hành dự kiến').replace('Xem chương trình', 'Đang nhận khách').replace('Có chương trình · hỏi chỗ', 'Gọi để hỏi chỗ')) + '</span></td></tr>';
      }).join('') + '</tbody></table>' : '<p>Đợt mới đang được lên lịch. Quý khách gọi để Hay Tour báo ngày sớm nhất.</p>';
    var sec = 0; function n() { sec++; return '<p class="sec-kicker">' + pad(sec) + ' · '; }
    var html =
      '<header class="tour-hero">' + img(t.cover, t.title, ' fetchpriority="high"') + '<div class="container"><div class="crumbs"><a href="index.html">Trang chủ</a> › <a href="tours.html?region=' + t.region + '">' + esc(reg.name || 'Tour') + '</a></div>' +
      (t.time ? '<p class="kicker">Hành trình ' + esc(t.time.toLowerCase()) + '</p>' : '') + '<h1>' + esc(t.title) + '</h1>' + (t.intro ? '<p class="lead">' + esc(t.intro) + '</p>' : '') +
      (t.rare ? '<span class="chip-tag">Tour độc lạ</span>' : '') + (t.chip ? '<span class="chip-tag">' + esc(t.chip) + '</span>' : '') +
      '<div class="hero-act no-print"><span class="hero-price"><small>' + (t.price ? 'Giá từ' : 'Giá:') + '</small> ' + money(t.price) + '</span><a class="btn btn-primary" href="' + tel(CONFIG.hotline) + '">' + icon('phone') + 'Gọi ' + CONFIG.hotline + '</a><a class="btn btn-zalo" href="' + CONFIG.zalo + '" target="_blank" rel="noopener">' + icon('chat') + 'Hỏi qua Zalo</a></div></div></header>' +
      '<div class="container"><div class="keyfacts">' +
      '<div>' + icon('clock') + '<span><small>Thời lượng</small><b>' + esc(t.time || 'Liên hệ') + '</b></span></div>' +
      '<div>' + icon('cal') + '<span><small>Khởi hành gần nhất</small><b>' + (t.deps[0] ? fmtRange(t.deps[0].start, t.deps[0].end) : t.weekly ? esc(depShort(t)) : 'Liên hệ') + '</b></span></div>' +
      '<div>' + icon('star') + '<span><small>Giá từ</small><b style="color:var(--cherry-dark)">' + money(t.price) + '</b></span></div>' +
      '<div>' + icon('hotel') + '<span><small>Khách sạn</small><b>' + esc(t.hotel || 'Theo chương trình') + '</b></span></div></div>' +
      '<nav class="subnav no-print" aria-label="Các mục của tour"><a href="#diem-hay">Giới thiệu</a>' + (t.itinerary.length ? '<a href="#lich-trinh">Lịch trình</a>' : (t.nhan || []).length ? '<a href="#diem-nhan">Điểm nhấn</a>' : '') + '<a href="#gia-gom">Giá gồm</a><a href="#lich-gia">Lịch & giá</a>' + (t.gallery.length > 1 ? '<a href="#hinh-anh">Hình ảnh</a>' : '') + (arts.length ? '<a href="#bai-viet">Bài viết</a>' : '') + '<a href="#dang-ky">Liên hệ</a></nav>' +
      '<div class="detail"><div>' +
      '<section class="box" id="diem-hay">' + n() + 'Hành trình</p><h2>Điểm hay của hành trình</h2>' + (t.intro ? '<p>' + esc(t.intro) + '</p>' : '') +
      (pointsFor(t).length ? '<h3 style="margin-top:20px">Bản đồ hành trình</h3><div class="mapwrap"><div class="maptools" role="group" aria-label="Chọn nền bản đồ"><button type="button" data-base="sat" aria-pressed="true">Ảnh thật</button><button type="button" data-base="topo" aria-pressed="false">Bản đồ</button></div><div id="tour-map" class="tour-map" aria-label="Bản đồ các điểm chính"></div></div>' +
        '<ol class="stops" id="stops" aria-label="Các điểm chính, bấm để xem trên bản đồ">' + pointsFor(t).map(function (p, i) { return '<li><button type="button" data-i="' + i + '"><span class="num">' + (i + 1) + '</span>' + esc(p[0]) + '</button></li>'; }).join('') + '</ol>' +
        '<p class="muted">Các điểm chính để hình dung hành trình, không phải bản đồ chỉ đường. <a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(pointsFor(t)[0][0]) + '" target="_blank" rel="noopener">Mở trên Google Maps</a></p>' :
      t.route.length > 1 ? '<ol class="route" aria-label="Lộ trình">' + t.route.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ol><p class="muted">Các điểm chính để hình dung hành trình, không phải bản đồ chỉ đường.</p>' : '') +
      (t.highlights.length ? '<ul class="checklist yes">' + t.highlights.slice(0, 8).map(function (h) { return '<li>' + icon('check') + '<span>' + esc(h) + '</span></li>'; }).join('') + '</ul>' : '') +
      (t.id === 'nam-cuc' ? '<p><a class="btn btn-outline" href="cam-nang.html">' + icon('book') + 'Cẩm nang Nam Cực trước giờ lên tàu</a></p>' : '') + '</section>' +
      ((t.nhan || []).length ? '<section class="box" id="diem-nhan">' + n() + 'Chương trình</p><h2>Điểm nhấn hành trình</h2>' + t.nhan.map(function (x) { return '<h3 style="margin-top:22px">' + esc(x.h) + '</h3>' + A(x.d).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); }).join('') + '<p class="muted">Quý khách gọi để Hay Tour gửi lịch trình chi tiết từng ngày.</p></section>' : '') +
      (t.itinerary.length ? '<section class="box" id="lich-trinh">' + n() + 'Chương trình</p><div class="section-head" style="margin-bottom:16px"><h2 style="margin:0">Lịch trình từng ngày</h2><button class="btn btn-outline no-print" type="button" id="expand">Mở tất cả</button></div><div class="days" data-gallery>' +
        t.itinerary.map(function (d, i) {
          var num2 = (d.n.match(/(\d+)/) || [0, i + 1])[1];
          return '<details class="day"' + (i === 0 ? ' open' : '') + '><summary><span class="n">N' + (+num2) + '</span><span class="t">' + esc(d.h || d.n) + '</span>' + icon('chev', 'chev') + '</summary>' +
            (d.meals ? '<span class="meal">' + esc(d.meals) + '</span>' : '') + '<div class="txt">' + d.ps.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
            (d.more ? '<details class="more-detail"><summary>Đọc chi tiết ngày này</summary><p>' + esc(d.more) + '</p></details>' : '') +
            (d.imgs.length ? '<div class="day-imgs">' + d.imgs.slice(0, 3).map(function (s) { return '<button type="button" class="zoom" data-src="' + esc(s) + '" data-cap="' + esc(d.h) + '" aria-label="Phóng to ảnh">' + img(s) + '</button>'; }).join('') + '</div>' : '') +
            '</div></details>';
        }).join('') + '</div><p class="muted">Thứ tự tham quan có thể thay đổi tùy điều kiện thực tế nhưng vẫn đảm bảo đủ điểm trong chương trình.</p></section>' : '') +
      '<section class="box" id="gia-gom">' + n() + 'Chi phí</p><h2>Giá tour gồm những gì</h2>' +
      (t.inc.length && !t.genericInc ? '<details class="more" open><summary>Giá tour đã bao gồm</summary><ul class="checklist yes">' + t.inc.map(function (x) { return '<li>' + icon('check') + '<span>' + esc(x) + '</span></li>'; }).join('') + '</ul></details>' : '<p>Danh sách dịch vụ đã gồm trong giá: Hay Tour gửi kèm chương trình chi tiết theo đúng ngày khởi hành.</p>') +
      (t.exc.length && !/^Liên hệ/.test(t.exc[0]) ? '<details class="more"><summary>Giá tour chưa bao gồm</summary><ul class="checklist no">' + t.exc.map(function (x) { return '<li>' + icon('x') + '<span>' + esc(x) + '</span></li>'; }).join('') + '</ul></details>' : '') +
      '</section>' +
      '<section class="box" id="lich-gia">' + n() + 'Khởi hành</p><h2>Lịch khởi hành & giá tour</h2>' + depRows +
      '<p class="muted">Giá tham khảo theo chương trình, không phản ánh số chỗ còn. Vui lòng gọi xác nhận trước khi đặt.</p>' +
      '</section>' +
      (t.gallery.length > 1 ? '<section class="box" id="hinh-anh">' + n() + 'Hình ảnh</p><h2>Hình ảnh hành trình</h2><div class="gallery" data-gallery>' + t.gallery.map(function (g) {
        var cap = /^Ảnh minh họa/i.test(g.cap) || g.cap === t.title ? '' : g.cap;
        return '<figure><button type="button" class="zoom" data-src="' + esc(g.src) + '" data-cap="' + esc(cap) + '" aria-label="Phóng to ảnh' + (cap ? ': ' + esc(cap) : '') + '">' + img(g.src, cap) + '</button>' + (cap ? '<figcaption>' + esc(cap) + '</figcaption>' : '') + '</figure>';
      }).join('') + '</div><p class="muted">Bấm vào ảnh để xem lớn. Một số ảnh mang tính minh họa.</p></section>' : '') +
      (arts.length ? '<section class="box" id="bai-viet">' + n() + 'Đọc thêm</p><h2>Bài viết liên quan</h2><div class="grid grid-sm">' + arts.slice(0, 3).map(articleCard).join('') + '</div></section>' : '') +
      '</div>' +
      '<aside class="side"><div class="book"><div class="price"><small>Giá từ</small>' + money(t.price) + '</div>' +
      '<ul class="facts" style="margin-top:12px">' + (t.time ? '<li>' + icon('clock') + '<span>' + esc(t.time) + '</span></li>' : '') + '<li>' + icon('cal') + '<span>' + esc(depShort(t)) + '</span></li></ul>' +
      '<div class="actions"><a class="btn btn-primary" href="' + tel(CONFIG.hotline) + '">' + icon('phone') + 'Gọi ' + CONFIG.hotline + '</a>' +
      '<a class="btn btn-zalo" href="' + CONFIG.zalo + '" target="_blank" rel="noopener">' + icon('chat') + 'Hỏi qua Zalo</a>' +
      '<a class="btn btn-green" href="#dang-ky">Đăng ký giữ chỗ</a>' +
      '<button class="btn btn-outline" type="button" onclick="window.print()">' + icon('print') + 'In chương trình</button></div>' +
      '<p class="note">Giá tham khảo, phòng đôi. Gọi để biết giá trẻ em, phụ thu phòng đơn và số chỗ còn.</p></div></aside>' +
      '</div>';
    var rel = TOURS.filter(function (x) { return x.region === t.region && x.id !== t.id; }).sort(function (a, b) { return (b.deps.length ? 1 : 0) - (a.deps.length ? 1 : 0); }).slice(0, 3);
    if (rel.length) html += '<section class="section" style="padding-top:0"><h2>Tour cùng khu vực</h2><div class="grid">' + rel.map(card).join('') + '</div></section>';
    html += '</div><section class="section alt" id="dang-ky"><div class="container"><div class="section-head"><div><span class="eyebrow">Liên hệ</span><h2>Hỏi thêm về tour này</h2><p>Quý khách gọi, nhắn Zalo hoặc để lại số. Hay Tour giải đáp miễn phí.</p></div></div>' + contactBox(t.id, true) + '</div></section>';
    $('#main').innerHTML = html;
    var ex = $('#expand'); if (ex) ex.addEventListener('click', function () { var all = $$('.day'), open = all.every(function (d) { return d.open; }); all.forEach(function (d) { d.open = !open; }); ex.textContent = open ? 'Mở tất cả' : 'Thu gọn'; });
    window.addEventListener('beforeprint', function () { $$('.day').forEach(function (d) { d.open = true; }); });
    initLightbox(); bindLeadForms(); if (!/Headless/.test(navigator.userAgent)) initMap(t);
  }

  /* ===== Bản đồ hành trình (Leaflet, tải khi cần) ===== */
  function pointsFor(t) {
    var P2 = window.TOUR_POINTS || {};
    return A(P2[t.id]).filter(function (p) { return Array.isArray(p) && isFinite(p[1]) && isFinite(p[2]); });
  }
  function loadLeaflet(cb) {
    if (window.L) return cb();
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(css);
    var s = document.createElement('script'); s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; s.onload = cb;
    s.onerror = function () { var m = $('#tour-map'); if (m) m.closest('.mapwrap').innerHTML = '<p class="muted">Chưa tải được bản đồ. Các điểm đánh số bên dưới là các điểm chính trên tuyến.</p>'; };
    document.head.appendChild(s);
  }
  function initMap(t) {
    var pts = pointsFor(t), el = $('#tour-map');
    if (!el || !pts.length) return;
    loadLeaflet(function () {
      var L = window.L, coords = pts.map(function (p) { return [p[1], p[2]]; });
      var map = L.map(el, { scrollWheelZoom: false, tap: false });
      var url = function (k) { return 'https://server.arcgisonline.com/ArcGIS/rest/services/' + k + '/MapServer/tile/{z}/{y}/{x}'; };
      var bases = {
        topo: window.__land(L),
        sat: window.__anhthat(L, t.id)
      };
      var cur = bases.sat.addTo(map);
      if (coords.length > 1) {
        L.polyline(coords, { weight: 7, opacity: .85, color: '#3d6600' }).addTo(map);
        L.polyline(coords, { weight: 4, color: '#91d510', dashArray: '8 6' }).addTo(map);
      }
      var markers = pts.map(function (p, i) {
        return L.marker(coords[i], { icon: L.divIcon({ className: 'geo-pin', html: String(i + 1), iconSize: [34, 34] }), title: (i + 1) + '. ' + p[0], alt: p[0] })
          .bindPopup('<strong>' + esc(p[0]) + '</strong>').addTo(map);
      });
      if (coords.length > 1) map.fitBounds(coords, { padding: [36, 36], maxZoom: 9 }); else map.setView(coords[0], 8);
      $$('#stops button').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = +b.dataset.i;
          $$('#stops button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
          map.setView(coords[i], Math.max(map.getZoom(), 7)); markers[i].openPopup();
          el.scrollIntoView({ block: 'nearest' });
        });
      });
      $$('.maptools button').forEach(function (b) {
        b.addEventListener('click', function () {
          map.removeLayer(cur); cur = bases[b.dataset.base].addTo(map);
          $$('.maptools button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        });
      });
    });
  }

  /* ===== LỊCH KHỞI HÀNH ===== */
  function pageSchedule() {
    var rows = [];
    TOURS.forEach(function (t) { t.deps.forEach(function (d) { rows.push({ d: d, t: t }); }); });
    EXTRA_ROWS.forEach(function (x) { if (x.dep.start >= TODAY) rows.push({ d: x.dep, x: x }); });
    rows.sort(function (a, b) { return a.d.start - b.d.start; });
    var groups = {};
    rows.forEach(function (r) { var k = monthKey(r.d.start); (groups[k] = groups[k] || []).push(r); });
    var keys = Object.keys(groups);
    var sel = qs('month');
    $('#jump').innerHTML = keys.map(function (k) { return '<a class="chip" href="#m-' + k + '">' + monthLabel(k) + ' (' + groups[k].length + ')</a>'; }).join('');
    $('#schedule').innerHTML = keys.map(function (k) {
      return '<section class="month" id="m-' + k + '"><h2>' + monthLabel(k) + '</h2><table class="sched"><thead><tr><th>Ngày đi – về</th><th>Hành trình</th><th>Thời gian</th><th>Giá từ</th><th>Tình trạng</th><th><span class="sr-only">Xem</span></th></tr></thead><tbody>' +
        groups[k].map(function (r) {
          var full = /đủ đoàn|hết chỗ/i.test(r.d.state), st = full ? 'Đã đủ đoàn' : (r.d.state || 'Khởi hành dự kiến').replace('Xem chương trình', 'Đang nhận khách').replace('Có chương trình · hỏi chỗ', 'Gọi để hỏi chỗ');
          if (r.x) return '<tr><td class="date">' + fmtRange(r.d.start, r.d.end) + '</td><td><b>' + esc(r.x.name) + '</b><br><small class="muted">Chương trình đang cập nhật</small></td><td>' + (r.x.days ? r.x.days + ' ngày' : '') + '</td><td class="p">' + money(r.d.price) + '</td><td><span class="state">' + esc(st) + '</span></td><td><a class="btn btn-outline" href="' + tel(CONFIG.hotline) + '">Gọi hỏi</a></td></tr>';
          return '<tr><td class="date">' + fmtRange(r.d.start, r.d.end) + '</td><td><a href="tour.html?id=' + r.t.id + '"><b>' + esc(r.t.title) + '</b></a><br><small class="muted">' + esc(r.t.country) + '</small></td><td>' + esc(r.t.time) + '</td><td class="p">' + (r.d.price ? money(r.d.price) : r.d.ask ? 'Liên hệ' : money(r.t.price)) + '</td><td><span class="state' + (full ? ' full' : '') + '">' + esc(st) + '</span></td><td><a class="btn btn-green" href="tour.html?id=' + r.t.id + '">Chi tiết</a></td></tr>';
        }).join('') + '</tbody></table></section>';
    }).join('');
    var weekly = TOURS.filter(function (t) { return t.weekly; });
    if ($('#weekly')) $('#weekly').innerHTML = '<table class="sched"><thead><tr><th>Lịch</th><th>Hành trình</th><th>Thời gian</th><th>Giá từ</th><th><span class="sr-only">Xem</span></th></tr></thead><tbody>' + weekly.map(function (t) { return '<tr><td class="date">' + esc(depShort(t)) + '</td><td><a href="tour.html?id=' + t.id + '"><b>' + esc(t.title) + '</b></a></td><td>' + esc(t.time) + '</td><td class="p">' + money(t.price) + '</td><td><a class="btn btn-green" href="tour.html?id=' + t.id + '">Chi tiết</a></td></tr>'; }).join('') + '</tbody></table>';
    $('#nodate').innerHTML = TOURS.filter(function (t) { return !t.weekly && !t.deps.length; }).map(card).join('');
    if (sel && $('#m-' + sel)) setTimeout(function () { $('#m-' + sel).scrollIntoView(); }, 50);
  }

  /* ===== NHẬT KÝ ===== */
  function pageJournal() {
    var places = uniq(ARTICLES.map(function (a) { return a.place; }));
    var cur = qs('place') || '';
    $('#places').innerHTML = ['', 'Nhật ký hành trình', 'Tìm hiểu điểm đến'].concat(places).map(function (p, i) {
      return (i === 3 ? '<span class="chips-sep" aria-hidden="true"></span>' : '') + '<button type="button" class="chip" data-p="' + esc(p) + '" aria-pressed="' + (p === cur) + '">' + esc(p || 'Tất cả bài') + '</button>';
    }).join('');
    function draw() {
      var list = ARTICLES.filter(function (a) { return !cur || a.place === cur || a.kind === cur; });
      $('#articles').innerHTML = list.map(articleCard).join('');
      $('#acount').textContent = list.length + ' bài viết';
      $$('#places .chip').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.p === cur); });
    }
    $('#places').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; cur = b.dataset.p; window.__stay(gon('nhat-ky.html' + (cur ? '?place=' + encodeURIComponent(cur) : ''))); draw(); });
    draw();
  }
  function pageArticle() {
    var a = ART[pageId('id')];
    if (!a) { $('#main').innerHTML = '<div class="container section"><h1>Không tìm thấy bài viết</h1><p><a class="btn btn-green" href="nhat-ky.html">Về Nhật ký hành trình</a></p></div>'; return; }
    if (!document.body.dataset.id) document.title = a.title + ' | Nhật ký Hay Tour';
    var tours = a.relTours.map(byId).filter(Boolean);
    var more = uniq(a.relArticles.concat(ARTICLES.filter(function (x) { return x.place === a.place && x.id !== a.id; }).map(function (x) { return x.id; }))).filter(function (id) { return id !== a.id; }).map(function (id) { return ART[id]; }).filter(Boolean).slice(0, 3);
    $('#main').innerHTML =
      '<article class="article container" data-gallery><div class="crumbs"><a href="index.html">Trang chủ</a> › <a href="nhat-ky.html">Nhật ký hành trình</a> › <a href="nhat-ky.html?place=' + encodeURIComponent(a.place) + '">' + esc(a.place) + '</a></div>' +
      '<p class="kicker">' + esc(a.place) + ' · ' + esc(a.kind) + '</p><h1>' + esc(a.title) + '</h1>' +
      '<p class="byline"><b>' + esc(a.author) + '</b>' + (a.date ? ' · ' + fmtDate(a.date) : '') + '</p>' +
      (a.quote ? '<blockquote class="pull">' + esc(a.quote) + '</blockquote>' : '') +
      (a.cover && a.cover.src ? '<figure class="prose-fig cover"><button type="button" class="zoom" data-src="' + esc(a.cover.src) + '" data-cap="' + esc(a.title) + '" aria-label="Phóng to ảnh">' + img(a.cover.src, a.title) + '</button></figure>' : '') +
      '<div class="prose">' + renderBlocks(a.blocks) + '</div>' +
      '<p class="sign">' + esc(a.author) + ', Hay Tour</p></article>' +
      (tours.length ? '<section class="section alt"><div class="container"><div class="section-head"><div><span class="eyebrow">Đi cùng Hay Tour</span><h2>Tour liên quan</h2></div></div><div class="grid">' + tours.map(card).join('') + '</div></div></section>' : '') +
      (more.length ? '<section class="section"><div class="container"><div class="section-head"><div><span class="eyebrow">Đọc tiếp</span><h2>Bài viết liên quan</h2></div><a class="btn btn-outline" href="nhat-ky.html">Tất cả bài viết</a></div><div class="grid">' + more.map(articleCard).join('') + '</div></div></section>' : '');
    initLightbox();
  }

  /* ===== VỀ HAY TOUR / CẨM NANG / VISA ===== */
  function pageAbout() {
    var pg = (window.PAGES || {})['gioi-thieu'];
    if (pg) {
      var blocks = pg.blocks.filter(function (b, i) { return !(i === 0 && b.t === 'p'); });
      $('#about').innerHTML = renderBlocks(blocks);
    }
    $('#team').innerHTML = teamCards();
    $('#contact').innerHTML = contactBox('', false);
    bindLeadForms(); initLightbox();
  }
  function pageGuide() {
    var pg = (window.PAGES || {})['cam-nang-nam-cuc'];
    if (pg) {
      var blocks = pg.blocks.filter(function (b, i) { return !(i === 0 && b.t === 'p') && !/^Chạm vào sơ đồ/.test(b.x || ''); });
      $('#guide-lead').textContent = pg.lead;
      $('#guide').innerHTML = renderBlocks(blocks);
      var toc = blocks.filter(function (b) { return b.t === 'h2'; });
      $$('#guide h2').forEach(function (h, i) { h.id = 'muc-' + (i + 1); });
      $('#toc').innerHTML = toc.map(function (b, i) { return '<a class="chip" href="#muc-' + (i + 1) + '">' + esc(b.x) + '</a>'; }).join('');
    }
    initLightbox();
  }
  function visaGuide(v) {
    var h = '', faq = false;
    v.blocks.forEach(function (b, i) {
      var next = v.blocks[i + 1];
      if (b.t === 'q') { h += (faq ? '' : '<div class="faq">') + '<details><summary>' + esc(b.x) + '</summary>'; faq = true; return; }
      if (faq && b.t === 'p' && h.slice(-10) === '</summary>') { h += '<p>' + esc(b.x) + '</p></details>'; if (!next || next.t !== 'q') { h += '</div>'; faq = false; } return; }
      if (b.t === 'link') { h += '<p class="src">Nguồn chính thức: <a href="' + esc(b.href) + '" target="_blank" rel="noopener">' + esc(b.x) + '</a></p>'; return; }
      if (b.t === 'li') { h += (h.slice(-5) === '</li>' ? '' : '<ul class="prose-list">'); var m = b.x.match(/^([^:]{3,50}):\s+(.*)$/); h += '<li>' + (m ? '<b>' + esc(m[1]) + ':</b> ' + esc(m[2]) : esc(b.x)) + '</li>'; if (!next || next.t !== 'li') h += '</ul>'; return; }
      h += b.t === 'h2' ? '<h2>' + esc(b.x) + '</h2>' : b.t === 'h3' ? '<h3>' + esc(b.x) + '</h3>' : '<p>' + esc(b.x) + '</p>';
    });
    if (faq) h += '</div>';
    return h;
  }
  function pageVisa() {
    var VISA = A(window.VISA).map(normalize), byV = {}; VISA.forEach(function (v) { byV[v.slug] = v; });
    var v = byV[pageId('nuoc') || ''];
    if (v) {
      var name = v.title.replace(/^Visa\s+/, '');
      if (!document.body.dataset.id) document.title = v.title + ' | Hay Tour';
      $('#visa-head').innerHTML = '<div class="crumbs"><a href="index.html">Trang chủ</a> › <a href="visa.html">Visa</a> › ' + esc(name) + '</div><h1 style="margin:0">' + esc(v.title) + '</h1><p class="lead-sm">' + esc(v.lead) + '</p>' +
        '<p class="row-btns" style="margin-top:16px"><a class="btn btn-primary" href="' + tel(CONFIG.hotline) + '">' + icon('phone') + 'Gọi ' + CONFIG.hotline + '</a><a class="btn btn-green" href="#dang-ky">Đăng ký tư vấn visa ' + esc(name) + '</a></p>';
      $('#visa-body').innerHTML = '<div class="container"><article class="prose guide">' + visaGuide(v) +
        '<p class="muted">Danh mục trên là hướng dẫn chuẩn bị chung. Giấy tờ, phí và thời gian xét duyệt do cơ quan lãnh sự quyết định và có thể thay đổi; Hay Tour sẽ xác nhận lại theo hồ sơ cụ thể của Quý khách.</p>' +
        '<p><a class="btn btn-outline" href="visa.html">' + icon('left') + 'Xem visa các nước khác</a></p></article></div>';
      $('#visa-steps').hidden = true; $('#visa-faq').hidden = true;
    }
    $('#countries').innerHTML = VISA_REGIONS.map(function (r) {
      return '<div class="vregion"><h3>' + r[0] + '</h3><div class="chips big">' + r[1].filter(function (s) { return byV[s]; }).map(function (s) {
        return '<a class="chip' + (v && v.slug === s ? ' on' : '') + '" href="visa.html?nuoc=' + s + '">' + esc(byV[s].title.replace(/^Visa\s+/, '')) + '</a>';
      }).join('') + '</div></div>';
    }).join('');
    $('#lead').innerHTML = leadForm('', v ? 'Tư vấn ' + v.title : 'Tư vấn visa');
    bindLeadForms();
  }

  /* ===== Khởi động ===== */
window.__render = (function () {
    var page = document.body.dataset.page;
    initLinks();
    initChrome({ list: 'list', detail: 'list', sched: 'sched', journal: 'journal', article: 'journal', about: 'about', guide: 'journal', visa: 'visa' }[page] || '');
    ({ home: pageHome, list: pageList, detail: pageDetail, sched: pageSchedule, journal: pageJournal, article: pageArticle, about: pageAbout, guide: pageGuide, visa: pageVisa }[page] || function () { })();
    tidyAddress();
    // Nội dung dựng sau khi trang mở, nên tự cuộn tới mục ghi sau dấu #
    var at = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (at) at.scrollIntoView({ behavior: 'instant' });
  });
  window.HAYTOUR = { CONFIG: CONFIG, TOURS: TOURS, ARTICLES: ARTICLES, EXTRA_ROWS: EXTRA_ROWS };
}

function onReady(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

/* ===== Lịch tour từ Google Sheet =====
   Lỗi mạng, Sheet bị khóa hoặc sai cột: web tự dùng bản đọc được gần nhất, rồi tới lịch lưu sẵn trong data/. */
(function () {
  var KEY = 'ht-lich-' + HT_SHEET_ID, FRESH = 60e3, KEEP = 7 * 864e5, WAIT = 3500, started = false;
  function start(d) { if (started) return; started = true; if (d) window.HT_LICH = d; haytourApp(); }
  if (!HT_SHEET_ID) { start(null); return; }

  function table(res, need) {
    if (!res || res.status === 'error' || !res.table) return null;
    var at = {};
    res.table.cols.forEach(function (c, i) { at[(c.label || '').trim()] = i; });
    if (need.some(function (n) { return !(n in at); })) return null;
    return res.table.rows.map(function (r) {
      var o = {};
      need.forEach(function (n) { var c = r.c[at[n]]; o[n] = c && c.v != null ? c.v : ''; });
      return o;
    });
  }
  function day(v) {
    var m = String(v).match(/^Date\((\d+),(\d+),(\d+)/);
    return m ? m[1] + '-' + ('0' + (+m[2] + 1)).slice(-2) + '-' + ('0' + m[3]).slice(-2) : '';
  }
  function price(v) { v = typeof v === 'number' ? v : parseInt(String(v).replace(/\D/g, ''), 10); return v > 100000 ? v : 0; }
  function hidden(v) { return /^không/i.test(String(v).trim()); }
  function build(a, b) {
    var deps = table(a, ['Tên tour', 'Ngày đi', 'Ngày về', 'Giá', 'Tình trạng', 'Hiện trên web', 'Mã tour']);
    var list = table(b, ['Mã tour', 'Giá từ', 'Hiện trên web']);
    if (!deps || !list) return null;
    var out = { deps: [], tours: {} };
    list.forEach(function (r) { if (r['Mã tour']) out.tours[r['Mã tour']] = { price: price(r['Giá từ']), hide: hidden(r['Hiện trên web']) }; });
    deps.forEach(function (r) {
      var d = day(r['Ngày đi']), name = String(r['Tên tour']).trim();
      if (!d || !name || hidden(r['Hiện trên web'])) return;
      out.deps.push({ id: String(r['Mã tour']), name: name, a: d, b: day(r['Ngày về']), price: price(r['Giá']), state: String(r['Tình trạng']).trim() });
    });
    return out.deps.length ? out : null;
  }

  var old = null;
  try { old = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { }
  var age = old ? Date.now() - old.at : Infinity;
  if (age < FRESH) { start(old.d); return; }
  function fallback() { start(age < KEEP ? old.d : null); }

  var got = {};
  function ask(n, sheet) {
    var fn = 'htLich' + n, s = document.createElement('script');
    window[fn] = function (res) {
      got[n] = res;
      if (!got[1] || !got[2]) return;
      var d = build(got[1], got[2]);
      if (!d) { fallback(); return; }
      try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), d: d })); } catch (e) { }
      start(d);
    };
    s.src = 'https://docs.google.com/spreadsheets/d/' + HT_SHEET_ID + '/gviz/tq?headers=1&sheet=' + encodeURIComponent(sheet) + '&tqx=responseHandler:' + fn;
    s.onerror = fallback;
    s.onload = function () { if (!got[n]) fallback(); };
    document.head.appendChild(s);
  }
  ask(1, 'Lịch tour');
  ask(2, 'Danh sách tour');
  setTimeout(fallback, WAIT);
})();
