(() => {
"use strict";
const $=id=>document.getElementById(id);
const panel=$("panel"),save=$("save");
let tab="overview",profile,profileSha,extras={},files=[],post=null,postPath="",postSha=null,body="",about="",aboutSha=null,dirty=false,busy=false;
const titles={overview:"Overview",appearance:"Appearance & Fonts",layout:"Header, Footer & Layout",identity:"Profile & Branding",posts:"Blog Post page",moments:"Life dates page",about:"About page",contact:"Contact & social links",media:"Media Library",activity:"Availability"};
let liveUpdate=()=>{},portfolioImages=[],portfolioAvailable=false,portfolioLoaded=false;
const palettes=[["blue","Original blue","#3867d6","#88a4e6","#0c121e"],["green","Green","#1a7f37","#3fb950","#0d1814"],["red","Red","#cf222e","#ff7b72","#1b1117"],["yellow","Gold","#9a6700","#e3b341","#19170f"],["pink","Pink","#bf3989","#f778ba","#1a111e"],["grey","Grey","#57606a","#b1bac4","#14171c"]];
const surfaces=[["glass","Glassmorphism"],["neumorphism","Neumorphism"],["frost","Frost UI"],["aurora","Aurora"],["clay","Claymorphism"],["skeuomorphism","Skeuomorphism"],["paper","Editorial paper"],["flat","Minimal"]];
const backgrounds=[["none","None"],["circuit","Circuit board"],["reactor","Iron Man / reactor"],["electric","Electric field"],["ai","AI neural network"],["custom","Custom image"],["nautical","Circuit traces (original)"],["grid","Blueprint grid"],["hex","Hexagonal mesh"],["stars","Star chart"],["contours","Topographic lines"],["waves","Wave field"],["dots","Dot matrix"],["doodle","Memory doodles"],["paper","Notebook lines"]];
const fonts=[["inter","Inter · portfolio"],["manrope","Manrope · portfolio"],["system","System sans-serif"],["arial","Arial"],["verdana","Verdana"],["trebuchet","Trebuchet MS"],["tahoma","Tahoma"],["roboto","Roboto"],["open-sans","Open Sans"],["lato","Lato"],["poppins","Poppins"],["nunito","Nunito"],["serif","Georgia"],["times","Times New Roman"],["palatino","Palatino"],["source-serif","Source Serif 4"],["merriweather","Merriweather"],["mono","Monospace"]];
const webFonts={roboto:"Roboto","open-sans":"Open Sans",lato:"Lato",poppins:"Poppins",nunito:"Nunito","source-serif":"Source Serif 4",merriweather:"Merriweather"};
const safeText=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fontLinks=()=>[...new Set([profile.bodyFont,profile.headingFont,profile.navFont].map(v=>webFonts[v]).filter(Boolean))].map(f=>'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family='+encodeURIComponent(f).replace(/%20/g,"+")+':wght@400;500;600;700&amp;display=swap">').join("");
// This preview uses the same stylesheet as production, not hard-coded sample colors.
function appearanceDocument(){
 const e=safeText,dark=profile.theme==="dark"||(profile.theme==="auto"&&document.documentElement.dataset.theme==="dark");
 const attrs={palette:profile.palette,theme:dark?"dark":"light",surface:profile.surface,pattern:profile.backgroundStyle,fit:profile.cardFit,"body-font":profile.bodyFont,"heading-font":profile.headingFont,"nav-font":profile.navFont};
 const accent=/^#[0-9a-f]{6}$/i.test(profile.accent)?profile.accent:"#3867d6",scale=Math.max(.9,Math.min(1.2,Number(profile.fontScale)/100||1)),opacity=Math.max(0,Math.min(.45,Number(profile.backgroundOpacity)/100||0));
 const nav=profile.nav.map((item,i)=>'<a data-nav="'+e(item.label.toLowerCase().replace(/[^a-z0-9]+/g,"-"))+'" href="#" '+(i===0?'aria-current="page"':'')+'>'+e(item.label)+'</a>').join("");
 const photo=previewUrl(profile.heroPortrait||profile.authorImage),logo=window.DiaryMotion.brand(profile.footerArt).logo,cover=previewUrl(profile.heroImage||profile.heroPortrait);
 return '<!doctype html><html lang="en" '+Object.entries(attrs).map(([k,v])=>'data-'+k+'="'+e(v)+'"').join(" ")+' style="--owner-accent:'+accent+';--font-scale:'+scale+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/diary.css?v=11"><link rel="stylesheet" href="/diary-design.css?v=13">'+fontLinks()+'<style>body{min-height:0!important} .shell{padding-bottom:20px!important}.site-header{position:relative}.hero{margin-bottom:20px!important}.section{margin-bottom:16px}.header-memory{margin-bottom:14px}.site-header nav{display:flex;position:static;width:auto;min-width:0;padding:0;background:none;border:0;box-shadow:none;flex-wrap:wrap;margin-left:auto}.site-header nav a{font-size:.75rem;min-height:30px;padding:4px 6px}.header-inner{flex-wrap:wrap}.hero-visual.portrait{width:100px}.entry-meta{display:none}.hero-actions{margin-top:9px}.site-header .brand img{width:30px;height:30px}.site-header .brand small{font-size:.65rem}</style></head><body style="--pattern-opacity:'+opacity+'">'+(profile.background&&profile.backgroundStyle==="custom"?'<img class="page-backdrop" src="'+e(previewUrl(profile.background))+'" alt="">':'')+'<header class="site-header"><div class="header-inner"><span class="brand"><img src="'+e(logo)+'" alt=""><span>'+e(profile.name)+'<small>'+e(profile.title)+'</small></span></span><nav>'+nav+'</nav></div></header><main class="shell"><section class="hero"><div class="hero-copy"><p class="eyebrow">'+e(profile.heroKicker)+'</p><h1>'+e(profile.title)+'</h1><p class="lede">'+e(profile.tagline)+'</p><div class="hero-actions"><span class="button portfolio-cta">'+e(profile.heroButton)+'</span></div></div><div class="hero-visual portrait"><img src="'+e(photo)+'" alt=""></div></section><section class="section"><div class="section-title"><h2>'+e(profile.recentTitle)+'</h2><a href="#">View all</a></div><div class="entries">'+[["gardening","Five coconut plants and a rose","/images/card-thumbs/05.webp"],["pet","Jinglee","/images/card-thumbs/11.webp"]].map(([tag,title,thumb])=>'<article class="entry-card" data-primary-tag="'+tag+'"><div class="entry-image" style="--image-fill:url('+e(thumb)+')"><img class="entry-photo" src="'+e(thumb)+'" alt=""></div><div class="entry-copy"><div class="tags"><span class="tag" data-tag="'+tag+'">'+tag+'</span></div><h3><a href="#">'+title+'</a></h3><p>A preview of your story card.</p></div></article>').join("")+'</div></section></main></body></html>';
}
function framePreviewPhotos(node){
 node.dataset.fit=profile.cardFit||"cover";
 for(const img of node.querySelectorAll(".preview-prose img,.post-preview>img")){
  if(img.closest(".article-photo-frame"))continue;
  const frame=el("span",{className:"article-photo-frame"});img.before(frame);frame.append(img);
  const size=()=>{if(!img.naturalWidth)return;const ratio=img.naturalWidth/img.naturalHeight;frame.dataset.orientation=ratio<.93?"portrait":ratio>1.08?"landscape":"square";frame.style.setProperty("--image-fill","url("+JSON.stringify(img.currentSrc||img.src)+")");};
  img.addEventListener("load",size);if(img.complete)size();
 }
}
const fallbackPortfolio=[{path:"/images/portfolio-portrait.webp",label:"Portfolio portrait"},{path:"https://prakashr.vercel.app/media/prakash/prakash-hd.jpg",label:"Prakash – portrait HD"},...["nmer","cam","manhole","de-scale"].map(x=>({path:"https://prakashr.vercel.app/media/projects/icons/"+x+".png",label:"Portfolio project · "+x}))];
async function loadPortfolio(){if(portfolioLoaded)return;portfolioLoaded=true;portfolioImages=[...fallbackPortfolio];try{const x=await api("portfolio-media");portfolioAvailable=!!x.available;portfolioImages=[...new Map([...portfolioImages,...(x.images||[])].map(i=>[i.path,i])).values()];}catch{}try{const r=await fetch("/api/activity?kind=library",{cache:"no-store"}),x=await r.json();if(x.photo?.image&&/^https:\/\/prakashr\.vercel\.app\//.test(x.photo.image))portfolioImages.unshift({path:x.photo.image,label:"Latest portfolio gallery photograph"});}catch{}}
function el(tag,props={},...children){
 const n=document.createElement(tag);
 for(const [k,v] of Object.entries(props)){if(k==="className")n.className=v;else if(k==="text")n.textContent=v;else if(k.startsWith("on"))n.addEventListener(k.slice(2).toLowerCase(),v);else n[k]=v;}
 for(const c of children.flat()){if(c!=null)n.append(c instanceof Node?c:document.createTextNode(String(c)));}
 return n;
}
const note=t=>$("status").textContent=t;
const mark=()=>{dirty=true;save.disabled=false;note("Unsaved changes · Review your preview, then select Save Changes.");liveUpdate();};
const card=(title,...children)=>el("section",{className:"card"},el("h2",{text:title}),...children);
const fields=(...children)=>el("div",{className:"fields"},...children);
const button=(text,fn,cls="")=>el("button",{type:"button",text,className:cls,onclick:fn});
const para=text=>el("p",{text});
async function api(action,path,method="GET",data){
 const r=await fetch("/api/admin?action="+action+(path?"&path="+encodeURIComponent(path):""),{method,cache:"no-store",...(data?{headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}:{})});
 const x=await r.json();if(!r.ok)throw Error(x.error||"Request failed");return x;
}
async function loadProfile(){const [f,x]=await Promise.all([api("file","_data/diary.json"),api("file","_data/entry-extras.json")]);profile=JSON.parse(f.text);profileSha=f.sha;extras=JSON.parse(x.text);Object.assign(profile,{palette:profile.palette||"blue",bodyFont:profile.bodyFont||"inter",headingFont:profile.headingFont||"manrope",navFont:profile.navFont||"manrope",fontScale:profile.fontScale||100});if(profile.backgroundStyle==="jarvis")profile.backgroundStyle="circuit";profile.footerArt=window.DiaryMotion.normalize(profile.footerArt);profile.footerReactorText??="";profile.footerReactorLink??="";profile.footerReactorSound??=true;}
async function loadFiles(){const x=await api("files");files=[...new Set([...x.files,...staged.keys()])];if(x.truncated)note("Repository listing is incomplete.");}
function field(label,value,change,kind="text",options=[]){
 if(kind==="image"){
  const thumb=el("img",{className:"thumb",alt:label}),row=el("div",{className:"toolbar"});
  const set=v=>{value=v;change(v);mark();paint();};
  function paint(){
   row.replaceChildren();
   if(value){thumb.src=previewUrl(value);row.append(thumb,el("small",{className:"image-path",text:value.split("/").pop()}));}
   row.append(button(value?"Search / replace image":"Search / add thumbnail",()=>pick(value,set)));
   if(value&&!["Site logo","Footer SVG or image"].includes(label))row.append(button("Clear",()=>set("")));
  }
  paint();return el("div",{className:"field wide"},el("span",{text:label}),row);
 }
 let input;
 if(kind==="select"){input=el("select",{},options.map(x=>el("option",{value:x[0],text:x[1]})));input.value=value;}
 else if(kind==="long")input=el("textarea",{value:value||"",rows:5});
 else if(kind==="check")input=el("input",{type:"checkbox",checked:!!value});
 else input=el("input",{type:kind,value:value??""});
 input.addEventListener(kind==="check"||kind==="select"?"change":"input",()=>{change(kind==="check"?input.checked:kind==="number"||kind==="range"?Number(input.value):input.value);mark();});
 const wrap=el("label",{className:"field"+(["long","image"].includes(kind)?" wide":"")+(kind==="check"?" check":"")},el("span",{text:label}),input);
 return wrap;
}
const pf=(label,k,kind="text",options=[])=>field(label,profile[k],v=>profile[k]=v,kind,options);
function move(arr,i,d){if(i+d<0||i+d>=arr.length)return;[arr[i],arr[i+d]]=[arr[i+d],arr[i]];mark();render();}
function rowControls(arr,i){return el("div",{className:"toolbar"},button("↑",()=>move(arr,i,-1)),button("↓",()=>move(arr,i,1)),button("Remove",()=>{arr.splice(i,1);mark();render();},"danger"));}
function links(key,title){
 const list=profile[key],box=card(title);
 list.forEach((x,i)=>box.append(el("div",{className:"item-row"},rowControls(list,i),fields(field("Label",x.label,v=>x.label=v),field("URL",x.url,v=>x.url=v)))));
 box.append(button("＋ Add link",()=>{list.push({label:"New link",url:"/"});mark();render();}));return box;
}
function safeReactorLink(v){return typeof v==="string"&&v.length<1500&&(/^https:\/\/[^\s"'<>\\]+$/.test(v)||/^\/(?!\/)[a-zA-Z0-9_./%?&=+#~-]*$/.test(v));}
function brandPreview(){return el("div",{className:"studio-brand-preview"});}
function refreshBrand(box){const brand=window.DiaryMotion.brand(profile.footerArt);$("studio-logo").src=brand.logo;document.querySelector("link[rel=icon]").href=brand.favicon;const old=box.dataset.art;if(old===brand.art)return;box.dataset.art=brand.art;box.replaceChildren(el("span",{className:"studio-brand-sample"},el("img",{src:brand.logo,alt:"Website logo"}),el("span",{text:"Website logo"})),el("span",{className:"studio-brand-sample favicon-sample"},el("img",{src:brand.favicon,alt:"Browser favicon"}),el("span",{text:"Browser favicon"})),el("span",{className:"studio-brand-description",text:brand.label}));}
function identity(){
 const marks=brandPreview();refreshBrand(marks);liveUpdate=()=>refreshBrand(marks);
 panel.append(card("Coordinated reactor identity",marks,para("The selected reactor also defines the website logo and browser favicon.")));

 panel.append(card("Brand & introduction",fields(
 pf("Journal name","title"),pf("Author name","name"),pf("Tagline","tagline","long"),pf("Introduction","intro","long"),pf("Reactor identity (logo, favicon & footer)","footerArt","select",window.DiaryMotion.options),pf("Hero background photograph","heroImage","image"),pf("Hero portrait","heroPortrait","image"),pf("Image credit","heroCredit"),pf("Image source","heroSource"),pf("Image license","heroLicense"),pf("Footer text","footer","long"),pf("Timeline link label","timelineLabel"),pf("Floating WhatsApp","showWhatsApp","check"),pf("About section title","authorTitle"),pf("About section text","authorText","long"),pf("About section photograph","authorImage","image"))));
}
function appearance(){
 const preview=el("iframe",{className:"appearance-live-frame",title:"Live website appearance preview"});preview.setAttribute("sandbox","allow-same-origin");
 let resizeFrame=0;
 const sizePreview=()=>{if(resizeFrame)return;resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;if(!preview.isConnected)return;const doc=preview.contentDocument;if(!doc?.body)return;const content=doc.querySelector("main.shell");if(!content)return;const height=Math.ceil(content.getBoundingClientRect().bottom+(doc.defaultView?.scrollY||0))+6;if(Math.abs(preview.clientHeight-height)>2)preview.style.height=height+"px";});};
 preview.addEventListener("load",()=>{const doc=preview.contentDocument;if(doc?.body){for(const image of doc.images)image.addEventListener("load",sizePreview,{once:true});doc.fonts?.ready.then(sizePreview).catch(()=>{});sizePreview();}});const resizePreview=()=>{if(preview.isConnected)sizePreview();else window.removeEventListener("resize",resizePreview);};window.addEventListener("resize",resizePreview);
 const redraw=()=>{const html=appearanceDocument();if(preview.srcdoc!==html)preview.srcdoc=html;};
 const paletteGrid=el("div",{className:"palette-grid"}),surfaceGrid=el("div",{className:"surface-grid"});
 const refreshChoices=()=>{paletteGrid.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.value===profile.palette)));surfaceGrid.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.value===profile.surface)));redraw();};
 for(const [id,label,light,dark,bg] of palettes){const b=button(label,()=>{profile.palette=id;profile.accent=light;mark();refreshChoices();});b.dataset.value=id;const sw=el("span",{className:"palette-swatch"});sw.style.background=bg;sw.style.color=dark;sw.append(el("i",{}),el("span",{text:"Aa"}),el("b",{text:"View"}));b.prepend(sw);paletteGrid.append(b);}
 for(const [id,label] of surfaces){const b=button(label,()=>{profile.surface=id;mark();refreshChoices();});b.dataset.value=id;const sw=el("span",{className:"surface-swatch"});sw.dataset.surface=id;sw.append(el("i",{}),el("b",{}));b.prepend(sw);surfaceGrid.append(b);}
 panel.append(card("Website color palette",para("Match the portfolio’s global palette while keeping each journal section distinct."),paletteGrid,fields(field("Custom accent",profile.accent,v=>{profile.accent=v;profile.palette="custom";refreshChoices();},"color"),pf("Theme","theme","select",[["auto","Follow device (system)"],["light","Light"],["dark","Dark"]]))),
 card("Design & layout",surfaceGrid,fields(pf("Page background elements","backgroundStyle","select",backgrounds),pf("Custom background image","background","image"),pf("Background intensity (0–45%)","backgroundOpacity","number"),pf("Photo framing","cardFit","select",[["cover","Edge-to-edge · no frame"],["contain","Whole photo · softly framed"]]))),
 card("Appearance & fonts",fields(pf("Body font","bodyFont","select",fonts),pf("Heading font","headingFont","select",fonts),pf("Navigation & button font","navFont","select",fonts),field("Text scale",String(profile.fontScale),v=>profile.fontScale=Number(v),"select",[90,95,100,105,110,115,120].map(x=>[String(x),x+"%"]))),para("Preview uses the same palette, panel style, and typography as the public site. Select Save Changes when satisfied."),preview));
 const scale=panel.querySelectorAll("select");for(const input of scale){if(input.parentElement?.firstElementChild?.textContent==="Text scale")input.addEventListener("change",()=>{profile.fontScale=Number(input.value);redraw();});}
 const art=el("button",{type:"button",className:"memory-heart-stage footer-live-art",title:"Hover or click to test the animation"});
 art.setAttribute("aria-label","Test selected footer animation");
 const artHost=el("div",{className:"reactor-linked-host reactor-preview-host"},art);
 const link=el("a",{className:"reactor-link",target:"_blank",rel:"noopener noreferrer",title:"Open reactor link"});link.setAttribute("aria-label","Open reactor link");link.innerHTML='<svg viewBox="0 0 24 24" fill="none" width="18" height="18" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" d="M10 13a4 4 0 0 0 6 .6l3-3a4 4 0 0 0-5.6-5.6l-1.6 1.6M14 11a4 4 0 0 0-6-.6l-3 3a4 4 0 0 0 5.6 5.6l1.6-1.6"/></svg>';artHost.append(link);
 const stage=el("div",{className:"footer-live-stage"},artHost);
 const marks=brandPreview();
 const artOptions=window.DiaryMotion.options;
 const controls=fields(pf("Reactor identity (logo, favicon & footer)","footerArt","select",artOptions),pf("Reactor inner text (optional, 28 characters)","footerReactorText"),pf("Reactor link (optional HTTPS URL)","footerReactorLink"),pf("Hover & click sound","footerReactorSound","check"),pf("Size (100–340 px)","footerArtSize","number"),pf("Show footer artwork","showFooterArt","check"),pf("Animate reactor rings","footerAnimation","check"));
 const drawArt=()=>{const size=Math.max(100,Math.min(340,Number(profile.footerArtSize)||240));stage.style.setProperty("--preview-art-size",size+"px");stage.dataset.theme=profile.theme==="auto"?document.documentElement.dataset.theme:profile.theme;stage.dataset.palette=profile.palette;const sw=palettes.find(x=>x[0]===profile.palette);stage.style.background=stage.dataset.theme==="dark"?(sw?.[4]||"color-mix(in srgb,#0c121e 90%,"+profile.accent+")"):"color-mix(in srgb,#fbfcfe 98%,"+(sw?.[2]||profile.accent)+")";art.hidden=!profile.showFooterArt;if(art.dataset.art!==profile.footerArt||!art.firstElementChild){art.replaceChildren();window.DiaryMotion.render(art,profile.footerArt,profile.footerAnimation,profile.footerReactorText,profile.footerReactorSound);}else {art.dataset.motion=String(profile.footerAnimation);art.dataset.sound=String(profile.footerReactorSound);window.DiaryMotion.updateText(art,profile.footerReactorText);}const href=profile.footerReactorLink||"";link.hidden=!profile.showFooterArt||!safeReactorLink(href);if(!link.hidden)link.href=href;refreshBrand(marks);};
 panel.append(card("Footer animation & reactor identity",controls,marks,stage,para("All three brand assets change together. Click to enable sound, then hover to test the energy response.")));
 const input=controls.querySelector("input[type=text]");if(input)input.maxLength=28;
 const refreshAll=()=>{refreshChoices();drawArt();};
 liveUpdate=refreshAll;refreshAll();

}
function layout(){
 panel.append(links("nav","Header navigation"),links("footerLinks","Footer navigation"));
 const order=card("Homepage section order");
 profile.homeOrder.forEach((x,i)=>order.append(el("div",{className:"order-row"},el("span",{text:x}),button("↑",()=>move(profile.homeOrder,i,-1)),button("↓",()=>move(profile.homeOrder,i,1)))));
 panel.append(order);
 const list=[["Hero label","heroKicker"],["Hero button","heroButton"],["Featured label","featuredKicker"],["Featured title","featuredTitle"],["Life dates label","lifeKicker"],["Life dates title","lifeTitle"],["Activity label","activityKicker"],["Activity title","activityTitle"],["Recent label","recentKicker"],["Recent title","recentTitle"],["Journal title","journalTitle"],["Journal description","journalIntro"],["Life dates description","momentsIntro"]].map(([l,k])=>pf(l,k));
 for(const k of ["showHero","showFeatured","showMilestones","showActivity","showRecent","showMemories","showPresence","showAuthor"])list.push(pf(k.replace(/([A-Z])/g," $1"),k,"check"));
 panel.append(card("Section titles & visibility",fields(...list)));pagePreview("layout");
}
function moments(){
 panel.append(card("Life dates page",fields(pf("Page title","lifeTitle"),pf("Introduction","momentsIntro","long"),pf("Section thumbnail","momentsImage","image"))));
 const box=card("Important life dates",para("Choose an emoji and a date. A hidden moment is excluded from the visible timeline, but do not use this public repository for confidential information."));
 profile.moments.forEach((m,i)=>{
  const f=fields(field("Date",m.date,v=>m.date=v,"date"),field("Emoji / symbol",m.emoji,v=>m.emoji=v),field("Moment title",m.title,v=>m.title=v),field("Visible",m.visible,v=>m.visible=v,"check"),field("Tag / category",m.tag||"",v=>m.tag=v),field("Moment thumbnail",m.image||"",v=>m.image=v,"image"),field("Memory / note",m.note,v=>m.note=v,"long"));
  box.append(el("div",{className:"item-row"},rowControls(profile.moments,i),f));
 });
 box.append(button("＋ Add a moment",()=>{profile.moments.unshift({date:new Date().toISOString().slice(0,10),emoji:"♡",title:"",note:"",visible:true});mark();render();}));
 panel.append(box);pagePreview("moments");
}
function activity(){
 panel.append(card("Availability",fields(pf("Status","presence","select",[["portfolio","Sync with portfolio"],["online","Online"],["offline","Offline"],["custom","Custom"]]),pf("Custom status","customStatus"),pf("Show presence","showPresence","check"))));
 const box=card("Portfolio activity & availability");
 profile.activity.forEach((a,i)=>{
  const f=fields(field("Label",a.label,v=>a.label=v),field("Title",a.title,v=>a.title=v),field("Subtitle",a.detail,v=>a.detail=v),field("Link",a.url,v=>a.url=v),field("Artwork",a.image,v=>a.image=v,"image"));
  f.append(field("Sync portfolio activity",a.live,v=>a.live=v,"check"));
  box.append(el("div",{className:"item-row"},para("Card "+(i+1)),f));
 });
 panel.append(box);
}
function parsePost(s){
 const m=s.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);if(!m)throw Error("Invalid post");const p={};
 for(const line of m[1].split(/\r?\n/)){const i=line.indexOf(":");if(i>0)p[line.slice(0,i)]=JSON.parse(line.slice(i+1));}
 return {p,body:m[2].trim()};
}
async function openPost(path){
 if(dirty&&!confirm("Discard unpublished changes?"))return;
 if(dirty&&!post)await loadProfile();const f=await api("file",path),x=parsePost(f.text);
 post=x.p;const defaults=extras[path.slice(7,17)]||{};post.quote??=defaults.quote||post.description;post.videos??=defaults.videos||[];body=x.body;postPath=path;postSha=f.sha;dirty=false;render();note("Loaded entry from main.");
}
async function newPost(){
 if(dirty&&!confirm("Discard unpublished changes?"))return;if(dirty&&!post)await loadProfile();
 const date=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 post={layout:"post",title:"",description:"",date:date+" 12:00:00 +0530",author:"prakash",image:"",tags:["reflection"],quote:"",videos:[],published:false,featured:false,status:"draft",image_credit:"",image_source:"",image_license:""};
 postPath="";postSha=null;body="";mark();render();
}
function markdownInto(node,source){
 node.replaceChildren();
 if(!window.marked){node.append(para(source));return;}
 const doc=new DOMParser().parseFromString(marked.parse(source||"",{gfm:true,breaks:false}),"text/html");
 const allowed=new Set(["P","H1","H2","H3","H4","H5","H6","BLOCKQUOTE","UL","OL","LI","STRONG","B","EM","I","DEL","CODE","PRE","HR","BR","A","IMG","TABLE","THEAD","TBODY","TR","TH","TD"]);
 function walk(parent,child){if(child.nodeType===Node.TEXT_NODE){parent.append(document.createTextNode(child.textContent));return;}if(child.nodeType!==Node.ELEMENT_NODE)return;
  if(!allowed.has(child.tagName)){if(!["SCRIPT","STYLE","IFRAME","OBJECT","EMBED","SVG","FORM"].includes(child.tagName))for(const c of child.childNodes)walk(parent,c);return;}
  const n=document.createElement(child.tagName.toLowerCase());if(child.tagName==="IMG"){const src=child.getAttribute("src")||"";if(!safeImage(src))return;n.src=previewUrl(src);n.alt=child.getAttribute("alt")||"";n.loading="lazy";}
  if(child.tagName==="A"){const href=child.getAttribute("href")||"";if(/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href)){n.href=href;n.target="_blank";n.rel="noopener noreferrer";}}
  for(const c of child.childNodes)walk(n,c);parent.append(n);
 }for(const child of doc.body.childNodes)walk(node,child);
}
function pagePreview(area){
 const box=el("div",{className:"preview page-preview"});panel.append(card("Live preview",para("Review your changes here before saving."),box));
 liveUpdate=()=>{box.replaceChildren();const title=area==="about"?"About":area==="contact"?"Footer contact":area==="moments"?profile.lifeTitle:area==="posts"?profile.journalTitle:profile.title;box.append(el("h2",{text:title}));const img=({about:profile.aboutPageImage,contact:profile.contactImage,moments:profile.momentsImage,posts:profile.journalImage,layout:profile.heroPortrait,identity:profile.heroPortrait})[area];if(img)box.append(el("img",{src:previewUrl(img),alt:"Section thumbnail preview"}));
 if(area==="about"){const prose=el("div",{className:"preview-prose"});markdownInto(prose,profile.aboutBody||profile.authorText);box.append(prose);}
 else if(area==="contact"){box.append(para(profile.footer));for(const a of profile.socials)box.append(el("span",{className:"preview-tag",text:a.label}));}
 else if(area==="moments"){box.append(para(profile.momentsIntro));for(const m of profile.moments.filter(m=>m.visible)){const row=el("div",{className:"preview-moment"},el("small",{text:m.date+" · "+(m.tag||"Memory")}),el("h3",{text:m.emoji+" "+m.title}),para(m.note));if(m.image)row.prepend(el("img",{src:previewUrl(m.image),alt:"Moment thumbnail"}));box.append(row);}}
 else if(area==="posts")box.append(para(profile.journalIntro));
 else{box.append(para(profile.tagline),para(profile.intro));for(const item of profile.nav)box.append(el("span",{className:"preview-tag",text:item.label}));}
 framePreviewPhotos(box);};liveUpdate();
}
function aboutPage(){panel.append(card("About page",fields(pf("Page thumbnail","aboutPageImage","image"),pf("About page content (Markdown)","aboutBody","long"))));pagePreview("about");}
function contactPage(){panel.append(card("Footer contact links",fields(pf("Footer text","footer","long"),pf("Show floating WhatsApp","showWhatsApp","check"))),links("socials","Social & contact links"));pagePreview("contact");}
function posts(){
 panel.append(card("Blog page settings",fields(pf("Page title","journalTitle"),pf("Description","journalIntro","long"),pf("Section thumbnail","journalImage","image"))));
 const select=el("select",{},el("option",{value:"",text:"Select a diary entry…"}),files.filter(x=>x.startsWith("_posts/")).sort().reverse().map(x=>el("option",{value:x,text:x.slice(7).replace(/\.(md|markdown)$/,"")})));
 select.value=postPath;select.onchange=()=>{if(select.value)openPost(select.value).catch(e=>note(e.message));};
 panel.append(card("Entries",el("div",{className:"toolbar"},select,button("＋ New entry",newPost),button("Blog page settings",()=>{if(dirty&&!confirm("Discard unpublished changes?"))return;post=null;postPath="";postSha=null;dirty=false;render();})),para("Hidden, archived and draft entries are unpublished on the site after deployment. Git history is retained.")));
 if(!post){pagePreview("posts");return;}
 panel.firstElementChild.hidden=true;
 const preview=el("div",{className:"preview post-preview"});
 function draw(){preview.replaceChildren(el("h2",{text:post.title||"Untitled"}),para(post.description||""),el("div",{className:"preview-tags"},...(post.tags||[]).map(tag=>el("span",{className:"preview-tag",text:tag}))));if(post.image)preview.append(el("img",{src:previewUrl(post.image),alt:"Cover preview"}));if(post.quote)preview.append(el("blockquote",{text:"“"+post.quote+"”"}));const prose=el("div",{className:"preview-prose"});markdownInto(prose,body);preview.append(prose);if(post.videos?.length)preview.append(para(post.videos.length+" embedded video(s)"));framePreviewPhotos(preview);}
 draw();
 const textArea=el("textarea",{value:body,rows:18,placeholder:"Write your own memory. Markdown supports headings, links and images."});
 textArea.oninput=()=>{body=textArea.value;mark();draw();};
 const change=(k,v)=>{post[k]=v;draw();};
 const dateField=field("Publication date",post.date.slice(0,10),v=>{post.date=v+" 12:00:00 +0530";},"date");
 const f=fields(field("Title",post.title,v=>change("title",v)),dateField,field("Short description",post.description,v=>change("description",v),"long"),field("Tags (comma-separated)",post.tags.join(", "),v=>{post.tags=v.split(",").map(s=>s.trim()).filter(Boolean);draw();}),field("Status",post.status||(post.published?"published":"hidden"),v=>{post.status=v;post.published=v==="published";},"select",[["published","Published"],["hidden","Hidden"],["archived","Archived"],["draft","Draft"]]),field("Feature on home",post.featured,v=>post.featured=v,"check"),field("Cover image",post.image,v=>change("image",v),"image"),field("Photo credit",post.image_credit||"",v=>post.image_credit=v),field("Photo source",post.image_source||"",v=>post.image_source=v),field("Photo license",post.image_license||"",v=>post.image_license=v),field("Memory quote",post.quote||"",v=>change("quote",v),"long"),field("YouTube links or IDs (one per line)",(post.videos||[]).map(x=>"https://youtu.be/"+x).join("\n"),v=>{post.videos=v.split(/[\n,]+/).map(s=>s.trim()).filter(Boolean).map(s=>{if(/^[-_a-zA-Z0-9]{11}$/.test(s))return s;try{const u=new URL(s);if(u.hostname==="youtu.be")return u.pathname.slice(1);if(["youtube.com","www.youtube.com","www.youtube-nocookie.com","m.youtube.com"].includes(u.hostname))return u.searchParams.get("v")||u.pathname.split("/").pop();}catch{}return s;});},"long"));
 const insert=button("＋ Add image from library / portfolio",()=>pick("",name=>{
  textArea.setRangeText("\n\n![Photo]("+name+")\n\n",textArea.selectionStart,textArea.selectionEnd,"end");
  textArea.oninput();
 }));
 const inline=el("div",{className:"fields"});
 function photos(){
  inline.replaceChildren();
  for(const m of body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)){
   const i=m.index+m[0].indexOf("](")+2;
   inline.append(field("Inline photo",m[1],v=>{
    if(v)textArea.setRangeText(v,i,i+m[1].length);
    else textArea.setRangeText("",m.index,m.index+m[0].length);
    textArea.oninput();
   },"image"));
  }
 }
 textArea.oninput=()=>{body=textArea.value;mark();draw();photos();};photos();
 const actions=el("div",{className:"toolbar"},...["published","hidden","archived","draft"].map((x,i)=>button(["Restore to public","Hide","Archive","Move to drafts"][i],()=>{
   post.status=x;post.published=x==="published";render();mark();note("Selected "+x+". Click Publish to save.");
 })));
 const editor=el("div",{className:"editor-grid"},el("div",{},el("h3",{text:"Write / edit Markdown"}),textArea,el("div",{className:"toolbar"},insert),inline),el("div",{className:"preview-column"},el("h3",{text:"Live post preview"}),preview));
 panel.append(card("Edit blog post · preview before saving",actions,f,para(postPath?"Existing entry URLs remain unchanged when you edit the publication date.":"Choose a date before creating a new entry."),editor));
}
const previews=new Map(), staged=new Map();
const safeImage=path=>typeof path==="string"&&(/^(https:\/\/[^\s"'<>]+|\/(?!\/)[a-zA-Z0-9_./%?&=+#~-]+)$/i.test(path));
const previewUrl=path=>previews.get(path)||(safeImage(path)?path:"/images/diary-doodles.svg");
async function flushStaged(text){for(const [path,data] of staged){if(!text.includes("/"+path))continue;await api("file","","POST",{path,base64:data,sha:null});staged.delete(path);if(!files.includes(path))files.unshift(path);}}

function uploader(done,report,immediate=false){
 const upload=el("input",{type:"file",accept:"image/png,image/jpeg,image/webp,image/gif"});
 upload.onchange=async()=>{
  const f=upload.files[0];if(!f)return;
  upload.disabled=true;try{
   report("Preparing image…");let image=f;
   if(f.type!=="image/gif"&&f.size>1400000&&window.createImageBitmap){
    const bitmap=await createImageBitmap(f);const scale=Math.min(1,1800/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
    const compressed=await new Promise(resolve=>canvas.toBlob(resolve,"image/webp",.82));
    if(compressed&&compressed.size<f.size)image=new File([compressed],f.name.replace(/\.[^.]+$/,"")+".webp",{type:"image/webp"});
   }
   if(image.size>2000000){report("Image exceeds 2 MB. Please resize it or use a smaller GIF.");return;}
   report("Uploading image…");const raw=new Uint8Array(await image.arrayBuffer());let s="";
   for(let i=0;i<raw.length;i+=8192)s+=String.fromCharCode(...raw.slice(i,i+8192));
   const name=image.name.toLowerCase().replace(/[^a-z0-9_.-]/g,"-"),path="images/uploads/"+Date.now()+"-"+name;
   const data=btoa(s);if(immediate)await api("file","","POST",{path,base64:data,sha:null});else staged.set(path,data);previews.set("/"+path,URL.createObjectURL(image));
   if(!files.includes(path))files.unshift(path);done("/"+path);
  }catch(e){report(e.message);}finally{upload.disabled=false;upload.value="";}
 };
 return upload;
}
function gallery(current,select,query="",source="all"){
 const grid=el("div",{className:"media-grid"}),local=files.filter(x=>x.startsWith("images/")).map(x=>({path:"/"+x,label:x.split("/").pop(),source:"Diary"})),portfolio=portfolioImages.map(x=>({...x,source:"Portfolio"}));
 const entries=(source==="diary"?local:source==="portfolio"?portfolio:[...local,...portfolio]).filter(x=>(x.label+" "+x.path+" "+x.source).toLowerCase().includes(query.toLowerCase()));
 for(const x of [...new Map(entries.map(x=>[x.path,x])).values()]){const b=button(x.label,()=>select(x.path),x.path===current?"selected":"");b.setAttribute("aria-pressed",String(x.path===current));const img=el("img",{src:previewUrl(x.path),loading:"lazy",alt:""});img.onerror=()=>{img.onerror=null;img.src="/images/diary-doodles.svg";};b.prepend(img);b.append(el("small",{text:x.source}));grid.append(b);}
 if(!grid.children.length)grid.append(para("No matching images."));return grid;
}
function pick(current,select){
 const dialog=el("dialog",{className:"media-picker"}),msg=para("Select your image, inspect the preview, then use it in the editor. New uploads are staged until Save Changes.");
 let chosen=current||"",source="all";
 const search=el("input",{type:"search",placeholder:"Search image names, diary or portfolio…",className:"media-search"}),results=el("div",{}),preview=el("div",{className:"picker-preview"}),use=button("Use selected image",()=>{if(chosen){dialog.close();select(chosen);}},"publish");
 const choose=path=>{chosen=path;draw();};
 function draw(){results.replaceChildren(gallery(chosen,choose,search.value,source));preview.replaceChildren();use.disabled=!chosen;if(chosen){const im=el("img",{src:previewUrl(chosen),alt:"Selected image preview"});im.onerror=()=>{msg.textContent="This image could not be loaded. Choose a different file or URL.";use.disabled=true;};im.onload=()=>{use.disabled=false;};preview.append(im,el("small",{text:chosen}));}else preview.append(para("Choose a thumbnail to preview it."));}
 const sourceSelect=el("select",{},el("option",{value:"all",text:"All images"}),el("option",{value:"diary",text:"Diary media library"}),el("option",{value:"portfolio",text:"Portfolio gallery"}));sourceSelect.onchange=()=>{source=sourceSelect.value;draw();};search.oninput=draw;
 const portfolioInput=el("input",{type:"url",placeholder:"https://prakashr.vercel.app/media/your-photo.jpg",className:"portfolio-image-url"});const add=button("Preview image URL",()=>{const url=portfolioInput.value.trim();if(!/^https:\/\/[^\s"'<>]+$/i.test(url)){msg.textContent="Enter a valid HTTPS image URL.";return;}choose(url);});
 dialog.append(el("div",{className:"picker-header"},el("h2",{text:"Search & choose an image"}),button("Cancel",()=>dialog.close())),msg,el("div",{className:"toolbar"},search,sourceSelect),results,preview,el("div",{className:"toolbar"},use),
 el("div",{className:"picker-upload"},el("strong",{text:"Upload a new image"}),uploader(choose,t=>msg.textContent=t)),el("div",{className:"portfolio-image-picker"},el("strong",{text:"Add an external image URL"}),portfolioInput,add));
 dialog.onclose=()=>dialog.remove();document.querySelector(".studio").append(dialog);dialog.showModal();draw();search.focus();
 loadPortfolio().then(()=>{if(dialog.open){draw();if(!portfolioAvailable)msg.textContent="Portfolio's public image selections are available. Full gallery listing requires read access to the portfolio repository; you can also preview any HTTPS image URL.";}}); 
}
function media(){
 const search=el("input",{type:"search",placeholder:"Search your image library…"}),source=el("select",{},...([["all","All images"],["diary","Diary library"],["portfolio","Portfolio gallery"]].map(([v,t])=>el("option",{value:v,text:t})))),results=el("div",{}),selected=el("div",{className:"picker-preview"});let current="";
 const show=path=>{current=path;selected.replaceChildren(el("img",{src:previewUrl(path),alt:"Selected media"}),el("small",{text:path}),el("div",{className:"toolbar"},button("Copy image path",async()=>{try{await navigator.clipboard.writeText(path);note("Image path copied.");}catch{note("Copy this path: "+path);}}),button("Open full image",()=>window.open(previewUrl(path),"_blank","noopener"))));draw();};
 const draw=()=>results.replaceChildren(gallery(current,show,search.value,source.value));search.oninput=draw;source.onchange=draw;
 panel.append(card("Upload photographs",para("JPEG, PNG, WebP or GIF · 2 MB after compression. Uploading here saves directly to the media library."),uploader(path=>{show(path);note("Uploaded. Choose this image in any editor.");},note,true)),card("Media library",el("div",{className:"toolbar"},search,source),results,selected));draw();loadPortfolio().then(()=>{if(tab==="media")draw();});
}
function render(){
 panel.replaceChildren();liveUpdate=()=>{};$("heading").textContent=titles[tab];$("studio-name").textContent=profile.name;$("studio-logo").src=window.DiaryMotion.brand(profile.footerArt).logo;
 document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
 save.hidden=["overview","media"].includes(tab);save.disabled=!dirty;
 if(tab==="overview"){
  const shortcuts=el("div",{className:"toolbar"},button("Edit a blog post",()=>navigate("posts")),button("Manage life dates",()=>navigate("moments")),button("Appearance & fonts",()=>navigate("appearance")),button("Profile & branding",()=>navigate("identity")));
  const hero=el("section",{className:"studio-hero"},el("h2",{text:"Welcome back, "+profile.name.split(" ")[0]}),para("Your journal, ready to write and publish."),button("Edit a blog post",()=>navigate("posts"),"publish"));const stats=el("div",{className:"studio-metrics"},...[[files.filter(x=>x.startsWith("_posts/")).length,"Blog entries"],[profile.moments.length,"Life dates"],[files.filter(x=>x.startsWith("images/")).length,"Library images"]].map(([n,label])=>el("div",{},el("strong",{text:n}),para(label))));const shortcutsGrid=el("div",{className:"studio-shortcuts"},...Object.entries(titles).filter(([k])=>k!=="overview").map(([k,label])=>button(label+"",()=>navigate(k))));panel.append(hero,stats,card("Manage your journal",shortcutsGrid));return;
 }
 ({posts,identity,appearance,layout,activity,media,moments,about:aboutPage,contact:contactPage}[tab])();if(tab==="identity")pagePreview("identity");
}
async function navigate(next){
 if(busy)return;
 if(dirty&&!confirm("Discard unpublished changes?"))return;
 if(dirty){if(tab==="posts"&&post){post=null;postPath="";postSha=null;body="";}else await loadProfile();}if(next!=="posts"){post=null;postPath="";postSha=null;body="";}
 dirty=false;tab=next;
 
 render();note("");
}
async function publish(){
 if(busy||!dirty)return;busy=true;save.disabled=true;
 try{
  let path,text,sha;
  if(tab==="posts"&&post){
   if(!post.title.trim())throw Error("Enter a title.");
   path=postPath;
   if(!path){const slug=post.title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,90)||"entry-"+Date.now();path="_posts/"+post.date.slice(0,10)+"-"+slug+".md";}
   sha=postSha;post.status ||=post.published?"published":"hidden";post.published=post.status==="published";
   text="---\n"+Object.entries(post).map(([k,v])=>k+": "+JSON.stringify(v)).join("\n")+"\n---\n\n"+body.trim()+"\n";
  }
  else{path="_data/diary.json";sha=profileSha;text=JSON.stringify(profile,null,2)+"\n";}
  note("Saving selected images and changes to GitHub…");await flushStaged(text);const r=await api("file","","POST",{path,text,sha});
  if(tab==="posts"&&post){postPath=path;postSha=r.sha;}else profileSha=r.sha;
  dirty=false;await loadFiles();render();note("Changes saved · "+(r.commit||"").slice(0,7)+" · Your website updates after deployment.");
 }catch(e){note(e.message);}finally{busy=false;save.disabled=!dirty;}
}
$("nav").onclick=e=>{const b=e.target.closest("[data-tab]");if(b)navigate(b.dataset.tab).catch(e=>note(e.message));};
$("reload").onclick=()=>{if(dirty&&!confirm("Discard unpublished changes?"))return;dirty=false;location.reload();};
save.onclick=publish;
const studioTheme=$("studio-theme");function paintTheme(){const dark=document.documentElement.dataset.theme==="dark";studioTheme.textContent=dark?"☾":"☀";studioTheme.setAttribute("aria-label",dark?"Switch to light mode":"Switch to dark mode");}
studioTheme.onclick=()=>{const mode=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=mode;try{localStorage.setItem("diary-studio-theme",mode);}catch{}paintTheme();liveUpdate();};paintTheme();
$("logout").onclick=async()=>{if(dirty&&!confirm("Discard unpublished changes?"))return;try{await api("logout","","POST");dirty=false;location.assign("/admin/");}catch(e){note(e.message);}};
window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue="";}});
(async()=>{
 try{
  const session=await api("session"),error=new URLSearchParams(location.search).get("error");
  if(!session.authenticated){$("gate-note").textContent=!session.configured?"GitHub sign-in is not configured on this deployment.":error==="denied"?"Only Prakash’s GitHub account may access this workspace.":"Sign in with the owner's GitHub account.";$("login").hidden=!session.configured;if(!session.configured){$("setup-help").hidden=false;$("setup-missing").textContent=(session.missing||[]).join(" · ");$("setup-callback").textContent=session.siteOrigin+"/api/admin?action=callback";}return;}
  await Promise.all([loadProfile(),loadFiles()]);if(!profile.aboutBody){try{const f=await api("file","_pages/about.md");profile.aboutBody=f.text.split("---").slice(2).join("---").trim();}catch{profile.aboutBody=profile.authorText;}}$("gate").hidden=true;$("workspace").hidden=false;render();
 }catch(e){$("gate-note").textContent="Could not reach the owner authentication service. Open the production diary URL and retry.";$("setup-help").hidden=false;}
})();
})();

