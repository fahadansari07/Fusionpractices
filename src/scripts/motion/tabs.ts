// §10.1 Home product showcase (WAI-ARIA tabs, user-driven) and §13.1 /blogs/ filter control.
import { reduced, $$ } from './env';

function productShowcase() {
  for (const root of $$('.ps')) {
    const tabs = $$<HTMLButtonElement>('[role=tab]', root);
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')!)!);
    const bar = root.querySelector<HTMLElement>('.ps-bar')!;
    root.classList.add('is-tabs');
    const select = (i: number, focus = false) => {
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
      panels.forEach((p, j) => { p.classList.toggle('is-active', i === j); p.inert = i !== j; });
      bar.style.transform = `translateY(${tabs[i].offsetTop}px) scaleY(${tabs[i].offsetHeight})`;
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', (e) => {
        const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        const j = k ? (i + k + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
        if (j < 0) return;
        e.preventDefault();
        select(j, true);
      });
    });
    select(0);
    addEventListener('resize', () => select(Math.max(0, tabs.findIndex((t) => t.tabIndex === 0))));
  }
}

function blogFilter() {
  const tabs = $$<HTMLButtonElement>('button.tab[data-filter]');
  if (!tabs.length) return;
  const cards = $$('#blog-list .card');
  const pill = document.querySelector<HTMLElement>('.seg-pill');
  const status = document.getElementById('blog-count');
  const move = (tab: HTMLElement) => {
    if (pill) pill.style.transform = `translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth / 100})`;
  };
  const apply = (tab: HTMLButtonElement) => {
    const f = tab.dataset.filter!;
    tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
    move(tab);
    const update = () => cards.forEach((c) => (c.hidden = !!f && !c.dataset.cats!.split('|').includes(f)));
    // View Transitions animate the reflow where supported; elsewhere the list simply updates.
    const vt = (document as Document & { startViewTransition?: (cb: () => void) => unknown }).startViewTransition;
    if (vt && !reduced) vt.call(document, update); else update();
    if (status) status.textContent = `${cards.filter((c) => !c.hidden).length} posts shown`;
  };
  tabs.forEach((t) => t.addEventListener('click', () => apply(t)));
  const current = tabs.find((t) => t.getAttribute('aria-pressed') === 'true') ?? tabs[0];
  move(current);
  addEventListener('resize', () => move(tabs.find((t) => t.getAttribute('aria-pressed') === 'true') ?? tabs[0]));
}

export function initTabs() {
  productShowcase();
  blogFilter();
}
