# USAGI Coffee – Copilot Instructions

## Project
Landing page tĩnh cho thương hiệu cà phê USAGI (Robusta & Arabica Lâm Đồng), host trên GitHub Pages. Không framework, không bước build.

## Structure
- `index.html` – nội dung; `style.css` – giao diện/hiệu ứng; `script.js` – slider, vuốt, trình phát nhạc, reveal, parallax (vanilla JS).
- `asset/frame1/`, `asset/frame2/` – file thiết kế gốc, chỉ để tham chiếu, trang không tải; `asset/web/` – ảnh trang dùng thật; `asset/fonts/` – Google Sans Flex và Inter đã rút gọn ký tự (OFL); `asset/audio/` – nhạc CC0, nguồn trong `CREDITS.txt`.
- Hero: các lớp đặt theo % artboard 1920×1080 trong `.stage`, qua `--x`, `--y`, `--w` (sản phẩm, chữ) và `--cx`, `--cy`, `--w`, `--z` (hạt cà phê) trong thuộc tính `style`.
- Story, Journal, Contact là chữ thật và ảnh. Từ 1200px, kích thước tính bằng `--u` (1px trên artboard rộng 1920) để khớp thiết kế; mỗi dòng của thiết kế là một `.ln`. Dưới 1200px chữ tự xuống dòng.
- `.player` (Story): mặc định là thanh ngang cho điện thoại, khung đứng theo thiết kế khi đủ rộng và cao; danh sách bài ở mảng `tracks` trong `script.js`; không tải nhạc trước khi người dùng bấm phát.
- 4 ly của bước 05 đặt theo `--cx`, `--cw` (ly) và `--tx` (chữ) trên mỗi `.cup-card`.

## Conventions
- Giữ HTML/CSS/JS thuần, không thêm thư viện hay build tool nếu không được yêu cầu.
- Nội dung hiển thị bằng tiếng Việt, tiêu đề phong cách có thể dùng tiếng Anh như thiết kế. Thẻ `<html lang="vi">`.
- Màu và biến dùng `:root` trong `style.css` (`--bg`, `--bg2`, `--table`, `--ink`, `--dark`); không hard-code màu mới nếu đã có biến phù hợp.
- Hiệu ứng cuộn: phần tử có `data-reveal` (`title`, `text`, `lines`, `num`, `photo-left`, `photo-right`, `cup`) được `IntersectionObserver` thêm class `.is-in`; trạng thái chờ chỉ áp dụng dưới `.js`. Không dùng scroll handler nặng, giữ `passive: true`.
- Tôn trọng `prefers-reduced-motion` và responsive: dưới 600px một cột, 600–1199px hai cột, từ 1200px theo đúng thiết kế. Chữ nội dung không nhỏ hơn 13px, vùng chạm tối thiểu 44px cho nút.
- Ảnh phải có `alt`; ảnh dưới màn hình đầu tiên dùng `loading="lazy"`; ưu tiên WebP, có `width`/`height` để tránh layout shift.
- Đường dẫn tương đối (vd. `asset/web/story/bg.webp`), không dùng đường dẫn tuyệt đối bắt đầu bằng `/`, vì trang chạy ở `/usagi-coffee/` trên GitHub Pages.

## Workflow
- Kiểm tra bằng cách mở `index.html` hoặc `npx serve .`; xem cả desktop (1920, 1440), tablet (820) và mobile (390, 360, xoay ngang 844×390).
- Tăng số `?v=` của `style.css`/`script.js` trong `index.html` mỗi lần đổi hai file này.
- Commit nhỏ, message ngắn gọn bằng tiếng Anh (vd. `Add hero slider`).
- Cập nhật `README.md` khi đổi cấu trúc hoặc cách deploy.
- Không commit thông tin bí mật; email/link liên hệ hiện là giá trị mẫu cần thay.
