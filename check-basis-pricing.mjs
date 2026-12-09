import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? '.';
const basis = JSON.parse(readFileSync(new URL('./rico-basis-pricing.json', import.meta.url), 'utf8'));

for (const [route, language] of [['prijzen', 'nl'], ['en/pricing', 'en']]) {
  const html = readFileSync(join(root, route, 'index.html'), 'utf8');
  const nl = language === 'nl';
  const price = amount => nl ? '€ ' + amount.toFixed(2).replace('.', ',') : '€' + amount.toFixed(2);
  const card = html.match(/<article\b[^>]*><h2>Rico Basis<\/h2>[\s\S]*?<\/article>/)?.[0];
  assert.ok(card, route + ': missing Rico Basis');
  const monthly = nl ? 'per maand' : 'per month';
  const offer = nl
    ? `Start je binnen ${basis.eligibleMonthsAfterLaunch} maanden na de lancering met een betaald Basis-abonnement, dan betaal je ${price(basis.introductoryMonthly)} per maand voor je eerste ${basis.introductoryPaidMonths} betaalde maanden.`
    : `Start a paid Basis subscription within ${basis.eligibleMonthsAfterLaunch} months of launch and pay ${price(basis.introductoryMonthly)} per month for your first ${basis.introductoryPaidMonths} paid months.`;
  const trial = nl
    ? `Je kunt Rico ${basis.trialDays} dagen gratis proberen. Je kiest zelf of je daarna betaald verdergaat.`
    : `You can try Rico free for ${basis.trialDays} days. You choose whether to start a paid subscription after your trial.`;
  assert.ok(card.includes(`<p class="plan-price">${price(basis.monthly)} <small>${monthly}</small></p><p>${offer}</p>`), route + ': regular or introductory price differs from the pricing source');
  assert.ok(html.includes(trial), route + ': trial terms differ from the pricing source');
}
console.log('Verified Rico Basis pricing in Dutch and English.');
