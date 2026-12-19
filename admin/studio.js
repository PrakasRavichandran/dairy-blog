(() => {
"use strict";
const $=id=>document.getElementById(id);
const panel=$("panel"),save=$("save");
let tab="overview",profile,profileSha,extras={},files=[],post=null,postPath="",postSha=null,body="",about="",aboutSha=null,dirty=false,busy=false;
const titles={overview:"Overview",posts:"Blog Post",identity:"Profile & branding",appearance:"Appearance & fonts",layout:"Header, footer & layout",activity:"Availability",media:"Media library"};
function el(tag,props={},...children){
 const n=document.createElement(tag);
 for(const [k,v] of Object.entries(props)){if(k==="className")n.className=v;else if(k==="text")n.textContent=v;else if(k.startsWith("on"))n.addEventListener(k.slice(2).toLowerCase(),v);else n[k]=v;}
 for(const c of children.flat()){if(c!=null)n.append(c instanceof Node?c:document.createTextNode(String(c)));}
 return n;
}
const note=t=>$("status").textContent=t;
const mark=()=>{dirty=true;note("Unsaved changes · Review your preview, then select Save Changes.");};
const card=(title,...children)=>el("section",{className:"card"},el("h2",{text:title}),...children);
const fields=(...children)=>el("div",{className:"fields"},...children);
const button=(text,fn,cls="")=>el("button",{type:"button",text,className:cls,onclick:fn});
const para=text=>el("p",{text});
async function api(action,path,method="GET",data){
 const r=await fetch("/api/admin?action="+action+(path?"&path="+encodeURIComponent(path):""),{method,cache:"no-store",...(data?{headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}:{})});
 const x=await r.json();if(!r.ok)throw Error(x.error||"Request failed");return x;
}
async function loadProfile(){const [f,x]=await Promise.all([api("file","_data/diary.json"),api("file","_data/entry-extras.json")]);profile=JSON.parse(f.text);profileSha=f.sha;extras=JSON.parse(x.text);}
async function loadFiles(){const x=await api("files");files=x.files;if(x.truncated)note("Repository listing is incomplete.");}
function field(label,value,change,kind="text",options=[]){
 if(kind==="image"){
  const thumb=el("img",{className:"thumb",alt:label}),row=el("div",{className:"toolbar"});
  const set=v=>{value=v;change(v);mark();paint();};
  function paint(){
   row.replaceChildren();
   if(value){thumb.src=previewUrl(value);row.append(thumb);}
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
function identity(){
 panel.append(card("Brand & introduction",fields(
 pf("Journal name","title"),pf("Author name","name"),pf("Tagline","tagline","long"),pf("Introduction","intro","long"),pf("Site logo","logo","image"),pf("Hero photograph","heroImage","image"),pf("Image credit","heroCredit"),pf("Image source","heroSource"),pf("Image license","heroLicense"),pf("Footer text","footer","long"),pf("Timeline link label","timelineLabel"),pf("Floating WhatsApp","showWhatsApp","check"),pf("About section title","authorTitle"),pf("About section text","authorText","long"),pf("About section photograph","authorImage","image"))));
}
function appearance(){
 const sample=el("div",{className:"sample"},el("p",{className:"eyebrow",text:"PREVIEW"}),el("h2",{text:profile.title}),para(profile.tagline));
 function redraw(){sample.style.borderColor=profile.accent;sample.querySelector("h2").style.fontFamily=profile.font==="serif"||profile.font==="original"?"Georgia":profile.font==="mono"?"monospace":"system-ui";sample.style.background=profile.theme==="dark"?"#141d29":profile.theme==="light"?"#fff":"var(--paper)";sample.style.color=profile.theme==="dark"?"#e8edf4":profile.theme==="light"?"#252c32":"var(--ink)";sample.style.boxShadow=profile.surface==="flat"?"none":"0 8px 24px #0002";}
 redraw();
 const choices=fields(field("Theme",profile.theme,v=>{profile.theme=v;redraw();},"select",[["auto","Follow device (system)"],["light","Light"],["dark","Dark"]]),field("Surface",profile.surface,v=>{profile.surface=v;redraw();},"select",[["paper","Editorial paper"],["glass","Frosted glass"],["flat","Minimal"]]),field("Typography",profile.font,v=>{profile.font=v;redraw();},"select",[["original","Portfolio · Manrope / Inter"],["serif","Georgia serif"],["sans","Modern sans"],["mono","Monospace"]]),field("Accent colour",profile.accent,v=>{profile.accent=v;redraw();},"color"),pf("Optional background image","background","image"),pf("Background design","backgroundStyle","select",[["nautical","Circuit traces"],["doodle","Memory doodles"],["paper","Notebook lines"],["none","None"]]),pf("Pattern opacity (0–35%)","backgroundOpacity","number"),pf("Photo framing","cardFit","select",[["contain","Fit entire photograph (no crop)"],["cover","Fill the frame (crop)"]]));
 panel.append(card("Appearance",choices,sample));
 const art=el("img",{src:previewUrl(profile.footerArt),alt:"Footer artwork preview"});art.style.width="min(100%,245px)";art.style.margin="14px auto";
 panel.append(card("Footer memory animation",fields(field("Footer SVG or image",profile.footerArt,v=>{profile.footerArt=v;art.src=previewUrl(v);},"image"),pf("Size (100–340 px)","footerArtSize","number"),pf("Show footer artwork","showFooterArt","check"),pf("Animate heart and rings","footerAnimation","check")),art,para("The neon floral wreath responds to hover, click and keyboard focus. Motion is reduced automatically for readers who prefer reduced animation.")));
}
function layout(){
 panel.append(links("nav","Header navigation"),links("footerLinks","Footer navigation"),links("socials","Social & contact links"));
 const order=card("Homepage section order");
 profile.homeOrder.forEach((x,i)=>order.append(el("div",{className:"order-row"},el("span",{text:x}),button("↑",()=>move(profile.homeOrder,i,-1)),button("↓",()=>move(profile.homeOrder,i,1)))));
 panel.append(order);
 const list=[["Hero label","heroKicker"],["Hero button","heroButton"],["Featured label","featuredKicker"],["Featured title","featuredTitle"],["Life dates label","lifeKicker"],["Life dates title","lifeTitle"],["Activity label","activityKicker"],["Activity title","activityTitle"],["Recent label","recentKicker"],["Recent title","recentTitle"],["Journal title","journalTitle"],["Journal description","journalIntro"],["Life dates description","momentsIntro"]].map(([l,k])=>pf(l,k));
 for(const k of ["showHero","showFeatured","showMilestones","showActivity","showRecent","showMemories","showPresence","showAuthor"])list.push(pf(k.replace(/([A-Z])/g," $1"),k,"check"));
 panel.append(card("Section titles & visibility",fields(...list)));moments();
}
function moments(){
 const box=card("Important life dates",para("Choose an emoji and a date. A hidden moment is excluded from the visible timeline, but do not use this public repository for confidential information."));
 profile.moments.forEach((m,i)=>{
  const f=fields(field("Date",m.date,v=>m.date=v,"date"),field("Emoji / symbol",m.emoji,v=>m.emoji=v),field("Moment title",m.title,v=>m.title=v),field("Visible",m.visible,v=>m.visible=v,"check"),field("Memory / note",m.note,v=>m.note=v,"long"));
  box.append(el("div",{className:"item-row"},rowControls(profile.moments,i),f));
 });
 box.append(button("＋ Add a moment",()=>{profile.moments.unshift({date:new Date().toISOString().slice(0,10),emoji:"♡",title:"",note:"",visible:true});mark();render();}));
 panel.append(box);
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
 const f=await api("file",path),x=parsePost(f.text);
 post=x.p;const defaults=extras[path.slice(7,17)]||{};post.quote??=defaults.quote||post.description;post.videos??=defaults.videos||[];body=x.body;postPath=path;postSha=f.sha;dirty=false;render();note("Loaded entry from main.");
}
function newPost(){
 if(dirty&&!confirm("Discard unpublished changes?"))return;
 const date=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 post={layout:"post",title:"",description:"",date:date+" 12:00:00 +0530",author:"prakash",image:"",tags:["reflection"],quote:"",videos:[],published:false,featured:false,status:"draft",image_credit:"",image_source:"",image_license:""};
 postPath="";postSha=null;body="";mark();render();
}
function posts(){
 const select=el("select",{},el("option",{value:"",text:"Select a diary entry…"}),files.filter(x=>x.startsWith("_posts/")).sort().reverse().map(x=>el("option",{value:x,text:x.slice(7).replace(/\.(md|markdown)$/,"")})));
 select.value=postPath;select.onchange=()=>{if(select.value)openPost(select.value).catch(e=>note(e.message));};
 panel.append(card("Entries",el("div",{className:"toolbar"},select,button("＋ New entry",newPost)),para("Hidden, archived and draft entries are unpublished on the site after deployment. Git history is retained.")));
 if(!post)return;
 const preview=el("div",{className:"preview"});
 function draw(){preview.replaceChildren(el("h2",{text:post.title||"Untitled"}),para(post.description||""));if(post.image)preview.append(el("img",{src:previewUrl(post.image),alt:"Cover preview"}));if(post.quote)preview.append(el("blockquote",{text:"“"+post.quote+"”"}));preview.append(el("div",{text:body}));if(post.videos?.length)preview.append(para(post.videos.length+" embedded video(s)"));}
 draw();
 const textArea=el("textarea",{value:body,rows:18,placeholder:"Write your own memory. Markdown supports headings, links and images."});
 textArea.oninput=()=>{body=textArea.value;mark();draw();};
 const change=(k,v)=>{post[k]=v;draw();};
 const dateField=field("Publication date",post.date.slice(0,10),v=>{post.date=v+" 12:00:00 +0530";},"date");
 const f=fields(field("Title",post.title,v=>change("title",v)),dateField,field("Short description",post.description,v=>change("description",v),"long"),field("Tags (comma-separated)",post.tags.join(", "),v=>post.tags=v.split(",").map(s=>s.trim()).filter(Boolean)),field("Status",post.status||(post.published?"published":"hidden"),v=>{post.status=v;post.published=v==="published";},"select",[["published","Published"],["hidden","Hidden"],["archived","Archived"],["draft","Draft"]]),field("Feature on home",post.featured,v=>post.featured=v,"check"),field("Cover image",post.image,v=>change("image",v),"image"),field("Photo credit",post.image_credit||"",v=>post.image_credit=v),field("Photo source",post.image_source||"",v=>post.image_source=v),field("Photo license",post.image_license||"",v=>post.image_license=v),field("Memory quote",post.quote||"",v=>change("quote",v),"long"),field("YouTube links or IDs (one per line)",(post.videos||[]).map(x=>"https://youtu.be/"+x).join("\n"),v=>{post.videos=v.split(/[\n,]+/).map(s=>s.trim()).filter(Boolean).map(s=>{if(/^[-_a-zA-Z0-9]{11}$/.test(s))return s;try{const u=new URL(s);if(u.hostname==="youtu.be")return u.pathname.slice(1);if(["youtube.com","www.youtube.com","www.youtube-nocookie.com","m.youtube.com"].includes(u.hostname))return u.searchParams.get("v")||u.pathname.split("/").pop();}catch{}return s;});},"long"));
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
 const editor=el("div",{className:"editor-grid"},el("div",{},textArea,el("div",{className:"toolbar"},insert),inline),preview);
 panel.append(card("Edit blog post · preview before saving",actions,f,para(postPath?"Existing entry URLs remain unchanged when you edit the publication date.":"Choose a date before creating a new entry."),editor));
}
const previews=new Map();
const previewUrl=path=>previews.get(path)||path;
function uploader(done,report){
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
   await api("file","","POST",{path,base64:btoa(s),sha:null});previews.set("/"+path,URL.createObjectURL(image));
   files.unshift(path);done("/"+path);
  }catch(e){report(e.message);}finally{upload.disabled=false;upload.value="";}
 };
 return upload;
}
function gallery(current,select,query=""){
 const grid=el("div",{className:"media-grid"});
 for(const x of files.filter(x=>x.startsWith("images/")&&x.toLowerCase().includes(query.toLowerCase()))){
  const path="/"+x,b=button(x.split("/").pop(),()=>select(path),path===current?"selected":"");
  b.prepend(el("img",{src:previewUrl(path),loading:"lazy",alt:""}));grid.append(b);
 }
 if(!grid.children.length)grid.append(para("No matching images."));
 return grid;
}
function pick(current,select){
 const dialog=el("dialog",{className:"media-picker"}),msg=para("Choose a library image or upload a new one. Uploads save immediately to GitHub.");
 const choose=path=>{if(dialog.open){dialog.close();select(path);}};
 const search=el("input",{type:"search",placeholder:"Search thumbnails by image name…",className:"media-search"});
 const results=el("div",{},gallery(current,choose));
 search.oninput=()=>results.replaceChildren(gallery(current,choose,search.value));
 const portfolioInput=el("input",{type:"url",placeholder:"https://prakashr.vercel.app/media/your-photo.jpg",className:"portfolio-image-url"});const externalPreview=el("img",{alt:"External image preview",className:"external-image-preview"});externalPreview.hidden=true;portfolioInput.oninput=()=>{const valid=/^https:\/\/[^\s"'<>]+$/i.test(portfolioInput.value);externalPreview.hidden=!valid;if(valid)externalPreview.src=portfolioInput.value;};const importUrl=button("Use image URL",()=>{const url=portfolioInput.value.trim();if(!/^https:\/\/[^\s"'<>]+$/i.test(url)){msg.textContent="Enter a valid HTTPS image URL.";return;}choose(url);});dialog.append(el("div",{className:"toolbar"},el("h2",{text:"Search & choose image"}),button("Cancel",()=>dialog.close())),msg,el("div",{className:"picker-upload"},el("strong",{text:"Upload a new image"}),uploader(choose,t=>msg.textContent=t)),el("label",{className:"field wide"},el("span",{text:"Search existing image thumbnails"}),search),results,el("div",{className:"portfolio-image-picker"},el("strong",{text:"Portfolio gallery or external image"}),para("Paste an HTTPS image URL from your portfolio gallery. Preview before adding it to your post."),portfolioInput,externalPreview,importUrl));
 dialog.onclose=()=>dialog.remove();document.querySelector(".studio").append(dialog);dialog.showModal();
}
function media(){
 panel.append(card("Upload photographs",para("JPEG, PNG, WebP or GIF · 2 MB after compression. Select a thumbnail to preview it."),uploader(()=>{render();note("Uploaded. Choose this image in any editor.");},note)));
 panel.append(card("Media library",gallery("",path=>window.open(previewUrl(path),"_blank","noopener"))));
}
function render(){
 panel.replaceChildren();$("heading").textContent=titles[tab];$("studio-name").textContent=profile.name;$("studio-logo").src=profile.logo;
 document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
 save.hidden=["overview","media"].includes(tab)||tab==="posts"&&!post;
 if(tab==="overview"){
  const shortcuts=el("div",{className:"toolbar"},button("Edit a blog post",()=>navigate("posts")),button("Manage life dates",()=>navigate("layout")),button("Appearance & fonts",()=>navigate("appearance")),button("Profile & branding",()=>navigate("identity")));
  panel.append(card("Your journal",para(profile.title+" · "+files.filter(x=>x.startsWith("_posts/")).length+" entries · "+profile.moments.length+" life dates"),para("Publish saves to main and triggers a deployment. The public site uses the latest successful build."),shortcuts));return;
 }
 ({posts,identity,appearance,layout,activity,media}[tab])();
}
async function navigate(next){
 if(busy)return;
 if(dirty&&!confirm("Discard unpublished changes?"))return;
 if(dirty){if(tab==="posts"){post=null;postPath="";postSha=null;body="";}else await loadProfile();}
 dirty=false;tab=next;
 
 render();note("");
}
async function publish(){
 if(busy)return;busy=true;save.disabled=true;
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
  note("Saving changes to GitHub…");const r=await api("file","","POST",{path,text,sha});
  if(tab==="posts"){postPath=path;postSha=r.sha;}else profileSha=r.sha;
  dirty=false;await loadFiles();render();note("Changes saved · "+(r.commit||"").slice(0,7)+" · Your website updates after deployment.");
 }catch(e){note(e.message);}finally{busy=false;save.disabled=false;}
}
$("nav").onclick=e=>{const b=e.target.closest("[data-tab]");if(b)navigate(b.dataset.tab).catch(e=>note(e.message));};
$("reload").onclick=()=>{if(dirty&&!confirm("Discard unpublished changes?"))return;dirty=false;location.reload();};
save.onclick=publish;
$("logout").onclick=async()=>{if(dirty&&!confirm("Discard unpublished changes?"))return;try{await api("logout","","POST");dirty=false;location.assign("/admin/");}catch(e){note(e.message);}};
window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue="";}});
(async()=>{
 try{
  const session=await api("session"),error=new URLSearchParams(location.search).get("error");
  if(!session.authenticated){$("gate-note").textContent=!session.configured?"GitHub sign-in is not configured on this deployment.":error==="denied"?"Only Prakash’s GitHub account may access this workspace.":"Sign in with the owner's GitHub account.";$("login").hidden=!session.configured;if(!session.configured){$("setup-help").hidden=false;$("setup-missing").textContent=(session.missing||[]).join(" · ");$("setup-callback").textContent=session.siteOrigin+"/api/admin?action=callback";}return;}
  await Promise.all([loadProfile(),loadFiles()]);$("gate").hidden=true;$("workspace").hidden=false;render();
 }catch(e){$("gate-note").textContent="Could not reach the owner authentication service. Open the production diary URL and retry.";$("setup-help").hidden=false;}
})();
})();
