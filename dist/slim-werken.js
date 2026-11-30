const demo = document.querySelector('#ai-demo');
const question = demo.querySelector('[data-question]');
const answer = demo.querySelector('[data-answer]');
const examples = {
  facturen: ['Welke facturen vragen aandacht?', 'Er staat € 78.400 open. Daarvan is € 9.600 over tijd, verdeeld over drie facturen. Begin met de oudste en controleer of er sinds het laatste overzicht een betaling is binnengekomen.'],
  resultaat: ['Hoe ontwikkelt mijn resultaat zich?', 'De cumulatieve winst staat in november op € 131.000, tegenover € 114.000 eind oktober. Dat is een toename van € 17.000 in november. De netto kasstroom staat op € 103.000.'],
  taken: ['Wat kan mijn team vandaag oppakken?', 'Volg de drie verlopen verkoopfacturen op, controleer de inkoopfacturen voor de betaalronde en loop de urenregistratie van november na.']
};

function showExample(key) {
  const [prompt, response] = examples[key];
  question.textContent = prompt;
  answer.textContent = response;
  for (const button of demo.querySelectorAll('[data-example]')) {
    button.setAttribute('aria-pressed', String(button.dataset.example === key));
  }
}

let opener;
for (const button of document.querySelectorAll('[data-open-ai]')) {
  button.addEventListener('click', () => {
    opener = button;
    showExample(button.dataset.openAi);
    demo.showModal();
  });
}

for (const button of demo.querySelectorAll('[data-example]')) {
  button.addEventListener('click', () => showExample(button.dataset.example));
}

demo.addEventListener('close', () => opener?.focus());

const routeDots = [...document.querySelectorAll('.route-dot')];
const readingRoute = document.querySelector('.dot-route');
const readingRail = readingRoute?.querySelector('.reading-rail');
const followPointer = window.matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)');
let pointerFrame;

function nextRouteDot(y) {
  return routeDots.find(dot => dot.closest('section').getBoundingClientRect().bottom > y);
}

if (readingRail) {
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
    const rail = readingRail.getBoundingClientRect();
    const distance = Math.abs(clientX - (rail.left + rail.width / 2));
    highlightDot(distance <= 26 ? nextRouteDot(clientY) : undefined);
  }, { passive: true });
  readingRoute.addEventListener('pointerleave', () => highlightDot(undefined));
  window.addEventListener('scroll', () => highlightDot(undefined), { passive: true });
  readingRail.addEventListener('click', (event) => {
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

const cockpitExample = document.querySelector('#cockpit-voorbeeld');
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
if (menuToggle) {
  const menu = document.getElementById(menuToggle.getAttribute('aria-controls'));
  const mobileMenu = window.matchMedia('(max-width: 1100px)');
  function setMenu(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
  }

  menuToggle.closest('.site-header').classList.add('has-mobile-menu');
  menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') === 'false'));
  menu.addEventListener('click', (event) => {
    if (!mobileMenu.matches || !event.target.closest('a')) return;
    setMenu(false);
    const link = event.target.closest('a[href^="#"]');
    const target = link && document.getElementById(link.hash.slice(1));
    if (target) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || menuToggle.getAttribute('aria-expanded') !== 'true') return;
    setMenu(false);
    menuToggle.focus();
  });
  document.addEventListener('pointerdown', (event) => {
    if (!menuToggle.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });
  mobileMenu.addEventListener('change', () => setMenu(false));
}
