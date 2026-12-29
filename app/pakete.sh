#!/bin/bash
set -e
python3 -c "import PIL" 2>/dev/null || pip3 install pillow --break-system-packages -q
npm install --no-audit --no-fund --legacy-peer-deps
npm install --no-audit --no-fund --legacy-peer-deps @capacitor-community/background-geolocation@latest
npx cap add "$1"; python3 anpassen.py; npx cap sync "$1"; npx cap ls
