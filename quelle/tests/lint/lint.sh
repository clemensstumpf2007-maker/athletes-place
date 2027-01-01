#!/bin/bash
# Prüft alle Teile zusammen auf unbekannte Namen, Doppelte und Unbenutztes. Aufruf: bash tests/lint/lint.sh
D="$(cd "$(dirname "$0")/../.." && pwd)"; T=$(mktemp -d); cp "$D/tests/lint/eslint.config.mjs" $T/; cd "$D"
for f in $(grep -o 'script src="[^"]*"' index.html | cut -d'"' -f2); do echo "//@@ $f"; cat "$f"; echo; done > $T/alles.js
node --check $T/alles.js || exit 1; cd $T; node /opt/node-tools/node_modules/eslint/bin/eslint.js alles.js -f json > l.json; python3 - <<'P'
import json
d=json.load(open('l.json'))[0]['messages'];s=open('alles.js').read().split('\n')
def ort(l):
    n=l
    while n>0 and not s[n-1].startswith('//@@'):n-=1
    return s[n-1][5:]+':'+str(l-n)
for m in d:print(m['ruleId'],ort(m['line']),m['message'][:150])
P
