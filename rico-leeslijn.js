(() => {
  const page = document.querySelector('main:is(.feature-pages, .feature-detail, .audience-overview, .audience-detail)');
  const content = page?.querySelector(':scope > .wrap');
  if (!content) return;

  const english = document.documentElement.lang === 'en';
  const blocks = [...content.querySelectorAll(
    ':scope > :is(.audience-heading, .feature-pages-grid, .audience-grid, .solo-hero, .feature-detail-steps, .audience-scenario), ' +
    ':scope > .solo-section > :is(.solo-hero, .solo-examples)'
  )];
  if (blocks.length < 2) return;

  page.classList.add('landing-reading-route');
  const label = (block, index) => {
    const heading = block.querySelector(':scope > :is(h1, h2)') ?? block.querySelector('.solo-intro h1');
    return heading?.textContent.trim() || (index === 0 ? (english ? 'Introduction' : 'Introductie')
      : (english ? 'Overview' : 'Overzicht'));
  };

  blocks.forEach((block, index) => {
    if (!block.id) block.id = 'leesblok-' + (index + 1);
    block.classList.add('landing-reading-block');
  });

  function destination(index) {
    return blocks[(index + 1) % blocks.length];
  }

  function go(block) {
    const link = page.querySelector('.landing-reading-stop[href="#' + CSS.escape(block.id) + '"]');
    link?.click();
  }

  const markers = [];
  for (const side of ['left', 'right']) {
    const rail = document.createElement('div');
    rail.className = 'reading-rail landing-reading-rail landing-reading-rail--' + side;
    rail.setAttribute('aria-hidden', 'true');
    const window = document.createElement('div');
    window.className = 'rail-window';
    const cue = document.createElement('span');
    cue.className = 'rail-cue';
    window.append(cue);
    rail.append(window);
    page.prepend(rail);

    blocks.forEach((block, index) => {
      const target = destination(index);
      const marker = document.createElement('a');
      marker.className = 'landing-reading-stop landing-reading-stop--' + side;
      marker.href = '#' + target.id;
      marker.title = index === blocks.length - 1
        ? (english ? 'Back to introduction' : 'Terug naar introductie')
        : (english ? 'Next: ' : 'Verder naar ') + label(target, index + 1);
      marker.setAttribute('aria-label', marker.title);
      if (side === 'right') marker.tabIndex = -1;
      page.append(marker);
      markers.push({ marker, block });
    });

    rail.addEventListener('click', event => {
      const index = blocks.findIndex(block => block.getBoundingClientRect().bottom > event.clientY);
      if (index >= 0) go(destination(index));
    });
  }

  function positionMarkers() {
    const top = page.getBoundingClientRect().top;
    for (const { marker, block } of markers) {
      marker.style.top = (block.getBoundingClientRect().top - top + 12) + 'px';
    }
  }

  positionMarkers();
  if ('ResizeObserver' in window) {
    const layout = new ResizeObserver(positionMarkers);
    layout.observe(page);
    blocks.forEach(block => layout.observe(block));
  } else {
    addEventListener('resize', positionMarkers, { passive: true });
  }
})();
