'use strict';

window.buildVoidCarousel = function buildVoidCarousel({viewport, track, pieces, root, select, photos}) {
  const cards = Array.from({length: pieces.length * 3}, (_, index) => {
    const piece = pieces[index % pieces.length];
    const card = document.createElement('button');
    const image = document.createElement('img');
    card.type = 'button';
    card.className = 'reel-piece';
    card.tabIndex = -1;
    card.setAttribute('aria-label', piece.name);
    const assets = photos[piece.assets];
    const cutout = assets.imagenRecortada;
    image.srcset = [
      [cutout.small,288], [cutout.src,420], [cutout.medium,640], [cutout.src2x,840]
    ].map(([path,width]) => root + path + ' ' + width + 'w').join(', ');
    image.sizes = '(max-width:700px) min(59vw,44svh,370px), min(25.5vw,49svh,480px)';
    image.src = root + cutout.src;
    image.alt = '';
    image.width = cutout.width;
    image.height = cutout.height;
    image.draggable = false;
    image.decoding = 'async';
    image.addEventListener('error', () => {
      image.removeAttribute('srcset');
      image.src = root + 'art/' + piece.id + '-' + assets.referenceColor + '-front.svg';
    }, {once:true});
    const caption = document.createElement('span');
    caption.className = 'reel-tooltip';
    caption.textContent = piece.name;
    caption.setAttribute('aria-hidden','true');
    card.append(image,caption);
    card.addEventListener('click', () => {
      if (!suppressClick) {
        const direction = Math.sign(offset(index));
        const neighbor = pieces[((current + direction) % pieces.length + pieces.length) % pieces.length];
        select(piece.id, {direction: neighbor.id === piece.id ? direction : undefined, reveal: true});
      }
    });
    track.append(card);
    return card;
  });

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cycle = cards.length;
  let current = 0;
  let position = 0;
  let animation = 0;
  let initialized = false;
  let drag;
  let suppressClick = false;
  let wheelTotal = 0;
  let lastWheel = 0;
  let sealAngle = 0;
  let lastScroll = scrollY;
  const seal = viewport.querySelector('.scene-seal');

  function offset(cardIndex) {
    return ((cardIndex - position + cycle / 2) % cycle + cycle) % cycle - cycle / 2;
  }

  function paint() {
    const stride = viewport.clientWidth * .327;
    cards.forEach((card, cardIndex) => {
      const distance = offset(cardIndex);
      const depth = Math.min(Math.abs(distance), 2);
      card.style.setProperty('--travel', distance * stride + 'px');
      card.style.setProperty('--rise', distance * -7 + 'px');
      card.style.setProperty('--tilt', (reduced.matches ? 0 : distance * 8) + 'deg');
      card.style.setProperty('--depth', reduced.matches ? 1 : 1 - depth * .10);
      card.style.zIndex = String(6 - Math.round(depth * 2));
      card.hidden = Math.abs(distance) >= 2;
    });
    if (!reduced.matches) seal.style.transform = 'translate(-50%,-50%) rotate(' + (position * 13 + sealAngle) + 'deg)';
  }

  function move(destination) {
    cancelAnimationFrame(animation);
    const from = position;
    if (reduced.matches || Math.abs(destination - from) < .001) {
      position = destination;
      paint();
      return;
    }
    const start = performance.now();
    const tick = now => {
      const progress = Math.min(1, (now - start) / 420);
      position = from + (destination - from) * (1 - (1 - progress) ** 3);
      paint();
      if (progress < 1) animation = requestAnimationFrame(tick);
    };
    animation = requestAnimationFrame(tick);
  }

  function change(step) {
    const piece = pieces[((current + step) % pieces.length + pieces.length) % pieces.length];
    select(piece.id, {direction: step});
  }

  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    drag = {id:event.pointerId,start:event.clientX,previous:event.clientX,time:event.timeStamp,speed:0,base:position,moved:false};
  });
  viewport.addEventListener('pointermove', event => {
    if (!drag && !reduced.matches && event.pointerType === 'mouse') {
      const bounds = viewport.getBoundingClientRect();
      sealAngle = ((event.clientX - bounds.left) / bounds.width - .5) * 16;
      paint();
    }
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.start;
    if (!drag.moved && Math.abs(dx) < 8) return;
    if (!drag.moved) {
      viewport.setPointerCapture(event.pointerId);
      viewport.classList.add('is-dragging');
      cancelAnimationFrame(animation);
      drag.moved = true;
    }
    const dt = Math.max(1,event.timeStamp - drag.time);
    drag.speed = drag.speed * .35 + (event.clientX - drag.previous) / dt * .65;
    drag.previous = event.clientX;
    drag.time = event.timeStamp;
    if (!reduced.matches) {
      position = drag.base - dx / (viewport.clientWidth * .327);
      paint();
    }
  });
  function finish(event) {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.start;
    const flick = event.timeStamp - drag.time < 90 ? drag.speed * 135 : 0;
    const moved = drag.moved;
    drag = undefined;
    viewport.classList.remove('is-dragging');
    if (!moved) return;
    suppressClick = true;
    if (event.type !== 'pointerup' || Math.abs(dx) < 26) {
      move(current);
      return;
    }
    const projected = (dx + flick) / (viewport.clientWidth * .327);
    const steps = Math.max(1,Math.min(3,Math.round(Math.abs(projected))));
    change(-Math.sign(dx) * (reduced.matches ? 1 : steps));
  }
  viewport.addEventListener('pointerup', finish);
  viewport.addEventListener('pointercancel', finish);
  viewport.addEventListener('lostpointercapture', event => {
    if (event.target === viewport) finish(event);
  });
  viewport.addEventListener('pointerleave', () => { if (!drag?.moved) drag = undefined; });
  viewport.addEventListener('wheel', event => {
    const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    if (event.ctrlKey || (!horizontal && !event.shiftKey && !viewport.matches(':focus-visible'))) return;
    event.preventDefault();
    const now = performance.now();
    const delta = horizontal ? event.deltaX : event.deltaY || event.deltaX;
    if (now - lastWheel < 420) return;
    wheelTotal += delta * (event.deltaMode === 0 ? 1 : 18);
    if (Math.abs(wheelTotal) < 33) return;
    change(Math.sign(wheelTotal));
    wheelTotal = 0;
    lastWheel = now;
  }, {passive:false});
  viewport.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    change(event.key === 'ArrowLeft' ? -1 : 1);
  });
  window.addEventListener('scroll', () => {
    if (reduced.matches || Math.abs(scrollY - lastScroll) < 2 || scrollY > viewport.clientHeight) return;
    lastScroll = scrollY;
    sealAngle = scrollY * .045;
    if (!drag?.moved) paint();
  }, {passive:true});
  new ResizeObserver(paint).observe(viewport);
  reduced.addEventListener('change', () => move(current));

  return {
    change,
    sync(id, direction) {
      const target = pieces.findIndex(piece => piece.id === id);
      if (target < 0) return;
      current = direction ? current + direction : target + pieces.length * Math.round((current - target) / pieces.length);
      cards.forEach((card, i) => {
        card.setAttribute('aria-pressed', String(i % pieces.length === target));
        card.dataset.center = String(i === ((current % cycle) + cycle) % cycle);
      });
      if (!initialized) {
        initialized = true;
        position = current;
        paint();
        return;
      }
      move(current);
    }
  };
};
