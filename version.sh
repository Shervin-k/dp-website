#!/bin/sh
# Vor jedem Veroeffentlichen ausfuehren: baut alle Seiten neu und haengt an alle CSS- und JS-Dateien eine neue Versionsnummer,
# damit Browser nie alte und neue Dateien mischen.
cd "$(dirname "$0")" || exit 1
node bauen.js | tail -1
V=$(date +%Y%m%d%H%M%S)
for f in *.html interview/*.html; do
  [ -f "$f" ] || continue
  sed -E "s#(src|href)=\"((/|\.\./)?(js|css)/[^\"?]+|gaeste\.js)(\?v=[0-9]+)?\"#\1=\"\2?v=$V\"#g" "$f" > "$f.neu" && mv "$f.neu" "$f"
done
echo "Version $V"
