/* ═══════════════════════════════════════════════
   SentynelFlow Systems · script.js
   ═══════════════════════════════════════════════ */

// ── Navbar scroll ─────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
});

// ── Hamburger menu ────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks  = document.querySelector('.nav-links');
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ── Hero canvas grid ──────────────────────────
(function initGrid() {
  const canvas = document.getElementById('grid-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, animId;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const CELL = 52;
  let tick = 0;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const cols = Math.ceil(W / CELL) + 1;
    const rows = Math.ceil(H / CELL) + 1;

    ctx.strokeStyle = 'rgba(0,212,255,0.07)';
    ctx.lineWidth = 1;

    // vertical lines
    for (let c = 0; c < cols; c++) {
      ctx.beginPath();
      ctx.moveTo(c * CELL, 0);
      ctx.lineTo(c * CELL, H);
      ctx.stroke();
    }
    // horizontal lines
    for (let r = 0; r < rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * CELL);
      ctx.lineTo(W, r * CELL);
      ctx.stroke();
    }

    // animated scan line
    const yCycle = ((tick * .4) % H);
    const grad = ctx.createLinearGradient(0, yCycle - 60, 0, yCycle + 60);
    grad.addColorStop(0,   'rgba(0,212,255,0)');
    grad.addColorStop(0.5, 'rgba(0,212,255,0.08)');
    grad.addColorStop(1,   'rgba(0,212,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, yCycle - 60, W, 120);

    // random blinking cells
    if (tick % 18 === 0) {
      const cx = Math.floor(Math.random() * cols) * CELL;
      const cy = Math.floor(Math.random() * rows) * CELL;
      ctx.fillStyle = 'rgba(123,47,255,0.06)';
      ctx.fillRect(cx, cy, CELL, CELL);
    }

    tick++;
    animId = requestAnimationFrame(draw);
  }
  draw();
})();

// ── Intersection observer (reveal animations) ─
const revealEls = document.querySelectorAll(
  '.service-card, .timeline-step, .stat-card, .why-item, .team-card'
);

const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el    = entry.target;
    const delay = parseInt(el.dataset.delay || 0, 10);
    setTimeout(() => el.classList.add('visible'), delay);
    io.unobserve(el);
  });
}, { threshold: 0.12 });

revealEls.forEach(el => io.observe(el));

// ── Counter animation ─────────────────────────
const statValues = document.querySelectorAll('.stat-value');
const statObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el     = entry.target;
    const target = parseInt(el.dataset.target, 10);
    animCount(el, target);
    statObs.unobserve(el);
  });
}, { threshold: 0.4 });

statValues.forEach(el => statObs.observe(el));

function animCount(el, target) {
  let start = 0;
  const duration = 1800;
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    // ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ── Active nav highlight ──────────────────────
const sections = document.querySelectorAll('section[id]');
const navAs    = document.querySelectorAll('.nav-links a[href^="#"]');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  navAs.forEach(a => {
    a.style.color = a.getAttribute('href') === '#' + current ? '#fff' : '';
  });
}, { passive: true });

// ── Contact form ──────────────────────────────
const form       = document.getElementById('contact-form');
const submitBtn  = document.getElementById('submit-btn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const nombre  = document.getElementById('nombre').value.trim();
  const email   = document.getElementById('email').value.trim();

  if (!nombre || !email) {
    shake(form);
    return;
  }

  // Simulate submit
  submitBtn.disabled = true;
  submitBtn.querySelector('span').textContent = 'Enviando…';

  await new Promise(r => setTimeout(r, 1600));

  submitBtn.querySelector('span').textContent = '¡Mensaje enviado!';
  submitBtn.style.background = 'linear-gradient(135deg,#00ff88,#00b4d8)';
  form.reset();

  setTimeout(() => {
    submitBtn.disabled = false;
    submitBtn.querySelector('span').textContent = 'Enviar solicitud';
    submitBtn.style.background = '';
  }, 3500);
});

function shake(el) {
  el.animate([
    { transform: 'translateX(0)' },
    { transform: 'translateX(-6px)' },
    { transform: 'translateX(6px)' },
    { transform: 'translateX(-4px)' },
    { transform: 'translateX(4px)' },
    { transform: 'translateX(0)' },
  ], { duration: 380, easing: 'ease-in-out' });
}

// ── Floating threat node mouse parallax ───────
const globe = document.querySelector('.threat-globe');
if (globe) {
  document.addEventListener('mousemove', (e) => {
    const dx = (e.clientX / window.innerWidth  - 0.5) * 18;
    const dy = (e.clientY / window.innerHeight - 0.5) * 18;
    globe.style.transform = `translateY(-50%) translate(${dx}px,${dy}px)`;
  }, { passive: true });
}

// ── Smooth scroll polyfill for buttons ────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
