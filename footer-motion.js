(()=>{
"use strict";
/* Original circular HUD layers, plus a precision triangular energy emitter.
   Both the website footer and dashboard use this renderer. */
const options = [["/images/diary-hud-round-core.svg", "Circular · classic core"], ["/images/diary-hud-core.svg", "Circular · triangular core"], ["/images/reactor-triangle-shell.svg", "Triangular · energy reactor"]];
const paths = {
  outer: 'M41.21 103.29L59.67 71.33L420.33 71.33L438.79 103.29L258.47 415.32L221.53 415.32Z',
  middle: 'M77.61 120.44L92.69 94.34L387.31 94.34L402.39 120.44L255.09 375.35L224.91 375.35Z',
  inner: 'M122.40 141.56L133.33 122.66L346.67 122.66L357.60 141.56L250.92 326.15L229.08 326.15Z',
  core: 'M161.60 160.04L168.89 147.44L311.11 147.44L318.40 160.04L247.28 283.10L232.72 283.10Z'
};
const normalize = art => options.some(x => x[0] === art) ? art : options[0][0];
const layer = (src, cls) => '<img src="' + src + '" class="' + cls + '" alt="" decoding="async" draggable="false">';
const track = (d, cls, stroke, width, dash) =>
  '<path d="' + d + '" class="' + cls + '" pathLength="1000" stroke="' + stroke +
  '" stroke-width="' + width + '" stroke-dasharray="' + dash + '" stroke-linecap="round" stroke-linejoin="round"/>';
const triangle = () => '<div class="precision-reactor precision-triangle" aria-hidden="true">' +
  layer("/images/reactor-triangle-shell.svg", 'precision-shell') +
  '<svg class="precision-lights" viewBox="0 0 480 480" fill="none">' +
  track(paths.outer, 'precision-flow flow-outer', '#8fddff', 2.3, '86 914') +
  track(paths.outer, 'precision-flow flow-outer glow-trace', '#499bff', 7, '86 914') +
  track(paths.middle, 'precision-flow flow-middle', '#91f8ff', 3, '72 94 16 151') +
  track(paths.inner, 'precision-flow flow-inner', '#5eebff', 2.1, '90 243.33') +
  '<path class="precision-core-light" d="' + paths.core + '" fill="#deffff" stroke="#aaffff" stroke-width="2"/>' +
  '<path class="precision-pulse pulse-one" d="' + paths.core + '" stroke="#7bedff" stroke-width="2.8" stroke-linejoin="round"/>' +
  '<path class="precision-pulse pulse-two" d="' + paths.core + '" stroke="#b6a8ff" stroke-width="1.8" stroke-linejoin="round"/>' +
  '</svg></div>';
const round = core => '<div class="precision-reactor precision-round" aria-hidden="true">' +
  layer("/images/diary-hud-outer.svg", 'precision-round-outer') + layer("/images/diary-hud-middle.svg", 'precision-round-middle') +
  layer(core, 'precision-round-core') +
  '<svg class="precision-lights" viewBox="0 0 480 480" fill="none">' +
  '<circle class="precision-pulse pulse-one" cx="240" cy="240" r="72" stroke="#7bedff" stroke-width="2.8"/>' +
  '<circle class="precision-pulse pulse-two" cx="240" cy="240" r="72" stroke="#b6a8ff" stroke-width="1.8"/>' +
  '</svg></div>';
const bindings = new WeakMap();
function release(b) {
  bindings.get(b)?.();
  bindings.delete(b);
}
function render(b, art, motion = true) {
  release(b);
  const key = normalize(art);
  b.classList.add('precision-reactor-button');
  b.dataset.art = key;
  b.dataset.motion = String(motion);
  b.dataset.active = 'false';
  b.dataset.hover = 'false';
  b.setAttribute('aria-pressed','false');
  b.innerHTML = key === options[2][0] ? triangle() : round(key === options[1][0] ? "/images/diary-hud-core.svg" : "/images/diary-hud-round-core.svg");
  const target = b.firstElementChild;
  const controller = new AbortController();
  const on = (name, f) => b.addEventListener(name, f, {signal:controller.signal});
  const enabled = () => b.dataset.motion !== 'false';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const reset = () => {
    b.dataset.hover = 'false';
    target.style.removeProperty('--precision-x');
    target.style.removeProperty('--precision-y');
  };
  let timer;
  on('pointerenter', e => { if (e.pointerType === 'mouse' && enabled()) b.dataset.hover = 'true'; });
  on('pointerleave', reset);
  on('pointercancel', reset);
  on('focus', () => { if (b.matches(':focus-visible') && enabled()) b.dataset.hover = 'true'; });
  on('blur', reset);
  on('pointermove', e => {
    if (e.pointerType !== 'mouse' || !enabled() || reduced.matches) return;
    const r = b.getBoundingClientRect();
    target.style.setProperty('--precision-x', ((.5-(e.clientY-r.top)/r.height)*10)+'deg');
    target.style.setProperty('--precision-y', (((e.clientX-r.left)/r.width-.5)*10)+'deg');
  });
  on('click', () => {
    if (!enabled()) return;
    clearTimeout(timer);
    b.dataset.active = 'false';
    void b.offsetWidth;
    b.dataset.active = 'true';
    b.setAttribute('aria-pressed','true');
    timer = setTimeout(() => {
      b.dataset.active = 'false';
      b.setAttribute('aria-pressed','false');
    }, 2300);
  });
  let observer;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => { b.dataset.offscreen = String(!entries[0].isIntersecting); }, {rootMargin:'60px'});
    observer.observe(b);
  }
  const cleanup = () => {
    controller.abort();
    observer?.disconnect();
    clearTimeout(timer);
    b.dataset.active = 'false';
    b.setAttribute('aria-pressed','false');
  };
  bindings.set(b,cleanup);
  return () => release(b);
}

window.DiaryMotion={options,render,normalize};
for (const b of document.querySelectorAll(".memory-heart-stage")) render(b,b.dataset.art,b.dataset.motion!=="false");
})();
