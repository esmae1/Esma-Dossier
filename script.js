const C="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const rand=()=>C[Math.floor(Math.random()*C.length)];
const intro=document.querySelector(".intro");
const lines=["location","date","status","collection"].map(id=>document.getElementById(id));
let exited=!intro;
let seen=false;
try{seen=!!sessionStorage.getItem("seen");}catch(e){}

if(intro)lines.forEach(el=>{
  el.innerHTML=[...el.textContent].map(c=>`<span class="char" data-real="${c}">${c===" "?"&nbsp;":rand()}</span>`).join("");
});

function scramble(char,cycles,done){
  let n=0;
  const t=setInterval(()=>{
    if(char.dataset.real!==" ")char.textContent=rand();
    if(++n>=cycles){clearInterval(t);done();}
  },60);
}
function decode(el){
  [...el.children].forEach((c,i)=>setTimeout(()=>{
    if(exited)return;
    c.classList.add("visible");
    scramble(c,8,()=>c.textContent=c.dataset.real===" "?"\u00a0":c.dataset.real);
  },i*60));
}
function cipherOut(el){
  [...el.children].forEach((c,i)=>setTimeout(()=>scramble(c,5,()=>c.classList.remove("visible")),i*80));
}
function finish(){try{sessionStorage.setItem("seen","1");}catch(e){}intro.classList.add("gone");document.body.classList.remove("locked");}
function exitIntro(){
  if(exited)return;
  exited=true;
  lines[2].classList.remove("blink");
  lines.forEach(cipherOut);
  setTimeout(finish,1700);
}

if(!intro){}
else if(seen||matchMedia("(prefers-reduced-motion: reduce)").matches){exited=true;finish();}
else{
  decode(lines[0]);decode(lines[2]);
  setTimeout(()=>{decode(lines[1]);decode(lines[3]);},900);
  setTimeout(()=>{if(!exited)lines[2].classList.add("blink");},3500);
  ["click","wheel","touchmove","keydown"].forEach(e=>addEventListener(e,exitIntro,{passive:true}));
}

// slideshow: change image every 3.5 seconds
const slides=document.querySelectorAll(".slides img");
let current=0;
if(slides.length)setInterval(()=>{
  slides[current].classList.remove("on");
  current=(current+1)%slides.length;
  slides[current].classList.add("on");
},3500);




// click a project and it slowly fills the screen
const items=document.querySelectorAll("article");
if(items.length){
  const view=document.createElement("dialog");
  view.className="viewer";
  document.body.appendChild(view);

  items.forEach(item=>{
    item.tabIndex=0;
    const open=e=>{
      if(e.target.closest("a, video")) return;
      const r=item.getBoundingClientRect();
      view.innerHTML='<button aria-label="Close">close</button>';
      view.appendChild(item.cloneNode(true));
      item.querySelector("video")?.pause();
      view.showModal();
      document.body.classList.add("locked");
      view.animate([
        {clipPath:`inset(${r.top}px ${innerWidth-r.right}px ${innerHeight-r.bottom}px ${r.left}px)`,opacity:0},
        {clipPath:"inset(0px 0px 0px 0px)",opacity:1}
      ],{duration:1200,easing:"cubic-bezier(.7,0,.2,1)"});
      view.querySelector("button").onclick=()=>view.close();
    };
    item.addEventListener("click",open);
    item.addEventListener("keydown",e=>{if(e.key==="Enter")open(e);});
  });

  view.addEventListener("close",()=>{
    view.innerHTML="";
    document.body.classList.remove("locked");
  });
}