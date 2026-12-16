const nav = document.getElementById('nav');
const hero = document.querySelector('.hero');
const stage = hero.querySelector('.stage');
const slides = [...hero.querySelectorAll('.slide')];
const title = document.getElementById('heroTitle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const AUTOPLAY_MS = 6000;
const LEAVE_MS = 650;

let current = -1;
let autoplayTimer = 0;
let heroVisible = true;
let paused = false;
const leaveTimers = new WeakMap();

/* ---------- Header ---------- */

function updateHeader() {
  nav.classList.toggle('solid', window.scrollY > 24);
}

window.addEventListener('scroll', updateHeader, { passive: true });

nav.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', () => {
    const target = document.querySelector(link.hash);
    if (target) target.focus({ preventScroll: true });
  });
});

/* ---------- Hero slider ---------- */

// Giải mã ảnh trước khi chạy hiệu ứng để không có lớp nào "nhảy" vào giữa chừng
function decodeSlide(slide) {
  const jobs = [...slide.querySelectorAll('img')].map(img => (img.decode ? img.decode().catch(() => {}) : null));
  return Promise.race([Promise.all(jobs), new Promise(resolve => setTimeout(resolve, 1200))]);
}

function activate(slide) {
  // Hai khung hình để trình duyệt vẽ trạng thái chờ trước, rồi mới chuyển sang trạng thái hiện
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (slides[current] === slide && heroVisible) slide.classList.add('is-active');
  }));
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
    leaveTimers.set(prev, setTimeout(() => prev.classList.remove('is-leaving'), LEAVE_MS));
  }

  const slide = slides[next];
  clearTimeout(leaveTimers.get(slide));
  slide.classList.remove('is-leaving');
  slide.removeAttribute('aria-hidden');
  current = next;
  title.textContent = slide.dataset.title;
  hero.dataset.product = slide.dataset.product;
  activate(slide);

  decodeSlide(slides[(next + 1) % slides.length]);
}

function scheduleAutoplay() {
  clearTimeout(autoplayTimer);
  if (reducedMotion.matches || document.hidden || !heroVisible || paused) return;
  autoplayTimer = setTimeout(() => {
    showSlide(current + 1);
    scheduleAutoplay();
  }, AUTOPLAY_MS);
}

function go(step) {
  showSlide(current + step);
  scheduleAutoplay();
}

hero.querySelector('.prev').addEventListener('click', () => go(-1));
hero.querySelector('.next').addEventListener('click', () => go(1));
hero.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') go(-1);
  if (event.key === 'ArrowRight') go(1);
});

// Tạm dừng tự chuyển khi người dùng đang xem hoặc thao tác trong hero
hero.addEventListener('pointerenter', () => { paused = true; scheduleAutoplay(); });
hero.addEventListener('pointerleave', () => { paused = false; scheduleAutoplay(); });
hero.addEventListener('focusin', event => {
  if (event.target.matches(':focus-visible')) { paused = true; scheduleAutoplay(); }
});
hero.addEventListener('focusout', event => {
  if (!hero.contains(event.relatedTarget)) { paused = false; scheduleAutoplay(); }
});
document.addEventListener('visibilitychange', scheduleAutoplay);
reducedMotion.addEventListener('change', scheduleAutoplay);

// Parallax theo chuột: hạt gần di chuyển nhiều hơn hạt xa
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let frame = 0;
  let mx = 0;
  let my = 0;
  hero.addEventListener('pointermove', event => {
    if (reducedMotion.matches) return;
    const box = stage.getBoundingClientRect();
    mx = Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width - .5) * 2));
    my = Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height - .5) * 2));
    if (!frame) {
      frame = requestAnimationFrame(() => {
        frame = 0;
        stage.style.setProperty('--mx', mx.toFixed(3));
        stage.style.setProperty('--my', my.toFixed(3));
      });
    }
  });
  hero.addEventListener('pointerleave', () => {
    stage.style.setProperty('--mx', '0');
    stage.style.setProperty('--my', '0');
  });
}

// Chạy lại hiệu ứng xuất hiện mỗi khi hero quay lại màn hình
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    const slide = slides[current];
    if (slide) {
      if (heroVisible) activate(slide);
      else slide.classList.remove('is-active');
    }
    scheduleAutoplay();
  }, { threshold: .15 }).observe(hero);
}

decodeSlide(slides[0]).then(() => {
  showSlide(0);
  scheduleAutoplay();
});

/* ---------- Hiện dần chữ, ảnh và ly khi cuộn tới ---------- */

const revealItems = document.querySelectorAll('[data-reveal]');

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver(entries => {
    entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left))
      .forEach((entry, i) => {
        entry.target.style.setProperty('--stagger', `${Math.min(i, 10) * 90}ms`);
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      });
  }, { rootMargin: '0px 0px -10% 0px' });
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-in'));
}

updateHeader();
