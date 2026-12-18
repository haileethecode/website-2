/* Phim đầu trang chủ. Gọi window.__phim() mỗi lần trang chủ được dựng. */
window.__phim = function () {
  'use strict';
  const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const nhe = innerWidth < 800 || (navigator.connection && navigator.connection.saveData);
  const tep = v => `phim/${nhe ? 'nho/' : ''}${v}.mp4`;
  const mo = $('#mo'), man = $('#man');

  /* Phát thẳng trước; nơi nào không hỗ trợ phát từng đoạn thì tải trọn cảnh rồi phát */
  const kho = window.__kho = window.__kho || {};
  function gan(v, ten, choi) {
    v.addEventListener('playing', () => v.classList.add('ok'));
    v.addEventListener('error', () => {
      if (v._lai) return; v._lai = true;
      (kho[ten] = kho[ten] || fetch(tep(ten)).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => URL.createObjectURL(b))).then(u => { v.src = u; if (choi()) v.play().catch(() => { }); }).catch(() => { delete kho[ten]; });
    });
    v.src = tep(ten);
  }

  /* Kịch bản: cảnh quay, nơi chốn, dòng nhỏ, dòng lớn, điểm nhìn khi cắt cho điện thoại, tốc độ phát (bỏ trống là 1) */
  const CANH = [
    ['brienz', 'Hồ Brienz, Thụy Sĩ', 'Hay Tour, tour độc lạ 5 châu', 'Người dẫn đường đáng tin cậy', 30],
    ['faroe', 'Thác Múlafossur, quần đảo Faroe', '', 'Có những nơi cần người thạo đường.', 70],
    ['peru', 'Machu Picchu, Peru', '', 'Hay Tour đã đến 120 quốc gia.', 58],
    ['giza', 'Giza, Ai Cập', '', 'Hơn 20 năm dẫn khách đi xa.', 42],
    ['sutu', 'Đoàn Hay Tour ở Casela, Mauritius', '', 'Trưởng đoàn Việt Nam theo suốt chuyến.', 44, .45],
    /* Cảnh quay Biei của deka, giấy phép CC BY 3.0: bắt buộc giữ dòng ghi tên */
    ['biei', 'Hồ Xanh Biei, Hokkaido (quay: deka, CC BY 3.0)', '', 'Vé bay, khách sạn, visa có người lo.', 40, .8],
    ['brunei', 'Hoàng hôn cùng Hay Tour, Brunei', '', 'Quý khách chỉ việc ngắm nhìn.', 30]
  ];
  const tu = s => s.split(' ').map((w, i) => `<span class="tu" style="--i:${i}">${w}</span>`).join(' ');
  $('#canh').innerHTML = CANH.map((c, i) => `<div class="canh"><img src="phim/${c[0]}.jpg" alt="" style="object-position:${c[4]}% 50%" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}><video muted playsinline preload="none" style="object-position:${c[4]}% 50%"></video></div>`).join('');
  $('#cau').innerHTML = CANH.map((c, i) => `<div class="cau">${c[2] ? `<p class="nho">${tu(c[2])}</p>` : ''}<${i ? 'p' : 'h1'} class="to">${tu(c[3])}</${i ? 'p' : 'h1'}></div>`).join('');
  $('.vach').innerHTML = CANH.map((c, i) => `<button type="button" data-i="${i}" aria-label="Cảnh ${i + 1}"><i></i></button>`).join('');
  const canh = $$('.canh'), vid = canh.map(c => c.querySelector('video')), cau = $$('.cau'), vach = $$('.vach i'), noi = $('.noi'), dung = $('.dung');
  let so = 0, troi = 0, nghi = false, khuat = false, cu = 0;
  const nap = i => { const v = vid[i]; if (!v.src) { v.preload = 'auto'; v.defaultPlaybackRate = CANH[i][5] || 1; gan(v, CANH[i][0], () => so === i && !nghi); } return v; };
  function sang(i) {
    const v = nap(i), truoc = so; so = i; troi = 0;
    canh.forEach((c, k) => c.classList.toggle('on', k === i)); cau.forEach((c, k) => c.classList.toggle('on', k === i));
    if (truoc !== i) man.classList.remove('vua');
    noi.style.opacity = 0; setTimeout(() => { noi.textContent = CANH[so][1]; noi.style.opacity = 1; }, 500);
    try { v.currentTime = 0; } catch (e) { } if (!nghi) v.play().catch(() => { });
    if (truoc !== i) setTimeout(() => { if (so !== truoc) vid[truoc].pause(); }, 1400);
    setTimeout(() => nap((i + 1) % CANH.length), 1200);
  }
  function nhip(t) {
    if (!mo.isConnected) return;
    const d = Math.min(100, t - cu); cu = t;
    if (!nghi && !khuat && !document.hidden) {
      const v = vid[so], r = CANH[so][5] || 1, het = (v.duration > 2 ? v.duration : 7.5 * r) - 1.15 * r;
      troi = v.readyState > 2 && !v.paused ? Math.max(troi, v.currentTime) : troi + d / 1000 * r;
      vach.forEach((x, k) => x.style.setProperty('--p', k < so ? 1 : k === so ? Math.min(1, troi / het) : 0));
      if (troi >= het) sang((so + 1) % CANH.length);
    }
    requestAnimationFrame(nhip);
  }
  const hinh = n => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${n ? '<path d="M7 4v16l13-8z"/>' : '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>'}</svg>`;
  dung.innerHTML = hinh(false);
  dung.onclick = () => { nghi = !nghi; dung.innerHTML = hinh(nghi); dung.setAttribute('aria-label', nghi ? 'Cho phim chạy tiếp' : 'Tạm dừng phim'); nghi ? vid[so].pause() : vid[so].play().catch(() => { }); $$('video[data-v]').forEach(x => nghi ? x.pause() : x._thay && x.play().catch(() => { })); };
  $('.vach').onclick = e => { const b = e.target.closest('button'); if (b) sang(+b.dataset.i); };

  $('#tam').innerHTML = [
    ['bang', 40, 'Faroe, Iceland, Greenland', '13 ngày 12 đêm, khởi hành 18/06/2027.', 'Từ 365.000.000 đ', 'tour-faroe-iceland-greenland-13n12d'],
    ['peru', 58, 'Chile, Peru, Bolivia', '18 ngày 17 đêm. Ba đêm trên Đảo Phục Sinh, tàu Vistadome đến Machu Picchu.', 'Từ 328.000.000 đ', 'nam-my-18n17d'],
    ['giza', 42, 'Ai Cập', '12 ngày 11 đêm. Giza, đền đài dọc sông Nile và những ngày bên Biển Đỏ.', 'Từ 109.000.000 đ', 'ai-cap-song-nile']
  ].map(t => `<article class="tam"><img src="phim/${t[0]}.jpg" alt="" loading="lazy" style="object-position:${t[1]}% 50%"><video muted playsinline loop preload="none" data-v="${t[0]}" style="object-position:${t[1]}% 50%"></video><div class="le"><h2>${t[2]}</h2><p>${t[3]} <b>${t[4]}</b></p><a class="nut sang" href="tour.html?id=${t[5]}">Xem hành trình</a></div></article>`).join('');

  const loi = $('.loi p'); loi.innerHTML = loi.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
  const ch = $$('span', loi);
  function cuon() {
    if (!mo.isConnected) { removeEventListener('scroll', cuon); removeEventListener('resize', cuon); document.body.classList.remove('tren-phim'); return; }
    const h = innerHeight, k = Math.min(1, Math.max(0, scrollY / (mo.offsetHeight - h))); man.style.setProperty('--k', k.toFixed(4));
    document.body.classList.toggle('tren-phim', k <= .12); khuat = scrollY > mo.offsetHeight;
    const r = loi.getBoundingClientRect(), p = (h * .82 - r.top) / (r.height + h * .25); ch.forEach((c, i) => c.classList.toggle('s', i / ch.length < p));
  }
  addEventListener('scroll', cuon, { passive: true }); addEventListener('resize', cuon); cuon();
  const quay = new IntersectionObserver(es => es.forEach(e => { const v = e.target; v._thay = e.isIntersecting; if (e.isIntersecting) { if (!v.src) gan(v, v.dataset.v, () => v._thay && !nghi); if (!nghi) v.play().catch(() => { }); } else if (v.src) v.pause(); }), { threshold: .15 });
  $$('video[data-v]').forEach(v => quay.observe(v));
  $('#chon').onclick = e => { e.preventDefault(); $('#sap-di').scrollIntoView({ behavior: 'smooth' }); };
  sang(0); requestAnimationFrame(t => { cu = t; nhip(t); });
};
