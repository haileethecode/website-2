/* HTML của từng trang: f là tên file, p là loại trang, t là tiêu đề, h là nội dung */
window.PAGES_HTML = [
/* ===== bai-viet.html ===== */
{ f: "bai-viet.html", p: "article", t: "Bài viết | Hay Tour",
 h: `<main id="main">

</main>` },

/* ===== cam-nang.html ===== */
{ f: "cam-nang.html", p: "guide", t: "Cẩm nang đi Nam Cực | Hay Tour",
 h: `<main id="main">
  <header class="tour-hero"><img src="x-img:polar-nam-cuc-cung-hay-tour.webp" alt="Đoàn Hay Tour tại Nam Cực" fetchpriority="high"><div class="container">
    <div class="crumbs"><a href="index.html">Trang chủ</a> › <a href="tour.html?id=nam-cuc">Tour Nam Cực</a> › Cẩm nang</div>
    <p class="kicker">Cẩm nang trước giờ lên tàu</p>
    <h1>Đi Nam Cực cần chuẩn bị gì?</h1>
    <p class="lead" id="guide-lead"></p>
  </div></header>
  <div class="container">
    <nav class="chips toc no-print" id="toc" aria-label="Mục lục"></nav>
    <article class="prose guide" id="guide" data-gallery></article>
    <div class="box cta-box"><h2>Còn điều gì chưa rõ?</h2><p>Hồ sơ, bảo hiểm hay hành lý của chuyến mình, gọi Hay Tour để được hướng dẫn theo đúng đợt khởi hành.</p>
      <p class="row-btns"><a class="btn btn-primary" href="tel:0917795991">Gọi 0917 795 991</a><a class="btn btn-green" href="tour.html?id=nam-cuc">Xem tour Nam Cực</a><a class="btn btn-outline" href="bai-viet.html?id=dao-livingston-nam-cuc">Đọc nhật ký Nam Cực</a></p></div>
  </div>
</main>` },

/* ===== index.html ===== */
{ f: "index.html", p: "home", t: "Hay Tour: Tour du lịch nước ngoài trọn gói",
 h: `<main id="main">
<section class="ht-hybrid" aria-labelledby="ht-hybrid-title">
  <img class="ht-hybrid__image" src="assets/hero-hoa/hunza-1280.webp" srcset="assets/hero-hoa/hunza-720.webp 720w, assets/hero-hoa/hunza-1280.webp 1280w, assets/hero-hoa/hunza-2000.webp 2000w" sizes="100vw" alt="" fetchpriority="high" width="1280" height="509">
  <div class="ht-hybrid__content">
    <p class="ht-hybrid__brand">Đi tour <span>Hay</span>. Không đi lối mòn.</p>
    <h1 id="ht-hybrid-title">Mùa hoa mơ nở<br>dưới chân núi tuyết.</h1>
    <form class="ht-hybrid__search" action="tours.html" method="get" role="search" aria-label="Tìm tour">
      <label class="ht-hybrid__destination"><span class="ht-hybrid__sr">Quý khách muốn đi đâu?</span><input type="search" name="q" placeholder="Quý khách muốn đi đâu?" enterkeyhint="search"></label>
      <label class="ht-hybrid__month"><span class="ht-hybrid__sr">Tháng đi</span><select name="month" id="ht-hybrid-month"><option value="">Tháng nào cũng được</option></select></label>
      <button type="submit">Tìm tour</button>
    </form>
  </div>
</section>
<section class="section" id="sap-di" aria-labelledby="up-title">
    <div class="container">
      <div class="section-head">
        <div><span class="eyebrow">Đăng ký sớm, giữ chỗ đẹp</span><h2 id="up-title">TOUR CHẮC CHẮN KHỞI HÀNH</h2></div>
        <a class="btn btn-outline only-wide" href="lich-khoi-hanh.html">Xem toàn bộ lịch khởi hành</a>
      </div>
      <div class="grid" id="upcoming"></div>
      <a class="btn btn-outline btn-block only-phone" href="lich-khoi-hanh.html">Xem toàn bộ lịch khởi hành</a>
    </div>
  </section>

  <section class="section alt" aria-labelledby="reg-title">
    <div class="container">
      <div class="section-head"><div><h2 id="reg-title">Quý khách muốn đi đâu?</h2><p>Chọn châu lục, rồi bấm vào tên nước hoặc ghim trên bản đồ để xem các tour.</p></div></div>
      <div class="explore" id="explore"></div>
    </div>
  </section>

  <section class="section" aria-labelledby="sp-title">
    <div class="container">
      <div class="section-head"><div><span class="eyebrow">Tour độc lạ</span><h2 id="sp-title">Những nơi ít người Việt từng đặt chân</h2><p>Nam Cực, Trung Á, Iraq, Afghanistan, Madagascar… Đoàn nhỏ, có trưởng đoàn Hay Tour đi cùng từ đầu đến cuối.</p></div><a class="btn btn-outline only-wide" href="tours.html?style=doc-la">Xem tất cả tour độc lạ</a></div>
      <div class="grid" id="special"></div>
      <a class="btn btn-outline btn-block only-phone" href="tours.html?style=doc-la">Xem tất cả tour độc lạ</a>
    </div>
  </section>

  <section class="section alt" aria-labelledby="ceo-title">
    <div class="container ceo">
      <div class="ceo-photo"><img src="x-img:truong.jpg" alt="Ông Trần Văn Trường, Giám đốc điều hành Hay Tour" loading="lazy"></div>
      <div>
        <span class="eyebrow">Thư ngỏ</span><h2 id="ceo-title">Kính gửi Quý khách hàng</h2>
        <blockquote>
          <p>Tôi là Trần Văn Trường, Giám đốc điều hành Hay Tour. Với gần 20 năm kinh nghiệm dẫn tour quốc tế, tôi đã có dịp đến 120 quốc gia và vùng lãnh thổ.</p>
          <p>Tôi tin rằng du lịch không đơn thuần là di chuyển mà còn là cơ hội mở rộng tầm nhìn, hiểu biết và kết nối. Đội ngũ Hay Tour luôn trân trọng và đồng hành cùng Quý khách trên mọi hành trình.</p>
          <cite>Trần Văn Trường, Giám đốc điều hành</cite>
        </blockquote>
        <a class="btn btn-outline" href="ve-hay-tour.html">Đọc thư đầy đủ</a>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="jr-title">
    <div class="container">
      <div class="section-head"><div><h2 id="jr-title">Chuyện kể từ những chuyến đi</h2><p>Do trưởng đoàn và khách Hay Tour viết lại, đọc để hình dung chuyến đi trước khi quyết định.</p></div><a class="btn btn-outline" href="nhat-ky.html">Đọc tất cả bài viết</a></div>
      <div class="grid" id="journal"></div>
    </div>
  </section>

  <section class="section alt" aria-labelledby="fb-title">
    <div class="container">
      <div class="section-head"><div><h2 id="fb-title">Lời chia sẻ sau chuyến đi</h2></div></div>
      <div class="greview" id="greview"></div>
      <h3>Khách viết trên Google Maps</h3>
      <div class="quotes gg">
        <figure class="quote"><div class="stars" role="img" aria-label="5 sao">★★★★★</div><p>“Mình có cơ hội đồng hành cùng Hay Tour đến Nepal, nhớ nhất là trải nghiệm <mark>đi máy bay ngắm đỉnh Everest</mark>, đi cafe ngắm dãy Himalaya hùng vĩ. […] Chắc chắn sẽ quay trở lại đi cùng Hay Tour”</p><footer>Ngo Uyen<small>Đánh giá trên Google Maps</small></footer></figure>
        <figure class="quote"><div class="stars" role="img" aria-label="5 sao">★★★★★</div><p>“Cảm ơn Hay Tour đã thiết kế cho gia đình chúng tôi một chuyến đi tuyệt vời […] <mark>Mãi nhớ hai bạn và món ăn hỗ trợ đoàn đậm tình quê hương</mark> "Mắm ruốc xào" của em Dương”</p><footer>nhan tran<small>Đánh giá trên Google Maps</small></footer></figure>
        <figure class="quote"><div class="stars" role="img" aria-label="5 sao">★★★★★</div><p>“Nhờ có "HAY TOUR" mà tôi và người thân mới có được trải nghiệm tuyệt vời như vậy. <mark>Mọi thứ thật sự xứng đáng với số tiền đã bỏ ra.</mark>”</p><footer>Nguyễn Lộc Thành<small>Đánh giá trên Google Maps</small></footer></figure>
        <figure class="quote"><div class="stars" role="img" aria-label="5 sao">★★★★★</div><p>“Nhân viên nhiệt tình, chu đáo […] tổ chức đêm Gala cho đoàn trên cả tuyệt vời. <mark>Chúng tôi hy vọng tiếp tục cùng công ty nhiều chuyến đi</mark> trong và ngoài nước trong thời gian tới”</p><footer>Hoang Mai<small>Đánh giá trên Google Maps</small></footer></figure>
      </div>
      <h3 class="doan-tua">Những đoàn đã đi cùng Hay Tour</h3>
      <div class="doan">
        <figure><img src="phim/doan/thuy-si.jpg" width="960" height="720" loading="lazy" alt="Đoàn khách Hay Tour chụp chung giữa rừng lá vàng ở Thụy Sĩ"><figcaption><b>Thụy Sĩ</b> Tháng 10/2025</figcaption></figure>
        <figure><img src="phim/doan/myanmar.jpg" width="960" height="720" loading="lazy" alt="Đoàn khách Hay Tour trước ngôi chùa dát vàng ở Myanmar"><figcaption><b>Myanmar</b> Tháng 5/2026</figcaption></figure>
        <figure><img src="phim/doan/ai-cap.jpg" width="960" height="720" loading="lazy" alt="Đoàn khách Hay Tour trước kim tự tháp Ai Cập"><figcaption><b>Ai Cập</b> Tháng 11/2026</figcaption></figure>
        <figure><img src="phim/doan/madagascar.jpg" width="960" height="720" loading="lazy" alt="Khách Hay Tour ngồi thuyền độc mộc trên sông Manambolo, Madagascar"><figcaption><b>Madagascar</b> Tháng 7/2026</figcaption></figure>
        <figure><img src="phim/doan/giang-nam.jpg" width="960" height="720" loading="lazy" alt="Đoàn khách Hay Tour giữa hàng cây mùa thu ở Giang Nam, Trung Quốc"><figcaption><b>Giang Nam, Trung Quốc</b> Tháng 11/2026</figcaption></figure>
        <figure><img src="phim/doan/nepal.jpg" width="960" height="720" loading="lazy" alt="Ly cà phê nóng trước dãy Himalaya lúc bình minh, Nepal"><figcaption><b>Nepal</b> Tháng 9/2026</figcaption></figure>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="why-title">
    <div class="container">
      <div class="section-head"><div><span class="eyebrow">Vì sao chọn Hay Tour</span><h2 id="why-title">Đi xa mà vẫn an tâm như ở nhà</h2></div></div>
      <div class="why">
        <div class="item"><div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="7"/><path d="M8.2 13.9 7 23l5-3 5 3-1.2-9.1"/></svg></div><h3>Chuyên nghiệp</h3><p>Người dẫn đường giàu kinh nghiệm, nhiệt tình; lãnh đạo được đào tạo chính quy và am hiểu từng tuyến tour.</p></div>
        <div class="item"><div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg></div><h3>Uy tín</h3><p>Ban điều hành hơn 20 năm trong ngành du lịch, được nhiều khách hàng tin tưởng chọn lại.</p></div>
        <div class="item"><div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/></svg></div><h3>Giá trọn gói rõ ràng</h3><p>Ghi rõ những gì đã bao gồm và chưa bao gồm trong giá, Quý khách không lo phát sinh bất ngờ.</p></div>
        <div class="item"><div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg></div><h3>Trưởng đoàn đồng hành</h3><p>Trưởng đoàn Việt Nam theo suốt hành trình, chăm sóc đoàn từng chút một.</p></div>
      </div>
    </div>
  </section>

  <section class="section joined" id="visa" aria-labelledby="visa-title">
    <div class="container band">
      <div><h2 id="visa-title">Visa & vé máy bay</h2><p>Hay Tour hướng dẫn hồ sơ visa theo từng nước và đặt vé máy bay trong, ngoài nước. Quý khách chưa rõ cần giấy tờ gì? Gọi hoặc để lại số, chuyên viên sẽ đọc danh sách cùng Quý khách.</p></div>
      <div class="band-actions"><a class="btn btn-green" href="visa.html">Xem hướng dẫn visa</a><a class="btn btn-outline" href="cam-nang.html">Cẩm nang đi Nam Cực</a></div>
    </div>
  </section>

  <section class="section alt" id="lien-he" aria-labelledby="ct-title">
    <div class="container">
      <div class="section-head"><div><span class="eyebrow">Liên hệ</span><h2 id="ct-title">Gọi hoặc nhắn Zalo cho Hay Tour</h2><p>Nhân viên Hay Tour sẽ đọc lịch trình, giải thích giá và hướng dẫn thủ tục từng bước.</p></div></div>
      <div id="contact"></div>
      <h3 class="ct-h">Số điện thoại từng chuyên viên tư vấn</h3>
      <div class="team" id="team"></div>
    </div>
  </section>

</main>` },

/* ===== lich-khoi-hanh.html ===== */
{ f: "lich-khoi-hanh.html", p: "sched", t: "Lịch khởi hành | Hay Tour",
 h: `<main id="main">
  <div class="page-head"><div class="container">
    <div class="crumbs"><a href="index.html">Trang chủ</a> › Lịch khởi hành</div>
    <h1 style="margin:0 0 6px">Lịch khởi hành theo tháng</h1>
    <p style="margin:0;color:var(--ink-2)">Chọn tháng Quý khách muốn đi để xem các tour và giá. Gọi <a href="tel:0917795991">0917 795 991</a> để giữ chỗ.</p>
  </div></div>
  <div class="container section" style="padding-top:28px">
    <nav class="chips" id="jump" aria-label="Chọn tháng" style="margin-bottom:32px"></nav>
    <div id="schedule"></div>
    <section class="month"><h2>Tour đang cập nhật lịch mới</h2><p style="color:var(--ink-2)">Các tour dưới đây đang được lên lịch cho mùa tới, Quý khách gọi để đăng ký sớm.</p><div class="grid" id="nodate"></div></section>
  </div>
</main>` },

/* ===== nhat-ky.html ===== */
{ f: "nhat-ky.html", p: "journal", t: "Nhật ký hành trình | Hay Tour",
 h: `<main id="main">
  <div class="page-head"><div class="container">
    <div class="crumbs"><a href="index.html">Trang chủ</a> › Nhật ký hành trình</div>
    <h1 style="margin:0">Nhật ký hành trình</h1>
    <p class="lead-sm">Chuyện kể từ những chuyến đi, do trưởng đoàn và khách Hay Tour viết lại. Đọc để hình dung nơi mình sắp đến.</p>
  </div></div>
  <section class="section" style="padding-top:28px"><div class="container">
    <div class="chips" id="places" role="group" aria-label="Lọc theo nơi đến"></div>
    <p id="acount" class="muted" aria-live="polite"></p>
    <div class="grid" id="articles"></div>
  </div></section>
</main>` },

/* ===== tour.html ===== */
{ f: "tour.html", p: "detail", t: "Chi tiết tour | Hay Tour",
 h: `<main id="main"></main>` },

/* ===== tours.html ===== */
{ f: "tours.html", p: "list", t: "Tour du lịch | Hay Tour",
 h: `<main id="main">
  <div class="page-head"><div class="container">
    <div class="crumbs"><a href="index.html">Trang chủ</a> › Tour du lịch</div>
    <h1 id="list-title" style="margin:0">Tất cả tour du lịch</h1>
    <form class="bigsearch" id="bigsearch" role="search" onsubmit="return false"><label for="f-q">Tìm tour theo tên nơi đến</label><div class="bigsearch-row"><input id="f-q" type="search" placeholder="Ví dụ: Nhật Bản, Ai Cập, Nam Cực…" autocomplete="off"><button class="btn btn-primary" type="submit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.6-4.6"/></svg>Tìm tour</button></div></form>
  </div></div>
  <div class="container listing">
    <aside class="filters" id="filters" aria-label="Bộ lọc tour">
      <h2>Lọc tour</h2>
      <div class="field"><label for="f-region">Điểm đến</label><select id="f-region"></select></div>
      <div class="field"><label for="f-month">Tháng khởi hành</label><select id="f-month"></select></div>
      <div class="field"><label for="f-budget">Ngân sách mỗi người</label><select id="f-budget"></select></div>
      <div class="field"><label for="f-len">Số ngày</label><select id="f-len"></select></div>
      <label class="check"><input type="checkbox" id="f-rare"> Chỉ xem tour độc lạ</label>
      <button class="btn btn-outline" type="button" id="reset">Xóa bộ lọc</button>
    </aside>
    <div>
      <div class="result-bar">
        <p id="count" style="margin:0" aria-live="polite"></p>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-outline filter-toggle" type="button" aria-controls="filters" aria-expanded="false">Lọc tour</button>
          <div class="field"><label for="sort">Sắp xếp:</label><select id="sort"><option value="date">Ngày đi gần nhất</option><option value="price-asc">Giá thấp đến cao</option><option value="price-desc">Giá cao đến thấp</option><option value="days">Ít ngày trước</option></select></div>
        </div>
      </div>
      <div id="results"></div>
    </div>
  </div>
</main>` },

/* ===== ve-hay-tour.html ===== */
{ f: "ve-hay-tour.html", p: "about", t: "Về Hay Tour: Câu chuyện, tầm nhìn và người dẫn đường",
 h: `<main id="main">
  <div class="page-head"><div class="container">
    <div class="crumbs"><a href="index.html">Trang chủ</a> › Về Hay Tour</div>
    <h1 style="margin:0">Về Hay Tour</h1>
    <p class="lead-sm">Những hành trình khám phá thế giới, dành cho người muốn đi xa và hiểu thêm về nơi mình đến.</p>
  </div></div>
  <section class="section" style="padding-top:28px"><div class="container"><article class="prose about" id="about" data-gallery></article></div></section>
  <section class="section alt" id="lien-he" aria-labelledby="ct-title">
    <div class="container">
      <div class="section-head"><div><span class="eyebrow">Liên hệ</span><h2 id="ct-title">Gọi hoặc nhắn Zalo cho Hay Tour</h2><p>Nhân viên Hay Tour sẽ đọc lịch trình, giải thích giá và hướng dẫn thủ tục từng bước.</p></div></div>
      <div id="contact"></div>
      <h3 class="ct-h">Số điện thoại từng chuyên viên tư vấn</h3>
      <div class="team" id="team"></div>
    </div>
  </section>
</main>` },

/* ===== visa.html ===== */
{ f: "visa.html", p: "visa", t: "Hướng dẫn visa | Hay Tour",
 h: `<main id="main">
  <div class="page-head"><div class="container" id="visa-head">
    <div class="crumbs"><a href="index.html">Trang chủ</a> › Visa</div>
    <h1 style="margin:0">Visa: Hay Tour đi cùng Quý khách từng bước</h1>
    <p class="lead-sm">Mỗi nước một yêu cầu, mỗi hồ sơ một khác. Quý khách không cần tự tìm hiểu, chuyên viên Hay Tour sẽ gửi đúng danh sách giấy tờ cho trường hợp của mình.</p>
  </div></div>
  <div id="visa-body"></div>
  <section class="section" id="visa-steps" style="padding-top:28px"><div class="container">
    <h2>Làm visa cùng Hay Tour diễn ra thế nào?</h2>
    <ol class="steps">
      <li><b>Cho Hay Tour biết nước định đến và ngày đi</b><span>Gọi, nhắn Zalo hoặc để lại số bên dưới. Nếu Quý khách đã đăng ký tour, Hay Tour tự liên hệ.</span></li>
      <li><b>Nhận danh sách giấy tờ riêng cho mình</b><span>Chuyên viên hỏi vài thông tin (công việc, chuyến đi trước đây, đi cùng ai) rồi gửi danh sách phù hợp.</span></li>
      <li><b>Chuẩn bị và gửi hồ sơ</b><span>Hay Tour xem lại từng giấy tờ, nhắc phần còn thiếu, hướng dẫn điền tờ khai trước khi nộp.</span></li>
      <li><b>Nộp hồ sơ, lấy sinh trắc học nếu nước đó yêu cầu</b><span>Hay Tour báo trước lịch hẹn, địa điểm và những gì cần mang theo.</span></li>
      <li><b>Nhận kết quả</b><span>Thời gian xét duyệt do cơ quan lãnh sự quyết định. Hay Tour theo dõi và báo ngay khi có kết quả.</span></li>
    </ol>
    <p class="muted">Danh sách giấy tờ, phí và thời gian xét duyệt thay đổi theo từng nước và từng thời điểm. Hay Tour sẽ xác nhận lại khi tư vấn; trang này không thay cho hướng dẫn chính thức của cơ quan lãnh sự.</p>
  </div></section>

  <section class="section alt"><div class="container">
    <div class="section-head"><div><span class="eyebrow">Hướng dẫn theo nước</span><h2>Quý khách cần visa nước nào?</h2><p>Bấm tên nước để xem cần chuẩn bị những gì.</p></div></div>
    <div id="countries"></div>
    <p class="muted" style="margin-top:20px">Chưa thấy nước cần đi? Để lại số bên dưới, Hay Tour kiểm tra giúp Quý khách.</p>
  </div></section>

  <section class="section" id="visa-faq"><div class="container">
    <h2>Câu hỏi thường gặp</h2>
    <div class="faq">
      <details><summary>Tôi đăng ký tour thì Hay Tour có lo visa luôn không?</summary><p>Có. Với tour cần visa, Hay Tour hướng dẫn hồ sơ cho từng khách trong đoàn. Chi phí visa đã gồm trong giá hay tính riêng được ghi ở mục "Giá tour đã bao gồm / chưa bao gồm" của từng tour.</p></details>
      <details><summary>Tôi lớn tuổi, đã nghỉ hưu thì có xin visa được không?</summary><p>Nhiều khách của Hay Tour đã nghỉ hưu vẫn đi Châu Âu, Nhật Bản, New Zealand… Giấy tờ chứng minh sẽ khác so với người đang đi làm; chuyên viên sẽ hướng dẫn cụ thể khi tư vấn.</p></details>
      <details><summary>Nên chuẩn bị trước bao lâu?</summary><p>Mỗi nước một khác. Quý khách nên liên hệ ngay khi chọn được tour để Hay Tour sắp lịch nộp hồ sơ kịp ngày khởi hành.</p></details>
      <details><summary>Không đi tour, chỉ làm visa thì sao?</summary><p>Hay Tour vẫn nhận tư vấn visa và đặt vé máy bay riêng. Quý khách để lại số, chuyên viên sẽ gọi lại.</p></details>
    </div>
  </div></section>

  <section class="section alt" id="dang-ky"><div class="container">
    <div class="box" style="max-width:820px"><h2>Đăng ký tư vấn visa</h2><p>Để lại tên và số điện thoại, chuyên viên Hay Tour gọi lại trong giờ làm việc.</p><div id="lead"></div></div>
  </div></section></main>` }
];
