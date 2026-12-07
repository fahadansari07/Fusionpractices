// Progressive enhancement of the captured Divi markup. Every page works without it; this adds the live site's motion.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Header: navy at the top, white with dark links and the dark logo once the page scrolls (Divi "et-fixed-header").
const header = document.querySelector<HTMLElement>('.site-header');
const onScroll = () => header?.classList.toggle('scrolled', scrollY > 10);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Sliders (hero, testimonials): dots, 5 s autoplay that pauses on hover/focus and is off for reduced motion.
// Swiping works natively because the track is a CSS scroll-snap strip.
document.querySelectorAll<HTMLElement>('.m.slider').forEach((track) => {
  const slides = [...track.querySelectorAll<HTMLElement>('.slide')];
  if (slides.length < 2) return;
  const dots = document.createElement('div');
  dots.className = 'dots';
  const go = (i: number) => track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: reduced ? 'auto' : 'smooth' });
  const buttons = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Show slide ${i + 1} of ${slides.length}`);
    b.addEventListener('click', () => go(i));
    dots.append(b);
    return b;
  });
  track.after(dots);
  const current = () => Math.round(track.scrollLeft / track.clientWidth);
  const mark = () => buttons.forEach((b, i) => b.setAttribute('aria-current', String(i === current())));
  track.addEventListener('scroll', mark, { passive: true });
  mark();
  if (reduced) return;
  let paused = false;
  const pause = (v: boolean) => () => (paused = v);
  for (const el of [track, dots]) {
    el.addEventListener('mouseenter', pause(true)); el.addEventListener('mouseleave', pause(false));
    el.addEventListener('focusin', pause(true)); el.addEventListener('focusout', pause(false));
  }
  setInterval(() => { if (!paused && !document.hidden) go((current() + 1) % slides.length); }, 5000);
});

// Logo carousels: an infinite CSS marquee (content duplicated once, hidden from assistive tech).
document.querySelectorAll<HTMLElement>('.m.slider:not(:has(.slide))').forEach((el) => {
  if (reduced || !el.querySelector('img')) return;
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
});

// Number counters count up once when scrolled into view; service cards fade up.
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    io.unobserve(e.target);
    const el = e.target as HTMLElement;
    if (el.classList.contains('num')) {
      const end = Number(el.dataset.end);
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / 1500);
        el.textContent = String(Math.round(end * k));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    } else el.classList.add('in');
  }
}, { threshold: 0.2 });
if (!reduced) {
  document.querySelectorAll<HTMLElement>('.counter .num').forEach((el) => {
    if (!/^\d+$/.test(el.textContent!.trim())) return;
    el.dataset.end = el.textContent!.trim();
    el.textContent = '0';
    io.observe(el);
  });
  document.querySelectorAll<HTMLElement>('.m.blurb:not(.dark)').forEach((el) => { el.classList.add('fade'); io.observe(el); });
}

// Countdown timers (the end time comes from the live Divi module's data-end-timestamp).
document.querySelectorAll<HTMLElement>('[data-end]').forEach((el) => {
  const values = [...el.querySelectorAll('p')].filter((_, i) => i % 3 === 0);
  const tick = () => {
    let s = Math.max(0, Math.floor(Number(el.dataset.end) - Date.now() / 1000));
    [86400, 3600, 60, 1].forEach((u, i) => { if (values[i]) values[i].textContent = String(Math.floor(s / u)).padStart(2, '0'); s %= u; });
  };
  tick();
  setInterval(tick, 1000);
});

// /blogs/ filter tabs: All / For Business Users / Knowledge Articles (all posts stay in the HTML for crawlers).
const tabs = [...document.querySelectorAll<HTMLButtonElement>('button.tab[data-filter]')];
tabs.forEach((tab) => tab.addEventListener('click', () => {
  const f = tab.dataset.filter!;
  tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
  document.querySelectorAll<HTMLElement>('#blog-list .card').forEach((c) => (c.hidden = !!f && !c.dataset.cats!.split('|').includes(f)));
}));
