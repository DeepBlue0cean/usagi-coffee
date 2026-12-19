const nav = document.getElementById('nav');
const hero = document.querySelector('.hero');
const stage = hero.querySelector('.stage');
const slides = [...hero.querySelectorAll('.slide')];
const toggle = hero.querySelector('.toggle');
const title = document.getElementById('heroTitle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const AUTOPLAY_MS = 6000;
const LEAVE_MS = 650;

let current = -1;
let autoplayTimer = 0;
let heroVisible = true;
// Các lý do đang giữ slide đứng yên: 'user' (nút tạm dừng), 'hover', 'focus', 'drag'
const holds = new Set();
const leaveTimers = new WeakMap();

/* ---------- Header ---------- */

function updateHeader() {
  nav.classList.toggle('solid', window.scrollY > 24);
}

window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

nav.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', () => {
    const target = document.querySelector(link.hash);
    if (target) target.focus({ preventScroll: true });
  });
});

/* ---------- Hero slider ---------- */

// Giải mã ảnh trước khi chạy hiệu ứng để không có lớp nào "nhảy" vào giữa chừng.
// Chỉ chờ sản phẩm và chữ; mỗi hạt tự bay vào khi ảnh của nó sẵn sàng (.is-ready).
function decodeSlide(slide) {
  slide.querySelectorAll('.bean img').forEach(img => {
    img.decode().catch(() => {}).then(() => img.classList.add('is-ready'));
  });
  const main = [...slide.querySelectorAll('.product, .word')].map(img => img.decode().catch(() => {}));
  return Promise.race([Promise.all(main), new Promise(resolve => setTimeout(resolve, 3000))]);
}

function activate(slide) {
  // Hai khung hình để trình duyệt vẽ trạng thái chờ trước, rồi mới chuyển sang trạng thái hiện
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (slides[current] === slide && heroVisible) slide.classList.add('is-active');
  }));
}

function settle(slide) {
  slide.classList.remove('is-leaving');
  slide.style.transform = '';
}

function showSlide(index) {
  const next = (index + slides.length) % slides.length;
  if (next === current) return;

  const prev = slides[current];
  if (prev) {
    prev.classList.remove('is-active');
    prev.classList.add('is-leaving');
    prev.setAttribute('aria-hidden', 'true');
    clearTimeout(leaveTimers.get(prev));
    leaveTimers.set(prev, setTimeout(settle, LEAVE_MS, prev));
  }

  const slide = slides[next];
  const returning = slide.classList.contains('is-leaving');
  clearTimeout(leaveTimers.get(slide));
  settle(slide);
  slide.removeAttribute('aria-hidden');
  current = next;
  title.textContent = slide.dataset.title;
  placeLayers();
  decodeSlide(slide);
  // Slide đang rời đi mà được gọi lại thì quay ngược từ vị trí hiện tại, không chạy lại từ đầu
  if (returning) slide.classList.add('is-active');
  else activate(slide);

  decodeSlide(slides[(next + 1) % slides.length]);
}

function scheduleAutoplay() {
  clearTimeout(autoplayTimer);
  if (reducedMotion.matches || document.hidden || !heroVisible || holds.size) return;
  autoplayTimer = setTimeout(() => {
    showSlide(current + 1);
    scheduleAutoplay();
  }, AUTOPLAY_MS);
}

function hold(reason, on) {
  if (on) holds.add(reason);
  else holds.delete(reason);
  scheduleAutoplay();
}

function go(step) {
  showSlide(Math.max(current, 0) + step);
  scheduleAutoplay();
}

hero.querySelector('.prev').addEventListener('click', () => go(-1));
hero.querySelector('.next').addEventListener('click', () => go(1));
hero.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowLeft') go(-1);
  if (event.key === 'ArrowRight') go(1);
});

toggle.addEventListener('click', () => {
  const paused = !holds.has('user');
  toggle.classList.toggle('is-paused', paused);
  toggle.setAttribute('aria-label', paused ? 'Tự chuyển sản phẩm' : 'Tạm dừng tự chuyển sản phẩm');
  hold('user', paused);
});

function updateMotion() {
  toggle.hidden = reducedMotion.matches;
  scheduleAutoplay();
}

// Tạm dừng tự chuyển khi người dùng đang xem hoặc thao tác trong hero
hero.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') hold('hover', true); });
hero.addEventListener('pointerleave', () => hold('hover', false));
hero.addEventListener('focusin', event => { if (event.target.matches(':focus-visible')) hold('focus', true); });
hero.addEventListener('focusout', event => { if (!hero.contains(event.relatedTarget)) hold('focus', false); });
document.addEventListener('visibilitychange', scheduleAutoplay);
reducedMotion.addEventListener('change', updateMotion);

/* ---------- Vuốt ngang trên màn cảm ứng ---------- */

let drag = null;

hero.addEventListener('pointerdown', event => {
  if (current < 0 || event.pointerType === 'mouse' || !event.isPrimary || event.target.closest('button')) return;
  const { pointerId: id, clientX: x, clientY: y, timeStamp: time } = event;
  // x, y, time: lúc chạm; from: mốc tính độ dời của khung; step: độ dời của lần di chuyển gần nhất
  drag = { id, x, y, time, from: x, lastX: x, lastTime: time, step: 0, slide: slides[current], active: false };
});

hero.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.id) return;
  const x = event.clientX;
  if (!drag.active) {
    if (Math.abs(x - drag.x) < 8 || Math.abs(x - drag.x) < Math.abs(event.clientY - drag.y)) return;
    drag.active = true;
    drag.from = x; // bắt đầu dời từ đây để khung không giật 8px
    hero.setPointerCapture(drag.id);
    drag.slide.classList.add('is-dragging');
    hold('drag', true);
  }
  if (x !== drag.lastX) drag.step = x - drag.lastX;
  drag.lastX = x;
  drag.lastTime = event.timeStamp;
  if (!reducedMotion.matches) drag.slide.style.transform = `translate3d(${x - drag.from}px, 0, 0)`;
});

function endDrag(event) {
  if (!drag || event.pointerId !== drag.id) return;
  const { slide, x, time, lastX, lastTime, step, active } = drag;
  drag = null;
  if (!active) return;
  slide.classList.remove('is-dragging');
  // Vuốt đủ xa, hoặc hất nhanh (tốc độ trung bình) mà không kéo ngược lại, thì chuyển slide
  const distance = lastX - x;
  const flick = event.timeStamp - lastTime < 80 && step * distance > 0
    && Math.abs(distance) > 24 && Math.abs(distance) / (event.timeStamp - time) > .15;
  const commit = event.type === 'pointerup' && slides[current] === slide
    && (flick || Math.abs(distance) > hero.clientWidth * .22);
  if (commit) {
    go(distance < 0 ? 1 : -1);
    if (!reducedMotion.matches) slide.style.transform = `translate3d(${Math.sign(distance) * hero.clientWidth * .5}px, 0, 0)`;
  } else {
    slide.style.transform = '';
  }
  hold('drag', false);
}

hero.addEventListener('pointerup', endDrag);
hero.addEventListener('pointercancel', endDrag);

/* ---------- Parallax theo chuột: hạt gần di chuyển nhiều hơn hạt xa ---------- */

const layers = slides.map(slide => [...slide.querySelectorAll('.bean, .product, .word')].map(el => {
  if (el.classList.contains('bean')) {
    const z = parseFloat(el.style.getPropertyValue('--z'));
    return { el, kx: z * -1.2, ky: z * -.8, center: true };
  }
  return el.classList.contains('product') ? { el, kx: .35, ky: .25 } : { el, kx: -.2, ky: -.15 };
}));
const mouse = { x: 0, y: 0, toX: 0, toY: 0, unit: 0, frame: 0, time: 0 };

// Ghi thẳng lên từng lớp của slide đang hiện, không qua biến CSS ở phần tử cha
function placeLayers() {
  if (!mouse.unit || current < 0) return;
  layers[current].forEach(({ el, kx, ky, center }) => {
    const x = (mouse.x * kx * mouse.unit).toFixed(2);
    const y = (mouse.y * ky * mouse.unit).toFixed(2);
    if (center) el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0)`;
    else el.style.translate = `${x}px ${y}px`;
  });
}

function followMouse(time) {
  const ease = 1 - Math.exp(-Math.min(time - mouse.time, 50) / 180);
  mouse.time = time;
  mouse.x += (mouse.toX - mouse.x) * ease;
  mouse.y += (mouse.toY - mouse.y) * ease;
  const moving = Math.abs(mouse.toX - mouse.x) + Math.abs(mouse.toY - mouse.y) > .002;
  placeLayers();
  mouse.frame = moving ? requestAnimationFrame(followMouse) : 0;
}

function aimMouse(x, y) {
  mouse.toX = x;
  mouse.toY = y;
  if (mouse.frame) return;
  mouse.time = performance.now();
  mouse.frame = requestAnimationFrame(followMouse);
}

hero.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
  if (!mouse.unit) mouse.unit = stage.clientWidth / 100;
  aimMouse(event.clientX / window.innerWidth * 2 - 1, event.clientY / window.innerHeight * 2 - 1);
});
hero.addEventListener('pointerleave', () => { if (mouse.unit) aimMouse(0, 0); });
window.addEventListener('resize', () => { if (mouse.unit) mouse.unit = stage.clientWidth / 100; });

/* ---------- Khởi động ---------- */

decodeSlide(slides[0]).then(() => {
  if (current < 0) showSlide(0); // người xem có thể đã tự chuyển slide trong lúc chờ ảnh
  updateMotion();

  // Chạy lại hiệu ứng xuất hiện mỗi khi hero quay lại màn hình (chỉ xoá khi hero đã khuất hẳn)
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(entries => {
    heroVisible = entries[entries.length - 1].isIntersecting;
    if (heroVisible) activate(slides[current]);
    else slides[current].classList.remove('is-active');
    scheduleAutoplay();
  }).observe(hero);
});

/* ---------- Trình phát nhạc ở phần Story ---------- */

// Nhạc CC0 của HoliznaCC0, nguồn ghi trong asset/audio/CREDITS.txt
const tracks = [
  { name: 'Morning Coffee', file: 'morning-coffee' },
  { name: 'A Little Shade', file: 'a-little-shade' },
  { name: 'Windows Down', file: 'windows-down' },
  { name: 'Autumn', file: 'autumn' },
  { name: 'Glad To Be Stuck Inside', file: 'glad-to-be-stuck-inside' },
];
const player = document.querySelector('.player');
const trackTitle = player.querySelector('.track-title');
const trackNote = player.querySelector('.track-note');
const playButton = player.querySelector('.track-play');
const seek = player.querySelector('.seek');
const audio = new Audio();
audio.preload = 'none'; // chỉ tải nhạc khi người nghe bấm phát

let track = 0;
let scrubbing = false;
let waitTimer = 0;

const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

function showNote(text = `${track + 1}/${tracks.length} · HoliznaCC0`) {
  clearTimeout(waitTimer);
  trackNote.textContent = text;
}

function showTime(time = audio.currentTime) {
  const total = audio.duration || 0;
  seek.max = total || 100;
  seek.value = time;
  seek.style.setProperty('--pos', total ? time / total : 0);
  seek.setAttribute('aria-valuetext', `${clock(time)} / ${clock(total)}`);
}

function loadTrack(index) {
  track = (index + tracks.length) % tracks.length;
  const { name, file } = tracks[track];
  scrubbing = false;
  audio.src = `asset/audio/${file}.m4a`;
  trackTitle.textContent = name;
  showNote();
  showTime(0);
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: name,
      artist: 'HoliznaCC0',
      album: 'USAGI Coffee',
      artwork: [{ src: player.querySelector('img').src, sizes: '242x263', type: 'image/webp' }],
    });
  }
}

function playTrack() {
  if (audio.error) audio.load(); // lần trước tải hỏng thì thử lại
  audio.play().catch(() => {}); // lỗi tải được báo ở sự kiện 'error'
}

function skipTrack(step) {
  // Đang nghe dở mà bấm lùi thì phát lại từ đầu bài, như các trình phát quen thuộc
  if (step < 0 && audio.currentTime > 3) audio.currentTime = 0;
  else loadTrack(track + step);
  playTrack();
}

function showPlaying(playing) {
  player.classList.toggle('is-playing', playing);
  playButton.setAttribute('aria-label', playing ? 'Tạm dừng nhạc' : 'Phát nhạc');
}

playButton.addEventListener('click', () => {
  if (!audio.paused) audio.pause();
  else if (audio.src) playTrack();
  else skipTrack(0);
});
player.querySelector('.track-prev').addEventListener('click', () => skipTrack(-1));
player.querySelector('.track-next').addEventListener('click', () => skipTrack(1));

// Kéo thanh tua: chỉ xem trước vị trí, thả tay mới tua để không tải lắt nhắt
seek.addEventListener('input', () => {
  scrubbing = true;
  showTime(Number(seek.value));
});
seek.addEventListener('change', () => {
  scrubbing = false;
  audio.currentTime = Number(seek.value);
});

audio.addEventListener('play', () => {
  player.classList.add('is-started');
  showPlaying(true);
});
audio.addEventListener('pause', () => showPlaying(false));
audio.addEventListener('ended', () => skipTrack(1));
audio.addEventListener('timeupdate', () => { if (!scrubbing) showTime(); });
audio.addEventListener('loadedmetadata', () => {
  seek.disabled = false;
  showTime();
});
audio.addEventListener('waiting', () => {
  clearTimeout(waitTimer);
  waitTimer = setTimeout(showNote, 400, 'Đang tải…');
});
audio.addEventListener('playing', () => showNote());
audio.addEventListener('error', () => {
  audio.pause();
  showNote('Không tải được bài này');
});

if ('mediaSession' in navigator) {
  navigator.mediaSession.setActionHandler('previoustrack', () => skipTrack(-1));
  navigator.mediaSession.setActionHandler('nexttrack', () => skipTrack(1));
}

/* ---------- Hiện dần chữ, ảnh và ly khi cuộn tới ---------- */

const revealItems = [...document.querySelectorAll('[data-reveal]')];

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const reveal = item => {
    item.classList.add('is-in');
    revealObserver.unobserve(item);
  };
  const revealObserver = new IntersectionObserver(entries => {
    const shown = entries.filter(entry => entry.isIntersecting);
    if (!shown.length) return;

    // Cuộn lướt nhanh có thể bỏ qua vài phần tử: phần đã trôi qua phía trên cũng được hiện luôn
    const first = Math.min(...shown.map(entry => revealItems.indexOf(entry.target)));
    revealItems.slice(0, first).forEach(reveal);

    shown
      .sort((a, b) => (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left))
      .forEach((entry, i) => {
        // Khoảng cách ngắn dần và chặn ở 420ms để phần sau không phải chờ lâu
        entry.target.style.setProperty('--stagger', `${Math.round(420 * (1 - Math.exp(-i / 5)))}ms`);
        reveal(entry.target);
      });
  }, { rootMargin: '0px 0px -8% 0px' });
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-in'));
}
