/* Punti di luce. I dodici punti del logo si aprono in 42.000 punti e diventano, uno dopo l'altro, i cinque servizi:
   1 fibra (l'Italia), 2 telefonia (la cornetta), 3 centralino (la nuvola), 4 intelligenza artificiale (la sfera), 5 datacenter (il server con lucchetto). */
'use strict';
HERO.scene.punti = gl => {
  const { V, rnd, lim, morbido, tra } = HERO, R = rnd(12), N = 42000, TAU = Math.PI * 2;
  const ruota = ([x, y, z], ax, ay, az) => { let c = Math.cos(az), s = Math.sin(az);[x, y] = [x * c - y * s, x * s + y * c]; c = Math.cos(ax); s = Math.sin(ax);[y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(ay); s = Math.sin(ay); return [x * c + z * s, y, z * c - x * s]; };
  const sfera = () => { const u = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - u * u); return [Math.cos(a) * q, u, Math.sin(a) * q]; };
  /* Colore: 0 blu, .5 chiaro, .99 giallo. Comportamento: +0 fermo, +1 onda, +2 lampeggia. */
  const forme = [];

  /* 0 · il simbolo del logo */
  const L = [[0, -32.1], [0, -16], [0, 16], [0, 32.1], [-30, 0], [-15, 0], [15, 0], [30, 0], [-20.9, -16], [20.9, -16], [-20.9, 16], [20.9, 16]];
  forme.push(i => { const c = L[i % 12], p = sfera(), r = .165; return [c[0] / 34 + p[0] * r, c[1] / 34 + p[1] * r, p[2] * r, .99]; });

  /* 1 · l'Italia, con le linee di luce che partono da Arezzo */
  const penisola = [7.5, 43.8, 8.2, 44.1, 8.9, 44.4, 9.8, 44.05, 10.25, 43.75, 10.4, 43.3, 10.5, 42.95, 11.1, 42.4, 11.8, 42.1, 12.3, 41.7, 13.05, 41.25, 13.6, 41.22, 14.1, 40.82, 14.4, 40.6, 14.8, 40.65, 15.0, 40.2, 15.3, 40.0, 15.7, 39.95, 16.02, 39.35, 16.2, 38.85, 15.85, 38.65, 15.7, 38.25, 15.65, 38.0, 15.85, 37.93, 16.3, 38.25, 16.57, 38.72, 17.15, 39.02, 17.1, 39.42, 16.55, 39.7, 16.75, 40.2, 17.15, 40.47, 17.9, 40.22, 18.35, 39.8, 18.5, 40.15, 18.0, 40.65, 16.9, 41.13, 16.1, 41.4, 15.9, 41.62, 16.18, 41.88, 15.6, 41.92, 15.0, 42.0, 14.25, 42.5, 13.85, 43.1, 13.55, 43.6, 12.6, 44.05, 12.3, 44.45, 12.5, 44.95, 12.25, 45.25, 12.55, 45.48, 13.1, 45.65, 13.75, 45.65, 13.6, 46.0, 13.7, 46.5, 12.4, 46.7, 11.9, 47.0, 11.1, 46.95, 10.5, 46.85, 10.4, 46.55, 10.1, 46.25, 9.4, 46.45, 9.0, 45.85, 8.4, 46.4, 7.9, 45.95, 6.85, 45.85, 6.65, 45.1, 7.0, 44.7, 6.9, 44.35, 7.4, 44.1];
  const sicilia = [15.6, 38.25, 15.3, 37.85, 15.1, 37.5, 15.3, 37.05, 15.1, 36.67, 14.25, 37.05, 13.5, 37.27, 12.55, 37.6, 12.45, 38.0, 12.75, 38.16, 13.35, 38.15, 14.0, 38.03, 15.2, 38.2], sardegna = [9.2, 41.25, 9.6, 40.95, 9.78, 40.4, 9.7, 39.9, 9.55, 39.12, 9.1, 39.2, 8.65, 38.9, 8.38, 39.05, 8.5, 39.9, 8.45, 40.3, 8.2, 40.6, 8.2, 40.95, 8.7, 40.92];
  const dentro = (P, x, y) => { let d = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if ((P[i + 1] > y) !== (P[j + 1] > y) && x < (P[j] - P[i]) * (y - P[i + 1]) / (P[j + 1] - P[i + 1]) + P[i]) d = !d; return d; };
  const geo = (lo, la, q = 0) => { const p = ruota([(lo - 12.5) * .74 / 4.75, (la - 41.9) / 4.75, q], -.62, 0, 0); return [p[0] * 1.08, p[1] * 1.08 - .04, p[2] * 1.08]; };
  const citta = [[9.19, 45.46], [7.68, 45.07], [12.5, 41.9], [14.27, 40.85], [13.36, 38.1], [9.12, 39.25], [16.87, 41.12], [12.33, 45.44], [8.93, 44.41], [14.2, 42.46], [13.77, 45.65], [15.65, 38.1], [18.17, 40.35], [11.35, 46.5]], AR = [11.88, 43.46];
  const terre = []; { const passo = .098; for (let la = 36.6; la < 47.1; la += passo) for (let lo = 6.5; lo < 18.7; lo += passo / .74) { const x = lo + (Math.round(la / passo) % 2) * passo * .67; if (dentro(penisola, x, la) || dentro(sicilia, x, la) || dentro(sardegna, x, la)) terre.push([x, la]); } }
  const bordi = [penisola, sicilia, sardegna].flatMap(P => { const o = []; for (let i = 0; i < P.length; i += 2) { const j = (i + 2) % P.length; o.push([P[i], P[i + 1], P[j], P[j + 1], Math.hypot(P[j] - P[i], P[j + 1] - P[i + 1])]); } return o; }), totB = bordi.reduce((a, b) => a + b[4], 0);
  forme.push((i, k) => {
    if (k < .46) { const t = terre[i % terre.length], p = geo(t[0] + (R() - .5) * .012, t[1] + (R() - .5) * .012, (R() - .5) * .006); return [...p, 1 + .12 + R() * .16]; }
    if (k < .66) { let q = R() * totB, b = 0; while (q > bordi[b][4]) q -= bordi[b++][4]; const B = bordi[b], f = q / B[4]; return [...geo(tra(B[0], B[2], f), tra(B[1], B[3], f), -R() * .05), 1 + .42]; }
    if (k < .94) { const c = citta[i % citta.length], t = R(), d = Math.hypot((c[0] - AR[0]) * .74, c[1] - AR[1]) / 4.75; return [...geo(tra(AR[0], c[0], t), tra(AR[1], c[1], t), Math.sin(Math.PI * t) * (.08 + d * .42) + (R() - .5) * .007), 1 + .985]; }
    const c = R() < .4 ? AR : citta[i % citta.length], p = sfera(), r = c === AR ? .035 : .017; return [...geo(c[0] + p[0] * r * 6, c[1] + p[1] * r * 5, p[2] * r), .99];
  });

  /* 2 · la cornetta, con la voce che esce */
  const gira = p => { const q = ruota(p, .12, -.38, .62); return [q[0] * 1.05, q[1] * 1.05 + .1, q[2] * 1.05]; };
  forme.push((i, k) => {
    if (k < .42) { const u = R() * 2 - 1, a = R() * TAU, r = .135 + .05 * u * u, y = .34 - .30 * u * u, ang = -.6 * u; return [...gira([u * .8 + Math.cos(a) * r * -Math.sin(ang) * .4, y + Math.cos(a) * r, Math.sin(a) * r * 1.25]), .16 + R() * .3]; }
    if (k < .84) { const l = i % 2 ? 1 : -1, a = R() * TAU, m = R(); let r = .315, h; if (m < .5) h = -R() * .3; else if (m < .8) { r *= Math.sqrt(R()); h = -.3; } else { r *= Math.sqrt(R()); h = .02 + .05 * (1 - (r / .315) ** 2); } const griglia = m >= .5 && m < .8, q = ruota([Math.cos(a) * r, h, Math.sin(a) * r], 0, 0, l * .16); return [...gira([l * .8 + q[0], .03 + q[1], q[2]]), griglia ? .99 : .3 + R() * .25]; }
    const g = Math.floor(R() * 5), r = .36 + g * .1, a = (R() - .5) * 1.35, b = (R() - .5) * .5; return [...gira([-.8 + Math.sin(a) * r, -.26 - Math.cos(a) * r * Math.cos(b), Math.sin(b) * r]), 1 + .985];
  });

  /* 3 · la nuvola con la tastiera del centralino e i telefoni collegati */
  const bolle = [[-.66, -.1, 0, .4], [-.24, .24, .02, .52], [.32, .14, -.02, .47], [.74, -.12, 0, .36], [.02, -.1, .24, .44], [.05, -.1, -.24, .44]];
  forme.push((i, k) => {
    if (k < .66) { for (let g = 0; g < 60; g++) { const b = bolle[Math.floor(R() * 6)], p = sfera(), q = [b[0] + p[0] * b[3], b[1] + p[1] * b[3], b[2] + p[2] * b[3]]; if (q[1] < -.38) { q[1] = -.38; } if (bolle.every(c => c === b || Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) > c[3] - .004)) return [q[0], q[1] + .28, q[2], .2 + .42 * lim(q[1] + .5)]; } return [0, .28, 0, .3]; }
    if (k < .80) { const c = i % 3 - 1, r = Math.floor(i / 3) % 4, p = sfera(); return [.04 + c * .19 + p[0] * .056, .55 - r * .152 + p[1] * .05, .74 + p[2] * .03, .985]; }
    const c = (i % 5) - 2; if (k < .88) return [c * .42 + (R() - .5) * .008, tra(-.1, -.66, R()), .06 * Math.abs(c) + (R() - .5) * .008, 1 + .985];
    const w = .095, h = .16, m = R() * (w + h) * 4; let x, y; if (m < 2 * w) { x = -w + m; y = -h; } else if (m < 4 * w) { x = -w + m - 2 * w; y = h; } else if (m < 4 * w + 2 * h) { x = -w; y = -h + m - 4 * w; } else { x = w; y = -h + m - 4 * w - 2 * h; } if (R() < .22) { x = (R() - .5) * .1; y = -h * .72; } return [c * .42 + x, -.86 + y, .06 * Math.abs(c) + (R() - .5) * .03, .62];
  });

  /* 4 · la voce che diventa significato: una sfera che ascolta */
  forme.push((i, k) => {
    if (k < .64) { const n = Math.floor(N * .64), a = i * 2.399963, u = 1 - 2 * ((i % n) + .5) / n, q = Math.sqrt(1 - u * u); return [Math.cos(a) * q * .7, u * .7, Math.sin(a) * q * .7, 3 + .1 + .45 * (.5 + .5 * u)]; }
    if (k < .92) { const b = i % 72, a = b / 72 * TAU, r = .92 + R() * (.05 + .13 * Math.abs(Math.sin(b * 1.7) * Math.cos(b * .37))); return [Math.cos(a) * r, Math.sin(a) * r, (R() - .5) * .02, 3 + (b % 3 ? .3 : .985)]; }
    const p = sfera(), r = .22 * Math.cbrt(R()); return [p[0] * r, p[1] * r, p[2] * r, .985];
  });

  /* 5 · un server chiuso con il lucchetto */
  forme.push((i, k) => {
    const W = .62, H = .52, D = .32, G = p => { const q = ruota(p, .16, -.42, 0); return [q[0], q[1] - .06, q[2]]; };
    if (k < .30) { const a = R() * (Math.PI + .56) - .28, b = R() * TAU, r = .085; let x, y; if (a < 0) { x = .4; y = a * .9; } else if (a > Math.PI) { x = -.4; y = (Math.PI - a) * .9; } else { x = Math.cos(a) * .4; y = Math.sin(a) * .44; } const f = a < 0 || a > Math.PI ? 1 : 0, nx = f ? Math.cos(b) : Math.cos(b) * Math.cos(a), ny = f ? 0 : Math.cos(b) * Math.sin(a); return [...G([x + nx * r, .72 - .2 + .25 + y + ny * r, Math.sin(b) * r]), .985]; }
    if (k < .74) { const r = Math.floor(R() * 7) / 6, m = R(); const y = tra(-H, H, r); if (m < .62) return [...G([(R() * 2 - 1) * W, y, D]), .3]; if (m < .82) return [...G([W, y, (R() * 2 - 1) * D]), .1]; if (m < .92) return [...G([-W, y, (R() * 2 - 1) * D]), .1]; const l = i % 4; return [...G([l < 2 ? W : -W, (R() * 2 - 1) * H, l % 2 ? D : -D]), .4]; }
    if (k < .90) { const r = i % 6, y = tra(-H, H, (r + .5) / 6), c = Math.floor(i / 6) % 13, p = sfera(); return [...G([-.5 + c * .062 + p[0] * .015, y + p[1] * .024, D + .01]), 2 + (c < 2 ? .985 : .35)]; }
    const p = sfera(); return R() < .62 ? [...G([.42 + p[0] * .075, .07 + p[1] * .075, D + .02]), .985] : [...G([.42 + (R() - .5) * .05, -.02 - R() * .16, D + .02]), .985];
  });

  const dati = new Float32Array(N * 28);
  { const ordine = Array.from({ length: N }, (_, i) => i); const mescola = r => { const a = ordine.slice(); for (let i = N - 1; i; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
    forme.forEach((f, j) => { const a = mescola(rnd(j + 3)); for (let i = 0; i < N; i++) dati.set(f(i, (i + .5) / N), a[i] * 28 + j * 4); }); for (let i = 0; i < N; i++) dati.set([R(), R(), R(), R()], i * 28 + 24); }
  const nube = HERO.maglia(gl, dati, [4, 4, 4, 4, 4, 4, 4]);
  const pd = []; for (let i = 0; i < 420; i++) pd.push((R() - .5) * 9, (R() - .5) * 5, -3.4 + R() * 5.6, R(), R(), R()); const polvere = HERO.maglia(gl, new Float32Array(pd), [3, 3]);

  const tinte = `vec3 tinta(float c){return c<.5?mix(vec3(.20,.36,1.),vec3(.80,.87,1.),c*2.):mix(vec3(.80,.87,1.),vec3(1.,.80,.20),(c-.5)*2.);}`;
  const ARZ = `vec3(${geo(AR[0], AR[1]).map(n => n.toFixed(4)).join(',')})`;
  const punti = HERO.programma(gl, `
    layout(location=0) in vec4 a0;layout(location=1) in vec4 a1;layout(location=2) in vec4 a2;layout(location=3) in vec4 a3;layout(location=4) in vec4 a4;layout(location=5) in vec4 a5;layout(location=6) in vec4 s;
    uniform mat4 vp;uniform int da,a;uniform float ora,passo,tForma,px,asp,fuoco,voce;uniform vec2 giro;uniform vec3 dito;out vec3 C;out float A;` + tinte + `
    vec4 leggi(int i){return i==0?a0:i==1?a1:i==2?a2:i==3?a3:i==4?a4:a5;}
    vec3 vivo(int i,vec4 f,out float luce,out float col){
      float m=floor(f.w);col=f.w-m;luce=1.;vec3 p=f.xyz;
      if(i==0){p*=1.+.03*sin(ora*2.+length(p)*5.);luce=1.15;}
      if(m==1.){float d=i==1?distance(p,${ARZ}):i==2?distance(p.xy,vec2(-.62,-.42)):abs(p.y+.1)*1.6;float o=exp(-pow((fract(ora*(i==3?.7:.34))*(i==1?2.1:1.5)-d)*(i==1?6.5:5.),2.));bool arco=col>.9;luce=arco?.34+o*2.6:.62+o*1.5;if(!arco)col=mix(col,.93,o*.75);}
      if(m==2.){luce=.25+1.9*step(.42,fract(sin(dot(floor(f.xy*21.),vec2(12.98,78.2)))*437.+ora*(.35+.4*fract(f.x*9.))));}
      if(m==3.){vec3 n=normalize(p+1e-4);float o=sin(n.y*7.+ora*2.6)*sin(n.x*6.-ora*2.1)+.6*sin(n.z*11.+n.y*5.+ora*3.7);float r=length(p);if(r<.8){p+=n*o*.085*voce;luce=.7+.9*max(o,0.)*voce;col=mix(col,.97,smoothstep(.55,1.4,o)*voce);}else{float an=atan(p.y,p.x),v=.5+.5*sin(an*9.+ora*5.)*sin(an*4.-ora*3.3);p*=1.+(r-.92)*v*1.9*voce;luce=.7+v*.9;}}
      if(i==2){float sq=exp(-max(tForma-.9,0.)*2.2)*step(.9,tForma),g=sin(ora*52.)*.055*sq;p.xy=mat2(cos(g),sin(g),-sin(g),cos(g))*p.xy;}
      return p;}
    void main(){
      float l0,l1,c0,c1;vec3 p0=vivo(da,leggi(da),l0,c0),p1=vivo(a,leggi(a),l1,c1);
      float r=.30*s.x+.30*(.5+.5*p0.x/1.2);float e=clamp((passo-r)/(1.-.6),0.,1.);float q=e*e*(3.-2.*e);
      vec3 p=mix(p0,p1,q);float via=sin(3.14159*q);float g=via*(s.z-.5)*2.4;p.xz=mat2(cos(g),sin(g),-sin(g),cos(g))*p.xz;
      vec3 w=p*2.1+s.xyz*1.3+ora*.22;p+=vec3(sin(w.y*1.7)+cos(w.z*1.3),sin(w.z*1.9)+cos(w.x*1.1),sin(w.x*1.5)+cos(w.y*1.2))*via*(.10+.30*s.y*s.y);p*=1.+via*.22*s.w;
      p+=vec3(sin(ora*.9+s.x*40.),cos(ora*.8+s.y*40.),sin(ora+s.z*40.))*.0035;
      p.yz=mat2(cos(giro.y),sin(giro.y),-sin(giro.y),cos(giro.y))*p.yz;p.xz=mat2(cos(giro.x),-sin(giro.x),sin(giro.x),cos(giro.x))*p.xz;
      vec4 c=vp*vec4(p,1.);vec2 d=(c.xy/c.w-dito.xy)*vec2(asp,1.);float f=dito.z*exp(-dot(d,d)*17.);c.xy+=normalize(d+1e-4)/vec2(asp,1.)*f*.17*(.4+s.y)*c.w;
      gl_Position=c;float coc=abs(c.w-fuoco)*1.15,base=(1.25+2.2*pow(s.w,9.));float z=base+coc+via*.7;gl_PointSize=max(z*px/c.w,1.);
      A=min(1.,(base*base)/(z*z)*1.9)*mix(l0,l1,q)*(.36+via*.02)*smoothstep(.4,1.6,c.w);C=tinta(mix(mix(c0,c1,q),.93,f*.8));A*=1.+f*1.6;}`,
    'in vec3 C;in float A;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;o=vec4(C*A*exp(-d*2.4),1.);}');
  const aria = HERO.programma(gl, 'layout(location=0) in vec3 aP;layout(location=1) in vec3 s;uniform mat4 vp;uniform float ora,px;out vec3 C;out float A;' + tinte + `void main(){vec3 p=aP+vec3(sin(ora*.11+s.x*30.),cos(ora*.13+s.y*30.),sin(ora*.09+s.z*30.))*.35;vec4 c=vp*vec4(p,1.);gl_Position=c;float k=abs(c.w-4.3);float z=2.+k*4.5;gl_PointSize=z*px/c.w;A=.42/(1.+k*k*2.2)*(.6+.4*sin(ora*.7+s.x*40.));C=tinta(s.y<.24?.98:s.y*.4);}`,
    'in vec3 C;in float A;out vec4 o;void main(){float d=length(gl_PointCoord*2.-1.);o=vec4(C*A*smoothstep(1.,.72,d)*(.7+.3*smoothstep(.4,.95,d)),1.);}');
  const sfondo = HERO.programma(gl, 'out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p*2.-1.;gl_Position=vec4(u,.9999,1.);}', 'in vec2 u;out vec4 o;uniform vec3 c;uniform float asp;void main(){vec2 d=(u-c.xy)*vec2(asp,1.);o=vec4(vec3(.043,.067,.188)+vec3(.10,.17,.52)*exp(-dot(d,d)*.85)*.5*c.z,1.);}'), vuoto = gl.createVertexArray();

  const INTRO = 2.1, DUR = 8, MUTA = 1.9;
  return {
    fine: 6, DUR, INTRO,
    /* st = {i: servizio attuale, da: precedente, t: secondi da quando è iniziato} */
    disegna(t, vista, post) {
      let da, a, tf; if (vista.st) ({ da, a, tf } = vista.st); else if (t < INTRO) { da = 0; a = 0; tf = t; } else { const n = Math.floor((t - INTRO) / DUR); a = n % 5 + 1; da = n ? (n - 1) % 5 + 1 : 0; tf = (t - INTRO) % DUR; }
      const Q = vista.quadro, passo = da === a ? 1 : lim(tf / MUTA) * 1.0, via = Math.sin(Math.PI * lim(tf / MUTA)) * (da === a ? 0 : 1);
      const entra = 1, z = Math.max(3.9 / Math.min(1, Q.h * 1.12), 3.7 / vista.aspetto / Math.min(1, Q.w * 1.1)) + via * .35; if (vista.st) t = vista.orologio;
      /* Sul telefono la scena è bassa: cornetta, nuvola e lucchetto si allontanano un po' per starci interi. */
      const e = passo * passo * (3 - 2 * passo), q = Q.pieno ? 1 : 0, lon = 1 + q * tra([0, 0, .14, .10, .04, .24][da], [0, 0, .14, .10, .04, .24][a], e), su = q * tra([0, 0, .06, .04, 0, -.06][da], [0, 0, .06, .04, 0, -.06][a], e);
      const cam = HERO.camera([0, 0, z * lon], [0, 0, 0], 34, vista.aspetto, Q.x, Q.y + su, .05, 60);
      const giro = [Math.sin(t * .32) * .30 + vista.px * .45 + (1 - entra) * -2.2, Math.sin(t * .23) * .06 - vista.py * .25], h = post.h;
      const voce = .35 + .65 * Math.abs(Math.sin(t * 2.1) * Math.sin(t * .83 + 1));
      post.inizia(); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(vuoto); sfondo.usa({ c: [cam.sx, cam.sy, .55 + .45 * entra], asp: vista.aspetto }); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      aria.usa({ vp: cam.m, ora: t, px: h / 300 }); polvere.disegna(gl.POINTS);
      punti.usa({ vp: cam.m, da, a, ora: t, passo, tForma: tf, px: h / 105, asp: vista.aspetto, fuoco: z * lon - .1, voce, giro, dito: [vista.mx, vista.my, vista.dentro] }); nube.disegna(gl.POINTS);
      post.finisci({ forza: .55, soglia: .55, ora: t });
    }
  };
};
