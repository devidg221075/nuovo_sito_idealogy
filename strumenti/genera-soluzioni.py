#!/usr/bin/env python3
# Uso, dalla cartella del sito: python3 strumenti/genera-soluzioni.py, poi python3 strumenti/aggiorna-menu.py e python3 strumenti/aggiorna-3d.py (rimette «Costruiscilo in 3D»)
# Genera le 4 pagine «Per chi lavoriamo» con lo stesso schema
import pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
OK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.8" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>'
CK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.6" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>'
I = {
 'fibra': ('bg-blue', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" aria-hidden="true"><path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M2 9a15 15 0 0 1 20 0"/></svg>'),
 'pbx': ('bg-navy', '<svg width="22" height="22" viewBox="0 0 24 24" fill="#F2C94C" aria-hidden="true"><path d="M18 10a5 5 0 0 0-9.7-1.5A4 4 0 1 0 7 18h11a4 4 0 0 0 0-8z"/></svg>'),
 'ia': ('bg-blue', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" aria-hidden="true"><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="4"/></svg>'),
 'dc': ('bg-navy', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F2C94C" stroke-width="2" aria-hidden="true"><rect x="4" y="3" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="7" rx="1.5"/><path d="M8 6.5h.01M8 17.5h.01"/></svg>'),
 'backup': ('bg-sun', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0B1130" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 12h6l2-3 2 6 2-3h4"/><path d="M4 18h16"/></svg>'),
 'mail': ('bg-sun', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0B1130" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>'),
 'pos': ('bg-sun', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0B1130" stroke-width="2" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2"/><rect x="9" y="5" width="6" height="4" rx="1"/><path d="M9 13h.01M12 13h.01M15 13h.01M9 16h.01M12 16h.01M15 16h.01"/></svg>'),
 'wifi': ('bg-blue', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1" fill="#FFFFFF"/></svg>'),
 'web': ('bg-blue', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>'),
 'cam': ('bg-navy', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F2C94C" stroke-width="2" aria-hidden="true"><rect x="2" y="7" width="14" height="10" rx="2"/><path d="M16 11l6-3v8l-6-3z"/></svg>'),
}
CSS = '''<style>
/* Pagina __NOME__: parti proprie (le parti comuni sono in assets/sito.css) */
/* Testata: posizione delle schede sull'illustrazione */
.s-a{right:0;top:4%}.s-b{left:0;bottom:6%}

/* Esigenze e soluzioni */
.esig{list-style:none;margin:40px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.esig li{background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:24px;display:flex;gap:14px;align-items:flex-start}
.esig .q{flex:0 0 36px;height:36px;border-radius:50%;background:var(--sun);color:var(--navy);font-weight:800;display:flex;align-items:center;justify-content:center}
.esig h3{font-size:18px;font-weight:700;margin-bottom:4px}
.esig p{color:var(--ink-2);font-size:15px}
.svc-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin-top:40px}
.svc{display:block;background:var(--bg);border:1px solid var(--line);border-radius:20px;padding:28px;color:var(--ink);text-decoration:none;transition:border-color .2s,transform .2s}
a.svc:hover{border-color:var(--navy);transform:translateY(-2px);color:var(--ink)}
.svc h3{margin:20px 0 6px;font-size:21px;font-weight:700}
.svc p{color:var(--ink-2);font-size:15px}
.svc .more{color:var(--link)}

/* Come si parte */
.passi{list-style:none;margin:40px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.passi li{display:flex;gap:16px;align-items:flex-start;background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:24px}
.passi h3{font-size:19px;font-weight:700;margin-bottom:4px}
.passi p{color:var(--ink-2);font-size:15px}
.passi .n{flex:0 0 44px;height:44px;border-radius:50%;font-weight:800;display:flex;align-items:center;justify-content:center}
.n-sun{background:var(--sun);color:var(--navy)}.n-blue{background:var(--blue);color:#fff}.n-ok{background:var(--ok);color:#fff}

/* Misure dello schermo */
@media (max-width: 960px){.esig,.passi{grid-template-columns:minmax(0,1fr)}}
@media (max-width: 720px){.svc-grid{grid-template-columns:minmax(0,1fr)}}
@media (prefers-reduced-motion: reduce){a.svc{transition:none}}
</style>
'''
def lbl(x, y, t): return f'<text x="{x}" y="{y}" text-anchor="middle" font-family="Poppins, sans-serif" font-size="12" fill="#B9C0DC">{t}</text>'
BASE = '<circle cx="280" cy="220" r="190" fill="none" stroke="#1E2858" stroke-width="2"/><g class="spin-pg"><circle cx="280" cy="30" r="6" fill="#F2C94C"/><circle cx="470" cy="220" r="5" fill="#3D6BF5"/><circle cx="90" cy="220" r="4" fill="#FFFFFF"/></g>'
def palazzo(x, y, w, h, piani):
    out = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#2A3B8C"/><polygon points="{x},{y} {x+12},{y-12} {x+w+12},{y-12} {x+w},{y}" fill="#3A4DAA"/><rect x="{x+w}" y="{y}" width="12" height="{h}" fill="#1C2868"/>'
    for i in range(piani):
        for j in range(3):
            cls = ' class="win w%d"' % (2 + (i + j) % 5) if (i + j) % 3 == 0 else ''
            fill = '#F2C94C' if cls else '#5B7BF0'
            out += f'<rect{cls} x="{x+10+j*(w-20)//3}" y="{y+12+i*26}" width="{(w-20)//3-8}" height="12" fill="{fill}"/>'
    return out
ART = {
 'aziende': BASE + palazzo(80, 180, 100, 180, 6) + palazzo(380, 230, 90, 130, 4)
   + '<path d="M192 300 C 260 300 300 320 380 320" stroke="#F2C94C" stroke-width="3" fill="none"/><path class="fiber" d="M192 300 C 260 300 300 320 380 320" stroke="#FFF4CC" stroke-width="5" stroke-linecap="round" fill="none"/>'
   + '<path d="M192 330 C 260 340 300 345 380 345" stroke="#3D6BF5" stroke-width="3" stroke-dasharray="6 6" fill="none"/>'
   + '<g class="breathe"><path d="M330 150a26 26 0 0 0-10-50 40 40 0 0 0-76 8 24 24 0 0 0 3 42z" fill="#1A2350" stroke="#3D6BF5" stroke-width="3"/><text x="290" y="138" text-anchor="middle" font-family="Poppins, sans-serif" font-size="13" font-weight="800" fill="#FFFFFF">CLOUD</text></g>'
   + '<path d="M150 180 L250 150M420 218 L325 150" stroke="#7F98F5" stroke-width="2" stroke-dasharray="4 6" fill="none"/><path class="pkt" d="M150 180 L250 150" stroke="#FFE9A3" stroke-width="5" stroke-linecap="round"/><path class="pkt k2" d="M420 218 L325 150" stroke="#FFE9A3" stroke-width="5" stroke-linecap="round"/>'
   + lbl(135, 384, 'Sede') + lbl(430, 384, 'Filiale'),
 'studi-professionali': BASE
   + '<rect x="100" y="300" width="360" height="14" rx="4" fill="#3A4DAA"/><rect x="120" y="314" width="12" height="70" fill="#2A3B8C"/><rect x="428" y="314" width="12" height="70" fill="#2A3B8C"/>'
   + '<g class="breathe"><rect x="190" y="180" width="160" height="104" rx="8" fill="#FFFFFF"/><rect x="198" y="188" width="144" height="88" rx="4" fill="#E6EAF7"/><rect x="170" y="284" width="200" height="12" rx="6" fill="#C9D6FF"/>'
   + '<rect x="210" y="200" width="70" height="8" rx="4" fill="#0B1130"/><g fill="#B9C0DC"><rect x="210" y="218" width="110" height="6" rx="3"/><rect x="210" y="230" width="90" height="6" rx="3"/></g><rect x="210" y="246" width="56" height="18" rx="9" fill="#F2C94C"/><rect class="scan" x="210" y="238" width="18" height="3" rx="1.5" fill="#3D6BF5"/></g>'
   + '<g class="ring r2"><rect x="380" y="240" width="56" height="44" rx="8" fill="#FFFFFF"/><rect x="374" y="230" width="68" height="14" rx="7" fill="#F2C94C"/><g fill="#0B1130"><circle cx="398" cy="256" r="2.6"/><circle cx="408" cy="256" r="2.6"/><circle cx="418" cy="256" r="2.6"/><circle cx="398" cy="268" r="2.6"/><circle cx="408" cy="268" r="2.6"/><circle cx="418" cy="268" r="2.6"/></g></g>'
   + '<g class="bob"><rect x="112" y="226" width="56" height="62" rx="4" fill="#F2C94C"/><rect x="120" y="218" width="56" height="62" rx="4" fill="#FFF4CC" stroke="#E0B232" stroke-width="2"/><g fill="#B9C0DC"><rect x="128" y="232" width="38" height="5" rx="2.5"/><rect x="128" y="244" width="30" height="5" rx="2.5"/><rect x="128" y="256" width="34" height="5" rx="2.5"/></g></g>'
  ,
 'negozi-retail': BASE
   + '<rect x="130" y="170" width="300" height="200" fill="#2A3B8C"/><path d="M118 170h324l-14-40H132z" fill="#3A4DAA"/>'
   + ''.join(f'<path d="M{132+i*31} 170v14a15 15 0 0 0 31 0v-14" fill="{"#F2C94C" if i%2==0 else "#FFFFFF"}"/>' for i in range(10))
   + '<rect x="150" y="220" width="130" height="150" fill="#1A2350"/><rect x="300" y="220" width="110" height="80" rx="4" fill="#C9D6FF"/><g fill="#5B7BF0"><rect x="316" y="250" width="22" height="34" rx="3"/><rect x="346" y="240" width="22" height="44" rx="3"/><rect x="376" y="256" width="20" height="28" rx="3"/></g>'
   + '<text x="280" y="160" text-anchor="middle" font-family="Poppins, sans-serif" font-size="15" font-weight="800" fill="#FFFFFF">NEGOZIO</text>'
   + '<g class="bob"><rect x="186" y="270" width="60" height="92" rx="8" fill="#FFFFFF"/><rect x="194" y="280" width="44" height="28" rx="3" fill="#0B1130"/><text x="216" y="299" text-anchor="middle" font-family="Poppins, sans-serif" font-size="11" font-weight="700" fill="#22A559">OK</text><g fill="#B9C0DC"><circle cx="202" cy="322" r="3"/><circle cx="216" cy="322" r="3"/><circle cx="230" cy="322" r="3"/><circle cx="202" cy="336" r="3"/><circle cx="216" cy="336" r="3"/><circle cx="230" cy="336" r="3"/></g></g>'
   + '<g fill="none" stroke="#F2C94C" stroke-width="4" stroke-linecap="round"><path class="sig s3" d="M330 336a40 40 0 0 1 56 0"/><path class="sig s2" d="M342 348a22 22 0 0 1 32 0"/></g><circle cx="358" cy="362" r="4" fill="#F2C94C"/>',
 'privati-condomini': BASE
   + '<rect x="290" y="130" width="140" height="240" fill="#2A3B8C"/><polygon points="290,130 304,116 444,116 430,130" fill="#3A4DAA"/><rect x="430" y="130" width="14" height="240" fill="#1C2868"/>'
   + ''.join(f'<rect{" class=\"win w%d\"" % (2+(i*3+j)%5) if (i+j)%2==0 else ""} x="{304+j*40}" y="{146+i*40}" width="26" height="18" fill="{"#F2C94C" if (i+j)%2==0 else "#5B7BF0"}"/>' for i in range(5) for j in range(3))
   + '<rect x="346" y="336" width="28" height="34" fill="#0B1130"/>'
   + '<polygon points="96,260 176,200 256,260" fill="#3A4DAA"/><rect x="112" y="260" width="128" height="110" fill="#2A3B8C"/><rect x="164" y="316" width="26" height="54" fill="#0B1130"/><rect class="win w3" x="128" y="282" width="26" height="20" fill="#F2C94C"/><rect x="200" y="282" width="26" height="20" fill="#5B7BF0"/>'
   + '<g fill="none" stroke="#F2C94C" stroke-width="4" stroke-linecap="round"><path class="sig s3" d="M148 180a40 40 0 0 1 56 0"/><path class="sig s2" d="M160 192a22 22 0 0 1 32 0"/></g><circle cx="176" cy="204" r="4" fill="#F2C94C"/>'
   + '<g class="bob"><rect x="452" y="236" width="40" height="22" rx="5" fill="#FFFFFF"/><circle cx="464" cy="247" r="6" fill="#0B1130"/><circle class="beacon" cx="484" cy="243" r="3" fill="#FF5A4E"/></g>'
   + '<path d="M240 340 H290" stroke="#F2C94C" stroke-width="3"/><path class="fiber" d="M240 340 H290" stroke="#FFF4CC" stroke-width="5" stroke-linecap="round"/>'
   + lbl(176, 392, 'Casa') + lbl(367, 392, 'Condominio'),
}
PAGINE = [
 dict(cart='aziende', nome='Aziende', kicker='AZIENDE', h1='Connessi, sempre. Su ogni sede.',
  lead='Fibra con banda garantita, collegamenti tra le sedi, una linea di backup, centralino con intelligenza artificiale e server nel nostro datacenter. Un solo referente per tutto.',
  desc='Soluzioni Idealogy per le aziende: fibra FTTO e GBE con banda garantita e più sedi, linea di backup, centralino in cloud con IA, datacenter e backup.',
  aria='La sede e la filiale dell\'azienda collegate in fibra tra loro e al cloud, con una linea di backup',
  fa=('Banda garantita', 'fibra dedicata attiva', True), fb=('Linea di backup', 'pronta a subentrare', False),
  esig=[('Mai fermi', 'Se la linea si ferma, si ferma l\'azienda: servono banda garantita e una seconda linea.'), ('Più sedi, una rete', 'Sedi e filiali devono lavorare insieme, sugli stessi programmi e numeri.'), ('Tante chiamate', 'Clienti e fornitori devono trovare sempre la persona giusta.')],
  sol=[('fibra', 'Fibra FTTO e GBE, anche su più sedi', 'Banda garantita e simmetrica, collegamenti tra sede e filiali, profili su progetto.', '../connettivita-fibra/', 'Connettività in fibra'),
       ('backup', 'Linea di backup', 'Una seconda linea che subentra se la principale si ferma, per non restare mai senza connessione.', '../connettivita-fibra/', 'Connettività in fibra'),
       ('pbx', 'Centralino in cloud con IA', 'Idealogy PBX con Idealogylogòs: risponditore, code e un\'IA che smista le chiamate con un riassunto.', '../centralino-cloud/', 'Centralino in cloud'),
       ('dc', 'Datacenter e backup', 'Server virtuali, backup e ripartenza in caso di guasto, nel datacenter Idealogy in Italia.', '../datacenter-cloud/', 'Datacenter e cloud')]),
 dict(cart='studi-professionali', nome='Studi professionali', kicker='STUDI PROFESSIONALI', h1='Lo studio sempre raggiungibile.',
  lead='Per commercialisti, legali, consulenti e studi medici: fibra con il profilo giusto, centralino con app per rispondere anche fuori studio, IA per gli appuntamenti, posta, PEC e archivi al sicuro.',
  desc='Soluzioni Idealogy per studi professionali: fibra FTTH e FTTC, centralino con app, intelligenza artificiale per gli appuntamenti, posta, PEC e backup degli archivi.',
  aria='La scrivania dello studio con computer, telefono e documenti sempre collegati',
  fa=('Appuntamento fissato', 'promemoria inviato', True), fb=('PEC ricevuta', 'nella casella dello studio', False),
  esig=[('Clienti che chiamano', 'Telefonate continue mentre lavori: nessuna deve andare persa.'), ('Fuori studio', 'In tribunale, da un cliente o a casa: lo studio deve seguirti.'), ('Archivi preziosi', 'Pratiche e documenti dei clienti vanno protetti e conservati.')],
  sol=[('fibra', 'Fibra FTTH o FTTC', 'Il profilo Basic o Professional in base alle persone dello studio, con linee voce e numeri su misura.', '../connettivita-fibra/', 'Connettività in fibra'),
       ('pbx', 'Centralino con app', 'Rispondi con il numero dello studio anche dal cellulare, ovunque ti trovi.', '../centralino-cloud/', 'Centralino in cloud'),
       ('ia', 'IA per gli appuntamenti', 'Idealogylogòs prende gli appuntamenti, manda i promemoria e ti passa solo le chiamate che servono.', '../intelligenza-artificiale/', 'Intelligenza artificiale'),
       ('mail', 'Posta, PEC e archivi al sicuro', 'Caselle e PEC sul dominio dello studio, archivi protetti da copie di sicurezza nel datacenter.', '../siti-web-domini-email/', 'Web, domini ed email')]),
 dict(cart='negozi-retail', nome='Negozi e retail', kicker='NEGOZI E RETAIL', h1='Il negozio non si ferma.',
  lead='Una linea stabile per cassa e POS, il Wi-Fi per i clienti, un numero unico per i punti vendita e il negozio anche online.',
  desc='Soluzioni Idealogy per negozi e retail: linea stabile per cassa e POS, Wi-Fi per i clienti, numero unico e centralino, sito ed e-commerce.',
  aria='Un negozio con il terminale POS che approva un pagamento e il Wi-Fi per i clienti',
  fa=('Pagamento approvato', 'linea stabile', True), fb=('Wi-Fi clienti', 'separato dalla cassa', False),
  esig=[('Cassa sempre attiva', 'Se il POS non va, non incassi: la linea deve essere stabile.'), ('Clienti connessi', 'Chi entra in negozio si aspetta il Wi-Fi.'), ('Più punti vendita', 'Un numero solo per tutti i negozi, e le chiamate al punto giusto.')],
  sol=[('pos', 'Linea stabile per cassa e POS', 'Connessione in fibra affidabile per pagamenti, cassa e gestionale.', '../connettivita-fibra/', 'Connettività in fibra'),
       ('wifi', 'Wi-Fi per i clienti', 'Una rete Wi-Fi per i clienti, separata da quella della cassa.', '../contatti/?info=wifi-clienti#modulo', 'Chiedi informazioni'),
       ('pbx', 'Numero unico e centralino', 'Un numero per tutti i punti vendita, con le chiamate smistate al negozio giusto.', '../centralino-cloud/', 'Centralino in cloud'),
       ('web', 'Sito ed e-commerce', 'Il tuo negozio anche online, con prodotti e ordini che aggiorni da solo.', '../siti-web-domini-email/', 'Web, domini ed email')]),
 dict(cart='privati-condomini', nome='Privati e condomini', kicker='PRIVATI E CONDOMINI', h1='Internet e telefono di qualità, a casa.',
  lead='Fibra per la casa con il telefono, e per i condomini videosorveglianza, citofonia e Wi-Fi nelle parti comuni.',
  desc='Soluzioni Idealogy per privati e condomini: fibra per la casa con il telefono, videosorveglianza e citofonia, Wi-Fi nelle parti comuni.',
  aria='Una casa e un condominio collegati in fibra, con Wi-Fi e videocamera nelle parti comuni',
  fa=('Fibra attiva', 'internet e telefono', True), fb=('Parti comuni', 'Wi-Fi e videosorveglianza', False),
  esig=[('Tutta la famiglia connessa', 'Lavoro da casa, scuola, film e giochi: tutti insieme, senza rallentamenti.'), ('Il telefono di casa', 'Il numero fisso che usi da sempre, con la stessa linea.'), ('Un condominio sicuro', 'Ingressi e parti comuni sotto controllo, e Wi-Fi dove serve.')],
  sol=[('fibra', 'Fibra per la casa', 'FTTH o FTTC in base alla copertura, con il telefono di casa.', '../connettivita-fibra/', 'Connettività in fibra'),
       ('cam', 'Videosorveglianza e citofonia', 'Per le parti comuni del condominio: ingressi, garage e cortili.', '../contatti/?info=videosorveglianza#modulo', 'Chiedi informazioni'),
       ('wifi', 'Wi-Fi nelle parti comuni', 'Rete Wi-Fi negli spazi condivisi del condominio.', '../contatti/?info=wifi-condominio#modulo', 'Chiedi informazioni'),
       ('fibra', 'Verifica la copertura', 'Scopri quale fibra arriva a casa tua o nel tuo condominio.', '../verifica-copertura/', 'Verifica copertura')]),
]
src = (R / 'contatti/index.html').read_text()
mid = src[src.index('</style>') + len('</style>\n'):src.index('<main id="contenuto">')]
tail = re.sub(r'<script>\n/\* Richieste di demo.*?</script>\n', '', src[src.index('</main>') + len('</main>\n'):], flags=re.S)
for p in PAGINE:
    head = src[:src.index('<style>')].replace('<title>Contatti – Idealogy</title>', f'<title>{p["nome"]} – Idealogy</title>')
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{p["desc"]}">', head)
    fa, fb = p['fa'], p['fb']
    float_a = f'<div class="float s-a bob b-late" aria-hidden="true"><span class="float-ico bg-ok">{OK}</span><span class="float-txt"><strong>{fa[0]}</strong><span class="ok-txt"><span class="pulse-g live-g"></span>{fa[1]}</span></span></div>'
    float_b = f'<div class="float s-b bob b-mid" aria-hidden="true"><span class="float-ico bg-navy"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F2C94C" stroke-width="2.2" aria-hidden="true"><path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1" fill="#F2C94C"/></svg></span><span class="float-txt"><strong>{fb[0]}</strong><span>{fb[1]}</span></span></div>'
    esig = ''.join(f'<li><span class="q" aria-hidden="true">{i+1}</span><div><h3>{t}</h3><p>{d}</p></div></li>' for i, (t, d) in enumerate(p['esig']))
    sol = ''.join(f'<a href="{href}" class="svc"><span class="svc-ico {I[k][0]}">{I[k][1]}</span><h3>{t}</h3><p>{d}</p><span class="more">{lk} →</span></a>\n      ' for k, t, d, href, lk in p['sol'])
    body = f'''<main id="contenuto">

<!-- Testata -->
<section class="pg-hero" aria-labelledby="pg-title">
  <div class="pg-hero-in pg-split">
    <div class="pg-txt">
      <p class="kicker in"><span class="pulse live" aria-hidden="true"></span>{p["kicker"]}</p>
      <h1 id="pg-title" class="in d1">{p["h1"]}</h1>
      <p class="pg-lead in d2">{p["lead"]}</p>
      <div class="pg-act in d3">
        <a href="../verifica-copertura/" class="cta btn btn-sun">Verifica la copertura</a>
        <a href="../contatti/?preventivo={p['cart']}#modulo" class="btn btn-ghost">Chiedi un preventivo</a>
      </div>
    </div>
    <div class="pg-art in pop">
      <svg viewBox="0 0 560 440" width="100%" height="100%" role="img" aria-label="{p["aria"]}">{ART[p["cart"]]}</svg>
      {float_a}
      {float_b}
    </div>
  </div>
</section>

<!-- Esigenze -->
<section class="sec" aria-labelledby="esig-title">
  <p class="eyebrow"><span class="dots" aria-hidden="true">●●● </span>COSA TI SERVE</p>
  <h2 class="h-sec" id="esig-title">Le esigenze che conosciamo bene.</h2>
  <ul class="esig">{esig}</ul>
</section>

<!-- Soluzioni -->
<section class="sec-white" aria-labelledby="sol-title">
  <div class="sec">
    <p class="eyebrow"><span class="dots" aria-hidden="true">●●● </span>LE NOSTRE SOLUZIONI</p>
    <h2 class="h-sec" id="sol-title">Cosa ti proponiamo.</h2>
    <div class="svc-grid">
      {sol}</div>
  </div>
</section>

<!-- Come si parte -->
<section class="sec" aria-labelledby="passi-title">
  <p class="eyebrow"><span class="dots" aria-hidden="true">●●● </span>COME SI PARTE</p>
  <h2 class="h-sec" id="passi-title">Tre passi per essere connessi.</h2>
  <ol class="passi">
    <li><span class="n n-sun">1</span><div><h3>Verifica di copertura</h3><p>Controlliamo la tecnologia disponibile al tuo indirizzo.</p></div></li>
    <li><span class="n n-blue">2</span><div><h3>Proposta su misura</h3><p>Le soluzioni giuste per te, con un preventivo chiaro.</p></div></li>
    <li><span class="n n-ok">{CK}</span><div><h3>Attivazione</h3><p>Configuriamo tutto e ti seguiamo con un solo referente.</p></div></li>
  </ol>
</section>

<!-- Fascia finale -->
<section class="band" aria-labelledby="band-title">
  <div class="band-in">
    <p id="band-title">Vuoi sapere cosa possiamo fare per te?</p>
    <a href="../contatti/?info={p['cart']}#modulo" class="btn btn-navy">Scrivici →</a>
  </div>
</section>

</main>
'''
    d = R / p['cart']; d.mkdir(exist_ok=True)
    css = CSS.replace('__NOME__', p['nome'])
    if p['cart'] in ('aziende', 'privati-condomini'):
        css = css.replace('.s-b{left:0;bottom:6%}', '.s-b{left:0;top:2%}')
    (d / 'index.html').write_text(head + css + mid + body + tail)
    print('scritta', p['cart'])
