/* scene.js : la maison en trois états, vue du même point.
   Le dessin (traits), la charpente et la maison construite se superposent exactement.
   Une « carte de pose » donne à chaque point de l'image la hauteur à laquelle il est mis en place :
   il suffit de monter un niveau, en mètres, pour que la maison se construise rang par rang. */
(function (G) {
  'use strict';
  const HAUT = 10.2;                                     // hauteur, en mètres, codée par le blanc de la carte
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));

  const SOMMETS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const POINTS = `precision highp float;
uniform vec2 uT; uniform vec3 uK; uniform vec4 uR; uniform vec4 uN; uniform sampler2D tB,tC,tM;
void main(){
  vec2 u=(vec2(gl_FragCoord.x,uT.y-gl_FragCoord.y)-uK.yz)/uK.x,j=(u-uR.xy)/uR.zw;
  vec2 m=texture2D(tM,j).rg*${HAUT.toFixed(1)}; vec4 b=texture2D(tB,j,-.6),c=texture2D(tC,j,-.6);
  if(j.x<0.||j.y<0.||j.x>1.||j.y>1.){ gl_FragColor=vec4(0.); return; }  // après les lectures, sinon un filet gris borde l'image
  float ob=m.r<.03?m.g:m.r,oc=m.g;                       // un fond n'apparaît qu'une fois la charpente dépassée
  float kb=clamp((uN.x-ob)/.05,0.,1.),kc=clamp((uN.y-oc)/.05,0.,1.);
  if(m.r<.03&&m.g<.03){ kb=1.; kc=1.; b*=uN.z; c*=uN.z; } // arbres, passants, sol
  // une pierre posée est d'abord blanche comme le papier, puis prend sa matière
  float vb=m.r<.03?1.:smoothstep(-.1,.62,uN.x-ob),vc=m.g<.03?1.:smoothstep(-.1,.62,uN.y-oc);
  b.rgb=mix(vec3(b.a),b.rgb,vb); c.rgb=mix(vec3(c.a),c.rgb,vc);
  gl_FragColor=mix(c*kc,b,kb)*uN.w;
}`;

  function Maison(boite, d) {
    this.boite = boite; this.d = d;
    this.etat = { trait: 1, charpente: -1, bati: -1, decor: 1, voile: 1 };
    const cree = (c) => { const k = document.createElement('canvas'); k.className = c; k.setAttribute('aria-hidden', 'true'); boite.appendChild(k); return k; };
    this.cT = cree('traits'); this.cM = cree('volumes'); this.x = this.cT.getContext('2d');
  }
  // les trois images arrivent après le tracé : la maison peut commencer à se dessiner sans elles
  Maison.prototype.charge = async function (images) {
    if (this.fini) return false; this.i = images;
    const o = { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' };
    const gl = this.gl0 || this.cM.getContext('webgl2', o) || this.cM.getContext('webgl', o); if (!gl) return false; this.gl0 = gl;
    const fin = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;      // images réduites sans crénelage
    const image = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
    const [b, c, m] = await Promise.all([image(images.bati), image(images.charpente), image(images.carte)]);
    if (this.fini || this.i !== images) return false; const nu = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); return q; };
    const p = gl.createProgram(); gl.attachShader(p, nu(gl.VERTEX_SHADER, SOMMETS)); gl.attachShader(p, nu(gl.FRAGMENT_SHADER, POINTS)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    [['tB', b, 1], ['tC', c, 1], ['tM', m, 0]].forEach(([n, img, pre], i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); const f = pre ? gl.LINEAR : gl.NEAREST; if (pre && fin) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pre && fin ? gl.LINEAR_MIPMAP_LINEAR : f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.uniform1i(gl.getUniformLocation(p, n), i);
    });
    this.u = {}; ['uT', 'uK', 'uR', 'uN'].forEach((n) => { this.u[n] = gl.getUniformLocation(p, n); });
    this.gl = gl; this.cM.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.gl = this.gl0 = null; this.sale = true; }, { once: true });
    this.sale = true; return true;
  };
  // l, h : taille en pixels ; s : pixels par unité ; x, y : place de l'origine du repère
  Maison.prototype.cadre = function (l, h, s, x, y) {
    const r = Math.min(2, G.devicePixelRatio || 1); this.l = l; this.h = h; this.s = s; this.x0 = x; this.y0 = y; this.r = r;
    [this.cT, this.cM].forEach((c) => { const w = Math.round(l * r), k = Math.round(h * r); if (c.width !== w || c.height !== k) { c.width = w; c.height = k; } });
    this.sale = true;
  };
  Maison.prototype.pose = function (e) { for (const k in e) if (Math.abs(this.etat[k] - e[k]) > 1e-4) { this.etat[k] = e[k]; this.sale = true; } };
  Maison.prototype.peint = function () {
    if (!this.sale || !this.l) return; this.sale = false; this.traits(); const gl = this.gl; if (!gl) return;
    const e = this.etat, r = this.r, f = this.i.fenetre; gl.viewport(0, 0, this.cM.width, this.cM.height);
    gl.uniform2f(this.u.uT, this.cM.width, this.cM.height); gl.uniform3f(this.u.uK, this.s * r, this.x0 * r, this.y0 * r);
    gl.uniform4f(this.u.uR, f[0], f[1], f[2] - f[0], f[3] - f[1]); gl.uniform4f(this.u.uN, e.bati, e.charpente, e.decor, e.voile); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  Maison.prototype.traits = function () {
    const x = this.x, e = this.etat, s = this.s, r = this.r, X = (v) => v * s + this.x0, Y = (v) => v * s + this.y0;
    x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, this.l, this.h); if (e.trait <= 0) return;
    x.strokeStyle = '#fff'; x.lineCap = 'round'; const bas = this.gl ? Math.max(e.charpente, e.bati) : -1, lots = {};      // sans images, le dessin reste entier
    this.d.traits.forEach((t, i) => {
      const [xa, ya, xb, yb, za, zb, ep, g] = t; if (zb <= bas) return;
      const t0 = borne(za / 9, 0, 1) * .5 + [0, .16, .06, .26][g] + (i * .618 % 1) * .06, k = borne((e.trait - t0) / .24, 0, 1); if (k <= 0) return;
      const k1 = 1 - Math.pow(1 - k, 3), k0 = zb > za && bas > za ? (bas - za) / (zb - za) : 0; if (k1 <= k0) return;
      (lots[ep] = lots[ep] || []).push([X(xa + (xb - xa) * k0), Y(ya + (yb - ya) * k0), X(xa + (xb - xa) * k1), Y(ya + (yb - ya) * k1)]);
    });
    for (const ep in lots) { x.lineWidth = Math.max(.5, ep * Math.max(.62, s * .86)); x.beginPath(); lots[ep].forEach((l) => { x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); }); x.stroke(); }
    const kg = borne((e.trait - .62) / .38, 0, 1) * borne((9.4 - bas) / .8, 0, 1);
    if (kg > 0) { x.lineWidth = Math.max(.6, .8 * s); x.setLineDash([7 * s, 5 * s]); x.globalAlpha = Math.min(1, kg * 1.4); x.beginPath(); this.d.guides.forEach((q) => { x.moveTo(X(q[0]), Y(q[1])); x.lineTo(X(q[0] + (q[2] - q[0]) * kg), Y(q[1] + (q[3] - q[1]) * kg)); }); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; }
  };
  Maison.prototype.fin = function () { this.fini = true; const e = this.gl && this.gl.getExtension('WEBGL_lose_context'); this.gl = this.gl0 = null; if (e) e.loseContext(); };
  G.Maison = Maison;
})(window);
