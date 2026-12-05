const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const root = document.documentElement;

// Ano no rodapé
document.getElementById('ano').textContent = new Date().getFullYear();

// ---------- Tema claro / escuro ----------
const themeBtn = document.querySelector('.theme-btn');
const syncThemeLabel = () => {
  const dark = root.dataset.theme !== 'light';
  themeBtn.setAttribute('aria-label', dark ? 'Mudar para tema claro' : 'Mudar para tema escuro');
  document.querySelector('meta[name="theme-color"]').content = dark ? '#070a14' : '#f7f9ff';
};
syncThemeLabel();
themeBtn.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('tema', root.dataset.theme); } catch (e) {}
  syncThemeLabel();
});

// ---------- Barra superior ----------
const topbar = document.querySelector('.topbar');
const onScroll = () => topbar.classList.toggle('is-scrolled', window.scrollY > 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// ---------- Menu móvel ----------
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

// ---------- Galerias dos projetos ----------
document.querySelectorAll('[data-gallery]').forEach((gallery) => {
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
});

// ---------- Lightbox ----------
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

// ---------- Aparecer com perspetiva 3D (em cascata) ----------
const groups = [
  '.focus li', '.project', '.skill', '.timeline li', '.langs li', '.contact', '.section__head', '.modules li',
];
const revealTargets = [];
groups.forEach((sel) => {
  document.querySelectorAll(sel).forEach((el, i) => {
    el.style.setProperty('--d', `${Math.min(i, 6) * 0.08}s`);
    revealTargets.push(el);
  });
});
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealTargets.forEach((el) => { el.classList.add('reveal'); io.observe(el); });
}

// ---------- Contadores ----------
document.querySelectorAll('.stats dt').forEach((dt) => {
  const end = parseInt(dt.textContent, 10);
  if (reduceMotion || Number.isNaN(end)) return;
  const start = end > 1000 ? end - 40 : 0;
  const t0 = performance.now() + 300;
  const dur = 1400;
  dt.textContent = start;
  const tick = (now) => {
    const p = Math.min(Math.max((now - t0) / dur, 0), 1);
    const eased = 1 - Math.pow(1 - p, 4);
    dt.textContent = Math.round(start + (end - start) * eased);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});

// ---------- Inclinação 3D com o rato ----------
if (finePointer && !reduceMotion) {
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    const max = parseFloat(el.dataset.tiltMax) || 8;
    const glare = el.querySelector('.glare');
    let raf = 0;
    el.addEventListener('pointermove', (e) => {
      if (el.classList.contains('reveal') && !el.classList.contains('is-visible')) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transition = 'transform .12s ease-out, box-shadow .3s, border-color .3s';
        el.style.transform = `perspective(1000px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg) translateZ(0) scale(1.015)`;
        if (glare) { glare.style.setProperty('--gx', `${x * 100}%`); glare.style.setProperty('--gy', `${y * 100}%`); }
      });
    });
    el.addEventListener('pointerleave', () => {
      cancelAnimationFrame(raf);
      el.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1), box-shadow .3s, border-color .3s';
      el.style.transform = '';
    });
  });

  // Brilho que segue o cursor
  const glow = document.querySelector('.glow-cursor');
  window.addEventListener('pointermove', (e) => {
    glow.style.setProperty('--mx', `${e.clientX}px`);
    glow.style.setProperty('--my', `${e.clientY}px`);
  }, { passive: true });
}

// ---------- Fundo 3D: esfera de partículas + campo de estrelas ----------
(function background3d() {
  const canvas = document.getElementById('bg3d');
  if (!canvas || reduceMotion) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  // Esfera (distribuição de Fibonacci)
  const N = window.innerWidth < 720 ? 380 : 720;
  const sphere = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    sphere.push([Math.cos(t) * r, y, Math.sin(t) * r]);
  }
  // Anel à volta da esfera
  const ring = [];
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * Math.PI * 2;
    const rr = 1.55 + (Math.random() - 0.5) * 0.12;
    ring.push([Math.cos(a) * rr, (Math.random() - 0.5) * 0.04, Math.sin(a) * rr]);
  }
  // Estrelas com profundidade
  const stars = Array.from({ length: window.innerWidth < 720 ? 70 : 160 }, () => ({
    x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(),
  }));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    mouse.tx = (e.clientX / w - 0.5) * 2;
    mouse.ty = (e.clientY / h - 0.5) * 2;
  }, { passive: true });

  let running = true;
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) requestAnimationFrame(frame);
  });

  let rotY = 0;
  function frame(t) {
    if (!running) return;
    const light = root.dataset.theme === 'light';
    const rgb = light ? '29,78,216' : '120,150,255';
    const rgb2 = light ? '109,40,217' : '160,130,255';
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    ctx.clearRect(0, 0, w, h);

    const scroll = window.scrollY;

    // Estrelas (parallax com o rato e o scroll)
    for (const s of stars) {
      const depth = 0.3 + s.z * 0.7;
      let sx = (s.x * 0.5 + 0.5) * w + mouse.x * 20 * depth;
      let sy = (((s.y * 0.5 + 0.5) * h - scroll * 0.15 * depth) % h + h) % h + mouse.y * 20 * depth;
      const tw = 0.5 + 0.5 * Math.sin(t * 0.002 + s.x * 40);
      ctx.fillStyle = `rgba(${rgb},${(light ? 0.25 : 0.55) * depth * tw})`;
      ctx.fillRect(sx, sy, 1.4 * depth, 1.4 * depth);
    }

    // Esfera
    rotY += 0.0022;
    const ry = rotY + mouse.x * 0.35;
    const rx = -0.35 + mouse.y * 0.25 + scroll * 0.0004;
    const cosY = Math.cos(ry), sinY = Math.sin(ry), cosX = Math.cos(rx), sinX = Math.sin(rx);
    const small = w < 980;
    const R = small ? Math.min(w, h) * 0.42 : Math.min(w * 0.24, h * 0.36);
    const cx = small ? w * 0.5 : w * 0.8;
    const cy = (small ? h * 0.3 : h * 0.46) - scroll * 0.25;
    if (cy + R * 2 < 0) { requestAnimationFrame(frame); return; }
    const fov = 3.2;

    const draw = (pts, size, color, alphaMul) => {
      for (const p of pts) {
        const x1 = p[0] * cosY - p[2] * sinY;
        const z1 = p[0] * sinY + p[2] * cosY;
        const y2 = p[1] * cosX - z1 * sinX;
        const z2 = p[1] * sinX + z1 * cosX;
        const scale = fov / (fov + z2);
        const px = cx + x1 * R * scale;
        const py = cy + y2 * R * scale;
        const a = Math.max(0.06, (1 - z2) / 2) * alphaMul;
        ctx.fillStyle = `rgba(${color},${a})`;
        const s = size * scale;
        ctx.beginPath();
        ctx.arc(px, py, s, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    const k = small ? 0.35 : 1;
    draw(sphere, 1.35, rgb, (light ? 0.55 : 0.9) * k);
    draw(ring, 1.1, rgb2, (light ? 0.5 : 0.8) * k);

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
