#!/bin/bash
# Probelauf auf dem virtuellen Handy: aufzeichnen, Bildschirm aus, sieben Minuten weiterlaufen, nachsehen
A=de.athletesplace.app; O=$GITHUB_WORKSPACE/pruefung; mkdir -p "$O"
adb install -r "$GITHUB_WORKSPACE/probe.apk"
for p in ACCESS_FINE_LOCATION ACCESS_COARSE_LOCATION POST_NOTIFICATIONS; do adb shell pm grant $A android.permission.$p || true; done
adb logcat -c; adb emu geo fix 10.225 50.045 220; adb shell monkey -p $A -c android.intent.category.LAUNCHER 1; sleep 35
n=0; lauf(){ for i in $(seq 1 $1); do n=$((n+1)); adb emu geo fix $(python3 -c "print(round(10.225+$n*0.00009,6), round(50.045+$n*0.00002,6))") 220 >/dev/null; sleep 2; done; }
lauf 20; adb exec-out screencap -p > "$O/1_an.png"
adb shell input keyevent 223; echo "BILDSCHIRM AUS" >> "$O/log.txt"; lauf 210; adb shell dumpsys power | grep -E "mWakefulness=" >> "$O/log.txt"
adb shell input keyevent 224; adb shell wm dismiss-keyguard; sleep 6; adb exec-out screencap -p > "$O/2_danach.png"
adb logcat -d | grep -E "PROBE|AndroidRuntime|BackgroundGeolocation" | cut -c1-260 >> "$O/log.txt"
adb shell dumpsys activity services $A | grep -E "isForeground|ServiceRecord" >> "$O/log.txt" || true
