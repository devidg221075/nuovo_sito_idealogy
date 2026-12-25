#!/usr/bin/env python3
"""Mappa d'Italia di «Verifica copertura»: 110 province e, dentro ognuna, i suoi comuni. Si rifà una volta l'anno, quando l'Istat aggiorna i confini.

Uso, dalla cartella del sito:  python3 strumenti/mappa-italia.py CARTELLA      (servono: pip install pyshp pyproj)
Nella CARTELLA vanno, già scompattati:
  · i confini «generalizzati» dell'Istat (istat.it, «Confini delle unità amministrative a fini statistici», licenza CC BY 4.0): ProvCM…_WGS84.* e Com…_WGS84.*
  · IT.txt di GeoNames (download.geonames.org/export/dump/IT.zip, licenza CC BY 4.0): dove sta il paese, quanti abitanti, a che altezza

Scrive:
  verifica-copertura/index.html            il disegno dell'Italia, tra <svg data-italia> e </svg> (poi python3 strumenti/aggiorna-mappa.py)
  verifica-copertura/province/XX.json      i comuni di una provincia: si scarica solo quella scelta
  verifica-copertura/province/comuni.json  i nomi di tutti i comuni, per cercarli mentre si scrive
I confini vengono alleggeriti a tratti: il bordo tra due vicini resta identico da tutte e due le parti.
"""
import json, math, pathlib, re, sys
from collections import defaultdict

import pyproj, shapefile

RADICE = pathlib.Path(__file__).resolve().parent.parent
DOVE = pathlib.Path(sys.argv[1])
LATO = 1000                       # ogni disegno sta in un quadrato di 1000
TOLL_ITALIA, TOLL_COMUNI = 1.5, 2.6
ISOLA_ITALIA, ISOLA_COMUNI = 24, 60   # parti staccate più piccole di così non si disegnano (la parte più grande c'è sempre)

# Come si scrive il nome e come si dice la provincia, dove la regola «Provincia di …» non basta
NOMI = {'AO': 'Aosta', 'BZ': 'Bolzano', 'RE': 'Reggio Emilia', 'OT': 'Gallura', 'FC': 'Forlì-Cesena'}
TITOLI = {'AO': "Valle d'Aosta", 'AQ': "Provincia dell'Aquila", 'SP': 'Provincia della Spezia', 'OT': 'Gallura Nord-Est Sardegna', 'OG': 'Ogliastra', 'VS': 'Medio Campidano', 'CI': 'Sulcis Iglesiente', 'BT': 'Provincia di Barletta-Andria-Trani', 'MB': 'Provincia di Monza e della Brianza', 'PU': 'Provincia di Pesaro e Urbino', 'VB': 'Verbano-Cusio-Ossola'}
# Isole lontanissime: avvicinate alla costa (gradi verso est, gradi verso nord), altrimenti la loro provincia diventerebbe un puntino.
# Lampedusa e Linosa: prima la parte più grande, poi l'altra. Pantelleria, Ustica.
SPOSTA = {'084020': [(.62, 1.48), (.62, 1.20)], '081014': [(.38, .66)], '082075': [(0, -.28)]}
SOLO_TERRAFERMA = {'049009', '049014'}   # Livorno senza Gorgona, Portoferraio senza Montecristo


def leggi(nome):
    r = shapefile.Reader(str(next(DOVE.rglob(nome))), encoding='utf-8')
    return [(x.record.as_dict(), x.shape) for x in r.iterShapeRecords()]


gira = pyproj.Transformer.from_crs(32632, '+proj=tmerc +lat_0=42 +lon_0=12.5 +k=1 +ellps=WGS84', always_xy=True)
dal_mondo = pyproj.Transformer.from_crs(4326, '+proj=tmerc +lat_0=42 +lon_0=12.5 +k=1 +ellps=WGS84', always_xy=True)
piano = {}


def metri(anello, dx=0, dy=0):
    nuovi = [p for p in anello if p not in piano]
    if nuovi:
        for p, x, y in zip(nuovi, *gira.transform(*zip(*nuovi))): piano[p] = (x, y)
    return [(piano[p][0] + dx, piano[p][1] + dy) for p in anello]


def comune_in_metri(forma, cod):
    a = [metri(x) for x in anelli_di(forma)]
    if cod in SOLO_TERRAFERMA: return [min(a, key=area)]
    if cod in SPOSTA: return [metri(x, *passo(cod, i)) for i, x in enumerate(sorted(anelli_di(forma), key=lambda x: area(metri(x))))]
    return a


passo = lambda cod, i=0: (lambda g: (g[0] * 88500, g[1] * 111000))(SPOSTA[cod][min(i, len(SPOSTA[cod]) - 1)]) if cod in SPOSTA else (0, 0)


def anelli_di(forma):
    p = list(forma.parts) + [len(forma.points)]
    for a, b in zip(p, p[1:]):
        r = [tuple(q[:2]) for q in forma.points[a:b]]
        r = r[:-1] if r[0] == r[-1] else r
        r = [q for i, q in enumerate(r) if q != r[i - 1]]
        if len(r) > 2: yield r


def snellisci(l, toll):
    """Toglie i punti che cambiano poco la linea (Douglas-Peucker)."""
    tieni, pila = {0, len(l) - 1}, [(0, len(l) - 1)]
    while pila:
        s, e = pila.pop(); (ax, ay), (bx, by) = l[s], l[e]; dx, dy = bx - ax, by - ay; q = math.hypot(dx, dy); m, dove = 0, 0
        for i in range(s + 1, e):
            x, y = l[i]; d = abs(dx * (y - ay) - dy * (x - ax)) / q if q else math.hypot(x - ax, y - ay)
            if d > m: m, dove = d, i
        if m >= toll: tieni.add(dove); pila += [(s, dove), (dove, e)]
    return [l[i] for i in sorted(tieni)]


area = lambda a: sum(a[i - 1][0] * a[i][1] - a[i][0] * a[i - 1][1] for i in range(len(a))) / 2


def dentro(p, a):
    c = False
    for i in range(len(a)):
        (x0, y0), (x1, y1) = a[i - 1], a[i]
        if (y0 > p[1]) != (y1 > p[1]) and p[0] < (x1 - x0) * (p[1] - y0) / (y1 - y0) + x0: c = not c
    return c


PROVE = {1: .5, .5: 1.8, 1.8: .25, .25: 2.6, 2.6: .35}   # un contorno che si incrocia si riprova più fine o più grezzo, finché torna


def incrocia(a):
    lato = lambda p, q, r: (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); n = len(a)
    for i in range(n):
        p, q = a[i], a[(i + 1) % n]
        for j in range(i + 2, n):
            if (j + 1) % n == i: continue
            r, s = a[j], a[(j + 1) % n]
            if max(p[0], q[0]) >= min(r[0], s[0]) and max(r[0], s[0]) >= min(p[0], q[0]) and max(p[1], q[1]) >= min(r[1], s[1]) and max(r[1], s[1]) >= min(p[1], q[1]) and lato(p, q, r) * lato(p, q, s) <= 0 and lato(r, s, p) * lato(r, s, q) <= 0: return i, (i + 1) % n, j, (j + 1) % n
    return ()


def disegna(pezzi, toll, isola):
    """pezzi: {nome: [anelli in metri]} → ({nome: tracciato SVG}, trasforma, larghezza, altezza)."""
    tutti = [p for l in pezzi.values() for a in l for p in a]; x0, x1 = min(p[0] for p in tutti), max(p[0] for p in tutti); y0, y1 = min(p[1] for p in tutti), max(p[1] for p in tutti)
    k = LATO / max(x1 - x0, y1 - y0); proietta = lambda p: ((p[0] - x0) * k, (y1 - p[1]) * k)
    vicini = defaultdict(set); fini, rifatti = {}, set()
    for l in pezzi.values():
        for a in l:
            for j, p in enumerate(a): vicini[p] |= {a[j - 1], a[(j + 1) % len(a)]}

    def alleggerisci(a, segna=()):
        n = [i for i, p in enumerate(a) if len(vicini[p]) > 2]
        if len(n) < 2:   # anello senza incroci: si parte sempre dallo stesso punto, da qualunque lato lo si guardi
            i = n[0] if n else a.index(min(a)); a = a[i:] + a[:i]; n = [0, a.index(max(a, key=lambda p: (math.dist(p, a[0]), p)))]
        fuori = []
        for s, e in zip(n, n[1:] + [n[0] + len(a)]):
            tratto = [a[i % len(a)] for i in range(s, e + 1)]; al_contrario = tratto[0] > tratto[-1]; chiave = (min(tratto[0], tratto[-1]), max(tratto[0], tratto[-1]))
            l = snellisci([proietta(p) for p in (tratto[::-1] if al_contrario else tratto)], toll * fini.get(chiave, 1)); l = [(round(x), round(y)) for x, y in l]; fuori += (l[::-1] if al_contrario else l)[:-1]
            if any(p in l for p in segna) and chiave not in rifatti: fini[chiave] = PROVE.get(fini.get(chiave, 1), 1); rifatti.add(chiave)
        r = []
        for p in fuori:
            if not r or p != r[-1]: r.append(p)
        r = r[:-1] if len(r) > 1 and r[0] == r[-1] else r
        i = 0   # via le punte: andata e ritorno sullo stesso punto
        while len(r) > 3 and i < len(r):
            if r[i - 1] == r[(i + 1) % len(r)]: del r[i]; r = [p for j, p in enumerate(r) if p != r[j - 1]]; i = 0
            else: i += 1
        return r

    for _ in range(5):
        rifatti = set(); male = [(a, [r[i] for i in x]) for l in pezzi.values() for a in l for r in [alleggerisci(a)] for x in [incrocia(r)] if x]
        for a, punti in male: alleggerisci(a, punti)
        if not male: break
    esce = {}; tolti = set()
    for nome, l in pezzi.items():
        fuori = sorted((a for a in l if area(a) < 0), key=area); buchi = [a for a in l if area(a) > 0]; esce[nome] = []   # nei dati Istat il bordo gira in senso orario
        for i, a in enumerate(fuori):
            r = alleggerisci(a)
            if i and -area(a) * k * k < isola: tolti.add(min(a)); continue
            if len(r) > 2: esce[nome].append([a, r, []])
        for b in buchi:
            for v in esce[nome]:
                if dentro(b[0], v[0]) or dentro(b[len(b) // 2], v[0]): v[2].append(b); break
    d = {}
    for nome, v in esce.items():
        t = []
        for _, r, buchi in v:
            for s in [r] + [alleggerisci(b) for b in buchi if min(b) not in tolti and area(b) * k * k > 4]:
                if len(s) > 2: t.append(f'M{s[0][0]} {s[0][1]}l' + ' '.join(f'{x - a} {y - b}' for (a, b), (x, y) in zip(s, s[1:])).replace(' -', '-') + 'z')
        d[nome] = ''.join(t)
    return d, proietta, round((x1 - x0) * k), round((y1 - y0) * k), k, {n: sum(abs(area(r)) for _, r, _ in v) for n, v in esce.items()}


def bordo(anelli):
    """Unisce più comuni: restano solo i lati che non hanno un vicino."""
    lati = defaultdict(int)
    for a in anelli:
        for i in range(len(a)): lati[(a[i - 1], a[i])] += 1
    segue = defaultdict(list)
    for (a, b) in lati:
        if (b, a) not in lati: segue[a].append(b)
    fuori = []
    while segue:
        inizio = p = next(iter(segue)); giro = [p]
        while True:
            q = segue[p].pop()
            if not segue[p]: del segue[p]
            if q == inizio: break
            if q in giro:   # due anelli che si toccano in un punto: si stacca il primo
                i = giro.index(q); fuori.append(giro[i:]); giro = giro[:i + 1]
            else: giro.append(q)
            p = q
        if len(giro) > 2: fuori.append(giro)
    return fuori


# Paesi: posizione, abitanti e altezza da GeoNames, con il codice Istat del comune
paesi, abitanti = {}, {}
for riga in open(next(DOVE.rglob('IT.txt')), encoding='utf-8'):
    a = riga.rstrip('\n').split('\t'); cod, pop, alto = a[12], int(a[14] or 0), int(a[15] or a[16] or 0)
    if a[7] == 'ADM3': abitanti[cod] = pop; paesi.setdefault(cod, (-1, float(a[5]), float(a[4]), alto))
    elif a[7] in ('PPLA', 'PPLA2', 'PPLA3', 'PPLC') and pop >= paesi.get(cod, (-1,))[0]: paesi[cod] = (pop, float(a[5]), float(a[4]), alto)

province = {}
for r, _ in leggi('Prov*WGS84.shp'):
    n = NOMI.get(r['SIGLA'], r['DEN_UTS'].split('/')[0]); province[r['COD_UTS']] = {'sigla': r['SIGLA'], 'nome': n, 'titolo': TITOLI.get(r['SIGLA'], 'Provincia di ' + n), 'comuni': {}}
for r, forma in leggi('Com*WGS84.shp'):
    cod = r['PRO_COM_T']; nome = r['COMUNE'].split('/')[0].strip()
    province[r['COD_UTS']]['comuni'][cod] = {'nome': nome, 'altro': r['COMUNE'].split('/')[1].strip() if '/' in r['COMUNE'] else '', 'anelli': comune_in_metri(forma, cod)}

case_ = lambda p: 1 if p < 1500 else 2 if p < 4000 else 3 if p < 9000 else 4 if p < 15000 else 5 if p < 40000 else 7 if p < 90000 else 9
CAPOLUOGHI = {'BT': 'Barletta', 'FC': 'Forlì', 'MB': 'Monza', 'PU': 'Pesaro', 'MS': 'Massa', 'VB': 'Verbania', 'OT': 'Olbia', 'OG': 'Tortolì', 'VS': 'Sanluri', 'CI': 'Carbonia', 'RE': "Reggio nell'Emilia", 'RC': 'Reggio di Calabria'}


def posto(cod):
    if cod not in paesi: return None
    x, y = dal_mondo.transform(paesi[cod][1], paesi[cod][2]); dx, dy = passo(cod); return x + dx, y + dy


italia, trasforma, largo, alto, k_it, _ = disegna({p['sigla']: bordo([a for c in p['comuni'].values() for a in c['anelli']]) for p in province.values()}, TOLL_ITALIA, ISOLA_ITALIA)
cartella = RADICE / 'verifica-copertura' / 'province'; cartella.mkdir(exist_ok=True)
for f in cartella.glob('*.json'): f.unlink()
righe, elenco, peso = [], {}, 0
for p in sorted(province.values(), key=lambda p: p['nome']):
    s = p['sigla']; tracciati, qui, w, h, k, aree = disegna({c: v['anelli'] for c, v in p['comuni'].items()}, TOLL_COMUNI, ISOLA_COMUNI)
    capo = next((c for c, v in p['comuni'].items() if v['nome'] == CAPOLUOGHI.get(s, p['nome'])), None); assert capo, (s, p['nome'])
    comuni = []
    for c, v in sorted(p['comuni'].items(), key=lambda x: x[1]['nome']):
        assert tracciati[c], v['nome']
        dove = posto(c); q = qui(dove) if dove else None; prima = re.match(r'M(-?\d+) (-?\d+)l([^z]*)z', tracciati[c]); a = [(int(prima[1]), int(prima[2]))]; n = list(map(int, re.findall(r'-?\d+', prima[3])))
        for i in range(0, len(n), 2): a.append((a[-1][0] + n[i], a[-1][1] + n[i + 1]))
        if not q or not dentro(q, a): m = [sum(z) / len(a) for z in zip(*a)]; q = q if q and math.dist(q, m) < 90 else m
        comuni.append([v['nome'], round(q[0]), round(q[1]), paesi.get(c, (0, 0, 0, 200))[3], case_(abitanti.get(c, 0)), tracciati[c]] + ([v['altro']] if v['altro'] else []))
    c0 = trasforma((sum(g(a[i][0] for x in p['comuni'].values() for a in x['anelli'] for i in range(len(a))) for g in (min, max)) / 2, sum(g(a[i][1] for x in p['comuni'].values() for a in x['anelli'] for i in range(len(a))) for g in (min, max)) / 2))
    # centro e scala: dicono dove sta questo disegno dentro quello dell'Italia
    testo = json.dumps({'sigla': s, 'largo': w, 'alto': h, 'centro': [round(c0[0], 1), round(c0[1], 1)], 'scala': round(k / k_it, 4), 'capoluogo': p['comuni'][capo]['nome'], 'comuni': comuni}, ensure_ascii=False, separators=(',', ':'))
    (cartella / f'{s}.json').write_text(testo, encoding='utf-8'); peso += len(testo.encode()); elenco[s] = [x[0] + ('/' + x[6] if len(x) > 6 else '') for x in comuni]
    tot = sum(aree.values()); medio = sum(aree[c] * paesi.get(c, (0, 0, 0, 200))[3] for c in p['comuni']) / tot; q = trasforma(posto(capo))
    righe.append(f'<path data-sigla="{s}" data-nome="{p["nome"]}" data-titolo="{p["titolo"]}" data-paese="{round(q[0])} {round(q[1])}" data-rilievo="{round(medio)} {case_(abitanti.get(capo, 0))}" d="{italia[s]}"/>')
testo = json.dumps(elenco, ensure_ascii=False, separators=(',', ':')); (cartella / 'comuni.json').write_text(testo, encoding='utf-8')
svg = f'<svg data-italia viewBox="-12 -12 {largo + 24} {alto + 24}" aria-hidden="true" focusable="false">\n' + '\n'.join(righe) + '\n</svg>'
pagina = RADICE / 'verifica-copertura' / 'index.html'; html = pagina.read_text(encoding='utf-8')
if '<svg data-italia' in html: pagina.write_text(re.sub(r'<svg data-italia.*?</svg>', lambda m: svg, html, flags=re.S), encoding='utf-8')
else: print('nella pagina manca <svg data-italia>: disegno in', sys.argv[1]); (DOVE / 'italia.svg').write_text(svg, encoding='utf-8')
print(f'{len(righe)} province, {sum(map(len, elenco.values()))} comuni · Italia {largo}×{alto}, {len(svg) // 1024} KB · province {peso // 1024} KB in tutto · elenco dei comuni {len(testo.encode()) // 1024} KB')
