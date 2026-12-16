# USAGI Coffee – Copilot Instructions

## Project
Landing page tĩnh cho thương hiệu cà phê USAGI (Robusta & Arabica Lâm Đồng), host trên GitHub Pages. Không framework, không bước build.

## Structure
- `index.html` – nội dung; `style.css` – giao diện/hiệu ứng; `script.js` – slider, reveal, parallax (vanilla JS).
- `asset/frame1/` – component sản phẩm của hero; `asset/frame2/` – ảnh thiết kế gốc + logo/nút; `asset/web/` – lớp nền/chữ/ảnh đã tách từ thiết kế, dùng trực tiếp trên trang.
- Các lớp đặt tuyệt đối theo % artboard qua biến `--x`, `--y`, `--w` (và `--h`) trong thuộc tính `style`.

## Conventions
- Giữ HTML/CSS/JS thuần, không thêm thư viện hay build tool nếu không được yêu cầu.
- Nội dung hiển thị bằng tiếng Việt, tiêu đề phong cách có thể dùng tiếng Anh như thiết kế. Thẻ `<html lang="vi">`.
- Màu và biến dùng `:root` trong `style.css` (`--bg`, `--bg2`, `--ink`, `--accent`, `--dark`); không hard-code màu mới nếu đã có biến phù hợp.
- Hiệu ứng cuộn: phần tử có `data-reveal` được `IntersectionObserver` thêm class `.is-in`; trạng thái chờ chỉ áp dụng dưới `.js`. Không dùng scroll handler nặng, giữ `passive: true`.
- Tôn trọng `prefers-reduced-motion` và responsive (breakpoint 760px).
- Ảnh phải có `alt`; ảnh dưới màn hình đầu tiên dùng `loading="lazy"`; ưu tiên WebP, có `width`/`height` để tránh layout shift.
- Đường dẫn tương đối (vd. `asset/web/story/bg.jpg`), không dùng đường dẫn tuyệt đối bắt đầu bằng `/`, vì trang chạy ở `/usagi-coffee/` trên GitHub Pages.

## Workflow
- Kiểm tra bằng cách mở `index.html` hoặc `npx serve .`; xem cả desktop và mobile (~390px).
- Commit nhỏ, message ngắn gọn bằng tiếng Anh (vd. `Add hero slider`).
- Cập nhật `README.md` khi đổi cấu trúc hoặc cách deploy.
- Không commit thông tin bí mật; email/link liên hệ hiện là giá trị mẫu cần thay.
