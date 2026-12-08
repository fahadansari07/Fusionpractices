// Small widgets: video facade modal (§10.1), back-to-top (§13.4), article reading progress (§13.4), countdown timers.
import { reduced, $$ } from './env';

function videoModal() {
  const buttons = $$<HTMLButtonElement>('[data-video]');
  if (!buttons.length) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'video-modal';
  dialog.setAttribute('aria-label', 'Video');
  dialog.innerHTML = '<button type="button" class="vm-close" aria-label="Close video"></button><div class="embed"></div>';
  document.body.append(dialog);
  const box = dialog.querySelector('.embed')!;
  dialog.querySelector('.vm-close')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  // The iframe exists only while the modal is open (nothing loads until the visitor asks for it).
  dialog.addEventListener('close', () => box.replaceChildren());
  buttons.forEach((b) => b.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = b.dataset.video! + (b.dataset.video!.includes('?') ? '&' : '?') + 'autoplay=1';
    f.title = b.textContent!.trim();
    f.allow = 'autoplay; fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    box.replaceChildren(f);
    dialog.showModal();
  }));
}

function scrollWidgets() {
  const top = document.createElement('button');
  top.type = 'button';
  top.className = 'to-top';
  top.setAttribute('aria-label', 'Back to top');
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));
  document.body.append(top);
  // Reading progress through the article body (posts only).
  const body = document.body.dataset.type === 'article' ? document.querySelector<HTMLElement>('.m.post_content') : null;
  const bar = body ? document.createElement('div') : null;
  if (bar) { bar.className = 'read-progress'; bar.setAttribute('aria-hidden', 'true'); document.body.append(bar); }
  let ticking = false;
  const update = () => {
    ticking = false;
    top.classList.toggle('is-visible', scrollY > 1200);
    if (bar && body) {
      const r = body.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      bar.style.transform = `scaleX(${k})`;
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

// Countdown timers (the end time comes from the live Divi module's data-end-timestamp).
function countdowns() {
  $$('.countdown_timer[data-end]').forEach((el) => {
    const values = $$('p', el).filter((_, i) => i % 3 === 0);
    const tick = () => {
      let s = Math.max(0, Math.floor(Number(el.dataset.end) - Date.now() / 1000));
      [86400, 3600, 60, 1].forEach((u, i) => { if (values[i]) values[i].textContent = String(Math.floor(s / u)).padStart(2, '0'); s %= u; });
    };
    tick();
    setInterval(tick, 1000);
  });
}

// §12.2 Logo walls become an infinite CSS marquee (content duplicated once, hidden from assistive tech),
// paused while off-screen. Reduced motion keeps the static wrapped grid.
function marquees() {
  if (reduced) return;
  const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-offscreen', !e.isIntersecting)));
  $$('.m.slider:not(:has(.slide))').forEach((el) => {
    if (!el.querySelector('img')) return;
    const inner = document.createElement('div');
    inner.className = 'marquee-track';
    inner.append(...el.childNodes);
    const copy = inner.cloneNode(true) as HTMLElement;
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
    const wrap = document.createElement('div');
    wrap.className = 'marquee-inner';
    wrap.append(inner, copy);
    el.append(wrap);
    el.classList.add('marquee');
    io.observe(el);
  });
}

export function initExtras() {
  marquees();
  videoModal();
  scrollWidgets();
  countdowns();
}
