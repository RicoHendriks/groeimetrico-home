(() => {
  const panel = document.getElementById('rico-consent');
  const settings = document.getElementById('rico-consent-settings');
  const key = 'rico.analytics-consent.v3';
  const id = 'G-C3CMHP56FX';
  const disableKey = 'ga-disable-' + id;
  const publicOrigin = 'https://groeimetrico.nl';
  const trackedRoutes = new Set([
    '/', '/en/', '/prijzen/', '/en/pricing/', '/ondersteuning/', '/en/support/',
    '/export-en-overstappen/', '/export-en-overstappen/en/',
  ]);
  const allowedEvents = new Set([
    'rico_demo_click', 'rico_trial_request_click', 'rico_whatsapp_click',
    'rico_switching_click', 'rico_contact_click',
  ]);
  const tracksPage = location.origin === publicOrigin && trackedRoutes.has(location.pathname);
  let choice;
  let openedFromSettings = false;
  let analyticsStarted = false;

  function gtag() { window.dataLayer.push(arguments); }

  function allowAnalytics() {
    if (!tracksPage || analyticsStarted) return;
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
      page_referrer: referrer ? referrer.origin : '',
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
      if (allowedEvents.has(link.dataset.gaEvent)) gtag('event', link.dataset.gaEvent, {send_to: id});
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

  try {
    choice = localStorage.getItem(key);
    if (!choice && localStorage.getItem('rico.analytics-consent.v2') === 'denied') choice = 'denied';
  } catch {}
  window.addEventListener('storage', event => {
    if (event.key === key && event.newValue !== 'granted' && analyticsStarted) stopAnalytics();
  });
  panel.hidden = !tracksPage || choice === 'denied' || choice === 'granted';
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
