(()=>{
"use strict";
/* Original circular HUD layers, plus a precision triangular energy emitter.
   Both the website footer and dashboard use this renderer. */
const presets = [{"art": "/images/diary-hud-round-core.svg", "label": "Circular · classic core", "kind": "round", "logo": "/images/reactor-logo-round.svg", "favicon": "/images/reactor-favicon-round.svg"}, {"art": "/images/diary-hud-core.svg", "label": "Circular · original website logo", "kind": "original", "logo": "/images/diary-mark.svg", "favicon": "/images/reactor-favicon-original.svg"}, {"art": "/images/reactor-triangle-shell.svg", "label": "Triangular · energy reactor", "kind": "triangle", "logo": "/images/reactor-logo-triangle.svg", "favicon": "/images/reactor-favicon-triangle.svg"}, {"art": "/images/reactor-neural-shell.svg", "label": "Neural · angular energy reactor", "kind": "neural", "logo": "/images/reactor-logo-neural.svg", "favicon": "/images/reactor-favicon-neural.svg"}];
const options = presets.map(p=>[p.art,p.label]);
const getReactorBrand = art=>presets.find(p=>p.art===art)||presets[0];
const neuralPaths = {"outer": "M100 56H380L405 73L448 139L427 174L405 178L382 222L377 241L355 258L291 389L268 414H212L189 389L125 258L103 241L98 222L75 178L53 174L32 139L75 73Z", "middle": "M112 84H368L387 99L416 142L391 158L365 211L343 232L280 365L258 391H222L200 365L137 232L115 211L89 158L64 142L93 99Z", "inner": "M132 132H348L367 150L340 198L325 212L266 340L251 356H229L214 340L155 212L140 198L113 150Z", "core": "M165 157H315L322 170L286 224L271 232L252 285L240 306L228 285L209 232L194 224L158 170Z"};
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
const triangle = (neural = false) => {
  const p = neural ? neuralPaths : paths;
  return '<div class="precision-reactor precision-triangle' + (neural?' precision-neural':'') + '" aria-hidden="true">' +
  layer(neural ? "/images/reactor-neural-shell.svg" : "/images/reactor-triangle-shell.svg", 'precision-shell') +
  '<svg class="precision-lights" viewBox="0 0 480 480" fill="none">' +
  track(p.outer, 'precision-flow flow-outer', '#8fddff', 2.3, '86 914') +
  track(p.outer, 'precision-flow flow-outer glow-trace', '#499bff', 7, '86 914') +
  track(p.middle, 'precision-flow flow-middle', '#91f8ff', 3, '72 94 16 151') +
  track(p.inner, 'precision-flow flow-inner', '#5eebff', 2.1, '90 243.33') +
  '<path class="precision-core-light" d="' + p.core + '" fill="#deffff" stroke="#aaffff" stroke-width="2"/>' +
  '<path class="precision-pulse pulse-one" d="' + p.core + '" stroke="#7bedff" stroke-width="2.8" stroke-linejoin="round"/>' +
  '<path class="precision-pulse pulse-two" d="' + p.core + '" stroke="#b6a8ff" stroke-width="1.8" stroke-linejoin="round"/>' +
  (neural ? track('M122 104H191L210 122H270L289 104H358 M120 157L153 217L173 229L230 351H250L307 229L327 217L360 157', 'precision-flow neural-signal', '#d3fbff', 2.2, '24 144 9 156.33') : '') +
  '</svg></div>';
};
const round = core => '<div class="precision-reactor precision-round" aria-hidden="true">' +
  layer("/images/diary-hud-outer.svg", 'precision-round-outer') + layer("/images/diary-hud-middle.svg", 'precision-round-middle') +
  layer(core, 'precision-round-core') +
  '<svg class="precision-lights" viewBox="0 0 480 480" fill="none">' +
  '<circle class="precision-pulse pulse-one" cx="240" cy="240" r="72" stroke="#7bedff" stroke-width="2.8"/>' +
  '<circle class="precision-pulse pulse-two" cx="240" cy="240" r="72" stroke="#b6a8ff" stroke-width="1.8"/>' +
  '</svg></div>';
function updateText(b, value) {
  const svg=b.querySelector('.precision-lights');
  if (!svg) return;
  svg.querySelector('.precision-inner-text')?.remove();
  const raw=value.trim().slice(0,28);
  b.setAttribute('aria-label',raw?'Activate reactor energy pulse · '+raw:'Activate reactor energy pulse');
  if (!raw) return;
  const kind=getReactorBrand(b.dataset.art||'').kind;
  const bright=kind==='triangle'||kind==='neural';
  const width=kind==='round'?88:kind==='original'?94:126;
  const y=kind==='round'?243:kind==='original'?236:kind==='neural'?203:196;
  const words=raw.split(/\s+/);
  const lines=[];
  let first='';
  for (const word of words) {
    if (first && (first+' '+word).length>14) {lines.push(first);first=word;}
    else first+=(first?' ':'')+word;
  }
  if (first) lines.push(first);
  if (lines.length>2) lines.splice(1,lines.length-1,lines.slice(1).join(' '));
  const group=document.createElementNS('http://www.w3.org/2000/svg','g');
  group.setAttribute('class','precision-inner-text');
  group.setAttribute('fill',bright?'#07354e':'#d9ffff');
  group.setAttribute('text-anchor','middle');
  group.setAttribute('font-family','ui-monospace, SFMono-Regular, Consolas, monospace');
  group.setAttribute('font-weight','bold');
  lines.forEach((line,i)=>{
    const t=document.createElementNS('http://www.w3.org/2000/svg','text');
    const size=Math.max(9,Math.min(bright?17:15,width/(Math.max(1,line.length)*.63)));
    t.setAttribute('x','240');
    t.setAttribute('y',String(y+(i-(lines.length-1)/2)*17));
    t.setAttribute('font-size',String(size));
    t.textContent=line;
    group.append(t);
  });
  svg.append(group);
}
let audioContext;
let lastHover=0;
function playReactorSound(click) {
  if (!click && (!audioContext || audioContext.state!=='running' || Date.now()-lastHover<180)) return;
  if (!click) lastHover=Date.now();
  if (typeof AudioContext==='undefined') return;
  try {
    if (!audioContext) audioContext=new AudioContext();
    const ctx=audioContext;
    if (click && ctx.state==='suspended') void ctx.resume().catch(()=>{});
    if (!click && ctx.state!=='running') return;
    const now=ctx.currentTime;
    const notes=click?[{start:0,from:220,to:465,end:.13,volume:.04},{start:.055,from:420,to:820,end:.23,volume:.025}]:[{start:0,from:550,to:710,end:.085,volume:.018}];
    for (const n of notes) {
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='sine';
      o.frequency.setValueAtTime(n.from,now+n.start);
      o.frequency.exponentialRampToValueAtTime(n.to,now+n.end);
      g.gain.setValueAtTime(.0001,now+n.start);
      g.gain.exponentialRampToValueAtTime(n.volume,now+n.start+.012);
      g.gain.exponentialRampToValueAtTime(.0001,now+n.end);
      o.connect(g);g.connect(ctx.destination);o.start(now+n.start);o.stop(now+n.end+.01);
    }
  } catch { /* No audio on browsers that restrict Web Audio. Motion still works. */ }
}

const bindings = new WeakMap();
function release(b) {
  bindings.get(b)?.();
  bindings.delete(b);
}
function render(b, art, motion = true, text = '', sound = true) {
  release(b);
  const key = normalize(art);
  b.classList.add('precision-reactor-button');
  b.dataset.art = key;
  b.dataset.motion = String(motion);
  b.dataset.sound = String(sound);
  b.dataset.active = 'false';
  b.dataset.hover = 'false';
  b.setAttribute('aria-pressed','false');
  b.innerHTML = key === options[3][0] ? triangle(true) : key === options[2][0] ? triangle() : round(key === options[1][0] ? "/images/diary-hud-core-blank.svg" : "/images/diary-hud-round-core-blank.svg");
  updateText(b, text);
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
  on('pointerenter', e => { if (e.pointerType === 'mouse' && enabled()) {b.dataset.hover = 'true'; if(b.dataset.sound==='true') playReactorSound(false);} });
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
    if (b.dataset.sound==='true') playReactorSound(true);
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

window.DiaryMotion={options,render,normalize,brand:getReactorBrand,updateText};
for (const b of document.querySelectorAll(".memory-heart-stage")) render(b,b.dataset.art,b.dataset.motion!=="false",b.dataset.text||"",b.dataset.sound!=="false");
})();
