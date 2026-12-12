// Website Gampong Reukih Dayah v2 - script utama
const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('nav');
const topBar = document.querySelector('.top');
const heroBg = document.querySelector('.hero-bg');
const toTop = document.getElementById('toTop');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => {
    nav.classList.toggle('open');
  });
  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => nav.classList.remove('open'));
  });
}

const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Header solid saat scroll, parallax hero halus, tombol kembali ke atas
function onScroll() {
  const y = window.scrollY || 0;
  if (topBar) topBar.classList.toggle('scrolled', y > 40);
  if (toTop) toTop.classList.toggle('show', y > 600);
  if (heroBg && !reduceMotion) {
    heroBg.style.setProperty('--parallax', Math.round(y * 0.22) + 'px');
  }
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (toTop) {
  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
}

// Animasi angka statistik
function animateCount(el) {
  const target = Number(el.dataset.count || 0);
  if (!target) return;
  if (reduceMotion) {
    el.textContent = target.toLocaleString('id-ID');
    return;
  }
  const duration = 1600;
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(target * eased).toLocaleString('id-ID');
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Animasi batang transparansi (lebar dari data-width; 0 = Data menyusul)
function animateBar(el) {
  const width = Number(el.dataset.width || 0);
  el.style.width = width + '%';
}

// Animasi muncul saat scroll dengan IntersectionObserver
const revealEls = document.querySelectorAll('.reveal');
const counters = document.querySelectorAll('[data-count]');
const bars = document.querySelectorAll('.bar i');

if ('IntersectionObserver' in window && !reduceMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      if (entry.target.hasAttribute('data-count')) animateCount(entry.target);
      if (entry.target.matches('.bar i')) animateBar(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach((el) => observer.observe(el));
  counters.forEach((el) => observer.observe(el));
  bars.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('visible'));
  counters.forEach(animateCount);
  bars.forEach(animateBar);
}
