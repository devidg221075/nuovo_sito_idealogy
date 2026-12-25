/* La città a Natale. Si carica solo nei giorni di festa (le date sono in assets/calendario.js) e aggiunge alla scena della città:
   neve che cade, lucine rosse e oro, un albero e un pupazzo di neve davanti alla porta, la stella sul campanile e
   Babbo Natale sulla slitta, che scrive gli auguri nel cielo con la sua scia e poi gira intorno alla città.
   Il 6 gennaio si carica anche befana.js: al posto della slitta vola la Befana e al posto del pupazzo di neve ci sono le calze. */
'use strict';
HERO.natale = (gl, parole, { alt, faccia, strada }) => {
  const { V, rnd, lim, morbido } = HERO, R = rnd(2512), bulbi = [], sera = !!HERO.befana; /* sera: è il giorno della Befana, il rosso diventa viola */
  const ORO = [1, .74, .26], CALDA = [1, .88, .62], ROSSA = sera ? [.62, .10, 1] : [1, .045, .03];
  const bulbo = (p, g, quando, c = [ORO, CALDA, ROSSA, ORO, ROSSA][R() * 5 | 0]) => bulbi.push(...p, g, quando, R(), ...c);

  /* Lucine sotto la gronda, sul lato che guarda verso di noi. */
  const gronda = (P, W, D, y, arr) => { if (R() < .42) return; const n = Math.max(3, Math.round(W * 2 / .4)), l = P(0, 0, 1)[2] > P(0, 0, -1)[2] ? 1 : -1; for (let i = 0; i <= n; i++) bulbo(P((i / n * 2 - 1) * W, y - .1 - .12 * Math.sin((i % 4) / 4 * Math.PI), l * (D + .06)), .24, arr + 5 + R() * 3, i % 2 ? [.7, .52, .2] : ROSSA); };
  /* Lanterne rosse ai lati della strada. */
  for (const [x, y, z, q] of strada) bulbo([x, y + .55, z], .5, q, ROSSA);

  /* L'albero: sette balze di rami, punte irregolari, palline e lucine a spirale. */
  const AX = 12.2, AZ = 19.6, AH = 9, ay = alt(AX, AZ) - .15;
  const albero = () => {
    const n = 26;
    for (let k = 0; k < 7; k++) {
      const y0 = .10 + k * .118, y1 = y0 + .215 - k * .006, r0 = .335 * (1 - k * .128), r1 = r0 * .16, giro = R() * 6;
      const P = (i, su) => { const a = i / n * 6.2832 + giro, z = su ? r1 : r0 * (i % 2 ? .84 : 1.03); return [AX + Math.cos(a) * z * AH, ay + (su ? y1 : y0 + (i % 2 ? .022 : 0)) * AH, AZ + Math.sin(a) * z * AH]; };
      const N = i => { const a = i / n * 6.2832 + giro; return V.norm([Math.cos(a), .62, Math.sin(a)]); };
      for (let i = 0; i < n; i++) faccia([P(i + 1, 0), P(i, 0), P(i, 1), P(i + 1, 1)], [N(i + 1), N(i), N(i), N(i + 1)], [[0, 0], [1, 0], [1, 1], [0, 1]], 3.3, .5, 99, [1, 1, 2, 2]);
    }
    for (let i = 0; i < 230; i++) { const u = i / 230, y = .115 + u * .80, a = u * 6.2832 * 8.5, r = (.335 * (1 - (y - .10) / .905) + .012) * AH, palla = i % 5 === 0; bulbo([AX + Math.cos(a) * r, ay + y * AH, AZ + Math.sin(a) * r], palla ? .66 : .26, 1 + u * 9, palla ? ROSSA : [.62, .46, .17]); }
  };

  /* Pezzi modellati: ogni punto porta colore, luce propria e, per zampe e braccio, il perno su cui oscilla. */
  const officina = () => {
    const d = [], fermo = [0, 0, 0, 0];
    const tri = (p, n, c, g) => { for (let i = 0; i < 3; i++) d.push(...p[i], ...n[i], ...c, ...g); };
    const quad = (p, n, c, g = fermo) => { tri([p[0], p[1], p[2]], [n[0], n[1], n[2]], c, g); tri([p[0], p[2], p[3]], [n[0], n[2], n[3]], c, g); };
    const O = { d,
      uovo(x, y, z, a, b, e, c, g = fermo, piega = 0, U = 12, W = 8) { const co = Math.cos(piega), si = Math.sin(piega), P = (i, j) => { const t = j / W * Math.PI, f = i / U * 6.2832, n = [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)], q = [n[0] * a, n[1] * b, n[2] * e], m = V.norm([n[0] / a, n[1] / b, n[2] / e]); return [[x + q[0] * co - q[1] * si, y + q[0] * si + q[1] * co, z + q[2]], [m[0] * co - m[1] * si, m[0] * si + m[1] * co, m[2]]]; }; for (let i = 0; i < U; i++) for (let j = 0; j < W; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; quad(q.map(k => k[0]), q.map(k => k[1]), c, g); } },
      asta(A, B, r0, r1, c, g = fermo, U = 7) { const z = V.norm(V.sub(B, A)), x = V.norm(V.cross(Math.abs(z[1]) > .9 ? [1, 0, 0] : [0, 1, 0], z)), y = V.cross(z, x), P = (p, r, i) => { const a = i / U * 6.2832, n = [0, 1, 2].map(k => x[k] * Math.cos(a) + y[k] * Math.sin(a)); return [[p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r], n]; }; for (let i = 0; i < U; i++) { const q = [P(A, r0, i), P(A, r0, i + 1), P(B, r1, i + 1), P(B, r1, i)]; quad(q.map(k => k[0]), q.map(k => k[1]), c, g); } },
      filo(p, r, c, g) { for (let i = 0; i < p.length - 1; i++) O.asta(p[i], p[i + 1], r, r, c, g); },
      scatola(x, y, z, a, b, e, c, g) { for (const [n, u, v] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]]) quad([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + (n[0] + u[0] * i + v[0] * j) * a, y + (n[1] + u[1] * i + v[1] * j) * b, z + (n[2] + u[2] * i + v[2] * j) * e]), [n, n, n, n], c, g); }
    }; return O;
  };
  const ROSSO = sera ? [.52, .13, .86, .20] : [.86, .055, .05, .16], SCURO = sera ? [.27, .07, .48, .10] : [.52, .03, .04, .06], BIANCO = [.95, .95, .98, .16], PELLE = [.95, .62, .46, .08], DORO = [1, .68, .18, .34], NERO = [.05, .05, .07, 0], PELO = [.50, .29, .15, .05], PELO2 = [.66, .46, .30, .05], CORNA = [.78, .62, .42, .10], BLU = [.24, .42, .96, .12], NEVE = [.80, .87, 1, .06], CAROTA = [1, .42, .08, .15];

  const befana = HERO.befana ? HERO.befana(officina, { alt, AX, AZ, tinte: { ROSSO, SCURO, BIANCO, PELLE, DORO, NERO, BLU } }) : null;
  const slitta = officina();
  if (!befana) { const S = slitta, su = [[-1.32, 1.42], [-1.1, 1.3], [-.8, 1.08], [-.45, .86], [0, .78], [.45, .82], [.8, 1.0], [1.05, 1.24]], giu = [[-1.05, .42], [-.9, .36], [-.65, .33], [-.3, .32], [.05, .32], [.4, .33], [.72, .42], [.98, .66]], L = .5;
    for (let i = 0; i < 7; i++) { for (const l of [1, -1]) { const q = [[...giu[i], l * L], [...giu[i + 1], l * L], [...su[i + 1], l * L], [...su[i], l * L]]; S.d.length; const n = [0, 0, l]; for (const t of [[0, 1, 2], [0, 2, 3]]) for (const k of t) S.d.push(...q[k], ...n, ...ROSSO, 0, 0, 0, 0); }
      const n = V.norm([giu[i + 1][1] - giu[i][1], giu[i][0] - giu[i + 1][0], 0]); for (const k of [0, 1, 2, 0, 2, 3]) { const p = [[...giu[i], L], [...giu[i + 1], L], [...giu[i + 1], -L], [...giu[i], -L]][k]; S.d.push(...p, ...n, ...SCURO, 0, 0, 0, 0); } }
    for (const [a, b, n] of [[giu[0], su[0], [-1, .2, 0]], [giu[7], su[7], [1, -.1, 0]]]) for (const k of [0, 1, 2, 0, 2, 3]) S.d.push(...[[...a, L], [...a, -L], [...b, -L], [...b, L]][k], ...V.norm(n), ...ROSSO, 0, 0, 0, 0);
    for (const l of [L, -L]) { S.filo(su.map(p => [p[0], p[1], l]), .05, DORO); S.filo([[-1.35, .06, l * .8], [0, .02, l * .8], [1.05, .05, l * .8], [1.4, .22, l * .8], [1.52, .5, l * .8], [1.4, .74, l * .8], [1.2, .74, l * .8]], .05, DORO); for (const x of [-.8, .55]) S.asta([x, .05, l * .8], [x * .92, .36, l * .8], .035, .035, DORO); S.uovo(-.35, .60, l * 1.01, .15, .15, .02, DORO); }
    /* Sacco dei doni */
    S.uovo(-.86, 1.36, 0, .46, .55, .42, [.60, .30, .12, .06]); S.asta([-.86, 1.82, 0], [-.92, 2.06, 0], .16, .24, [.60, .30, .12, .06]); S.asta([-.86, 1.84, 0], [-.87, 1.9, 0], .19, .19, DORO);
    S.scatola(-1.12, 1.78, .22, .15, .15, .15, BLU); S.scatola(-.62, 1.80, -.2, .15, .17, .14, DORO); S.scatola(-1.06, 1.92, -.18, .13, .13, .13, ROSSO);
    /* Babbo Natale: una mano sulle redini, l'altra saluta */
    S.uovo(-.06, 1.20, 0, .38, .46, .38, ROSSO); S.uovo(-.05, 1.10, 0, .395, .07, .395, NERO); S.uovo(.31, 1.10, 0, .05, .08, .09, DORO); S.uovo(-.02, 1.72, 0, .21, .22, .2, PELLE); S.uovo(.09, 1.60, 0, .19, .24, .2, BIANCO); S.uovo(.18, 1.73, 0, .05, .05, .05, [1, .5, .4, .1]);
    S.uovo(-.05, 1.88, 0, .24, .075, .23, BIANCO); S.asta([-.05, 1.88, 0], [-.22, 2.18, 0], .20, .11, ROSSO); S.asta([-.22, 2.18, 0], [-.50, 2.22, 0], .11, .03, ROSSO); S.uovo(-.54, 2.2, 0, .09, .09, .09, BIANCO);
    S.asta([.02, 1.42, -.32], [.42, 1.22, -.26], .12, .09, ROSSO); S.uovo(.48, 1.2, -.26, .1, .09, .09, BIANCO);
    { const g = [-.05, 1.44, 1, 2]; S.asta([-.05, 1.44, .34], [-.02, 2.02, .56], .13, .09, ROSSO, g); S.uovo(-.02, 2.04, .57, .11, .05, .11, BIANCO, g); S.uovo(-.02, 2.15, .59, .09, .11, .07, NERO, g); }
    /* Tre coppie di renne */
    for (let k = 0; k < 6; k++) { const x = 2.35 + (k >> 1) * 1.42 + (k % 2) * .16, z = k % 2 ? -.36 : .36, f = k * 1.9, w = V => [x + V[0], V[1], z + (V[2] || 0)];
      S.uovo(...w([0, 1.08]), .54, .25, .21, PELO); S.uovo(...w([.36, 1.14]), .27, .27, .2, PELO2); S.asta(w([.42, 1.16]), w([.70, 1.62]), .15, .1, PELO2); S.uovo(...w([.86, 1.68]), .23, .115, .1, PELO, undefined, -.28); S.uovo(...w([1.05, 1.62]), .055, .05, .05, k > 3 ? [1, .05, .04, 2.6] : NERO); S.uovo(...w([-.55, 1.2]), .1, .08, .07, BIANCO); S.uovo(...w([.53, 1.34]), .07, .17, .18, ROSSO, undefined, -.5); S.uovo(...w([.62, 1.2]), .055, .06, .055, DORO);
      for (const l of [1, -1]) { S.asta(w([.74, 1.76, l * .05]), w([.56, 2.12, l * .22]), .035, .025, CORNA); S.asta(w([.56, 2.12, l * .22]), w([.72, 2.36, l * .28]), .025, .012, CORNA); S.asta(w([.65, 1.94, l * .13]), w([.90, 2.10, l * .2]), .025, .012, CORNA); S.asta(w([.58, 2.08, l * .2]), w([.40, 2.28, l * .24]), .022, .01, CORNA); S.uovo(...w([.70, 1.76, l * .13]), .05, .03, .08, PELO2);
        for (const [hx, fase, a] of [[.36, 0, 1], [-.38, 2.5, -1]]) { const g = [x + hx, 1.0, f + fase + l * .35, 1]; S.asta(w([hx, 1.02, l * .12]), w([hx + .04 * a, .58, l * .12]), .085, .05, PELO, g); S.asta(w([hx + .04 * a, .58, l * .12]), w([hx - .14, .16, l * .12]), .05, .035, PELO, g); S.uovo(...w([hx - .14, .13, l * .12]), .06, .05, .045, NERO, g); } } }
    for (const l of [1, -1]) S.filo([[.95, 1.12, l * .26], [2.0, 1.16, l * .40], [2.9, 1.34, l * .5], [4.3, 1.34, l * .5], [5.75, 1.34, l * .5]], .022, DORO);
  }
  /* Davanti alla porta: pupazzo di neve (o le calze della Befana) e regali sotto l'albero. */
  const cortile = officina();
  if (befana) befana.calze(cortile); else { const C = cortile, x = AX - 4.9, z = AZ + 1.6, y = alt(x, z) - .1; C.uovo(x, y + .62, z, .78, .72, .78, NEVE); C.uovo(x, y + 1.62, z, .56, .52, .56, NEVE); C.uovo(x, y + 2.38, z, .4, .38, .4, NEVE); C.asta([x, y + 2.02, z], [x, y + 2.14, z], .46, .42, ROSSO, undefined, 12); C.asta([x + .26, y + 2.04, z + .4], [x + .34, y + 1.42, z + .62], .13, .15, ROSSO); C.asta([x - .02, y + 2.36, z + .36], [x + .1, y + 2.32, z + .92], .08, .01, CAROTA); for (const l of [1, -1]) { C.uovo(x + l * .15, y + 2.48, z + .35, .05, .05, .04, NERO); C.asta([x + l * .5, y + 1.7, z], [x + l * 1.15, y + 2.2, z + .1], .05, .025, PELO); } for (const q of [1.45, 1.75]) C.uovo(x, y + q, z + .55, .06, .06, .05, NERO);
    C.asta([x, y + 2.68, z], [x, y + 2.74, z], .52, .52, SCURO, undefined, 14); C.asta([x, y + 2.7, z], [x, y + 3.22, z], .34, .32, SCURO, undefined, 14); C.uovo(x, y + 3.22, z, .32, .03, .32, SCURO); C.asta([x, y + 2.76, z], [x, y + 2.88, z], .36, .355, DORO, undefined, 14); }
  { const C = cortile;
    for (const [a, r, s, c, n] of [[1.1, 3.3, .62, ROSSO, DORO], [1.75, 3.7, .52, DORO, ROSSO], [.5, 3.5, .46, BLU, DORO], [2.35, 3.4, .56, ROSSO, BIANCO]]) { const gx = AX + Math.cos(a) * r, gz = AZ + Math.sin(a) * r, gy = alt(gx, gz) + s * .8; C.scatola(gx, gy, gz, s, s * .8, s, c); C.scatola(gx, gy, gz, s * .16, s * .82, s * 1.02, n); C.scatola(gx, gy, gz, s * 1.02, s * .82, s * .16, n); for (const l of [1, -1]) C.uovo(gx + l * s * .2, gy + s * .95, gz, s * .24, s * .13, s * .12, n, undefined, l * .4); } }

  /* Gli auguri: si disegna la scritta con il carattere del sito e se ne prendono i punti. */
  const scritta = () => {
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), E = 150, d = [], larghe = []; c.width = 900; c.height = 230;
    parole.forEach((p, w) => {
      g.clearRect(0, 0, 900, 230); g.font = `600 ${E}px Poppins, sans-serif`; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; larghe.push(g.measureText(p).width / E); g.fillText(p, 10, 170);
      const px = g.getImageData(0, 0, 900, 230).data, pieni = []; for (let i = 3; i < px.length; i += 4) if (px[i] > 120) pieni.push(i >> 2);
      const quanti = Math.round(pieni.length * .30); for (let i = 0; i < quanti; i++) { const k = pieni[R() * pieni.length | 0]; d.push((k % 900 + R() - 10) / E, (170 - Math.floor(k / 900) - R()) / E, w, R(), R(), R()); }
    });
    return { larghe, maglia: HERO.maglia(gl, new Float32Array(d), [3, 3]) };
  };

  const pBulbi = HERO.programma(gl, `
    layout(location=0) in vec3 aP;layout(location=1) in vec3 aS;layout(location=2) in vec3 aC;uniform mat4 vp;uniform float ora,onda,px;out vec3 C;
    void main(){gl_Position=vp*vec4(aP,1.);gl_Position.z-=.0006*gl_Position.w;float on=smoothstep(0.,1.,onda-aS.y);
      C=aC*on*(.62+.38*sin(ora*(1.1+aS.z*1.9)+aS.z*60.));gl_PointSize=clamp(aS.x*px/gl_Position.w,2.4,60.);}`,
    'in vec3 C;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);o=vec4(C*(exp(-d*4.)*.55+exp(-d*22.)*1.9),1.);}');
  const pNeve = HERO.programma(gl, `
    layout(location=0) in vec4 aS;uniform mat4 vp;uniform vec3 centro,occhio;uniform float ora,px;out float A;
    void main(){vec3 L=vec3(118.,64.,118.);float g=.6+aS.w*.9;vec3 v=vec3(1.3,-3.1*g,.25)*ora;
      v.x+=sin(ora*(.5+aS.w)+aS.x*40.)*.8;v.z+=cos(ora*(.4+aS.w*.8)+aS.z*40.)*.6;
      vec3 p=centro+(fract(aS.xyz+(v-centro)/L)-.5)*L;gl_Position=vp*vec4(p,1.);float d=length(p-occhio);
      A=smoothstep(2.,7.,d)*(1.-smoothstep(70.,104.,d))*(.34+.5*aS.w);gl_PointSize=clamp((.16+.17*aS.w)*px/gl_Position.w,1.5,26.);A*=min(1.,gl_PointSize/2.4);A*=mix(1.,.36,smoothstep(9.,26.,gl_PointSize));}`,
    'in float A;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);o=vec4(vec3(.74,.83,1.)*smoothstep(1.,.12,d)*A,1.);}');
  const pStella = HERO.programma(gl, 'uniform mat4 vp;uniform vec3 p;uniform float px;void main(){gl_Position=vp*vec4(p,1.);gl_Position.z-=.01*gl_Position.w;gl_PointSize=clamp(px/gl_Position.w,8.,420.);}', `
    out vec4 o;uniform float f,ora;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q),bordo=smoothstep(1.,.55,r);vec2 a=abs(q),b=abs(vec2(q.x+q.y,q.x-q.y))*.7071;
      float punte=exp(-a.x*46.)*exp(-a.y*3.4)+exp(-a.y*46.)*exp(-a.x*3.4)+.5*(exp(-b.x*50.)*exp(-b.y*7.)+exp(-b.y*50.)*exp(-b.x*7.));
      float v=.88+.12*sin(ora*2.6);o=vec4((vec3(1.,.84,.42)*(punte*1.7+exp(-r*r*26.)*.7)+vec3(1.)*exp(-r*r*260.)*3.)*f*v*bordo,1.);}`);
  /* La polvere d'oro parte dalla slitta e si posa sulle lettere, da sinistra a destra. */
  const pAuguri = HERO.programma(gl, `
    layout(location=0) in vec3 aP;layout(location=1) in vec3 aS;uniform vec2 o0,o1,em,capi;uniform float t,ora,px,asp,dura,rotta,peso;out vec3 C;
    void main(){vec2 f=(aP.z<.5?o0:o1)+aP.xy*em;float u=clamp((f.x-capi.x)/(capi.y-capi.x),0.,1.),k=clamp((t-u*dura-aS.x*.35)/1.15,0.,1.),e=1.-pow(1.-k,3.),via=1.-e;
      vec2 s=vec2(f.x+(aS.y-.6)*.07,rotta+(aS.z-.5)*.05),p=mix(s,f,e);p+=vec2(cos(aS.x*50.+k*5.)/asp,sin(aS.y*50.+k*6.)-.6)*.09*sin(k*3.14)*via;
      p+=vec2(sin(ora*.9+aS.x*40.)/asp,cos(ora*.8+aS.y*40.))*.0011;gl_Position=vec4(p,0.,1.);
      float brilla=pow(.5+.5*sin(ora*(1.2+aS.z*2.4)+aS.y*70.),12.),onda=exp(-pow((u-fract(ora*.21)*1.7+.35)*7.,2.))*step(.999,k);
      C=mix(vec3(1.,.70,.18),vec3(1.,.86,.50),aS.z)*(peso*(1.+onda*.7)+brilla*.8*peso+via*.45)*smoothstep(0.,.05,k);gl_PointSize=px*(.85+aS.y*.55+brilla*.8+via*.9);}`,
    'in vec3 C;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;o=vec4(C*smoothstep(1.,.25,dot(q,q)),1.);}');
  const pScia = HERO.programma(gl, `
    layout(location=0) in vec4 aP;layout(location=1) in vec4 aC;uniform mat4 vp;uniform float px;out vec3 C;void main(){gl_Position=vp*vec4(aP.xyz,1.);C=aC.rgb;gl_PointSize=clamp(aP.w*px/gl_Position.w,1.6,40.);}`,
    'in vec3 C;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);o=vec4(C*(exp(-d*5.)*.7+exp(-d*24.)*1.6),1.);}');
  const pPezzi = HERO.programma(gl, `
    layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aG;uniform mat4 vp,M;uniform float ora,corre;out vec3 N,P;out vec4 C;
    void main(){vec3 p=aP,n=aN;float a=0.;
      if(aG.w>3.5){a=.07*sin(ora*1.7+aG.z);float c=cos(a),s=sin(a);vec2 q=p.xy-aG.xy;p.xy=aG.xy+vec2(q.x*c-q.y*s,q.x*s+q.y*c);}
      else if(aG.w>2.5){float k=clamp(aG.x-p.x,0.,1.4)*aG.y;p.y+=.12*k*sin(ora*8.+p.x*4.+aG.z);p.z+=.07*k*sin(ora*6.3+p.x*3.+aG.z*2.);}
      else if(aG.w>1.5){a=.28*sin(ora*7.);float c=cos(a),s=sin(a);vec2 q=p.yz-vec2(aG.y,.34);p.yz=vec2(aG.y,.34)+vec2(q.x*c-q.y*s,q.x*s+q.y*c);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
      else if(aG.w>.5){a=.62*sin(ora*8.5+aG.z);float c=cos(a),s=sin(a);vec2 q=p.xy-aG.xy;p.xy=aG.xy+vec2(q.x*c-q.y*s,q.x*s+q.y*c);n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);}
      p.y+=corre*.07*sin(ora*5.-floor(p.x*.7)*1.1)*smoothstep(1.2,2.4,p.x);vec4 w=M*vec4(p,1.);P=w.xyz;N=mat3(M)*n;C=aC;gl_Position=vp*w;}`, `
    in vec3 N,P;in vec4 C;out vec4 o;uniform vec3 occhio;uniform float luce;
    void main(){vec3 n=normalize(N),v=normalize(occhio-P);if(dot(n,v)<0.)n=-n;vec3 luna=normalize(vec3(-.62,.55,.32));float l=max(dot(n,luna),0.),sotto=max(-n.y*.6+.4,0.),bordo=pow(1.-max(dot(n,v),0.),3.);
      vec3 c=C.rgb*(vec3(.30,.34,.50)+vec3(.80,.86,1.)*l+vec3(1.,.72,.34)*(sotto*.55+max(n.z,0.)*.30)*luce)+C.rgb*C.a+vec3(1.,.80,.45)*bordo*.22*luce;o=vec4(c,1.);}`);

  const vuoto = gl.createVertexArray(), sVao = gl.createVertexArray(), sBuf = gl.createBuffer(), QUANTE = 420, sDati = new Float32Array(QUANTE * 8), caso = Array.from({ length: 97 }, R);
  gl.bindVertexArray(sVao); gl.bindBuffer(gl.ARRAY_BUFFER, sBuf); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); } gl.bindVertexArray(null);
  let S, mB, mF, mS, mC;
  const ARRIVA = 7.7, DURA = 2.3, GIRO = 12.1, lunga = befana ? 5.9 : 7.4, giu = befana ? .19 : .035, coda = befana ? 2.1 : 0; /* quello che vola: quanto è lungo, quanto sta sotto la scritta, da quanto indietro parte la polvere */

  return {
    neve: 1, tinte: {}, gronda, albero,
    chiudi() { mB = HERO.maglia(gl, new Float32Array(bulbi), [3, 3, 3]); mF = HERO.maglia(gl, new Float32Array(3600 * 4).map(() => R()), [4]); mS = HERO.maglia(gl, new Float32Array((befana ? befana.volo : slitta).d), [3, 3, 4, 4]); mC = HERO.maglia(gl, new Float32Array(cortile.d), [3, 3, 4, 4]); S = scritta(); },
    /* Dove va la scritta e dove passa la slitta, in base allo spazio libero nel cielo. */
    prepara(t, cam, pos, punta, pieno, aspetto) {
      const m = cam.m, w = m[3] * punta[0] + m[7] * punta[1] + m[11] * punta[2] + m[15], s = [(m[0] * punta[0] + m[4] * punta[1] + m[8] * punta[2] + m[12]) / w, (m[1] * punta[0] + m[5] * punta[1] + m[9] * punta[2] + m[13]) / w], [a, b] = S.larghe, sp = .30; let ex, o0, o1;
      if (pieno) { ex = Math.min((s[0] - .09 + .94) / a, (.94 - s[0] - .09) / b, .36 / aspetto); const y = Math.min(s[1] - .10, .90 - ex * aspetto * .74); o0 = [s[0] - .09 - a * ex, y]; o1 = [s[0] + .09, y]; }
      else { const x1 = .94; ex = Math.min((x1 - s[0] - .07) / (a + b + sp), .26 / aspetto); const y = .92 - ex * aspetto * .74, x = x1 - (a + b + sp) * ex; o0 = [x, y]; o1 = [x + (a + sp) * ex, y]; }
      const capi = [o0[0], o1[0] + b * ex], rotta = o0[1] + ex * aspetto * .30, D = 46, largo = pieno ? .50 : .34, ampia = cam.tan * cam.aspetto, sc = largo * D * ampia / lunga, z = [-cam.z[0], -cam.z[1], -cam.z[2]];
      const nelCielo = (nx, ny, d) => { const i = (nx - cam.sx) * ampia * d, j = (ny - cam.sy) * cam.tan * d; return [0, 1, 2].map(k => pos[k] + cam.x[k] * i + cam.y[k] * j + z[k] * d); };
      const rotto = q => {
        const p = (q - ARRIVA) / DURA;
        if (q < GIRO) { const lontana = Math.max(0, -p), d = D * (1 + 5 * lontana * lontana * 1.6); return nelCielo(capi[0] + (capi[1] - capi[0]) * p, rotta - giu - .30 * Math.pow(lontana, 1.6) + .16 * Math.pow(Math.max(0, p - 1), 1.4) + .012 * Math.sin(q * 3), d); }
        const g = (GIRO - q) * .58, r = 1 + 1.3 * (1 - morbido(q, GIRO, GIRO + 2.6)), l = pieno ? 1.12 : 1; return [3 + 17 * l * r * Math.cos(g), 19.5 + 6.5 * Math.sin(g) + .4 * Math.sin(q * 2), -2 - 19 * Math.sin(g)];
      };
      return { o0, o1, ex, capi, rotta, rotto, sc: (t < GIRO ? sc : pieno ? 1.25 : .92) * (t < GIRO ? 1 : 7.4 / lunga), vola: t > ARRIVA - DURA * .72 };
    },
    /* Slitta e cortile sono solidi: si disegnano insieme alla città. */
    solidi(t, cam, pos, onda, Q) {
      pPezzi.usa({ vp: cam.m, M: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], occhio: pos, ora: t, corre: 0, luce: lim((onda + 1) * .1) }); mC.disegna(gl.TRIANGLES);
      if (!Q.vola) return; const p = Q.rotto(t), x = V.norm(V.sub(Q.rotto(t + .06), Q.rotto(t - .06))), zz = V.norm(V.cross(x, [0, 1, 0])), y = V.cross(zz, x), k = Q.sc;
      pPezzi.usa({ M: [x[0] * k, x[1] * k, x[2] * k, 0, y[0] * k, y[1] * k, y[2] * k, 0, zz[0] * k, zz[1] * k, zz[2] * k, 0, p[0] - y[0] * k, p[1] - y[1] * k, p[2] - y[2] * k, 1], corre: 1, luce: 1 }); mS.disegna(gl.TRIANGLES);
    },
    /* Luci sommate, sopra alla città. */
    luci(t, cam, pos, h, punta, onda, pieno, aspetto, Q) {
      const px = h * cam.f, salto = 1 + .9 * Math.exp(-Math.pow((t - 6.4) * 1.8, 2));
      pBulbi.usa({ vp: cam.m, ora: t, onda, px }); mB.disegna(gl.POINTS);
      gl.bindVertexArray(vuoto); pStella.usa({ vp: cam.m, p: punta, px: px * (pieno ? 6.5 : 7.5) * salto, f: morbido(t, 5.7, 6.9), ora: t }); gl.drawArrays(gl.POINTS, 0, 1);
      pStella.usa({ p: [AX, ay + AH * 1.03, AZ], px: px * 3.2, f: lim((onda - 11) * .5) }); gl.drawArrays(gl.POINTS, 0, 1);
      const pt = Math.max(1.6, h / 460); if (t > ARRIVA) { gl.disable(gl.DEPTH_TEST); pAuguri.usa({ o0: Q.o0, o1: Q.o1, em: [Q.ex, Q.ex * aspetto], capi: Q.capi, t: t - ARRIVA, ora: t, px: pt, peso: Math.min(.5, .00026 * Math.pow(Q.ex * aspetto * h / 2 / pt, 2)), asp: aspetto, dura: DURA, rotta: Q.rotta }); S.maglia.disegna(gl.POINTS); gl.enable(gl.DEPTH_TEST); }
      if (Q.vola) {
        const passo = 1 / 170, n0 = Math.floor(t / passo); let n = 0;
        for (let j = 0; j < QUANTE; j++) { const i = n0 - j, q = i * passo, eta = t - q; if (q < ARRIVA - DURA * .72 || eta > 2.4 || (t >= GIRO) !== (q >= GIRO)) continue; const p = Q.rotto(q), dir = coda ? V.norm(V.sub(Q.rotto(q + .05), Q.rotto(q - .05))) : [0, 0, 0], r = f => caso[(i * f) % 97] - .5, k = Q.sc, v = 1 - eta / 2.4, br = .5 + .5 * Math.sin(t * 9 + i), rosso = i % 6 === 0, l = v * v * (.35 + .75 * br);
          sDati.set([p[0] - dir[0] * coda * k + r(7) * k * (.7 + eta * 1.3), p[1] - dir[1] * coda * k - k * (coda ? .45 : .8) + r(13) * k * (.6 + eta * 1.1) - eta * eta * .35 * k, p[2] - dir[2] * coda * k + r(29) * k * (.7 + eta), (.16 + .3 * caso[(i * 41) % 97]) * k * (.5 + v), rosso && sera ? l * .6 : l, l * (rosso ? .16 : .72), l * (rosso ? sera ? 1 : .1 : .28), 1], n * 8); n++; }
        if (n) { gl.bindVertexArray(sVao); gl.bindBuffer(gl.ARRAY_BUFFER, sBuf); gl.bufferData(gl.ARRAY_BUFFER, sDati, gl.DYNAMIC_DRAW); pScia.usa({ vp: cam.m, px }); gl.drawArrays(gl.POINTS, 0, n); }
      }
      pNeve.usa({ vp: cam.m, centro: [pos[0] - cam.z[0] * 46, pos[1] - cam.z[1] * 46, pos[2] - cam.z[2] * 46], occhio: pos, ora: t + 40, px }); mF.disegna(gl.POINTS);
    }
  };
};
/* La scritta usa il carattere del sito: si aspetta che sia pronto, ma non più di un secondo e mezzo. */
HERO.natale.attesa = () => Promise.race([document.fonts.load('600 100px Poppins', 'Buon Natale 2027'), new Promise(ok => setTimeout(ok, 1500))]).catch(() => {});
