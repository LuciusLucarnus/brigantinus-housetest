# Brigantinus Häusertest

Fan-Quiz-Remake des „Brigantinus Häuser-test“ von M4lyk4 (testedich.de) für Fans des Brigantinus-Projekts von Asa Junix. Die Welt, die Häuser und die Wappentiere stammen aus dem [Brigantinus-Wiki](https://brigantinus.wordpress.com).

Die App ist ein eigenständiges Vite-Projekt mit Vanilla JavaScript und Three.js. Sie hat keine Datenschutz- oder Anmeldelogik und speichert nur optional das letzte Ergebnis im lokalen Speicher des Browsers.

## Start

Voraussetzung: Node.js 20 oder neuer.

```bash
npm install
npm run dev
```

Der Dev-Server läuft auf `http://localhost:3000`. Für einen Produktions-Export:

```bash
npm run build
npm run preview
```

Der Export landet in `dist/` und kann als statische Seite ausgeliefert werden. `npm test` prüft Inhalt, Tippfehler-Korrekturen, Wertung und Gleichstandsfälle.

## Aufbau

```
index.html                 Einstiegspunkt und Meta-Angaben
public/crests/              Platzhalter-Wappen (SVG), je Haus eine Datei
public/favicon.svg          Favicon
src/main.js                 Oberfläche, Fragen, Songs, Ergebnis, Teilen
src/data.js                 Intro, 16 Fragen, 5 Häuser, Tipps
src/scoring.js              Wertung und Gleichstandsregel
src/itunes.js               iTunes-Suche nach 30-Sekunden-Hörproben
src/audio.js                Klänge per Web Audio, abschaltbar
src/share.js                Ergebnis-Text und teilbares Bild (Canvas)
src/style.css               Gestaltung, responsive Layouts, Bewegung
src/three/engine.js         WebGL-Engine, Kamera, Übergänge, Partikel
src/three/helpers.js        Materialien, Lichter, Texturen, Geometrie
src/three/creatures.js      Donnervogel, Wolpertinger, Nachtmahr, Irrlicht, Heinzelmännchen
src/three/finale.js         Roben-Zuteilung und Wappentier
src/three/scene-island-storm.js   Insel, Sturm und Turmzimmer
src/three/scene-wildnis-tiefe.js  Wildnis und Tiefe
src/three/scene-geist-zuenfte.js  Geist und Zünfte
tests/                      Inhalts- und Wertungstests
worker.js, freebuff-site.json     Auslieferung über Freebuff Sites
```

## Wappen austauschen

Die Platzhalter liegen in `public/crests/`:

- `Crest-Sturm.svg`
- `Crest-Wildnis.svg`
- `Crest-Tiefe.svg`
- `Crest-Geist.svg`
- `Crest-Zuenfte.svg`

Ein echtes Wappen einfach unter demselben Namen in `public/crests/` ablegen und die alte Datei löschen. Alternativ eine der Endungen `.png`, `.webp`, `.jpg` oder `.jpeg` verwenden, zum Beispiel `Crest-Sturm.png`; die App probiert die Endungen in dieser Reihenfolge und nimmt die erste, die geladen wird. Das Wappen erscheint im Ergebnis, im Teilen-Bild und als Favicon-Ersatz im Finale. Die Dateinamen bleiben gleich, weitere Code-Änderungen sind nicht nötig. Für ein gutes Ergebnis im Teilen-Bild eine quadratische Vorlage mit mindestens 600 × 600 Pixeln verwenden; SVG wird empfohlen.

## Daten und Regeln

- 16 Fragen mit je 5 Antworten, keine Zusatzfrage. Der Hinweis unter jeder Frage bleibt wortgleich.
- Antwort 1 zählt für das Haus des Sturms, 2 für die Wildnis, 3 für die Tiefe, 4 für den Geist und 5 für die Zünfte. Das Haus mit den meisten Stimmen gewinnt. Bei Gleichstand entscheidet die letzte Antwort, sofern sie einem punktgleichen Haus gilt; sonst das in der Reihenfolge erste Haus. Das Haus der Nebel steht nicht zur Wahl.
- Frage 4 spielt 10 Songs. Die Hörproben kommen aus der iTunes Search API; wenn die Suche scheitert, führen Links zu Apple Music und Spotify.
- Klänge sind standardmäßig aus und starten erst nach einer Nutzeraktion. Die Einstellung bleibt lokal gespeichert.

## Tasten und Bedienung

Die Antworten sind große Schaltflächen mit mindestens 44 Pixeln Zielhöhe. Tastatur: Tab wechselt den Fokus, Enter oder Leertaste wählt. Bei reduzierter Bewegung (`prefers-reduced-motion`) werden Übergänge und Partikel deutlich zurückgefahren.

## Herkunft

Quiz-Idee und Fragetexte: M4lyk4, „Brigantinus Häuser-test“, testedich.de. Welt, Häuser, Gründer, Farben, Wappentiere und Gemeinschaftsräume: Asa Junix, Brigantinus. Dieses Remake ist ein nicht-kommerzielles Fan-Projekt.
