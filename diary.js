(()=>{"use strict";
const root=document.documentElement,settings=JSON.parse(document.getElementById("diary-data").textContent),posts=JSON.parse(document.getElementById("diary-posts").textContent);
const media=matchMedia("(prefers-color-scheme: dark)"),toggle=document.getElementById("theme"),menu=document.getElementById("menu-toggle"),nav=document.getElementById("main-nav");
const getTheme=()=>{try{return localStorage.getItem("diary-theme");}catch{return null;}};
function apply(){const mode=root.dataset.mode,chosen=getTheme();root.dataset.theme=mode==="auto"?(chosen||(media.matches?"dark":"light")):mode;toggle.textContent=root.dataset.theme==="dark"?"☀":"☾";toggle.title=chosen?"Switch theme · hold or right-click to follow system":"Switch theme · currently following system";toggle.setAttribute("aria-label",toggle.title);toggle.hidden=mode!=="auto";}
apply();media.addEventListener?.("change",apply);toggle.onclick=()=>{try{localStorage.setItem("diary-theme",root.dataset.theme==="dark"?"light":"dark");}catch{}apply();};
toggle.oncontextmenu=e=>{e.preventDefault();try{localStorage.removeItem("diary-theme");}catch{}apply();};
const closeMenu=()=>{nav.dataset.open="false";menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","Open navigation");};
menu.onclick=()=>{const open=nav.dataset.open!=="true";nav.dataset.open=String(open);menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Close navigation":"Open navigation");};
document.addEventListener("click",e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))closeMenu();});document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeMenu();}});
const top=document.getElementById("back-top");if(top)top.onclick=e=>{e.preventDefault();window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});};
for(const b of document.querySelectorAll(".memory-heart-stage")){
 let timer;
 const hover=on=>{b.dataset.hover=String(on);};
 b.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&b.dataset.motion!=="false")hover(true);});
 b.addEventListener("pointerleave",()=>hover(false));b.addEventListener("pointercancel",()=>hover(false));
 b.addEventListener("focus",()=>{if(b.matches(":focus-visible")&&b.dataset.motion!=="false")hover(true);});
 b.addEventListener("blur",()=>hover(false));
 b.onclick=()=>{if(b.dataset.motion==="false")return;clearTimeout(timer);b.dataset.active="false";void b.offsetWidth;b.dataset.active="true";b.setAttribute("aria-pressed","true");timer=setTimeout(()=>{b.dataset.active="false";b.setAttribute("aria-pressed","false");},3900);};
 if("IntersectionObserver" in window){new IntersectionObserver(entries=>{b.dataset.offscreen=String(!entries[0].isIntersecting);},{rootMargin:"60px"}).observe(b);}
}
const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()),get=k=>today.find(x=>x.type===k)?.value,mmdd=get("month")+"-"+get("day"),year=Number(get("year"));
if(settings.showMemories){const hits=[...posts,...settings.moments.filter(m=>m.visible).map(m=>({...m,url:"/moments/"}))].filter(p=>p.date.slice(5)===mmdd&&Number(p.date.slice(0,4))<year);
 for(const node of document.querySelectorAll("[data-memory]")){node.hidden=false;const label=document.createElement("strong");label.textContent="On this day";node.append(label,document.createTextNode(" · "));if(!hits.length){const a=document.createElement("a");a.href="/moments/";a.textContent=settings.timelineLabel||"See Prakash’s timeline";node.append(a);}else hits.forEach((p,i)=>{if(i)node.append(document.createTextNode(" · "));const a=document.createElement("a");a.href=p.url;a.textContent=p.title+" ("+(year-Number(p.date.slice(0,4)))+" years ago)";node.append(a);});if(hits.length){const a=document.createElement("a");a.href="/moments/";a.textContent=settings.timelineLabel||"See Prakash’s timeline";node.append(document.createTextNode(" · "),a);}}}
const search=document.getElementById("entry-search");if(search){const cards=[...document.querySelectorAll(".archive .entry-card")],note=document.createElement("p");note.className="search-results-note";search.after(note);const filter=()=>{const q=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let count=0;for(const c of cards){c.hidden=!q.every(w=>c.textContent.toLowerCase().includes(w));if(!c.hidden)count++;}note.textContent=q.length?count+" matching entries":"";};search.addEventListener("input",filter);if(location.hash==="#entry-search")search.focus();filter();}
const setPresence=(mode,message)=>document.querySelectorAll("[data-presence]").forEach(n=>{n.dataset.mode=mode;n.lastElementChild.textContent=mode==="online"?"Online":mode==="offline"?"Offline":message||"Status not shared";});
const fetchActivity=async kind=>{const r=await fetch("/api/activity?kind="+kind,{cache:"no-store"});if(!r.ok)throw Error("Activity unavailable");return r.json();};
const safeUrl=u=>typeof u==="string"&&/^https:\/\//.test(u);
function artwork(card,url){if(!safeUrl(url))return;const img=document.createElement("img");img.src=url;img.alt="";card.querySelector(".activity-art").replaceChildren(img);card.querySelector(".activity-blur")?.remove();const blur=img.cloneNode();blur.className="activity-blur";blur.setAttribute("aria-hidden","true");card.prepend(blur);}
function update(i,data){const card=document.querySelector('[data-index="'+i+'"]');if(!card||!settings.activity[i]?.live||!data)return;const title=card.querySelector("strong"),detail=card.querySelector("p"),label=card.querySelector("small");title.textContent=data.title||title.textContent;title.title=title.textContent;detail.textContent=data.detail||detail.textContent;detail.title=detail.textContent;if(data.label)label.textContent=data.label;if(safeUrl(data.url))card.href=data.url;card.dataset.playing=String(!!data.playing);artwork(card,(data.image||"").replace(/^http:\/\/books\.google\.com\//,"https://books.google.com/"));}
let refreshing=false;
async function refresh(){if(refreshing||document.hidden)return;refreshing=true;
 try{const tasks=[];
 if(settings.presence==="portfolio")tasks.push(fetchActivity("presence").then(x=>setPresence(x.mode,x.message)).catch(()=>{}));else setPresence(settings.presence,settings.customStatus);
 if(document.querySelector(".activity-grid")){
  if(settings.activity[0]?.live)tasks.push(fetchActivity("music").then(x=>{if(x.track)update(0,{title:x.track.name,detail:x.track.artist,label:x.isPlaying?"Now playing":"Last played",playing:x.isPlaying,url:x.track.url,image:x.track.image?.url});}).catch(()=>{}));
  if(settings.activity[2]?.live)tasks.push(fetchActivity("movie").then(x=>{if(x.movie)update(2,{title:x.movie.title,detail:String(x.movie.year||"Trakt"),url:x.movie.url,image:x.movie.poster});}).catch(()=>{}));
  if(settings.activity[1]?.live||settings.activity[3]?.live)tasks.push(fetchActivity("library").then(x=>{if(x.book)update(1,{title:x.book.title,detail:x.book.author,label:x.book.label,url:x.book.url,image:x.book.cover});if(x.photo)update(3,{title:x.photo.title,detail:x.photo.detail,url:x.photo.url,image:x.photo.image});}).catch(()=>{}));
 }
 await Promise.allSettled(tasks);
 }finally{refreshing=false;}
}
refresh();setInterval(refresh,60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
for(const img of document.querySelectorAll(".entry-photo")){img.addEventListener("error",()=>{if(!img.src.endsWith("/images/diary-doodles.svg"))img.src="/images/diary-doodles.svg";},{once:true});}
})();