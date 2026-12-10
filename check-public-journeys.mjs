import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? '.');
const origin = 'https://groeimetrico.nl';

function pagesIn(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      return entry.name.startsWith('.') || entry.name === 'node_modules' ? [] : pagesIn(path);
    }
    return entry.isFile() && entry.name.endsWith('.html') ? [path] : [];
  });
}

const pages = new Map(pagesIn(root).map(path => {
  const route = '/' + relative(root, path).replaceAll('\\', '/').replace(/(^|\/)index\.html$/, '$1');
  const html = readFileSync(path, 'utf8');
  return [route, {
    html,
    head: html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0] ?? '',
    lang: html.match(/<html\b[^>]*\blang="(nl|en)"/i)?.[1],
  }];
}));
assert.ok(pages.size, 'No public pages found');

function destination(href, from) {
  const url = new URL(href, origin + from);
  assert.equal(url.origin, origin, from + ': off-site destination ' + href);
  const target = pages.get(url.pathname);
  assert.ok(target, from + ': unknown destination ' + href);
  if (url.hash) assert.ok(target.html.includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'), from + ': missing anchor ' + href);
  return target;
}

function alternates(html) {
  return Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="(nl|en)" href="([^"]+)">/g)]
    .map(([,lang,href]) => [lang,href]));
}

function shareMetadata(head) {
  return Object.fromEntries([...head.matchAll(/<meta (?:name|property)="((?:og|twitter):[^"]+)" content="([^"]+)"\s*\/?>/g)]
    .map(([,name,value]) => [name,value]));
}

const legacySwitch = pages.get('/overstappen/');
const switchRoute = '/export-en-overstappen/';
assert.ok(legacySwitch, 'Missing legacy switching route');
assert.ok(destination(switchRoute, '/overstappen/'));
assert.ok(legacySwitch.head.includes('<meta http-equiv="refresh" content="0; url=' + switchRoute + '">'));
assert.ok(legacySwitch.head.includes('<link rel="canonical" href="' + origin + switchRoute + '">'));
assert.ok(legacySwitch.html.includes('<a href="' + switchRoute + '">'));

for (const [route, page] of pages) {
  if (route === '/overstappen/') continue;
  const pair = alternates(page.head);
  assert.equal(pair[page.lang], origin + route, route + ': self hreflang');
  assert.ok(page.head.includes('<link rel="canonical" href="' + origin + route + '">'), route + ': canonical');
  for (const language of ['nl', 'en']) {
    assert.ok(pair[language], route + ': missing ' + language);
    const target = destination(pair[language], route);
    assert.equal(target.lang, language, route + ': target language');
    assert.deepEqual(alternates(target.head), pair, route + ': nonreciprocal language switch');
  }
  for (const [, href, language] of page.html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*hreflang="(nl|en)"/g)) {
    assert.equal(new URL(href, origin + route).href, pair[language], route + ': visible language switch');
  }
  for (const [, label] of page.html.matchAll(/<a\b[^>]*href="https:\/\/wa\.me\/[^"]+\?text=[^"]+"[^>]*>([^<]+)<\/a>/g)) {
    assert.doesNotMatch(label.trim(), /^(Registreren|Sign up|Probeer gratis|Try for free)$/i, route + ': WhatsApp is a request');
  }
  const share = shareMetadata(page.head);
  const requiresShare = /^\/(?:$|en\/$|(?:functies|voor-wie|prijzen|ondersteuning|over-ons|export-en-overstappen|en\/(?:features|who-its-for|pricing|support|about))\/)/.test(route);
  if (requiresShare || Object.keys(share).length) {
    for (const field of ['og:url','og:title','og:description','og:image','og:image:alt','twitter:card','twitter:image']) {
      assert.ok(share[field], route + ': missing ' + field);
    }
    assert.equal(share['og:url'], origin + route, route + ': share URL');
    assert.equal(share['og:image'], share['twitter:image'], route + ': share image pair');
    const image = new URL(share['og:image']);
    assert.equal(image.origin, origin, route + ': share image origin');
    assert.ok(existsSync(join(root, image.pathname.slice(1))), route + ': missing ' + image.pathname);
  }
  if (/^\/(?:functies|voor-wie|en\/(?:features|who-its-for))\//.test(route)) {
    assert.ok(page.head.includes('/rico-leeslijn.js'), route + ': missing reading controls');
  }
}

for (const route of ['/', '/en/']) {
  const page = pages.get(route);
  const trial = page.html.match(/<div class="rico-trial-actions"><a\b([^>]+)>([^<]+)<\/a>/);
  assert.ok(trial, route + ': missing trial button');
  assert.match(trial[1], /href="https:\/\/wa\.me\/[0-9]+\?text=/, route + ': trial destination');
  assert.match(trial[2], /WhatsApp/, route + ': trial label');
  const switching = page.html.match(/<section id="direct-starten"[\s\S]*?<a class="button" href="([^"]+)"/);
  assert.ok(switching, route + ': missing switching link');
  assert.match(destination(switching[1], route).html, /mailto:info@groeimetrico\.nl\?subject=/, route + ': switching assistance');
  const mirroredLinks = [...page.html.matchAll(/<a class="route-dot-mirror"[^>]*href="([^"]+)"/g)];
  assert.ok(mirroredLinks.length, route + ': missing right reading links');
  mirroredLinks.forEach(([,href]) => destination(href, route));
}

console.log('Verified language, trial, switching, reading and sharing signals on ' + pages.size + ' pages.');
