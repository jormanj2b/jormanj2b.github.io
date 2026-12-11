'use strict';
/* Needle and thread: a running stitch is drawn down the left gutter as the page scrolls.
   No JS, reduced motion or no SVG geometry support: the stitch stays fully drawn and the needle is hidden. */
(()=>{
  const th=document.querySelector('.thread');if(!th)return;
  const line=th.querySelector('.thread-line'),path=th.querySelector('path'),needle=th.querySelector('.needle');
  if(!path||!path.getPointAtLength||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  th.classList.add('is-live');
  let pts=[],W=0,H=0,top=0,queued=false;
  function measure(){
    const r=th.getBoundingClientRect();W=r.width;H=r.height;top=r.top+scrollY;
    const n=240,len=path.getTotalLength();pts=[];
    for(let i=0;i<=n;i++){const p=path.getPointAtLength(len*i/n);pts.push([p.x*W/40,p.y*H/2000])}
  }
  function xy(y){
    let lo=0,hi=pts.length-1;
    while(hi-lo>1){const m=(lo+hi)>>1;if(pts[m][1]<y)lo=m;else hi=m}
    const a=pts[lo],b=pts[hi],t=b[1]===a[1]?0:(y-a[1])/(b[1]-a[1]);
    return [a[0]+(b[0]-a[0])*t,b[0]-a[0],b[1]-a[1]];
  }
  function update(){
    queued=false;
    const y=Math.max(0,Math.min(H,scrollY+innerHeight*.58-top));
    line.style.clipPath='inset(0 0 '+(H-y)+'px 0)';
    const p=xy(y);
    const ang=-Math.atan2(p[1],p[2])*180/Math.PI;
    needle.style.transform='translate('+(p[0]-6)+'px,'+(y-9)+'px) rotate('+ang+'deg)';
  }
  function queue(){if(!queued){queued=true;requestAnimationFrame(update)}}
  function refresh(){measure();update()}
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',refresh,{passive:true});
  addEventListener('load',refresh);
  if('ResizeObserver' in window)new ResizeObserver(refresh).observe(document.getElementById('main')||document.body);
  refresh();
})();
