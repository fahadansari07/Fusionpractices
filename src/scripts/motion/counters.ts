// §11 Count-up stats. The final value stays in the HTML (SEO, no-JS); it is set to 0 only just before animating.
// Supports a prefix/suffix ("100bn+", "£5m"), decimals and thousand separators. Runs once per band.
import { reduced, $$, once } from './env';

const ease = (k: number) => 1 - (1 - k) ** 3;

export function initCounters() {
  const nums = $$('.counter .num');
  for (const el of nums) {
    const m = el.textContent!.trim().match(/^(\D*?)([\d,]+(?:\.\d+)?)(.*)$/);
    if (!m) continue;
    const [, pre, value, suf] = m;
    el.dataset.end = value;
    // Reserve the final width so counting never shifts the layout.
    el.innerHTML = `${pre}<span class="n" style="min-width:${value.length}ch">${value}</span>${suf ? `<span class="suf">${suf}</span>` : ''}`;
    // Labels fade up just after their number starts.
    const label = el.nextElementSibling;
    if (label && !reduced) { label.setAttribute('data-reveal', 'fade-up'); label.setAttribute('data-reveal-delay', '200'); }
  }
  if (reduced) return;
  const rows = [...new Set(nums.filter((n) => n.dataset.end).map((n) => n.closest('.r') ?? n))];
  once(rows, (row) => $$('.counter .num[data-end]', row).forEach((el, i) => {
    const span = el.querySelector<HTMLElement>('.n')!;
    const raw = el.dataset.end!;
    const end = Number(raw.replace(/,/g, ''));
    const dp = raw.split('.')[1]?.length ?? 0;
    const fmt = (v: number) => (raw.includes(',') ? v.toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp }) : v.toFixed(dp));
    span.textContent = fmt(0);
    setTimeout(() => {
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / 1600);
        span.textContent = fmt(k < 1 ? end * ease(k) : end);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, i * 120);
  }), { threshold: 0.4 });
}
