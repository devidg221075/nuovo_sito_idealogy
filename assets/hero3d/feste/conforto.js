/* Madonna del Conforto, patrona degli aretini (15 febbraio): una sera raccolta. Le candele salgono in fila lungo la strada fino al Duomo, il campanile diventa luce, le luci salgono e compongono il nome nel cielo.
   Davanti alla porta un'edicola con le candele e i fiori bianchi. Niente personaggi che volano, niente colori accesi. */
'use strict';
HERO.feste.conforto = ({ V, R, TAU, fra, lim, morbido, officina, C, lucido, bulbo, AX, AZ, ay, alt, punto, lung, gl }) => {
  const { ORO, BIANCO, PIETRA } = C, L = [1, -1], CHIARA = [.62, .62, .72, .06], cortile = officina();
  { const Q = cortile, y = ay, z = AZ, x = AX;
    for (const [w, h, d, y0] of [[2.7, .22, 1.9, .20], [2.2, .22, 1.55, .62], [1.75, .22, 1.25, 1.04]]) Q.scatola(x, y + y0, z, w, h, d, PIETRA);
    /* Il vano illuminato, i pilastri, l'arco e il tettuccio */
    Q.scatola(x, y + 3.2, z - .55, 1.30, 1.95, .16, [1, .72, .34, 1.15]); for (const l of L) { Q.scatola(x + l * 1.36, y + 3.0, z, .22, 1.75, .62, CHIARA); Q.scatola(x + l * 1.36, y + 4.82, z, .30, .12, .72, ORO); Q.scatola(x + l * 1.36, y + 1.34, z, .30, .12, .72, CHIARA); }
    { const n = 14; for (let i = 0; i < n; i++) { const a = i / n * Math.PI, b = (i + 1) / n * Math.PI, P = (f, r) => [x + Math.cos(f) * r, y + 4.85 + Math.sin(f) * r * .9]; Q.quad([[...P(a, 1.14), z + .58], [...P(a, 1.60), z + .58], [...P(b, 1.60), z + .58], [...P(b, 1.14), z + .58]], Array(4).fill([0, 0, 1]), CHIARA); Q.quad([[...P(a, 1.14), z + .58], [...P(b, 1.14), z + .58], [...P(b, 1.14), z - .55], [...P(a, 1.14), z - .55]], [a, b, b, a].map(f => [-Math.cos(f), -Math.sin(f), 0]), [1, .76, .42, .5]); Q.quad([[...P(a, 1.60), z + .58], [...P(a, 1.60), z - .55], [...P(b, 1.60), z - .55], [...P(b, 1.60), z + .58]], [a, a, b, b].map(f => [Math.cos(f), Math.sin(f), 0]), CHIARA); } Q.pelle((u, v) => [x + Math.cos(u * Math.PI) * 1.2 * v, y + 4.85 + Math.sin(u * Math.PI) * 1.05 * v, z - .40], 14, 3, [1, .72, .34, 1.15]); }
    Q.sagoma([[x - 2.1, y + 5.95], [x + 2.1, y + 5.95], [x + 2.1, y + 6.12], [x, y + 7.35], [x - 2.1, y + 6.12]], z, .85, [.44, .22, .20, .06], undefined, .06); Q.scatola(x, y + 7.85, z, .07, .52, .07, ORO); Q.scatola(x, y + 8.0, z, .30, .07, .07, ORO);
    /* La figura con il manto: solo una sagoma chiara, con l'aureola */
    const M = [.80, .86, 1, .42], P = (r, h) => (u, v) => { const k = r(v), a = u * TAU; return [x + Math.cos(a) * k * (1 + .06 * Math.sin(a * 7)), y + h(v), z + .02 + Math.sin(a) * k * .72]; };
    Q.pelle(P(v => .66 - .30 * Math.pow(v, .8), v => 1.30 + v * 2.05), 26, 10, M); Q.pelle(P(v => .36 + .10 * Math.sin(v * 3.1) - .30 * v * v, v => 3.30 + v * 1.12), 22, 10, [.36, .50, .96, .34]); Q.uovo(x, y + 3.92, z + .20, .205, .26, .20, [1, .84, .72, .30]); Q.uovo(x, y + 3.06, z + .40, .17, .22, .15, [1, .88, .78, .3]); Q.anello(x, y + 4.02, z - .16, .50, .038, [1, .80, .34, 1.5], [0, 0, 1]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; Q.uovo(x + Math.cos(a) * .66, y + 4.02 + Math.sin(a) * .66, z - .16, .045, .045, .03, [1, .90, .60, 2.2], undefined, 0, 7, 5); }
    bulbo([x, y + 3.4, z + .3], 5.5, 6, [.46, .30, .12]);
    /* Candele sui gradini e per terra */
    const cero = (a, b, c, h) => { Q.asta([a, b, c], [a, b + h, c], .075, .07, [1, .95, .84, .34], undefined, 9, true); Q.uovo(a, b + h + .13, c, .045, .10, .045, [1, .76, .32, 3], undefined, 0, 7, 6); bulbo([a, b + h + .14, c], .85, 5 + R() * 2.5, [.95, .56, .20]); };
    for (let i = 0; i < 9; i++) cero(x - 2.3 + i * .575, y + .42, z + 1.62, fra(.35, .75)); for (let i = 0; i < 7; i++) cero(x - 1.75 + i * .583, y + .84, z + 1.32, fra(.3, .6)); for (let i = 0; i < 26; i++) { const a = fra(-6.4, -3.0), b = fra(.4, 3.4), px = x + a, pz = z + b; cero(px, alt(px, pz) - .02, pz, fra(.25, .6)); }
    /* Vasi di fiori bianchi */
    for (const [a, b, s] of [[-2.5, 1.5, 1], [2.45, 1.5, 1], [-3.2, .3, .85]]) { const px = x + a, pz = z + b, py = alt(px, pz) + .02; Q.asta([px, py, pz], [px, py + .75 * s, pz], .26 * s, .38 * s, [.58, .30, .20, .08], undefined, 14); for (let i = 0; i < 22; i++) { const f = R() * TAU, k = Math.sqrt(R()) * .62 * s, h = py + (.95 + R() * .7) * s; Q.asta([px, py + .7 * s, pz], [px + Math.cos(f) * k, h, pz + Math.sin(f) * k], .018, .016, C.FOGLIA, undefined, 4); Q.uovo(px + Math.cos(f) * k, h, pz + Math.sin(f) * k, .13 * s, .11 * s, .13 * s, i % 5 ? BIANCO : [1, .86, .50, .3], undefined, 0, 9, 6); } }
  }

  /* I raggi di luce dal Duomo */
  const vuoto = gl.createVertexArray(), raggi = HERO.programma(gl, 'uniform mat4 vp;uniform vec3 p;uniform float px;void main(){gl_Position=vp*vec4(p,1.);gl_PointSize=min(px/gl_Position.w,1000.);}', `
    out vec4 o;uniform float f,ora;void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;float r=length(q),a=atan(q.x,q.y);float k=pow(.5+.5*sin(a*9.+ora*.16),2.)*.6+pow(.5+.5*sin(a*15.-ora*.11+1.),3.)*.5+.16;o=vec4(vec3(1.,.86,.58)*k*exp(-r*2.7)*smoothstep(1.,.35,r)*smoothstep(-.5,.35,q.y+.2)*f*.62,1.);}`);
  const fila = Array.from({ length: 150 }, (_, i) => ({ q: i / 150 * (lung - 2), l: i % 2 ? .62 : -.62, a: R(), b: R() }));
  return {
    cortile, sorge: true, dura: 2.6,
    tinte: { or1: [.115, .135, .345], or2: [.290, .230, .380], zenit: [.040, .055, .180], tram: [1, .74, .46, .42], largoT: 3, tetti: [.17, .12, .19, .3], nebbia: 1.15 },
    luci: [[.80, .56, .24]], lanterne: [[.9, .55, .22]], punta: [1, .88, .62, 1.7], lettere: [[1, .78, .40], [1, .94, .78]],
    aria: { tipo: 0, quanti: 520, colori: [[1, .72, .34], [1, .84, .52], [1, .66, .28], [1, .9, .7]], vento: [.25, -.9, .1], grana: [.16, .2], lati: 22, quasi: .6, da: 5.5, luce: .75 },
    luciVive({ t, cam, px, punta, vuoto: v0, punti }) {
      gl.bindVertexArray(vuoto); raggi.usa({ vp: cam.m, p: punta, px: px * 40, f: morbido(t, 5.6, 9), ora: t }); gl.drawArrays(gl.POINTS, 0, 1);
      const d = []; for (const c of fila) { const q = (c.q + t * .62) % (lung - 2), A = punto(q), B = punto(q + .4), dx = B[0] - A[0], dz = B[2] - A[2], n = Math.hypot(dx, dz) || 1, k = morbido(t, 1.2 + q * .045, 2.4 + q * .045) * lim(q / 3) * lim((lung - 2 - q) / 4) * (.78 + .22 * Math.sin(t * (7 + c.a * 5) + c.b * 40)); d.push(A[0] - dz / n * (c.l + (c.b - .5) * .3), A[1] + .92 + .05 * Math.sin(t * 3.2 + c.a * 9), A[2] + dx / n * (c.l + (c.b - .5) * .3), .52, k * 1.15, k * .72, k * .30, 0); } punti(d, 0);
    }
  };
};
