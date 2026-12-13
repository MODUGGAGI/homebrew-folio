'use strict';

/* Visit counting for GoatCounter and PostHog, with no cookies and no SDK (the app sends the same way).
   Each page load is a new anonymous visitor, so PostHog funnels read "visit, then click" within one visit. */
(() => {
  const params = new URLSearchParams(location.search);
  const outside = document.referrer && new URL(document.referrer).host !== location.host ? document.referrer : '';
  const source = params.get('ref') || params.get('utm_source') || outside;

  // GoatCounter counts a page view's source but sends click events without one, so hand it to the buttons.
  const buttons = document.querySelectorAll('[data-goatcounter-click]');
  if (source) buttons.forEach((el) => { el.dataset.goatcounterReferrer = source; });

  // Without the SDK PostHog gets no $os or $browser, so read them here in PostHog's own names.
  // An iPad asks for the desktop site and says Macintosh; only its touch points give it away.
  const ua = navigator.userAgent;
  const touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const os = /Windows/.test(ua) ? 'Windows'
    : /iPhone|iPad|iPod/.test(ua) || touchMac ? 'iOS'
    : /Android/.test(ua) ? 'Android'
    : /CrOS/.test(ua) ? 'Chrome OS'
    : /Mac OS X|Macintosh/.test(ua) ? 'Mac OS X'
    : /Linux/.test(ua) ? 'Linux'
    : 'Other';
  const browser = /Edg\//.test(ua) ? 'Microsoft Edge'
    : /Whale\//.test(ua) ? 'Whale'
    : /SamsungBrowser\//.test(ua) ? 'Samsung Internet'
    : /OPR\//.test(ua) ? 'Opera'
    : /Firefox\/|FxiOS\//.test(ua) ? 'Firefox'
    : /Chrome\/|CriOS\//.test(ua) ? 'Chrome'
    : /Safari\//.test(ua) ? 'Safari'
    : 'Other';
  const device = /iPad|Tablet/.test(ua) || touchMac || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'Tablet'
    : /Mobi|iPhone|iPod|Android/.test(ua) ? 'Mobile'
    : 'Desktop';

  const POSTHOG_URL = 'https://us.i.posthog.com/i/v0/e/';
  const POSTHOG_KEY = 'phc_nbifbmqBZjueTkwxVuW7t4YFhUdZ2YPWZrffSb7DGGWg';
  const visitor = crypto.randomUUID();
  const common = {
    environment: location.host === 'follio.page' ? 'production' : 'development',
    $lib: 'folio-landing',
    $process_person_profile: false,
    $current_url: location.href,
    $pathname: location.pathname,
    $referrer: document.referrer || '$direct',
    $referring_domain: document.referrer ? new URL(document.referrer).host : '$direct',
    $screen_width: screen.width,
    $os: os,
    $browser: browser,
    $device_type: device,
    source: source ? (outside === source ? new URL(source).host : source) : 'direct',
    ref: params.get('ref') || undefined,
    utm_source: params.get('utm_source') || undefined,
    utm_medium: params.get('utm_medium') || undefined,
    utm_campaign: params.get('utm_campaign') || undefined,
  };

  // keepalive lets the click event finish while the browser leaves for the dmg download.
  const send = (event, properties = {}) => fetch(POSTHOG_URL, {
    method: 'POST',
    keepalive: true,
    body: JSON.stringify({ api_key: POSTHOG_KEY, event, distinct_id: visitor, properties: { ...common, ...properties } }),
  }).catch(() => {}); // Counting must never break the page.

  send('$pageview');
  buttons.forEach((el) => el.addEventListener('click', () => {
    send('landing_download_clicked', { button: el.dataset.goatcounterClick });
  }));
})();
