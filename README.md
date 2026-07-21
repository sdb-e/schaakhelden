# Schaakhelden 🏰

Een vrolijk schaakpuzzelspel voor op de tablet. Broertje geeft aanmoediging in
kindertaal, en de puzzels komen uit de echte (gratis) Lichess-puzzeldatabase —
van heel makkelijk tot best pittig.

## Starten

```
node server.js
```

Open daarna op deze pc: `http://localhost:8123`
Op de tablet (zelfde wifi): het `http://192.168.x.x:8123`-adres dat de server laat zien.

Tip voor de tablet: open de link in de browser en kies "Toevoegen aan
beginscherm" — dan start het als een app, beeldvullend.

## Namen aanpassen

In `js/config.js` staan de namen van de kinderen (speler + hulpje).

## Levels

| Level | Wat oefent ze? |
|---|---|
| 😋 Hapjes pakken | Een stuk slaan dat niet verdedigd is |
| 👑 Mat in één | Schaakmat geven in één zet (makkelijk) |
| 🍴 Vorkjes prikken | Twee stukken tegelijk aanvallen |
| 🦸 Mat in één — pro | Schaakmat in één zet (moeilijker) |
| 🛟 Stukken redden | Verdedigen en stukken in veiligheid brengen |
| 🏆 Mat in twee | Twee zetten vooruitdenken |

Voortgang (sterren) wordt per apparaat bewaard in de browser (localStorage).

## Nieuwe of andere puzzels kiezen

1. Download `lichess_db_puzzle.csv.zst` van https://database.lichess.org (CC0).
2. Pas eventueel de levels aan in `tools/extract-puzzles.mjs` (thema's, rating, aantal).
3. Draai: `node tools/extract-puzzles.mjs <pad-naar-csv.zst>`
4. Controleer: `node tools/check-puzzles.mjs`

## Mappen

- `index.html`, `css/`, `js/` — het spel zelf (geen build-stap nodig)
- `js/puzzles.js` — de gegenereerde puzzelset
- `js/config.js` — namen van de kinderen
- `tools/` — scripts om puzzels te kiezen en te controleren
- `server.js` — mini-webserver voor het thuisnetwerk
