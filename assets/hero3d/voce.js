/* Una telefonata. Le voci di due persone corrono sulla linea: ogni parola che appare fa vibrare i fili. */
'use strict';
HERO.scene.voce = gl => {
  const { rnd, lim, morbido, tra } = HERO, FILI = 74, CAMP = 300, NT = 256;
  /* Le frasi. chi: 0 a sinistra (gialla), 1 a destra (azzurra). */
  const scambi = [
    { da: .7, a: ['Mamma, ce l’ho fatta!', 'Da un treno per Milano'], b: ['Lo sapevo. Torna presto.', 'Da una cucina di Arezzo'] },
    { da: 6.3, a: ['Domani apriamo.', 'Dal negozio nuovo, tra gli scatoloni'], b: ['La linea è già accesa.', 'Da Idealogy'] }
  ];
  const FINALE = 11.9, R = rnd(7), colpi = [], battute = [];
  const parla = (testo, chi, t0) => { let t = t0; const parole = testo.split(' ').map(w => { const q = t, sill = Math.max(1, (w.match(/[aeiouàèéìòù]+/gi) || []).length); for (let k = 0; k < sill; k++) { colpi.push([t, .55 + R() * .45, chi]); t += .125 + R() * .04; } t += /[,.!?]$/.test(w) ? .26 : .055; return [w, q]; }); return { parole, fine: t }; };
  const metti = (s, fine) => { const A = parla(s.a[0], 0, s.da), B = parla(s.b[0], 1, A.fine + .75); battute.push({ chi: 0, parole: A.parole, dove: s.a[1], da: s.da, a: fine }, { chi: 1, parole: B.parole, dove: s.b[1], da: A.fine + .75, a: fine }); };
  scambi.forEach((s, i) => metti(s, (scambi[i + 1] ? scambi[i + 1].da : FINALE) - .55));
  metti({ da: FINALE, a: ['Le parole sono tue.', ''], b: ['Alla linea pensiamo noi.', ''] }, 1e9);
  const forza = (t, chi) => { let m = 0; for (const c of colpi) { if (c[2] !== chi) continue; const d = t - c[0]; if (d < -.05 || d > .6) continue; m = Math.max(m, c[1] * (d < .035 ? morbido(d, -.05, .035) : Math.exp(-(d - .035) * 6.5))); } return m; };

  const tex = gl.createTexture(), dati = new Float32Array(NT * 4); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, NT, 1, 0, gl.RGBA, gl.FLOAT, dati);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  /* La linea si può pizzicare col mouse o col dito: è una corda vera, simulata. */
  const corda = new Float32Array(NT), vel = new Float32Array(NT);

  const filo = HERO.programma(gl, `
    uniform sampler2D onde;uniform float ora,asp,quota,apre,calma,px;uniform vec2 lim2;out vec3 C;out float L,S;
    vec4 leggi(float x){float f=clamp(x,0.,1.)*${NT - 1}.,i=floor(f);return mix(texelFetch(onde,ivec2(int(i),0),0),texelFetch(onde,ivec2(min(int(i)+1,${NT - 1}),0),0),f-i);}
    vec3 punto(float x,float u,out vec4 v){v=leggi(x);float X=x*2.-1.,w=X*max(asp,.9);
      float capi=smoothstep(0.,.16,x)*smoothstep(1.,.84,x);
      float y=(.085*sin(w*1.25+ora*.42)+.045*sin(w*2.5-ora*.61+1.)+.02*sin(w*5.1+ora*.9))*calma*capi;
      float g=w*1.15+ora*.23+sin(w*.7-ora*.2)*.8;float largo=(.075+.135*pow(.5+.5*sin(w*.8+ora*.27),2.))*capi*apre;
      y+=u*largo*cos(g);float z=u*largo*sin(g)*3.;
      float m=1.-pow(abs(u),1.7),fase=u*2.6;
      float a=v.r*(sin(w*17.-ora*15.+fase)*.62+sin(w*29.-ora*23.+fase*2.1)*.30+sin(w*7.-ora*8.)*.25);
      float b=v.g*(sin(w*15.+ora*14.-fase)*.62+sin(w*25.+ora*21.-fase*2.3)*.30+sin(w*6.+ora*7.)*.25);
      y+=(a+b)*.40*mix(.25,1.,m)*(u<0.?-1.:1.)*(.35+.65*abs(u)+.3*m)*capi+v.b*(.75+.25*cos(u*3.));
      return vec3(mix(lim2.x,lim2.y,x),y,z);}
    void main(){float u=(float(gl_InstanceID)/${FILI - 1}.)*2.-1.;float x=float(gl_VertexID>>1)/${CAMP - 1}.,lato=float(gl_VertexID&1)*2.-1.;vec4 v,k;
      vec3 p=punto(x,u,v),q=punto(x+.002,u,k);vec2 d=normalize(vec2((q.x-p.x)*asp,q.y-p.y));float w=1.+p.z*.35;
      vec2 c=vec2(p.x,quota+p.y*w);float sp=px*(.85+.9*max(p.z+.2,0.)+ (v.r+v.g)*.5);c+=vec2(-d.y/asp,d.x)*lato*sp;gl_Position=vec4(c,0.,1.);S=lato;
      vec3 base=mix(vec3(.20,.33,.95),vec3(.55,.66,1.),.5+.5*sin(u*2.+x*5.-ora*.4));float vo=clamp(v.r*1.5,0.,1.),vb=clamp(v.g*1.5,0.,1.);
      C=mix(mix(base,vec3(1.,.80,.16),vo),vec3(.62,.78,1.),vb*(1.-vo*.5));
      float luce=pow(.5+.5*sin(x*9.-ora*1.5+u*1.7),6.);
      L=(.13+.16*luce+(v.r+v.g)*.75+abs(v.b)*1.6)*(.45+.55*smoothstep(-.3,.3,p.z))*smoothstep(0.,.03,apre*1.05-abs(x-.5)*2.+.0);}`,
    'in vec3 C;in float L,S;out vec4 o;void main(){o=vec4(C*L*(1.-smoothstep(.35,1.,abs(S))),1.);}');
  const sfondo = HERO.programma(gl, 'out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p*2.-1.;gl_Position=vec4(u,.9999,1.);}', `in vec2 u;out vec4 o;uniform vec4 v;uniform float asp,quota,ora;uniform vec2 lim2;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    void main(){vec2 p=vec2(u.x*asp,u.y-quota);vec3 c=vec3(.043,.067,.188);c+=vec3(.07,.12,.36)*exp(-p.y*p.y*3.2)*.42;
      vec2 a=vec2(u.x-lim2.x,u.y-quota)*vec2(asp,1.),b=vec2(u.x-lim2.y,u.y-quota)*vec2(asp,1.);
      c+=vec3(1.,.70,.16)*(.03+.17*v.x)*exp(-dot(a,a)*7.)+vec3(.30,.48,1.)*(.08+.34*v.y)*exp(-dot(b,b)*5.);
      c+=vec3(1.,.82,.26)*(1.1+2.*v.x)*exp(-dot(a,a)*2600.)+vec3(.72,.84,1.)*(1.1+2.*v.y)*exp(-dot(b,b)*2600.);
      vec2 q=u*vec2(asp,1.)*15.+vec2(ora*.05,0.),i=floor(q),f=fract(q)-.5;float s=h(i);if(s>.9){vec2 d=f-(vec2(h(i+3.),h(i+7.))-.5)*.6;c+=vec3(.5,.62,1.)*exp(-dot(d,d)*900.)*(.25+.25*sin(ora+s*80.));}
      o=vec4(c,1.);}`), vuoto = gl.createVertexArray();
  let mxP = null, tP = 0, foglio = null, frasi = [];
  /* Le frasi sono testo vero sopra alla tela, una parola alla volta. Chi usa un lettore di schermo trova il titolo nella slide. */
  const scrivi = palco => {
    foglio = document.createElement('div'); foglio.className = 'battute';
    frasi = battute.map(b => { const e = document.createElement('p'); e.className = `batt b${b.chi}${b.da >= FINALE ? ' grande' : ''}`; e.innerHTML = b.parole.map(p => `<span class="p">${p[0]}</span>`).join(' ') + (b.dove ? `<small>${b.dove}</small>` : ''); foglio.append(e); return { b, e, p: [...e.querySelectorAll('.p')], s: e.querySelector('small') }; });
    palco.append(foglio);
  };
  return {
    fine: FINALE + 3.6,
    entra: scrivi, esce() { if (foglio) foglio.remove(); foglio = null; frasi = []; },
    testi(t) { for (const f of frasi) { f.e.classList.toggle('on', t >= f.b.da - .05 && t < f.b.a); f.e.classList.toggle('via', t >= f.b.a); f.p.forEach((p, i) => p.classList.toggle('on', t >= f.b.parole[i][1])); if (f.s) f.s.classList.toggle('on', t >= f.b.da + .35); } },
    disegna(t, vista, post) {
      const stretto = vista.aspetto < 1.05, l2 = stretto ? [-.86, .86] : [-.80, .80], quota = vista.quadro.pieno ? .08 : vista.slide.y, VIAGGIO = 1.0;
      /* corda */
      const dt = lim(vista.dt || .016, .001, .04), passi = 5, X = (vista.mx - l2[0]) / (l2[1] - l2[0]) * (NT - 1);
      if (vista.dentro > .1 && Math.abs(vista.my - quota) < .4) { if (mxP !== null) { const spinta = lim((vista.my - tP) * 26, -2.6, 2.6) + lim(Math.abs(X - mxP) * .03, 0, .9) * (vista.my > quota ? 1 : -1); for (let i = 0; i < NT; i++) vel[i] += spinta * Math.exp(-(((i - X) / 7) ** 2)) * .9; } mxP = X; tP = vista.my; } else mxP = null;
      for (let k = 0; k < passi; k++) { for (let i = 1; i < NT - 1; i++) vel[i] += ((corda[i - 1] + corda[i + 1] - 2 * corda[i]) * 5200 - corda[i] * 26) * dt / passi; for (let i = 1; i < NT - 1; i++) { vel[i] *= 1 - 1.9 * dt / passi; corda[i] = lim(corda[i] + vel[i] * dt / passi, -2, 2); } }
      for (let i = 0; i < NT; i++) { const x = i / (NT - 1); dati[i * 4] = forza(t - x * VIAGGIO, 0) * (1 - x * .35); dati[i * 4 + 1] = forza(t - (1 - x) * VIAGGIO, 1) * (1 - (1 - x) * .35); dati[i * 4 + 2] = .3 * Math.tanh(corda[i] * 2.4); }
      if (t > FINALE + 3) { const r = .16 * morbido(t, FINALE + 3, FINALE + 5); for (let i = 0; i < NT; i++) { const x = i / (NT - 1); dati[i * 4] += r * Math.max(0, Math.sin(x * 7 - t * 1.1)) ** 3; dati[i * 4 + 1] += r * Math.max(0, Math.sin(x * 7 + t * .9 + 2)) ** 3; } }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NT, 1, gl.RGBA, gl.FLOAT, dati);
      const v = [Math.max(forza(t, 0), forza(t - VIAGGIO, 1) * .6), Math.max(forza(t, 1), forza(t - VIAGGIO, 0) * .6), 0, 0];
      post.inizia(); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(vuoto); sfondo.usa({ v, asp: vista.aspetto, quota, ora: t, lim2: l2 }); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindTexture(gl.TEXTURE_2D, tex);
      filo.usa({ onde: 0, ora: t, asp: vista.aspetto, quota, apre: morbido(t, 0, 1.6), calma: 1, px: 2.5 / 760, lim2: l2 }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, CAMP * 2, FILI);
      post.finisci({ forza: .6, soglia: .5, ora: t });
    }
  };
};
