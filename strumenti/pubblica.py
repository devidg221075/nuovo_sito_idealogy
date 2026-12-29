#!/usr/bin/env python3
"""Pubblica `pacchetto/` sul server via FTPS (FTP cifrato). La lancia GitHub: .github/workflows/pubblica.yml.

  python3 strumenti/pubblica.py             prova: dice che cosa cambierebbe, non scrive niente
  python3 strumenti/pubblica.py --pubblica  carica i file cambiati
  --tutto                                   ricarica tutto, anche i file che risultano uguali

Accesso, solo da variabili d'ambiente: SITO_SERVER, SITO_UTENTE, SITO_PASSWORD, SITO_CARTELLA.

Regole:
- non cancella mai niente sul server;
- non tocca mai i file in PROTETTI (chiavi, database, .htaccess principale);
- se la cartella non sembra quella del sito, si ferma prima di scrivere;
- ogni file arriva con un nome provvisorio e prende il suo solo quando è completo;
- il registro su GitHub è pubblico: mai scrivere qui il nome del server, la cartella o le sue risposte.
"""
import ftplib
import hashlib
import io
import json
import os
import pathlib
import ssl
import sys

PACCHETTO = pathlib.Path(__file__).resolve().parent.parent / 'pacchetto'
STATO = 'lib/pubblicato.json'  # impronte dell'ultima pubblicazione; lib/ non si apre dal web
PROVVISORIO = '.in-arrivo'
PROTETTI = {'.htaccess', 'htaccess-da-unire.txt', 'lib/segreto.php', 'lib/posta.php', 'lib/dati.php',
            'lib/logos-chiave.php', 'lib/logos-spesa.json', STATO}
SEGNI = ('invia.php', 'assets/sito.css', 'lib/persona.php')  # se mancano, non è la cartella del sito


class Stop(Exception):
    pass


class Ftps(ftplib.FTP_TLS):
    """Molti server vogliono che il canale dei dati riprenda la sessione cifrata di quello dei comandi."""
    def ntransfercmd(self, cmd, rest=None):
        conn, dim = ftplib.FTP.ntransfercmd(self, cmd, rest)
        if self._prot_p:
            conn = self.context.wrap_socket(conn, server_hostname=self.host, session=self.sock.session)
        return conn, dim


def spiega(e):
    """L'errore in parole semplici, senza riportare quello che ha scritto il server."""
    if isinstance(e, ssl.SSLCertVerificationError):
        return 'il certificato non corrisponde al nome del server: in SITO_SERVER serve il nome indicato dall\'hosting per FTPS'
    if isinstance(e, ftplib.Error):
        codice = str(e)[:3]
        return {'530': 'utente o password non accettati', '550': 'cartella o file non raggiungibile con questo accesso',
                '552': 'spazio esaurito sul server', '553': 'il server non permette di scrivere qui'}.get(codice, f'il server ha risposto con il codice {codice if codice.isdigit() else "sconosciuto"}')
    if isinstance(e, EOFError):
        return 'il server ha chiuso il collegamento'
    if isinstance(e, (TimeoutError, OSError)):
        return 'il server non risponde: indirizzo sbagliato, FTPS spento o GitHub bloccato dal firewall'
    return type(e).__name__


def impronta(dati):
    return hashlib.sha256(dati).hexdigest()


def locali():
    if not (PACCHETTO / 'index.html').is_file():
        raise Stop('manca pacchetto/: lancia prima strumenti/prepara-ftp.py')
    if '<meta name="robots" content="noindex' in (PACCHETTO / 'index.html').read_text(encoding='utf-8'):
        raise Stop('pacchetto/ è quello di prova, nascosto a Google: non va sul sito vero')
    tutti = {f.relative_to(PACCHETTO).as_posix(): f.read_bytes() for f in PACCHETTO.rglob('*') if f.is_file()}
    return {n: d for n, d in tutti.items() if n not in PROTETTI}


def ordine(nome):
    """Prima immagini, stili e script, poi il PHP, per ultime le pagine che li usano."""
    return (2 if nome.endswith('.html') else 1 if nome.endswith('.php') else 0, nome)


def leggi(ftp, nome):
    b = io.BytesIO()
    ftp.retrbinary('RETR ' + nome, b.write)
    return b.getvalue()


def misura(ftp, nome):
    """La dimensione del file sul server, None se non c'è."""
    try:
        return ftp.size(nome)
    except ftplib.error_perm as e:
        if str(e)[:3] == '550':
            return None
        raise


def entra():
    v = {n: os.environ.get(n, '').strip() for n in ('SITO_SERVER', 'SITO_UTENTE', 'SITO_PASSWORD', 'SITO_CARTELLA')}
    mancano = [n for n in v if not v[n]]
    if mancano:
        raise Stop('mancano nelle impostazioni protette di GitHub: ' + ', '.join(mancano))
    server, _, porta = v['SITO_SERVER'].partition(':')
    ftp = Ftps(context=ssl.create_default_context(), timeout=40)
    ftp.connect(server, int(porta or 21))
    ftp.login(v['SITO_UTENTE'], v['SITO_PASSWORD'])  # passa da solo al canale cifrato prima di mandare la password
    ftp.prot_p()
    ftp.cwd(v['SITO_CARTELLA'])
    ftp.voidcmd('TYPE I')
    if any(misura(ftp, s) is None for s in SEGNI):
        raise Stop('in SITO_CARTELLA non trovo il sito Idealogy: non scrivo niente. Controlla il percorso')
    return ftp


def crea_cartelle(ftp, nome, fatte):
    parti = nome.split('/')[:-1]
    for i in range(1, len(parti) + 1):
        c = '/'.join(parti[:i])
        if c in fatte:
            continue
        fatte.add(c)
        try:
            ftp.mkd(c)
        except ftplib.error_perm as e:
            if str(e)[:3] not in ('550', '521'):  # c'è già
                raise


def carica(ftp, nome, dati):
    provvisorio = nome + PROVVISORIO
    ftp.storbinary('STOR ' + provvisorio, io.BytesIO(dati))
    if misura(ftp, provvisorio) != len(dati):
        raise Stop(f'{nome} è arrivato incompleto: quello che c\'era prima è rimasto al suo posto')
    ftp.rename(provvisorio, nome)


def main():
    pubblica, tutto = '--pubblica' in sys.argv, '--tutto' in sys.argv
    file = locali()
    nuove = {n: impronta(d) for n, d in file.items()}
    ftp = entra()
    prima = json.loads(leggi(ftp, STATO)) if misura(ftp, STATO) is not None else {}
    # Uguale solo se lo dicono l'impronta dell'ultima volta e la dimensione di adesso (qualcuno può aver caricato uno zip a mano)
    cambiati = sorted((n for n in file if tutto or prima.get('file', {}).get(n) != nuove[n] or misura(ftp, n) != len(file[n])), key=ordine)
    tolti = sorted(set(prima.get('file', {})) - set(file))
    regole = PACCHETTO / 'htaccess-da-unire.txt'
    regole = impronta(regole.read_bytes()) if regole.is_file() else ''

    print(f'{len(file)} file nel sito, {len(cambiati)} da caricare' + ('' if prima else ' (prima pubblicazione: si caricano tutti)'))
    for n in cambiati if prima else []:
        print('  ' + n)
    if tolti:
        print('Non fanno più parte del sito. Sul server restano, si tolgono a mano:', *tolti, sep='\n  ')
    if prima and prima.get('regole') != regole:
        print('ATTENZIONE: sono cambiate le regole di .htaccess. Quel file non si tocca da qui: va aggiornato a mano.')
    if not pubblica:
        print('Era una prova: sul server non è cambiato niente.')
        ftp.quit()
        return
    fatte = set()
    for i, n in enumerate(cambiati, 1):
        crea_cartelle(ftp, n, fatte)
        carica(ftp, n, file[n])
        if i % 50 == 0:
            print(f'  {i} di {len(cambiati)}')
    # Rilettura di controllo: home, stili, moduli e fino a dieci dei file appena caricati
    for n in dict.fromkeys(['index.html', 'assets/sito.css', 'invia.php'] + cambiati[-10:]):
        if impronta(leggi(ftp, n)) != nuove[n]:
            raise Stop(f'{n} sul server è diverso da quello mandato: rilancia la pubblicazione con «tutto»')
    carica(ftp, STATO, json.dumps({'versione': os.environ.get('GITHUB_SHA', '')[:7], 'regole': regole, 'file': nuove}).encode())
    print(f'Pubblicato: {len(cambiati)} file caricati e riletti. Nessun file cancellato.')
    ftp.quit()


if __name__ == '__main__':
    try:
        main()
    except Stop as e:
        sys.exit(f'FERMO: {e}.')
    except (ftplib.Error, OSError, EOFError, ValueError) as e:
        sys.exit(f'FERMO: {spiega(e)}. Se si è fermato a metà, rilancia: riprende da solo.')
