(() => {
  const panel = document.getElementById('rico-consent');
  const settings = document.getElementById('rico-consent-settings');
  const key = 'rico.analytics-consent.v2';
  const id = 'G-C3CMHP56FX';
  const disableKey = 'ga-disable-' + id;
  const tracksHomepage = document.documentElement.lang === 'nl' && location.pathname === '/';
  let choice;
  let openedFromSettings = false;
  let analyticsStarted = false;

  function gtag() { window.dataLayer.push(arguments); }

  function allowAnalytics() {
    if (!tracksHomepage || analyticsStarted || location.origin !== 'https://groeimetrico.nl') return;
    analyticsStarted = true;
    window[disableKey] = false;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('js', new Date());
    const referrer = document.referrer ? new URL(document.referrer) : null;
    gtag('config', id, {
      page_location: location.origin + location.pathname,
      page_referrer: referrer ? referrer.origin + referrer.pathname : '',
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    gtag('event', 'page_view');
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }

  document.querySelectorAll('[data-ga-event]').forEach(link => {
    function measureClick(event) {
      if (!analyticsStarted || window[disableKey] || (event.type === 'auxclick' && event.button !== 1)) return;
      gtag('event', link.dataset.gaEvent, {send_to: id});
    }
    link.addEventListener('click', measureClick);
    link.addEventListener('auxclick', measureClick);
  });

  function stopAnalytics() {
    window[disableKey] = true;
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      const expiration = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
      document.cookie = expiration;
      document.cookie = expiration + '; Domain=groeimetrico.nl';
    }
    location.reload();
  }

  try { choice = localStorage.getItem(key); } catch {}
  panel.hidden = !tracksHomepage || choice === 'denied' || choice === 'granted';
  settings.hidden = false;
  settings.setAttribute('aria-expanded', String(!panel.hidden));
  if (choice === 'granted') allowAnalytics();
  settings.addEventListener('click', () => {
    openedFromSettings = true;
    panel.hidden = false;
    settings.setAttribute('aria-expanded', 'true');
    panel.querySelector('button').focus();
  });
  panel.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    try { localStorage.setItem(key, button.value); } catch {}
    panel.hidden = true;
    settings.setAttribute('aria-expanded', 'false');
    if (openedFromSettings) settings.focus();
    openedFromSettings = false;
    if (button.value === 'granted') allowAnalytics();
    else if (analyticsStarted) stopAnalytics();
  }));
})();
