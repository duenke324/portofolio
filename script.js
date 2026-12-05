// Ano no rodapé
document.getElementById('ano').textContent = new Date().getFullYear();

// Barra superior com borda ao fazer scroll
const topbar = document.querySelector('.topbar');
const onScroll = () => topbar.classList.toggle('is-scrolled', window.scrollY > 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// Menu móvel
const menuBtn = document.querySelector('.menu-btn');
const nav = document.getElementById('nav');
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  menuBtn.setAttribute('aria-expanded', String(open));
});
nav.addEventListener('click', (e) => {
  if (e.target.tagName === 'A') {
    nav.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
});

// Galerias dos projetos
const galleries = [...document.querySelectorAll('[data-gallery]')].map((gallery) => {
  const main = gallery.querySelector('.project__main img');
  const thumbs = [...gallery.querySelectorAll('.thumbs button')];
  const items = thumbs.map((t) => ({ src: t.dataset.src, alt: t.dataset.alt }));
  let index = 0;

  const show = (i) => {
    index = i;
    thumbs.forEach((t, n) => t.classList.toggle('is-active', n === i));
    main.classList.add('is-fading');
    const img = new Image();
    img.src = items[i].src;
    img.decode().catch(() => {}).finally(() => {
      main.src = items[i].src;
      main.alt = items[i].alt;
      main.classList.remove('is-fading');
    });
  };

  thumbs.forEach((t, i) => t.addEventListener('click', () => show(i)));
  gallery.querySelector('[data-open]').addEventListener('click', () => openLightbox(items, index));
  return { items };
});

// Lightbox
const lb = document.querySelector('.lightbox');
const lbImg = lb.querySelector('img');
const lbCap = lb.querySelector('figcaption');
let lbItems = [];
let lbIndex = 0;
let lastFocus = null;

function renderLightbox() {
  const item = lbItems[lbIndex];
  lbImg.src = item.src;
  lbImg.alt = item.alt;
  lbCap.textContent = `${item.alt} · ${lbIndex + 1}/${lbItems.length}`;
}
function openLightbox(items, i) {
  lastFocus = document.activeElement;
  lbItems = items;
  lbIndex = i;
  renderLightbox();
  lb.hidden = false;
  document.body.style.overflow = 'hidden';
  lb.querySelector('.lightbox__close').focus();
}
function closeLightbox() {
  lb.hidden = true;
  document.body.style.overflow = '';
  lastFocus?.focus();
}
const step = (d) => { lbIndex = (lbIndex + d + lbItems.length) % lbItems.length; renderLightbox(); };

lb.querySelector('.lightbox__close').addEventListener('click', closeLightbox);
lb.querySelector('.lightbox__prev').addEventListener('click', () => step(-1));
lb.querySelector('.lightbox__next').addEventListener('click', () => step(1));
lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
document.addEventListener('keydown', (e) => {
  if (lb.hidden) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});

// Animação suave ao aparecer
const revealTargets = document.querySelectorAll('.project, .focus li, .skill, .timeline li, .langs li, .contact');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((el) => { el.classList.add('reveal'); io.observe(el); });
}
