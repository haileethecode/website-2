# Người dẫn đường đáng tin cậy

Website Hay Tour, bản có trang chủ mở bằng phim du lịch tràn màn hình.
Khách chính là người Việt 50 đến 70 tuổi: chữ to, tương phản cao, nút lớn, câu ngắn.

Web tĩnh thuần HTML, CSS và JavaScript. Không cần cài gì, không có bước build.

## Chạy thử

Mở bằng một máy chủ tĩnh bất kỳ tại thư mục gốc, ví dụ:

```
python -m http.server 8000
```

rồi vào `http://localhost:8000`. Không mở thẳng file `index.html` bằng cách bấm đúp.

## Dành cho ChatGPT hoặc người dựng lại

Đọc theo đúng thứ tự này:

1. `index.html`: khung trang và thứ tự nạp file.
2. `data/pages-html.js`: HTML của từng trang. Trang chủ là mục có `p: "home"`.
3. `assets/phim.js`: phim đầu trang, gồm danh sách cảnh `CANH`, câu chữ, tốc độ phát, vị trí cắt trên điện thoại.
4. `assets/style.css`: toàn bộ giao diện. Màu và cỡ chữ nằm trong `:root` ở đầu file. Phần menu và phim nằm cuối file.
5. `assets/app.js`: menu, thẻ tour, tìm kiếm, bộ lọc, lịch khởi hành, trang chi tiết tour, bản đồ, liên hệ.
6. `assets/router.js`: chuyển trang bằng dấu `#` và đường dẫn ảnh.

Muốn dựng lại giống hệt thì **chép nguyên** các thư mục `anh/`, `phim/`, `data/` và giữ nguyên CSS. Đừng vẽ lại ảnh, đừng viết lại câu chữ, giá hay lịch.

Câu lệnh gợi ý:

> Đọc README.md rồi đọc các file theo thứ tự trong đó. Dựng lại website này giống hệt: cùng bố cục, màu, phông chữ, câu chữ, hiệu ứng phim và menu. Dùng lại ảnh, video và dữ liệu có sẵn trong repo, không thay bằng ảnh khác, không tự thêm thông tin.

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `assets/` | CSS, JavaScript, logo |
| `data/tours.js`, `data/catalog.js` | Tour, giá, lịch khởi hành |
| `data/articles.js`, `data/pages.js`, `data/visa.js` | Nhật ký, giới thiệu, hướng dẫn visa |
| `data/points.js`, `data/land.js` | Tọa độ điểm đến và đường bờ biển cho bản đồ |
| `anh/lon/`, `anh/nho/` | Ảnh cỡ lớn và cỡ thẻ |
| `anh/bando/` | Ảnh vệ tinh nền bản đồ |
| `phim/` | Phim đầu trang cho máy tính, ảnh chờ, ảnh đoàn |
| `phim/nho/` | Phim bản nhẹ cho điện thoại |

Ảnh trong dữ liệu ghi dạng `x-img:ten-anh.jpg`. `assets/router.js` đổi thành `anh/lon/ten-anh.jpg` hoặc `anh/nho/ten-anh.jpg`.

## Phông chữ và thư viện

- Be Vietnam Pro (tiêu đề), Open Sans (nội dung), từ Google Fonts.
- Leaflet 1.9.4 cho bản đồ.

## Quy ước câu chữ

- Không dùng dấu gạch ngang dài.
- Không tự thêm số liệu, giải thưởng hay lời khách khen chưa có nguồn.
- Gọi khách là "Quý khách".

## Lưu ý trước khi công khai

- Form liên hệ chưa gửi đi đâu, cần nối với hệ thống nhận thông tin.
- Một số ảnh và cảnh phim nhìn rõ mặt khách. Cần khách đồng ý trước khi đăng công khai.
- Cảnh Hồ Xanh Biei do deka quay, giấy phép [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), nguồn [YouTube](https://www.youtube.com/watch?v=XNx2aYZ8GJE) qua Wikimedia Commons, đã cắt ngắn và thu nhỏ. Bắt buộc giữ dòng ghi tên trên phim.
- Ảnh vệ tinh: NASA Blue Marble. Đường bờ biển: Natural Earth.
- Ảnh, logo và nội dung thuộc Hay Tour, không phải mã nguồn mở.
