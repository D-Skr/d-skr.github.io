// Text effects on scroll: lines draw themselves, then the text next to them comes into focus.
// Only parts that are still below the screen are hidden, so without this file everything is simply visible.
(() => {
  'use strict';
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const all = (s, from = document) => [...from.querySelectorAll(s)];
  const jobs = new Map();
  // when `trigger` scrolls into view, draw the line on `line` and bring in `items` one after another
  const add = (trigger, items, line) => {
    if (trigger.getBoundingClientRect().top < innerHeight) return;
    items.forEach(el => el.classList.add('waiting'));
    line?.classList.add('undrawn');
    jobs.set(trigger, { items, line });
  };

  all('.sheet h2, .contact p').forEach(el => add(el, [el]));
  all('.job').forEach(el => add(el, all('.when, .when + div, li', el), el));
  all('.projects').forEach(el => add(el, [], el));
  all('.eq-text, .project:not(.eq)').forEach(el => add(el, [...el.children]));
  all('.example').forEach(el => add(el, [el]));
  all('.skills').forEach(el => add(el, [...el.children], el));

  const seen = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    seen.unobserve(target);
    const { items, line } = jobs.get(target);
    line?.classList.remove('undrawn');
    items.forEach((el, i) => {
      el.style.animationDelay = `${(line ? .15 : 0) + i * .08}s`;
      el.classList.replace('waiting', 'arriving');
      el.addEventListener('animationend', () => {
        el.classList.remove('arriving');
        el.style.animationDelay = '';
      }, { once: true });
    });
    // The tall top margin also counts parts that a jump link has skipped past
  }), { rootMargin: `100000px 0px -${Math.min(innerHeight * .15, 120)}px 0px` });
  jobs.forEach((_, trigger) => seen.observe(trigger));
})();
