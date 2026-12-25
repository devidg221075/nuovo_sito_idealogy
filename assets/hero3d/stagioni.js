/* La città nelle quattro stagioni. Si carica solo sulla home, fuori dai giorni di Natale (vedi index.html: la data decide la stagione).
   La città resta la stessa: qui cambiano cielo, campi e tetti e si aggiungono
   primavera: alberi in fiore, papaveri e margherite, petali, rondini intorno al campanile;
   estate:    tramonto, girasoli, lucciole, mongolfiere, stelle cadenti;
   autunno:   boschi e vigne ramati, foglie al vento, luna del raccolto, uno stormo in volo, nebbia nei campi;
   inverno:   neve, luna piena, camini che fumano, pupazzo di neve con la sciarpa blu. */
'use strict';
/* Nelle feste (festa.js) la campagna si può cambiare: chiome = colori degli alberi, senzaVento, senzaUccelli, senzaPalloni (le mongolfiere dell'estate), fiori = quali nei prati */
HERO.stagioni = (gl, nome, { alt, punto, daStrada, porta, pPorta, camini, comune, chiome, senzaVento, senzaUccelli, senzaPalloni, prati, libera = () => true }) => {
  const { V, rnd, morbido } = HERO, R = rnd({ primavera: 321, estate: 621, autunno: 923, inverno: 1221 }[nome]), TAU = Math.PI * 2, fra = (a, b) => a + (b - a) * R(), scegli = l => l[R() * l.length | 0];
  const TINTE = {
    primavera: { or1: [.200, .170, .40], or2: [.375, .245, .440], zenit: [.050, .070, .205], tram: [1, .50, .62, .46], largoT: 2.6, luna: [.118, .158, -1, .021], lunaC: [1, .93, .90], falce: .42, prato: [.055, .165, .115, .85], campi: [.30, .055, .085, .55], chioma: [.030, .115, .080, .75], tetti: [.235, .115, .175, .35], nebbia: .75 },
    estate: { or1: [.250, .150, .330], or2: [.520, .250, .270], zenit: [.045, .062, .195], tram: [1, .54, .20, .62], largoT: 5, cadenti: 3.4, prato: [.115, .125, .115, .75], campi: [.46, .30, .060, .75], chioma: [.030, .085, .065, .7], tetti: [.30, .135, .115, .50], nebbia: .5 },
    autunno: { or1: [.175, .150, .330], or2: [.375, .225, .275], zenit: [.045, .060, .175], tram: [1, .52, .18, .40], largoT: 3.2, luna: [.128, .072, -1, .043], lunaC: [1.02, .60, .28], prato: [.120, .095, .110, .72], campi: [.40, .125, .045, .85], chioma: [.050, .075, .060, .6], tetti: [.26, .110, .100, .48], nebbia: 1.45 },
    inverno: { or1: [.125, .185, .43], or2: [.185, .250, .50], zenit: [.040, .064, .190], tram: [.62, .78, 1, .22], largoT: 3, luna: [.112, .150, -1, .027], lunaC: [.86, .93, 1.08], nebbia: .9 }
  }[nome];

  /* ── Alberi: tronco e chioma a nuvole, con il colore della stagione ── */
  const CHIOME = chiome || { primavera: [[.98, .50, .68], [1, .72, .82], [.98, .92, .96], [.92, .40, .62], [.42, .72, .30]], estate: [[.17, .36, .17], [.12, .28, .15], [.26, .42, .18]], autunno: [[.92, .34, .06], [.96, .56, .08], [.66, .13, .07], [.80, .24, .06], [.86, .68, .14]] }[nome], d = [];
  const nuvola = (x, y, z, r, c, f) => { const U = 10, W = 7, s = R() * 40, P = (i, j) => { const t = j / W * Math.PI, a = i / U * TAU, n = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)], g = r * (1 + .13 * Math.sin(n[0] * 5.1 + s) * Math.sin(n[1] * 4.3 + s * 1.7) + .09 * Math.sin(n[2] * 7.3 + s * .6)); return [x + n[0] * g, y + n[1] * g * .84, z + n[2] * g, ...n, ...c, f]; }; for (let i = 0; i < U; i++) for (let j = 0; j < W; j++) { const a = P(i, j), b = P(i + 1, j), e = P(i + 1, j + 1), g = P(i, j + 1); d.push(...a, ...b, ...e, ...a, ...e, ...g); } };
  const palo = (A, B, r0, r1, c) => { const z = V.norm(V.sub(B, A)), x = V.norm(V.cross(Math.abs(z[1]) > .9 ? [1, 0, 0] : [0, 1, 0], z)), y = V.cross(z, x), P = (p, r, i) => { const a = i / 6 * TAU, n = [0, 1, 2].map(k => x[k] * Math.cos(a) + y[k] * Math.sin(a)); return [p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r, ...n, ...c, 0]; }; for (let i = 0; i < 6; i++) { const a = P(A, r0, i), b = P(A, r0, i + 1), e = P(B, r1, i + 1), g = P(B, r1, i); d.push(...a, ...b, ...e, ...a, ...e, ...g); } };
  const LEGNO = [.17, .11, .10], albero = (x, z, h) => { const y = alt(x, z) - .15, c = scegli(CHIOME).map(v => v * fra(.88, 1.08)), f = R() * 9 + 1, r = h * .30; palo([x, y, z], [x + fra(-.1, .1) * h, y + h * .52, z], h * .045, h * .028, LEGNO); nuvola(x, y + h * .70, z, r, c, f); for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + R(), q = fra(.55, .80) * r; nuvola(x + Math.cos(a) * r * .72, y + h * fra(.54, .78), z + Math.sin(a) * r * .72, q, c.map(v => v * fra(.86, 1.12)), f); } };
  const libero = (x, z, m) => Math.hypot(x / 23.5, z / 18.8) > 1.05 && daStrada(x, z)[0] > m && libera(x, z);
  if (CHIOME) {
    const fitto = nome === 'estate' ? .42 : .74;
    /* Filari lungo la strada: si vedono da vicino mentre la luce corre verso la città */
    for (let q = 4; q < porta - 1; q += 2.4) for (const l of [-1, 1]) { if (R() > fitto) continue; const a = punto(q), b = punto(q + .5), dx = b[0] - a[0], dz = b[2] - a[2], n = Math.hypot(dx, dz), f = l * fra(4.0, 7.4), x = a[0] - dz / n * f, z = a[2] + dx / n * f; if (libero(x, z, 3.6)) albero(x, z, fra(2.6, 4.2)); }
    for (let i = 0, fatti = 0; i < 900 && fatti < (nome === 'estate' ? 46 : 84); i++) { const a = R() * TAU, e = fra(1.06, 1.75), x = Math.cos(a) * 23.5 * e, z = Math.sin(a) * 18.8 * e; if (z < -16 || !libero(x, z, 3.4)) continue; albero(x, z, fra(2.2, 3.8)); fatti++; }
    /* Un boschetto davanti, in basso, dà profondità alla vista finale */
    for (let i = 0; i < 26; i++) { const x = fra(-42, 46), z = fra(22, 40); if (libero(x, z, 5) && !(x < -6 && z > 26)) albero(x, z, fra(2.4, 4)); }
  }
  /* Pupazzo di neve davanti alla porta, con la sciarpa blu Idealogy */
  if (nome === 'inverno') {
    const x = 9.4, z = 19.6, y = alt(x, z) - .1, N = [.80, .87, 1], B = [.24, .42, .96], S = [.05, .06, .10], k = 1.35; nuvolaLiscia(x, y + .66 * k, z, .80 * k, N); nuvolaLiscia(x, y + 1.72 * k, z, .57 * k, N); nuvolaLiscia(x, y + 2.52 * k, z, .41 * k, N);
    palo([x, y + 2.13 * k, z], [x, y + 2.27 * k, z], .50 * k, .46 * k, B); palo([x + .28 * k, y + 2.16 * k, z + .42 * k], [x + .36 * k, y + 1.45 * k, z + .66 * k], .14 * k, .17 * k, B); palo([x - .02, y + 2.5 * k, z + .38 * k], [x + .1, y + 2.45 * k, z + .98 * k], .085 * k, .01, [1, .42, .08]);
    for (const l of [1, -1]) { nuvolaLiscia(x + l * .16 * k, y + 2.63 * k, z + .36 * k, .055 * k, S); palo([x + l * .5 * k, y + 1.8 * k, z], [x + l * 1.2 * k, y + 2.4 * k, z + .1], .05, .025, LEGNO); } for (const q of [1.5, 1.85]) nuvolaLiscia(x, y + q * k, z + .56 * k, .06 * k, S);
    nuvolaLiscia(x, y + 2.90 * k, z, .30 * k, B); palo([x, y + 2.78 * k, z], [x, y + 2.90 * k, z], .43 * k, .41 * k, [.95, .74, .28]); nuvolaLiscia(x, y + 3.24 * k, z, .11 * k, [.95, .74, .28]);
  }
  function nuvolaLiscia(x, y, z, r, c) { const U = 14, W = 9, P = (i, j) => { const t = j / W * Math.PI, a = i / U * TAU, n = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; return [x + n[0] * r, y + n[1] * r * .94, z + n[2] * r, ...n, ...c, -1]; }; for (let i = 0; i < U; i++) for (let j = 0; j < W; j++) { const a = P(i, j), b = P(i + 1, j), e = P(i + 1, j + 1), g = P(i, j + 1); d.push(...a, ...b, ...e, ...a, ...e, ...g); } }

  /* ── Fiori: sagome sempre rivolte verso chi guarda. Tipo 0 papavero, 1 margherita, 2 girasole ── */
  const fiori = [], semina = (n, da, a, tipi, alti) => { for (let i = 0; i < n; i++) { const q = fra(0, porta + 1), p = punto(q), b = punto(q + .5), dx = b[0] - p[0], dz = b[2] - p[2], l = Math.hypot(dx, dz), f = (R() < .5 ? -1 : 1) * (da + (a - da) * Math.pow(R(), 1.5)), x = p[0] - dz / l * f, z = p[2] + dx / l * f; if (daStrada(x, z)[0] < da * .92 || !libera(x, z, true)) continue; const s = fra(...alti); fiori.push(x, alt(x, z) + s * .44, z, s, scegli(tipi), R(), q); } };
  if (nome === 'primavera') { const t = prati || [0, 0, 0, 1]; semina(2600, 1.25, 9, t, [.42, .78]); semina(900, 6, 18, t, [.5, .8]); }
  if (nome === 'estate') { semina(1500, 1.7, 10, [2], [1.15, 1.85]); semina(700, 7, 18, [2], [1.2, 1.8]); }
  if (nome === 'autunno') semina(500, 1.3, 6, [0], [.3, .45]);

  /* ── Uccelli: quattro triangoli ciascuno, le ali battono nello shader ── */
  const uccelli = [], uccello = (k, a, b) => { const corpo = [[.55, 0, 0], [-.45, 0, .10], [-.45, 0, -.10]], coda = [[-.40, 0, 0], [-.92, 0, .20], [-.92, 0, -.20]], ala = l => [[.26, 0, .05 * l], [-.18, 0, .05 * l], [-.30, 0, 1.15 * l]]; for (const t of [corpo, coda, ala(1), ala(-1)]) for (const p of t) uccelli.push(...p, k, a, b); };
  if (nome === 'primavera' && !senzaUccelli) for (let i = 0; i < 18; i++) uccello(i, R(), R());
  if (nome === 'autunno') for (let i = 0; i < 13; i++) { const r = Math.ceil(i / 2); uccello(i, r, i % 2 ? 1 : -1); }

  /* ── Mongolfiere ── */
  const SIMBOLO = [[0, -1], [0, -.5], [0, .5], [0, 1], [-.935, 0], [-.467, 0], [.467, 0], [.935, 0], [-.65, -.5], [.65, -.5], [-.65, .5], [.65, .5]], palloni = nome === 'estate' && !senzaPalloni ? [[13.6, 20.8, -4, 1.12, 0, 0], [3.2, 30.5, -34, .95, 1.6, 1], [31, 20.5, -44, 1.0, 3.1, 2], [16, 37, -72, 1.0, 4.4, 2], [35, 33, -56, .9, 5.2, 1]] : [];
  const pallone = [], profilo = Array.from({ length: 19 }, (_, i) => { const t = i / 18, a = t * 2.62; return [Math.sin(a) * 2.55 * (1 - .16 * morbido(t, .55, 1)), 1.2 + Math.cos(a) * 2.85]; });
  if (palloni.length) {
    const U = 48, vert = (p, n, c, b) => pallone.push(...p, ...n, c, b); for (let i = 0; i < U; i++) for (let j = 0; j < 18; j++) { const P = (u, v) => { const [r, y] = profilo[v], a = u / U * TAU, g = r * (1 + .022 * Math.abs(Math.sin(a * 8))), q = profilo[Math.min(18, v + 1)], w = profilo[Math.max(0, v - 1)], nx = w[1] - q[1], ny = q[0] - w[0], l = Math.hypot(nx, ny) || 1; return [[Math.cos(a) * g, y, Math.sin(a) * g], [Math.cos(a) * nx / l, ny / l, Math.sin(a) * nx / l]]; }, spicchio = Math.floor((i + 3) / 6) % 2, fascia = j < 3 || j > 14 ? 2 : spicchio, q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; for (const k of [0, 1, 2, 0, 2, 3]) vert(...q[k], fascia, 1); }
    /* Il simbolo Idealogy sul davanti */
    for (const [sx, sy] of SIMBOLO) { const y = 1.35 - sy * .92, x = sx * .92, r = Math.sqrt(Math.max(0, 2.60 ** 2 * (1 - ((y - 1.2) / 2.85) ** 2) - x * x)) + .05, c = [x, y, r]; for (let k = 0; k < 12; k++) { const p = a => [c[0] + Math.cos(a) * .15, c[1] + Math.sin(a) * .15, c[2] - (Math.cos(a) * c[0] + Math.sin(a) * (y - 1.2) * .8) * .165 / 2.4]; for (const v of [c, p(k / 12 * TAU), p((k + 1) / 12 * TAU)]) vert(v, V.norm([x, (y - 1.2) * .8, r]), 3, 1); } }
    /* Cesta e corde */
    const cubo = (x, y, z, a, b, e, c) => { for (const [n, u, v] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]]) { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + (n[0] + u[0] * i + v[0] * j) * a, y + (n[1] + u[1] * i + v[1] * j) * b, z + (n[2] + u[2] * i + v[2] * j) * e]); for (const k of [0, 1, 2, 0, 2, 3]) vert(q[k], n, c, 0); } };
    cubo(0, -2.95, 0, .42, .32, .42, 4); cubo(0, -2.60, 0, .47, .05, .47, 5); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const A = [a * .40, -2.6, b * .40], B = [a * .78, -1.1, b * .78], w = .022; for (const e of [[w, 0, 0], [0, 0, w]]) { const q = [V.sub(A, e), [A[0] + e[0], A[1], A[2] + e[2]], [B[0] + e[0], B[1], B[2] + e[2]], V.sub(B, e)]; for (const k of [0, 1, 2, 0, 2, 3]) vert(q[k], [0, 0, 1], 5, 0); } }
  }

  /* ── Programmi ── */
  const luceComune = `uniform vec3 occhio,testa;uniform float onda,alba,forzaCapo;const vec3 CALDO=vec3(1.,.75,.25);
    vec3 sfuma(vec3 c,vec3 P,float d){return mix(c,orizzonte(alba)*.92,1.-exp(-pow(d*.0068,1.7)));}
    vec3 vicina(vec3 c,vec3 n,vec3 P){vec3 L=testa-P;float dl=length(L);return (c*3.+.04)*CALDO*forzaCapo*(max(dot(n,L/dl),0.)*.7+.3)/(1.+dl*dl*.16);}`;
  const pChiome = d.length && HERO.programma(gl, `
    layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;uniform mat4 vp;uniform float ora;out vec3 P,N;out vec4 C;
    void main(){vec3 p=aP;if(aC.w>0.)p+=vec3(sin(ora*1.1+aC.w+p.y*.6),0.,cos(ora*.9+aC.w*1.7+p.y*.5))*.05;P=p;N=aN;C=aC;gl_Position=vp*vec4(p,1.);}`, comune + luceComune + `
    in vec3 P,N;in vec4 C;out vec4 o;
    void main(){vec3 n=normalize(N),v=P-occhio;float d=length(v);vec3 luna=normalize(vec3(-.62,.55,.32));float foglie=C.w>0.?rum(vec2(atan(n.x,n.z)*4.+C.w,n.y*6.)*1.6+P.xz*2.4):.5,f2=C.w>0.?rum(P.xy*7.+P.zy*5.):.5;
      vec3 m=normalize(n+(C.w>0.?(vec3(foglie,f2,1.-foglie)-.5)*.9:vec3(0.)));float nl=max(dot(m,luna),0.),su=m.y*.5+.5;
      vec3 c=C.rgb*(.16+.22*su+.62*nl)*(C.w>0.?.55+.55*foglie+.45*f2:1.);c+=C.rgb*orizzonte(alba)*.55*pow(1.-max(dot(n,-v/d),0.),2.);
      c+=C.rgb*CALDO*.16*smoothstep(4.,30.,onda)*(1.-su)*exp(-length(P.xz)*.02);c+=vicina(C.rgb,m,P)*.55;o=vec4(sfuma(c,P,d),1.);}`);
  const pFiori = fiori.length && HERO.programma(gl, `
    layout(location=0) in vec3 aP;layout(location=1) in vec4 aS;uniform mat4 vp;uniform float ora,px,capo;uniform vec3 occhio;out vec3 S;out float D,G;out vec3 P;
    void main(){vec3 p=aP;p.x+=sin(ora*1.4+aS.z*40.+p.z*.3)*.05*aS.x;P=p;D=length(p-occhio);S=aS.yzx;G=smoothstep(capo+1.,capo-3.,aS.w);gl_Position=vp*vec4(p,1.);gl_PointSize=clamp(aS.x*px/gl_Position.w,1.,340.);}`, comune + luceComune + `
    in vec3 S,P;in float D,G;out vec4 o;
    void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;q.x+=(S.y-.5)*.25*(1.-q.y)*.5;vec2 h=q-vec2((S.y-.5)*.2,.42);float r=length(h),a=atan(h.y,h.x)+S.y*6.;vec3 c;float dentro=0.;
      if(S.x>1.5){r=length(h*vec2(1.,1.12));float pet=.46+.10*abs(sin(a*7.));if(r<pet){dentro=1.;c=mix(vec3(1.,.66,.07),vec3(1.,.82,.16),abs(sin(a*7.)));if(r<.22)c=mix(vec3(.16,.07,.03),vec3(.36,.17,.05),smoothstep(.10,.22,r));}
        else if(abs(q.x)<.055&&q.y<.2){dentro=1.;c=vec3(.13,.30,.10);}else{vec2 f=abs(q-vec2(0.,-.42))-vec2(0.);if(length(vec2(f.x-.24,f.y*2.4-.05))<.22){dentro=1.;c=vec3(.15,.36,.12);}}}
      else if(S.x>.5){if(r<.32+.10*step(.0,sin(a*9.))){dentro=1.;c=r<.13?vec3(1.,.74,.12):vec3(.95,.95,1.);}else if(abs(q.x)<.05&&q.y<.3){dentro=1.;c=vec3(.14,.34,.14);}}
      else{if(r<.46+.06*sin(a*4.)){dentro=1.;c=mix(vec3(.62,.03,.03),vec3(1.,.13,.07),smoothstep(.0,.42,r));c*=.8+.25*sin(a*4.+1.);if(r<.12)c=vec3(.04,.02,.05);}else if(abs(q.x)<.045&&q.y<.2){dentro=1.;c=vec3(.12,.30,.12);}}
      if(dentro<.5)discard;vec3 k=c*(.34+.20*h.y)+c*CALDO*.55*G*exp(-max(0.,D-6.)*.02)+vicina(c,vec3(0.,1.,0.),P);o=vec4(sfuma(k,P,D),1.);}`);
  const pUccelli = uccelli.length && HERO.programma(gl, `
    layout(location=0) in vec3 aP;layout(location=1) in vec3 aS;uniform mat4 vp;uniform float ora;uniform int modo;
    void main(){vec3 p=aP;float k=aS.x,batte=modo==0?sin(ora*(9.+aS.y*4.)+k)*smoothstep(-.4,.5,sin(ora*.8+k*2.)):sin(ora*5.-aS.y*.7);vec3 q=p*(modo==0?.62:1.25);float a=batte*(modo==0?.8:.55);q.y=abs(q.z)*sin(a);q.z*=cos(a);
      vec3 c,x;if(modo==0){float v=.55+aS.y*.5,g=ora*v*(k<9.?1.:-1.)+k*.9,r=5.5+aS.z*11.;vec3 m=vec3(-4.8,0.,-2.7);c=m+vec3(cos(g)*r*1.35,20.+aS.y*7.+sin(g*2.+k)*1.6,sin(g)*r);x=normalize(vec3(-sin(g)*r*1.35,cos(g*2.+k)*3.2*.5,cos(g)*r)*(k<9.?1.:-1.));}
      else{float u=fract((ora+7.)/26.);c=vec3(mix(74.,-62.,u)+aS.y*2.7,25.+sin(ora*.5)*.8+aS.y*.20,-24.+aS.z*aS.y*2.2);x=vec3(-1.,0.,0.);}
      vec3 z=normalize(cross(x,vec3(0.,1.,0.))),y=cross(z,x);gl_Position=vp*vec4(c+x*q.x+y*q.y+z*q.z,1.);}`,
    'out vec4 o;uniform vec3 tinta;void main(){o=vec4(tinta,1.);}');
  const pPalloni = palloni.length && HERO.programma(gl, `
    layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aK;uniform mat4 vp;uniform vec4 dove;uniform float gira;out vec3 P,N;flat out float K;out float I,Y;
    void main(){float c=cos(gira),s=sin(gira);vec3 p=vec3(aP.x*c+aP.z*s,aP.y,-aP.x*s+aP.z*c),n=vec3(aN.x*c+aN.z*s,aN.y,-aN.x*s+aN.z*c);Y=aP.y;P=dove.xyz+p*dove.w;N=n;K=aK.x;I=aK.y;gl_Position=vp*vec4(P,1.);}`, comune + luceComune + `
    in vec3 P,N;flat in float K;in float I,Y;out vec4 o;uniform float ora,fiamma;uniform int livrea;
    void main(){vec3 n=normalize(N),v=P-occhio;float d=length(v);if(dot(n,v)>0.)n=-n;vec3 GI=vec3(.98,.70,.16),BL=vec3(.16,.32,.95),BI=vec3(.93,.94,1.),RO=vec3(.92,.30,.24),NA=vec3(.05,.08,.24);
      vec3 a=livrea==0?BL:livrea==1?BI:GI,b=livrea==0?GI:livrea==1?BL:RO,c=K<.5?a:K<1.5?b:K<2.5?(livrea==0?BI:livrea==1?GI:BI):K<3.5?(livrea==0?BI:NA):K<4.5?vec3(.42,.24,.12):vec3(.22,.13,.09);
      float nl=max(dot(n,normalize(vec3(-.62,.55,.32))),0.),so=max(dot(n,normalize(vec3(.35,.05,-1.))),0.);vec3 k=c*(.20+.42*nl+.10*n.y)+c*vec3(1.,.5,.25)*so*.5*alba;
      k+=I*c*vec3(1.,.62,.22)*fiamma*(.30+.85*exp(-(Y+1.6)*(Y+1.6)*.16));k+=c*orizzonte(alba)*.5*pow(1.-max(dot(n,-v/d),0.),2.5);o=vec4(mix(k,orizzonte(alba)*.92,(1.-exp(-pow(d*.0068,1.7)))*.75),1.);}`);
  /* Petali e foglie: cadono girando su sé stessi. Neve: fiocchi tondi. */
  const pVento = nome !== 'estate' && !senzaVento && HERO.programma(gl, `
    layout(location=0) in vec4 aS;uniform mat4 vp;uniform vec3 centro,occhio,vento;uniform vec2 grana;uniform float ora,px,lati,quasi;out float A,F;flat out vec4 S;
    void main(){vec3 L=vec3(118.,58.,118.);float g=.55+aS.w*.9;vec3 v=vec3(vento.x,-vento.y*g,vento.z)*ora;v.x+=sin(ora*(.5+aS.w)+aS.x*40.)*1.1;v.z+=cos(ora*(.4+aS.w*.8)+aS.z*40.)*.9;v.y+=sin(ora*(.9+aS.w)+aS.y*30.)*.35;
      vec3 p=centro+(fract(aS.xyz+(v-centro)/L)-.5)*L;gl_Position=vp*vec4(p,1.);float d=length(p-occhio);A=smoothstep(2.,8.,d)*(1.-smoothstep(66.,100.,d));F=sin(ora*(1.2+aS.y*2.2)+aS.x*50.);S=aS;
      gl_PointSize=clamp((grana.x+grana.y*aS.w)*px/gl_Position.w,1.6,lati);A*=min(1.,gl_PointSize/2.6);A*=mix(1.,quasi,smoothstep(9.,26.,gl_PointSize));}`, `
    in float A,F;flat in vec4 S;out vec4 o;uniform float ora;uniform int modo;
    void main(){vec2 q=gl_PointCoord*2.-1.;if(modo==2){o=vec4(vec3(.74,.83,1.)*smoothstep(1.,.12,dot(q,q))*A*(.34+.5*S.w),0.);return;}
      float g=ora*(.6+S.z*1.4)*(S.x>.5?1.:-1.)+S.y*6.28,c=cos(g),s=sin(g);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);q.y/=.30+.70*abs(F);float foglia=modo==1?min(abs(q.y)/(.56*max(.001,1.-pow(abs(q.x*1.12+.06),1.7)))+.07*sin(q.x*34.),abs(q.x)>.98?9.:abs(q.x-.8)<.2?abs(q.y)*16.:9.):length(vec2(q.x*.95,q.y*(1.55+.5*q.x)))+.10*step(.72,q.x)*step(abs(q.y),.10);
      float a=smoothstep(.92,.74,foglia)*A;if(a<.01)discard;vec3 k;if(modo==0)k=mix(vec3(.98,.48,.66),vec3(1.,.84,.90),S.w);else{k=S.x<.33?vec3(.95,.36,.06):S.x<.66?vec3(.98,.62,.10):vec3(.70,.14,.07);k*=.80+.35*smoothstep(-.8,.7,q.x);k=mix(k,k*1.55+.05,smoothstep(.045,.015,abs(q.y))*.7+smoothstep(.12,.02,abs(fract(q.x*3.2-abs(q.y)*1.9)-.5))*.25);}
      o=vec4(k*(.42+.38*abs(F))*a,a);}`);
  const pLucciole = nome === 'estate' && HERO.programma(gl, `
    layout(location=0) in vec3 aP;layout(location=1) in vec3 aS;uniform mat4 vp;uniform float ora,px;out float A;
    void main(){vec3 p=aP+vec3(sin(ora*(.4+aS.x*.5)+aS.y*30.),sin(ora*(.6+aS.y*.6)+aS.z*30.)*.55,cos(ora*(.35+aS.z*.5)+aS.x*30.))*1.3;gl_Position=vp*vec4(p,1.);A=pow(max(0.,sin(ora*(.8+aS.x*1.1)+aS.y*50.)),3.);gl_PointSize=clamp(.62*px/gl_Position.w,3.,54.);}`,
    'in float A;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);o=vec4((vec3(.80,1.,.22)*exp(-d*5.)*.55+vec3(1.,1.,.72)*exp(-d*40.)*1.7)*A,1.);}');
  const pFumo = nome === 'inverno' && HERO.programma(gl, `
    layout(location=0) in vec4 aP;layout(location=1) in vec3 aS;uniform mat4 vp;uniform float ora,onda,px;out float A;
    void main(){float k=fract(ora*(.10+aS.y*.03)+aS.x);vec3 p=aP.xyz+vec3(k*k*2.6+sin(ora*.7+aS.z*9.+k*4.)*.22*k,k*3.8,-k*.9);gl_Position=vp*vec4(p,1.);A=smoothstep(0.,.12,k)*pow(1.-k,1.4)*smoothstep(0.,2.,onda-aP.w);gl_PointSize=clamp((.34+k*1.9)*px/gl_Position.w,2.,90.);}`,
    'in float A;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float g=exp(-dot(q,q)*2.6)-.074;o=vec4(vec3(.50,.58,.86)*max(g,0.)*A*.15,1.);}');

  const M = (dati, mis) => dati.length ? HERO.maglia(gl, new Float32Array(dati), mis) : null, mChiome = M(d, [3, 3, 4]), mFiori = M(fiori, [3, 4]), mUccelli = M(uccelli, [3, 3]), mPallone = M(pallone, [3, 3, 2]), mVento = pVento && HERO.maglia(gl, new Float32Array((nome === 'inverno' ? 3200 : nome === 'autunno' ? 760 : 620) * 4).map(() => R()), [4]);
  let mLucciole, mFumo; if (pLucciole) { const l = []; for (let i = 0; i < 420; i++) { const vicino = i < 230, q = fra(0, porta), p = punto(q), x = vicino ? p[0] + fra(-9, 9) : fra(-34, 40), z = vicino ? p[2] + fra(-4, 4) : fra(4, 36); l.push(x, alt(x, z) + fra(.7, 3), z, R(), R(), R()); } mLucciole = M(l, [3, 3]); }
  if (pFumo) { const l = []; camini.forEach((c, i) => { if (i % 2) return; const s = R(); for (let k = 0; k < 7; k++) l.push(c[0], c[1], c[2], c[3] + 2, k / 7 + s, s, R()); }); mFumo = M(l, [4, 3]); }

  return {
    tinte: TINTE, neve: nome === 'inverno',
    solidi(u, cam, pos, h) {
      const px = h * cam.f, v = { ...u, ...TINTE, px };
      if (mChiome) { pChiome.usa(v); mChiome.disegna(gl.TRIANGLES); }
      if (mFiori) { pFiori.usa({ ...v, px: h * cam.f * .5 * 1.0 }); mFiori.disegna(gl.POINTS); }
      if (mPallone) palloni.forEach(([x, y, z, s, f, l]) => { const sale = 1 - morbido(u.ora, 3.2 + f * .35, 9.5 + f * .5); pPalloni.usa({ ...v, dove: [x + Math.sin(u.ora * .07 + f) * 1.6, y - sale * 15 + Math.sin(u.ora * .22 + f) * .7, z - sale * 18, s], gira: l === 0 ? Math.sin(u.ora * .16) * .20 - .20 : Math.sin(u.ora * .10 + f) * .5, fiamma: .55 + .45 * Math.pow(.5 + .5 * Math.sin(u.ora * .9 + f * 2), 3) + .05 * Math.sin(u.ora * 23 + f), livrea: l }); mPallone.disegna(gl.TRIANGLES); });
      if (mUccelli) { pUccelli.usa({ vp: cam.m, ora: u.ora, modo: nome === 'autunno' ? 1 : 0, tinta: nome === 'autunno' ? [.030, .034, .085] : [.022, .028, .085] }); mUccelli.disegna(gl.TRIANGLES); }
    },
    luci(u, cam, pos, h) {
      const px = h * cam.f;
      if (mFumo) { pFumo.usa({ vp: cam.m, ora: u.ora + 20, onda: u.onda, px: px * .5 }); mFumo.disegna(gl.POINTS); }
      if (mLucciole) { pLucciole.usa({ vp: cam.m, ora: u.ora, px: px * .5 }); mLucciole.disegna(gl.POINTS); }
      if (mVento) {
        const modo = { primavera: 0, autunno: 1, inverno: 2 }[nome]; if (modo < 2) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        pVento.usa({ vp: cam.m, centro: [pos[0] - cam.z[0] * 46, pos[1] - cam.z[1] * 46, pos[2] - cam.z[2] * 46], occhio: pos, vento: [[1.9, 1.5, .5], [3.2, 2.1, .7], [1.3, 3.1, .25]][modo], grana: [[.22, .16], [.40, .32], [.13, .15]][modo], lati: [22 * h / 800, 40 * h / 800, 24][modo], quasi: [.8, 1, .30][modo], ora: u.ora + 40, px, modo }); mVento.disegna(gl.POINTS);
        gl.blendFunc(gl.ONE, gl.ONE);
      }
    }
  };
};
