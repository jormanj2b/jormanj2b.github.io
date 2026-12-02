/* JB Spatial Canvas — progressive enhancement, no external dependencies. */
(() => {
  'use strict';
  const rail = document.getElementById('projects');
  if (!rail || !rail.closest('.spatial-shell') || !('HTMLDialogElement' in window) || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
  const es = document.documentElement.lang !== 'en';
  const t = (a,b) => es ? a : b;
  const desktop = matchMedia('(min-width: 1050px) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const make = (tag,cls,txt) => {const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;};
  const stage=make('div','spatial-stage');
  const controls=make('div','spatial-controls');
  const hint=make('p','',t('Arrastra o usa las flechas para explorar','Drag or use the arrows to explore'));
  const buttons=make('div','spatial-buttons');
  const control=(symbol,label,dx,dy)=>{const b=make('button','',symbol);b.type='button';b.setAttribute('aria-label',label);b.setAttribute('aria-controls','projects');b.addEventListener('click',()=>{rail.scrollBy({left:dx*rail.clientWidth*.65,top:dy*rail.clientHeight*.65,behavior:reduced.matches?'auto':'smooth'});});buttons.append(b);return b;};
  control('←',t('Mover a la izquierda','Move left'),-1,0);
  control('→',t('Mover a la derecha','Move right'),1,0);
  const up=control('↑',t('Mover arriba','Move up'),0,-1);
  const down=control('↓',t('Mover abajo','Move down'),0,1);
  const reset=make('button','','◎');reset.type='button';reset.setAttribute('aria-label',t('Volver al inicio del lienzo','Reset canvas position'));reset.addEventListener('click',()=>rail.scrollTo({left:0,top:0,behavior:reduced.matches?'auto':'smooth'}));buttons.append(reset);
  controls.append(hint,buttons);rail.before(controls);
  const cards=Array.from(rail.children).filter(e=>e.classList.contains('project'));
  const order=['hearth-and-crumb','demo-barberia','demo-cafe','demo-tienda','demo-asesoria','demo-gimnasio','atelier-trazo','streetwear-drop'];
  cards.sort((a,b)=>order.indexOf(a.dataset.projectSlug)-order.indexOf(b.dataset.projectSlug));
  const dialog=make('dialog','spatial-dialog');dialog.setAttribute('aria-labelledby','spatial-case-title');
  const close=make('button','spatial-close',t('Cerrar ×','Close ×'));close.type='button';close.setAttribute('autofocus','');
  const cat=make('p','spatial-case-category');const title=make('h2','');title.id='spatial-case-title';
  const image=make('img','');image.width=1200;image.height=750;image.decoding='async';
  const description=make('p','');const links=make('div','spatial-dialog-links');
  const cta=make('a','spatial-cta',t('Configurar un proyecto similar →','Configure a similar project →'));cta.href='#configurar';
  dialog.append(close,cat,title,image,description,links,cta);document.body.append(dialog);
  let opener=null,priorOverflow='';
  const dismiss=()=>{if(dialog.open)dialog.close();};
  close.addEventListener('click',dismiss);
  dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();});
  dialog.addEventListener('close',()=>{document.body.style.overflow=priorOverflow;if(opener&&opener.isConnected)opener.focus({preventScroll:true});});
  cta.addEventListener('click',e=>{e.preventDefault();dismiss();const target=document.getElementById('configurar');if(!target)return;requestAnimationFrame(()=>{target.scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'});const heading=target.querySelector('h2');if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}});});
  const models=cards.map(card=>{
    const info=card.querySelector('.project-info');
    const img=card.querySelector('img');
    const heading=info.querySelector('h3');
    const name=heading.textContent;
    const model={card,name,category:card.dataset.projectCategory||'',description:info.querySelector('p')?.textContent||'',image:img,links:Array.from(info.querySelectorAll('a')).map(a=>({href:a.href,label:a.textContent}))};
    const label=make('span','spatial-card-category',model.category);info.prepend(label);
    const open=make('button','spatial-open');open.type='button';open.setAttribute('aria-label',t('Explorar caso: ','Explore case: ')+name);open.setAttribute('aria-haspopup','dialog');open.append(make('span','',t('Explorar caso ↗','Explore case ↗')));
    open.addEventListener('click',()=>{if(swallow)return;opener=open;title.textContent=model.name;cat.textContent=model.category;description.textContent=model.description;image.alt=img.alt||name;image.hidden=false;const source=img.currentSrc||img.getAttribute('src')||img.dataset.shot;image.hidden=!source;if(source)image.src=source;else image.removeAttribute('src');if(img.srcset){image.srcset=img.srcset;image.sizes='(max-width:600px) 90vw, 460px';}else image.removeAttribute('srcset');links.replaceChildren();for(const link of model.links){const a=make('a','',link.label);a.href=link.href;a.target='_blank';a.rel='noopener noreferrer';links.append(a);}priorOverflow=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';close.focus();});
    for(const a of card.querySelectorAll('a')){a.tabIndex=-1;a.setAttribute('aria-hidden','true');}
    card.append(open);stage.append(card);return model;
  });
  rail.replaceChildren(stage);
  rail.classList.remove('portfolio-carousel');rail.classList.add('spatial-ready');
  rail.setAttribute('aria-label',t('Lienzo de proyectos, explora con las flechas','Project canvas, explore with arrow keys'));
  const slots=[
    [26,21,1.07,-4,1],[0,0,.88,4,.84],[52,1,.94,-5,.93],[0,51,.86,-5,.83],
    [52,51,.91,4,.92],[78,2,.89,-4,.9],[78,53,.86,3,.87],[26,65,.9,3,.9]
  ];
  let visible=[],drag=null,swallow=false,frame=0,tx=0,ty=0,x=0,y=0;
  const layout=()=>{
    const big=desktop.matches&&!reduced.matches;rail.classList.toggle('spatial-desktop',big);up.hidden=down.hidden=!big;
    visible=models.filter(m=>!m.card.hidden);
    const n=visible.length;stage.style.setProperty('--count',String(Math.max(n,1)));
    stage.classList.toggle('spatial-compact',n<4);stage.classList.toggle('spatial-single',n===1);
    visible.forEach((m,i)=>{
      const p=n>=4?slots[i%slots.length]:[i*30,20+(i%2)*12,1,0,1];
      const c=m.card;c.style.setProperty('--left',p[0]+'%');c.style.setProperty('--top',p[1]+'%');c.style.setProperty('--depth',String(p[2]));c.style.setProperty('--tilt',p[3]+'deg');c.style.setProperty('--fade',String(p[4]));c.style.setProperty('--layer',String(i===0?4:2));c.style.setProperty('--px','0px');c.style.setProperty('--py','0px');
    });
    tx=ty=x=y=0;rail.scrollTo(0,0);
  };
  const tick=()=>{
    frame=0;if(!desktop.matches||reduced.matches||drag)return;
    x+=(tx-x)*.12;y+=(ty-y)*.12;
    visible.forEach((m,i)=>{const d=i===0?1.1:.45+(i%3)*.25;m.card.style.setProperty('--px',(-x*15*d).toFixed(2)+'px');m.card.style.setProperty('--py',(-y*11*d).toFixed(2)+'px');});
    if(Math.abs(tx-x)+Math.abs(ty-y)>.008)frame=requestAnimationFrame(tick);
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(tick);};
  rail.addEventListener('pointermove',e=>{
    if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)>7){drag.moved=true;rail.setPointerCapture(e.pointerId);rail.classList.add('is-dragging');}if(drag.moved){rail.scrollLeft=drag.left-dx;rail.scrollTop=drag.top-dy;}return;}
    if(!desktop.matches||reduced.matches||e.pointerType!=='mouse')return;const r=rail.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1;schedule();
  });
  rail.addEventListener('pointerleave',()=>{tx=ty=0;schedule();});
  rail.addEventListener('pointerdown',e=>{if(!desktop.matches||reduced.matches||e.pointerType!=='mouse'||e.button!==0)return;swallow=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:rail.scrollLeft,top:rail.scrollTop,moved:false};});
  const finish=e=>{if(!drag||drag.id!==e.pointerId)return;const moved=drag.moved;drag=null;rail.classList.remove('is-dragging');if(rail.hasPointerCapture(e.pointerId))rail.releasePointerCapture(e.pointerId);if(moved){swallow=true;setTimeout(()=>{swallow=false;},0);}tx=ty=0;schedule();};
  window.addEventListener('pointerup',finish);window.addEventListener('pointercancel',finish);
  rail.addEventListener('click',e=>{if(swallow){e.preventDefault();e.stopImmediatePropagation();}},true);
  rail.addEventListener('dragstart',e=>e.preventDefault());
  rail.addEventListener('keydown',e=>{if(e.target!==rail)return;const deltas={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(!deltas[e.key])return;const [dx,dy]=deltas[e.key];if(dy&&!rail.classList.contains('spatial-desktop'))return;e.preventDefault();rail.scrollBy({left:dx*rail.clientWidth*.5,top:dy*rail.clientHeight*.5,behavior:reduced.matches?'auto':'smooth'});});
  const filters=document.getElementById('filters');
  filters?.addEventListener('click',e=>{if(e.target.closest('[data-filter]'))queueMicrotask(layout);});
  desktop.addEventListener('change',layout);reduced.addEventListener('change',layout);
  layout();
})();
