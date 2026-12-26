/* Sito Idealogy: comportamenti comuni a tutte le pagine (menù, menù a cassetto, modulo «Scrivi», invio dei moduli, Esc).
   Le icone sono <svg>: per nasconderle serve l'attributo hidden (la proprietà .hidden esiste solo sugli elementi HTML) */

/* Menù a tendina (Servizi, Contatti): si aprono col clic, uno alla volta, e si chiudono scegliendo una voce o uscendo col mouse */
const tendine=[...document.querySelectorAll('.has-drop')].map(li=>{
  const b=li.querySelector('button'); return {li,b,m:document.getElementById(b.getAttribute('aria-controls'))};
});
function tendina(v,apri){
  v.m.hidden=!apri; v.b.setAttribute('aria-expanded',apri);
  // su uno schermo basso (o con la barra di un avviso) la tendina non esce dal fondo: si accorcia e scorre
  if(apri){ const m=v.m.style; m.maxHeight=m.overflowY=''; const posto=innerHeight-v.m.getBoundingClientRect().top-12; if(v.m.offsetHeight>posto){ m.maxHeight=posto-28+'px'; m.overflowY='auto'; } } // 28 = bordo interno della tendina, sopra e sotto
}
tendine.forEach(v=>{
  v.b.addEventListener('click',()=>{ const apri=v.m.hidden; tendine.forEach(w=>tendina(w,false)); tendina(v,apri); });
  // uscendo col mouse si chiude dopo un quarto di secondo, e solo se il mouse è davvero fuori: chi sborda per sbaglio non la perde
  v.li.addEventListener('mouseleave',()=>{ clearTimeout(v.esce); v.esce=setTimeout(()=>{ if(!v.li.matches(':hover')) tendina(v,false); },250); });
  // scelta una voce il menù si chiude: serve quando porta a un punto della pagina già aperta (es. La nostra mission)
  v.m.addEventListener('click',e=>{ if(e.target.closest('a')) tendina(v,false); });
});

/* Menù a cassetto (telefono e tablet) */
const burger=document.getElementById('burger'), menuMob=document.getElementById('menu-mobile');
function mobile(apri){
  menuMob.hidden=!apri;
  burger.setAttribute('aria-expanded',apri);
  burger.setAttribute('aria-label',apri?'Chiudi il menu':'Apri il menu');
  burger.querySelector('.ico-menu').toggleAttribute('hidden',apri);
  burger.querySelector('.ico-chiudi').toggleAttribute('hidden',!apri);
}
burger.addEventListener('click',()=>mobile(menuMob.hidden));
menuMob.addEventListener('click',e=>{ if(e.target.closest('a')) mobile(false); });
menuMob.querySelectorAll('.mob-btn').forEach(b=>{
  const sub=document.getElementById(b.getAttribute('aria-controls'));
  b.addEventListener('click',()=>{ sub.hidden=!sub.hidden; b.setAttribute('aria-expanded',!sub.hidden); });
});

/* Modulo «Scrivi» a comparsa: c'è nelle pagine che lo hanno; in Contatti «Scrivi» porta al modulo della pagina */
const modulo=document.getElementById('contatti'), apriCt=document.getElementById('apri-contatti');
function contatti(apri){
  modulo.hidden=!apri;
  if(apri){ mostraModulo(modulo); mobile(false); document.getElementById('dialogo').focus(); }
  else if(apriCt) apriCt.focus();
}
if(modulo){
  if(apriCt) apriCt.addEventListener('click',e=>{ e.preventDefault(); contatti(true); });
  modulo.querySelectorAll('[data-chiudi]').forEach(b=>b.addEventListener('click',()=>contatti(false)));
}

/* Rete di sicurezza dei moduli: se il server o la connessione fermano l'invio, chi scrive può mandare lo stesso testo
   dalla sua posta. L'email si prepara solo al tocco e resta nel browser: mai dentro un link, o finirebbe nelle statistiche. */
const POSTA='info@idealogy.it';
function emailPronta(f){
  const nome=e=>{ const c=e.cloneNode(true); c.querySelectorAll('.req').forEach(x=>x.remove()); return c.textContent.trim().replace(/[?:]$/,''); };
  const dati=new Map(), testo=f.elements.messaggio, e=f.elements;
  for(const c of e){
    const v=(c.value||'').trim(), scelta=c.type==='radio'||c.type==='checkbox';
    if(!c.name||!v||c.disabled||c===testo||c.type==='hidden'||c.name==='sito'||c.name==='privacy'||(scelta&&!c.checked)) continue;
    const k=nome(scelta?c.closest('fieldset').querySelector('legend'):f.querySelector(`label[for="${c.id}"]`));
    dati.set(k,dati.has(k)?dati.get(k)+', '+v:v);
  }
  const tipo=e.argomento&&e.argomento.value||{assistenza:'Assistenza',partner:'Diventa partner'}[e.pagina&&e.pagina.value]||'Messaggio';
  const per=e.interesse&&!e.interesse.disabled&&e.interesse.value;
  const oggetto=`Dal sito: ${tipo} – ${per?per+' – ':''}${e.nome.value.trim()}`, pagina=document.querySelector('link[rel="canonical"]');
  const corpo=m=>[...[...dati].map(([k,v])=>`${k}: ${v}`),...(m?['',m]:[]),'',
    ...(e.privacy&&e.privacy.checked?["Ho letto l'informativa privacy e acconsento a essere ricontattato."]:[]),...(pagina?['Scritto dalla pagina '+pagina.href]:[])].join('\n').replace(/\r?\n/g,'\r\n');
  const link=m=>`mailto:${POSTA}?subject=${encodeURIComponent(oggetto)}&body=${encodeURIComponent(corpo(m))}`;
  /* Alcuni programmi di posta tagliano i testi oltre i 2000 caratteri: meglio accorciare e dirlo */
  const intero=testo?testo.value.trim():''; let m=intero, lettere=[...intero];
  while(link(m).length>1900&&lettere.length){ lettere=lettere.slice(0,Math.floor(lettere.length*.9)); m=lettere.join('')+'… [incolla qui il testo completo]'; }
  return {link:link(m),testo:oggetto+'\r\n\r\n'+corpo(intero),corto:m!==intero};
}
async function copia(t){
  try{ await navigator.clipboard.writeText(t); return true; }
  catch(x){
    const a=document.createElement('textarea'); a.value=t; a.style.cssText='position:fixed;opacity:0'; document.body.append(a); a.select();
    let ok=false; try{ ok=document.execCommand('copy'); }catch(y){} a.remove(); return ok;
  }
}
function salvagente(f){
  const q=document.createElement('div'); q.className='salva'; q.setAttribute('role','alert'); q.hidden=true;
  q.innerHTML=`<p class="salva-t"></p>
    <p>Puoi riprovare, oppure mandarcelo dalla tua posta: è già tutto scritto, devi solo premere «Invia».</p>
    <div class="salva-b"><button type="button" class="btn-dark">Mandalo con la tua email</button><button type="button" class="salva-c">Copia il messaggio</button></div>
    <p class="note" role="status"></p>`;
  f.querySelector('.form-err').after(q);
  const nota=q.querySelector('.note'), [manda,prendi]=q.querySelectorAll('button');
  manda.addEventListener('click',async()=>{
    if(!f.reportValidity()) return;
    const p=emailPronta(f), copiato=p.corto?copia(p.testo):null;
    location.href=p.link;
    nota.textContent=p.corto
      ?(await copiato?"Il messaggio è lungo: l'abbiamo copiato per intero, incollalo nell'email.":'Il messaggio è lungo: tocca «Copia il messaggio» e incollalo nell\'email.')
      :`Se la tua posta non si apre, tocca «Copia il messaggio» e incollalo in un'email a ${POSTA}.`;
  });
  prendi.addEventListener('click',async()=>{
    if(!f.reportValidity()) return;
    nota.textContent=await copia(emailPronta(f).testo)?`Copiato. Incollalo in un'email a ${POSTA}.`:`Non riesco a copiarlo: scrivici a ${POSTA} o chiama lo 0575 403643.`;
  });
  return {
    mostra(t){ q.querySelector('.salva-t').textContent=t||"Il messaggio non è partito, ma non l'hai perso."; nota.textContent=`Puoi anche scriverci a ${POSTA} o chiamare lo 0575 403643.`; q.hidden=false; q.scrollIntoView({block:'nearest'}); },
    nascondi(){ q.hidden=true; }
  };
}

/* Controllo «sei una persona» dei moduli (al posto di un captcha: niente servizi esterni e niente cookie).
   Al tocco il browser fa un piccolo calcolo su un gettone firmato dal server (vedi lib/persona.php). */
const K256=(()=>{ const k=[]; let n=2; while(k.length<64){ let primo=true; for(let i=2;i*i<=n;i++) if(n%i===0){ primo=false; break; } if(primo) k.push((Math.cbrt(n)%1)*4294967296|0); n++; } return k; })();
/* Prima parola dello SHA-256 di un testo corto (fino a 55 lettere): basta per contare gli zeri iniziali */
const W=new Int32Array(64);
function sha1aParola(t){
  W.fill(0,0,16);
  for(let i=0;i<t.length;i++) W[i>>2]|=t.charCodeAt(i)<<(24-(i&3)*8);
  W[t.length>>2]|=0x80<<(24-(t.length&3)*8); W[15]=t.length*8;
  for(let i=16;i<64;i++){ const x=W[i-15],y=W[i-2]; W[i]=W[i-16]+W[i-7]+((x>>>7|x<<25)^(x>>>18|x<<14)^x>>>3)+((y>>>17|y<<15)^(y>>>19|y<<13)^y>>>10)|0; }
  let a=0x6a09e667,b=0xbb67ae85|0,c=0x3c6ef372,d=0xa54ff53a|0,e=0x510e527f,f=0x9b05688c|0,g=0x1f83d9ab,h=0x5be0cd19;
  for(let i=0;i<64;i++){
    const t1=h+((e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7))+(e&f^~e&g)+K256[i]+W[i]|0, t2=((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+(a&b^a&c^b&c)|0;
    h=g; g=f; f=e; e=d+t1|0; d=c; c=b; b=a; a=t1+t2|0;
  }
  return a+0x6a09e667>>>0;
}
async function trovaProva(n,bit){
  for(let k=0;;){
    for(const fine=k+4000;k<fine;k++) if(sha1aParola(n+':'+k)>>>(32-bit)===0) return String(k);
    await new Promise(ok=>setTimeout(ok));
  }
}
function controlloPersona(f,salva){
  const q=document.createElement('div'); q.className='umano';
  q.innerHTML=`<button type="button" role="checkbox" aria-checked="false" class="um-b">
    <svg class="um-luci" width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">${[[17,3],[10,10],[17,10],[24,10],[3,17],[10,17],[17,17],[24,17],[31,17],[10,24],[17,24],[24,24],[17,31]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" style="--d:${Math.hypot(x-17,y-17)/14}"/>`).join('')}<path d="M10 17.5l5 5 9.5-10.5" pathLength="1"/></svg>
    <span><strong>Confermo che sono una persona</strong><span class="um-nota">Un tocco: ferma i messaggi automatici</span></span></button>`;
  f.querySelector('.form-err').before(q);
  const b=q.querySelector('button'), nota=q.querySelector('.um-nota'), nota0=nota.textContent, indirizzo=f.getAttribute('action');
  let g=null, prova='', lavoro=null;
  const stato=(s,t)=>{ q.dataset.stato=s; b.setAttribute('aria-checked',String(s==='fatto')); nota.textContent=t; };
  const chiedi=async()=>{ const r=await fetch(indirizzo+'?controllo',{cache:'no-store'}); if(!r.ok) throw new TypeError(); g=await r.json(); g.preso=Date.now(); };
  /* Il gettone si chiede appena si inizia a scrivere: così quando si arriva in fondo è già pronto */
  f.addEventListener('focusin',()=>{ if(!g&&!lavoro&&indirizzo) lavoro=chiedi().catch(()=>{}).finally(()=>{ lavoro=null; }); });
  const conferma=async()=>{
    if(q.dataset.stato==='lavoro') return;
    stato('lavoro','Un attimo…');
    try{
      if(indirizzo){
        await lavoro;
        if(!g||Date.now()-g.preso>6600e3) await chiedi();
        prova=await trovaProva(g.n,g.bit);
      }
      stato('fatto','Fatto, grazie'); salva.nascondi();
      const e=f.querySelector('.form-err'); if(e.dataset.persona){ e.hidden=true; delete e.dataset.persona; }
    }catch(x){ g=null; stato('','Non riesco a controllare: verifica la connessione e tocca di nuovo'); salva.mostra('Il controllo non risponde, ma puoi scriverci lo stesso.'); }
  };
  b.addEventListener('click',()=>{ if(q.dataset.stato!=='fatto') conferma(); });
  return {
    fatto:()=>q.dataset.stato==='fatto', fuoco:()=>b.focus(), conferma,
    azzera(){ g=null; prova=''; stato('',nota0); },
    async aggiungi(dati){
      const manca=g?3500-(Date.now()-g.preso):0;   /* il server rifiuta chi compila in meno di tre secondi */
      if(manca>0) await new Promise(ok=>setTimeout(ok,manca));
      if(g){ dati.set('gettone',g.gettone); dati.set('prova',prova); }
      return dati;
    }
  };
}

/* Moduli di contatto: inviano a invia.php senza cambiare pagina.
   Un modulo senza action (anteprima pubblicata) non invia niente e mostra solo la conferma. */
function mostraModulo(box){ box.querySelector('[data-da-inviare]').hidden=false; box.querySelector('[data-inviato]').hidden=true; }
document.querySelectorAll('form[data-invio]').forEach(f=>{
  const box=f.closest('[data-modulo]'), err=f.querySelector('.form-err'), btn=f.querySelector('[type="submit"]'), salva=salvagente(f), persona=controlloPersona(f,salva);
  f.addEventListener('submit',async e=>{
    e.preventDefault(); err.hidden=true;
    /* Campi in cui basta compilarne uno (es. email o telefono) */
    const uno=f.querySelector('[data-almeno-uno]');
    if(uno&&![...uno.querySelectorAll('input')].some(i=>i.value.trim())){
      err.textContent='Scrivi almeno uno tra email e telefono.'; err.hidden=false; uno.querySelector('input').focus(); return;
    }
    if(!persona.fatto()){ err.textContent='Manca un tocco su «Confermo che sono una persona».'; err.dataset.persona='1'; err.hidden=false; persona.fuoco(); return; }
    salva.nascondi();
    const testo=btn.textContent; btn.disabled=true; btn.textContent='Invio in corso…';
    try{
      if(f.getAttribute('action')){
        const manda=async()=>{
          const r=await fetch(f.action,{method:'POST',body:await persona.aggiungi(new FormData(f)),headers:{Accept:'application/json'}});
          return {bene:r.ok,codice:r.status,...await r.json().catch(()=>({}))};
        };
        let esito=await manda();
        /* Bloccato senza spiegazioni: un modulo che allega una foto (Costruiscilo in 3D) può chiedere di riprovare senza */
        if(!esito.bene&&!esito.errore&&!f.dispatchEvent(new CustomEvent('bloccato',{cancelable:true}))) esito=await manda();
        /* Pagina aperta da troppo tempo: gettone nuovo e si riprova una volta, senza disturbare */
        if(esito.rinnova){ persona.azzera(); await persona.conferma(); if(persona.fatto()) esito=await manda(); }
        if(esito.codice===403||esito.codice===409) persona.azzera();
        if(!esito.bene||!esito.ok){
          /* 422, 409 o 403 con spiegazione: c'è qualcosa da correggere nel modulo. In tutti gli altri casi il blocco non dipende da chi scrive */
          const x=new Error(esito.errore||''); x.bloccato=esito.codice!==422&&esito.codice!==409&&!(esito.codice===403&&esito.errore); throw x;
        }
      }
      misuraInvio(f.elements.pagina?f.elements.pagina.value:'');
      f.reset(); persona.azzera();
      box.querySelector('[data-da-inviare]').hidden=true;
      const fatto=box.querySelector('[data-inviato]'); fatto.hidden=false; fatto.focus();
    }catch(x){
      if(x instanceof TypeError||x.bloccato) salva.mostra(x.bloccato&&x.message);
      else{ err.textContent=(x.message||'Il messaggio non è partito.')+' Riprova, oppure chiama lo 0575 403643.'; err.hidden=false; }
    }finally{ btn.disabled=false; btn.textContent=testo; }
  });
});
document.querySelectorAll('[data-di-nuovo]').forEach(b=>b.addEventListener('click',()=>{
  const box=b.closest('[data-modulo]'); mostraModulo(box); box.querySelector('input:not([type="hidden"])').focus();
}));

/* Moduli che si riempiono con i dati del link (es. indirizzo e comune scritti nella home) */
document.querySelectorAll('form[data-precompila]').forEach(f=>{
  new URLSearchParams(location.search).forEach((v,k)=>{ const c=f.elements[k]; if(c&&c.type!=='hidden'&&c.type!=='checkbox') c.value=v.slice(0,200); });
});

/* Domande che servono solo se è accesa un'altra scelta: data-solo-con="id della casella". Spente non si mandano */
document.querySelectorAll('[data-solo-con]').forEach(x=>{
  const c=document.getElementById(x.dataset.soloCon), vedi=()=>{ x.hidden=x.disabled=!c.checked; };
  c.addEventListener('change',vedi); c.form.addEventListener('reset',()=>setTimeout(vedi)); vedi();
});

/* Esc chiude il modulo «Scrivi», poi i menù aperti */
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape') return;
  if(modulo&&!modulo.hidden) contatti(false);
  else if(tendine.some(v=>!v.m.hidden)){ const v=tendine.find(v=>!v.m.hidden); tendina(v,false); v.b.focus(); }
  else if(!menuMob.hidden){ mobile(false); burger.focus(); }
});

/* Misura delle visite e della pubblicità: Google Analytics 4 e Google Ads.
   Finché qui sotto ci sono le X non parte niente: nessun banner, nessun cookie.
   Con i codici veri compare il banner e gli strumenti si caricano solo dopo il consenso. */
const MISURA={
  analytics:'G-XLXZ86NL3Z',            // Google Analytics 4: ID di misurazione
  ads:'AW-XXXXXXXXXX',                 // Google Ads: ID del tag
  conversioni:{                        // Google Ads: etichette delle conversioni (la parte dopo la barra in «AW-…/etichetta»)
    contatti:'XXXXXXXXXX', verifica:'XXXXXXXXXX', partner:'XXXXXXXXXX'
  }
};
const vero=v=>typeof v==='string'&&v.length>4&&!v.includes('XXXX');
const misuraAttiva=vero(MISURA.analytics)||vero(MISURA.ads);
const CHIAVE='idealogy-consenso', DURATA=180*24*3600*1000;   // la scelta vale 6 mesi, poi la richiediamo
let scelta=null, gtagPronto=false;
function leggiScelta(){
  try{ const c=JSON.parse(localStorage.getItem(CHIAVE)); if(c&&c.v===1&&Date.now()-c.quando<DURATA&&(c.ads||!vero(MISURA.ads))) return c; }catch(e){}
  return null;
}
function salvaScelta(stat,pubbl){
  /* «Accetta tutti» vale solo per gli strumenti nominati nel banner: quando si attiverà Google Ads, il consenso si richiede da capo */
  const ads=vero(MISURA.ads), c={v:1,stat:!!stat,pubbl:!!pubbl&&ads,ads,quando:Date.now()};
  try{ localStorage.setItem(CHIAVE,JSON.stringify(c)); }catch(e){}
  return c;
}
/* A Google va solo la pagina visitata: nell'indirizzo possono esserci via e comune scritti nella home, o quello che è stato costruito in 3D.
   Restano soltanto i codici delle campagne, che servono a sapere da quale annuncio si arriva. */
function soloPagina(u){
  try{ const x=new URL(u); [...x.searchParams.keys()].forEach(k=>{ if(!/^(utm_\w+|gclid|gbraid|wbraid|gad_\w+)$/.test(k)) x.searchParams.delete(k); }); x.hash=''; return x.href; }catch(e){ return ''; }
}
function avviaGoogle(c){
  const usaStat=c.stat&&vero(MISURA.analytics), usaAds=c.pubbl&&vero(MISURA.ads);
  const stato={analytics_storage:usaStat?'granted':'denied',ad_storage:usaAds?'granted':'denied',ad_user_data:usaAds?'granted':'denied',ad_personalization:usaAds?'granted':'denied'};
  if(!gtagPronto){
    if(!usaStat&&!usaAds) return;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){ dataLayer.push(arguments); };
    gtag('consent','default',stato);
    gtag('js',new Date());
    gtag('set',{page_location:soloPagina(location.href),page_referrer:soloPagina(document.referrer)});
    const s=document.createElement('script'); s.async=true;
    s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(usaStat?MISURA.analytics:MISURA.ads);
    document.head.appendChild(s); gtagPronto=true;
  }else gtag('consent','update',stato);   // consenso allargato dopo il primo caricamento
  if(usaStat&&!avviaGoogle.stat){ gtag('config',MISURA.analytics,{cookie_expires:395*24*3600}); avviaGoogle.stat=true; }   // cookie di statistica: 13 mesi
  if(usaAds&&!avviaGoogle.ads){ gtag('config',MISURA.ads); avviaGoogle.ads=true; }
}
function evento(nome,dati){ if(gtagPronto) gtag('event',nome,dati||{}); }
/* Invio di un modulo: evento per Analytics; per i moduli che portano clienti, anche la conversione di Google Ads */
function misuraInvio(pagina){
  evento('invio_modulo',{modulo:pagina||'altro'});
  const tipo=pagina==='home'?'contatti':pagina, etichetta=MISURA.conversioni[tipo];
  if(scelta&&scelta.pubbl&&vero(MISURA.ads)&&vero(etichetta)) evento('conversion',{send_to:MISURA.ads+'/'+etichetta});
}
/* Clic su telefono ed email */
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a[href^="tel:"],a[href^="mailto:"]');
  if(a) evento(a.href.startsWith('tel:')?'clic_telefono':'clic_email',{link:a.getAttribute('href').split('?')[0]});
});

/* Banner per il consenso: «Rifiuta», «Scegli» e «Accetta» hanno lo stesso peso; la X vale come «Rifiuta» */
function bannerConsenso(daUtente){
  let b=document.getElementById('consenso');
  if(b){ b.hidden=false; b.querySelector('.cs-b').focus(); return; }
  const cookie=document.querySelector('a[href$="cookie/"]');
  const linkCookie=cookie?cookie.getAttribute('href'):'cookie/';
  const conStat=vero(MISURA.analytics), conAds=vero(MISURA.ads);   // il banner parla solo degli strumenti attivi
  b=document.createElement('div'); b.id='consenso'; b.className='consenso';
  b.setAttribute('role','region'); b.setAttribute('aria-label','Consenso ai cookie');
  b.innerHTML=`<div class="cs-in">
    <button type="button" class="cs-x" data-cs="rifiuta" aria-label="Chiudi e rifiuta i cookie facoltativi"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <p class="cs-t">I cookie li scegli tu</p>
    <p class="cs-p">Con il tuo consenso usiamo i cookie di ${conAds?'Google Analytics, per capire come viene usato il sito, e di Google Ads, per misurare i risultati della pubblicità':'Google Analytics, per capire come viene usato il sito e migliorarlo'}. Puoi cambiare idea quando vuoi da «Preferenze cookie» in fondo alla pagina. <a href="${linkCookie}">Leggi la cookie policy</a>.</p>
    <div class="cs-scelte" hidden>
      <label class="cs-opz"><input type="checkbox" checked disabled> <span><strong>Necessari</strong> ricordano le tue scelte, sempre attivi</span></label>
      ${conStat?'<label class="cs-opz"><input type="checkbox" name="stat"> <span><strong>Statistiche</strong> Google Analytics</span></label>':''}
      ${conAds?'<label class="cs-opz"><input type="checkbox" name="pubbl"> <span><strong>Pubblicità</strong> Google Ads</span></label>':''}
    </div>
    <div class="cs-btn">
      <button type="button" class="cs-b" data-cs="rifiuta">Rifiuta</button>
      <button type="button" class="cs-b" data-cs="scegli" aria-expanded="false">Scegli</button>
      <button type="button" class="cs-b" data-cs="salva" hidden>Salva le scelte</button>
      <button type="button" class="cs-b" data-cs="accetta">Accetta tutti</button>
    </div>
  </div>`;
  document.body.appendChild(b);
  const pannello=b.querySelector('.cs-scelte');
  const casella=n=>pannello.querySelector(`[name="${n}"]`);
  if(scelta){ if(casella('stat')) casella('stat').checked=scelta.stat; if(casella('pubbl')) casella('pubbl').checked=scelta.pubbl; }
  b.addEventListener('click',e=>{
    const t=e.target.closest('[data-cs]'); if(!t) return;
    const azione=t.dataset.cs;
    if(azione==='scegli'){ pannello.hidden=false; t.hidden=true; b.querySelector('[data-cs="salva"]').hidden=false; (casella('stat')||casella('pubbl')).focus(); return; }
    const prima=scelta;
    if(azione==='accetta') scelta=salvaScelta(true,true);
    else if(azione==='rifiuta') scelta=salvaScelta(false,false);
    else scelta=salvaScelta(!!(casella('stat')&&casella('stat').checked),!!(casella('pubbl')&&casella('pubbl').checked));
    b.hidden=true;
    /* Se togli un consenso già dato, la pagina si ricarica così gli strumenti si fermano */
    if(gtagPronto&&prima&&((prima.stat&&!scelta.stat)||(prima.pubbl&&!scelta.pubbl))) location.reload();
    else avviaGoogle(scelta);
  });
  /* Il fuoco si sposta sul banner solo se l'ha aperto chi visita (da «Preferenze cookie») */
  if(daUtente===true) b.querySelector('.cs-b').focus();
}
if(misuraAttiva){
  scelta=leggiScelta();
  if(scelta) avviaGoogle(scelta); else bannerConsenso();
  document.querySelectorAll('[data-preferenze]').forEach(x=>{ x.hidden=false; x.addEventListener('click',()=>bannerConsenso(true)); });
}

/* Prezzi: si accendono dal pannello (prezzi.php). Finché sono spenti, o se il pannello non risponde, resta quello che è scritto nella pagina: «su richiesta». */
{
  const CASA=document.currentScript.src.replace(/assets\/sito\.js.*$/,''), web=location.protocol.startsWith('http');
  const punti=[...document.querySelectorAll('[data-prezzo]')];
  if(punti.length&&web) fetch(CASA+'prezzi.php').then(r=>r.ok?r.json():{}).then(p=>{
    punti.forEach(e=>{
      const v=p[e.dataset.prezzo]; if(!v) return;
      e.textContent='da '+v.mese+(e.dataset.modo==='lungo'?' al mese + IVA':'');
      if(v.attivazione){ const s=document.createElement('small'); s.className='prezzo-att'; s.textContent='attivazione '+v.attivazione; e.append(s); }
    });
    document.querySelectorAll('[data-prezzi-detto]').forEach(e=>{ if(Object.keys(p).some(k=>k.startsWith(e.dataset.prezziDetto+'-'))) e.textContent='prezzi al mese + IVA'; });
  }).catch(()=>{});

  /* Guasti e manutenzioni: si accendono dal pannello (avviso.php). Se non risponde, o non c'è niente da dire, le pagine restano come sono. avvisi.js si carica solo se serve. */
  const stato=document.querySelector('[data-stato]');
  if(web) fetch(CASA+'avviso.php').then(r=>r.ok?r.json():{}).then(d=>{
    const l=d.avvisi; if(!l||!l.length&&!stato) return;
    const s=document.createElement('script'); s.src=document.querySelector('script[src*="assets/sito.js"]').src.replace('sito.js','avvisi.js');
    s.onload=()=>{
      if(l.length) document.querySelector('.topbar')?.before(AVVISI.barra(l,d.ora,stato?'#stato':CASA+'assistenza/#stato'));
      if(!stato) return;
      stato.querySelector('[data-stato-qui]').replaceChildren(...(l.length?l.map(a=>AVVISI.scheda(a,d.ora)):[AVVISI.niente()])); stato.hidden=false;
      if(location.hash==='#stato') stato.scrollIntoView();
    };
    document.head.append(s);
  }).catch(()=>{});

  /* Visite: le contiamo noi, senza cookie e senza seguire nessuno (conta.php salva solo i totali del giorno; è spiegato nella pagina Privacy).
     Chi non vuole essere contato lo dice dalla pagina Cookie: la scelta resta nel suo browser. */
  const NO='idealogy-non-contare', escluso=()=>{ try{ return localStorage.getItem(NO)==='1'; }catch(e){ return false; } };
  const conta=()=>{
    if(!web||/[?&]pannello=/.test(location.search)||navigator.webdriver||navigator.globalPrivacyControl||escluso()) return;
    const q=new URLSearchParams(location.search), u=[q.get('utm_source'),q.get('utm_campaign')].filter(Boolean).join(' / ')||(q.has('gclid')?'Google Ads':'');
    let z=''; try{ z=Intl.DateTimeFormat().resolvedOptions().timeZone||''; }catch(e){}
    let r=''; try{ r=document.referrer?new URL(document.referrer).origin:''; }catch(e){}   // solo il sito da cui si arriva, mai la pagina
    fetch(CASA+'conta.php',{method:'POST',keepalive:true,credentials:'omit',body:JSON.stringify({p:location.pathname,r,u:u.slice(0,80),s:screen.width+'x'+screen.height,z,t:navigator.maxTouchPoints>1?1:0})}).catch(()=>{});
  };
  if(document.prerendering) document.addEventListener('prerenderingchange',conta,{once:true}); else conta();
  document.querySelectorAll('[data-non-contare]').forEach(c=>{
    c.closest('[hidden]')?.removeAttribute('hidden'); c.checked=escluso();
    c.addEventListener('change',()=>{ try{ c.checked?localStorage.setItem(NO,'1'):localStorage.removeItem(NO); }catch(e){} });
  });
}

/* Il logo cambia vestito nei giorni di festa, come la città della home: neve dal 1° dicembre al 6 gennaio (neve.js), un vestito per ogni altra festa (logo-festa.js).
   Le date stanno tutte in calendario.js, insieme agli indirizzi per vederle in anticipo (?festa=nome). I disegni si caricano solo in quei giorni. */
{
  const qui=document.currentScript.src, carica=(f,poi)=>{ const s=document.createElement('script'); s.async=true; s.src=qui.replace('sito.js',f); s.onload=poi; document.head.appendChild(s); };
  const vesti=()=>{ const f=window.CALENDARIO&&CALENDARIO.festa; if(!f) return; if(f.natale||f.neve) carica('neve.js'); if(!f.natale) carica('logo-festa.js'); };
  window.CALENDARIO?vesti():carica('calendario.js',vesti);
}
