# Mental Athletics: starten met Claude Code

## 1. Eenmalig installeren

1. **Node.js:** installeer de LTS-versie van nodejs.org.
2. **Claude Code:** volg de installatie op docs.anthropic.com (zoek op "Claude Code").
3. **Deze map:** pak de zip uit, bijvoorbeeld in `Documenten/mental-athletics`.

## 2. De map openen in Claude Code

Open een terminal in de map en typ `claude`. Claude leest automatisch `CLAUDE.md` en kent dan het hele project. Je kunt bijvoorbeeld zeggen:

- "Installeer alles en start de app lokaal"
- "Bouw de videospeler uit het stappenplan"
- "Zet de app live"

## 3. Koppelen aan Cloudflare (gratis)

1. `npm install`
2. `npx wrangler login` (er opent een browser, log in bij Cloudflare).
3. `npm run deploy`

Je hebt geen KV, database of betaald plan nodig. De app staat daarna op `mental-athletics.<jouw-naam>.workers.dev`.

Had je eerder een KV-namespace `ma-journeys`? Die wordt niet meer gebruikt. Verwijder hem in het dashboard (Storage & Databases, KV), zodat er geen oude reizen op de server blijven staan.

## 4. GitHub (aanrader)

1. Maak een (privé) repository aan op github.com, bijvoorbeeld `mental-athletics`.
2. Vraag Claude Code: "Zet dit project in mijn GitHub-repository `mental-athletics`".
3. Optioneel: koppel in Cloudflare (Worker → Settings → Builds) de repository. Elke push gaat dan automatisch live.

## Dagelijks gebruik

| Wat | Commando |
|---|---|
| Lokaal bekijken | `npm run dev` en open http://localhost:8787 |
| Testen | `npm test` |
| Live zetten | `npm run deploy` |

Inhoud aanpassen (werelden, opdrachten, vragen) doe je in `public/js/content.js`.
