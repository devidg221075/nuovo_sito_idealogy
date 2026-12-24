/* Testata 3D: piccolo motore WebGL2 scritto a mano, senza librerie. */
'use strict';
const HERO = { scene: {} };

HERO.rnd = seme => () => { seme |= 0; seme = seme + 0x6D2B79F5 | 0; let t = Math.imul(seme ^ seme >>> 15, 1 | seme); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
HERO.lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
HERO.morbido = (x, a = 0, b = 1) => { const t = HERO.lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };
HERO.tra = (a, b, t) => a + (b - a) * t;

/* Matrici e vettori */
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  tra: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
};
HERO.V = V;
/* Camera: sx e sy spostano il soggetto nel quadro senza deformarlo, come un obiettivo decentrabile. */
HERO.camera = (pos, mira, gradi, aspetto, sx = 0, sy = 0, vicino = .2, lontano = 420) => {
  const f = 1 / Math.tan(gradi * Math.PI / 360), z = V.norm(V.sub(pos, mira)), x = V.norm(V.cross([0, 1, 0], z)), y = V.cross(z, x);
  const v = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, pos), -V.dot(y, pos), -V.dot(z, pos), 1];
  const p = [f / aspetto, 0, 0, 0, 0, f, 0, 0, -sx, -sy, (lontano + vicino) / (vicino - lontano), -1, 0, 0, 2 * lontano * vicino / (vicino - lontano), 0];
  const m = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) m[c * 4 + r] = p[r] * v[c * 4] + p[4 + r] * v[c * 4 + 1] + p[8 + r] * v[c * 4 + 2] + p[12 + r] * v[c * 4 + 3];
  return { m, pos, x, y, z, tan: 1 / f, aspetto, sx, sy, f };
};

HERO.programma = (gl, vs, fs) => {
  const p = gl.createProgram();
  for (const [tipo, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(tipo); gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const luoghi = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), tipi = {};
  for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i), nome = u.name.replace('[0]', ''); luoghi[nome] = gl.getUniformLocation(p, u.name); tipi[nome] = u.type; }
  return {
    usa(valori) {
      gl.useProgram(p);
      for (const k in valori) {
        const l = luoghi[k], v = valori[k]; if (!l) continue;
        switch (tipi[k]) {
          case gl.FLOAT: v.length ? gl.uniform1fv(l, v) : gl.uniform1f(l, v); break;
          case gl.FLOAT_VEC2: gl.uniform2fv(l, v); break;
          case gl.FLOAT_VEC3: gl.uniform3fv(l, v); break;
          case gl.FLOAT_VEC4: gl.uniform4fv(l, v); break;
          case gl.FLOAT_MAT4: gl.uniformMatrix4fv(l, false, v); break;
          default: gl.uniform1i(l, v);
        }
      }
    }
  };
};
/* Dati in un solo blocco; misure = quanti numeri per ogni attributo. */
HERO.maglia = (gl, dati, misure, indici) => {
  const vao = gl.createVertexArray(), passo = misure.reduce((a, b) => a + b), buf = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, dati, gl.STATIC_DRAW);
  let o = 0; misure.forEach((m, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, m, gl.FLOAT, false, passo * 4, o * 4); o += m; });
  if (indici) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indici, gl.STATIC_DRAW); }
  gl.bindVertexArray(null);
  const n = indici ? indici.length : dati.length / passo;
  return { n, disegna(modo) { gl.bindVertexArray(vao); indici ? gl.drawElements(modo, n, gl.UNSIGNED_INT, 0) : gl.drawArrays(modo, 0, n); } };
};

/* Bagliore: la scena si disegna su una tela con più luce del normale, poi le parti chiare si spandono. */
HERO.Bagliore = class {
  constructor(gl) {
    this.gl = gl; this.hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    const vs = 'out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
    this.giu = HERO.programma(gl, vs, `in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform float soglia;
      vec3 s(vec2 d){vec3 c=min(texture(t,u+d*px).rgb,vec3(6.));if(soglia>0.){float l=max(c.r,max(c.g,c.b));c*=max(0.,l-soglia)/max(l,.001);}return c;}
      void main(){o=vec4(s(vec2(0))*.25+(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125+(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625,1.);}`);
    this.su = HERO.programma(gl, vs, `in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform float k;
      vec3 s(vec2 d){return texture(t,u+d*px).rgb;}
      void main(){o=vec4((s(vec2(0))*4.+(s(vec2(-1,0))+s(vec2(1,0))+s(vec2(0,-1))+s(vec2(0,1)))*2.+s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))/16.*k,1.);}`);
    this.fine = HERO.programma(gl, vs, `in vec2 u;out vec4 o;uniform sampler2D t,b;uniform float forza,ora,buio;uniform vec4 velo;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      void main(){vec3 c=texture(t,u).rgb;float m=velo.w*smoothstep(velo.y,velo.x,u.x)*smoothstep(1.4,.35,abs(u.y-velo.z)*2.);c=mix(c,vec3(.043,.067,.188),m);
      c+=texture(b,u).rgb*forza;float mx=max(c.r,max(c.g,c.b)),nx=mx<.78?mx:.78+.22*(1.-exp(-(mx-.78)/.34));c*=nx/max(mx,1e-4);c=mix(c,vec3(nx),smoothstep(2.,9.,mx)*.6);c=mix(c,vec3(.043,.067,.188),buio*buio*(3.-2.*buio));
      c+=(h(gl_FragCoord.xy+fract(ora)*91.)-.5)*.014;o=vec4(c,1.);}`);
    this.liv = [];
  }
  tex(w, h) {
    const gl = this.gl, t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t);
    this.hdr ? gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h) : gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  }
  misura(w, h) {
    if (this.w === w && this.h === h) return; const gl = this.gl; this.w = w; this.h = h;
    for (const l of this.liv) { gl.deleteTexture(l.t); gl.deleteFramebuffer(l.f); }
    if (this.ms) { gl.deleteFramebuffer(this.ms); gl.deleteRenderbuffer(this.rc); gl.deleteRenderbuffer(this.rd); }
    const fmt = this.hdr ? gl.RGBA16F : gl.RGBA8, camp = gl.getInternalformatParameter(gl.RENDERBUFFER, fmt, gl.SAMPLES), n = Math.min(4, camp && camp.length ? camp[0] : 0);
    this.ms = gl.createFramebuffer(); this.rc = gl.createRenderbuffer(); this.rd = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms);
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, fmt, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rc);
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rd);
    this.liv = [this.tex(w, h)]; let a = w, b = h;
    for (let i = 0; i < 6 && Math.min(a, b) > 16; i++) { a = Math.max(1, a >> 1); b = Math.max(1, b >> 1); this.liv.push(this.tex(a, b)); }
  }
  inizia() { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms); gl.viewport(0, 0, this.w, this.h); gl.clearColor(.043, .067, .188, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
  finisci({ forza = .8, soglia = .5, ora = 0, velo = [0, .5, .5, 0] } = {}) {
    const gl = this.gl, L = this.liv, tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, L[0].f); gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
    for (let i = 1; i < L.length; i++) { gl.bindFramebuffer(gl.FRAMEBUFFER, L[i].f); gl.viewport(0, 0, L[i].w, L[i].h); gl.bindTexture(gl.TEXTURE_2D, L[i - 1].t); this.giu.usa({ t: 0, px: [1 / L[i - 1].w, 1 / L[i - 1].h], soglia: i === 1 ? soglia : 0 }); tri(); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = L.length - 1; i > 1; i--) { gl.bindFramebuffer(gl.FRAMEBUFFER, L[i - 1].f); gl.viewport(0, 0, L[i - 1].w, L[i - 1].h); gl.bindTexture(gl.TEXTURE_2D, L[i].t); this.su.usa({ t: 0, px: [1 / L[i].w, 1 / L[i].h], k: .85 }); tri(); }
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.w, this.h);
    gl.bindTexture(gl.TEXTURE_2D, L[0].t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, L[1].t); gl.activeTexture(gl.TEXTURE0);
    this.fine.usa({ t: 0, b: 1, forza, ora, velo, buio: this.buio || 0 }); tri();
  }
};
