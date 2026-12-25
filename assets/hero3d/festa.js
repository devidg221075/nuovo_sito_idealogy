/* Il motore delle feste comandate: lo usano tutte le scene in assets/hero3d/feste/ (Natale, Capodanno e Befana hanno il loro: natale.js).
   La città resta la stessa: qui ci sono gli attrezzi per vestirla (lucine alle gronde, lanterne, bandierine, forme modellate, coriandoli, fuochi) e
   il volo che scrive gli auguri nel cielo. Ogni festa dice solo che cosa mettere: vedi il commento in fondo e un file qualsiasi in feste/.
   Il giorno e le parole li decide assets/calendario.js. Per vederne una in ogni momento: ?festa=nome */
'use strict';
HERO.feste = {};
HERO.festa = (gl, nome, parole, { alt, strada, punto, daStrada, porta, lung }) => {
  const { V, rnd, lim, morbido } = HERO, R = rnd([...nome].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)), TAU = Math.PI * 2, fra = (a, b) => a + (b - a) * R(), scegli = l => l[R() * l.length | 0];
  /* Il posto d'onore: davanti alla porta della città, dove a Natale c'è l'albero */
  const AX = 12.2, AZ = 19.6, ay = alt(AX, AZ) - .15;
  const bulbi = [], bulbo = (p, g, quando, c) => bulbi.push(...p, g, quando, R(), ...c);
  const scoppi = [];

  /* ── Officina: ogni punto porta posizione, normale, colore (con la luce propria; da 10 in su è lucido) e il movimento.
     Movimento [a, b, fase, tipo]: 1 zampa che oscilla intorno ad (a, b) · 2 mano che saluta, perno all'altezza b · 3 stoffa al vento dietro ad a, forza b · 4 appeso ad (a, b), dondola ·
     5 ala: ampiezza a, velocità b · 6 gira su sé stesso intorno ad (a, b in pianta), la fase è la velocità · 7 bandiera: asta in a, ampiezza b · 8 ruota: centro (a, b), la fase è la velocità · 9 su e giù: ampiezza a, velocità b ── */
  const officina = () => {
    const d = [], fermo = [0, 0, 0, 0], tinta = (c, u, v) => typeof c === 'function' ? c(u, v) : c;
    const tri = (p, n, c, g) => { for (let i = 0; i < 3; i++) d.push(...p[i], ...n[i], ...c, ...g); }, quad = (p, n, c, g = fermo) => { tri([p[0], p[1], p[2]], [n[0], n[1], n[2]], c, g); tri([p[0], p[2], p[3]], [n[0], n[2], n[3]], c, g); };
    const base = (A, B) => { const z = V.norm(V.sub(B, A)), x = V.norm(V.cross(Math.abs(z[1]) > .9 ? [1, 0, 0] : [0, 1, 0], z)); return [x, V.cross(z, x), z]; };
    const O = {
      d, tri, quad,
      /* Una superficie qualsiasi: P(u, v) → [x, y, z], con u e v da 0 a 1; le normali si ricavano da sole, verso = 1 o -1 */
      pelle(P, U, W, c, g = fermo, verso = 1) {
        const e = 1e-3, N = (u, v) => { const a = V.sub(P(Math.min(1, u + e), v), P(Math.max(0, u - e), v)), b = V.sub(P(u, Math.min(1, v + e)), P(u, Math.max(0, v - e))), n = V.cross(a, b), l = Math.hypot(...n); return l < 1e-12 ? null : n.map(k => k / l * verso); };
        const pt = [], nr = []; for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) { const u = i / U, v = j / W; pt.push(P(u, v)); nr.push(N(u, Math.min(.999, Math.max(.001, v))) || [0, 1, 0]); }
        for (let j = 0; j < W; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, k = [a, a + 1, a + U + 2, a + U + 1]; quad(k.map(q => pt[q]), k.map(q => nr[q]), tinta(c, (i + .5) / U, (j + .5) / W), g); }
      },
      /* Losanghe, come il vestito di Arlecchino: P(u, v) gira intorno (u) e scende (v) */
      losanghe(P, U, W, colori, g = fermo, centro) {
        const pt = (i, j) => P(((i + (j % 2 ? .5 : 0)) / U) % 1.00001, lim(j / W)); for (let j = 0; j <= W; j++) for (let i = 0; i < U; i++) { const s = j % 2 ? 1 : 0, a = pt(i, j), b = pt(i + 1, j), su = pt(i + s, j - 1 < 0 ? 0 : j - 1), giu = pt(i + s, j + 1 > W ? W : j + 1), c = colori[(i * 2 + j) % colori.length], n = p => V.norm(V.sub(p, centro || [0, 0, 0])); if (j > 0) tri([a, b, pt(i + s, j - 1)], [n(a), n(b), n(su)], c, g); if (j < W) tri([a, b, pt(i + s, j + 1)], [n(a), n(b), n(giu)], c, g); }
      },
      uovo(x, y, z, a, b, e, c, g = fermo, piega = 0, U = 14, W = 9) { const co = Math.cos(piega), si = Math.sin(piega), P = (i, j) => { const t = j / W * Math.PI, f = i / U * TAU, n = [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)], q = [n[0] * a, n[1] * b, n[2] * e], m = V.norm([n[0] / a, n[1] / b, n[2] / e]); return [[x + q[0] * co - q[1] * si, y + q[0] * si + q[1] * co, z + q[2]], [m[0] * co - m[1] * si, m[0] * si + m[1] * co, m[2]]]; }; for (let i = 0; i < U; i++) for (let j = 0; j < W; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; quad(q.map(k => k[0]), q.map(k => k[1]), tinta(c, (i + .5) / U, (j + .5) / W), g); } },
      asta(A, B, r0, r1, c, g = fermo, U = 8, tappi = false) { const [x, y, z] = base(A, B), P = (p, r, i) => { const a = i / U * TAU, n = [0, 1, 2].map(k => x[k] * Math.cos(a) + y[k] * Math.sin(a)); return [[p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r], n]; }; for (let i = 0; i < U; i++) { const q = [P(A, r0, i), P(A, r0, i + 1), P(B, r1, i + 1), P(B, r1, i)], k = tinta(c, (i + .5) / U, .5); quad(q.map(k => k[0]), q.map(k => k[1]), k, g); if (tappi) { const m = z.map(v => -v); tri([A, q[1][0], q[0][0]], [m, m, m], k, g); tri([B, q[3][0], q[2][0]], [z, z, z], k, g); } } },
      filo(p, r, c, g, U = 6) { for (let i = 0; i < p.length - 1; i++) O.asta(p[i], p[i + 1], typeof r === 'function' ? r(i / (p.length - 1)) : r, typeof r === 'function' ? r((i + 1) / (p.length - 1)) : r, tinta(c, i / (p.length - 1), 0), g, U); },
      scatola(x, y, z, a, b, e, c, g = fermo, gira = 0) { const co = Math.cos(gira), si = Math.sin(gira), G = p => [x + p[0] * co - p[2] * si, y + p[1], z + p[0] * si + p[2] * co], T = n => [n[0] * co - n[2] * si, n[1], n[0] * si + n[2] * co]; for (const [n, u, v] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]]) quad([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => G([(n[0] + u[0] * i + v[0] * j) * a, (n[1] + u[1] * i + v[1] * j) * b, (n[2] + u[2] * i + v[2] * j) * e])), [n, n, n, n].map(T), c, g); },
      /* Anello (ruote, cerchi): asse [x, y, z] */
      anello(x, y, z, r, s, c, asse = [0, 0, 1], g = fermo, U = 28, W = 7) { const [a, b, n] = base([0, 0, 0], asse); O.pelle((u, v) => { const f = u * TAU, h = v * TAU, k = r + Math.cos(h) * s; return [0, 1, 2].map(i => [x, y, z][i] + (a[i] * Math.cos(f) + b[i] * Math.sin(f)) * k + n[i] * Math.sin(h) * s); }, U, W, c, g); },
      /* Un cuore vero, gonfio: s è la mezza larghezza, spesso la mezza profondità */
      cuore(x, y, z, s, spesso, c, g = fermo, U = 30, W = 10) { O.pelle((u, v) => { const f = u * TAU, h = (v - .5) * Math.PI, k = Math.pow(Math.max(0, Math.cos(h)), .55), a = 16 * Math.sin(f) ** 3 / 16, b = (13 * Math.cos(f) - 5 * Math.cos(2 * f) - 2 * Math.cos(3 * f) - Math.cos(4 * f)) / 16 + .15; return [x + a * k * s, y + (b * k - .15 * (1 - k)) * s, z + Math.sin(h) * spesso]; }, U, W, c, g, -1); },
      /* Lastra piatta a due facce: punti di un contorno piegato a ventaglio dal primo */
      lastra(p, c, g = fermo, n) { n ||= V.norm(V.cross(V.sub(p[1], p[0]), V.sub(p[2], p[0]))); for (let i = 1; i < p.length - 1; i++) tri([p[0], p[i], p[i + 1]], [n, n, n], c, g); },
      /* Bandiera con la sua asta: c(u, v) dà il colore, u va dall'asta alla punta e v dall'alto in basso */
      bandiera(x, y, z, alta, w, h, c, { asta = [.80, .82, .90, .12], r = .05, amp = .16, fase = R() * 6, l = 1, U = 14, W = 6, pomo = [1, .74, .26, .5] } = {}) { O.asta([x, y, z], [x, y + alta, z], r, r * .8, asta); O.uovo(x, y + alta + r, z, r * 1.9, r * 1.9, r * 1.9, pomo, fermo, 0, 8, 6); O.pelle((u, v) => [x + u * w * l, y + alta - r * 2 - v * h, z], U, W, c, [x, amp, fase, 7]); },
      /* Sagoma ritagliata nel piano xy e tirata in profondità da z - e a z + e, con gli spigoli smussati */
      sagoma(p, z, e, c, g = fermo, smusso = .12) { const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length, dentro = q => { const l = Math.hypot(q[0] - cx, q[1] - cy) || 1; return [q[0] - (q[0] - cx) / l * smusso, q[1] - (q[1] - cy) / l * smusso]; }; for (const l of [1, -1]) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], A = dentro(a), B = dentro(b), n = V.norm([b[1] - a[1], a[0] - b[0], 0]), m = V.norm([n[0], n[1], l]), k = tinta(c, i / p.length, 0); tri([[cx, cy, z + l * e], [...A, z + l * e], [...B, z + l * e]], [[0, 0, l], [0, 0, l], [0, 0, l]], k, g); quad([[...A, z + l * e], [...a, z + l * (e - smusso)], [...b, z + l * (e - smusso)], [...B, z + l * e]], [m, m, m, m], k, g); if (l > 0) quad([[...a, z + e - smusso], [...a, z - e + smusso], [...b, z - e + smusso], [...b, z + e - smusso]], [n, n, n, n], k, g); } },
      /* Una persona, alta due volte s: braccia = due mani [x, y, z] nelle sue misure (piedi a 0, testa a 1.8); gira intorno a y; seduta con le gambe avanti */
      persona({ x, y, z, s = 1, gira = 0, maglia = C.BLU, calzoni = [.16, .20, .42, .06], capelli = [.20, .11, .06, .04], pelle = C.PELLE, scarpe = [.12, .08, .07, .04], lunghi = false, baffi = false, gonna = null, seduta = false, mani = [[-.40, .86, .06], [.40, .86, .06]], g = fermo, allegra = true }) {
        const co = Math.cos(gira), si = Math.sin(gira), T = ([a, b, c]) => [x + (a * co + c * si) * s, y + b * s, z + (c * co - a * si) * s], U = (p, a, b, c, k, pg = 0) => { const q = T(p); O.uovo(...q, a * s, b * s, c * s, k, g, pg); }, B = (p, q, r0, r1, k, n) => O.asta(T(p), T(q), r0 * s, r1 * s, k, g, n || 9), f = v => (x => x * x * (3 - 2 * x))(v);
        for (const l of [-1, 1]) { if (seduta) { B([l * .12, .92, 0], [l * .14, .90, .46], .115, .10, calzoni); B([l * .14, .90, .46], [l * .15, .46, .50], .10, .075, calzoni); U([l * .14, .90, .46], .102, .102, .102, calzoni); U([l * .15, .40, .56], .085, .07, .14, scarpe); } else { B([l * .115, .95, 0], [l * .13, .52, .03], .125, .10, calzoni); B([l * .13, .52, .03], [l * .14, .10, 0], .10, .075, calzoni); U([l * .14, .06, .05], .09, .07, .15, scarpe); } }
        U([0, 1.0, 0], .225, .17, .17, calzoni);
        if (gonna) B([0, 1.16, 0], [0, seduta ? .82 : .50, seduta ? .12 : 0], .20, .36, gonna, 14);
        U([0, 1.24, 0], .245, .36, .175, maglia); U([0, 1.46, 0], .27, .13, .165, maglia); B([0, 1.52, 0], [0, 1.66, 0], .075, .07, pelle);
        mani.forEach((m, i) => { const l = i ? 1 : -1, S0 = [l * .27, 1.48, 0], E = [(S0[0] + m[0]) / 2 + l * .09, (S0[1] + m[1]) / 2 - .06, (S0[2] + m[2]) / 2 - .03]; B(S0, E, .085, .07, maglia); U(E, .07, .07, .07, maglia); B(E, m, .068, .052, maglia); U(m, .065, .065, .065, pelle); });
        U([0, 1.84, .01], .175, .205, .175, pelle); U([0, 1.91, -.035], .192, .175, .185, capelli); if (lunghi) { U([0, 1.70, -.10], .19, .26, .12, capelli); for (const l of [-1, 1]) U([l * .165, 1.74, -.01], .05, .19, .10, capelli); }
        for (const l of [-1, 1]) { U([l * .062, 1.85, .172], .017, .023, .012, [.05, .04, .06, 0]); U([l * .10, 1.785, .145], .032, .026, .018, [1, .46, .42, .14]); } if (allegra) O.filo([-1, -.5, 0, .5, 1].map(k => T([k * .06, 1.755 + f(Math.abs(k)) * .024, .178 - Math.abs(k) * .014])), .010 * s, [.70, .14, .14, .1], g, 5); if (baffi) for (const l of [-1, 1]) U([l * .045, 1.793, .182], .055, .022, .018, capelli, l * -.25); U([0, 1.815, .185], .022, .026, .024, pelle);
      },
      /* Filo di bandierine triangolari fra due punti */
      festone(A, B, colori, n = 14, s = .5, cala = .10) { const L = Math.hypot(...V.sub(B, A)), P = t => { const p = V.tra(A, B, t); p[1] -= Math.sin(t * Math.PI) * L * cala; return p; }, p = []; for (let i = 0; i <= 18; i++) p.push(P(i / 18)); O.filo(p, .022, [.85, .85, .92, .1], fermo, 4); for (let i = 0; i < n; i++) { const a = P((i + .12) / n), b = P((i + .88) / n), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - s * 1.35, (a[2] + b[2]) / 2 + .05]; O.lastra([a, b, m], colori[i % colori.length], [a[0], a[1], i * .7, 4], [0, 0, 1]); } }
    }; return O;
  };
  /* Tinte pronte: le prime tre cifre sono il colore, la quarta la luce propria (più 10 se è lucido) */
  const C = { ROSSO: [.86, .055, .05, .16], ROSA: [1, .36, .52, .18], FUCSIA: [.95, .10, .46, .18], ARANCIO: [1, .42, .06, .18], GIALLO: [1, .74, .10, .22], ORO: [1, .68, .18, 10.34], VERDE: [.08, .58, .26, .16], TURCHESE: [.05, .66, .72, .18], BLU: [.16, .32, .95, .16], VIOLA: [.46, .13, .82, .18], BIANCO: [.95, .95, .98, .18], NERO: [.05, .05, .07, 0], PELLE: [.95, .62, .46, .10], LEGNO: [.44, .26, .13, .06], PIETRA: [.50, .50, .62, .05], FOGLIA: [.16, .42, .16, .08], CREMA: [1, .90, .72, .14] };
  const lucido = c => [c[0], c[1], c[2], c[3] + 10], fuoco = (x, y, z, t0, ogni, raggio, c, c2 = c, forma = 0) => scoppi.push([x, y, z, t0, ogni, raggio, c, c2, forma]);

  /* Le cime delle torri, per appenderci qualcosa */
  const torri = { campanile: [-4.8, alt(0, -2) + 15.0, -2.7], pieve: [-9.4, alt(-9.4, 3.2) + 12.2, 3.2], palazzo: [8.6, alt(8.6, .2) + 9.2, .2], dietro: [-3.6, alt(-3.6, -6.2) + 9, -6.2] };
  const F = HERO.feste[nome]({ V, R, lim, morbido, TAU, fra, scegli, officina, C, lucido, bulbo, fuoco, alt, punto, daStrada, porta, lung, AX, AZ, ay, gl, torri });

  const gronda = (P, W, D, y, arr) => { if (F.gronda && F.gronda(P, W, D, y, arr) === false || !F.luci || R() < .42) return; const n = Math.max(3, Math.round(W * 2 / .4)), l = P(0, 0, 1)[2] > P(0, 0, -1)[2] ? 1 : -1; for (let i = 0; i <= n; i++) bulbo(P((i / n * 2 - 1) * W, y - .1 - .12 * Math.sin((i % 4) / 4 * Math.PI), l * (D + .06)), .24, arr + 5 + R() * 3, F.luci[i % F.luci.length]); };
  if (F.lanterne) strada.forEach(([x, y, z, q], i) => bulbo([x, y + .55, z], .5, q, F.lanterne[i % F.lanterne.length]));

  /* ── Gli auguri: si disegna la scritta con il carattere del sito e se ne prendono i punti ── */
  const scritta = () => {
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), E = 150, L = 1500, d = [], larghe = []; c.width = L; c.height = 230;
    parole.forEach((p, w) => {
      g.clearRect(0, 0, L, 230); g.font = `600 ${E}px Poppins, sans-serif`; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; larghe.push(g.measureText(p).width / E); g.fillText(p, 10, 170);
      const px = g.getImageData(0, 0, L, 230).data, pieni = []; for (let i = 3; i < px.length; i += 4) if (px[i] > 120) pieni.push(i >> 2);
      const quanti = Math.round(pieni.length * .30); for (let i = 0; i < quanti; i++) { const k = pieni[R() * pieni.length | 0]; d.push((k % L + R() - 10) / E, (170 - Math.floor(k / L) - R()) / E, w, R(), R(), R()); }
    });
    return { larghe, maglia: HERO.maglia(gl, new Float32Array(d), [3, 3]) };
  };

  /* Sagome piccole: 0 tondo morbido, 1 cuore, 2 coriandolo, 3 petalo, 4 stella, 5 pallina soffice, 6 foglia */
  const FORMA = `float forma(vec2 q,int k){if(k==1){q*=1.12;q.y+=.12;float d=length(vec2(q.x,q.y-.62*sqrt(abs(q.x))));return smoothstep(.74,.64,d);}
    if(k==2)return smoothstep(.80,.70,abs(q.x))*smoothstep(.52,.42,abs(q.y));if(k==3){float d=length(vec2(q.x*.95,q.y*(1.55+.5*q.x)))+.10*step(.72,q.x)*step(abs(q.y),.10);return smoothstep(.92,.74,d);}
    if(k==4){float a=atan(q.x,q.y),r=length(q),s=cos(floor(.5+a/1.2566)*1.2566-a)*r;return smoothstep(.40,.34,s)*step(r,1.);}if(k==6){float w=.52*max(.001,1.-pow(abs(q.x*1.1),1.8));return smoothstep(1.05,.9,abs(q.y)/w)*step(abs(q.x),.9);}
    float d=dot(q,q);return k==5?smoothstep(1.,.72,d):exp(-d*3.6)-.027;}`;
  const pBulbi = HERO.programma(gl, `
    layout(location=0) in vec3 aP;layout(location=1) in vec3 aS;layout(location=2) in vec3 aC;uniform mat4 vp;uniform float ora,onda,px;out vec3 C;
    void main(){gl_Position=vp*vec4(aP,1.);gl_Position.z-=.0006*gl_Position.w;float on=smoothstep(0.,1.,onda-aS.y);
      C=aC*on*(.62+.38*sin(ora*(1.1+aS.z*1.9)+aS.z*60.));gl_PointSize=clamp(aS.x*px/gl_Position.w,2.4,90.);}`,
    'in vec3 C;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);o=vec4(C*(exp(-d*4.)*.55+exp(-d*22.)*1.9),1.);}');
  const pStella = HERO.programma(gl, 'uniform mat4 vp;uniform vec3 p;uniform float px;void main(){gl_Position=vp*vec4(p,1.);gl_Position.z-=.01*gl_Position.w;gl_PointSize=clamp(px/gl_Position.w,8.,420.);}', `
    out vec4 o;uniform float f,ora;uniform vec3 tinta;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q),bordo=smoothstep(1.,.55,r);vec2 a=abs(q),b=abs(vec2(q.x+q.y,q.x-q.y))*.7071;
      float punte=exp(-a.x*46.)*exp(-a.y*3.4)+exp(-a.y*46.)*exp(-a.x*3.4)+.5*(exp(-b.x*50.)*exp(-b.y*7.)+exp(-b.y*50.)*exp(-b.x*7.));
      float v=.88+.12*sin(ora*2.6);o=vec4((tinta*(punte*1.7+exp(-r*r*26.)*.7)+vec3(1.)*exp(-r*r*260.)*3.)*f*v*bordo,1.);}`);
  /* La polvere parte da chi vola e si posa sulle lettere, da sinistra a destra. Con «sorge» le luci salgono invece dalla città, tutte insieme. */
  const pAuguri = HERO.programma(gl, `
    layout(location=0) in vec3 aP;layout(location=1) in vec3 aS;uniform vec2 o0,o1,em,capi;uniform vec3 c1,c2;uniform float t,ora,px,asp,dura,rotta,peso,sorge;out vec3 C;
    void main(){vec2 f=(aP.z<.5?o0:o1)+aP.xy*em;float u=clamp((f.x-capi.x)/(capi.y-capi.x),0.,1.),k=clamp((t-mix(u*dura+aS.x*.35,aS.x*dura*1.3,sorge))/mix(1.15,2.6,sorge),0.,1.),e=1.-pow(1.-k,3.),via=1.-e;
      vec2 s=mix(vec2(f.x+(aS.y-.6)*.07,rotta+(aS.z-.5)*.05),vec2(f.x*.55+(aS.y-.5)*.8-.05,-.35+aS.z*.3),sorge),p=mix(s,f,e);p+=vec2(cos(aS.x*50.+k*5.)/asp,sin(aS.y*50.+k*6.)-.6*(1.-sorge))*.09*sin(k*3.14)*via;
      p+=vec2(sin(ora*.9+aS.x*40.)/asp,cos(ora*.8+aS.y*40.))*.0011;gl_Position=vec4(p,0.,1.);
      float brilla=pow(.5+.5*sin(ora*(1.2+aS.z*2.4)+aS.y*70.),12.),onda=exp(-pow((u-fract(ora*.21)*1.7+.35)*7.,2.))*step(.999,k);
      C=mix(c1,c2,aS.z)*(peso*(1.+onda*.7)+brilla*.8*peso+via*.45*(1.-sorge*.4))*smoothstep(0.,.05,k);gl_PointSize=px*(.85+aS.y*.55+brilla*.8+via*.9);}`,
    'in vec3 C;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;o=vec4(C*smoothstep(1.,.25,dot(q,q)),1.);}');
  const pScia = HERO.programma(gl, `
    layout(location=0) in vec4 aP;layout(location=1) in vec4 aC;uniform mat4 vp;uniform float px;out vec3 C;flat out float G;void main(){gl_Position=vp*vec4(aP.xyz,1.);C=aC.rgb;G=aC.w;gl_PointSize=clamp(aP.w*px/gl_Position.w,1.6,60.);}`,
    'in vec3 C;flat in float G;out vec4 o;uniform int tipo;' + FORMA + 'void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;float d=dot(q,q);if(tipo==0)o=vec4(C*(exp(-d*5.)*.7+exp(-d*24.)*1.6),1.);else{float c=cos(G),s=sin(G);o=vec4(C*(forma(vec2(q.x*c-q.y*s,q.x*s+q.y*c)*1.05,tipo)*1.15+exp(-d*3.)*.12),1.);}}');
  const pPezzi = HERO.programma(gl, `
    layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aG;uniform mat4 vp,M;uniform float ora,passo;out vec3 N,P;out vec4 C;
    vec2 gira(vec2 q,float a){float c=cos(a),s=sin(a);return vec2(q.x*c-q.y*s,q.x*s+q.y*c);}
    void main(){vec3 p=aP,n=aN;float o=ora+passo,T=aG.w;
      if(T>8.5)p.y+=aG.x*sin(o*aG.y+aG.z);
      else if(T>7.5){float a=-o*aG.z;p.xy=aG.xy+gira(p.xy-aG.xy,a);n.xy=gira(n.xy,a);}
      else if(T>6.5){float k=abs(p.x-aG.x),s=sign(p.x-aG.x);float f=k*1.9-o*4.2+aG.z;p.z+=aG.y*k*sin(f);p.y-=k*k*.035+aG.y*.25*k*cos(f*.7);n=normalize(vec3(-aG.y*(sin(f)+k*1.9*cos(f))*s,.08,1.));}
      else if(T>5.5){float a=o*aG.z;p.xz=aG.xy+gira(p.xz-aG.xy,a);n.xz=gira(n.xz,a);}
      else if(T>4.5){float a=aG.x*sin(o*aG.y+aG.z)*sign(p.z);vec2 q=gira(vec2(p.y,p.z)-vec2(0.),0.);float z=abs(p.z),b=aG.x*sin(o*aG.y+aG.z-z*.55);p.y+=z*sin(b);p.z=sign(p.z)*z*cos(b);n=normalize(vec3(n.x,n.y*cos(b)+.001,n.z-sin(b)*sign(q.y)*0.));}
      else if(T>3.5){float a=.07*sin(o*1.7+aG.z);p.xy=aG.xy+gira(p.xy-aG.xy,a);}
      else if(T>2.5){float k=clamp(aG.x-p.x,0.,2.4)*aG.y;p.y+=.12*k*sin(o*8.+p.x*4.+aG.z);p.z+=.07*k*sin(o*6.3+p.x*3.+aG.z*2.);}
      else if(T>1.5){float a=.28*sin(o*7.);p.yz=vec2(aG.y,aG.x)+gira(p.yz-vec2(aG.y,aG.x),a);n.yz=gira(n.yz,a);}
      else if(T>.5){float a=.62*sin(o*8.5+aG.z);p.xy=aG.xy+gira(p.xy-aG.xy,a);n.xy=gira(n.xy,a);}
      vec4 w=M*vec4(p,1.);P=w.xyz;N=mat3(M)*n;C=aC;gl_Position=vp*w;}`, `
    in vec3 N,P;in vec4 C;out vec4 o;uniform vec3 occhio;uniform float luce;
    void main(){vec3 n=normalize(N),v=normalize(occhio-P);if(dot(n,v)<0.)n=-n;vec3 luna=normalize(vec3(-.62,.55,.32));float l=max(dot(n,luna),0.),sotto=max(-n.y*.6+.4,0.),bordo=pow(1.-max(dot(n,v),0.),3.),lucido=step(5.,C.a),a=C.a-10.*lucido;
      vec3 c=C.rgb*(vec3(.30,.34,.50)+vec3(.80,.86,1.)*l+vec3(1.,.72,.34)*(sotto*.55+max(n.z,0.)*.30)*luce)+C.rgb*a+vec3(1.,.80,.45)*bordo*.22*luce;
      vec3 h=normalize(luna+v),h2=normalize(normalize(vec3(.45,.35,.82))+v);c+=lucido*(vec3(.9,.95,1.)*pow(max(dot(n,h),0.),60.)*.9+vec3(1.,.9,.7)*pow(max(dot(n,h2),0.),34.)*.40*luce+C.rgb*bordo*.5);o=vec4(c,1.);}`);
  /* Quello che cade o sale nell'aria: coriandoli, cuori, petali, stelle… */
  const pAria = F.aria && HERO.programma(gl, `
    layout(location=0) in vec4 aS;uniform mat4 vp;uniform vec3 centro,occhio,vento;uniform vec2 grana;uniform float ora,px,lati,quasi,da;out float A,F;flat out vec4 S;
    void main(){vec3 L=vec3(118.,58.,118.);float g=.55+aS.w*.9;vec3 v=vec3(vento.x,-vento.y*g,vento.z)*ora;v.x+=sin(ora*(.5+aS.w)+aS.x*40.)*1.1;v.z+=cos(ora*(.4+aS.w*.8)+aS.z*40.)*.9;v.y+=sin(ora*(.9+aS.w)+aS.y*30.)*.35;
      vec3 p=centro+(fract(aS.xyz+(v-centro)/L)-.5)*L;gl_Position=vp*vec4(p,1.);float d=length(p-occhio);A=smoothstep(2.,8.,d)*(1.-smoothstep(66.,100.,d))*smoothstep(da,da+2.5,ora);F=sin(ora*(1.2+aS.y*2.2)+aS.x*50.);S=aS;
      gl_PointSize=clamp((grana.x+grana.y*aS.w)*px/gl_Position.w,1.6,lati);A*=min(1.,gl_PointSize/2.6);A*=mix(1.,quasi,smoothstep(9.,26.,gl_PointSize));}`,
    `in float A,F;flat in vec4 S;out vec4 o;uniform float ora,luce;uniform int tipo;uniform vec3 k0,k1,k2,k3;` + FORMA + `
    void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;float w=fract(S.w*37.+S.z*11.);vec3 k=w<.25?k0:w<.5?k1:w<.75?k2:k3;if(tipo==0){o=vec4(k*forma(q,0)*A*luce*(.5+.5*S.w),0.);return;}
      float g=tipo==1?sin(ora*1.3+S.y*9.)*.35:ora*(.6+S.z*1.4)*(S.z>.5?1.:-1.)+S.y*6.28,c=cos(g),s=sin(g);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);if(tipo!=5)q.y/=tipo==1?1.:.30+.70*abs(F);if(tipo==1)q.x/=.55+.45*abs(F);
      float a=forma(q,tipo)*A;if(a<.01)discard;float m=tipo==5?.45+.6*exp(-dot(q-vec2(-.3,.35),q-vec2(-.3,.35))*2.2):.55+.45*abs(F);o=vec4(k*m*a*luce,a);}`);
  /* Fuochi d'artificio: ogni scoppio è un pugno di scintille che si apre, cade e si spegne */
  const pFuochi = scoppi.length && HERO.programma(gl, `
    layout(location=0) in vec4 aC;layout(location=1) in vec4 aD;layout(location=2) in vec4 aK;uniform mat4 vp;uniform float ora,px,da;out vec3 C;
    float h(float x){return fract(sin(x*91.7)*4375.5);}
    void main(){float t=ora-da-aC.w,n=floor(t/aD.w),q=t<0.?-1.:t-n*aD.w,k=1.-exp(-q*2.3);vec3 c=aC.xyz+vec3(h(n+aC.x)-.5,h(n+aC.y+3.)-.5,h(n+aC.z+7.)-.5)*vec3(7.,3.,4.);vec3 p=c+aD.xyz*k;p.y-=q*q*.62*(.6+.4*aK.w);
      float dura=1.7+aK.w*.9,v=q<0.?0.:smoothstep(0.,.05,q)*pow(max(0.,1.-q/dura),1.25);v*=1.+smoothstep(.55,.9,q/dura)*(sin(ora*38.+aK.w*90.)*.9);gl_Position=vp*vec4(p,1.);gl_PointSize=v<=0.?0.:clamp((.22+.16*aK.w)*px/gl_Position.w,2.,34.);
      C=(aK.rgb+vec3(1.)*exp(-q*7.)*.8)*max(v,0.);if(v<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
    'in vec3 C;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);o=vec4(C*(exp(-d*5.)*.55+exp(-d*26.)*1.7),1.);}');

  const vuoto = gl.createVertexArray(), sVao = gl.createVertexArray(), sBuf = gl.createBuffer(), QUANTE = 420, sDati = new Float32Array(QUANTE * 8), caso = Array.from({ length: 97 }, R);
  gl.bindVertexArray(sVao); gl.bindBuffer(gl.ARRAY_BUFFER, sBuf); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); } gl.bindVertexArray(null);
  const M = (d, m) => d && d.length ? HERO.maglia(gl, new Float32Array(d), m) : null, SOLIDO = [3, 3, 4, 4];
  let S, mB, mV, mC, mA, mF;
  const ARRIVA = 7.7, DURA = F.dura || 2.3, GIRO = ARRIVA + DURA + 2.1, volo = F.volo, lunga = F.lunga || 6, coda = F.coda || 0, aggancio = F.aggancio ?? 1, copie = F.copie || [[0, 0, 0, 1, 0]], scia = { tipo: 0, colori: [[1, .72, .28]], ...F.scia }, lettere = F.lettere || [[1, .70, .18], [1, .86, .50]];

  /* Punti di luce decisi a ogni fotogramma dalla festa: otto numeri ciascuno (posizione, misura, colore, giro) */
  const punti = (d, tipo, vp, px) => { gl.bindVertexArray(sVao); gl.bindBuffer(gl.ARRAY_BUFFER, sBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); pScia.usa({ vp, px, tipo }); gl.drawArrays(gl.POINTS, 0, d.length / 8); };

  return {
    nome, neve: F.neve ? 1 : 0, tinte: F.tinte || {}, velo: F.velo, gronda, albero() {},
    chiudi() {
      mB = M(bulbi, [3, 3, 3]); mV = volo && M(volo.d, SOLIDO); mC = F.cortile && M(F.cortile.d, SOLIDO); S = scritta(); if (F.aria) mA = M(Array.from({ length: F.aria.quanti * 4 }, R), [4]);
      if (scoppi.length) { const d = []; for (const [x, y, z, t0, ogni, r, c, c2, forma] of scoppi) for (let i = 0, n = 150; i < n; i++) { let v; if (forma === 1) { const f = i / n * TAU; v = [Math.sin(f) ** 3, (13 * Math.cos(f) - 5 * Math.cos(2 * f) - 2 * Math.cos(3 * f) - Math.cos(4 * f)) / 16, 0]; } else { const a = R() * TAU, h = R() * 2 - 1, k = Math.sqrt(1 - h * h), q = forma === 2 ? (i % 3 ? 1 : .5) : .86 + R() * .2; v = [Math.cos(a) * k * q, h * q, Math.sin(a) * k * q]; } d.push(x, y, z, t0, ...v.map(k => k * r), ogni, ...(i % 3 ? c : c2), R()); } mF = M(d, [4, 4, 4]); }
    },
    /* Dove va la scritta e dove passa chi vola, in base allo spazio libero nel cielo: sul telefono una riga in alto, sul computer una o due righe accanto al campanile. */
    prepara(t, cam, pos, punta, pieno, aspetto) {
      const m = cam.m, w = m[3] * punta[0] + m[7] * punta[1] + m[11] * punta[2] + m[15], s = [(m[0] * punta[0] + m[4] * punta[1] + m[8] * punta[2] + m[12]) / w, (m[1] * punta[0] + m[5] * punta[1] + m[9] * punta[2] + m[13]) / w], [a, b] = S.larghe, sp = .30, tot = a + sp + b; let ex, o0, o1, quota;
      if (pieno) { ex = Math.min(1.84 / tot, .27 / aspetto); const y = .91 - ex * aspetto * .74; o0 = [-tot * ex / 2, y]; o1 = [o0[0] + (a + sp) * ex, y]; quota = y + ex * aspetto * .2; }
      else {
        const x0 = s[0] + .075, W = .95 - x0, e1 = Math.min(W / tot, .26 / aspetto), e2 = Math.min(W / Math.max(a, b), .205 / aspetto);
        if (e2 > e1 * 1.15) { ex = e2; const y = .93 - ex * aspetto * .74, largo = Math.max(a, b) * ex, x = x0 + (W - largo) / 2; o0 = [x + (largo - a * ex) / 2, y]; o1 = [x + (largo - b * ex) / 2, y - ex * aspetto * .98]; quota = o1[1] - ex * aspetto * .10; }
        else { ex = e1; const y = .92 - ex * aspetto * .74, x = .95 - tot * ex; o0 = [x, y]; o1 = [x + (a + sp) * ex, y]; quota = y + ex * aspetto * .2; }
      }
      const capi = [Math.min(o0[0], o1[0]), Math.max(o0[0] + a * ex, o1[0] + b * ex)], rotta = (o0[1] + o1[1]) / 2 + ex * aspetto * .30, D = 46, largo = (pieno ? .50 : .34) * (F.largo || 1), ampia = cam.tan * cam.aspetto, sc = largo * D * ampia / lunga, z = [-cam.z[0], -cam.z[1], -cam.z[2]];
      const nelCielo = (nx, ny, d) => { const i = (nx - cam.sx) * ampia * d, j = (ny - cam.sy) * cam.tan * d; return [0, 1, 2].map(k => pos[k] + cam.x[k] * i + cam.y[k] * j + z[k] * d); };
      const rotto = q => {
        const p = (q - ARRIVA) / DURA;
        if (q < GIRO) { const lontana = Math.max(0, -p), d = D * (1 + 5 * lontana * lontana * 1.6); return nelCielo(capi[0] + (capi[1] - capi[0]) * p, quota - .30 * Math.pow(lontana, 1.6) + .16 * Math.pow(Math.max(0, p - 1), 1.4) + .012 * Math.sin(q * 3), d); }
        const g = (GIRO - q) * .58 * (F.lento || 1), r = 1 + 1.3 * (1 - morbido(q, GIRO, GIRO + 2.6)), l = pieno ? 1.12 : 1; return [3 + 17 * l * r * Math.cos(g), 19.5 + (F.quota || 0) + 6.5 * Math.sin(g) + .4 * Math.sin(q * 2), -2 - 19 * Math.sin(g)];
      };
      return { o0, o1, ex, capi, rotta, rotto, pieno, sc: (t < GIRO ? sc : (pieno ? 1.25 : .92) * 7.4 / lunga * (F.largo || 1)), vola: volo && t > ARRIVA - DURA * .72 };
    },
    /* Chi vola e quello che sta davanti alla porta sono solidi: si disegnano insieme alla città. */
    solidi(t, cam, pos, onda, Q, u) {
      const v = { vp: cam.m, M: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], occhio: pos, ora: t, passo: 0, luce: lim((onda + 1) * .1) };
      pPezzi.usa(v); if (mC) mC.disegna(gl.TRIANGLES); if (F.solidi) F.solidi({ ...u, ...v, Q, cam });
      if (!Q.vola) return; pPezzi.usa({ ...v, luce: 1 }); const p = Q.rotto(t), A = V.norm(V.sub(Q.rotto(t + .06), Q.rotto(t - .06))), piatto = F.dritto ? V.norm([A[0], A[1] * (1 - F.dritto), A[2]]) : A, x = piatto, zz = V.norm(V.cross(x, [0, 1, 0])), y = V.cross(zz, x), k = Q.sc;
      for (const [a, b, c, s, f] of copie) { const o = [a * k, (b - aggancio) * k, c * k], q = k * s, z = [0, 1, 2].map(i => p[i] + x[i] * o[0] + y[i] * o[1] + zz[i] * o[2]); pPezzi.usa({ M: [x[0] * q, x[1] * q, x[2] * q, 0, y[0] * q, y[1] * q, y[2] * q, 0, zz[0] * q, zz[1] * q, zz[2] * q, 0, ...z, 1], passo: f }); mV.disegna(gl.TRIANGLES); }
    },
    /* Luci sommate, sopra alla città. */
    luci(t, cam, pos, h, punta, onda, pieno, aspetto, Q, u) {
      const px = h * cam.f, salto = 1 + .9 * Math.exp(-Math.pow((t - 6.4) * 1.8, 2));
      if (mB) { pBulbi.usa({ vp: cam.m, ora: t, onda, px }); mB.disegna(gl.POINTS); }
      if (F.punta) { gl.bindVertexArray(vuoto); pStella.usa({ vp: cam.m, p: punta, px: px * (pieno ? 6.5 : 7.5) * salto * (F.punta[3] || 1), f: morbido(t, 5.7, 6.9), ora: t, tinta: F.punta.slice(0, 3) }); gl.drawArrays(gl.POINTS, 0, 1); }
      if (F.luciVive) F.luciVive({ ...u, t, cam, pos, px, h, punta, onda, Q, vuoto, punti: (d, tipo = 0) => d.length && punti(d, tipo, cam.m, px) });
      if (mF) { pFuochi.usa({ vp: cam.m, ora: t, px, da: F.fuochiDa ?? 6.2 }); mF.disegna(gl.POINTS); }
      const pt = Math.max(1.6, h / 460); if (t > ARRIVA - (F.sorge ? 1.6 : 0)) { gl.disable(gl.DEPTH_TEST); pAuguri.usa({ o0: Q.o0, o1: Q.o1, em: [Q.ex, Q.ex * aspetto], capi: Q.capi, t: t - ARRIVA + (F.sorge ? 1.6 : 0), ora: t, px: pt, peso: Math.min(.5, .00029 * Math.pow(Q.ex * aspetto * h / 2 / pt, 2)), asp: aspetto, dura: DURA, rotta: Q.rotta, sorge: F.sorge ? 1 : 0, c1: lettere[0], c2: lettere[1] }); S.maglia.disegna(gl.POINTS); gl.enable(gl.DEPTH_TEST); }
      if (Q.vola && scia.tipo >= 0) {
        const passo = 1 / (scia.fitta || 170), n0 = Math.floor(t / passo), vive = scia.vive || 2.4, gr = scia.grana || 1; let n = 0;
        for (let j = 0; j < QUANTE; j++) { const i = n0 - j, q = i * passo, eta = t - q; if (q < ARRIVA - DURA * .72 || eta > vive || (t >= GIRO) !== (q >= GIRO)) continue; const da = copie[i % copie.length], p = Q.rotto(q), dir = V.norm(V.sub(Q.rotto(q + .05), Q.rotto(q - .05))), k = Q.sc, r = f => (caso[(i * f) % 97] - .5) * (scia.larga ?? 1), v = 1 - eta / vive, br = scia.tipo ? 1 : .5 + .5 * Math.sin(t * 9 + i), c = (scia.fila ? scia.colori[i % copie.length % scia.colori.length] : scia.colori[i % scia.colori.length]), l = v * v * (.35 + .75 * br), x = coda - da[0];
          sDati.set([p[0] - dir[0] * x * k + r(7) * k * (.7 + eta * 1.3), p[1] - dir[1] * x * k + (da[1] + (scia.y || 0)) * k + r(13) * k * (.6 + eta * 1.1) - eta * eta * (scia.cade ?? .35) * k, p[2] - dir[2] * x * k + da[2] * k + r(29) * k * (.7 + eta), (.16 + .3 * caso[(i * 41) % 97]) * k * (.5 + v) * gr, l * c[0], l * c[1], l * c[2], caso[(i * 17) % 97] * (scia.tipo === 1 ? .8 : 6) + eta], n * 8); n++; }
        if (n) { gl.bindVertexArray(sVao); gl.bindBuffer(gl.ARRAY_BUFFER, sBuf); gl.bufferData(gl.ARRAY_BUFFER, sDati, gl.DYNAMIC_DRAW); pScia.usa({ vp: cam.m, px, tipo: scia.tipo }); gl.drawArrays(gl.POINTS, 0, n); }
      }
      if (mA) { const a = F.aria, k = a.colori; if (a.tipo) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); pAria.usa({ vp: cam.m, centro: [pos[0] - cam.z[0] * 46, pos[1] - cam.z[1] * 46, pos[2] - cam.z[2] * 46], occhio: pos, vento: a.vento || [1.4, 1.6, .4], grana: a.grana || [.22, .2], lati: (a.lati || 26) * h / 800, quasi: a.quasi ?? .8, ora: t + 40, da: 40 + (a.da || 0), px, tipo: a.tipo, luce: a.luce || 1, k0: k[0], k1: k[1 % k.length], k2: k[2 % k.length], k3: k[3 % k.length] }); mA.disegna(gl.POINTS); gl.blendFunc(gl.ONE, gl.ONE); }
    }
  };
};
/* La scritta usa il carattere del sito: si aspetta che sia pronto, ma non più di un secondo e mezzo. */
HERO.festa.attesa = () => Promise.race([document.fonts.load('600 100px Poppins', 'Auguri papà 8 marzo'), new Promise(ok => setTimeout(ok, 1500))]).catch(() => {});
/* Che cosa può dire una festa (feste/nome.js → HERO.feste.nome = attrezzi => ({ … })); tutto è facoltativo:
   stagione      (scritta sul nome, HERO.feste.nome.stagione) la stagione di sfondo da caricare: alberi, fiori, uccelli
   tinte, neve   i colori di cielo, campi e tetti (come in stagioni.js), neve sì o no
   luci, lanterne  colori delle lucine alle gronde e delle lanterne lungo la strada · punta: colore della stella sul campanile
   cortile       un'officina: quello che sta fermo davanti alla porta (AX, AZ, ay) e in città
   volo          un'officina: chi scrive gli auguri, rivolto verso destra (x), con lunga (quanto è lungo), aggancio (l'altezza del punto che scrive), copie (uno stormo) e scia
   sorge         senza volo: le luci salgono dalla città e compongono la scritta · lettere: i due colori della scritta
   aria          quello che cade o sale: tipo di sagoma, quanti, colori, vento, grana */
