# Wichtel-Schnitzeljagd 🍺😇😈

## 1. Hinweise eintragen
`config.source.json` bearbeiten (Hinweise, Codewörter, Gutschein-Versteck, `baseUrl`).
Codewörter: nur A–Z, 0–9, `-`, `.` (Groß-/Kleinschreibung egal).

## 2. Bauen
```
npm install      # einmalig
node build.mjs
```
Erzeugt `data.js` (verschlüsselt) und `print/` (QR-Sticker + Barcodes).

## 3. Auf GitHub Pages veröffentlichen
1. Auf github.com ein **öffentliches** Repo `wichteln` anlegen.
2. Hochladen (config.source.json und print/ werden durch .gitignore ausgeschlossen):
   ```
   git init && git add . && git commit -m "Wichteln"
   git branch -M main
   git remote add origin https://github.com/DEIN-NAME/wichteln.git
   git push -u origin main
   ```
3. Repo → Settings → Pages → Source: „Deploy from a branch“, Branch `main` / `root` → Save.
4. Nach ca. 1 Minute: `https://DEIN-NAME.github.io/wichteln/`
5. Diese URL als `baseUrl` in `config.source.json` eintragen, `node build.mjs` erneut, und `data.js` nochmal pushen.

## 4. Drucken
`print/barcodes.html` im Browser öffnen → drucken. QR auf die Flasche, Barcodes an die Verstecke
(die graue „Versteck“-Zeile vorher abschneiden).

## Testen / Zurücksetzen
Seite mit `?reset` am Ende aufrufen → Fortschritt auf diesem Handy wird gelöscht.
Wichtig: Nach deinem eigenen Test auf dem Handy des Beschenkten nichts tun – der Fortschritt wird pro Gerät gespeichert.
