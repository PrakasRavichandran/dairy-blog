/* Shared footer motion engine. All designs are real SVG geometry, not raster images.
   The original portfolio-derived ring layers remain available unchanged. */
(()=>{
"use strict";
const options=[
 ["/images/diary-hud-core.svg","Triangle · original diary HUD"],
 ["motion:hex","Hexagonal reactor"],
 ["motion:turbine","Tri-blade turbine"],
 ["motion:diamond","Diamond energy lattice"],
 ["motion:coil","Segmented arc coil"],
 ["motion:orbit","Orbital core"],
 ["/images/memory-heart.svg","Memory heart (legacy)"]
];
let id=0;
const point=(r,a)=>[240+r*Math.cos(a*Math.PI/180),240+r*Math.sin(a*Math.PI/180)].map(v=>v.toFixed(2)).join(",");
const poly=(r,n,angle=-90)=>Array.from({length:n},(_,i)=>point(r,angle+i*360/n)).join(" ");
const circle=(r,extra="")=>'<circle cx="240" cy="240" r="'+r+'" '+extra+'/>';
const path=(d,extra="")=>'<path d="'+d+'" '+extra+'/>';
const polygon=(r,n,extra="",angle=-90)=>'<polygon points="'+poly(r,n,angle)+'" '+extra+'/>';
const repeat=(n,markup,offset=0)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+(offset+i*360/n)+' 240 240)">'+markup+'</g>').join("");
const arc=(r,a,b,extra="")=>path('M'+point(r,a)+' A'+r+' '+r+' 0 '+(b-a>180?1:0)+' 1 '+point(r,b),extra);
const tick=(r1,r2,extra="")=>path("M240 "+(240-r1)+"V"+(240-r2),extra);
function hud(){return '<div class="diary-hud" aria-hidden="true"><img class="hud-outer" src="/images/diary-hud-outer.svg" alt=""><img class="hud-middle" src="/images/diary-hud-middle.svg" alt=""><img class="hud-core" src="/images/diary-hud-core.svg" alt=""><svg class="hud-response" viewBox="0 0 480 480" fill="none"><circle class="hud-wave hud-wave-first" cx="240" cy="240" r="79" stroke="#b79bff" stroke-width="2"/><circle class="hud-wave hud-wave-second" cx="240" cy="240" r="79" stroke="#52d9ff" stroke-width="2"/><path class="hud-crosshair" d="M240 20V39M240 441V460M20 240H39M441 240H460" stroke="#a1edff" stroke-width="2"/></svg></div>';}
function svg(variant){
 const uid="motion"+(++id),beam='url(#'+uid+'-beam)',core='url(#'+uid+'-core)';
 let outer='',inner='',center='',color='#55edff';
 if(variant==="hex"){
  outer=polygon(210,6,'stroke="#53d9ed" stroke-width="4" fill="#0b283c" fill-opacity=".66"')+polygon(194,6,'stroke="#93f6ff" stroke-width="1.5"')+polygon(168,6,'stroke="#30677f" stroke-width="6"')+repeat(6,path('M215 58h50l10 18-12 19h-46l-12-19Z','fill="#0f526a" stroke="#89f6ff" stroke-width="2"')+tick(181,205,'stroke="#78ebfc" stroke-width="3"'));
  inner=polygon(143,6,'stroke="#51dcff" stroke-width="3"')+repeat(6,repeatLocalSpokes()+path('M212 111h56l-8 44h-40Z','fill="'+beam+'" stroke="#68eaff" stroke-width="1.6"'));
  center=polygon(86,6,'fill="#0b3550" stroke="#6eeeff" stroke-width="4"')+polygon(66,6,'fill="'+core+'" stroke="#b5ffff" stroke-width="2"');
 }else if(variant==="turbine"){
  outer=circle(207,'stroke="#3486a5" stroke-width="2"')+circle(192,'stroke="#56e5fb" stroke-width="5" stroke-dasharray="338 64"')+circle(168,'stroke="#246c91" stroke-width="12" stroke-dasharray="78 12"')+repeat(60,tick(145,155,'stroke="#7cefff" stroke-width="2"'));
  inner=repeat(3,path('M226 199C205 145 208 86 240 37 271 91 279 145 254 199L240 220Z','fill="'+beam+'" stroke="#99faff" stroke-width="3"')+path('M240 50V196M216 132l48 0M221 165h38','stroke="#d6fdff" stroke-opacity=".5" stroke-width="2"'));
  center=circle(53,'fill="#0b2b43" stroke="#84f9ff" stroke-width="4"')+circle(33,'fill="'+core+'" stroke="#c2feff" stroke-width="2"');
 }else if(variant==="diamond"){
  color='#a795ff';
  outer=polygon(211,4,'stroke="#69d8f5" stroke-width="2"')+polygon(189,4,'stroke="#a7bcff" stroke-width="3" stroke-dasharray="64 12 8 12"')+repeat(4,path('M240 18v48m0 28v42','stroke="#83efff" stroke-width="3"')+polygon(13,4,'transform="translate(0 -166)" fill="#61ddff" stroke="#defdff" stroke-width="1.5"'));
  inner=polygon(152,4,'stroke="#5f83d9" stroke-width="6"')+polygon(124,4,'stroke="#a89dff" stroke-width="2"')+repeat(4,path('M240 110l22 22-22 22-22-22Z','fill="'+beam+'" stroke="#90f8ff" stroke-width="2"'));
  center=polygon(91,4,'fill="'+core+'" stroke="#d7e8ff" stroke-width="3"')+path('M240 149v182M149 240h182M240 149l-32 91 32 91 32-91Z','stroke="#e1fdff" stroke-width="2" stroke-opacity=".86"')+polygon(110,4,'stroke="#63e7ff" stroke-opacity=".7" stroke-width="2"');
 }else if(variant==="coil"){
  outer=circle(211,'stroke="#3a9dbb" stroke-width="2"')+repeat(4,arc(199,8,79,'stroke="#60eaff" stroke-width="6" stroke-linecap="square"')+tick(185,214,'stroke="#b5f8ff" stroke-width="3"'))+circle(177,'stroke="#1a5778" stroke-width="5"');
  inner=repeat(4,arc(143,9,81,'stroke="#113c5e" stroke-width="55"')+arc(143,12,78,'stroke="'+beam+'" stroke-width="50" stroke-dasharray="7 6"')+path("M226 70h28v78h-28Z",'fill="#164c66" stroke="#59dbe9" stroke-width="2"'))+circle(103,'stroke="#83f5ff" stroke-width="2"');
  center=circle(74,'fill="#0b2c43" stroke="#54e5ff" stroke-width="5"')+circle(55,'fill="'+core+'" stroke="#c5fdff" stroke-width="3"')+repeat(48,tick(84,93,'stroke="#71ecff" stroke-width="2"'));
 }else{
  color='#63f6bb';
  outer=circle(204,'stroke="#55d9ed" stroke-width="3"')+circle(184,'stroke="#67e7f4" stroke-width="2"')+repeat(4,arc(192,10,64,'stroke="#71f4ed" stroke-width="9"')+circle(17,'transform="translate(0 -204)" fill="#0b3651" stroke="#85f6ff" stroke-width="3"')+circle(8,'transform="translate(0 -204)" fill="'+core+'"'));
  inner=circle(139,'stroke="#66dded" stroke-width="2"')+circle(116,'stroke="#4288a7" stroke-width="5" stroke-dasharray="10 9"')+repeat(4,path('M240 94v42','stroke="#80ddff" stroke-width="3"')+circle(12,'transform="translate(0 -139)" fill="'+core+'" stroke="#bbfff9" stroke-width="2"'),45);
  center=circle(85,'fill="#0c3046" stroke="#74f9ef" stroke-width="3"')+circle(54,'fill="'+core+'" stroke="#d5ffff" stroke-width="2"')+circle(69,'stroke="#7aefff" stroke-width="1" stroke-dasharray="4 5"');
 }
 return '<svg class="motion-reactor" style="--reactor-glow:'+color+'" viewBox="0 0 480 480" aria-hidden="true" fill="none"><defs><radialGradient id="'+uid+'-core"><stop stop-color="#edffff"/><stop offset=".28" stop-color="'+color+'"/><stop offset=".78" stop-color="#1487ac"/><stop offset="1" stop-color="#092b48"/></radialGradient><linearGradient id="'+uid+'-beam" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#defeff"/><stop offset=".4" stop-color="'+color+'"/><stop offset=".73" stop-color="#12768d"/><stop offset="1" stop-color="#0c2946"/></linearGradient></defs>'+circle(220,'stroke="#548ca5" stroke-opacity=".45" stroke-width="1"')+repeat(72,tick(216,221,'stroke="#79bacd" stroke-width="1"'))+'<g class="rotor-a">'+outer+'</g><g class="rotor-b">'+inner+'</g><g class="reactor-core">'+center+'</g>'+circle(78,'class="reactor-wave" stroke="'+color+'" stroke-width="3"')+circle(78,'class="reactor-wave second" stroke="#c7c0ff" stroke-width="2"')+'</svg>';
}
function repeatLocalSpokes(){return Array.from({length:7},(_,i)=>path('M'+(216+i*8)+' 118v32','stroke="#70e7f4" stroke-width="3" opacity=".65"')).join("");}
function bind(b){
 if(b.dataset.bound==="true")return;
 b.dataset.bound="true";
 let timer;const hover=on=>b.dataset.hover=String(on);
 const motion=()=>b.dataset.motion!=="false";
 b.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&motion())hover(true);});
 b.addEventListener("pointerleave",()=>hover(false));b.addEventListener("pointercancel",()=>hover(false));
 b.addEventListener("focus",()=>{if(b.matches(":focus-visible")&&motion())hover(true);});b.addEventListener("blur",()=>hover(false));
 b.addEventListener("click",()=>{if(!motion())return;clearTimeout(timer);b.dataset.active="false";void b.offsetWidth;b.dataset.active="true";b.setAttribute("aria-pressed","true");timer=setTimeout(()=>{b.dataset.active="false";b.setAttribute("aria-pressed","false");},2300);});
 b.addEventListener("pointermove",e=>{const target=b.querySelector(".diary-hud,.motion-reactor");if(!target||e.pointerType!=="mouse"||!motion()||matchMedia("(prefers-reduced-motion: reduce)").matches)return;const r=b.getBoundingClientRect();target.style.setProperty("--hud-x",((.5-(e.clientY-r.top)/r.height)*10)+"deg");target.style.setProperty("--hud-y",(((e.clientX-r.left)/r.width-.5)*10)+"deg");});b.addEventListener("pointerleave",()=>{const target=b.querySelector(".diary-hud,.motion-reactor");target?.style.removeProperty("--hud-x");target?.style.removeProperty("--hud-y");});
 if("IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>{b.dataset.offscreen=String(!entries[0].isIntersecting);},{rootMargin:"60px"});observer.observe(b);}
}
function render(b,art,motion=true){
 const key=options.some(x=>x[0]===art)?art:options[0][0];
 b.dataset.art=key;b.dataset.motion=String(motion);b.dataset.active="false";b.setAttribute("aria-pressed","false");
 if(key.startsWith("motion:"))b.innerHTML=svg(key.slice(7));
 else if(key===options[0][0]){if(!b.querySelector(".diary-hud"))b.innerHTML=hud();}
 else if(!b.firstElementChild)b.innerHTML='<img src="/images/memory-heart.svg" alt="">';
 bind(b);
}
window.DiaryMotion={options,render};
for(const b of document.querySelectorAll(".memory-heart-stage"))render(b,b.dataset.art,b.dataset.motion!=="false");
})();
