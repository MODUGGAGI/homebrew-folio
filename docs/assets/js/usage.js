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
    // The code a phone's "PC로 보내기" put in the link: the same value as in that phone's landing_sent_to_pc.
    send_id: params.get('send') || undefined,
  };
  // Then out of the address, so a link copied from here does not carry it on and GoatCounter (loaded after this) sees one page.
  if (params.has('send')) {
    const clean = new URL(location.href);
    clean.searchParams.delete('send');
    history.replaceState(history.state, '', clean);
  }

  // keepalive lets the click event finish while the browser leaves for the dmg download.
  const send = (event, properties = {}) => fetch(POSTHOG_URL, {
    method: 'POST',
    keepalive: true,
    body: JSON.stringify({ api_key: POSTHOG_KEY, event, distinct_id: visitor, properties: { ...common, ...properties } }),
  }).catch(() => {}); // Counting must never break the page.

  // Time on page counts only while the tab is in front. Browsers may never fire an unload, so $pageleave goes out
  // each time the page leaves sight; one visit can send several, and the largest seconds_on_page is the whole visit.
  let visibleSince = document.visibilityState === 'visible' ? performance.now() : null;
  let visibleMs = 0;
  let sentSinceVisible = false;
  let maxScroll = 0;
  let downloaded = false;
  const readScroll = () => {
    const height = document.documentElement.scrollHeight;
    const percent = height ? Math.min(100, Math.round(((scrollY + innerHeight) / height) * 100)) : 100;
    if (percent > maxScroll) maxScroll = percent;
  };
  const leave = () => {
    if (visibleSince !== null) { visibleMs += performance.now() - visibleSince; visibleSince = null; }
    if (sentSinceVisible) return; // visibilitychange and pagehide can both fire for one leave
    sentSinceVisible = true;
    send('$pageleave', { seconds_on_page: Math.round(visibleMs / 1000), max_scroll_percent: maxScroll, downloaded });
  };

  send('$pageview');
  readScroll();
  addEventListener('scroll', readScroll, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { visibleSince = performance.now(); sentSinceVisible = false; }
    else leave();
  });
  addEventListener('pagehide', leave);
  // landing_send_clicked and landing_sent_to_pc, from main.js.
  addEventListener('folio-send', ({ detail: { event, ...properties } }) => send(event, properties));
  buttons.forEach((el) => el.addEventListener('click', () => {
    downloaded = true;
    send('landing_download_clicked', { button: el.dataset.goatcounterClick });
  }));
})();
