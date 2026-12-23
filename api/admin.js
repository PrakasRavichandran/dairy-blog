const crypto=require("node:crypto");
const OWNER="85834102",REPO="PrakasRavichandran/dairy-blog",SESSION="__Host-diary-session",STATE="__Host-diary-state",env=process.env;
function origin(){const v=env.DIARY_SITE_ORIGIN||"https://prakashstories.vercel.app";const u=new URL(v);if(u.protocol!=="https:"||u.origin!==v)throw Error("Invalid origin");return v;}
function missingConfig(){return ["DIARY_GITHUB_CLIENT_ID","DIARY_GITHUB_CLIENT_SECRET","DIARY_SESSION_SECRET","DIARY_GITHUB_TOKEN"].filter(k=>!env[k]||k==="DIARY_SESSION_SECRET"&&env[k].length<32);}
function ready(){return missingConfig().length===0;}
function cookie(req,name){return (req.headers.cookie||"").split(/;\s*/).find(x=>x.startsWith(name+"="))?.slice(name.length+1);}
function setCookie(name,value,age){return name+"="+value+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age="+age;}
function sign(v){return crypto.createHmac("sha256",env.DIARY_SESSION_SECRET).update("diary:"+v).digest("base64url");}
function encode(value,seconds){const s=Buffer.from(JSON.stringify({...value,exp:Date.now()+seconds*1000})).toString("base64url");return s+"."+sign(s);}
function decode(token){if(!ready()||!token)return null;const [s,tag,extra]=token.split(".");if(!s||!tag||extra!==undefined)return null;const a=Buffer.from(tag),b=Buffer.from(sign(s));if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return null;try{const v=JSON.parse(Buffer.from(s,"base64url").toString());return v.exp>Date.now()?v:null;}catch{return null;}}
function owner(req){const s=decode(cookie(req,SESSION));return s?.kind==="session"&&s.id===OWNER?s:null;}
function safePath(path){return path==="_data/diary.json"||path==="_data/entry-extras.json"||path==="_pages/about.md"||/^_posts\/\d{4}-\d{2}-\d{2}-[a-zA-Z0-9_ '’-]+\.(?:md|markdown)$/.test(path);}
function imagePath(path){return /^images\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:png|jpe?g|webp|gif)$/i.test(path);}
function url(v,empty=false){return typeof v==="string"&&v.length<1500&&((empty&&v==="")||/^https:\/\/[^\s"'<>]+$/.test(v)||/^\/(?!\/)[a-zA-Z0-9_./%?&=+#~-]*$/.test(v));}
function date(v){return typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;}
function validateProfile(p){
  for(const k of ["title","name","tagline","intro","footer","customStatus","heroCredit","heroKicker","heroButton","featuredTitle","featuredKicker","lifeTitle","lifeKicker","activityTitle","activityKicker","recentTitle","recentKicker","journalTitle","journalIntro","momentsIntro","authorTitle","authorText","timelineLabel"]){if(typeof p[k]!=="string"||p[k].length>4000)throw Error("Invalid "+k);}
  for(const k of ["aboutBody","contactIntro"])if(p[k]!==undefined&&(typeof p[k]!=="string"||p[k].length>30000))throw Error("Invalid "+k);
  if(p.palette!==undefined&&!["blue","green","red","yellow","pink","grey","custom"].includes(p.palette))throw Error("Invalid palette");
  for(const k of ["bodyFont","headingFont","navFont"])if(p[k]!==undefined&&!["inter","manrope","system","arial","verdana","trebuchet","tahoma","roboto","open-sans","lato","poppins","nunito","serif","times","palatino","source-serif","merriweather","mono"].includes(p[k]))throw Error("Invalid "+k);
  if(p.fontScale!==undefined&&(!Number.isInteger(p.fontScale)||p.fontScale<90||p.fontScale>120))throw Error("Invalid text scale");
  for(const k of ["heroPortrait","journalImage","momentsImage","aboutPageImage","contactImage"])if(p[k]!==undefined&&!url(p[k],true))throw Error("Invalid "+k);
  if(!p.title.trim()||!p.name.trim())throw Error("Site name required");
  if(!["auto","dark","light"].includes(p.theme)||!["paper","glass","flat","neumorphism","frost","aurora","clay","skeuomorphism"].includes(p.surface)||!["original","serif","sans","mono"].includes(p.font)||!["portfolio","online","offline","custom"].includes(p.presence)||!/^#[0-9a-f]{6}$/i.test(p.accent))throw Error("Invalid appearance");
  for(const k of ["showActivity","showMemories","showMilestones","showHero","showFeatured","showRecent","showPresence","showAuthor","showFooterArt","footerAnimation","showWhatsApp"])if(typeof p[k]!=="boolean")throw Error("Invalid visibility");
  for(const k of ["logo","background","heroImage","heroSource","heroLicense","authorImage"])if(!url(p[k],k!=="logo"))throw Error("Invalid image or link");
  for(const k of ["nav","footerLinks","socials"])if(!Array.isArray(p[k])||p[k].length>12||p[k].some(x=>typeof x.label!=="string"||x.label.length>100||!(url(x.url)||(k==="socials"&&/^mailto:[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(?:\?subject=[a-zA-Z0-9%+!._-]+)?$/.test(x.url)))))throw Error("Invalid navigation");
  if(p.footerArt!==undefined&&!["/images/diary-hud-round-core.svg","/images/diary-hud-core.svg","/images/reactor-triangle-shell.svg","/images/reactor-neural-shell.svg"].includes(p.footerArt))throw Error("Choose an animated footer SVG");
  if(p.footerReactorText!==undefined&&(typeof p.footerReactorText!=="string"||p.footerReactorText.length>28))throw Error("Reactor text must be 28 characters or fewer");
  if(p.footerReactorLink!==undefined&&(!url(p.footerReactorLink,true)||p.footerReactorLink.includes("\\")))throw Error("Use an HTTPS or local website link");
  if(p.footerReactorSound!==undefined&&typeof p.footerReactorSound!=="boolean")throw Error("Invalid reactor sound setting");
  if(!Array.isArray(p.homeOrder)||p.homeOrder.length!==6||new Set(p.homeOrder).size!==6||p.homeOrder.some(x=>!["hero","featured","moments","activity","recent","author"].includes(x)))throw Error("Invalid section order");
  if(!["nautical","doodle","paper","none","circuit","reactor","electric","ai","custom","grid","hex","stars","contours","waves","dots"].includes(p.backgroundStyle)||!Number.isInteger(p.backgroundOpacity)||p.backgroundOpacity<0||p.backgroundOpacity>45||!["contain","cover"].includes(p.cardFit)||!Number.isInteger(p.footerArtSize)||p.footerArtSize<100||p.footerArtSize>340||p.showFooterArt&&!["/images/diary-hud-round-core.svg","/images/diary-hud-core.svg","/images/reactor-triangle-shell.svg","/images/reactor-neural-shell.svg"].includes(p.footerArt))throw Error("Invalid artwork or image settings");
  if(!Array.isArray(p.moments)||p.moments.length>250||p.moments.some(x=>!date(x.date)||typeof x.emoji!=="string"||x.emoji.length>40||typeof x.title!=="string"||!x.title.trim()||x.title.length>180||typeof x.note!=="string"||x.note.length>1500||typeof x.visible!=="boolean"||(x.tag!==undefined&&(typeof x.tag!=="string"||x.tag.length>60))||(x.image!==undefined&&!url(x.image,true))))throw Error("Invalid life date");
  if(!Array.isArray(p.activity)||p.activity.length!==4||p.activity.some(x=>typeof x.label!=="string"||x.label.length>100||typeof x.title!=="string"||x.title.length>180||typeof x.detail!=="string"||x.detail.length>500||!url(x.url)||!url(x.image,true)||typeof x.live!=="boolean"))throw Error("Invalid activity");
}
function validatePost(path,body){
 const m=body.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);if(!m)throw Error("Missing post metadata");const p={};
 for(const l of m[1].split(/\r?\n/)){const i=l.indexOf(":");if(i<1)throw Error("Invalid metadata");const k=l.slice(0,i);if(!["layout","title","description","date","author","image","tags","published","featured","status","image_credit","image_source","image_license","quote","videos"].includes(k)||Object.hasOwn(p,k))throw Error("Invalid metadata field");p[k]=JSON.parse(l.slice(i+1));}
 if(p.layout!=="post"||typeof p.title!=="string"||!p.title.trim()||p.title.length>200||typeof p.description!=="string"||p.description.length>1000||typeof p.published!=="boolean"||typeof p.featured!=="boolean"||!url(p.image,true)||!Array.isArray(p.tags)||p.tags.length<1||p.tags.length>10||p.tags.some(x=>typeof x!=="string"||x.length>60)||!date(String(p.date).slice(0,10))||p.author!=="prakash")throw Error("Invalid entry fields");
 if(p.quote!==undefined&&(typeof p.quote!=="string"||p.quote.length>1000))throw Error("Invalid quote");
 if(p.videos!==undefined&&(!Array.isArray(p.videos)||p.videos.length>20||p.videos.some(v=>typeof v!=="string"||!/^[-_a-zA-Z0-9]{11}$/.test(v))))throw Error("Invalid YouTube video IDs");
 if(p.status!==undefined&&(!["published","hidden","archived","draft"].includes(p.status)||p.published!==(p.status==="published")))throw Error("Invalid publication status");
 for(const k of ["image_source","image_license"])if(p[k]!==undefined&&!url(p[k],true))throw Error("Invalid image attribution link");
 if(p.image_credit!==undefined&&(typeof p.image_credit!=="string"||p.image_credit.length>500))throw Error("Invalid image credit");
}
function validImage(path,b){if(b.length>2000000||b.length<12)return false;return /\.png$/i.test(path)&&b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||/\.jpe?g$/i.test(path)&&b[0]===255&&b[1]===216&&b[2]===255||/\.webp$/i.test(path)&&b.toString("ascii",0,4)==="RIFF"&&b.toString("ascii",8,12)==="WEBP"||/\.gif$/i.test(path)&&["GIF87a","GIF89a"].includes(b.toString("ascii",0,6));}
const endpoint=path=>"/contents/"+path.split("/").map(encodeURIComponent).join("/");
async function github(path,init={}){return fetch("https://api.github.com/repos/"+REPO+path,{...init,headers:{Authorization:"Bearer "+env.DIARY_GITHUB_TOKEN,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","Content-Type":"application/json"},signal:AbortSignal.timeout(12000)});}
module.exports=async(req,res)=>{
 res.setHeader("Cache-Control","private, no-store");res.setHeader("X-Content-Type-Options","nosniff");const action=req.query.action||"session",redirect=path=>{res.setHeader("Location",path);return res.status(303).end();};
 if(req.method==="GET"&&action==="session")return res.status(200).json({configured:ready(),authenticated:!!owner(req),missing:missingConfig(),siteOrigin:origin()});
 if(!ready()){if(action==="login"||action==="callback")return redirect("/admin/?error=setup");return res.status(503).json({error:"Owner setup required."});}
 if(req.method==="GET"&&action==="login"){
  if(req.headers.host!==new URL(origin()).host)return redirect(origin()+"/api/admin?action=login");
  const state=crypto.randomBytes(24).toString("base64url"),verifier=crypto.randomBytes(32).toString("base64url"),challenge=crypto.createHash("sha256").update(verifier).digest("base64url");
  res.setHeader("Set-Cookie",setCookie(STATE,encode({kind:"oauth",state,verifier},600),600));return redirect("https://github.com/login/oauth/authorize?"+new URLSearchParams({client_id:env.DIARY_GITHUB_CLIENT_ID,redirect_uri:origin()+"/api/admin?action=callback",state,scope:"read:user",code_challenge:challenge,code_challenge_method:"S256"}));
 }
 if(req.method==="GET"&&action==="callback"){
  const previous=decode(cookie(req,STATE));res.setHeader("Set-Cookie",[setCookie(STATE,"",0),setCookie(SESSION,"",0)]);
  if(previous?.kind!=="oauth"||previous.state!==req.query.state||typeof req.query.code!=="string")return redirect("/admin/?error=denied");
  try{
   const r=await fetch("https://github.com/login/oauth/access_token",{method:"POST",headers:{Accept:"application/json"},body:new URLSearchParams({client_id:env.DIARY_GITHUB_CLIENT_ID,client_secret:env.DIARY_GITHUB_CLIENT_SECRET,code:req.query.code,redirect_uri:origin()+"/api/admin?action=callback",code_verifier:previous.verifier}),signal:AbortSignal.timeout(10000)});
   const token=(await r.json()).access_token;if(!r.ok||typeof token!=="string")return redirect("/admin/?error=denied");
   const user=await fetch("https://api.github.com/user",{headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json"},signal:AbortSignal.timeout(10000)});const identity=await user.json();
   if(!user.ok||String(identity.id)!==OWNER)return redirect("/admin/?error=denied");
   res.setHeader("Set-Cookie",[setCookie(STATE,"",0),setCookie(SESSION,encode({kind:"session",id:OWNER},28800),28800)]);return redirect("/admin/");
  }catch{return redirect("/admin/?error=denied");}
 }
 if(req.method==="POST"&&req.headers.origin!==origin())return res.status(403).json({error:"Invalid origin."});
 if(req.method==="POST"&&action==="logout"){res.setHeader("Set-Cookie",setCookie(SESSION,"",0));return res.status(200).json({ok:true});}
 if(!owner(req))return res.status(401).json({error:"Owner sign-in required."});
 try{
  if(req.method==="GET"&&action==="portfolio-media"){
   const token=env.DIARY_PORTFOLIO_GITHUB_TOKEN||env.DIARY_GITHUB_TOKEN;
   try{
    const r=await fetch("https://api.github.com/repos/PrakasRavichandran/personal-portfolio/git/trees/main?recursive=1",{headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},signal:AbortSignal.timeout(10000)});
    if(!r.ok)return res.status(200).json({images:[],available:false});
    const x=await r.json();const images=(x.tree||[]).filter(f=>f.type==="blob"&&/^public\/media\/(?:[a-zA-Z0-9_-]+\/)+[a-zA-Z0-9_.-]+\.(?:png|jpe?g|webp|gif|svg)$/i.test(f.path)).map(f=>({path:"https://prakashr.vercel.app/"+f.path.slice(7).split("/").map(encodeURIComponent).join("/"),label:f.path.slice(13)}));
    return res.status(200).json({images,available:true,truncated:!!x.truncated});
   }catch{return res.status(200).json({images:[],available:false});}
  }
  if(req.method==="GET"&&action==="files"){const r=await github("/git/trees/main?recursive=1");if(!r.ok)throw Error();const x=await r.json();return res.status(200).json({files:x.tree.filter(f=>f.type==="blob"&&!f.path.startsWith("images/card-thumbs/")&&(safePath(f.path)||imagePath(f.path)||/^images\/[a-zA-Z0-9_.-]+\.svg$/.test(f.path))).map(f=>f.path),truncated:!!x.truncated});}
  if(req.method==="GET"&&action==="file"){const path=req.query.path;if(typeof path!=="string"||!safePath(path))return res.status(400).json({error:"Invalid file."});const r=await github(endpoint(path)+"?ref=main");if(!r.ok)return res.status(r.status===404?404:502).json({error:"Entry unavailable."});const f=await r.json();if(f.encoding!=="base64")throw Error();return res.status(200).json({text:Buffer.from(f.content,"base64").toString("utf8"),sha:f.sha});}
  if(req.method==="POST"&&action==="file"){
   const {path,text,base64,sha}=typeof req.body==="string"?JSON.parse(req.body):req.body||{};if(typeof path!=="string"||sha!=null&&!/^[a-f0-9]{40}$/i.test(sha))return res.status(400).json({error:"Invalid path or revision."});
   let content;
   if(safePath(path)&&path!=="_data/entry-extras.json"&&typeof text==="string"&&Buffer.byteLength(text)<=500000){try{if(path==="_data/diary.json")validateProfile(JSON.parse(text));else if(path.startsWith("_posts/"))validatePost(path,text);else if(!/^---\nlayout: page\ntitle: About\npermalink: \/about\/\n---\n/.test(text))throw Error("Invalid About page");}catch(e){return res.status(400).json({error:e.message});}content=Buffer.from(text).toString("base64");}
   else if(imagePath(path)&&typeof base64==="string"&&base64.length<2800000&&/^[A-Za-z0-9+/]+={0,2}$/.test(base64)){const b=Buffer.from(base64,"base64");if(!validImage(path,b))return res.status(400).json({error:"Invalid image. Maximum 2 MB."});content=b.toString("base64");}
   else return res.status(400).json({error:"Unsupported file."});
   const r=await github(endpoint(path),{method:"PUT",body:JSON.stringify({message:"diary: update "+path,content,branch:"main",...(sha?{sha}:{})})});if(!r.ok)return res.status([409,422].includes(r.status)?409:502).json({error:[409,422].includes(r.status)?"Revision conflict. Reload before saving.":"GitHub publish failed."});const x=await r.json();return res.status(200).json({ok:true,sha:x.content?.sha,commit:x.commit?.sha});
  }
  return res.status(404).json({error:"Not found."});
 }catch{return res.status(502).json({error:"Repository service unavailable."});}
};
