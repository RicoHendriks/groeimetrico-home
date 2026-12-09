for (const carousel of document.querySelectorAll('.feature-carousel')) {
  const track = carousel.querySelector('.feature-carousel-track');
  const originals = [...track.children];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let drag = null;
  let suppressClick = false;
  let settleTimer;
  let animation = 0;
  let cycle = 0;
  let home = 0;

  function copyCards() {
    return originals.map((card) => {
      const copy = card.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelector('a').tabIndex = -1;
      return copy;
    });
  }

  const after = copyCards();
  track.prepend(...copyCards(), ...copyCards());
  track.append(...after, ...copyCards());
  track.classList.add('can-scroll-left', 'can-scroll-right');
  track.tabIndex = 0;
  track.setAttribute('aria-labelledby', carousel.getAttribute('aria-labelledby'));

  function wrap(left) {
    if (!cycle) return left;
    const distance = left - home;
    return home + ((distance + cycle / 2) % cycle + cycle) % cycle - cycle / 2;
  }

  function measure() {
    const trackBounds = track.getBoundingClientRect();
    const [first, second, third] = originals.map(card => card.getBoundingClientRect());
    const previousCycle = cycle;
    const position = previousCycle ? (wrap(track.scrollLeft) - home) / previousCycle : 0;
    cycle = after[0].getBoundingClientRect().left - first.left;
    home = (second.right + third.left) / 2 - trackBounds.left + track.scrollLeft - track.clientWidth / 2;
    if (cycle) track.scrollLeft = home + position * cycle;
  }

  function normalize() {
    if (drag?.active || animation) return;
    const widthEquivalent = wrap(track.scrollLeft);
    if (Math.abs(widthEquivalent - track.scrollLeft) > 1) track.scrollLeft = widthEquivalent;
  }

  function scheduleNormalize() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(normalize, 180);
  }

  track.addEventListener('keydown', (event) => {
    if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const step = cycle / originals.length;
    track.scrollBy({ left: event.key === 'ArrowLeft' ? -step : step, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });

  track.addEventListener('pointerdown', (event) => {
    cancelAnimationFrame(animation);
    animation = 0;
    suppressClick = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, time: event.timeStamp, velocity: 0, active: false };
  });

  track.addEventListener('pointermove', (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const distance = drag.x - event.clientX;
    if (!drag.active && Math.abs(distance) < 6) return;
    if (!drag.active) {
      drag.active = true;
      suppressClick = true;
      track.setPointerCapture(event.pointerId);
      track.classList.add('is-dragging');
    }
    const elapsed = Math.max(8, event.timeStamp - drag.time);
    drag.velocity = 0.35 * drag.velocity + 0.65 * distance / elapsed;
    drag.x = event.clientX;
    drag.time = event.timeStamp;
    track.scrollLeft = wrap(track.scrollLeft + distance);
  });

  function endDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const velocity = drag.active && event.type === 'pointerup' && event.timeStamp - drag.time < 85
      ? Math.max(-2.2, Math.min(2.2, drag.velocity)) : 0;
    drag = null;
    track.classList.remove('is-dragging');
    if (Math.abs(velocity) < .04 || reducedMotion.matches) return;
    let last = performance.now();
    let speed = velocity;
    let left = track.scrollLeft;
    function coast(now) {
      const elapsed = Math.min(now - last, 32);
      last = now;
      left = wrap(left + speed * elapsed);
      track.scrollLeft = left;
      speed *= Math.exp(-elapsed / 170);
      animation = Math.abs(speed) > .035 ? requestAnimationFrame(coast) : 0;
    }
    animation = requestAnimationFrame(coast);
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
  track.addEventListener('scrollend', normalize);
  new ResizeObserver(measure).observe(track);
  measure();
}
