import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const output = fileURLToPath(new URL('../dist/', import.meta.url));
const names = {
  nl: ['Contact en bedrijfsgegevens', 'Privacy en cookies', 'Voorwaarden', 'Verwerkersovereenkomst', 'Beveiliging', 'Export en overstappen'],
  en: ['Contact and company details', 'Privacy and cookies', 'Terms', 'Data processing agreement', 'Security', 'Export and switching'],
};
const routes = ['contact', 'privacy', 'voorwaarden', 'verwerkersovereenkomst', 'beveiliging', 'export-en-overstappen'];
const pages = {
  nl: [
    [
      ['Contact met Rico', 'Support is bereikbaar via support@groeimetrico.nl en WhatsApp. Het zakelijke telefoonnummer is 06 4193 9332. Algemene vragen, klachten en privacyverzoeken kun je sturen naar info@groeimetrico.nl.'],
      ['Bedrijfsgegevens', 'Handelsnaam Groei met Rico. Beoogd vestigingsadres Den Hof 4, 5825 KZ Overloon, Nederland. De B.V. moet nog worden opgericht. De statutaire naam, het KvK-nummer en het btw-identificatienummer volgen zodra ze zijn bevestigd.'],
    ],
    [
      ['Waar dit over gaat', 'Dit concept beschrijft de website groeimetrico.nl en de Rico-app. Bij accountbeheer, support en eigen facturatie bepaalt de aanbieder van Rico de verwerking. Voor persoonsgegevens die een zakelijke klant in zijn administratie verwerkt, treedt Rico doorgaans op namens die klant.'],
      ['Welke gegevens en waarom', 'Bij bezoek kunnen technische verzoekgegevens worden verwerkt om de site te leveren en te beveiligen. In de app zijn accountgegevens en beveiligingsinformatie nodig voor aanmelden, sessies en toegangsbeheer. Bij support verwerken we je contactgegevens en de inhoud van je verzoek. De leverancier, doeleinden en grondslagen per verwerking worden vóór publicatie definitief vastgesteld.'],
      ['Klantadministraties en koppelingen', 'Een werkruimte kan facturen, contactgegevens, bankregels en bijlagen bevatten. Ingeschakelde koppelingen, waaronder AI, kunnen gegevens ontvangen die nodig zijn voor de gebruikte functie. Bij een privacyvraag over gegevens in de administratie van een klant kun je ook bij die klant terecht.'],
      ['Gebruik van klantadministraties', 'Rico verwerkt gegevens uit je administratie om de dienst te leveren. Rico gebruikt deze gegevens niet voor eigen marketing, eigen analyses of activiteiten van andere bedrijven. Bij een migratie verwerkt Rico brongegevens op verzoek om je administratie over te zetten. Dienstverleners voor bijvoorbeeld hosting en opslag en door jou gekozen koppelingen kunnen gegevens verwerken voor de betreffende functie.'],
      ['Cookies en browseropslag', 'Rico gebruikt browseropslag voor functies zoals je taalvoorkeur en een sessiecookie om je ingelogd te houden. Voor de lancering zijn analytics, advertentiepixels en externe ingesloten inhoud voorzien. Volgtechnieken en andere toepassingen waarvoor toestemming nodig is, worden pas na je keuze geactiveerd. Je kunt weigeren en je keuze later aanpassen. De definitieve verklaring noemt per domein de toepassingen, aanbieders, doelen en bewaartermijnen.'],
      ['Geplande meet- en zoekdiensten', 'Op de openbare website is Google Analytics voorzien voor bezoekersstatistieken, Google Ads voor het meten van advertentieresultaten en Google Tag Manager voor het beheren van de tags. Analytics- en advertentietags worden alleen geactiveerd na toestemming voor de betreffende categorie. Deze tags krijgen geen gegevens uit je administratie. Google Search Console en Bing Webmaster Tools dienen voor domeinverificatie en zoekprestaties. Google Merchant Center is overwogen voor productvermeldingen. De inzet hangt af van de geschiktheid van het aanbod.'],
      ['Nieuwsbrief', 'De nieuwsbrief is optioneel. Voor verzending is Mailchimp voorzien. Rico bewaart je aan- of afmelding en deelt het e-mailadres en de benodigde nieuwsbriefstatus met Mailchimp. Je kunt je afmelden in Rico of via de afmeldlink in elke nieuwsbrief.'],
      ['Ontvangers, bewaartermijnen en rechten', 'Het definitieve overzicht vermeldt ontvangers of categorieën van ontvangers, doorgiften en waarborgen, plus bewaartermijnen of de criteria daarvoor. Je kunt via info@groeimetrico.nl vragen om inzage, correctie of verwijdering en, waar toepasselijk, om beperking, overdracht of bezwaar. Je kunt een klacht indienen bij de Autoriteit Persoonsgegevens.'],
    ],
    [
      ['Dienstverlening', 'Rico is uitsluitend bedoeld voor bedrijven uit Nederland. De klant beheert zijn werkruimte, benoemt bevoegde gebruikers en controleert financiële voorstellen.'],
      ['Proefperiode en abonnement', 'De proefperiode duurt 30 dagen. Je kiest zelf of je daarna een betaald abonnement afsluit. Rico Basis kost € 24,95 per maand en omvat de eigenaar en toegang voor één externe accountant met accountantrechten. Sluit je binnen zes maanden na lancering een betaald Rico Basis-abonnement af, dan betaal je de eerste zes maanden van je abonnement € 19,95 per maand. Daarna geldt € 24,95 per maand. Een extra gebruiker kost € 5 per maand. Alle prijzen zijn exclusief btw.'],
      ['Opzeggen', 'Het abonnement is maandelijks opzegbaar en loopt na opzegging tot de eerstvolgende verlengdatum. Op die datum stopt ook de automatische verlenging. Bij vrijwillig eerder stoppen binnen de betaalde periode volgt geen restitutie of evenredige verrekening. Dit laat wettelijke rechten onverlet. Vanaf het einde van het abonnement heb je 30 dagen om in te loggen en je administratie te exporteren. Na die termijn kun je daarvoor niet meer inloggen en kan het account worden opgeheven.'],
      ['Ondersteuning', 'Ondersteuning loopt via support@groeimetrico.nl en WhatsApp. Rico reageert doorgaans binnen twee werkdagen.'],
    ],
    [
      ['Partijen en instructies', 'De zakelijke klant is verwerkingsverantwoordelijke voor persoonsgegevens in zijn administratie. Rico verwerkt deze volgens de gedocumenteerde instructies van de klant om de dienst te leveren, waaronder het overzetten van een administratie op verzoek. De definitieve overeenkomst legt aard, doel, looptijd, betrokkenen en categorieën persoonsgegevens vast.'],
      ['Beveiliging en leveranciers', 'De definitieve bijlagen moeten feitelijke beveiligingsmaatregelen, goedgekeurde subverwerkers, verwerkingslocaties en waarborgen voor eventuele internationale doorgiften beschrijven. Zorg ook voor vertrouwelijkheid en afspraken over wijzigingen van subverwerkers.'],
      ['Bijstand, audits en einde van de dienst', 'De definitieve overeenkomst regelt ondersteuning bij privacyrechten, beveiligingsincidenten, effectbeoordelingen en audits. De klant heeft na afloop van het abonnement 30 dagen om de administratie te exporteren. De definitieve overeenkomst regelt ook de daaropvolgende verwijdering, inclusief kopieën, back-ups en eventuele wettelijke bewaarplichten.'],
    ],
    [
      ['Toegang tot je werkruimte', 'Rico gebruikt tweestapsverificatie bij het aanmelden. De eigenaar kan per werkruimte toegangsrechten instellen voor collega’s en adviseurs. Deel geen wachtwoorden, verificatiecodes of koppelsleutels via e-mail.'],
      ['Opslag en herstel', 'Rico test gescheiden werkruimterechten en herstel met testgegevens. Een definitieve beschrijving van hosting, back-ups, herstel en de ingeschakelde verwerkers volgt na controle van de productie-inrichting.'],
      ['Kwetsbaarheid melden', 'Meld een mogelijk beveiligingsprobleem via info@groeimetrico.nl met onderwerp Beveiligingsmelding. Beschrijf het onderdeel en de waarneming. Vraag eerst om een beveiligd kanaal als je gevoelige gegevens of bestanden moet delen.'],
    ],
    [
      ['Gegevens meenemen', 'Rico heeft exportfuncties voor onder meer boekhoudgegevens en bestanden. De beschikbare formaten hangen af van de module. Controleer na downloaden welke gegevens en originele bijlagen zijn opgenomen en bewaar een controleerbare kopie voor je administratie.'],
      ['Opzeggen of een account opheffen', 'Het abonnement loopt tot de eerstvolgende verlengdatum na opzegging. Vanaf het einde van het abonnement kun je nog 30 dagen inloggen om je administratie te exporteren. Na die termijn vervalt je toegang en kan het account worden opgeheven. De definitieve bewaartermijnen voor gegevens en back-upkopieën worden afzonderlijk vastgelegd.'],
      ['Hulp bij overstappen', 'Neem voor vragen over overdracht of beperkingen van exportformaten contact op via info@groeimetrico.nl.'],
    ],
  ],
  en: [
    [
      ['Contact Rico', 'Support is available at support@groeimetrico.nl and via WhatsApp. The business phone number is +31 6 4193 9332. Send general enquiries, complaints and privacy requests to info@groeimetrico.nl.'],
      ['Company details', 'Trading name Groei met Rico. Intended business address Den Hof 4, 5825 KZ Overloon, the Netherlands. The Dutch private limited company has yet to be incorporated. Its registered name, Chamber of Commerce number and VAT ID will be added once confirmed.'],
    ],
    [
      ['Scope', 'This draft covers groeimetrico.nl and the Rico app. The Rico provider determines processing for account management, support and its own invoicing. Rico generally acts on behalf of the business customer for personal data in the customer’s bookkeeping records.'],
      ['Data and purposes', 'Technical request information may be processed to deliver and secure the website. The app uses account and security information for sign-in, sessions and access controls. Support uses your contact details and the content of your request. The provider, purposes and legal bases for each activity will be confirmed before final publication.'],
      ['Customer records and integrations', 'A workspace may contain invoices, contact details, bank transactions and attachments. Enabled integrations, including AI, may receive information required for the feature. For privacy requests concerning a customer’s bookkeeping records, you can also contact that customer.'],
      ['Use of customer records', 'Rico processes bookkeeping records to deliver the service. Rico does not use these records for its own marketing, its own analytics or other companies’ activities. For a migration, Rico processes source data at your request to transfer your records. Providers for features such as hosting and storage and integrations you choose may process data for the relevant service.'],
      ['Cookies and browser storage', 'Rico uses browser storage for features such as language preferences and a session cookie to keep you signed in. Analytics, advertising pixels and external embedded content are planned for launch. Tracking and other technologies that require consent will only activate after you choose. You can decline or change your choice later. The final notice will list the technologies, providers, purposes and retention periods for each domain.'],
      ['Planned analytics and search services', 'The public website is expected to use Google Analytics for visitor statistics, Google Ads to measure ad performance and Google Tag Manager to manage tags. Analytics and advertising tags will only activate after you consent to the relevant category. These tags will receive no data from your bookkeeping records. Google Search Console and Bing Webmaster Tools are for domain verification and search performance. Google Merchant Center was considered for product listings. Its use depends on offer eligibility.'],
      ['Newsletter', 'The newsletter is optional. Mailchimp is the planned delivery provider. Rico records whether you opt in or out and shares your email address and the required subscription status with Mailchimp. Unsubscribe in Rico or use the unsubscribe link in any newsletter.'],
      ['Recipients, retention and rights', 'The final notice will list recipients or recipient categories, transfers and safeguards, and retention periods or the criteria used. You can email info@groeimetrico.nl to request access, correction or deletion, and where applicable restriction or portability, or to object. You can lodge a complaint with the Dutch Data Protection Authority.'],
    ],
    [
      ['The service', 'Rico is exclusively for businesses based in the Netherlands. The customer manages workspace access, appoints authorised users and reviews financial suggestions.'],
      ['Trial and subscription', 'The trial lasts 30 days. You choose whether to start a paid subscription afterwards. Rico Basis costs €24.95 per month and includes the owner and access for one external accountant with accountant permissions. Start a paid Rico Basis subscription within six months of launch to pay €19.95 per month for the first six months of your subscription. The monthly price then becomes €24.95. Each additional user costs €5 per month. All prices exclude VAT.'],
      ['Cancellation', 'You can cancel monthly. The subscription runs until the next renewal date. Automatic renewal stops on that date. If you choose to stop using Rico earlier in the paid period, there is no refund or pro rata adjustment. This does not affect statutory rights. You have 30 days from the end of the subscription to sign in and export your bookkeeping records. After that period, sign-in for export is unavailable and the account can be closed.'],
      ['Support', 'Support is available at support@groeimetrico.nl and via WhatsApp. Rico normally responds within two business days.'],
    ],
    [
      ['Parties and instructions', 'The business customer is the controller for personal data in its bookkeeping records. Rico follows the customer’s documented instructions to deliver the service, including transferring their bookkeeping records at their request. The final agreement specifies the nature, purpose and duration of processing, data subjects and data categories.'],
      ['Security and suppliers', 'The final annexes must describe security measures in use, authorised subprocessors, processing locations and applicable international transfer safeguards, including confidentiality and notice of subprocessor changes.'],
      ['Assistance, audits and termination', 'The final agreement covers assistance with data subject rights, security incidents, impact assessments and audits. Customers have 30 days after the subscription ends to export their records. The final agreement also addresses subsequent deletion, including copies, backups and applicable legal retention obligations.'],
    ],
    [
      ['Workspace access', 'Rico uses two-step verification at sign-in. Workspace owners can manage access for colleagues and advisers. Keep passwords, verification codes and integration credentials out of email.'],
      ['Storage and recovery', 'Rico tests workspace access isolation and recovery with test data. A final description of hosting, backups, recovery and processors will follow verification of the production setup.'],
      ['Report a vulnerability', 'Email info@groeimetrico.nl with Security report as the subject. Describe the feature and what you observed. Ask for a secure channel before sharing sensitive records or files.'],
    ],
    [
      ['Taking your data with you', 'Rico provides exports for accounting data and files. Available formats vary by module. Verify which records and original attachments an export contains and retain a readable copy for your business records.'],
      ['Cancellation and account closure', 'The subscription runs until the next renewal date after cancellation. From the end of the subscription you can sign in for 30 days to export your bookkeeping records. After that period, access ends and the account can be closed. Retention periods for records and backup copies are documented separately.'],
      ['Switching assistance', 'Email info@groeimetrico.nl for help with data transfer or export-format limitations.'],
    ],
  ],
};
const trial = {
  nl: [
    ['Rico Sandbox-voorwaarden', 'Versie sandbox-1', 'Deze versie is uitsluitend bedoeld voor de test van het akkoordscherm. Het proefabonnement gebruikt fictieve gegevens, heeft geen prijs of betaalverplichting en vormt geen commercieel abonnement. Het akkoord wordt opgeslagen in de testomgeving.'],
    ['Rico Sandbox-verwerkersovereenkomst', 'Versie sandbox-1', 'Deze versie test uitsluitend het vastleggen van het akkoord op een afzonderlijke documentversie. Gebruik fictieve gegevens. Voor verwerking van een echte klantadministratie sluiten partijen de toepasselijke definitieve verwerkersovereenkomst af.'],
  ],
  en: [
    ['Rico Sandbox terms', 'Version sandbox-1', 'This version is for testing the acceptance screen. The test subscription uses fictional data, creates no payment obligation and does not start a commercial subscription. Acceptance is recorded in the test environment.'],
    ['Rico Sandbox data processing agreement', 'Version sandbox-1', 'This version only tests acceptance of a separate document version. Use fictional data. Before processing real customer bookkeeping records, the parties must enter into the applicable final data processing agreement.'],
  ],
};
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const write = (path, value) => {
  const target = join(output, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, value);
};
for (const lang of ['nl', 'en']) {
  const en = lang === 'en';
  for (const [index, route] of routes.entries()) {
    const title = names[lang][index];
    const slug = route + (en ? '/en' : '');
    const root = '../'.repeat(slug.split('/').length);
    const other = en ? '../' : './en/';
    const related = routes.map((item, n) => `<a href="${root}${item}/${en ? 'en/' : ''}"${n === index ? ' aria-current="page"' : ''}>${escape(names[lang][n])}</a>`).join('');
    const frame = (heading, base, body, langLink, relatedLinks) => `<!doctype html>
<html lang="${lang}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, follow">
<title>${escape(heading)} | Rico</title><link rel="icon" href="${base}rico-favicon.svg"><link rel="stylesheet" href="${base}legal.css"></head>
<body><a class="skip" href="#content">${en ? 'Skip to content' : 'Naar inhoud'}</a>
<header class="shell"><a href="${base}"><img src="${base}rico-logo.svg" width="112" height="40" alt="Rico"></a><a href="${langLink}" hreflang="${en ? 'nl' : 'en'}" lang="${en ? 'nl' : 'en'}">${en ? 'Nederlands' : 'English'}</a></header>
<main id="content" class="shell"><article><h1>${escape(heading)}</h1>${body}</article></main>
<footer class="shell"><nav aria-label="${en ? 'Company information' : 'Bedrijfsinformatie'}">${relatedLinks}</nav></footer></body></html>\n`;
    const paragraphs = pages[lang][index].map(([heading, paragraph]) => `<section><h2>${escape(heading)}</h2><p>${escape(paragraph)}</p></section>`).join('');
    const notice = `<p class="notice">${en ? 'Draft for review. This version is not used to conclude a commercial subscription.' : 'Concept ter beoordeling. Deze versie wordt niet gebruikt om een commercieel abonnement af te sluiten.'}</p>`;
    const sandboxLink = (index === 2 || index === 3) ? `<p><a href="${en ? '../' : './'}sandbox-1/${en ? 'en/' : ''}">${en ? 'View the Sandbox test version' : 'Bekijk de Sandbox-testversie'}</a></p>` : '';
    write(slug + '/index.html', frame(title, root, notice + paragraphs + sandboxLink, other, related));
    if (index !== 2 && index !== 3) continue;
    const [heading, version, terms] = trial[lang][index - 2];
    const doc = route + '/sandbox-1/' + (en ? 'en/' : '');
    const base = '../'.repeat(doc.trimEnd().split('/').length - 1);
    const content = `${heading}\n${version}\n\n${terms}\n`;
    write(doc + 'document.txt', content);
    write(doc + 'index.html', frame(heading, base,
      `<p class="notice">${escape(version)}</p><p>${escape(terms)}</p><p><a href="document.txt" download>${en ? 'Download this version' : 'Download deze versie'}</a></p>`,
      other, `<a href="${en ? '../../en/' : '../'}">${escape(title)}</a>`));
    console.log(route, lang, createHash('sha256').update(content).digest('hex'));
  }
}
