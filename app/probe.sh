#!/bin/bash
# Probelauf auf dem virtuellen Handy: aufzeichnen, Bildschirm aus, sieben Minuten weiterlaufen, nachsehen
A=de.athletesplace.app; O=$GITHUB_WORKSPACE/pruefung; mkdir -p "$O"; L="$O/log.txt"
a(){ timeout 40 adb "$@"; }
z(){ echo "[$(date +%T)] $*" >> "$L"; }
z start; timeout 200 adb install -r "$GITHUB_WORKSPACE/probe.apk" >> "$L" 2>&1; z installiert
for p in ACCESS_FINE_LOCATION ACCESS_COARSE_LOCATION POST_NOTIFICATIONS; do a shell pm grant $A android.permission.$p >> "$L" 2>&1; done
[ "$WV" = 1 ] && a shell "echo '_ --disable-gpu --disable-gpu-compositing' > /data/local/tmp/webview-command-line"
(timeout 1100 adb logcat -v time > /tmp/lc.txt 2>/dev/null &)
a emu geo fix 10.225 50.045 220 >> "$L" 2>&1; a shell monkey -p $A -c android.intent.category.LAUNCHER 1 >> "$L" 2>&1; sleep 45
n=0; lauf(){ e=$((SECONDS+$1)); while [ $SECONDS -lt $e ]; do n=$((n+1)); timeout 10 adb emu geo fix $(python3 -c "print(round(10.225+$n*0.00009,6), round(50.045+$n*0.00002,6))") 220 >/dev/null 2>&1; sleep 2; done; z "Punkte gesendet: $n"; }
a exec-out screencap -p > "$O/0_start.png"; if [ -z "$(a shell pidof $A)" ]; then z "APP LAEUFT NICHT"; adb devices >> "$L"; grep -E "F/DEBUG|F/libc|FATAL|chromium|$A|E/AndroidRuntime" /tmp/lc.txt | cut -c1-260 | head -120 >> "$L"; tail -30 /tmp/lc.txt | cut -c1-200 > "$O/ende.txt"; pkill -f crashpad_handler; exit 0; fi
lauf 50; a exec-out screencap -p > "$O/1_an.png"
a shell input keyevent 223; z "BILDSCHIRM AUS"; lauf 420; a shell dumpsys power | grep -E "mWakefulness=" >> "$L"
a shell dumpsys activity services $A | grep -E "isForeground|ServiceRecord" >> "$L"
a shell input keyevent 224; a shell wm dismiss-keyguard; sleep 8; a exec-out screencap -p > "$O/2_danach.png"; z "BILDSCHIRM AN"
adb devices >> "$L"
grep -E "PROBE \{|E/AndroidRuntime|BackgroundGeo|FATAL|F/DEBUG.*(Abort|signal|>>>)|chromium.*rror|$A.*died" /tmp/lc.txt | cut -c1-260 | tail -400 >> "$L"; tail -60 /tmp/lc.txt | cut -c1-200 > "$O/ende.txt"
pkill -f crashpad_handler; exit 0
