for (const carousel of document.querySelectorAll('.feature-carousel')) {
  const track = carousel.querySelector('.feature-carousel-track');
  const previous = carousel.querySelector('[data-feature-step="-1"]');
  const next = carousel.querySelector('[data-feature-step="1"]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let drag = null;
  let suppressClick = false;

  function updateButtons() {
    const atStart = track.scrollLeft <= 1;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    previous.disabled = atStart;
    next.disabled = atEnd;
    track.classList.toggle('can-scroll-left', !atStart);
    track.classList.toggle('can-scroll-right', !atEnd);
  }

  function scrollTo(left) {
    track.scrollTo({ left, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }

  for (const button of [previous, next]) {
    button.addEventListener('click', () => {
      const [first, second] = track.children;
      const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
      scrollTo(track.scrollLeft + Number(button.dataset.featureStep) * step);
    });
  }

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

  function endDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    drag = null;
    track.classList.remove('is-dragging');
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

  track.addEventListener('scroll', updateButtons, { passive: true });
  new ResizeObserver(updateButtons).observe(track);
  updateButtons();

  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const graphics = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio < .65) continue;
        entry.target.classList.add('feature-graphic-arrived');
        graphics.unobserve(entry.target);
      }
    }, { threshold: .65 });
    for (const graphic of track.querySelectorAll('.feature-graphic')) graphics.observe(graphic);
  }
}
