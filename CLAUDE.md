# Mental Athletics

Een fysiek en mentaal ontwikkeltraject van zes maanden als webapp. Ontwikkeld door Rafael Pilecki (personal trainer, De Powerment Studio, Amersfoort) en Jeroen Bas (coach en therapeut). Eerdere namen: "Kompas naar Jezelf", "Fundament". Alle tekst in de app is Nederlands.

Doel: de nummer-1-app in zijn soort. Gebruiksvriendelijk, overzichtelijk, met een wow-factor, en zo opgezet dat mensen graag terugkomen. Dat laatste bereik je met een ritueel waar je naar uitkijkt, niet met schuldgevoel of druk.

## Stack

- **Cloudflare Workers, alleen static assets.** `public/` is de hele app. Er is geen Worker-code, geen KV en geen database. Past ruim in het gratis plan.
- **Alles blijft op het apparaat** (`localStorage`). Er gaat niets naar een server, dus wij verwerken geen persoonsgegevens. Dat is een bewuste keuze: houd het zo.
- **Geen login, geen framework, geen build-stap.** Gewone HTML, CSS en JS. Lettertypes staan zelf in `public/fonts/` (niet via Google Fonts).
- **Geen externe verzoeken.** De Content-Security-Policy in `public/_headers` staat alleen `'self'` toe. Voeg geen analytics, CDN's of embeds van derden toe.

## Commando's

- `npm run dev` start lokaal op http://localhost:8787.
- `npm test` draait de tests (`tests/*.test.mjs`, met node:test), nu voor het agendabestand.
- `npm run deploy` zet de app live op Cloudflare.

## Structuur

- `public/index.html`: de HTML-structuur (opening-overlay, cosmos-canvas, paneel met tabs).
- `public/css/app.css`: alle stijlen. Bovenaan staat een ontwerpcommentaar met VOICE, IDEA en de rest van de ontwerpkeuzes.
- `public/js/content.js`: **alle inhoud**: werelden, opdrachten per route, reflectievragen, stemmingen, openingszinnen en zinsbeginnetjes. Inhoud pas je hier aan, niet in `app.js`.
- `public/js/app.js`: de app-logica in één `{ }`-blok. Bevat de status, de lokale opslag, het reisbestand (bewaren en terugzetten), de views (Vandaag, Reis, Logboek, Inzicht), het geluid, het canvas en de opening.
- `public/js/agenda.js`: maakt het agendabestand (`planDates`, `buildIcs`) in de browser.
- `public/fonts/`: Geist en Instrument Serif (woff2, SIL Open Font License).
- `public/sw.js`: de service worker (eerst netwerk, daarna cache). **Verhoog de cachenaam `C` bij grote wijzigingen.**
- `public/manifest.webmanifest`, `public/*.png`: maken de app installeerbaar.
- `public/_headers`: security-headers, waaronder een strikte Content-Security-Policy.

## Ontwerpsysteem

- **Idee:** een reislogboek. Zes werelden (planeten) draaien om een zwart gat in Interstellar-stijl. Elke sessie is een stap naar buiten.
- **Kleuren:** grond `#05070d`, tekst `#eee8dc` (perkament), gedempt `#9ca1ab`, goud `#e9c27d` alleen voor voltooiing (zegel, sterren, ademring). `--acc` volgt de kleur van de huidige wereld: `#8fb8e8`, `#e3c88f`, `#7fd1c0`, `#e59aae`, `#f0a65e`, `#f2eee6`.
- **Typografie:** Instrument Serif voor titels, vragen en de eigen woorden van de gebruiker. Geist voor alles wat je bedient.
- **Regels:** één hoofdactie per scherm, knoppen minimaal 44px, eerst voor de telefoon (onderin tabs onder 900px). Geen emoji-iconen, geen uitroeptekens in de interface en geen schuldgevoel in teksten. `prefers-reduced-motion` respecteren.
- **Signature momenten:** startscherm "Binnenkomen" (ontgrendelt het geluid), een warp door sterren en nevels, de ademring (rust 4-4 of box 4-4-4-4) met een fase-boog en trilling, een check-in die het heelal kleurt, de duik naar het zwarte gat, een gouden vonk van het zwarte gat naar de planeet na het opslaan, een sterrenspoor (één ster per sessie rond de planeet), een warp bij een nieuwe week of wereld, en het zegel met klankje.

## Terugkeer-mechanismen (bewust ontworpen)

1. **Aanleiding:** agendabestand (`.ics`, ma/wo/vr op een gekozen tijd) met de vraag van die dag erin. De app maakt het zelf. De UID hangt aan de datum, dus opnieuw importeren werkt de afspraken bij.
2. **Kleine actie:** de kernversie van 2 minuten (`mini: true`, telt mee).
3. **Onverwachte beloning:** ceremonies per sessie, week en wereld, inzichten die pas na een paar sessies openen, en "Toen en nu".
4. **Investering:** de eigen woorden in het logboek en het sterrenspoor.
5. **Ritme:** weken met drie sessies, geen dagelijkse streak.
6. **Elke sessie eindigt met de vraag om mee te nemen** naar de volgende sessie.

## Datamodel (state `S`)

`name, route ('bank'|'actief'), mod (0-5), week (1-4), tab, sel, flow{ "m-w-dag": {step, eff, calm, text, mini} }, log[{id, mod, week, day, date, eff, calm, mood, mini, text}], checkins[{date, mood}], seen, sound, rem{time}, remAsked, installAsked, backupAt, backupN, backupSkip, updatedAt`.
Dit staat alleen in `localStorage` onder `ma-v3`. Bewaren en verhuizen gaat met een reisbestand: `{app:'mental-athletics', versie:1, bewaard, state}` als `.json`. Bij Inzicht staan "Reis bewaren als bestand" en "Reis terugzetten". Na elke 6 sessies zonder reisbestand vraagt de ceremonie er vriendelijk om.

## Privacy

Reflecties zijn gevoelige persoonlijke gegevens. Daarom verlaten ze het apparaat nooit, behalve in het reisbestand dat de gebruiker zelf maakt. Voeg geen server-opslag, analytics, tracking of diensten van derden toe: dan valt de app onder de AVG. De agenda bevat alleen programma-inhoud. Zie `PRIVACY.md`.
Let op: Safari kan websitegegevens wissen na 7 dagen zonder bezoek. Op het beginscherm geïnstalleerde apps vallen daar niet onder. Daarom vraagt de app om installatie en om een reisbestand.

## Stappenplan (volgende stappen)

1. **Videospeler** in dezelfde sfeer: volledig scherm, daarna een overgang naar de opdracht. Per dag in `content.js`: `video: { src, poster, duur }`, gehost via Cloudflare R2 (10 GB gratis, geen kosten voor dataverkeer). Cloudflare Stream kost geld. Pas de `media-src` in `_headers` aan als de video's op een eigen R2-domein staan.
2. **Definitieve inhoud** met Jeroen: opdrachten en vragen per week. Nu herhalen de vier weken van een wereld dezelfde drie sessies, dus de inhoud moet per week variëren.
3. **Planeetlanding:** een welkomstfilm per wereld.
4. **Sterrenbeeld en reisrapport** ("Wrapped") aan het einde, deelbaar.
5. **Testgroep** van 10 personen. Meet activatie (eerste sessie), sessies per week en retentie na 4 weken.
6. **Later:** betalen (Mollie of LearnWorlds; laat die partij de klantgegevens beheren), live groepssessies en pushmeldingen. Accounts of synchronisatie brengen de AVG terug: bespreek dat eerst.

## Werkafspraken

- Test elke wijziging lokaal (`npm run dev`), op telefoonbreedte (390px) en op laptopbreedte.
- Houd `app.js` één blok zonder fouten. Eén scriptfout maakt het hele scherm zwart.
- Schrijf teksten warm, kort en zonder jargon. Spreek de gebruiker aan met "je".
