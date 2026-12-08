// §10.4 Sticky section nav (built server-side in [...slug].astro): scrollspy, sliding underline,
// overflow arrows, smooth scroll that updates the hash without adding history entries.
import { reduced, $$ } from './env';

export function initSectionNav() {
  for (const nav of $$('.section-nav')) {
    const scroller = nav.querySelector<HTMLElement>('.sn-scroll')!;
    const bar = nav.querySelector<HTMLElement>('.sn-bar')!;
    const [prev, next] = $$<HTMLButtonElement>('.sn-arrow', nav);
    const links = $$<HTMLAnchorElement>('a', nav);
    const targets = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));

    const arrows = () => {
      const max = scroller.scrollWidth - scroller.clientWidth;
      prev.hidden = scroller.scrollLeft <= 2;
      next.hidden = scroller.scrollLeft >= max - 2;
      nav.classList.toggle('is-overflowing', max > 2);
    };
    scroller.addEventListener('scroll', arrows, { passive: true });
    addEventListener('resize', arrows);
    arrows();
    prev.addEventListener('click', () => scroller.scrollBy({ left: -scroller.clientWidth * 0.7, behavior: reduced ? 'auto' : 'smooth' }));
    next.addEventListener('click', () => scroller.scrollBy({ left: scroller.clientWidth * 0.7, behavior: reduced ? 'auto' : 'smooth' }));

    const activate = (i: number) => {
      links.forEach((a, j) => (j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      const a = links[i];
      if (!a) { bar.style.opacity = '0'; return; }
      bar.style.opacity = '1';
      bar.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth})`;
      const left = a.offsetLeft - (scroller.clientWidth - a.offsetWidth) / 2;
      scroller.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
    };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) activate(targets.indexOf(e.target as HTMLElement));
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach((t) => t && io.observe(t));

    links.forEach((a, i) => a.addEventListener('click', (e) => {
      const t = targets[i];
      if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      history.replaceState(null, '', a.hash);
      activate(i);
    }));
  }
}
