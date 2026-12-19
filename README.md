# USAGI Coffee

Landing page tĩnh cho thương hiệu cà phê **USAGI** (Robusta & Arabica Lâm Đồng) — *Good coffee fits into your day.*

🌐 Demo: https://deepblue0cean.github.io/usagi-coffee/

## Tính năng

- Hero slider (Arabica, Robusta, phin cà phê) đặt trong khung 16:9 đúng toạ độ artboard 1920×1080; chữ, túi, hạt là các lớp riêng: hạt bay vào theo chiều sâu, sản phẩm nổi lên, chữ trượt ra từ mép sản phẩm
- Chuyển slide bằng mũi tên, phím ← →, hoặc vuốt ngang trên màn cảm ứng; tự chuyển mỗi 6 giây, dừng khi rê chuột hoặc focus; parallax theo chuột
- Story, Journal, Contact dùng chữ thật (chọn, tìm, dịch được), hiện có chiều sâu khi cuộn tới; ảnh mở khung kèm zoom-out, 4 ly ở bước 05 bật lên trên mặt bàn đứng yên
- Trình phát nhạc ở phần Story với 5 bài lofi: phát, tạm dừng, chuyển bài, tua, tự sang bài kế; nhạc chỉ tải khi bấm phát. Điện thoại là thanh ngang gọn, màn lớn hơn là khung đứng như thiết kế
- Header cố định; các mục điều hướng cuộn tới và focus đúng nội dung
- Responsive từ 320px đến 4K: một cột dưới 600px, hai cột 600–1199px, đúng bố cục thiết kế từ 1200px
- Hỗ trợ `prefers-reduced-motion`, bàn phím, và vẫn đọc được khi JavaScript không chạy
- Không dùng framework, không cần build

## Cấu trúc

```
index.html   # nội dung và điều hướng trang
style.css    # giao diện responsive
script.js    # slider, vuốt, parallax, focus điều hướng, trình phát nhạc, hiện dần nội dung khi cuộn
asset/
  audio/     # 5 bài lofi của HoliznaCC0 (giấy phép CC0), nguồn ghi trong CREDITS.txt
  frame1/    # file thiết kế của hero (variant1 Robusta, variant2 Arabica, variant3 phin) – chỉ để tham chiếu
  frame2/    # file thiết kế gốc của Story, Journal, Contact + logo, nút – chỉ để tham chiếu
  fonts/     # Google Sans Flex và Inter (giấy phép OFL), đã rút gọn còn ký tự tiếng Việt + Latin cơ bản
  web/       # ảnh trang thật sự tải: hero/, story/, journal/, contact/, logo.webp, favicon.png, og.jpg
```

Ảnh trong `asset/web/` được xuất từ `frame1/` và `frame2/` (chủ yếu là WebP). Khi thiết kế đổi ảnh, xuất lại file tương ứng; khi đổi chữ, sửa thẳng trong `index.html`. Nếu cần ký tự ngoài tiếng Việt và Latin cơ bản, phải xuất lại font.

## Chạy local

Mở `index.html` trực tiếp bằng trình duyệt, hoặc chạy server tĩnh:

```bash
npx serve .
```

## Deploy (GitHub Pages)

Settings → Pages → Source: **Deploy from a branch** → `main` / `/ (root)`.

## Tuỳ chỉnh

- Cập nhật số điện thoại và liên kết Facebook trong `index.html` khi thông tin liên hệ thay đổi.
- Thay ảnh trong `asset/web/` khi cập nhật thiết kế.
- Đổi nhạc: chép file vào `asset/audio/`, sửa danh sách `tracks` trong `script.js` và `CREDITS.txt`; chỉ dùng nhạc có giấy phép cho phép.
- Sau khi sửa `style.css` hoặc `script.js`, tăng số `?v=` trong `index.html` để trình duyệt không dùng bản cũ trong cache.