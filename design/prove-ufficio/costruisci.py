#!/usr/bin/env python3
"""Unisce la prova «Costruisci il tuo ufficio» in un solo file: prova-ufficio.html (si apre con un doppio clic, anche dal telefono)."""
import base64, json, re
from pathlib import Path
QUI = Path(__file__).resolve().parent
SITO = QUI.parent.parent
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
leggi = lambda p: p.read_text('utf-8')

css = '\n'.join(r for r in leggi(SITO / 'assets/sito.css').split('\n') if not (r.startswith('@font-face') and 'latin-ext' in r))
css = re.sub(r'url\((fonts/[^)]+)\)', lambda m: f"url(data:font/woff2;base64,{b64(SITO / 'assets' / m[1])})", css)
motore = SITO / 'assets/hero3d'
scene = '\n</script>\n<script>\n'.join(leggi(f) for f in (motore / 'motore.js', motore / 'officina.js', motore / 'pezzi.js', QUI / 'ufficio.js'))
# I file sono già qui dentro: stanza.js li trova pronti e non prova a scaricarli
pronti = "window.FILE3D = Object.fromEntries(['motore', 'officina', 'pezzi', '../../design/prove-ufficio/ufficio'].map(n => [n, Promise.resolve()]));"
email = json.dumps(leggi(QUI / 'modello-email.html'), ensure_ascii=False).replace('</', '<\\/')
pagina = leggi(QUI / 'index.html')
for segno, testo in (('<link rel="stylesheet" href="../../assets/sito.css">', f'<style>{css}</style>'), ('<link rel="stylesheet" href="ufficio.css">', f"<style>{leggi(QUI / 'ufficio.css')}</style>"),
                     ('<script src="../../assets/hero3d/stanza.js"></script>', f"<script>\n{scene}\n</script>\n<script>{pronti}\nwindow.MODELLO_EMAIL = {email};</script>\n<script>\n{leggi(motore / 'stanza.js')}\n</script>"), ('<script src="pagina.js"></script>', f"<script>\n{leggi(QUI / 'pagina.js')}\n</script>")):
    assert pagina.count(segno) == 1, segno
    pagina = pagina.replace(segno, testo)
(QUI / 'prova-ufficio.html').write_text(pagina, 'utf-8')
print(f'prova-ufficio.html: {len(pagina.encode()) // 1024} KB')
