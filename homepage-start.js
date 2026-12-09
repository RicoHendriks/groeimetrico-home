(() => {
  const navigationType = performance.getEntriesByType('navigation')[0]?.type;
  if (navigationType === 'back_forward') return;

  // A shared homepage can still carry the old Why Rico section fragment.
  // Leave links followed within Rico and all other section links intact.
  const fromAnotherSite = !document.referrer.startsWith(location.origin + '/');
  if (location.hash === '#ai' && fromAnotherSite && (!navigationType || navigationType === 'navigate')) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }
  if (location.hash) return;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('pageshow', event => {
    if (!event.persisted && !location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, { once: true });
})();
