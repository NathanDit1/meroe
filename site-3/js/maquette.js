/* maquette.js : affiche les maquettes blanches de volumes.js, en 3D et en direct.
   La lumière du ciel et ses rebonds sont calculés d'avance (lumieres.js) ; le soleil et ses ombres le sont ici, à chaque image. */
(function (G) {
  'use strict';
  const O = G.VOLUMES.outils, { add, sub, mul, dot, cross, unit, len } = O, T = 1024, borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const COUCHES = 8;                                      // voir volumes.js ; la 6 est le sol autour de la maquette

  /* ---------- Des facettes aux triangles ---------- */
  const caches = {};
  function maille(nom) {
    if (caches[nom]) return caches[nom];
    const M = G.VOLUMES[nom](); if (M.simple) return (caches[nom] = facile(M)); const C = G.VOLUMES.cartes(M), R = O.hasard(nom.length * 97 + 5); G.VOLUMES.range(C, T);
    // moment où chaque pièce se pose, de 0 à 1 : du bas vers le haut, les petites après les grandes
    { const P = M.V.filter((s) => !s.rond).map((s) => { const z = Math.min(...s.p.map((p) => p[2])); return { s, k: s.c === 3 ? (z < .05 ? -1 : 2 + R()) : z + (s.fin ? 1.4 + R() * 2.2 : 0) + s.p[0][0] * .012, w: s.fin ? 1 : 5 }; }).sort((a, b) => a.k - b.k); const S = P.reduce((a, q) => a + q.w, 0); let t = 0; P.forEach((q) => { q.s.t0 = q.k < 0 ? 0 : t / S; t += q.k < 0 ? 0 : q.w; }); }
    const pose = (s) => s.t0;
    const v = [], ix = [], sol = []; let n = 0; const point = (p, N, t, q, L) => { v.push(p[0], p[1], p[2], N[0], N[1], N[2], t[0], t[1], q[0], q[1], q[2], q[3]); return n++; };
    const traits = [], vus = new Set(), cle = (p) => p.map((x) => Math.round(x * 500)).join();
    C.forEach((c) => {
      const s = c.s, q = c.sol ? [6, 0, 0, 0] : [s.c, pose(s), Math.min(...s.p.map((p) => p[2])), c.dedans ? 2 + c.dedans : s.rangs ? 1 : 0], L = c.L;
      // chaque sommet voisin posé sur une arête la coupe en deux : pas de fente entre deux facettes
      const tous = L.length > 1 ? L.flat() : [], bords = new Map();
      L.forEach((poly) => {
        let P = []; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], d = sub(b, a), l = len(d); P.push(a); const mi = []; tous.forEach((p) => { const k = dot(sub(p, a), d) / (l * l); if (k > 1e-4 && k < 1 - 1e-4 && len(sub(p, add(a, mul(d, k)))) < 1e-4) mi.push([k, p]); }); mi.sort((x, y) => x[0] - y[0]).forEach((m, j) => { if (!j || m[0] - mi[j - 1][0] > 1e-4) P.push(m[1]); }); });
        const w = c.sol ? sol : ix, uv = (p) => G.VOLUMES.lieuUV(c, p, T), id = P.map((p) => point(p, c.n, uv(p), q));
        if (P.length > 4) { const m = mul(P.reduce(add, [0, 0, 0]), 1 / P.length), k = point(m, c.n, uv(m), q); id.forEach((a, i) => w.push(k, a, id[(i + 1) % id.length])); } else for (let i = 1; i < id.length - 1; i++) w.push(id[0], id[i], id[i + 1]);
        if (!c.sol) P.forEach((a, i) => { const b = P[(i + 1) % P.length], k = cle(a) + '|' + cle(b), r = cle(b) + '|' + cle(a); if (bords.has(r)) bords.delete(r); else bords.set(k, [a, b]); });
      });
      if (c.dedans < 1) bords.forEach(([a, b], k) => { const r = cle(b) + '|' + cle(a), id = s.i + ':' + (cle(a) < cle(b) ? k : r); if (vus.has(id)) return; vus.add(id); traits.push(a[0], a[1], a[2], b[0], b[1], b[2], q[0], q[1], q[2], s.fin ? .6 : 1); });
    });
    // branches et passants : des tubes ; la place réservée à la lumière sert à garder leur rayon
    M.V.forEach((s) => {
      if (!s.rond) return; const k = s.gens ? 8 : s.r > .05 ? 7 : s.r > .018 ? 4 : 3, d = unit(sub(s.b, s.a)), e = unit(cross(d, Math.abs(d[2]) > .9 ? [1, 0, 0] : [0, 0, 1])), f = cross(d, e), q = [s.c, s.gens ? .78 + (s.t1 || 0) : .5 + .42 * borne(Math.min(s.a[2], s.b[2]) / 12, 0, 1), s.a[2], 5];
      const anneau = (o, r, h) => { const id = []; for (let i = 0; i < k; i++) { const t = i / k * 6.28318, N = unit(add(add(mul(e, Math.cos(t) * r), mul(f, Math.sin(t) * r)), mul(d, h))); id.push(point(add(o, mul(N, s.r)), N, [s.r, 0], q)); } return id; }, lie = (a, b) => { for (let i = 0; i < k; i++) { const j = (i + 1) % k; ix.push(a[i], a[j], b[j], a[i], b[j], b[i]); } };
      if (!s.gens) { lie(anneau(s.a, 1, 0), anneau(s.b, 1, 0)); return; }
      const A = [anneau(s.a, .25, -1), anneau(s.a, .8, -.6), anneau(s.a, 1, 0), anneau(s.b, 1, 0), anneau(s.b, .8, .6), anneau(s.b, .25, 1)]; for (let i = 0; i < 5; i++) lie(A[i], A[i + 1]);
    });
    return (caches[nom] = { nom, v: new Float32Array(v), ix: new Uint32Array(ix.concat(sol)), n: ix.length, ns: sol.length, traits: new Float32Array(traits), centre: M.centre, rayon: M.rayon, sol: M.sol });
  }

  // un modèle simple (ossature, blocs, grue) : chaque face telle quelle. À la place de la lumière, un repère : le long de la barre
  // pour les efforts qui descendent (7), d'un bord à l'autre du bloc pour ses joints (6), rien pour ce qui est en acier (8)
  function facile(M) {
    const v = [], ix = []; let n = 0; const { FACES, aire, tourne } = G.VOLUMES;
    M.V.forEach((s) => {
      const q = [s.c, s.t0, 0, s.encre ? 8 : s.flux ? 7 : 6]; s.plans.forEach((P, f) => {
        const N = P.slice(0, 3), F = FACES[f], pts = F.map((k) => s.p[k]); if (aire(pts) < 1e-6) return; const T = tourne(pts, N), id = T.map((a) => { const i = pts.indexOf(a); v.push(a[0], a[1], a[2], N[0], N[1], N[2], s.flux ? s.flux[F[i] < 4 ? 0 : 1] : i === 1 || i === 2 ? 1 : 0, s.flux ? (f < 2 ? .5 : [0, 1, 1, 0][i]) : i > 1 ? 1 : 0, q[0], q[1], q[2], q[3]); return n++; }); ix.push(id[0], id[1], id[2], id[0], id[2], id[3]);
      });
    });
    return { nom: M.nom, simple: 1, v: new Float32Array(v), ix: new Uint32Array(ix), n: ix.length, ns: 0, traits: new Float32Array((M.lignes || []).flatMap(([a, b, e]) => [...a, ...b, 3, 0, 0, e])), centre: M.centre, rayon: M.rayon, sol: M.sol };
  }

  // le calcul se fait à côté de la page, sur un fil à part, pour ne retenir aucune image ; à défaut, ici même
  let ouvrier; const demandes = {}, rend = (m) => { caches[m.nom] = m; const q = demandes[m.nom]; delete demandes[m.nom]; if (ouvrier && Object.keys(caches).length > 8) { ouvrier.terminate(); ouvrier = null; } if (q) q(m); }, seul = () => { ouvrier = null; Object.keys(demandes).forEach((k) => rend(maille(k))); };
  function calcule(nom) {
    if (caches[nom]) return Promise.resolve(caches[nom]);
    if (ouvrier === undefined) try {
      const code = `(${G.VOLUMES.source})(self);const G=self,O=G.VOLUMES.outils,{add,sub,mul,dot,cross,unit,len}=O,T=${T},borne=${borne},caches={};${facile};${maille};onmessage=(e)=>{const m=maille(e.data);postMessage(m,[m.v.buffer,m.ix.buffer,m.traits.buffer]);};`;
      ouvrier = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))); ouvrier.onmessage = (e) => rend(e.data); ouvrier.onerror = (e) => { if (e.preventDefault) e.preventDefault(); seul(); };
    } catch (e) { ouvrier = null; }
    if (!ouvrier) return Promise.resolve(maille(nom));
    return new Promise((ok) => { demandes[nom] = ok; ouvrier.postMessage(nom); setTimeout(() => { if (demandes[nom]) seul(); }, 3000); });
  }

  /* ---------- Programmes ---------- */
  const COMMUN = `#version 300 es
precision highp float; precision highp int;
uniform mat4 uV,uM,uO; uniform float uDec[${COUCHES}],uPlein[${COUCHES}],uMonte[${COUCHES}],uVol,uPas; uniform vec2 uVent;
float cale(float t){ t=1.-clamp(t,0.,1.); return 1.-t*t*t*t; }
// la pièce arrive d'en haut et se pose ; une branche, un passant grandissent sur place
vec3 place(vec3 p,vec3 n,vec2 uv,vec4 q,out float la){ float e=cale((uMonte[int(q.x)]*(1.+uPas)-q.y)/uPas); la=step(1e-4,e)*step(.004,uPlein[int(q.x)]); if(q.y<=0.){ e=step(.0005,uMonte[int(q.x)]); la*=e; } if(q.w>4.5&&q.w<5.5) p-=n*uv.x*(1.-e); else p.z+=(1.-e)*uVol; p.z+=uDec[int(q.x)]; p.xy+=uVent*pow(max(p.z,0.)/9.,1.5); return p; }`;
  const VS = COMMUN + `
in vec3 p,n; in vec2 uv; in vec4 q; out vec3 vP,vN,vL; out float vH; out vec2 vT; flat out vec4 vQ; out vec3 vS;
void main(){ float la; vec3 w=place(p,n,uv,q,la); vL=p; vH=w.z; vec4 m=uM*vec4(w,1.); vP=m.xyz; vN=normalize(mat3(uM)*n); vT=uv; vQ=q; vec4 s=uO*m; vS=s.xyz*.5+.5; gl_Position=la>0.?uV*m:vec4(2.,2.,2.,1.); }`;
  const VO = COMMUN + `
in vec3 p,n; in vec2 uv; in vec4 q; flat out vec2 vQ; out float vZ;
void main(){ float la; vec3 w=place(p,n,uv,q,la); vQ=q.xy; vZ=w.z; gl_Position=la>0.&&int(q.x)!=6?uO*uM*vec4(w,1.):vec4(2.,2.,2.,1.); }`;
  const FO = `#version 300 es
precision highp float; uniform float uPlein[${COUCHES}]; uniform vec2 uTr; flat in vec2 vQ; in float vZ; void main(){ if(uPlein[int(vQ.x)]<.5||vZ<uTr.x||vZ>uTr.y) discard; }`;
  const FS = `#version 300 es
precision highp float; precision highp int;
in vec3 vP,vN,vL; in float vH; in vec2 vT; flat in vec4 vQ; in vec3 vS; out vec4 s;
uniform sampler2D tA,tB,tC,tN; uniform highp sampler2D tZ; uniform vec3 uSol,uOeil; uniform float uSolE,uCiel,uReb,uNuit,uNoir,uEcl,uRang,uPlein[${COUCHES}],uOT,uPen,uExpo,uSolA,uAO,uFlux,uFluxA; uniform vec2 uTr; uniform int uSolo; uniform vec4 uBord; uniform vec3 uLampe;
float bruit(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
const vec2 D[16]=vec2[16](vec2(-.942,-.399),vec2(.945,-.769),vec2(-.094,-.929),vec2(.345,.294),vec2(-.915,.457),vec2(-.815,-.879),vec2(-.382,.277),vec2(.974,.756),vec2(.443,-.975),vec2(.537,-.473),vec2(-.265,-.418),vec2(.791,.191),vec2(-.242,.997),vec2(-.814,.914),vec2(.199,.786),vec2(.143,-.141));
float ombre(vec3 n){
  float nl=dot(n,uSol); if(nl<=0.) return 0.; vec3 c=vS; if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.) return 1.;
  float a=bruit(gl_FragCoord.xy)*6.2831853; mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a)); float b=.0006+.0011*(1.-nl),z=0.,k=0.;
  for(int i=0;i<10;i++){ float d=texture(tZ,c.xy+r*D[i]*uPen*5.).r; if(d<c.z-b){ z+=d; k+=1.; } }
  if(k<.5) return 1.; float l=clamp((c.z-z/k)*uPen*62.,max(uPen*.32,uOT*1.25),uPen*5.),o=0.;
  float e=c.z-b-l*.35; for(int i=0;i<16;i++){ o+=step(e,texture(tZ,c.xy+r*D[i]*l).r); o+=step(e,texture(tZ,c.xy+r*D[i].yx*l*.62).r); } return o/32.;
}
vec3 srgb(vec3 c){ c=clamp(c,0.,1.); return mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); }
void main(){
  int co=int(vQ.x); vec3 n=normalize(vN); if(co!=6){ if(vH<uTr.x||vH>uTr.y) discard; if(!gl_FrontFacing&&uTr.y<90.&&vQ.w<4.5){ s=vec4(vec3(uNoir*.9),1.); return; } } if(!gl_FrontFacing&&(vQ.w<4.5||vQ.w>5.5)) n=-n;
  float o=ombre(n),nl=max(dot(n,uSol),0.);
  if(co==6){                                              // le sol : sur la page blanche il ne garde que l'ombre, sur la page noire il ne garde que la lumière
    float A=uSolo==2?1.:mix(1.,mix(texture(tA,vT).r,texture(tC,vT).r,uEcl),uAO); if(uSolo==1) o=1.; float r=(uCiel*A+uSolE*nl*o+uReb*.12)/(uCiel+uSolE*nl+uReb*.12); vec2 g=min(vL.xy-uBord.xy,uBord.zw-vL.xy)/(uBord.zw-uBord.xy); float f=smoothstep(0.,.16,min(g.x,g.y));
    float a=(1.-srgb(vec3(r)).r)*f*uPlein[6]*uSolA; vec2 e=vP.xy-uLampe.xy; vec3 l=vec3(0); if(uSolo!=1) l+=.20*nl*o*uSolE*exp(-dot(e,e)/(uLampe.z*uLampe.z)); if(uSolo!=2) l+=uNuit*vec3(1.,.74,.46)*texture(tN,vT).r*texture(tN,vT).r*1.5; l*=f*uPlein[6];
    vec3 cl=srgb(l)+(bruit(gl_FragCoord.xy+7.)-.5)*.012*step(.0004,l.x); s=vec4(max(cl,0.)*uNoir,a*(1.-uNoir)); return; }
  float A,B; if(vQ.w>4.5){ A=vQ.w>5.5?.70+.24*n.z-.10*(1.-smoothstep(0.,1.2,vL.z))*step(vQ.w,7.5):.62+.30*n.z; B=vQ.w>5.5?.34:.10; } else { A=mix(texture(tA,vT).r,texture(tC,vT).r,uEcl); B=texture(tB,vT).r*.5; if(vQ.w>2.&&uTr.y<90.) A=mix(A,max(A,.74+.12*n.z),smoothstep(4.2,1.4,uTr.y-vH)); }
  float alb=.90; if(vQ.w>.5&&vQ.w<1.5&&abs(n.z)<.7){ float z=vL.z/uRang,w=fwidth(z),d=abs(fract(z)-.5); alb*=1.-.26*(1.-smoothstep(0.,w*1.1+.012,.5-d))*smoothstep(.55,.2,w); }
  if(vQ.w>4.5&&vQ.w<5.5) alb=.80; float E=alb*(uCiel*A+uSolE*(nl*o+uReb*B)); float e=E*uExpo; if(e>.7) e=.7+.42*(1.-exp((.7-e)/.42)); vec3 c=vec3(e);     // une façade en plein soleil reste un peu moins blanche que la page : sa silhouette se lit
  if(uNuit>0.){ if(vQ.w>2.9&&vQ.w<3.1) c+=uNuit*vec3(1.,.76,.47)*(.55+.75*A); else if(vQ.w<4.5){ float k=texture(tN,vT).r; c+=uNuit*vec3(1.,.72,.43)*k*k*2.6*alb; } }
  c=min(c,c*.5+.46*(1.-exp(-c*2.4))); vec3 h=srgb(c)+(bruit(gl_FragCoord.xy+3.)-.5)*.008; if(vQ.w>5.5){                                             // le chantier : joints des blocs, efforts dans les barres, acier noir
    if(vQ.w>7.5) h=mix(h*.16,vec3(.92),uNoir*.5); else if(vQ.w<6.5){ vec2 k=min(vT,1.-vT)/max(fwidth(vT),1e-5); h*=1.-.2*(1.-smoothstep(.35,1.25,min(k.x,k.y))); }
    else if(uFluxA>0.){ float k=clamp(vT.x/9.5,0.,1.),x=abs(vT.y-.5)*2.,y=fract(vT.x*.62-uFlux)+x*x*.10,l=mix(.22,.74,k),w=fwidth(vT.x*.62)*1.2+.004,b=mix(.42,.86,k),f=fwidth(vT.y)*2.+.01; h=mix(h,vec3(0),uFluxA*step(-50.,vT.x)*smoothstep(0.,w,y-.02)*(1.-smoothstep(l-w,l,y))*(1.-smoothstep(b-f,b+f*.2,x))); } }
  s=vec4(h,1.);
}`;
  const VT = COMMUN + `
in vec3 a,b; in vec4 q; uniform vec2 uT; uniform float uEp,uTrace; uniform vec4 uBornes; out float vA; out float vZ; flat out float vC;
void main(){ float la; vec3 A=place(a,vec3(0),vec2(0),vec4(q.xyz,0.),la),B=place(b,vec3(0),vec2(0),vec4(q.xyz,0.),la); float tt=clamp(uTrace*1.7-.7*fract(sin(dot(a.xy+b.yx*1.7+a.z*3.1,vec2(12.9898,78.233)))*43758.5453),0.,1.); tt=1.-pow(1.-tt,3.); if(tt<=0.) la=0.; B=mix(A,B,tt); vec4 P=uV*uM*vec4(A,1.),Q=uV*uM*vec4(B,1.); vec2 i=vec2(gl_VertexID&1,gl_VertexID>>1); vC=q.x;
  vec2 d=(Q.xy/Q.w-P.xy/P.w)*uT; float l=length(d); d=l>1e-4?d/l:vec2(1,0); vec2 k=vec2(-d.y,d.x); vec4 R=i.x<.5?P:Q; R.xy+=(k*(i.y*2.-1.)+d*(i.x*2.-1.)*.5)*uEp*q.w/uT*R.w; R.z-=.0006*R.w; vZ=i.x<.5?A.z:B.z; gl_Position=P.w>0.&&Q.w>0.&&tt>0.?R:vec4(2.,2.,2.,1.); float X=(uM*vec4(i.x<.5?A:B,1.)).x; vA=smoothstep(uBornes.x,uBornes.y,X)*(1.-smoothstep(uBornes.z,uBornes.w,X)); }`;
  const FT = `#version 300 es
precision highp float; uniform float uTrait[${COUCHES}]; uniform float uNoir; uniform vec2 uTr; flat in float vC; in float vA,vZ; out vec4 s; void main(){ float a=uTrait[int(vC)]*vA; if(a<.01||vZ<uTr.x-.01||vZ>uTr.y+.01) discard; s=vec4(vec3(uNoir)*a,a); }`;

  /* ---------- Matrices ---------- */
  const fois = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + l] * b[c * 4 + k]; r[c * 4 + l] = s; } return r; };
  const regarde = (o, d, u) => { const z = mul(unit(d), -1), x = unit(cross(u, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, o), -dot(y, o), -dot(z, o), 1]); };

  function Maquette() {
    const k = this.c = document.createElement('canvas'); k.className = 'maquette'; k.setAttribute('aria-hidden', 'true');
    const gl = this.gl = k.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance' }); this.sale = true; this.l = this.h = 0; this.objets = []; this.lots = {};
    this.cam = { cible: [0, 0, 0], az: -30, el: 20, d: 60, f: 3, dx: 0, dy: 0 }; this.lum = {};
    if (!gl) return; k.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.gl = null; });
    const nu = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return q; };
    const lance = (v, f, a) => { const p = gl.createProgram(), V = nu(gl.VERTEX_SHADER, v), F = nu(gl.FRAGMENT_SHADER, f); gl.attachShader(p, V); gl.attachShader(p, F); a.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); return { p, V, F }; };
    const finit = ({ p, V, F }) => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error([gl.getShaderInfoLog(V), gl.getShaderInfoLog(F), gl.getProgramInfoLog(p)].join(' ')); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i).name; u[q.replace('[0]', '')] = gl.getUniformLocation(p, q); } return { p, u }; };
    // les trois programmes se préparent en parallèle : on ne demande le résultat qu'une fois qu'ils sont finis
    const L3 = [lance(VS, FS, ['p', 'n', 'uv', 'q']), lance(VO, FO, ['p', 'n', 'uv', 'q']), lance(VT, FT, ['a', 'b', 'q'])], par = gl.getExtension('KHR_parallel_shader_compile');
    this.pret = (async () => { for (let i = 0; par && i < 250 && L3.some((q) => !gl.getProgramParameter(q.p, par.COMPLETION_STATUS_KHR)); i++) await new Promise((r) => setTimeout(r, 12)); [this.pS, this.pO, this.pT] = L3.map(finit); })();
    this.ot = /Mobi|Android/i.test(navigator.userAgent) ? 1536 : 2048; this.to = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.to); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.ot, this.ot);
    this.fo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.to, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    // la comparaison des profondeurs est écrite dans le programme : celle de la carte graphique ne répond pas dans Safari sur iPhone
    gl.bindTexture(gl.TEXTURE_2D, this.to); [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); this.blanc = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.blanc); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([225, 225, 225, 255])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }
  // charge(nom, souffle) : formes et lumière d'une maquette, une seule fois ; souffle = attente entre deux morceaux, pour ne pas gêner une animation
  Maquette.prototype.charge = function (nom, souffle) {
    if (this.lots[nom]) return this.lots[nom].pret; const gl = this.gl, L = this.lots[nom] = {}; if (!gl) return (L.pret = Promise.resolve(false));
    const tampon = (cible, d) => { const b = gl.createBuffer(); gl.bindBuffer(cible, b); gl.bufferData(cible, d, gl.STATIC_DRAW); return b; };
    const formes = (m) => {
      L.m = m; L.va = gl.createVertexArray(); gl.bindVertexArray(L.va); tampon(gl.ARRAY_BUFFER, m.v); [[3, 0], [3, 12], [2, 24], [4, 32]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, o); }); tampon(gl.ELEMENT_ARRAY_BUFFER, m.ix);
      L.vt = gl.createVertexArray(); gl.bindVertexArray(L.vt); tampon(gl.ARRAY_BUFFER, m.traits); [[3, 0], [3, 12], [4, 24]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null); L.nt = m.traits.length / 10;
    };
    const S = (G.LUMIERES || {})[nom] || {}, tex = async (src) => { if (!src) return this.blanc; const i = new Image(); i.src = src; await i.decode(); if (!this.gl) return null; const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    const quatre = [S.ciel, S.rebond, S.eclate, S.nuit], lit = !S.ciel ? () => Promise.resolve(quatre.map(() => this.blanc)) : souffle ? async () => { const r = []; for (const q of quatre) { await souffle(); r.push(await tex(q)); } return r; } : () => Promise.all(quatre.map(tex));
    return (L.pret = calcule(nom).then((m) => { if (!this.gl) return null; formes(m); return lit(); }).then((t) => { if (!t) return false; if (!S.eclate) t[2] = t[0]; L.t = t; this.sale = true; return true; }, () => { if (!L.m) return false; L.t = [this.blanc, this.blanc, this.blanc, this.blanc]; this.sale = true; return true; }));
  };
  // un premier dessin minuscule, hors de la page : la carte graphique prépare ses programmes avant qu'on en ait besoin
  Maquette.prototype.chauffe = function () {
    if (!this.gl || this.l || this.chaud) return; this.chaud = true; this.cadre(8, 8, 1);
    this.vues = [{ x: 0, y: 0, l: 8, h: 8, objets: Object.keys(this.lots).map((m) => ({ m, trait: new Float32Array(COUCHES).fill(.5) })), lum: { plaine: [-9, -9, 9, 9] } }]; this.peint(); this.vues = null; this.l = this.h = 0; this.sale = true;
  };
  Maquette.prototype.cadre = function (l, h, max) { const r = Math.min(max || 2, G.devicePixelRatio || 1), w = Math.round(l * r), k = Math.round(h * r); this.l = l; this.h = h; this.r = r; if (this.c.width !== w || this.c.height !== k) { this.c.width = w; this.c.height = k; } this.sale = true; };
  // la lumière du jour : une page ne donne que ce qu'elle veut changer
  const JOUR = { az: 150, el: 36, soleil: .98, ciel: .23, rebond: 1, nuit: 0, noir: 0, expo: 1.06, lampe: [0, 0, 1e4] };
  // place et direction de l'œil ; dx, dy décalent l'image, en parts de l'écran
  Maquette.prototype.vue = function (cam, forme) {
    const c = cam || this.cam, a = c.az * Math.PI / 180, e = c.el * Math.PI / 180, d = [Math.sin(-a) * Math.cos(e), Math.cos(a) * Math.cos(e), -Math.sin(e)], o = sub(c.cible, mul(d, c.d)), n = Math.max(1, c.d - Math.min(90, c.d * .62)), q = c.d + 170, r = forme || this.l / this.h;
    const P = new Float32Array([c.f / r, 0, 0, 0, 0, c.f, 0, 0, -(c.dx || 0) * 2, (c.dy || 0) * 2, -(q + n) / (q - n), -1, 0, 0, -2 * q * n / (q - n), 0]); this.oeil = o; return (this.mv = fois(P, regarde(o, d, [0, 0, 1])));
  };
  Maquette.prototype.projette = function (p) { const m = this.vue(), x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(x / w * .5 + .5) * this.l, (.5 - y / w * .5) * this.h]; };
  const matrice = (o) => { const a = (o.rot || 0) * Math.PI / 180, e = o.ech || 1, c = Math.cos(a) * e, s = Math.sin(a) * e, q = o.pivot || [0, 0, 0]; return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, e, 0, (o.x || 0) - c * q[0] + s * q[1], (o.y || 0) - s * q[0] - c * q[1], (o.z || 0) - e * q[2], 1]); };
  // vues : une ou plusieurs parties de l'image, avec chacune son œil, ses maquettes et sa lumière
  Maquette.prototype.peint = function () {
    const gl = this.gl; if (!gl || !this.l || !this.sale) return; this.sale = false; const vues = this.vues || [{ x: 0, y: 0, l: this.l, h: this.h, cam: this.cam, objets: this.objets, lum: this.lum }];
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.SCISSOR_TEST); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); vues.forEach((v) => this.montre(v));
  };
  const calme = [0, 0], entier = [-99, 99], partout = [-1e4, -9999, 9999, 1e4], zero = new Float32Array(COUCHES), tout = new Float32Array(COUCHES).fill(1), base = Float32Array.from([1, 1, 1, 1, 1, 0, 1, 1]);
  Maquette.prototype.montre = function (vu) {
    const gl = this.gl, L = vu.objets.filter((o) => this.lots[o.m] && this.lots[o.m].t && o.la !== false), s = Object.assign({}, JOUR, this.lum, vu.lum), r = this.r, X = Math.round(vu.x * r), Y = Math.round(this.c.height - (vu.y + vu.h) * r), W = Math.round(vu.l * r), H = Math.round(vu.h * r);
    if (!L.length || W < 2 || H < 2) return; const a = s.az * Math.PI / 180, e = s.el * Math.PI / 180, S = [Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), Math.sin(e)], V = this.vue(vu.cam, vu.l / vu.h);
    // la carte d'ombre couvre tout ce qui est montré
    const b = L.map((o) => { const m = this.lots[o.m].m, M = matrice(o), p = m.centre, k = o.ech || 1, z = (o.haut || 0) / 2; return { c: [M[0] * p[0] + M[4] * p[1] + M[12], M[1] * p[0] + M[5] * p[1] + M[13], k * (p[2] + z) + (o.z || 0)], r: (m.rayon + z) * k }; }), c0 = mul(b.reduce((q, x) => add(q, x.c), [0, 0, 0]), 1 / b.length), R = Math.max(...b.map((x) => len(sub(x.c, c0)) + x.r)) * 1.02, D = R * 3;
    const O2 = fois(new Float32Array([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / (R * 2), 0, 0, 0, -D / (R * 2), 1]), regarde(add(c0, mul(S, D)), mul(S, -1), Math.abs(S[2]) > .99 ? [0, 1, 0] : [0, 0, 1]));
    const com = (p, o, plein) => { gl.uniformMatrix4fv(p.u.uV, false, V); gl.uniformMatrix4fv(p.u.uM, false, matrice(o)); gl.uniformMatrix4fv(p.u.uO, false, O2); gl.uniform1fv(p.u.uDec, o.dec || zero); gl.uniform1fv(p.u.uPlein, plein || o.plein || base); gl.uniform1fv(p.u.uMonte, o.monte == null ? tout : typeof o.monte === 'number' ? new Float32Array(COUCHES).fill(o.monte) : o.monte); gl.uniform1f(p.u.uVol, o.vol == null ? 7 : o.vol); gl.uniform1f(p.u.uPas, o.pas || .3); gl.uniform2fv(p.u.uVent, o.vent || calme); gl.uniform2fv(p.u.uTr, o.tranche || entier); };
    const lumiere = (o) => { const q = this.lots[o.m]; gl.uniform1f(u.uEcl, o.eclate || 0); gl.uniform1f(u.uAO, o.contact == null ? 1 : o.contact); gl.uniform1f(u.uFlux, o.flux || 0); gl.uniform1f(u.uFluxA, o.efforts || 0); gl.uniform1f(u.uRang, o.m === 'maison' ? .3 : .62); gl.uniform4fv(u.uBord, q.m.sol); q.t.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.bindVertexArray(q.va); };
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fo); gl.viewport(0, 0, this.ot, this.ot); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.pO.p); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.2, 2);
    L.forEach((o) => { com(this.pO, o); gl.bindVertexArray(this.lots[o.m].va); gl.drawElements(gl.TRIANGLES, this.lots[o.m].m.n, gl.UNSIGNED_INT, 0); });
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(X, Y, W, H); gl.enable(gl.SCISSOR_TEST); gl.scissor(X, Y, W, H);
    const p = this.pS, u = p.u; gl.useProgram(p.p); [[u.tA, 0], [u.tB, 1], [u.tC, 2], [u.tN, 3], [u.tZ, 4]].forEach(([l, i]) => gl.uniform1i(l, i));
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.to); gl.uniform1f(u.uOT, 1 / this.ot);
    gl.uniform3fv(u.uSol, S); gl.uniform1f(u.uSolE, s.soleil); gl.uniform1f(u.uCiel, s.ciel); gl.uniform1f(u.uReb, s.rebond); gl.uniform1f(u.uNuit, s.nuit); gl.uniform1f(u.uNoir, s.noir); gl.uniform1f(u.uExpo, s.expo); gl.uniform1f(u.uPen, (s.flou || .11) / R); gl.uniform1f(u.uSolA, s.ombre == null ? 1 : s.ombre); gl.uniform3fv(u.uLampe, s.lampe);
    L.forEach((o) => { com(p, o); lumiere(o); gl.drawElements(gl.TRIANGLES, this.lots[o.m].m.n, gl.UNSIGNED_INT, 0); });
    const tr = L.filter((o) => o.trait && o.trait.some((x) => x > .01));
    if (tr.length) {
      gl.colorMask(false, false, false, false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1); tr.forEach((o) => { com(p, o, o.trait); lumiere(o); gl.drawElements(gl.TRIANGLES, this.lots[o.m].m.n, gl.UNSIGNED_INT, 0); }); gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true);
      const t = this.pT; gl.useProgram(t.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform2f(t.u.uT, W, H); gl.uniform1f(t.u.uNoir, s.noir); tr.forEach((o) => { const q = this.lots[o.m]; com(t, o, o.trait); gl.uniform1fv(t.u.uTrait, o.trait); gl.uniform1f(t.u.uEp, (o.ep || 1.5) * r); gl.uniform1f(t.u.uTrace, o.trace == null ? 1 : o.trace); gl.uniform4fv(t.u.uBornes, o.bornes || partout); gl.bindVertexArray(q.vt); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, q.nt); }); gl.useProgram(p.p);
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1i(u.uSolo, s.plaine ? 1 : 0);
    L.forEach((o) => { if ((o.plein && o.plein[6] <= 0) || !this.lots[o.m].m.ns) return; com(p, o); lumiere(o); gl.drawElements(gl.TRIANGLES, this.lots[o.m].m.ns, gl.UNSIGNED_INT, this.lots[o.m].m.n * 4); });
    if (s.plaine) { const [x0, y0, x1, y1] = s.plaine, w = this.sol4 || (this.sol4 = gl.createBuffer()); if (!this.vs4) { this.vs4 = gl.createVertexArray(); gl.bindVertexArray(this.vs4); gl.bindBuffer(gl.ARRAY_BUFFER, w); [[3, 0], [3, 12], [2, 24], [4, 32]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, o); }); } gl.bindVertexArray(this.vs4); gl.bindBuffer(gl.ARRAY_BUFFER, w); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([[x0, y0], [x1, y0], [x0, y1], [x1, y1]].flatMap((q) => [q[0], q[1], 0, 0, 0, 1, 0, 0, 6, 0, 0, 0])), gl.DYNAMIC_DRAW); com(p, {}, tout); gl.uniform1i(u.uSolo, 2); gl.uniform4f(u.uBord, x0, y0, x1, y1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, null); gl.disable(gl.SCISSOR_TEST);
  };
  Maquette.maille = maille; G.Maquette = Maquette;
})(window);
