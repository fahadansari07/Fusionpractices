// §4.2 Scroll reveal. Markup API: data-reveal="fade-up|fade|fade-left|fade-right|scale|mask", data-reveal-delay="ms",
// data-stagger on a parent (children get index × --fp-stagger, capped at 6 steps). Imported pages carry no attributes,
// so the common Divi modules are tagged here first. Hidden-before-reveal styles only apply under html.js.
import { reduced, mobile, $$, once } from './env';

const tag = (el: Element, kind: string, delay?: number) => {
  if (el.hasAttribute('data-reveal')) return;
  el.setAttribute('data-reveal', kind);
  if (delay) el.setAttribute('data-reveal-delay', String(delay));
};

function autoTag() {
  const post = document.body.dataset.type === 'article';
  // The first section is the hero (it has its own entrance); the footer never reveals.
  for (const s of $$('main section.s').slice(1)) {
    for (const r of $$(':scope > .r', s)) {
      const cols = $$(':scope > .c', r);
      // Two-column image/text rows: the image mask-reveals, the text slides toward it 120 ms later.
      const img = cols.length === 2 ? cols.findIndex((c) => c.querySelector(':scope > .m.image:only-child')) : -1;
      if (img !== -1) {
        tag(cols[img].firstElementChild!, 'mask');
        tag(cols[1 - img], img === 1 ? 'fade-left' : 'fade-right', 120);
        continue;
      }
      const blurbs = $$(':scope > .c > .m.blurb:not(.dark)', r);
      if (blurbs.length > 1) r.setAttribute('data-stagger', '');
      blurbs.forEach((b) => tag(b, 'fade-up'));
      // Long text blocks only fade (no travel) to avoid motion fatigue; post bodies do not reveal at all.
      if (!post) $$(':scope > .c > .m.text', r).forEach((t) => tag(t, (t.textContent ?? '').length > 600 ? 'fade' : 'fade-up'));
    }
  }
  $$('.cards').forEach((c) => { c.setAttribute('data-stagger', ''); $$(':scope > .card', c).forEach((k) => tag(k, 'fade-up')); });
}

export function initReveal() {
  if (reduced) return;
  autoTag();
  const step = mobile() ? 50 : 80;
  const els = $$('[data-reveal]');
  for (const el of els) {
    const parent = el.parentElement?.closest('[data-stagger]');
    const i = parent ? $$(':scope [data-reveal]', parent).filter((x) => x.parentElement?.closest('[data-stagger]') === parent).indexOf(el) : 0;
    const delay = Math.min(i, 6) * step + Number(el.dataset.revealDelay ?? 0);
    if (delay) el.style.setProperty('--rv-delay', `${delay}ms`);
  }
  once(els, (el) => {
    el.classList.add('is-revealed');
    // Hand the element back to its own styles (hover transforms, transitions) once the entrance has finished.
    const done = parseFloat(el.style.getPropertyValue('--rv-delay') || '0') + (el.dataset.reveal === 'mask' ? 900 : 700) + 100;
    setTimeout(() => { el.removeAttribute('data-reveal'); el.classList.remove('is-revealed'); el.style.removeProperty('--rv-delay'); }, done);
  }, { rootMargin: '0px 0px -15% 0px', threshold: 0 });
}
