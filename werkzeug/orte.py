"""Sportorte und Ortsnamen aus OpenStreetMap (ODbL) für Athletes Place.
  python3 orte.py land <features.geojsonseq> <Land> <ausgabeordner>   ein Land einlesen
  python3 orte.py fertig <ordner mit teilen> <zielordner>              alles zu Kacheln zusammenbauen"""
import sys, json, math, os, re, glob, unicodedata, datetime
LEI = ['', 'fitness_centre', 'sports_centre', 'sports_hall', 'swimming_pool', 'water_park', 'ice_rink', 'stadium', 'track', 'pitch', 'fitness_station', 'golf_course', 'horse_riding', 'dance', 'swimming_area', 'disc_golf_course', 'bowling_alley', 'winter_sports', 'beach', 'club']
SPO = re.compile(r'climbing|bouldering|surfing|scuba|sailing|rowing|canoe|kitesurfing|windsurfing|skiing|sup\b')
RANG = {'city': 4, 'town': 3, 'village': 2, 'hamlet': 1}

def norm(s):
    s = s.lower().replace('ß', 'ss').replace('ø', 'o').replace('ł', 'l').replace('đ', 'd').replace('æ', 'ae').replace('œ', 'oe').replace('þ', 'th').replace('ð', 'd').replace('ı', 'i')
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in unicodedata.normalize('NFKD', s) if not unicodedata.combining(c)))

def mitte(g):
    x0 = y0 = 1e9; x1 = y1 = -1e9; st = [g['coordinates']]
    while st:
        c = st.pop()
        if not c: continue
        if isinstance(c[0], (int, float)):
            x0 = min(x0, c[0]); x1 = max(x1, c[0]); y0 = min(y0, c[1]); y1 = max(y1, c[1])
        else: st.extend(c)
    return round((y0 + y1) / 2, 5), round((x0 + x1) / 2, 5)

def kennung(i):
    if i[0] != 'a': return i
    n = int(i[1:]); return ('r%d' % (n // 2)) if n % 2 else ('w%d' % (n // 2))

def ort(t):
    l = t.get('leisure', ''); s = t.get('sport', ''); a = t.get('access', '')
    if a in ('private', 'no') or t.get('shop') or t.get('disused') == 'yes' or t.get('abandoned') == 'yes': return None
    if t.get('landuse') == 'winter_sports': l = 'winter_sports'
    elif t.get('natural') == 'beach' and l not in LEI[1:]: l = 'beach'
    elif t.get('club') == 'sport' and l not in LEI[1:]: l = 'club'
    if l == 'swimming_pool' and a not in ('yes', 'public', 'permissive', 'customers'): return None
    if l in ('winter_sports', 'beach', 'club') and not t.get('name'): return None
    if l not in LEI or not l:
        if not SPO.search(s) or t.get('piste:type') or t.get('highway'): return None
        l = ''
    web = t.get('website') or t.get('contact:website') or ''
    return [LEI.index(l), s[:60], t.get('name', '')[:80],
            ' '.join(x for x in (t.get('addr:street', ''), t.get('addr:housenumber', '')) if x)[:70],
            ' '.join(x for x in (t.get('addr:postcode', ''), t.get('addr:city', '')) if x)[:50],
            t.get('opening_hours', '')[:120], web[:140] if web.startswith('http') else '',
            (t.get('charge') or {'no': '-', 'yes': '+'}.get(t.get('fee', ''), ''))[:40], 1 if a == 'customers' else '']

def land(quelle, name, ziel):
    os.makedirs(ziel, exist_ok=True); da = set(); n = m = 0
    k = norm(name)
    with open(quelle, encoding='utf-8') as f, open(f'{ziel}/s_{k}.jsonl', 'w', encoding='utf-8') as S, open(f'{ziel}/p_{k}.jsonl', 'w', encoding='utf-8') as P:
        for z in f:
            z = z.strip('\x1e\n ')
            if not z: continue
            e = json.loads(z); t = e.get('properties') or {}; i = kennung(str(e['id']))
            if i in da or not e.get('geometry'): continue
            r = RANG.get(t.get('place', ''))
            if r and i[0] == 'n' and t.get('name'):
                da.add(i); la, lo = mitte(e['geometry']); nm = t.get('name:de') or t['name']
                if not norm(nm): nm = t.get('int_name') or t.get('name:en') or t['name']
                key = {norm(x)[:40] for q in ('name', 'name:de', 'name:en', 'name:es', 'name:fr', 'name:it', 'int_name', 'alt_name', 'official_name') for x in t.get(q, '').split(';')}
                key = sorted(x for x in key if len(x) > 1)
                if key: P.write(json.dumps([nm[:60], la, lo, r, name, key], ensure_ascii=False) + '\n'); m += 1
                continue
            o = ort(t)
            if not o: continue
            da.add(i); la, lo = mitte(e['geometry'])
            if la > 90 or not la: continue
            o = [i, la, lo] + o
            while o[-1] == '': o.pop()
            S.write(json.dumps(o, ensure_ascii=False, separators=(',', ':')) + '\n'); n += 1
    print(name, n, 'Sportorte,', m, 'Orte', flush=True)

def dist(a, b, c, d): return math.hypot(a - c, (b - d) * math.cos(math.radians(a)))

def uebersicht(zel, P, ziel):
    # Jeder Sportort zählt zum nächsten Dorf oder zur nächsten Stadt. So ist auf jeder Zoomstufe etwas zum Antippen da
    G = {}; Q = [p for p in P if p[3] >= 2]; n = [0] * len(Q)
    for i, p in enumerate(Q): G.setdefault((math.floor(p[1] * 8), math.floor(p[2] * 6)), []).append(i)
    for l in zel.values():
        for o in l:
            a, b = math.floor(o[1] * 8), math.floor(o[2] * 6); d = 9; j = -1
            for w in (1, 3):
                for x in range(a - w, a + w + 1):
                    for y in range(b - w, b + w + 1):
                        for i in G.get((x, y), ()):
                            q = Q[i]; e = dist(o[1], o[2], q[1], q[2]) / (1 + .5 * (q[3] - 2))
                            if e < d: d = e; j = i
                if j >= 0: break
            if j >= 0: n[j] += 1
    A = sorted(([p[0], round(p[1], 4), round(p[2], 4), n[i], p[3]] for i, p in enumerate(Q) if n[i]), key=lambda e: -e[3] * (1, 1.6, 3)[e[4] - 2])
    json.dump(A[:3500], open(ziel + '/u.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    V = {}
    for e in A: V.setdefault((math.floor(e[1] / 2), math.floor(e[2] / 2)), []).append(e)
    for (a, b), l in V.items(): json.dump(l, open(f'{ziel}/v_{a}_{b}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(len(A), 'Orte mit Sport,', len(V), 'Übersichten')
    return ['%d_%d' % k for k in sorted(V)]

G0 = .25  # Kantenlänge einer Kachel in Grad

def fertig(quelle, ziel):
    os.makedirs(ziel, exist_ok=True)
    for f in glob.glob(ziel + '/*.json'): os.remove(f)
    zel = {}; da = set(); nah = set(); n = 0
    for f in sorted(glob.glob(quelle + '/**/s_*.jsonl', recursive=True)):
        for z in open(f, encoding='utf-8'):
            o = json.loads(z)
            if o[0] in da: continue
            da.add(o[0])
            # Mehrere namenlose Plätze derselben Art direkt nebeneinander zählen einmal
            if LEI[o[3]] in ('pitch', 'fitness_station', 'swimming_pool') and not (len(o) > 5 and o[5]):
                q = (round(o[1] / .0008), round(o[2] / .0012), o[4] if len(o) > 4 else '')
                if q in nah: continue
                nah.add(q)
            zel.setdefault((math.floor(o[1] / G0), math.floor(o[2] / G0)), []).append(o); n += 1
    for (a, b), l in zel.items(): json.dump(l, open(f'{ziel}/{a}_{b}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    P = []; da = set()
    for f in sorted(glob.glob(quelle + '/**/p_*.jsonl', recursive=True)):
        for z in open(f, encoding='utf-8'):
            p = json.loads(z); k = (p[0], round(p[1], 3), round(p[2], 3))
            if k not in da: da.add(k); P.append(p)
    G = {}
    for p in P:
        if p[3] >= 3: G.setdefault((math.floor(p[1] * 4), math.floor(p[2] * 4)), []).append(p)
    B = {}
    for p in P:
        a, b = math.floor(p[1] * 4), math.floor(p[2] * 4); c = None
        for w in (1, 3):
            l = [q for i in range(a - w, a + w + 1) for j in range(b - w, b + w + 1) for q in G.get((i, j), ()) if q is not p and q[0] != p[0] and (p[3] < 3 or q[3] > p[3])]
            if l: c = min(l, key=lambda q: dist(p[1], p[2], q[1], q[2])); break
        e = [p[0], p[1], p[2], p[3], p[4], c[0] if c else '']; w = {}
        for k in p[5]: w.setdefault(k[:3], []).append(k)
        for k, v in w.items(): B.setdefault(k, []).append(e + [v])
    for k, l in B.items():
        l.sort(key=lambda e: -e[3]); json.dump(l, open(f'{ziel}/p_{k}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    v = uebersicht(zel, P, ziel)
    json.dump({'g': G0, 'v': v, 'n': n, 'p': len(P), 'd': datetime.date.today().isoformat(), 'z': ['%d_%d' % k for k in sorted(zel)]}, open(ziel + '/i.json', 'w'), separators=(',', ':'))
    print(n, 'Sportorte in', len(zel), 'Kacheln,', len(P), 'Orte,', sum(os.path.getsize(f) for f in glob.glob(ziel + '/*.json')) // 1000000, 'MB')

if __name__ == '__main__': land(*sys.argv[2:]) if sys.argv[1] == 'land' else fertig(*sys.argv[2:])
