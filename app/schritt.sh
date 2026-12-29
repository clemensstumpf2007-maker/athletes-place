#!/bin/bash
# Führt einen Schritt aus und zeigt bei einem Fehler die letzten Zeilen als Hinweis an
"$@" > /tmp/schritt.log 2>&1 && exit 0
c=$?; echo "::error::Schritt $1 $2 $3: $(grep -iE 'err|wrong|not found|could not|fail' /tmp/schritt.log | grep -v '^$' | head -12 | cut -c1-260 | tr '\n' '|' )"; echo "::error::$(tail -12 /tmp/schritt.log | cut -c1-260 | tr '\n' '|')"; exit $c
