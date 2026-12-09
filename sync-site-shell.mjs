
import { readFileSync, writeFileSync } from 'node:fs';

// Run node sync-site-shell.mjs after changing the header or footer on either homepage.

const pairs = [
  ['/', '/en/'],
  ['/functies/', '/en/features/'],
  ['/functies/offerte-tot-factuur/', '/en/features/quote-to-invoice/'],
  ['/functies/planning-en-werkbonnen/', '/en/features/scheduling-and-work-orders/'],
  ['/functies/klantcommunicatie/', '/en/features/customer-communication/'],
  ['/functies/boekhouding-en-cockpit/', '/en/features/accounting-and-dashboard/'],
  ['/functies/slim-werken-met-ai/', '/en/features/work-smarter-with-ai/'],
  ['/functies/koppelingen/', '/en/features/integrations/'],
  ['/ondersteuning/', '/en/support/'],
  ['/voor-wie/', '/en/who-its-for/'],
  ['/voor-wie/zelfstandigen/', '/en/who-its-for/freelancers/'],
  ['/voor-wie/mkb-teams/', '/en/who-its-for/limited-companies/'],
  ['/voor-wie/verenigingen/', '/en/who-its-for/associations/'],
  ['/voor-wie/startups/', '/en/who-its-for/startups/'],
  ['/voor-wie/installatie-en-service/', '/en/who-its-for/installation-and-service/'],
  ['/prijzen/', '/en/pricing/'],
  ['/over-ons/', '/en/about/'],
  ...['contact', 'privacy', 'beveiliging', 'export-en-overstappen', 'voorwaarden',
    'voorwaarden/v1', 'voorwaarden/sandbox-1', 'verwerkersovereenkomst',
    'verwerkersovereenkomst/v1', 'verwerkersovereenkomst/sandbox-1']
    .map(path => ['/' + path + '/', '/' + path + '/en/']),
];

const index = url => url.slice(1) + 'index.html';
const header = /<header\b[^>]*>[\s\S]*?<\/header>/;
const footer = /<footer\b[^>]*>[\s\S]*?<\/footer>/;
const cookies = /<aside class="rico-consent"[\s\S]*?<\/aside>\s*<script src="\/homepage-cookies\.js(?:\?[^"]*)?" defer><\/script>/;

function read(url) {
  return readFileSync(index(url), 'utf8');
}

function required(markup, pattern, context) {
  const match = markup.match(pattern);
  if (!match) throw new Error('Missing ' + context);
  return match[0];
}

const shells = pairs[0].map(home => {
  const html = read(home);
  return {
    header: required(html, header, home + ' header'),
    footer: required(html, footer, home + ' footer'),
    cookies: required(html, cookies, home + ' cookie settings'),
  };
});

for (const pair of pairs.slice(1)) {
  pair.forEach((url, lang) => {
    const home = pairs[0][lang];
    const chrome = shells[lang];

    function localiseLinks(markup) {
      return markup.replace(/href="([^"]*)"(\s+lang="(nl|en)"\s+hreflang="(?:nl|en)")?(?: aria-current="page")?/g,
        (_, href, languageAttributes = '', linkLang) => {
          const destination = linkLang ? pair[linkLang === 'nl' ? 0 : 1]
            : href.startsWith('#') ? home + href : href === './' ? home : href;
          return 'href="' + destination + '"' + languageAttributes + (destination === url ? ' aria-current="page"' : '');
        });
    }

    let html = read(url);
    const newline = html.includes('\r\n') ? '\r\n' : '\n';
    const currentHeader = required(html, header, url + ' header');
    const currentFooter = html.match(footer)?.[0];
    html = html.replace(currentHeader, () => localiseLinks(chrome.header));
    html = html.replace(new RegExp('\\s*' + cookies.source), '');
    const ending = localiseLinks(chrome.footer) + newline + chrome.cookies;
    html = currentFooter ? html.replace(currentFooter, () => ending)
      : html.replace('</body>', () => newline + ending + newline + '</body>');

    let head = required(html, /<head\b[^>]*>[\s\S]*?<\/head>/, url + ' head');
    const styles = [
      ['base.css', '/base.css'],
      ['design.css', '/design.css?v=centered-consent'],
    ];
    for (const [file, href] of styles) {
      const current = new RegExp('<link rel="stylesheet" href="[^"]*[/]?' + file.replace('.', '\\.') + '(?:\\?[^"]*)?"\\s*>');
      const tag = '<link rel="stylesheet" href="' + href + '">';
      if (current.test(head)) head = head.replace(current, tag);
      else if (file === 'base.css') head = head.replace(/<link rel="stylesheet" href="[^"]*legal\.css">/, tag + newline + '  $&');
      else head = head.replace('</head>', '  ' + tag + newline + '</head>');
    }
    const navScript = '<script src="/slim-werken.js?v=elk-scherm" defer></script>';
    if (!head.includes('slim-werken.js')) head = head.replace('</head>', '  ' + navScript + newline + '</head>');
    html = html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/, () => head);
    if (!/<main[^>]*\bid=/.test(html)) html = html.replace('<main', '<main id="inhoud"');
    const mainId = html.match(/<main\b[^>]*id="([^"]+)"/)?.[1];
    if (!mainId) throw new Error('Missing main ID at ' + url);
    html = html.replace(/<a class="skip(?: button)?" href="#[^"]+"/, '<a class="skip button" href="#' + mainId + '"');
    if (!/<a class="skip(?: button)?"/.test(html)) {
      const label = lang === 0 ? 'Naar inhoud' : 'Skip to content';
      html = html.replace('<body>', '<body>' + newline + '<a class="skip button" href="#' + mainId + '">' + label + '</a>');
    }
    writeFileSync(index(url), html.replace(/\r?\n/g, newline));
  });
}
