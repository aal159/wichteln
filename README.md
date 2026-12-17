# Wichteln: Brav oder nicht brav? 🎅😇😈

Ablauf: PIN → „Warst du brav?“ → Wahrheitsserum (alkoholfreies Bier) → „Wirklich brav?“ → Geschenk.
Wer nicht brav war oder das Serum verweigert, landet beim Krampus, muss die Quizfragen vom Weihnachtsmann beantworten und bekommt danach das Geschenk.

## 1. Texte und Quizfragen eintragen
`config.source.json` bearbeiten (PIN, Geschenk-Texte, Quiz, `baseUrl`).
Beim Quiz ist die **erste** Antwort immer die richtige, gemischt wird automatisch.

## 2. Bauen
```
npm install      # einmalig
node build.mjs
```
Erzeugt `data.js` (verschlüsselt) und `print/` (QR-Sticker für die Flasche).

## 3. Auf GitHub Pages veröffentlichen
1. Auf github.com ein **öffentliches** Repo `wichteln` anlegen.
2. Hochladen (config.*.json und print/ werden durch .gitignore ausgeschlossen):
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
`print/barcodes.html` im Browser öffnen → drucken. QR auf die Flasche kleben.

## Testen / Zurücksetzen
Seite mit `?reset` am Ende aufrufen → Fortschritt auf diesem Handy wird gelöscht.
Wichtig: Nach deinem eigenen Test auf dem Handy des Beschenkten nichts tun – der Fortschritt wird pro Gerät gespeichert.
