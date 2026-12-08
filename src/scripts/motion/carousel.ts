// §7.1 / §12.1 Carousels (hero and testimonial sliders). Without JS the slides stay a swipeable scroll-snap strip.
// With JS: stacked crossfade, numbered progress tabs whose fill drives autoplay, word-rise headlines (hero),
// prev/next (testimonials), swipe, and pausing on hover, focus, off-screen and hidden tabs. Reduced motion: no autoplay.
import { reduced, $$ } from './env';

const pad = (n: number) => String(n).padStart(2, '0');

// Wrap each word in a mask so it can rise into place; spaces stay text nodes so screen readers read the heading as before.
function splitWords(h: Element) {
  let i = 0;
  const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const node of nodes) {
    const frag = document.createDocumentFragment();
    for (const part of node.data.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) { frag.append(part); continue; }
      const w = document.createElement('span');
      w.className = 'w';
      w.innerHTML = `<span style="--i:${i++}"></span>`;
      w.firstElementChild!.textContent = part;
      frag.append(w);
    }
    node.replaceWith(frag);
  }
}

export function initCarousels() {
  const firstSection = document.querySelector('main section.s');
  // §7.2 Static hero headline (inner pages, posts): words rise on load.
  const h1 = firstSection?.querySelector('h1');
  if (h1 && !h1.closest('.slide') && !reduced) { splitWords(h1); h1.classList.add('rise'); }
  for (const track of $$('.m.slider')) {
    const slides = $$(':scope > div > .slide', track);
    if (slides.length < 2) continue;
    const section = track.closest('section');
    const hero = section === firstSection;
    if (hero) section!.classList.add('is-hero');
    track.classList.add('is-carousel', hero ? 'car-hero' : 'car-quotes');
    track.setAttribute('role', 'region');
    track.setAttribute('aria-roledescription', 'carousel');
    track.setAttribute('aria-label', hero ? 'Highlights' : 'Client testimonials');
    const ms = hero ? 7000 : 8000;

    const labels = slides.map((s, i) => {
      s.setAttribute('role', 'group');
      s.setAttribute('aria-roledescription', 'slide');
      s.setAttribute('aria-label', `${i + 1} of ${slides.length}`);
      const h = s.querySelector('h1, h2');
      const text = hero ? h?.textContent : s.querySelector('strong')?.textContent?.split(',')[0];
      if (hero && h) splitWords(h);
      return (text ?? '').trim().split(/\s+/).slice(0, 4).join(' ') || `Slide ${i + 1}`;
    });

    const nav = document.createElement('div');
    nav.className = `car-nav${hero ? ' car-nav-hero' : ''}`;
    nav.style.setProperty('--car-ms', `${ms}ms`);
    const tabs = labels.map((label, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'car-tab';
      b.setAttribute('aria-label', `Show slide ${i + 1} of ${slides.length}: ${label}`);
      b.innerHTML = `<span class="car-num">${pad(i + 1)}</span><span class="car-label"></span><span class="car-track"><span class="car-fill"></span></span>`;
      b.querySelector('.car-label')!.textContent = label;
      b.addEventListener('click', () => show(i));
      return b;
    });
    const list = document.createElement('div');
    list.className = 'car-tabs';
    list.append(...tabs);
    const count = document.createElement('span');
    count.className = 'car-count';
    count.setAttribute('aria-hidden', 'true');
    nav.append(list, count);
    if (!hero) {
      const arrow = (dir: -1 | 1) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `car-arrow car-${dir < 0 ? 'prev' : 'next'}`;
        b.setAttribute('aria-label', dir < 0 ? 'Previous testimonial' : 'Next testimonial');
        b.addEventListener('click', () => show((cur + dir + slides.length) % slides.length));
        return b;
      };
      nav.prepend(arrow(-1));
      nav.append(arrow(1));
    }
    track.after(nav);

    let cur = -1;
    function show(i: number) {
      if (i === cur) return;
      const prev = slides[cur];
      if (prev) {
        prev.classList.remove('is-active');
        prev.classList.add('is-leaving');
        prev.inert = true;
        setTimeout(() => prev.classList.remove('is-leaving'), 450);
      }
      slides.forEach((s, j) => { if (j !== i && s !== prev) s.inert = true; });
      slides[i].inert = false;
      slides[i].classList.add('is-active');
      tabs.forEach((t, j) => t.setAttribute('aria-current', String(j === i)));
      // Restart the progress fill (it is the autoplay timer).
      const fill = tabs[i].querySelector<HTMLElement>('.car-fill')!;
      fill.style.animation = 'none';
      void fill.offsetWidth;
      fill.style.animation = '';
      count.textContent = `${pad(i + 1)} / ${pad(slides.length)}`;
      cur = i;
    }
    show(0);

    // Swipe on touch and pen (40 px threshold).
    let x0: number | null = null;
    track.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    track.addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40) show((cur + (dx < 0 ? 1 : -1) + slides.length) % slides.length);
    });

    if (reduced) { nav.classList.add('is-static'); continue; }
    nav.addEventListener('animationend', (e) => {
      if ((e.target as Element).closest('.car-tab') === tabs[cur]) show((cur + 1) % slides.length);
    });
    // Pause while hovered, focused, off-screen or in a hidden tab.
    const why = new Set<string>();
    const pause = (reason: string, on: boolean) => {
      on ? why.add(reason) : why.delete(reason);
      nav.classList.toggle('is-paused', why.size > 0);
    };
    for (const el of [track, nav]) {
      el.addEventListener('mouseenter', () => pause(`hover${el === nav}`, true));
      el.addEventListener('mouseleave', () => pause(`hover${el === nav}`, false));
      // Keyboard focus only: a mouse click on a tab should not stop autoplay for good.
      el.addEventListener('focusin', (e) => { if ((e.target as Element).matches(':focus-visible')) pause(`focus${el === nav}`, true); });
      el.addEventListener('focusout', (e) => { if (!el.contains((e as FocusEvent).relatedTarget as Node)) pause(`focus${el === nav}`, false); });
    }
    new IntersectionObserver(([e]) => pause('view', !e.isIntersecting)).observe(track);
    document.addEventListener('visibilitychange', () => pause('hidden', document.hidden));
  }
}
