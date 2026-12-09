(() => {
  const navigation = performance.getEntriesByType('navigation')[0];
  if (location.hash || navigation?.type === 'back_forward') return;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('pageshow', event => {
    if (!event.persisted && !location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, { once: true });
})();
