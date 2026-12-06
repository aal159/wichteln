#!/bin/zsh
# Doppelklick im Finder: Hinweise verschlüsseln, Druckvorlage erneuern und online stellen.
cd "$(dirname "$0")" || exit 1
node build.mjs || { echo "\n❌ Fehler in config.source.json – bitte prüfen."; read -k1; exit 1; }
git add data.js
if git diff --cached --quiet; then echo "Keine Änderungen."; else
  git commit -q -m "Hinweise aktualisiert" && git push -q && echo "\n✅ Hochgeladen – in ca. 1 Minute online: https://aal159.github.io/wichteln/"
fi
open print/barcodes.html
echo "\n(Taste drücken zum Schließen)"; read -k1
