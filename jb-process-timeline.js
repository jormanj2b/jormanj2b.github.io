(() => {
  'use strict';

function initProcessTimeline() {
  const timeline = document.querySelector('#proceso .process-timeline');
  if (!timeline) return;
  const track = timeline.querySelector('.process-track');
  const steps = [...timeline.querySelectorAll('.process-step')];
  const dots = steps.map(step => step.querySelector('.process-dot'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let geometry;
  let frame = 0;
  let previousProgress = -1;

  const clamp = value => Math.max(0, Math.min(1, value));
  function update() {
    frame = 0;
    if (!geometry) return;
    const { vertical, startY, length, stops } = geometry;
    const lineTop = timeline.getBoundingClientRect().top + startY;
    const viewportHeight = document.documentElement.clientHeight;
    // Horizontal: cross the viewport's reading zone. Vertical: follow each point.
    const distance = vertical ? length : viewportHeight * .43;
    const readingLine = viewportHeight * (vertical ? .68 : .78);
    const progress = reducedMotion.matches ? 1 : clamp((readingLine - lineTop) / Math.max(1, distance));
    if (Math.abs(progress - previousProgress) < .0001) return;
    previousProgress = progress;
    timeline.style.setProperty('--process-progress', String(progress));
    timeline.classList.toggle('is-in-progress', progress > 0 && progress < 1);
    steps.forEach((step, index) => {
      step.classList.toggle('is-reached', progress > 0 && progress + .0001 >= stops[index]);
    });
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function measure() {
    const bounds = timeline.getBoundingClientRect();
    const centers = dots.map(dot => {
      const box = dot.getBoundingClientRect();
      return { x: box.left + box.width / 2 - bounds.left, y: box.top + box.height / 2 - bounds.top };
    });
    const first = centers[0];
    const last = centers[centers.length - 1];
    const vertical = Math.abs(last.x - first.x) < 1;
    const length = vertical ? last.y - first.y : last.x - first.x;
    geometry = {
      vertical, startY: first.y, length,
      stops: centers.map(point => (vertical ? point.y - first.y : point.x - first.x) / Math.max(1, length)),
    };
    track.style.left = `${first.x - (vertical ? .5 : 0)}px`;
    track.style.top = `${first.y - (vertical ? 0 : .5)}px`;
    track.style.width = vertical ? '1px' : `${length}px`;
    track.style.height = vertical ? `${length}px` : '1px';
    timeline.classList.toggle('is-vertical', vertical);
    timeline.classList.add('is-ready');
    previousProgress = -1;
    scheduleUpdate();
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('pageshow', measure);
  reducedMotion.addEventListener('change', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(timeline);
  if (document.fonts) document.fonts.ready.then(measure);
  measure();
}

initProcessTimeline();
})();
