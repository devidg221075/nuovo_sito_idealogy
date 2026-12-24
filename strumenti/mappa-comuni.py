#!/usr/bin/env python3
"""Disegno SVG dei comuni di una provincia, per la mappa di «Verifica copertura».

Uso:  python3 strumenti/mappa-comuni.py municipalities.json > mappa.svg

Il file dei confini è quello dell'Istat in formato GeoJSON (licenza CC BY 3.0), per esempio dal pacchetto
«confini-istat»: geojson/<regione>/<provincia>/municipalities.json (Arezzo: 9/51).
I confini vengono alleggeriti a tratti: il bordo tra due comuni vicini resta identico da tutte e due le parti.
"""
import json, math, sys
from collections import defaultdict

LARGO, TOLLERANZA, ISOLA = 1000, 3.0, 260   # larghezza del disegno, scarto ammesso, area minima delle parti staccate

# Dove sta il paese (latitudine, longitudine): lì arriva la luce. Chi non c'è usa il centro del comune.
PAESI = {
    'Anghiari': (43.541, 12.055), 'Arezzo': (43.463, 11.880), 'Badia Tedalda': (43.707, 12.187), 'Bibbiena': (43.696, 11.816),
    'Bucine': (43.479, 11.615), 'Capolona': (43.568, 11.862), 'Caprese Michelangelo': (43.641, 11.986), 'Castel Focognano': (43.649, 11.826),
    'Castel San Niccolò': (43.741, 11.712), 'Castelfranco Piandiscò': (43.623, 11.558), 'Castiglion Fibocchi': (43.527, 11.762),
    'Castiglion Fiorentino': (43.344, 11.919), 'Cavriglia': (43.521, 11.487), 'Chitignano': (43.661, 11.881), 'Chiusi della Verna': (43.697, 11.935),
    'Civitella in Val di Chiana': (43.419, 11.724), 'Cortona': (43.275, 11.985), 'Foiano della Chiana': (43.253, 11.816),
    'Laterina Pergine Valdarno': (43.500, 11.710), 'Loro Ciuffenna': (43.592, 11.631), 'Lucignano': (43.274, 11.745),
    'Marciano della Chiana': (43.306, 11.787), 'Monte San Savino': (43.331, 11.728), 'Montemignaio': (43.739, 11.622), 'Monterchi': (43.486, 12.110),
    'Montevarchi': (43.525, 11.569), 'Ortignano Raggiolo': (43.681, 11.748), 'Pieve Santo Stefano': (43.670, 12.040), 'Poppi': (43.721, 11.765),
    'Pratovecchio Stia': (43.790, 11.715), 'San Giovanni Valdarno': (43.565, 11.533), 'Sansepolcro': (43.572, 12.143), 'Sestino': (43.708, 12.297),
    'Subbiano': (43.578, 11.871), 'Talla': (43.602, 11.789), 'Terranuova Bracciolini': (43.554, 11.589),
}

# Altitudine indicativa in metri e quante casette disegnare: servono solo al rilievo e ai paesini della mappa 3D.
RILIEVO = {
    'Anghiari': (429, 3), 'Arezzo': (296, 9), 'Badia Tedalda': (700, 1), 'Bibbiena': (425, 4), 'Bucine': (249, 3), 'Capolona': (263, 2),
    'Caprese Michelangelo': (653, 1), 'Castel Focognano': (420, 2), 'Castel San Niccolò': (520, 2), 'Castelfranco Piandiscò': (300, 3),
    'Castiglion Fibocchi': (290, 1), 'Castiglion Fiorentino': (345, 4), 'Cavriglia': (281, 3), 'Chitignano': (560, 1), 'Chiusi della Verna': (900, 1),
    'Civitella in Val di Chiana': (280, 3), 'Cortona': (494, 5), 'Foiano della Chiana': (260, 3), 'Laterina Pergine Valdarno': (236, 2),
    'Loro Ciuffenna': (430, 2), 'Lucignano': (360, 2), 'Marciano della Chiana': (270, 1), 'Monte San Savino': (330, 3), 'Montemignaio': (739, 1),
    'Monterchi': (356, 1), 'Montevarchi': (144, 5), 'Ortignano Raggiolo': (600, 1), 'Pieve Santo Stefano': (480, 2), 'Poppi': (437, 2),
    'Pratovecchio Stia': (560, 2), 'San Giovanni Valdarno': (134, 4), 'Sansepolcro': (400, 5), 'Sestino': (640, 1), 'Subbiano': (330, 2),
    'Talla': (470, 1), 'Terranuova Bracciolini': (170, 4),
}

dati = json.load(open(sys.argv[1], encoding='utf-8'))['features']
anelli = [(f['properties']['name'], [tuple(p[:2]) for p in parte[0][:-1]]) for f in dati for parte in ([f['geometry']['coordinates']] if f['geometry']['type'] == 'Polygon' else f['geometry']['coordinates'])]
lon = [p[0] for _, a in anelli for p in a]; lat = [p[1] for _, a in anelli for p in a]
k = math.cos(math.radians((min(lat) + max(lat)) / 2)); scala = LARGO / ((max(lon) - min(lon)) * k); ALTO = round((max(lat) - min(lat)) * scala)
proietta = lambda p: ((p[0] - min(lon)) * k * scala, (max(lat) - p[1]) * scala)

vicini = defaultdict(set); chi = defaultdict(set)
for i, (_, a) in enumerate(anelli):
    for j, p in enumerate(a):
        chi[p].add(i); vicini[p] |= {a[j - 1], a[(j + 1) % len(a)]}
nodo = lambda p: len(vicini[p]) > 2


def snellisci(l):
    """Toglie i punti che cambiano poco la linea (Douglas-Peucker)."""
    if len(l) < 3: return l
    (ax, ay), (bx, by) = l[0], l[-1]; dx, dy = bx - ax, by - ay; q = math.hypot(dx, dy); m, dove = 0, 0
    for i in range(1, len(l) - 1):
        x, y = l[i]; d = abs(dx * (y - ay) - dy * (x - ax)) / q if q else math.hypot(x - ax, y - ay)
        if d > m: m, dove = d, i
    return [l[0], l[-1]] if m < TOLLERANZA else snellisci(l[:dove + 1])[:-1] + snellisci(l[dove:])


def alleggerisci(a):
    n = [i for i, p in enumerate(a) if nodo(p)]
    if len(n) < 2: i = n[0] if n else 0; a = a[i:] + a[:i]; n = [0, max(range(len(a)), key=lambda j: math.dist(a[j], a[0]))]
    fuori = []
    for s, e in zip(n, n[1:] + [n[0] + len(a)]):
        tratto = [a[i % len(a)] for i in range(s, e + 1)]; gira = tratto[0] > tratto[-1]   # stesso verso da tutte e due le parti
        l = snellisci([proietta(p) for p in (tratto[::-1] if gira else tratto)]); fuori += (l[::-1] if gira else l)[:-1]
    r = []
    for p in ((round(x), round(y)) for x, y in fuori):
        if not r or p != r[-1]: r.append(p)
    return r[:-1] if r and r[0] == r[-1] else r


area = lambda a: abs(sum(a[i - 1][0] * a[i][1] - a[i][0] * a[i - 1][1] for i in range(len(a)))) / 2
comuni = defaultdict(list)
for nome, a in anelli: comuni[nome].append(alleggerisci(a))
righe, punti = [], 0
for nome in sorted(comuni):
    parti = sorted(comuni[nome], key=area, reverse=True); parti = [a for i, a in enumerate(parti) if i == 0 or area(a) > ISOLA]; punti += sum(map(len, parti))
    x, y = proietta(PAESI[nome][::-1]) if nome in PAESI else [sum(q) / len(parti[0]) for q in zip(*parti[0])]
    righe.append(f'<path data-comune="{nome}" data-paese="{round(x)} {round(y)}" data-rilievo="{' '.join(map(str, RILIEVO.get(nome, (300, 2))))}" d="' + ''.join('M' + ' '.join(f'{x} {y}' for x, y in a) + 'z' for a in parti) + '"/>')
print(f'<svg viewBox="0 0 {LARGO} {ALTO}">'); print('\n'.join(righe)); print('</svg>')
print(f'{len(righe)} comuni, {punti} punti, {LARGO}×{ALTO}', file=sys.stderr)
