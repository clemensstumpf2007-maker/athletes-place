"""Symbole, Rechte und Texte in die frisch erzeugten App-Projekte einsetzen."""
import glob, os, plistlib, re, sys
from PIL import Image
def bild(quelle, ziel):
    z = Image.open(ziel).size; q = Image.open(quelle).convert('RGBA'); k = max(z[0] / q.width, z[1] / q.height)
    q = q.resize((round(q.width * k), round(q.height * k)), Image.LANCZOS); x, y = (q.width - z[0]) // 2, (q.height - z[1]) // 2
    q.crop((x, y, x + z[0], y + z[1])).save(ziel)
if os.path.isdir('android'):
    r = 'android/app/src/main/'
    for f in glob.glob(r + 'res/mipmap-*/*.png'): bild('bild/vorne.png' if 'foreground' in f else 'bild/icon-1024.png', f)
    for f in glob.glob(r + 'res/drawable*/splash.png'): bild('bild/start.png', f)
    for f in glob.glob(r + 'res/values/ic_launcher_background.xml'):
        s = open(f).read(); open(f, 'w').write(re.sub(r'#[0-9A-Fa-f]{6,8}', '#0B0C0C', s))
    f = r + 'AndroidManifest.xml'; s = open(f).read()
    p = ''.join(f'    <uses-permission android:name="android.permission.{x}" />\n' for x in ('ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_LOCATION', 'POST_NOTIFICATIONS', 'WAKE_LOCK') if f'permission.{x}"' not in s)
    s = s.replace('</manifest>', p + '    <uses-feature android:name="android.hardware.location.gps" android:required="false" />\n</manifest>'); open(f, 'w').write(s)
    f = r + 'res/values/strings.xml'; s = open(f).read()
    s = s.replace('</resources>', '    <string name="capacitor_background_geolocation_notification_channel_name">Aufzeichnung</string>\n    <string name="capacitor_background_geolocation_notification_color">#FF2E63</string>\n</resources>'); open(f, 'w').write(s)
    f = r + 'res/values/styles.xml'; s = open(f).read(); d = ''.join(f'<item name="android:{x}">#0B0C0C</item>' for x in ('windowBackground', 'statusBarColor', 'navigationBarColor'))
    s, z = re.subn(r'(<style name="AppTheme.NoActionBar"[^>]*>)', r'\1' + d, s); assert z == 1, 'styles.xml'; open(f, 'w').write(s)
    f = 'android/app/build.gradle'; s = open(f).read(); n = os.environ.get('GITHUB_RUN_NUMBER', '1')
    s = re.sub(r'versionCode \d+', 'versionCode ' + n, s); s = re.sub(r'versionName "[^"]+"', f'versionName "1.{n}"', s); open(f, 'w').write(s)
if os.path.isdir('ios'):
    for f in glob.glob('ios/App/App/Assets.xcassets/AppIcon.appiconset/*.png'):
        Image.open('bild/icon-1024.png').convert('RGB').resize(Image.open(f).size, Image.LANCZOS).save(f)
    for f in glob.glob('ios/App/App/Assets.xcassets/Splash.imageset/*.png'): bild('bild/start.png', f)
    f = 'ios/App/App/Info.plist'; d = plistlib.load(open(f, 'rb'))
    d.update(CFBundleDisplayName='Athletes Place', CFBundleDevelopmentRegion='de', UIBackgroundModes=['location'], WKAppBoundDomains=['clemensstumpf2007-maker.github.io'], UIUserInterfaceStyle='Dark',
             NSLocationWhenInUseUsageDescription='Damit die App deine Strecke aufzeichnet und dir Sportorte in deiner Nähe zeigt.',
             NSLocationAlwaysAndWhenInUseUsageDescription='Damit deine Strecke auch bei gesperrtem Handy weiter aufgezeichnet wird.',
             NSCameraUsageDescription='Für Fotos und Videos von deinem Training.', NSMicrophoneUsageDescription='Für den Ton in deinen Videos.',
             NSPhotoLibraryUsageDescription='Damit du Bilder für dein Profil und deine Beiträge auswählen kannst.', NSPhotoLibraryAddUsageDescription='Damit du deine Trainingsbilder sichern kannst.')
    plistlib.dump(d, open(f, 'wb'))
