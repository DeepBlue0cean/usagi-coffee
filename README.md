# USAGI Coffee

Landing page tĩnh cho thương hiệu cà phê **USAGI** (Robusta & Arabica Lâm Đồng) — *Good coffee fits into your day.*

🌐 Demo: https://deepblue0cean.github.io/usagi-coffee/

## Tính năng

- Hero slider (Arabica, Robusta, phin cà phê) đặt trong khung 16:9 đúng toạ độ artboard 1920×1080; chữ, túi, hạt là các lớp riêng: hạt bay vào theo chiều sâu, sản phẩm nổi lên, chữ trượt ra từ mép sản phẩm; parallax theo chuột; tạm dừng tự chuyển khi rê chuột/focus
- Story, Journal, Contact được tách từ ảnh thiết kế thành nền sạch + từng dòng chữ + từng ảnh; chữ hiện có chiều sâu (lật dựng, tiến từ xa, mờ → nét), ảnh mở khung kèm zoom-out, 4 ly ở bước 05 bật lên trên mặt bàn đứng yên
- Header cố định; các mục điều hướng cuộn tới và focus đúng nội dung
- Responsive, hỗ trợ `prefers-reduced-motion`
- Không dùng framework, không cần build

## Cấu trúc

```
index.html   # nội dung và điều hướng trang
style.css    # giao diện responsive
script.js    # slider, parallax, focus điều hướng, hiện dần nội dung khi cuộn
asset/
  frame1/    # component sản phẩm cho hero (variant1 Robusta, variant2 Arabica, variant3 phin)
  frame2/    # ảnh thiết kế gốc (Story, journal, contact chỉ để tham chiếu) + logo, nút
  web/       # lớp đã tách từ ảnh thiết kế: story/, journal/, contact/ (bg.jpg + text-NN.png + ảnh)
```

Các lớp trong `asset/web/` được tách từ `asset/frame2/*.png`; vị trí từng lớp nằm trong `style="--x;--y;--w"` (theo % kích thước artboard) ở `index.html`. Khi thiết kế đổi, cần tách lại các lớp này.

## Chạy local

Mở `index.html` trực tiếp bằng trình duyệt, hoặc chạy server tĩnh:

```bash
npx serve .
```

## Deploy (GitHub Pages)

Settings → Pages → Source: **Deploy from a branch** → `main` / `/ (root)`.

## Tuỳ chỉnh

- Cập nhật số điện thoại và liên kết Facebook trong `index.html` khi thông tin liên hệ thay đổi.
- Thay ảnh trong `asset/` khi cập nhật thiết kế.