(() => {
  'use strict';
  const menu = document.querySelector('.chapters');
  const links = Array.from(menu.querySelectorAll('a'));
  const chapters = links.map(link => document.getElementById(link.hash.slice(1)));
  let starts = [];
  let selected;
  let frame;

  // Keep quick keyboard access to the directory without replacing native link navigation.
  menu.addEventListener('keydown', event => {
    const i = links.indexOf(event.target);
    if (i < 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const last = links.length - 1;
    const move = { Home: 0, End: last, ArrowUp: i - 1, ArrowLeft: i - 1, ArrowDown: i + 1, ArrowRight: i + 1 };
    if (!Object.hasOwn(move, event.key)) return;
    event.preventDefault();
    links[(move[event.key] + links.length) % links.length].focus();
  });

  // Only scroll the directory. Native fragment navigation owns page position and history.
  function highlight() {
    frame = null;
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    let index = starts.length - 1;
    if (!atEnd) {
      while (index > 0 && starts[index] > window.scrollY + 2) index--;
    }
    const next = links[index];
    if (selected === next) return;
    selected?.removeAttribute('aria-current');
    selected = next;
    next.setAttribute('aria-current', 'location');
    const item = next.getBoundingClientRect();
    const box = menu.getBoundingClientRect();
    if (item.top < box.top) menu.scrollTop += item.top - box.top - 4;
    else if (item.bottom > box.bottom) menu.scrollTop += item.bottom - box.bottom + 4;
    if (item.left < box.left) menu.scrollLeft += item.left - box.left - 4;
    else if (item.right > box.right) menu.scrollLeft += item.right - box.right + 4;
  }
  function measure() {
    const margin = parseFloat(getComputedStyle(chapters[0]).scrollMarginTop) || 0;
    starts = chapters.map(section => section.getBoundingClientRect().top + window.scrollY - margin);
    selected?.removeAttribute('aria-current');
    selected = null;
    highlight();
  }
  measure();
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(document.querySelector('article'));
    observer.observe(document.querySelector('.tutorial-title'));
  }
  window.addEventListener('resize', measure);
  window.addEventListener('pageshow', measure);
  window.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(highlight);
  }, { passive: true });
})();
