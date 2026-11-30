/* V0.18: single scroll-film controller; bounded motion and stable viewport anchor. */
(()=>{const root=document.querySelector('.scroll-film');if(!root)return;
const stage=root.querySelector('.film-screen'),steps=[...root.querySelectorAll('[data-step]')],shots=[...root.querySelectorAll('[data-shot]')],count=root.querySelector('#filmCount'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:680px)');if(!stage||!steps.length||steps.length!==shots.length)return;
let frame=0,active=-1,pin=96;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function measure(){const header=document.querySelector('header');pin=Math.max(0,Math.ceil(header?.getBoundingClientRect().height||0))+8;root.style.setProperty('--pin-top',pin+'px');}
function draw(){frame=0;if(reduced.matches||!stage.getClientRects().length){shots.forEach((s,i)=>{s.classList.remove('scrubbed');s.style.removeProperty('--mix');s.style.setProperty('--travel','0');s.classList.toggle('is-active',i===0);s.setAttribute('aria-hidden',String(i!==0))});active=-1;return}
const h=stage.clientHeight, viewport=window.innerHeight, focus=mobile.matches?Math.min(viewport-24,pin+h+Math.min(60,Math.max(22,(viewport-pin-h)*.25))):Math.min(viewport-24,pin+h*.5);
const rects=steps.map(s=>s.getBoundingClientRect()), boundaries=rects.slice(0,-1).map((r,i)=>(r.bottom+rects[i+1].top)/2);
let idx=boundaries.filter(b=>focus>=b).length,mix=shots.map((_,i)=>i===idx?1:0);
for(let i=0;i<boundaries.length;i++){const band=Math.max(16,Math.min(84,rects[i].height*.12,rects[i+1].height*.12));let delta=focus-boundaries[i];if(Math.abs(delta)<band){let t=clamp((delta+band)/(2*band));t=t*t*(3-2*t);mix=shots.map((_,j)=>j===i?1-t:j===i+1?t:0);break}}
if(active!==idx){active=idx;root.dataset.activeScene=String(idx+1);if(count)count.textContent=String(idx+1).padStart(2,'0')+' / '+String(shots.length).padStart(2,'0');}
shots.forEach((s,i)=>{const r=rects[i],travel=clamp((focus-r.top)/Math.max(1,r.height)*2-1,-1,1);s.classList.add('scrubbed');s.classList.toggle('is-active',i===idx);s.setAttribute('aria-hidden',String(i!==idx));s.style.setProperty('--mix',mix[i].toFixed(4));s.style.setProperty('--travel',travel.toFixed(3));});
root.style.setProperty('--film-p',clamp((focus-rects[0].top)/Math.max(1,rects.at(-1).bottom-rects[0].top)).toFixed(3));}
function queue(){if(!frame)frame=requestAnimationFrame(draw)}
function resize(){measure();queue()}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',resize,{passive:true});addEventListener('pageshow',resize);addEventListener('load',resize,{once:true});reduced.addEventListener('change',resize);if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(resize);const header=document.querySelector('header');if(header)ro.observe(header);ro.observe(stage);}
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){root.querySelectorAll('.film-shot img').forEach(img=>{img.loading='eager';if(img.decode)img.decode().catch(()=>{});});io.disconnect();queue()}},{rootMargin:'100% 0px'});io.observe(root)}else root.querySelectorAll('.film-shot img').forEach(img=>img.loading='eager');
resize();})();