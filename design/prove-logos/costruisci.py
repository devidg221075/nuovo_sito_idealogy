#!/usr/bin/env python3
"""Unisce la prova «Idealogylogòs dal vivo» in un solo file: prova-logos.html. Risponde solo come pagina privata su claude.ai (vedi LEGGIMI.md)."""
import base64, json, re
from pathlib import Path
QUI = Path(__file__).resolve().parent
SITO = QUI.parent.parent
IA = SITO / 'intelligenza-artificiale'
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
leggi = lambda p: p.read_text('utf-8')

css = '\n'.join(r for r in leggi(SITO / 'assets/sito.css').split('\n') if not (r.startswith('@font-face') and 'latin-ext' in r))
css = re.sub(r'url\((fonts/[^)]+)\)', lambda m: f"url(data:font/woff2;base64,{b64(SITO / 'assets' / m[1])})", css)
motore = SITO / 'assets/hero3d'
scene = '\n</script>\n<script>\n'.join(leggi(f) for f in (motore / 'motore.js', motore / 'officina.js', motore / 'pezzi.js', motore / 'pagine/sfera.js'))
# I file sono già qui dentro: stanza.js li trova pronti e non prova a scaricarli
pronti = "window.FILE3D = Object.fromEntries(['motore', 'officina', 'pezzi', 'pagine/sfera'].map(n => [n, Promise.resolve()]));"
istruzioni = json.dumps(leggi(QUI / 'istruzioni.txt'), ensure_ascii=False).replace('<', '\\u003c')
pagina = leggi(QUI / 'index.html')
for segno, testo in (('<link rel="stylesheet" href="../../assets/sito.css">', f'<style>{css}</style>'), ('<link rel="stylesheet" href="../../intelligenza-artificiale/logos.css">', f"<style>{leggi(IA / 'logos.css')}</style>"),
                     ('<script src="../../assets/hero3d/stanza.js"></script>', f"<script>\n{scene}\n</script>\n<script>{pronti}</script>\n<script>\n{leggi(motore / 'stanza.js')}\n</script>"),
                     ('<script src="motore-prova.js"></script>', f"<script>window.LOGOS_ISTRUZIONI = {istruzioni};</script>\n<script>\n{leggi(QUI / 'motore-prova.js')}\n</script>"), ('<script src="../../intelligenza-artificiale/logos.js"></script>', f"<script>\n{leggi(IA / 'logos.js')}\n</script>")):
    assert pagina.count(segno) == 1, segno
    pagina = pagina.replace(segno, testo)
(QUI / 'prova-logos.html').write_text(pagina, 'utf-8')
print(f'prova-logos.html: {len(pagina.encode()) // 1024} KB')
