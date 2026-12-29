#!/usr/bin/env python3
"""Prepara i file da caricare via FTP nella cartella `pacchetto/` e nel file `pacchetto.zip`.

Uso, dalla cartella del sito:
  python3 strumenti/prepara-ftp.py --prova   cartella di prova /nuovo/: i motori di ricerca non la indicizzano
  python3 strumenti/prepara-ftp.py           sito vero, nella cartella principale
  --cartella=nome                            cartella diversa (es. --prova --cartella=test per /test/)

Copia solo i file del sito (non README, CLAUDE.md, strumenti), toglie commenti e spazi
superflui da HTML e CSS, aggiunge ai link di sito.css e sito.js un numero di versione
(così il browser scarica subito i file nuovi) e scrive il file .htaccess.
I file originali non vengono toccati.
"""
import datetime
import hashlib
import pathlib
import re
import secrets
import shutil
import sys
import zipfile

RADICE = pathlib.Path(__file__).resolve().parent.parent
USCITA = RADICE / 'pacchetto'
PROVA = '--prova' in sys.argv
# Cartella sul server: serve alla pagina «non trovata», che si apre da qualsiasi indirizzo
CARTELLA = next((a.split('=', 1)[1].strip('/') for a in sys.argv if a.startswith('--cartella=')), 'nuovo' if PROVA else '')
BASE = '/' + CARTELLA + '/' if CARTELLA else '/'
DOMINIO = 'https://www.idealogy.it'

HTACCESS = """# Impostazioni del server (Apache). Ogni blocco si attiva solo se il modulo c'è.
DirectoryIndex index.html
# Indirizzi inesistenti: la pagina «non trovata» del sito
ErrorDocument 404 __BASE__404.html
ErrorDocument 410 __BASE__404.html

# I file nascosti (es. .git) non si possono scaricare
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteRule (^|/)\\.(?!well-known/) - [F]
__INDIRIZZI__</IfModule>

# Tipi di file
<IfModule mod_mime.c>
  AddType font/woff2 .woff2
  AddType image/svg+xml .svg
  AddDefaultCharset utf-8
  AddCharset utf-8 .css .js .svg
</IfModule>

# Compressione: pagine, stili e script viaggiano più leggeri
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/plain application/javascript text/javascript image/svg+xml application/json
</IfModule>

# Cache: stili, script e font restano nel browser (il numero di versione nei link li aggiorna);
# le pagine si ricontrollano sempre
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresDefault "access plus 1 hour"
  ExpiresByType text/html "access plus 0 seconds"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType text/javascript "access plus 1 year"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType image/svg+xml "access plus 1 month"
  ExpiresByType image/png "access plus 1 month"
</IfModule>

# Sicurezza
<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  # Il browser carica script, stili, font e immagini solo da questo sito e i moduli inviano solo qui;
  # in più Google Analytics e Google Ads, che il sito carica solo dopo il consenso
  Header always set Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://*.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com https://*.g.doubleclick.net https://googleads.g.doubleclick.net https://www.google.com https://www.google.it; font-src 'self'; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://www.google.com https://www.google.it https://pagead2.googlesyndication.com; frame-src https://td.doubleclick.net https://www.googletagmanager.com; form-action 'self'; frame-ancestors 'self'; base-uri 'self'; object-src 'none'"
  # Solo con HTTPS: il browser userà sempre la connessione sicura
  Header always set Strict-Transport-Security "max-age=31536000" env=HTTPS
  <FilesMatch "\\.(css|js|woff2)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\\.html$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
__NOINDEX__</IfModule>
"""
# Un solo indirizzo per pagina, e le pagine del sito precedente portano a quelle nuove.
# Solo per il sito vero. Il passaggio da http a https lo fa già il server.
INDIRIZZI = """
  # Un indirizzo solo: sempre con www, e senza index.html in fondo
  RewriteCond %{HTTP_HOST} ^idealogy\\.it$ [NC]
  RewriteRule ^ https://www.idealogy.it%{REQUEST_URI} [R=301,L,NE]
  RewriteCond %{THE_REQUEST} \\s/+(.*/)?index\\.(html|php)[\\s?]
  RewriteRule ^(.*/)?index\\.(html|php)$ /$1 [R=301,L]

  # Indirizzi del sito precedente: chi arriva da Google o da un vecchio link trova la pagina nuova
__VECCHI__"""
# vecchio indirizzo (espressione, senza barra iniziale) → pagina nuova; vale la prima riga che corrisponde
VECCHI = [
    ('chi-siamo-cosa-facciamo-come-lavoriamo-idealogy', 'chi-siamo/'),
    ('valori-e-vision', 'chi-siamo/#valori'),
    ('come-lavoriamo', 'chi-siamo/#cosa-facciamo'),
    ('about-ver[45]', 'chi-siamo/'),
    ('cosa-e-il-voip', 'telefonia-voip/'),
    ('tecnologia-voice-over-ip-voip', 'telefonia-voip/'),
    ('linea-(?:adsl|ftth|fttc-o-vdsl|hdsl-e-shdl|in-fibra-ottica-dedicata|dati-[a-z-]+)', 'connettivita-fibra/'),
    ('(?:adsl|vdsl|hdsl)-[a-z0-9-]+', 'connettivita-fibra/'),
    ('centralino-virtuale-cloud', 'centralino-cloud/'),
    ('fax-facile-virtuale', 'telefonia-voip/'),
    ('google[0-9]', ''),
    ('centralino-cloud-idealogy-pbx/advanced-call-routing', 'suite-voce/instradamento/'),
    ('centralino-cloud-idealogy-pbx/idealogy-fax-server', 'telefonia-voip/'),
    ('centralino-cloud-idealogy-pbx(?:/.*)?', 'centralino-cloud/'),
    ('servizi-per-aziende-[a-z-]+', 'aziende/'),
    ('servizi-negozi-[a-z-]+', 'negozi-retail/'),
    ('(?:privati-condomini|servizi-per-abitazioni-[a-z-]+)', ''),
    ('(?:invia-ticket|i-miei-ticket|registration|my-account(?:/.*)?|assistenza/(?:registrati|account))', 'assistenza/'),
    ('blog/.*tecnologia-mesh', 'connettivita-fibra/'),
    ('blog(?:/.*)?', 'wiki/'),
    ('POSTER\\ A3_1\\.pdf', 'assets/poster-ar4business.pdf'),
    ('(?:sitemap_index|wp-sitemap|(?:post|page|category|post_tag|author)-sitemap)\\.xml', 'sitemap.xml'),
]
# Il .htaccess sul server non si tocca da uno zip (può avere righe dell'hosting): i vecchi indirizzi scoperti dopo la messa online
# diventano anche una paginetta che rimanda subito, e Google la considera un trasloco definitivo
PAGINETTE = {'vdsl-100mb': 'connettivita-fibra/', 'centralino-virtuale-cloud': 'centralino-cloud/', 'fax-facile-virtuale': 'telefonia-voip/', 'google3': '', 'privati-condomini': ''}
# pagine di esempio del vecchio tema grafico: tolte per sempre, Google le cancella dai risultati
TOLTE = '(?:message-module|google-map|social-networks)-shortcode|sample-page(?:-2)?'


def regole_indirizzi():
    righe = []
    for vecchio, nuovo in VECCHI:
        fine = '' if vecchio.endswith(('pdf', 'xml')) else '/?'
        righe.append(f'  RewriteRule ^{vecchio}{fine}$ /{nuovo} [R=301,L,NE]')
    righe.append(f'  RewriteRule ^(?:{TOLTE})/?$ - [G]')
    return INDIRIZZI.replace('__VECCHI__', '\n'.join(righe) + '\n')


NOINDEX = """  # Cartella di prova: i motori di ricerca non la mettono nei risultati
  Header always set X-Robots-Tag "noindex, nofollow"
"""


def versione(percorso):
    return hashlib.sha256(percorso.read_bytes()).hexdigest()[:8]


def css_leggero(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    css = re.sub(r'\s+', ' ', css)
    css = re.sub(r'\s*([{};,>])\s*', r'\1', css)
    css = re.sub(r':\s+', ':', css)
    # gli spazi prima di ":" restano: servono nei selettori (es. "a :hover" è diverso da "a:hover")
    return css.replace(';}', '}').strip() + '\n'


def html_leggero(html):
    # commenti HTML via; i rientri all'inizio delle righe via (niente <pre> nel sito)
    html = re.sub(r'<!--(?!\[).*?-->', '', html, flags=re.S)
    parti = re.split(r'(<style>.*?</style>)', html, flags=re.S)
    for i, p in enumerate(parti):
        if p.startswith('<style>'):
            parti[i] = '<style>' + css_leggero(p[7:-8]).strip() + '</style>'
        else:
            parti[i] = re.sub(r'\n[ \t]+', '\n', p)
            parti[i] = re.sub(r'\n{2,}', '\n', parti[i])
    return ''.join(parti)


def main():
    if USCITA.exists():
        shutil.rmtree(USCITA)
    (USCITA / 'assets').mkdir(parents=True)
    shutil.copytree(RADICE / 'assets' / 'fonts', USCITA / 'assets' / 'fonts')
    for nome in ('sito.js', 'accesso.js', 'neve.js', 'calendario.js', 'logo-festa.js', 'avvisi.js', 'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'logo-idealogy.svg', 'logo-idealogy-breve.svg', 'condivisione.jpg', 'condivisione-3d.jpg', 'condivisione-wifi.jpg', 'fondi-europei.jpg', 'poster-ar4business.pdf', 'logo-email.png', 'idealogylogos-hero.css'):
        shutil.copy(RADICE / 'assets' / nome, USCITA / 'assets' / nome)
    (USCITA / 'assets' / 'sito.css').write_text(
        css_leggero((RADICE / 'assets' / 'sito.css').read_text(encoding='utf-8')), encoding='utf-8')
    shutil.copytree(RADICE / 'assets' / 'hero3d', USCITA / 'assets' / 'hero3d')
    for nome in ('invia.php', 'conta.php', 'prezzi.php', 'avviso.php'):
        shutil.copy(RADICE / nome, USCITA / nome)
    shutil.copytree(RADICE / 'lib', USCITA / 'lib', ignore=shutil.ignore_patterns('segreto.php', 'posta.php', 'dati.php', 'logos-chiave.php', 'logos-spesa.json'))
    # Chiave per il controllo «sei una persona» dei moduli: nuova a ogni pacchetto, mai su GitHub
    (USCITA / 'lib' / 'segreto.php').write_text("<?php\nreturn '" + secrets.token_hex(32) + "';\n", encoding='utf-8')
    shutil.copytree(RADICE / 'assets' / 'email', USCITA / 'assets' / 'email')
    sezioni = ('suite-voce', 'suite-ai', 'wiki', 'soluzioni-su-progetto', 'verifica-copertura', 'centralino-cloud', 'datacenter-cloud', 'intelligenza-artificiale', 'costruisci-in-3d', 'wifi-aziendale', 'pannello')
    for sezione in sezioni:
        for stile in sorted(f for f in (RADICE / sezione).rglob('*') if f.suffix in ('.css', '.js', '.webp', '.json')):
            dest = USCITA / stile.relative_to(RADICE)
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(stile, dest)
    # Pannello: lo sportello e le sue regole (la pagina, gli stili e gli script li copia il giro delle sezioni)
    for nome in ('api.php', '.htaccess'):
        shutil.copy(RADICE / 'pannello' / nome, USCITA / 'pannello' / nome)

    v_css = versione(USCITA / 'assets' / 'sito.css')
    # sito.js carica calendario.js, neve.js, logo-festa.js e avvisi.js con lo stesso numero: se ne cambia uno, cambia il numero
    v_js = hashlib.sha256(b''.join((USCITA / 'assets' / n).read_bytes() for n in ('sito.js', 'accesso.js', 'neve.js', 'calendario.js', 'logo-festa.js', 'avvisi.js'))).hexdigest()[:8]
    # Testata 3D: un numero solo per motore e scene, che regia.js riusa per caricare gli altri file
    v_3d = hashlib.sha256(b''.join(f.read_bytes() for f in sorted((USCITA / 'assets' / 'hero3d').rglob('*.js')))).hexdigest()[:8]
    pagine = [RADICE / 'index.html'] + sorted(p for p in RADICE.glob('*/index.html') if USCITA not in p.parents)
    for sezione in sezioni:
        pagine.extend(sorted((RADICE / sezione).glob('*/index.html')))
    for pagina in pagine:
        html = pagina.read_text(encoding='utf-8')
        html = re.sub(r'(assets/sito\.css)"', r'\1?v=' + v_css + '"', html)
        html = re.sub(r'(assets/sito\.js)"', r'\1?v=' + v_js + '"', html)
        html = re.sub(r'(assets/hero3d/(?:regia|stanza)\.js)"', r'\1?v=' + v_3d + '"', html)
        # tutti gli altri script: di una pagina (verifica-copertura/mappa.js, usata anche dalla home), di poche (costruisci-in-3d/costruisci.js) o il calendario delle feste
        html = re.sub(r'<script src="((?!https?:|//)[^"?]+\.js)"', lambda m: f'<script src="{m.group(1)}?v={versione((pagina.parent / m.group(1)).resolve())}"', html)
        # fogli di stile delle sezioni (Suite, Wiki…): numero di versione anche per loro, dal contenuto del file
        def css_sezione(m):
            file = (pagina.parent / m.group(1)).resolve()
            return f'href="{m.group(1)}?v={versione(file)}"' if file.is_file() else m.group(0)
        html = re.sub(r'href="((?!https?:)[^"?]+(?<!assets/sito)\.css)(?:\?v=[^"]*)?"', css_sezione, html)
        # indirizzi completi (pagina ufficiale, condivisioni, dati per Google): nella cartella del sito sul server
        html = html.replace(DOMINIO + '/', DOMINIO + BASE)
        if PROVA:
            html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex, nofollow">', 1)
        dest = USCITA / pagina.relative_to(RADICE)
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(html_leggero(html), encoding='utf-8')

    # Pagina «non trovata»: 404.html nella cartella del sito, con i link che partono da BASE
    nt = USCITA / 'non-trovata' / 'index.html'
    html = nt.read_text(encoding='utf-8')
    for attr in ('href', 'src', 'srcset', 'action'):
        html = html.replace(f'{attr}="../', f'{attr}="')
    html = html.replace('<meta charset="utf-8">', f'<meta charset="utf-8">\n<base href="{BASE}">', 1)
    # con <base> i link solo-ancora porterebbero alla home: «Salta al contenuto» punta alla pagina stessa
    html = html.replace('href="#contenuto"', 'href="404.html#contenuto"')
    (USCITA / '404.html').write_text(html, encoding='utf-8')
    shutil.rmtree(USCITA / 'non-trovata')

    if BASE == '/' and not PROVA:
        for vecchio, nuovo in PAGINETTE.items():
            (USCITA / vecchio).mkdir()
            (USCITA / vecchio / 'index.html').write_text(f'<!DOCTYPE html>\n<html lang="it">\n<head>\n<meta charset="utf-8">\n<title>Idealogy</title>\n<meta http-equiv="refresh" content="0; url=/{nuovo}">\n'
                f'<link rel="canonical" href="{DOMINIO}/{nuovo}">\n</head>\n<body><p>La pagina ha un nuovo indirizzo: <a href="/{nuovo}">vai alla pagina nuova</a>.</p></body>\n</html>\n', encoding='utf-8')

    # Mappa del sito per i motori di ricerca (non ci sono la pagina «non trovata» e quelle da non indicizzare)
    oggi = datetime.date.today().isoformat()
    righe = []
    for pagina in pagine:
        cartella = pagina.parent.relative_to(RADICE).as_posix()
        if cartella == 'non-trovata' or re.search(r'<meta name="robots" content="noindex', pagina.read_text(encoding='utf-8')):
            continue
        indirizzo = DOMINIO + BASE + ('' if cartella == '.' else cartella + '/')
        priorita = '1.0' if cartella == '.' else '0.5' if cartella in ('privacy', 'cookie', 'accessibilita') else '0.8'
        righe.append(f'  <url><loc>{indirizzo}</loc><lastmod>{oggi}</lastmod><priority>{priorita}</priority></url>')
    (USCITA / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(righe) + '\n</urlset>\n', encoding='utf-8')
    # robots.txt solo per il sito vero: nella cartella di prova i motori di ricerca non lo leggono
    if not PROVA:
        (USCITA / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {DOMINIO}{BASE}sitemap.xml\n', encoding='utf-8')

    # Nella cartella principale c'è già il .htaccess del sito attuale: non va sovrascritto, ma unito a mano
    nome_ht = '.htaccess' if PROVA else 'htaccess-da-unire.txt'
    (USCITA / nome_ht).write_text(HTACCESS.replace('__INDIRIZZI__', regole_indirizzi() if BASE == '/' and not PROVA else '').replace('__NOINDEX__', NOINDEX if PROVA else '').replace('__BASE__', BASE), encoding='utf-8')

    zip_path = RADICE / 'pacchetto.zip'
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as z:
        for f in sorted(USCITA.rglob('*')):
            if f.is_file():
                z.write(f, f.relative_to(USCITA))
    prima = sum(f.stat().st_size for f in [RADICE / 'assets' / 'sito.css'] + pagine)
    dopo = sum(f.stat().st_size for f in [USCITA / 'assets' / 'sito.css', USCITA / '404.html'] + [USCITA / p.relative_to(RADICE) for p in pagine if p.parent.name != 'non-trovata'])
    print(f"{'Cartella di prova' if PROVA else 'Sito vero'} ({BASE}): {sum(1 for f in USCITA.rglob('*') if f.is_file())} file in pacchetto/ e pacchetto.zip")
    print(f'HTML e CSS: {prima // 1024} KB → {dopo // 1024} KB')


if __name__ == '__main__':
    main()
