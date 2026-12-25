/* Avvisi di guasti e manutenzioni: la barra in cima alle pagine e il riquadro «Stato dei servizi» di Assistenza.
   Si carica solo se c'è qualcosa da dire (sito.js) e nel pannello, per l'anteprima. I testi arrivano da avviso.php e si scrivono sempre come testo, mai come HTML. */
'use strict';
window.AVVISI=(()=>{
  const e=(tag,classe,testo)=>{ const x=document.createElement(tag); if(classe) x.className=classe; if(testo) x.textContent=testo; return x; };
  const SEGNI={guasto:'M12 3.5 22 20.5H2zM12 10v5M12 17.6v.2',manutenzione:'M14.5 6.5a4 4 0 0 1 5-4L17 5l2 2 2.5-2.5a4 4 0 0 1-5.4 5L7 18.6A2.3 2.3 0 0 1 3.7 15.4z',notizia:'M4 10v4h3l8 4.5v-13L7 10zM18.5 9.5a4 4 0 0 1 0 5',risolto:'M5 12.5l4.5 4.5L19 7'};
  const segno=k=>{ const n='http://www.w3.org/2000/svg', s=document.createElementNS(n,'svg'), p=document.createElementNS(n,'path'); for(const [a,v] of Object.entries({width:20,height:20,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':2.2,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'})) s.setAttribute(a,v); p.setAttribute('d',SEGNI[k]); s.append(p); return s; };
  /* Gli orari arrivano come «2026-12-25 14:20», già italiani: si contano i giorni senza passare dal fuso di chi guarda */
  const g=s=>Date.UTC(+s.slice(0,4),s.slice(5,7)-1,+s.slice(8,10)), giorni=(s,ora)=>Math.round((g(s)-g(ora))/864e5), h=s=>s.slice(11,16);
  const giorno=(s,ora)=>{ const n=giorni(s,ora); return n===0?'oggi':n===1?'domani':n===-1?'ieri':new Date(g(s)).toLocaleDateString('it-IT',{timeZone:'UTC',weekday:Math.abs(n)<8?'long':undefined,day:'numeric',month:'long'}); };
  const una=s=>/^01:/.test(h(s)), alle=s=>(una(s)?'all’':'alle ')+h(s), dalle=s=>(una(s)?'dall’':'dalle ')+h(s), entro=s=>(una(s)?'entro l’':'entro le ')+h(s);
  const tipo=a=>a.stato==='risolto'?'risolto':a.tipo;
  const nome=a=>a.stato==='risolto'?(a.tipo==='guasto'?'Risolto':'Finito'):a.tipo==='guasto'?'Guasto in corso':a.tipo==='notizia'?'Avviso':a.stato==='programmato'?'Manutenzione prevista':'Manutenzione in corso';
  const quando=(a,ora)=>{
    const oggi=x=>giorni(x,ora)===0, da=giorno(a.dal,ora);
    if(a.stato==='risolto') return giorno(a.risolto,ora)+' '+alle(a.risolto);
    if(a.tipo==='guasto') return (oggi(a.dal)?dalle(a.dal):'da '+da+' '+alle(a.dal))+(a.al>ora?', soluzione prevista '+(oggi(a.al)?entro(a.al):'per '+giorno(a.al,ora)+' '+alle(a.al)):'');
    if(a.stato==='programmato') return giorni(a.dal,a.al)===0?da+' '+dalle(a.dal)+' '+alle(a.al):dalle(a.dal)+' di '+da+' '+alle(a.al)+' di '+giorno(a.al,ora);
    return a.al?'fino '+(oggi(a.al)?'':'a '+giorno(a.al,ora)+' ')+alle(a.al):'';
  };
  /* La barra: il più importante, con il rimando agli altri */
  const barra=(l,ora,dove)=>{
    const a=l[0], t=tipo(a), b=e('div','avviso avviso-'+t), q=quando(a,ora), p=e('p','avviso-t'); b.setAttribute('role','region'); b.setAttribute('aria-label',nome(a));
    p.append(e('b','',nome(a)),' ',e('span','avviso-n',a.titolo),q?' ':'',q?e('span','avviso-q',q):''); const w=e('div','avviso-in'); w.append(segno(t),p);
    if(dove){ const k=e('a','avviso-a',l.length>1?`Vedi i ${l.length} avvisi`:'Stato dei servizi'); k.href=dove; w.append(k); } b.append(w); return b;
  };
  const scheda=(a,ora)=>{
    const t=tipo(a), s=e('article','stato-s stato-'+t), c=e('p','stato-e'); c.append(segno(t),nome(a)); s.append(c,e('h3','',a.titolo)); const q=quando(a,ora); if(q) s.append(e('p','stato-q',q.charAt(0).toUpperCase()+q.slice(1)));
    if(a.testo) s.append(e('p','stato-t',a.testo)); const v=[...a.servizi,a.dove].filter(Boolean); if(v.length){ const u=e('ul','stato-v'); v.forEach(x=>u.append(e('li','',x))); s.append(u); }
    if(a.stato!=='risolto') s.append(e('p','stato-u','Aggiornato '+giorno(a.aggiornato,ora)+' '+alle(a.aggiornato))); return s;
  };
  const niente=()=>{ const s=e('article','stato-s stato-risolto stato-ok'), c=e('p','stato-e'); c.append(segno('risolto'),'Nessun avviso'); s.append(c,e('h3','','In questo momento non ci sono guasti segnalati.'),e('p','stato-t','Se qualcosa non va, parti dai controlli qui sotto e poi apri una richiesta.')); return s; };
  return {barra,scheda,niente,quando,nome,tipo,segno};
})();
