/* Shared public/preview helpers. The original diary.js keeps search, theme and HUD controls. */
(()=>{
  "use strict";
  const root=document.documentElement;
  // Local Inter and Manrope are identical to the portfolio; optional Google fonts
  // are requested only when selected. Native font choices never require a network.
  const webFonts={roboto:"Roboto", "open-sans":"Open Sans",lato:"Lato",poppins:"Poppins",nunito:"Nunito","source-serif":"Source Serif 4",merriweather:"Merriweather"};
  const selected=[...new Set([root.dataset.bodyFont,root.dataset.headingFont,root.dataset.navFont].map(key=>webFonts[key]).filter(Boolean))];
  if(selected.length){const link=document.createElement("link");link.rel="stylesheet";link.href="https://fonts.googleapis.com/css2?"+selected.map(f=>"family="+encodeURIComponent(f).replace(/%20/g,"+")+":wght@400;500;600;700").join("&")+"&display=swap";document.head.append(link);}
  const paintImage=(frame,img)=>{const load=()=>{if(!img.naturalWidth)return;frame.style.setProperty("--image-fill","url("+JSON.stringify(img.currentSrc||img.src)+")");const ratio=img.naturalWidth/img.naturalHeight;frame.dataset.orientation=ratio<.93?"portrait":ratio>1.08?"landscape":"square";};img.addEventListener("load",load);if(img.complete)load();};
  for(const frame of document.querySelectorAll(".entry-image")){const img=frame.querySelector(".entry-photo");if(img){paintImage(frame,img);img.addEventListener("error",()=>{if(!frame.classList.contains("illustration")){frame.classList.add("illustration");img.src="/images/diary-doodles.svg";}},{once:true});if(img.complete&&!img.naturalWidth&&img.getAttribute("src")){frame.classList.add("illustration");img.src="/images/diary-doodles.svg";}}}
  for(const img of document.querySelectorAll(".cover>img,.prose img,.preview-prose img,.post-preview>img")){
    if(img.closest(".article-photo-frame,.social-links"))continue;
    const frame=document.createElement("span");frame.className="article-photo-frame";img.before(frame);frame.append(img);paintImage(frame,img);
  }
})();
