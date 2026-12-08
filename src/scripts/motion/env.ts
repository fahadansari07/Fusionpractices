// Shared motion helpers.
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const mobile = () => matchMedia('(max-width: 767px)').matches;
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)] as T[];
/** Runs `cb` once per element the first time it intersects; one observer per behaviour. */
export const once = (els: Element[], cb: (el: HTMLElement) => void, opts: IntersectionObserverInit) => {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    cb(e.target as HTMLElement);
  }), opts);
  els.forEach((el) => io.observe(el));
};
