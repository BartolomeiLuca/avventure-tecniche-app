#!/bin/sh
# Cambia la versione dei file: i browser scaricano subito il codice nuovo invece di quello in cache.
V=$(date +%Y%m%d%H%M)
sed -i -E "s/\?v=[0-9a-z]+/?v=$V/g" index.html js/app.js js/corso.js
echo "versione $V"
