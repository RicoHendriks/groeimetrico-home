const routeDots = [...document.querySelectorAll('.route-dot')];
const readingRoute = document.querySelector('.dot-route');
const readingRails = [...(readingRoute?.querySelectorAll('.reading-rail') ?? [])];
const followPointer = window.matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)');
let pointerFrame;

function nextRouteDot(y) {
  return routeDots.find(dot => dot.closest('section').getBoundingClientRect().bottom > y);
}

if (readingRails.length) {
  let highlightedDot;
  function highlightDot(dot) {
    if (dot === highlightedDot) return;
    highlightedDot?.classList.remove('rail-highlight');
    highlightedDot = dot;
    highlightedDot?.classList.add('rail-highlight');
    readingRoute.classList.toggle('rail-active', Boolean(dot));
  }

  readingRoute.addEventListener('pointermove', ({ clientX, clientY, pointerType }) => {
    if (pointerType !== 'mouse') return;
    const distance = Math.min(...readingRails.map(rail => {
      const rect = rail.getBoundingClientRect();
      return Math.abs(clientX - (rect.left + rect.width / 2));
    }));
    highlightDot(distance <= 26 ? nextRouteDot(clientY) : undefined);
  }, { passive: true });
  readingRoute.addEventListener('pointerleave', () => highlightDot(undefined));
  window.addEventListener('scroll', () => highlightDot(undefined), { passive: true });
  for (const rail of readingRails) rail.addEventListener('click', (event) => {
    const dot = nextRouteDot(event.clientY);
    if (dot) {
      dot.focus({ preventScroll: true });
      dot.click();
    }
  });
}

function resetRouteDots() {
  cancelAnimationFrame(pointerFrame);
  for (const dot of routeDots) {
    dot.style.removeProperty('--dot-x');
    dot.style.removeProperty('--dot-y');
  }
}

window.addEventListener('pointermove', ({ clientX, clientY, pointerType }) => {
  if (!followPointer.matches || pointerType !== 'mouse') return;
  cancelAnimationFrame(pointerFrame);
  pointerFrame = requestAnimationFrame(() => {
    for (const dot of routeDots) {
      const { left, top, width, height } = dot.getBoundingClientRect();
      const x = clientX - left - width / 2;
      const y = clientY - top - height / 2;
      const proximity = Math.max(0, 1 - Math.hypot(x, y) / 110);
      dot.style.setProperty('--dot-x', `${x * proximity * .16}px`);
      dot.style.setProperty('--dot-y', `${y * proximity * .16}px`);
    }
  });
}, { passive: true });
document.documentElement.addEventListener('pointerleave', resetRouteDots);
window.addEventListener('blur', resetRouteDots);
followPointer.addEventListener('change', resetRouteDots);

if ('IntersectionObserver' in window && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add(entry.target.matches('.people') ? 'image-arrived' : 'text-arrived');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.18 });

  for (const title of document.querySelectorAll('main .section h2')) {
    observer.observe(title);
    if (title.nextElementSibling?.matches('p')) observer.observe(title.nextElementSibling);
  }
  for (const image of document.querySelectorAll('main figure.people')) {
    observer.observe(image);
  }

  const surfaceObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.replace('surface-pending', 'surface-arrived');
      surfaceObserver.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -16px' });

  const surfaces = document.querySelectorAll('.home-route :is(' +
    '.rico-cockpit, .rico-usps > li, .why-rico-flow, .why-rico-principle, ' +
    '.customer-story-link, .audience-card, .device-preview, .device-offline, ' +
    '.feature-carousel-track, .faq-list > details, .faq-photo), ' +
    'main:is(.feature-pages, .audience-overview) .audience-card, ' +
    'main:is(.feature-detail, .audience-detail) :is(' +
    '.feature-graphic, .solo-photo, .solo-example, .audience-scenario, .faq-list > details)');

  // Prime offscreen items so their starting state is in place before they enter view.
  const offscreenSurfaces = Array.from(surfaces).filter(surface =>
    surface.getBoundingClientRect().top >= window.innerHeight
  );
  for (const surface of offscreenSurfaces) {
    surface.classList.add('surface-pending');
    surfaceObserver.observe(surface);
  }
}

const brandMotion = window.matchMedia('(prefers-reduced-motion: no-preference)');
for (const brand of document.querySelectorAll('a.brand:has(.brand-art)')) {
  brand.addEventListener('click', (event) => {
    if (!brandMotion.matches || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (brand.classList.contains('logo-clicked')) return;
    brand.classList.add('logo-clicked');
    const home = new URL(brand.href);
    const stayOnPage = home.pathname === window.location.pathname;
    if (stayOnPage) {
      window.history.replaceState(null, '', home);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.setTimeout(() => {
      brand.classList.remove('logo-clicked');
      if (!stayOnPage) window.location.assign(home);
    }, 360);
  });
}

const siteHeader = document.querySelector('.site-header');
if (siteHeader) {
  const syncHeaderHeight = () => {
    const height = siteHeader.getBoundingClientRect().height;
    document.documentElement.style.setProperty('--site-header-height', `${height}px`);
  };
  syncHeaderHeight();
  if ('ResizeObserver' in window) new ResizeObserver(syncHeaderHeight).observe(siteHeader);
  else window.addEventListener('resize', syncHeaderHeight);
}

const cockpitExample = document.querySelector('details#cockpit-voorbeeld');
const mobileCockpitMenu = document.querySelector('.rico-mobile-nav');
const whatsappShortcut = document.querySelector('.rico-whatsapp');
if (mobileCockpitMenu && whatsappShortcut && 'IntersectionObserver' in window) {
  const menuObserver = new IntersectionObserver(([entry]) => {
    whatsappShortcut.classList.toggle('is-behind-cockpit', entry.isIntersecting);
  }, { rootMargin: '0px 0px 65px 0px' });
  menuObserver.observe(mobileCockpitMenu);
}
if (cockpitExample) {
  function openCockpitExample() {
    cockpitExample.open = true;
    cockpitExample.querySelector('summary').focus({ preventScroll: true });
  }

  for (const link of document.querySelectorAll('a[href="#cockpit-voorbeeld"]')) {
    link.addEventListener('click', openCockpitExample);
  }
  if (window.location.hash === '#cockpit-voorbeeld') openCockpitExample();
}

const menuToggle = document.querySelector('.mobile-menu-toggle');
function openLinkedQuestion() {
  const question = document.getElementById(window.location.hash.slice(1));
  if (question?.matches('.faq-list details')) question.open = true;
}
openLinkedQuestion();
window.addEventListener('hashchange', openLinkedQuestion);
const languageMenu = document.querySelector('.site-language');
if (languageMenu) {
  document.addEventListener('pointerdown', (event) => {
    if (languageMenu.open && !languageMenu.contains(event.target)) languageMenu.open = false;
  });
  languageMenu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !languageMenu.open) return;
    event.stopPropagation();
    languageMenu.open = false;
    languageMenu.querySelector('summary').focus();
  });
}
if (menuToggle) {
  const menu = document.getElementById(menuToggle.getAttribute('aria-controls'));
  const mobileMenu = window.matchMedia('(max-width: 1100px)');
  function closeGroup() {
    const group = menu.querySelector('.site-nav-group[open]');
    if (group) group.open = false;
    return group;
  }
  function setMenu(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    if (!open) closeGroup();
  }

  menuToggle.closest('.site-header').classList.add('has-mobile-menu');
  menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') === 'false'));
  menu.addEventListener('click', (event) => {
    if (!event.target.closest('a')) return;
    if (mobileMenu.matches) setMenu(false);
    else closeGroup();
    const link = event.target.closest('a[href^="#"]');
    const target = link && document.getElementById(link.hash.slice(1));
    if (target) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const group = menu.querySelector('.site-nav-group[open]');
    if (group && menu.contains(document.activeElement)) {
      closeGroup();
      group.querySelector('summary').focus();
    } else if (menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuToggle.focus();
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (!menuToggle.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });
  mobileMenu.addEventListener('change', () => setMenu(false));
}
