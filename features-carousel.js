for (const carousel of document.querySelectorAll('.feature-carousel')) {
  const track = carousel.querySelector('.feature-carousel-track');
  const originals = [...track.children];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let drag = null;
  let suppressClick = false;
  let settleTimer;
  let start;
  let cycle;

  function copyCards() {
    return originals.map((card) => {
      const copy = card.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelector('a').tabIndex = -1;
      return copy;
    });
  }

  const after = copyCards();
  track.prepend(...copyCards());
  track.append(...after);
  track.classList.add('can-scroll-left', 'can-scroll-right');
  track.tabIndex = 0;
  track.setAttribute('aria-labelledby', carousel.getAttribute('aria-labelledby'));

  function jump(left) {
    track.classList.add('is-repositioning');
    track.scrollLeft = left;
    track.classList.remove('is-repositioning');
  }

  function measure() {
    const padding = Number.parseFloat(getComputedStyle(track).scrollPaddingInlineStart);
    const trackLeft = track.getBoundingClientRect().left;
    start = originals[0].getBoundingClientRect().left - trackLeft + track.scrollLeft - padding;
    cycle = after[0].getBoundingClientRect().left - originals[0].getBoundingClientRect().left;
    jump(start);
  }

  function normalize() {
    if (drag?.active || !cycle) return;
    if (track.scrollLeft < start - 1) jump(track.scrollLeft + cycle);
    if (track.scrollLeft >= start + cycle - 1) jump(track.scrollLeft - cycle);
  }

  track.addEventListener('keydown', (event) => {
    if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const step = cycle / originals.length;
    track.scrollBy({ left: event.key === 'ArrowLeft' ? -step : step, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });

  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    suppressClick = false;
    drag = { id: event.pointerId, x: event.clientX, left: track.scrollLeft, active: false };
  });

  track.addEventListener('pointermove', (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const distance = event.clientX - drag.x;
    if (!drag.active && Math.abs(distance) < 6) return;
    if (!drag.active) {
      drag.active = true;
      suppressClick = true;
      track.setPointerCapture(event.pointerId);
      track.classList.add('is-dragging');
    }
    track.scrollLeft = drag.left - distance;
  });

  function scheduleNormalize() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(normalize, 160);
  }

  function endDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    drag = null;
    track.classList.remove('is-dragging');
    scheduleNormalize();
  }

  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);
  track.addEventListener('lostpointercapture', endDrag);
  track.addEventListener('pointerleave', (event) => {
    if (!drag?.active) endDrag(event);
  });
  track.addEventListener('dragstart', (event) => event.preventDefault());
  track.addEventListener('click', (event) => {
    if (!suppressClick || !event.detail) return;
    suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  track.addEventListener('scroll', scheduleNormalize, { passive: true });
  new ResizeObserver(measure).observe(track);
  measure();
}
