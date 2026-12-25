/* La città che si accende. La luce corre nella fibra, arriva in città e le finestre si accendono. */
'use strict';
HERO.scene.citta = gl => {
  const { V, rnd, lim, morbido, tra } = HERO, R = rnd(52100);

  /* Terreno: colline dolci, una più alta con la città sopra, i monti dietro. */
  const alt = (x, z) => {
    let y = 1.3 * Math.sin(x * .05 + 1.3) * Math.cos(z * .045) + .8 * Math.sin(x * .09 + z * .07) + .35 * Math.sin(x * .21 - z * .17);
    y *= .35 + .65 * lim(Math.hypot(x / 34, (z - 10) / 40));
    y += 10.5 * Math.exp(-Math.pow((x / 22) ** 2 + (z / 17) ** 2, 1.15));
    const d = lim((-z - 38) / 130);
    y += d * (13 + 9 * Math.sin(x * .031 + 2) + 6 * Math.sin(x * .067 - .6) + 2.5 * Math.sin(x * .15 + z * .05)) * 1.25;
    return y;
  };

  /* Strada della fibra: dalla campagna alla porta della città, poi su fino in cima. */
  const guida = [[-17, 74], [-13, 64], [-17, 54], [-7, 45], [3, 38], [-4, 30], [-1, 23], [3, 18], [9, 13.5], [13, 8], [8, 4.5], [1, 6], [-6, 4.5], [-8, 0], [-4, -3], [0, -1]];
  const via = []; let s = 0;
  for (let i = 0; i < guida.length - 1; i++) {
    const a = guida[Math.max(0, i - 1)], b = guida[i], c = guida[i + 1], d = guida[Math.min(guida.length - 1, i + 2)];
    for (let k = 0; k < 26; k++) {
      const t = k / 26, q = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      const x = q(0), z = q(1), y = alt(x, z) + .1; if (via.length) { const u = via[via.length - 1]; s += Math.hypot(x - u[0], y - u[1], z - u[2]); } via.push([x, y, z, s]);
    }
  }
  const lung = s, porta = via.find(p => p[2] < 19)[3], pPorta = via.find(p => p[2] < 19);
  const punto = q => { q = lim(q, 0, lung - .01); let a = 0, b = via.length - 1; while (b - a > 1) { const m = a + b >> 1; via[m][3] > q ? b = m : a = m; } const t = (q - via[a][3]) / (via[b][3] - via[a][3]); return V.tra(via[a], via[b], t); };
  const daStrada = (x, z) => { let m = 1e9, k = 0; for (let i = 0; i < via.length; i += 2) { const d = (via[i][0] - x) ** 2 + (via[i][2] - z) ** 2; if (d < m) { m = d; k = i; } } return [Math.sqrt(m), via[k][3]]; };
  const arrivo = (x, z) => Math.hypot(x - pPorta[0], z - pPorta[2]);

  /* Terreno come maglia, più fitta dove serve. */
  const NX = 230, NZ = 250, td = new Float32Array((NX + 1) * (NZ + 1) * 12), ti = new Uint32Array(NX * NZ * 6); let o = 0;
  const gx = i => { const u = i / NX * 2 - 1; return 190 * (.22 * u + .78 * u ** 3); }, gz = j => { const v = j / NZ; return 86 - 260 * (.52 * v + .48 * v ** 3); };
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const x = gx(i), z = gz(j), y = alt(x, z), n = V.norm([alt(x - .3, z) - alt(x + .3, z), .6, alt(x, z - .3) - alt(x, z + .3)]), d = Math.abs(x) < 45 && z > -20 ? daStrada(x, z) : [99, 0];
    td.set([x, y, z, ...n, d[0], d[1], 0, 0, arrivo(x, z), Math.exp(-(((x / 19) ** 2 + (z / 15) ** 2) ** 2))], o); o += 12;
  }
  o = 0; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ti.set([a, b, a + 1, a + 1, b, b + 1], o); o += 6; }

  /* Case, torri, chiese. Tipi: 1 finestre, 2 tetto, 3 albero, 4 trifore della Pieve, 5 finestre gotiche, 6 muro pieno. */
  const m = [], camini = [];
  const faccia = (p, n, u, tipo, seme, arr, h) => { for (const k of p.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) m.push(...p[k], ...(n[0].length ? n[k] : n), u[k][0], u[k][1], tipo, seme, arr, h[k]); };
  const casa = (x, z, w, d, h, ang, { tipo = 1, tetto = .8, y0 = null, passoU = .7, passoV = .98, seme = R(), punta = false, arr = arrivo(x, z), camino = 0, fondo = 2.2 } = {}) => {
    const c = Math.cos(ang), q = Math.sin(ang), P = (a, y, b) => [x + a * c - b * q, y, z + a * q + b * c], N = (a, y, b) => V.norm([a * c - b * q, y, a * q + b * c]);
    const base = y0 ?? Math.min(alt(...P(-w / 2, 0, d / 2).filter((_, i) => i !== 1)), alt(...P(w / 2, 0, d / 2).filter((_, i) => i !== 1)), alt(x, z)), top = base + h, sotto = base - fondo;
    const nv = Math.max(1, Math.round(h / passoV));
    const lato = (a0, b0, a1, b1, nx, nz, l) => { const nu = Math.max(1, Math.round(l / passoU)); faccia([P(a0, sotto, b0), P(a1, sotto, b1), P(a1, top, b1), P(a0, top, b0)], N(nx, 0, nz), [[0, -fondo / h * nv], [nu, -fondo / h * nv], [nu, nv], [0, nv]], tipo, seme, arr, [-fondo, -fondo, h, h]); };
    lato(-w / 2, d / 2, w / 2, d / 2, 0, 1, w); lato(w / 2, d / 2, w / 2, -d / 2, 1, 0, d); lato(w / 2, -d / 2, -w / 2, -d / 2, 0, -1, w); lato(-w / 2, -d / 2, -w / 2, d / 2, -1, 0, d);
    const e = .16, g = .12, W = w / 2 + e, D = d / 2 + e, uv = [[0, 0], [w, 0], [w, 1], [0, 1]], hh = [h, h, h + tetto, h + tetto];
    if (punta) { for (const [a0, b0, a1, b1, nx, nz] of [[-W, D, W, D, 0, 1], [W, D, W, -D, 1, 0], [W, -D, -W, -D, 0, -1], [-W, -D, -W, D, -1, 0]]) faccia([P(a0, top, b0), P(a1, top, b1), P(0, top + tetto, 0)], N(nx * tetto, D, nz * tetto), uv, 2, seme, arr, hh); }
    else if (tetto > 0) {
      faccia([P(-W, top - g, D), P(W, top - g, D), P(W, top + tetto, 0), P(-W, top + tetto, 0)], N(0, D, tetto), uv, 2, seme, arr, hh);
      faccia([P(W, top - g, -D), P(-W, top - g, -D), P(-W, top + tetto, 0), P(W, top + tetto, 0)], N(0, D, -tetto), uv, 2, seme, arr, hh);
      const t2 = tetto * (d / 2) / D;
      faccia([P(w / 2, top, d / 2), P(w / 2, top, -d / 2), P(w / 2, top + t2, 0)], N(1, 0, 0), uv, 6, seme, arr, hh); faccia([P(-w / 2, top, -d / 2), P(-w / 2, top, d / 2), P(-w / 2, top + t2, 0)], N(-1, 0, 0), uv, 6, seme, arr, hh);
    } else faccia([P(-w / 2, top, d / 2), P(w / 2, top, d / 2), P(w / 2, top, -d / 2), P(-w / 2, top, -d / 2)], [0, 1, 0], uv, 2, seme, arr, hh);
    if (festa && tipo === 1 && tetto > 0) festa.gronda(P, W, D, top, arr);
    if (camino) { const [cx, , cz] = P(w * .24, 0, d * .18); casa(cx, cz, .26, .26, .75 + 2.2, ang, { tipo: 6, tetto: 0, y0: top - 2.2, arr, seme }); camini.push([cx, top + .8, cz, arr]); }
    return top;
  };
  const merli = (x, z, w, top, ang) => { const n = 4; for (let i = 0; i < n; i++) for (const [a, b] of [[(i / (n - 1) - .5) * w, w / 2], [(i / (n - 1) - .5) * w, -w / 2], [w / 2, (i / (n - 1) - .5) * w], [-w / 2, (i / (n - 1) - .5) * w]]) casa(x + a * Math.cos(ang) - b * Math.sin(ang), z + a * Math.sin(ang) + b * Math.cos(ang), .3, .3, .42, ang, { tipo: 6, tetto: 0, y0: top, fondo: 0, arr: arrivo(x, z), seme: .5 }); };

  /* Nelle feste: le aggiunte stanno in natale.js (Natale, Capodanno, Befana) e in festa.js + feste/ (tutte le altre), la città resta la stessa. */
  const lati = []; for (let q = 8; q < lung - 6; q += 3.1) for (const l of [-1, 1]) { const a = punto(q), b = punto(q + .5), dx = b[0] - a[0], dz = b[2] - a[2], n = Math.hypot(dx, dz), x = a[0] - dz / n * l * 1.25, z = a[2] + dx / n * l * 1.25; if (q < porta) lati.push([x, alt(x, z), z, -90 + q * 1.2]); }
  const festa = HERO.auguri ? HERO.natale(gl, HERO.auguri, { alt, faccia, strada: lati }) : HERO.vestita ? HERO.festa(gl, HERO.vestita.nome, HERO.vestita.righe, { alt, strada: lati, punto, daStrada, porta, lung }) : null;

  const occupato = [[0, -2.2, 6.4], [-9.4, 3.2, 2.6], [8.6, .2, 2.4], [-3.6, -6.2, 2]];
  for (let r = 1; r > .2; r -= .128) {
    const rx = 20 * r, rz = 15.5 * r, giro = Math.PI * (3 * (rx + rz) - Math.sqrt((3 * rx + rz) * (rx + 3 * rz))), n = Math.round(giro / 2.3);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + r * 3, x = Math.cos(a) * rx + (R() - .5) * .8, z = Math.sin(a) * rz + (R() - .5) * .8;
      if (daStrada(x, z)[0] < 1.55 || occupato.some(q => Math.hypot(x - q[0], z - q[1]) < q[2]) || (r > .95 && R() < .3)) continue;
      const w = 1.9 + R() * 1.2, d = 1.7 + R() * .9, h = 1.7 + R() * 1.7 + (1 - r) * 1.4;
      casa(x, z, w, d, h, Math.atan2(Math.cos(a) * rz, -Math.sin(a) * rx) + (R() - .5) * .28, { tetto: .55 + R() * .5, camino: R() < .35 });
    }
  }
  for (const [x, z, w, h] of [[8.6, .2, 1.9, 9.2], [-3.6, -6.2, 1.7, 9]]) merli(x, z, w, casa(x, z, w, w, h, .2, { tetto: 0, passoU: .8, passoV: 1.25 }), .2);
  { const y = alt(-9.4, 3.2) - .3, w = 2.5; casa(-9.4, 3.2, w, w, 3.4, .12, { tipo: 6, tetto: 0, y0: y }); casa(-9.4, 3.2, w, w, 8.6, .12, { tipo: 4, tetto: .55, y0: y + 3.4, passoU: .62, passoV: 1.7, punta: true }); }
  { const y = alt(0, -2) - .4; casa(1.2, -2.4, 9.6, 3.6, 5.2, .06, { tipo: 5, tetto: 1.9, y0: y, passoU: 1.05, passoV: 5.2 }); casa(-4.8, -2.7, 2.3, 2.3, 10.4, .06, { tipo: 5, tetto: 5.4, y0: y, passoU: 1.1, passoV: 3.2, punta: true }); }
  for (let i = 0; i < 30; i++) { const x = (R() - .5) * 104, z = 34 - R() * 66; if (Math.hypot(x / 25, z / 21) < 1.15 || daStrada(x, z)[0] < 4 || (x < -8 && z > 22)) continue; const a = R() * 3; casa(x, z, 2.4 + R(), 1.9, 2 + R(), a, { arr: 14 + R() * 26, camino: 1 }); if (R() < .6) casa(x + 2.5 * Math.cos(a), z + 2.5 * Math.sin(a), 1.7, 1.6, 1.5, a, { arr: 18 + R() * 26 }); }

  const cipresso = (x, z, h) => {
    if (HERO.vestita && x > 4 && x < 16 && z > 15 && z < 25) return; /* nelle feste lì davanti ci sono i personaggi */
    const y = alt(x, z) - .1, prof = [[0, .08], [.1, .27], [.3, .37], [.58, .32], [.82, .17], [1, 0]], k = 9, seme = R();
    for (let i = 0; i < k; i++) { const a = i / k * 6.283, b = (i + 1) / k * 6.283; for (let j = 0; j < 5; j++) { const [t0, r0] = prof[j], [t1, r1] = prof[j + 1], f = h / 3.4, P = (t, r, g) => [x + Math.cos(g) * r * f, y + t * h, z + Math.sin(g) * r * f], Q = g => V.norm([Math.cos(g), .12 + t1 * .5, Math.sin(g)]), p = [P(t0, r0, b), P(t0, r0, a), P(t1, r1, a)], n = [Q(b), Q(a), Q(a)]; if (r1) { p.push(P(t1, r1, b)); n.push(Q(b)); } faccia(p, n, [[0, 0], [1, 0], [1, 1], [0, 1]], 3, seme, 99, [t0 * h, t0 * h, t1 * h, t1 * h]); } }
  };
  for (let q = 5; q < porta - 2; q += 2.7) for (const l of [-1, 1]) { if (R() < .22) continue; const a = punto(q), b = punto(q + .5), dx = b[0] - a[0], dz = b[2] - a[2], n = Math.hypot(dx, dz), f = l * (2.5 + R() * .7); cipresso(a[0] - dz / n * f, a[2] + dx / n * f, 2.7 + R() * 1.5); }
  for (let i = 0; i < 130; i++) { const x = (R() - .5) * 120, z = 40 - R() * 95, e = Math.hypot(x / 23, z / 18.5); if (e < 1.02 || daStrada(x, z)[0] < 3 || (x < 0 && z > 24)) continue; for (let k = 0; k < 1 + R() * 4; k++) cipresso(x + (R() - .5) * 5, z + (R() - .5) * 3, 2 + R() * 2); }

  if (festa) { festa.albero(); festa.chiudi(); }

  /* Fibra a terra e archi di luce verso i paesi lontani. */
  const nastro = (punti, rit, vel) => { const d = []; for (let i = 0; i < punti.length - 1; i++) { const a = punti[i], b = punti[i + 1], c = punti[Math.min(punti.length - 1, i + 2)], t0 = V.sub(b, a), t1 = V.sub(c, b), t1b = Math.hypot(...t1) ? t1 : t0; const v = [[a, t0, -1], [a, t0, 1], [b, t1b, 1], [a, t0, -1], [b, t1b, 1], [b, t1b, -1]]; for (const [p, t, l] of v) d.push(p[0], p[1], p[2], ...V.norm(t), l, p[3], rit, vel); } return d; };
  const paesi = [[-92, -96], [-52, -128], [-18, -92], [34, -118], [70, -88], [104, -124], [-128, -140]], luci = [], archi = [];
  paesi.forEach(([x, z], i) => {
    const A = [-4.8, alt(0, -2) + 15.2, -2.7], B = [x, alt(x, z) + .6, z], p = []; let l = 0; const n = 70, su = 3 + Math.hypot(x, z) * .035;
    for (let k = 0; k <= n; k++) { const t = k / n, q = V.tra(A, B, t); q[1] += Math.sin(Math.PI * t) * su; if (k) l += Math.hypot(...V.sub(q, p[k - 1])); q[3] = l; p.push(q); }
    archi.push(...nastro(p, i * .32, 62)); const giunge = i * .32 + l / 62;
    for (let k = 0; k < 95; k++) { const a = R() * 6.283, r = Math.sqrt(-2 * Math.log(1 - R() * .99)) * 3.6, px = x + Math.cos(a) * r * 1.7, pz = z + Math.sin(a) * r; luci.push(px, alt(px, pz) + .3 + R() * 1.2, pz, 1.2 + R() * 1.8, giunge + r * .12, R()); }
  });

  const terra = HERO.maglia(gl, td, [3, 3, 4, 2], ti), citta = HERO.maglia(gl, new Float32Array(m), [3, 3, 4, 2]);
  const fibra = HERO.maglia(gl, new Float32Array(nastro(via, 0, 0)), [3, 3, 4]), fArchi = HERO.maglia(gl, new Float32Array(archi), [3, 3, 4]), fLuci = HERO.maglia(gl, new Float32Array(luci), [3, 3]);
  const vuoto = gl.createVertexArray();

  const comune = `
    float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float rum(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    uniform vec3 or1,or2;vec3 orizzonte(float alba){return mix(or1,or2,alba);}`;
  const cielo = HERO.programma(gl, 'out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p*2.-1.;gl_Position=vec4(u,.9999,1.);}', comune + `
    in vec2 u;out vec4 o;uniform vec3 cx,cy,cz,zenit,lunaC;uniform vec4 ob,tram,luna;uniform float ora,alba,buio,largoT,falce,cadenti;
    void main(){vec3 r=normalize(cx*(u.x-ob.z)*ob.x+cy*(u.y-ob.w)*ob.y-cz);float e=r.y;
      vec3 c=mix(orizzonte(alba),zenit,smoothstep(-.02,.30,e));
      c+=tram.rgb*alba*tram.a*exp(-pow(max(e+.02,0.)*8.5,1.2))*exp(-r.x*r.x*largoT);
      vec2 s=vec2(atan(r.x,-r.z),asin(e));float via=rum(s*vec2(3.,7.)+vec2(s.y*4.,3.))*rum(s*9.+7.);c+=vec3(.05,.07,.16)*via*smoothstep(.05,.4,e);
      for(int k=0;k<2;k++){float g=k==0?46.:95.;vec2 q=s*g,i=floor(q),f=fract(q)-.5;float h=hash(i+float(k)*17.);if(h>.86){vec2 d=(vec2(hash(i+3.),hash(i+9.))-.5)*.7;float l=exp(-dot(f-d,f-d)*(k==0?210.:120.));float tr=.55+.45*sin(ora*(1.+3.*hash(i+5.))+h*90.);c+=mix(vec3(.75,.83,1.),vec3(1.,.9,.7),hash(i+1.))*l*tr*(k==0?1.:.45)*smoothstep(.03,.22,e);}}
      /* Stagioni: la luna (piena, o una falce) e le stelle cadenti */
      if(luna.w>0.){vec3 L=normalize(luna.xyz),ux=normalize(cross(vec3(0.,1.,0.),L)),uy=cross(L,ux);vec2 q=vec2(dot(r,ux),dot(r,uy))/luna.w;float rr=length(q),da=step(0.,dot(r,L)),mari=rum(q*2.1+4.)*.6+rum(q*5.+1.)*.4,ill=falce>0.?smoothstep(.96,1.08,length(q-vec2(-falce,falce*.4))):1.;
        c=mix(c,lunaC*(.62+.62*mari),smoothstep(1.,.95,rr)*da*ill);c+=lunaC*(exp(-rr*rr*.09)*.10+exp(-rr*.5)*.09)*da*(falce>0.?.55:1.);}
      if(cadenti>0.){float b=floor(ora/cadenti),f=fract(ora/cadenti)*cadenti;vec2 w=s-vec2(.10+.36*hash(vec2(b,1.)),.25+.13*hash(vec2(b,2.))),v=normalize(vec2(-.92,-.38));float x=dot(w,v),y=dot(w,vec2(-v.y,v.x)),t=f*.62;c+=vec3(1.,.95,.84)*2.2*smoothstep(t-.13,t,x)*step(x,t)*step(0.,x)*exp(-y*y*6e5)*smoothstep(.62,.2,f);}
      o=vec4(c,1.);}`);

  const solido = HERO.programma(gl, `
    layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aU;layout(location=3) in vec2 aW;
    uniform mat4 vp;out vec3 P,N;out vec2 K;flat out vec2 Z;out vec2 W;
    void main(){P=aP;N=aN;K=aU.xy;Z=aU.zw;W=aW;gl_Position=vp*vec4(aP,1.);}`, comune + `
    in vec3 P,N;in vec2 K;flat in vec2 Z;in vec2 W;out vec4 o;
    uniform vec3 occhio,testa,dito;uniform vec4 prato,campi,chioma,tetti;uniform float ora,capo,forzaCapo,onda,alba,neve,nebbia;uniform int suolo;
    const vec3 CALDO=vec3(1.,.75,.25);
    float riq(vec2 f,vec2 m,vec2 a){vec2 d=abs(f)-m;return (1.-smoothstep(-a.x,a.x,d.x))*(1.-smoothstep(-a.y,a.y,d.y));}
    void main(){
      vec4 U=vec4(K,Z);vec3 n=normalize(N),v=P-occhio;float d=length(v);vec3 luna=normalize(vec3(-.62,.55,.32));float nl=max(dot(n,luna),0.),su=n.y*.5+.5;
      vec3 c,luce=vec3(0);
      float acceso=smoothstep(0.,2.2,onda-W.x);
      float ditoL=dito.z*exp(-dot(P.xz-dito.xy,P.xz-dito.xy)*.045);
      if(suolo==1){
        vec3 a=mix(vec3(.040,.068,.165),vec3(.062,.098,.215),rum(P.xz*.11));
        vec2 campo=floor(P.xz*.085+rum(P.xz*.05)*1.6);float g=hash(campo);vec2 dir=vec2(cos(g*6.28),sin(g*6.28));float q=dot(P.xz,dir)*1.35,w=fwidth(q);
        float filari=smoothstep(.25,.42,abs(fract(q)-.5))*(1.-smoothstep(.25,.9,w))*step(.35,g);
        a=mix(a,prato.rgb*(.65+.7*rum(P.xz*.11)),prato.a);a=mix(a,campi.rgb*(.55+.75*rum(P.xz*1.9))*(.7+.6*filari),campi.a*step(.60,hash(campo+7.))*(1.-W.y)*(1.-exp(-U.x*U.x*.16)));
        a*=.86+.26*g+filari*.24*(1.-W.y);
        a=mix(a,vec3(.200,.255,.480)*(.80+.30*rum(P.xz*.35)-filari*.20*(1.-W.y)),neve*(1.-.75*exp(-U.x*U.x*.9)));c=a*(.55+nl*1.15);
        float corsa=smoothstep(capo+.4,capo-1.8,U.y);luce+=CALDO*corsa*(.62*exp(-U.x*U.x*1.1)+.16*exp(-U.x*.62));
        float borgo=W.y*acceso;luce+=CALDO*borgo*(.13+.16*rum(P.xz*1.3))+CALDO*ditoL*.12;
      }else{
        float tipo=U.z;vec2 id=floor(U.xy),f=fract(U.xy)-.5,aa=fwidth(U.xy)*.75+.001;float seme=U.w;
        if(tipo>2.5&&tipo<3.5){c=mix(mix(vec3(.022,.042,.105),vec3(.045,.085,.17),su),chioma.rgb*(.5+.5*su),chioma.a)*(.55+nl*1.25);float r=rum(vec2(atan(n.x,n.z)*5.,P.y*3.4+atan(n.x,n.z)*2.));c*=.62+.75*r;if(tipo>3.2)c=mix(vec3(.018,.085,.050),vec3(.040,.150,.085),su)*(.6+nl*1.2)*(.55+.8*r);c=mix(c,vec3(.30,.38,.66)*(.45+nl*.9),neve*smoothstep(.30,.72,n.y+(r-.5)*.75)*.85);}
        else if(tipo>1.5&&tipo<2.5){c=mix(mix(vec3(.075,.095,.225),vec3(.105,.12,.26),seme),tetti.rgb*(.8+.4*seme),tetti.a)*(.62+nl*1.05);c*=.93+.07*sin(U.x*22.);float r=rum(P.xz*2.3+seme*9.);c=mix(c,vec3(.34,.42,.72)*(.42+nl*.72),neve*smoothstep(.25,.5,n.y)*smoothstep(-.12,.10,U.y+.30-r*.42));luce+=vec3(1.,.52,.22)*acceso*(.075+.05*seme);}
        else{
          c=mix(vec3(.095,.125,.285),vec3(.145,.165,.33),seme)*(.42+nl*.95+.18*su);
          float lampada=.35+.65*hash(vec2(seme*7.,1.));luce+=CALDO*acceso*(.60*lampada*exp(-max(W.y,0.)*.62)+.045);
          float fin=0.,vicino=0.,rit=0.,quota=.66;
          if(tipo<1.5){fin=riq(f-vec2(0.,-.02),vec2(.19,.27),aa);vicino=exp(-dot(f*vec2(1.6,1.2),f*vec2(1.6,1.2))*7.);rit=hash(id+seme*31.)*7.;}
          else if(tipo<4.5){vec2 q=vec2(f.x,f.y+.1);float arco=q.y>.2?1.-smoothstep(.29-aa.x,.29+aa.x,length(vec2(q.x,(q.y-.2)*2.7))):riq(q-vec2(0.,-.08),vec2(.29,.3),aa);fin=arco;vicino=.25;rit=4.+id.y*2.2;quota=1.1;}
          else if(tipo<5.5){vec2 q=vec2(f.x,f.y-.02);float g=.17*sqrt(max(0.,1.-max(0.,(q.y-.12)/.22)));fin=(1.-smoothstep(g-aa.x,g+aa.x,abs(q.x)))*step(-.3,q.y)*step(q.y,.34);vicino=.14*exp(-q.x*q.x*14.);rit=3.+id.x*.5;quota=1.1;}
          if(id.y>=0.&&tipo<5.5){
            float h=hash(id+seme*17.3),h2=hash(id*1.9+seme*5.1);fin*=step(h2,tipo<1.5?.86:2.);
            float ac=smoothstep(0.,1.2,onda-W.x-rit)*step(h,quota);float giro=sin(ora*(.05+.09*h2)+h*60.);if(tipo<1.5)ac*=smoothstep(-.93,-.86,giro);
            ac=max(ac,ditoL*step(h2,.86)*step(W.x,60.));
            vec3 tinta=mix(vec3(1.,.78,.28),vec3(1.,.88,.55),hash(id+seme));if(tipo<1.5&&h2<.07)tinta=vec3(.5,.66,1.);
            float dentro=.72+.45*(1.-smoothstep(-.3,.3,f.y))-.25*step(abs(f.x),.018);
            c=mix(c,vec3(.026,.042,.12),fin*.85);luce+=tinta*ac*(fin*1.35*dentro+vicino*(1.-fin)*.13);
          }
        }
        luce+=CALDO*ditoL*.06;
      }
      vec3 L=testa-P;float dl=length(L);luce+=(c*4.+.05)*CALDO*forzaCapo*(max(dot(n,L/dl),0.)*.75+.25)/(1.+dl*dl*.16);
      c+=luce;
      float neb=exp(-max(P.y+.6,0.)*.62)*(1.-exp(-d*.016))*(.35+.65*rum(P.xz*.055+vec2(ora*.05,ora*.02)))*.62*nebbia;
      c=mix(c,vec3(.13,.19,.46)+vec3(.34,.22,.05)*alba*exp(-length(P.xz)*.035),neb);
      float fog=1.-exp(-pow(d*.0068,1.7));c=mix(c,orizzonte(alba)*.92,fog);
      o=vec4(c,1.);}`);

  const raggio = HERO.programma(gl, `
    layout(location=0) in vec3 aP;layout(location=1) in vec3 aT;layout(location=2) in vec4 aS;
    uniform mat4 vp;uniform vec3 mis;uniform float ora;out vec4 S;
    void main(){vec4 a=vp*vec4(aP,1.),b=vp*vec4(aP+aT*.4,1.);S=aS;
      vec2 e=(b.xy/max(b.w,.05)-a.xy/max(a.w,.05))*vec2(mis.y,1.);e=length(e)<1e-6?vec2(1,0):normalize(e);
      a.xy+=vec2(-e.y,e.x)/vec2(mis.y,1.)*aS.x*max(mis.x,mis.z*a.w);gl_Position=a;}`, `
    in vec4 S;out vec4 o;uniform float ora,capo,t0,arco;
    void main(){float x=S.x,anima=exp(-x*x*26.),alone=exp(-x*x*5.)*.2;
      float k=arco>.5?(ora-t0-S.z)*S.w:capo,on=smoothstep(k,k-.5,S.y),coda=exp(-max(k-S.y,0.)*(arco>.5?.035:.22));
      float pacchi=pow(.5+.5*sin(S.y*(arco>.5?.16:.5)-ora*(arco>.5?3.:4.2)+S.z*9.),arco>.5?40.:26.);
      vec3 g=arco>.5?mix(vec3(.45,.58,1.),vec3(1.,.82,.30),exp(-S.y*.02)):vec3(1.,.81,.22);
      float b=arco>.5?.20+coda*1.2+pacchi*.9:.62+coda*1.9+pacchi*1.5;
      o=vec4((g*(anima+alone)*b+vec3(1.)*anima*(coda*(arco>.5?.5:1.)+pacchi*.4))*on,1.);}`);

  const lumi = HERO.programma(gl, `
    layout(location=0) in vec3 aP;layout(location=1) in vec3 aS;uniform mat4 vp;uniform float ora,t0,px;out float A,H;
    void main(){gl_Position=vp*vec4(aP,1.);float on=smoothstep(0.,.5,ora-t0-aS.y);A=on*(.7+.3*sin(ora*(1.+aS.z*2.)+aS.z*50.));H=aS.z;gl_PointSize=aS.x*px;}`,
    'in float A,H;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float g=exp(-dot(q,q)*3.5);o=vec4(mix(vec3(1.,.74,.34),vec3(1.,.9,.72),H)*g*A*1.1,1.);}');
  const palla = HERO.programma(gl, 'uniform mat4 vp;uniform vec3 p;uniform float px;void main(){gl_Position=vp*vec4(p,1.);gl_Position.z-=.02*gl_Position.w;gl_PointSize=clamp(px/gl_Position.w,2.,400.);}',
    'out vec4 o;uniform float f;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);o=vec4((vec3(1.,.80,.24)*exp(-d*7.)*.8+vec3(1.)*exp(-d*70.)*2.5)*f,1.);}');

  /* Le quattro stagioni stanno in stagioni.js: cambiano cielo, campi e tetti e aggiungono alberi, fiori, uccelli, mongolfiere… */
  const anno = HERO.stagione && HERO.stagioni ? HERO.stagioni(gl, HERO.stagione, { alt, punto, daStrada, porta, pPorta, camini, comune, ...(HERO.vestita ? HERO.feste[HERO.vestita.nome].campagna : {}) }) : null;
  const tinte = { or1: [.095, .150, .40], or2: [.150, .185, .400], zenit: [.043, .067, .188], tram: [1, .66, .24, .34], largoT: 9, luna: [0, 0, 1, 0], lunaC: [1, 1, 1], falce: 0, cadenti: 0, prato: [0, 0, 0, 0], campi: [0, 0, 0, 0], chioma: [0, 0, 0, 0], tetti: [0, 0, 0, 0], nebbia: 1, ...(anno ? anno.tinte : {}), ...(festa ? festa.tinte : {}) };
  const T = { corsa: [.25, 5.3], archi: festa ? 11 : 8.4 }, neve = (festa && festa.neve) || (anno && anno.neve) ? 1 : 0, punta = [-4.8, alt(0, -2) + 15.6, -2.7];
  return {
    fine: festa ? 14.9 : 14, parole: [5.2],
    disegna(t, vista, post) {
      const corsa = lim((t - T.corsa[0]) / (T.corsa[1] - T.corsa[0])), g = corsa * .55 + corsa * corsa * (3 - 2 * corsa) * .45;
      const arrivoT = T.corsa[1] - .55, capo = tra(3, porta, g) + Math.max(0, t - T.corsa[1]) * 9, onda = Math.max(-1, (t - arrivoT) * 8.4), alba = morbido(t, 5.4, 10.5);
      const pieno = vista.quadro.pieno, stretto = vista.aspetto < 1.05, q = capo > porta ? porta : capo;
      /* Volo dietro la luce, poi la camera si alza e mostra la città intera. */
      const media = (a, o2) => { let x = 0, y = 0, z = 0; for (let i = -4; i <= 4; i++) { const p = punto(a + i * 1.6); x += p[0]; y += p[1]; z += p[2]; } return [x / 9, y / 9 + o2, z / 9]; };
      const v1 = media(Math.max(3, q - 10), 3.3), m1 = V.tra(media(q + 1, 0), [0, 7, 0], .40); if (q < 11) { const p0 = punto(0), p1 = punto(4), k = 1 - q / 11; v1[0] -= (p1[0] - p0[0]) * k * 2.4; v1[2] -= (p1[2] - p0[2]) * k * 1.9; v1[1] += k * .5; }
      const e = morbido(t, 2.4, 8.4), lento = t * .05, fin = stretto ? [2 + Math.sin(lento) * 3, 17, 88] : [3 + Math.sin(lento) * 5, 15.2 + Math.sin(lento * .7) * .8, 62], mf = stretto ? [0, 6, 0] : [0, 8.2, 0];
      const pos = V.tra(v1, fin, e), mira = V.tra(m1, mf, e);
      pos[0] += vista.px * 2.6 * (.25 + .75 * e); pos[1] += -vista.py * 1.4 * (.15 + .85 * e); pos[1] = Math.max(pos[1], alt(pos[0], pos[2]) + 1.1);
      const cam = HERO.camera(pos, mira, tra(52, stretto ? 43 : 33, e), vista.aspetto, pieno ? 0 : tra(.12, .34, e), pieno ? tra(.05, festa ? HERO.vestita ? -.36 : -.26 : -.12, e) : tra(-.12, festa ? -.27 : -.16, e));
      /* Il dito o il mouse accende le finestre che tocca. */
      const nx = vista.mx, ny = vista.my, dx = (nx - cam.sx) * cam.tan * cam.aspetto, dy = (ny - cam.sy) * cam.tan, r = V.norm([cam.x[0] * dx + cam.y[0] * dy - cam.z[0], cam.x[1] * dx + cam.y[1] * dy - cam.z[1], cam.x[2] * dx + cam.y[2] * dy - cam.z[2]]);
      let dito = [0, 0, 0]; if (vista.dentro > .01) for (let k = 2; k < 170; k += 1) { const x = pos[0] + r[0] * k, y = pos[1] + r[1] * k, z = pos[2] + r[2] * k; if (y < alt(x, z) + 1.4) { dito = [x, z, vista.dentro]; break; } }
      const testa = punto(Math.min(capo, lung)), fc = 1.5 * (1 - morbido(capo, lung - 6, lung)); testa[1] += .35;

      post.inizia(); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
      const u = { vp: cam.m, occhio: pos, testa, dito, ora: t, capo, forzaCapo: fc, onda, alba, neve, suolo: 1, ...tinte }, Q = festa && festa.prepara(t, cam, pos, punta, pieno, vista.aspetto);
      solido.usa(u); terra.disegna(gl.TRIANGLES); solido.usa({ suolo: 0 }); citta.disegna(gl.TRIANGLES); if (festa) festa.solidi(t, cam, pos, onda, Q, u); if (anno) anno.solidi(u, cam, pos, post.h, vista);
      gl.depthMask(false); gl.depthFunc(gl.LEQUAL); gl.bindVertexArray(vuoto); cielo.usa({ cx: cam.x, cy: cam.y, cz: cam.z, ob: [cam.tan * cam.aspetto, cam.tan, cam.sx, cam.sy], ora: t, alba, ...tinte }); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      const h = post.h; raggio.usa({ vp: cam.m, mis: [.34 * cam.f, cam.aspetto, 5 / h], ora: t, capo, t0: T.archi, arco: 0 }); fibra.disegna(gl.TRIANGLES);
      raggio.usa({ mis: [.42 * cam.f, cam.aspetto, 4.6 / h], arco: 1 }); fArchi.disegna(gl.TRIANGLES);
      lumi.usa({ vp: cam.m, ora: t, t0: T.archi, px: h / 620 }); fLuci.disegna(gl.POINTS);
      gl.bindVertexArray(vuoto); palla.usa({ vp: cam.m, p: testa, px: h * 2 * cam.f * .5, f: Math.min(1, fc) }); gl.drawArrays(gl.POINTS, 0, 1);
      if (festa) festa.luci(t, cam, pos, h, punta, onda, pieno, vista.aspetto, Q, u);
      if (anno) anno.luci(u, cam, pos, h);
      gl.depthMask(true); gl.depthFunc(gl.LESS);
      post.finisci({ forza: .62, soglia: .62, ora: t, velo: pieno ? [0, 1, 1, 0] : [.10, .52, .52, festa && festa.velo || (anno ? .80 : .62)] });
    }
  };
};
