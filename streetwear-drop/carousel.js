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
    image.src = root + photos[piece.id].soloFront;
    image.alt = '';
    image.width = 422;
    image.height = 402;
    image.draggable = false;
    image.loading = 'lazy';
    card.append(image);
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
  let drag;
  let suppressClick = false;
  let wheelTotal = 0;
  let lastWheel = 0;

  function offset(cardIndex) {
    return ((cardIndex - position + cycle / 2) % cycle + cycle) % cycle - cycle / 2;
  }

  function paint() {
    const stride = Math.min(380, viewport.clientWidth * .36);
    cards.forEach((card, cardIndex) => {
      const distance = offset(cardIndex);
      const depth = Math.min(Math.abs(distance), 2);
      card.style.setProperty('--travel', distance * stride + 'px');
      card.style.setProperty('--rise', distance * -19 + 'px');
      card.style.setProperty('--tilt', (reduced.matches ? 0 : distance * -8) + 'deg');
      card.style.setProperty('--depth', reduced.matches ? 1 : 1 - depth * .15);
      card.style.zIndex = String(6 - Math.round(depth * 2));
      card.hidden = Math.abs(distance) >= 2;
    });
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
    drag = {id: event.pointerId, start: event.clientX, base: current, moved: false};
  });
  viewport.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.start;
    if (!drag.moved && Math.abs(dx) < 8) return;
    if (!drag.moved) {
      viewport.setPointerCapture(event.pointerId);
      viewport.classList.add('is-dragging');
      cancelAnimationFrame(animation);
      drag.moved = true;
    }
    if (!reduced.matches) {
      position = drag.base - Math.max(-1.15, Math.min(1.15, dx / (viewport.clientWidth * .32)));
      paint();
    }
  });
  function finish(event) {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.start;
    const moved = drag.moved;
    drag = undefined;
    viewport.classList.remove('is-dragging');
    if (!moved) return;
    suppressClick = true;
    if (event.type === 'pointerup' && Math.abs(dx) > 38) change(-Math.sign(dx));
    else move(current);
  }
  viewport.addEventListener('pointerup', finish);
  viewport.addEventListener('pointercancel', finish);
  viewport.addEventListener('lostpointercapture', event => {
    if (event.target === viewport) finish(event);
  });
  viewport.addEventListener('pointerleave', () => { if (!drag?.moved) drag = undefined; });
  viewport.addEventListener('wheel', event => {
    if (event.ctrlKey || (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY))) return;
    event.preventDefault();
    const now = performance.now();
    const delta = event.shiftKey ? event.deltaY || event.deltaX : event.deltaX;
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
      move(current);
    }
  };
};
