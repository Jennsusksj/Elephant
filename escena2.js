// Escena 3D hecha de letras. Todo se mueve con B: cuántos "tum" han pasado.
{
const CH = 'abcdefghijklmnopqrstuvwxyz*01=+()', GI = c => CH.indexOf(c), GW = 48, GH = 60;
const {sin, cos, PI, hypot, exp, max, min, round, floor, abs, sqrt} = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), suave = x => (x = clamp(x), x * x * (3 - 2 * x));
const mod = (a, b) => ((a % b) + b) % b;
let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nor = a => mul(a, 1 / (hypot(...a) || 1));

// ---------- la caminata
const ZANCADA = 1, APOYO = 0.6;
const golpe = (b, cada = 1) => exp(-mod(b, cada) / cada * 5);      // 1 justo en el tum, y se apaga
function pie(c, fase) {                                            // c = ciclos (dos pasos)
  const p = mod(c + fase, 1), a = ZANCADA * APOYO / 2;
  if (p < APOYO)                                                   // apoyado: quieto en el piso
    return [a - ZANCADA * p, 0, .38 * (1 - suave(p / .07)) - .75 * suave((p - .4) / .2)];
  const s = (p - APOYO) / (1 - APOYO), m = -ZANCADA * (1 - APOYO); // en el aire: vuelve adelante
  return [-a + 2 * a * s * s * (3 - 2 * s) + m * (s - 3 * s * s + 2 * s ** 3),
          .13 * sin(PI * s) ** 1.3, -.75 + 1.13 * suave(s * 1.15)];
}
function doblar(a, b, l1, l2, polo) {                              // rodillas y codos
  let d = add(b, a, -1); const r = min(hypot(...d), (l1 + l2) * .999); d = nor(d);
  const k = (r * r + l1 * l1 - l2 * l2) / (2 * r), h = sqrt(max(l1 * l1 - k * k, 0)), n = nor(add(polo, d, -dot(polo, d)));
  return [add(add(a, d, k), n, h), add(a, d, r)];
}

// ---------- cuerpos: anillos de letras
const FINO = .5;                       // tamaño de la letra en los cuerpos (más chico = más definido)
const S = {camisa: 0, pant: 1, pelo: 2, piel: 3, zap: 4, suela: 5, aro: 6, l1: 7, l2: 8, boca: 9};
function anillos(out, hueso, prof, col, w, {cu = .036, cv = .044, c = [0, 0, 0]} = {}) {
  cu *= FINO; cv *= FINO; const L = [0]; prof.slice(1).forEach((q, i) => L.push(L[i] + hypot(q[0] - prof[i][0], hypot(q[1] - prof[i][1], q[2] - prof[i][2]) / 1.41)));
  const T = L.at(-1), m = max(3, round(T / cv));
  const f = s => { s = clamp(s, 0, T); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const k = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return prof[i].map((v, j) => prof[i - 1][j] + (v - prof[i - 1][j]) * k); };
  let q = 0;
  for (let i = 0; i < m; i++) {
    const s = (i + .5) / m * T, [y, a, b] = f(s), e = f(s + .01), g = f(s - .01), d = e.map((v, j) => v - g[j]);
    const per = 2 * PI * sqrt((a * a + b * b) / 2), n = max(5, round(per / cu));
    for (let j = 0; j < n; j++, q++) {
      const t = (j + .5 * (i % 2)) / n * 2 * PI, C = cos(t), Z = sin(t), P = [a * C, y, b * Z], ts = nor([d[1] * C, d[0], d[2] * Z]);
      let N = nor(cruz([-a * Z, 0, b * C], ts)); if (N[0] * C * b + N[2] * Z * a + N[1] * (s < T / 2 ? -1 : 1) * 1e-3 < 0) N = mul(N, -1);
      const k = [].concat(typeof col === 'function' ? col(P) : col);
      out.push(...add(P, c), ...N, ...mul(ts, -1), k[0], k[1] ?? k[0], k[2] ?? 0, .9 + rnd() * .18, per / n * .53, T / m * .54, GI(w[w.length - 1 - q % w.length]), hueso);
    }
  }
}
const bola = (o, h, c, r, col, w, k = 11, op = {}) => anillos(o, h, [...Array(k)].map((_, i) => { const t = PI * i / (k - 1); return [-r[1] * cos(t), r[0] * sin(t), r[2] * sin(t)]; }), col, w, {...op, c});
function disco(o, h, c, n, r, a, b, cel, w) {
  n = nor(n); const u = nor(cruz([0, -1, 0], n)), v = cruz(n, u); let q = 0;
  for (let y = -r; y <= r + 1e-6; y += cel) for (let x = -r; x <= r + 1e-6; x += cel) if (x * x + y * y <= r * r * 1.02)
    o.push(...add(add(c, u, x), v, y), ...n, ...mul(v, -1), a, b, (y / (r || 1) + 1) / 2, 1, cel * .55, cel * .55, GI(w[q++ % w.length]), h);
}
// huesos: 0 torso 1 cuello 2 cabeza 3-4 brazo 5-6 antebrazo 7-8 mano 9-10 muslo 11-12 pierna 13-14 zapato
function cuerpo(o, b, largo, barba, gafas) {
  const ci = largo ? .92 : 1.12, A = (h, p, c, w, op) => anillos(o, b + h, p, c, w, op), fino = {cu: .03, cv: .034};
  A(0, [[0, .02, .03], [.012, .06, .12], [.05, .095, .185], [.12, .11, .2], [.3, .1, .15 * ci], [.46, .13, .182], [.56, .14, .2], [.58, .02, .03]], S.camisa, 'tumtum');
  A(1, [[0, .048, .05], [.14, .05, .052]], S.piel, 'yo');
  const pelos = ([x, y, z]) => barba && ((y > .108 && x > -.02) || (y > .035 && x > -.015 && abs(z) > .085) || (y > .042 && y < .066 && x > .1 && abs(z) < .06) || (y > -.04 && x > -.015 && x < .045 && abs(z) > .1)); // barba y patillas
  bola(o, b + 2, [0, 0, 0], [.14, .165, .135], P => pelos(P) ? [S.piel, S.pelo, .56] : S.piel, 'tucara', 15, {cu: .025, cv: .025});
  bola(o, b + 2, [.15, .02, 0], [.024, .026, .022], S.piel, 'o', 7, {cu: .02, cv: .02});
  for (const s of [-1, 1]) {
    const n = [1, 0, .38 * s], c = [.137, -.022, .062 * s], ojo = [.14, -.02, .056 * s];
    disco(o, b + 2, ojo, n, .021, S.l2, S.l2, .0105, 'o'); disco(o, b + 2, add(ojo, [.005, 0, .003 * s]), n, .012, S.aro, S.aro, .0085, 'o');
    for (let i = -2; i < 3; i++) disco(o, b + 2, [.136 - .003 * i * i * .5, -.062 + abs(i + s * .6) * .003, .056 * s + i * .011], n, 0, S.pelo, S.pelo, .013, 'o');   // cejas
    if (gafas) {                                                    // marco transparente: se ven los ojos
      for (let i = 0; i < 22; i++) { const t = i / 22 * 2 * PI, u = nor(cruz([0, -1, 0], nor(n))); disco(o, b + 2, add(add(add(c, [.012, 0, 0]), u, cos(t) * .052), [0, 1, 0], sin(t) * .046), n, 0, S.l1, S.l1, .0165, '0'); }
      for (let i = 0; i < 7; i++) disco(o, b + 2, [.12 - i * .021, -.03, (.112 + min(i, 3) * .011) * s], [.1, 0, s], 0, S.l1, S.l1, .0165, '0');
    }
  }
  if (gafas) for (const z of [-.006, .006]) disco(o, b + 2, [.166, -.03, z], [1, 0, 0], 0, S.l1, S.l1, .0165, '0');
  for (let i = -3; i < 4; i++) { const a = i / 3; disco(o, b + 2, [.125 - .012 * a * a, .083 - .018 * a * a, .045 * a], [1, .35, .35 * a], .0095, S.boca, S.boca, .012, 'o'); }
  if (largo) {                                                      // lacio, un poquito más abajo de los hombros
    bola(o, b + 2, [-.028, -.055, 0], [.15, .145, .158], S.pelo, 'pelo', 13, fino);
    A(2, [[-.12, .03, .05], [-.05, .085, .158], [.1, .088, .172], [.24, .09, .18], [.325, .09, .182], [.335, .01, .02]], S.pelo, 'lacio', {c: [-.075, 0, 0]});
    for (const s of [-1, 1]) {
      A(2, [[-.13, .012, .012], [-.08, .04, .022], [.1, .042, .022], [.318, .046, .024], [.325, .004, .004]], S.pelo, 'lacio', {c: [-.022, 0, .15 * s]});
      disco(o, b + 2, [.02, .07, .178 * s], [0, 0, s], 0, S.l2, S.l2, .014, 'o');
      for (let i = 0; i < 16; i++) { const t = i / 16 * 2 * PI; disco(o, b + 2, [.045 + sin(t) * .034, .105 + cos(t) * .038, .176 * s], [.35, 0, s], 0, S.l2, S.l2, .0135, '0'); }   // candongas
    }
  } else {                                                          // corto, rebajado a los lados
    bola(o, b + 2, [-.026, -.088, 0], [.146, .118, .141], S.pelo, 'pelo', 13, fino); bola(o, b + 2, [-.052, -.005, 0], [.105, .125, .122], S.pelo, 'pelo', 13, fino);   // nuca
    for (const [c, r] of [[[.06, -.165, .035], .06], [[.06, -.165, -.04], .06], [[0, -.175, 0], .085]]) bola(o, b + 2, c, [r, r * .75, r], S.pelo, 'pelo', 9, fino);
  }
  for (const i of [0, 1]) {
    A(3 + i, [[-.045, .01, .01], [-.03, .045, .045], [0, .058, .058], [.27, .047, .047], [.3, .01, .01]], S.camisa, 'brazo');
    A(5 + i, [[-.03, .01, .01], [0, .047, .047], [.13, .045, .045], [.135, .036, .036], [.24, .03, .03]], P => P[1] < .133 ? S.camisa : S.piel, 'mano');
    bola(o, b + 7 + i, [0, .02, 0], [.042, .055, .034], S.piel, 'mano', 8, {cu: .025, cv: .028});
    A(9 + i, [[-.08, .02, .02], [-.05, .075, .075], [.02, .095, .09], [.4, .066, .066], [.43, .02, .02]], S.pant, 'despacio');
    A(11 + i, [[-.05, .02, .02], [-.01, .064, .064], [.15, .062, .062], [.3, .088, .08], [.385, .118, .1]], S.pant, 'tum');
    bola(o, b + 13 + i, [.05, .035, 0], [.135, .05, .055], P => P[1] > .02 ? S.suela : S.zap, 'paso', 11, {cu: .028, cv: .026});
  }
}
const PER = [[1, -.34], [.93, .34]];      // tamaño y carril de cada persona
function pose(M, b0, sc, z0, B, k) {
  const ella = z0 > 0, vaiven = sin(PI * B + (ella ? .5 : 0));       // de un lado al otro con cada tum
  const c = B / (2 * k), g = golpe(B, k), w = 2 * PI * c;
  const hueso = (i, a, ax, fw = [1, 0, 0]) => {
    const d = nor(ax), X = nor(add(fw, d, -dot(fw, d))); let Z = cruz(d, X); if (Z[2] < 0) Z = mul(Z, -1);
    M.set([...mul(X, sc), 0, ...mul(d, sc), 0, ...mul(Z, sc), 0, a[0] * sc, a[1] * sc, a[2] * sc + z0, 1], (b0 + i) * 16);
  };
  const sw = sin(w + .4), pel = [0, .87 - .02 * cos(2 * PI * B / k) - .018 * g - .016 * golpe(B), .022 * sw + .014 * vaiven], an = .05 - .035 * g;
  const up = nor([-sin(an) * .9, cos(an), -.035 * sw]), tw = .13 * cos(w), fw = [cos(tw), 0, sin(tw)], top = add(pel, up, .5);
  hueso(0, top, mul(up, -1), fw); let lado = cruz(fw, up); if (lado[2] < 0) lado = mul(lado, -1);
  const na = (ella ? .2 : .27) * golpe(B), hu = nor([sin(na) + up[0], cos(na), up[2] + (ella ? .13 : .08) * vaiven]);
  hueso(1, add(top, up, .09), mul(up, -1)); const fm = mod(B / 24 + (ella ? .35 : 0), 1), mira = (.05 + .8 * suave(fm / .05) * (1 - suave((fm - .5) / .05))) * (ella ? -1 : 1);   // se voltean a mirarse
  hueso(2, add(add(top, up, .07), hu, .165), mul(hu, -1), [cos(mira), 0, sin(mira)]);
  [[1, 0], [-1, .5]].forEach(([s, ph], i) => {
    const [x, y, gi] = pie(c, ph), C = cos(gi), Z = sin(gi), pv = gi > 0 ? -.06 : .13, rel = [-pv, .085], hip = add(pel, [0, 0, .088 * s]);
    let to = [x + pv + rel[0] * C - rel[1] * Z, y + rel[0] * Z + rel[1] * C, .088 * s], ro; [ro, to] = doblar(hip, to, .41, .41, [1, 0, .05 * s]);
    hueso(9 + i, hip, add(ro, hip, -1)); hueso(11 + i, ro, add(to, ro, -1)); hueso(13 + i, to, [Z, -C, 0], [C, Z, 0]);
    const sh = add(add(top, up, -.075), lado, .2 * s); let ha, co;
    const q = -.6 * cos(2 * PI * (c + ph) - .25), lib = add(sh, [.17 + sin(q) * .26, -.33 + .07 * golpe(B) + .1 * max(0, sin(q)), .05 * s]);   // brazos sueltos
    const f = mod(B / 32 + (ella ? .5 : 0), 1), sube = s === (ella ? 1 : -1) ? suave(f / .06) * (1 - suave((f - .3) / .06)) : 0;                    // a ratos levantan la mano
    ha = lib.map((v, j) => v + (sh[j] + [ella ? .02 : .24, .4 + .05 * golpe(B), (ella ? .27 : .1) * s + .07 * vaiven][j] - v) * sube);
    [co, ha] = doblar(sh, ha, .27, .25, [-1 + 1.2 * sube, -.15 - .3 * sube, (.3 + .7 * sube) * s]); const da = add(ha, co, -1);
    hueso(3 + i, sh, add(co, sh, -1)); hueso(5 + i, co, da); hueso(7 + i, ha, da);
  });
}

// ---------- elefante de estrellas, camina al mismo paso
const EC = {a: [1, .31, .56], b: [1, .64, .24], c: [1, .94, .81], d: [.69, .31, .88]};
function trazos(B, k) {
  const g = golpe(B), n = 1.6 * g, c = B / (2 * k), tr = sin(2 * PI * c), bob = .8 * golpe(B, k);
  const h = (x, y) => [x + n * .25, y + n], t = (x, y, q) => [x + n * .3 + tr * 2.6 * q, y + n * (1 - q * .4)];
  const pata = (x, f, w) => { const [px, py] = pie(c, f), fx = 17 * px, fy = -34 * py, by = 66 + fy, bx = x + fx, kx = x + fx * .45 + max(0, -fy) * .6 + .8, ky = 52 + fy * .5;
    return [[x - w / 2, 40], [kx - w * .47, ky], [bx - w * .46, by], [bx + w * .5, by], [kx + w * .45, ky], [x + w / 2, 40]]; };
  return [['a', 1, [[10, 27], [12, 17], [22, 10], [36, 7], [50, 9], h(59, 8), h(66, 3), h(75, 6), h(80, 14), t(83, 25, .3), t(84, 37, .6), t(88, 46, .85), t(95, 46, 1), t(98, 40, 1.1)]],
    ['a', 1, [h(77, 27), t(77.5, 36, .5), t(82, 50, .85), t(94, 53, 1), t(98, 40, 1.1)]],
    ['b', 1, [h(63, 9), h(53, 12), h(49, 22), h(54, 33), h(62, 31), h(67, 20), h(63, 9)]],
    ['c', .9, [h(83.6, 28.5), h(89.5, 33), h(95.5, 29)]], ['a', 1, [h(77, 27), h(70, 31), [66, 38]]],
    ['a', 1, pata(60, 0, 11)], ['a', 1, pata(18, .5, 12)], ['d', .6, pata(49, .5, 9).slice(1, 5)], ['d', .6, pata(31, 0, 10).slice(1, 5)],
    ['a', 1, [[54.5, 40], [40, 44], [24, 40]]], ['a', 1, [[12, 40], [8, 33], [10, 27]]], ['a', .9, [[10, 27], [5 + tr, 34], [4 + tr * 2.4, 43]]]]
    .map(([a, b, p]) => [a, b, p.map(q => [q[0], q[1] + bob])]);
}
const LARGOS = trazos(0, 2).map(s => s[2].slice(1).reduce((a, p, i) => a + hypot(p[0] - s[2][i][0], p[1] - s[2][i][1]), 0)), TOTAL = LARGOS.reduce((a, b) => a + b);
function elefante(B, k, esc, ox, oy, ver, dia) {      // [x,y, ux,uy, vx,vy, r,g,b, letra, tipo]
  const brillo = [], letras = []; let cum = 0; const lim = clamp(ver) * TOTAL, g = golpe(B), adv = 13 / 6.9;
  trazos(B, k).forEach(([c, al, p], si) => {
    const col = mul(EC[c], al); let s0 = cum, q = 0, falta = adv / 2;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], L = hypot(b[0] - a[0], b[1] - a[1]); let d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; const rev = d[0] < -.05, dd = rev ? [-d[0], -d[1]] : d; let s = falta;
      for (; s < L; s += adv, q++) { if (s0 + s > lim) break; const x = ox + (a[0] + d[0] * s) * esc, y = oy + (a[1] + d[1] * s) * esc, r = esc * 1.22, r2 = esc * 1.66;
        letras.push(x, y, dd[0] * r, dd[1] * r, -dd[1] * r2, dd[0] * r2, ...col, GI((rev ? 'etnafele' : 'elefante')[q % 8]), 0);
        if (q % 2 === 0) { const R = esc * 9; brillo.push(x, y, R, 0, 0, R, ...mul(col, (.13 + .1 * g) * (1 - .7 * dia)), 0, 1); } }
      falta = s - L; const lit = s0 <= lim && ver > 0;
      if (ver > -.12 && c !== 'c') { const on = clamp((ver + .12) * 12 - (i * 7 + si * 3) % 13 * .06), r = esc * (lit ? 2 + .4 * g : 1.3) * on; letras.push(ox + a[0] * esc, oy + a[1] * esc, r, 0, 0, r * 1.23, 1, .95, .9, GI('*'), 2); }
      s0 += L;
    }
    cum += LARGOS[si];
  });
  if (lim > TOTAL * .45) letras.push(ox + (74 + g * .4) * esc, oy + (15 + 1.6 * g) * esc, esc * 1.9, 0, 0, esc * 2.3, 1, .85, .5, GI('*'), 2);
  return [brillo, letras];
}

// ---------- WebGL
const V = '#version 300 es\nprecision highp float;precision highp int;\n', PRO = `
uniform vec3 uEye,uR,uU,uE;uniform vec4 uP;uniform vec2 uRes;layout(location=0)in vec2 q;out vec2 vT;out vec3 vC;flat out float vG;flat out vec2 vL;
vec4 pr(vec3 p){vec3 d=p-uEye;float z=-dot(d,uE);vec2 s=vec2(uP.y*z+uP.x*dot(d,uR),uP.z*z-uP.x*dot(d,uU));return vec4(s.x/uRes.x*2.-z,z-s.y/uRes.y*2.,(z*40.3-24.)/39.7,z);}\n`;
const letras = (n, w) => `const int ${n}[${w.length}]=int[](${[...w].map(GI)});`;
const FS = V + `in vec2 vT;in vec3 vC;flat in float vG;flat in vec2 vL;uniform sampler2D uA;out vec4 o;void main(){float m=texture(uA,vec2((vG+vT.x)/${CH.length}.,vT.y)).r;o=vec4(vC*(vL.x+vL.y*m),1.);}`;
const VCUERPO = V + PRO + `layout(location=1)in vec3 aP;layout(location=2)in vec3 aN;layout(location=3)in vec3 aUp;layout(location=4)in vec4 aC;layout(location=5)in vec4 aS;
uniform mat4 uB[30];uniform vec3 uC[20];uniform float uDia,uAlto,uFin;float az(int i){return fract(sin(float(i)*12.9898)*43758.5453);}void main(){int b=int(aS.w);mat4 M=uB[b];mat3 R=mat3(M);float s=length(R[0]);vec3 N=R*aN/s,up=R*aUp,U=cross(up,N),p=(M*vec4(aP,1)).xyz,v=normalize(uEye-p);
float f=dot(N,v);vT=q*.5+.5;vG=aS.z;vL=vec2(.5,.8);float tp=uAlto-p.y;if(f<0.||tp<0.||az(gl_InstanceID)<uFin){gl_Position=vec4(3,3,3,1);return;}gl_Position=pr(p+U*q.x*aS.x-up*q.y*aS.y);
int c=b/15*10;vec3 k=mix(uC[c+int(aC.x)],uC[c+int(aC.y)],aC.z)*aC.w;
float pl=0.;if(aC.x<1.5){vec3 a=aP*vec3(1.,1.,1.);pl=sin(a.y*46.+2.4*sin(a.z*17.+a.x*13.+float(b))+a.x*9.)*.6+sin(a.y*23.-a.z*19.+1.7*sin(a.x*29.))*.4;N=normalize(N+up*pl*.34);}   // arrugas de la tela
if(aC.x==2.)k*=.7+.75*fract(sin(floor(atan(aP.z,aP.x)*26.)*7.13)*437.);                                                                                             // mechones
float am=.34+.12*N.y,ll=max(0.,dot(N,normalize(vec3(.45,.55,.75))));float r=pow(clamp(dot(N,normalize(vec3(-.35,.5,-.8)))*.6+.55,0.,1.),2.)*pow(1.-f,2.)*2.2;
vC=k*(am+.95*ll)*mix(vec3(.8,.76,1.05),vec3(1.22,1.06,.92),uDia)+r*mix(vec3(.5,.3,.9),vec3(1.5,.85,.34),uDia)+vec3(1.,.97,.9)*exp(-tp*9.);}`;
const VPLANO = V + `layout(location=0)in vec2 q;out vec2 vT;void main(){vT=q*.5+.5;gl_Position=vec4(q.x,-q.y,0,1);}`;
// el fondo: la foto se ve a través de letras diminutas, por eso conserva los bordes
const FFONDO = V + `in vec2 vT;out vec4 o;uniform sampler2D uS,uM,uA,uR;uniform vec2 uRes,uMr;uniform float uPx,uYf,uCam,uE1,uT,uB1,uFin,uAnda,uCre,uTx,uSe;uniform int uPase;uniform vec3 uF[4];uniform vec2 uCu[2];uniform vec3 uGo[4];
${letras('WC', 'amanecer')}${letras('WP', 'pasto')}${letras('WS', 'tum')}
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
float letra(int g,vec2 fr,float t){return textureLod(uA,vec2((float(g)+clamp(fr.x,.02,.98))/${CH.length}.,fr.y),max(0.,log2(48./t))).r;}
float rr(float y){return 1.+clamp((y-985.)/45.,0.,1.)*.45+max(0.,y-1040.)*.0024;}      // lo de abajo está más cerca y pasa más rápido
vec4 reco(float X,float y){float u=mod(X*.75,5320.),v=clamp((y-225.)*.75,1.,826.);float f=step(2660.,u);return texture(uR,vec2(clamp(u-f*2660.,.5,2659.5)/2660.,(v+f*828.)/1656.));}
void main(){vec2 p=vT*uRes;float U=1.6*uPx,y=1135.+(p.y-uYf)/U,x0=(p.x-uRes.x*.5)/U;vec2 ce=max(vec2(6.6,8.8)*uPx,vec2(6.,8.))/U;float tl=ce.x*U;float pul=exp(-mod(uB1,1.)*4.);
if(uPase==0){vec2 q=vec2(x0+uCam*.05,y),c=floor(q/ce),f=fract(q/ce);                                   // cielo y cerros
vec3 n=(vec3(8,5,17)+max(0.,1.-length((vT-vec2(.5,.36))*vec2(1,1.1))*1.5)*(.45+.8*N(vT*vec2(4,7)))*vec3(50,17,74))/255.;vec4 s=texture(uS,vT+vec2(mod(uT*.004,1.),0));n+=s.rgb*(.7+.3*sin(uT*1.9+N(p/(110.*uPx))*14.));n*=1.-.85*smoothstep(690.,790.,y);
float rn=H(c+3.),yh=(y-668.)/620.;float k=clamp((uE1*1.45-clamp(length(vec2(x0/900.,yh)),0.,1.)-rn*.3)/.12,0.,1.);
if(k>0.&&rn>=uFin){vec2 im=vec2(q.x*1.5+540.,(y+45.)*1.5);vec3 m=texture(uM,im/vec2(1080,1330)).rgb;m=pow(m,vec3(1.3,1.38,1.28));m*=1.+1.5*(1.-smoothstep(.02,.3,max(m.r,m.b)));float L=dot(m,vec3(.3,.59,.11));m=clamp(mix(vec3(L),m,1.25),0.,1.);
float g=letra(WC[int(mod(c.x+c.y*3.,8.))],f,tl);float cap=max(uTx*exp(-pow((p.y/uPx-165.)/110.,4.)),uSe*(1.-smoothstep(60.,110.,p.y/uPx)));
m*=mix(.6+.62*g,.75,cap)*(1.-.35*cap)*(.95+.12*pul*exp(-yh*yh*14.));m+=vec3(1.,.95,.85)*exp(-pow((k-.45)*3.4,2.))*.8*step(.001,1.-k)*(.3+g);n=mix(n,m,k);}
o=vec4(n,1);return;}
if(y<225.){discard;}
float yc=(floor(y/ce.y)+.5)*ce.y,R=rr(yc),X=x0/R+uCam;vec2 q=vec2(X,y),c=floor(q/ce),f=fract(q/ce);vec4 t=reco(X,y);float h=H(vec2(mod(c.x,floor(7093.3/ce.x)),c.y));if(h<uFin||t.a<.03)discard;
float suelo=smoothstep(990.,1000.,y);vec3 m=pow(t.rgb,mix(vec3(1.),vec3(1.05),suelo));float L=dot(m,vec3(.3,.59,.11));m=clamp(mix(vec3(L),m,1.3),0.,1.)*(1.7-.42*suelo);m*=mix(vec3(.55,.5,.95),vec3(1.06,1.,.9),uE1);
int gi=suelo>.5?WS[int(mod(c.x,3.))]:WP[int(mod(c.x+c.y*2.,5.))];float g=letra(gi,f,tl);float tp=suelo>.5?uAnda-p.x/uRes.x:uCre-1.1*(1000.-y)/775.-.14*N(vec2(X*.05,0.))-.05*h;if(tp<0.)discard;
m*=.92+.16*pow(.5+.5*cos(6.2832*(uB1-p.x/uRes.x*.7)),3.);
if(suelo>0.){float sh=1.;for(int i=0;i<4;i++){vec2 d=(p-uF[i].xy)/(vec2(34,9)*uPx);sh*=1.-.6*exp(-dot(d,d))*exp(-uF[i].z*9.);}for(int i=0;i<2;i++){vec2 d=(p-uCu[i]-vec2(-8.,46.)*uPx)/(vec2(64,58)*uPx);sh*=1.-.45*exp(-dot(d,d));}
vec3 gl=vec3(0);for(int i=0;i<4;i++){vec2 d=(p-uGo[i].xy)/(vec2(70,20)*uPx);gl+=exp(-dot(d,d))*uGo[i].z*vec3(.95,.45,.2);}m=m*sh+gl*.8;}
m*=.62+.75*g;m+=vec3(1.,.96,.88)*exp(-tp*mix(16.,9.,suelo))*(.25+g)*step(tp,1.);o=vec4(m,1.)*smoothstep(.03,.6,t.a);}`;
const VNEON = V + `layout(location=0)in vec2 q;layout(location=1)in vec2 aP;layout(location=2)in vec4 aD;layout(location=3)in vec3 aC;layout(location=4)in vec2 aG;uniform vec2 uRes;out vec2 vT;out vec3 vC;flat out vec2 vG;
void main(){vT=q*.5+.5;vC=aC;vG=aG;vec2 p=aP+aD.xy*q.x+aD.zw*q.y;gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0,1);}`;
const FNEON = V + `in vec2 vT;in vec3 vC;flat in vec2 vG;uniform sampler2D uA;uniform float uDia;out vec4 o;void main(){if(vG.y==1.){vec2 d=vT*2.-1.;float g=max(0.,1.-dot(d,d));o=vec4(vC*g*g*g,0);return;}
float m=texture(uA,vec2((vG.x+vT.x)/${CH.length}.,vT.y)).r;if(vG.y==2.){o=vec4(vC*m*1.2,m*uDia);return;}o=vec4(vC*(mix(.26,.62,uDia)+m*1.05),.55+.4*uDia);}`;
const FTEXTO = V + `in vec2 vT;uniform sampler2D uA;uniform vec3 uW;out vec4 o;void main(){o=texture(uA,vT)*step(vT.x,vT.y<uW.z?uW.x:uW.y);}`;

window.crearEscena2 = function (cv) {
  const gl = cv.getContext('webgl2', {antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}); if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } return {p, u}; };
  const pC = prog(VCUERPO, FS), pS = prog(VPLANO, FFONDO), pN = prog(VNEON, FNEON), pT = prog(VPLANO, FTEXTO);
  const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const malla = tam => { const a = gl.createVertexArray(), b = gl.createBuffer(), st = tam.reduce((x, y) => x + y) * 4; gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, b); let o = 0; tam.forEach((n, i) => { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, n, gl.FLOAT, false, st, o); gl.vertexAttribDivisor(i + 1, 1); o += n * 4; });
    return {a, n: 0, pon(d, uso = gl.STATIC_DRAW) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), uso); this.n = d.length * 4 / st; }, pinta() { gl.bindVertexArray(a); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n); }}; };
  const mC = malla([3, 3, 3, 4, 4]), mP = malla([4]), mN = malla([2, 4, 3, 2]);
  const tex = (rep, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return t; };
  const sube = (t, src) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };
  const tA = tex(0, 1), tS = tex(1), tM = tex(), tT = tex(), tR = tex(); let hayT = false;
  for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) { gl.bindTexture(gl.TEXTURE_2D, tM); gl.texParameteri(gl.TEXTURE_2D, e, gl.MIRRORED_REPEAT); }

  // letras
  { const c = document.createElement('canvas'); c.width = GW * CH.length; c.height = GH; const x = c.getContext('2d'); x.fillRect(0, 0, c.width, GH); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    [...CH].forEach((l, i) => { x.save(); x.beginPath(); x.rect(i * GW, 0, GW, GH); x.clip(); x.font = `700 ${l === '*' ? 66 : 56}px Letra,monospace`; x.fillText(l, (i + .5) * GW, GH * (l === '*' ? .62 : .5)); x.restore(); });
    sube(tA, c); gl.generateMipmap(gl.TEXTURE_2D); }
  let AN = 1, AL = 1, px = 1;
  function estrellas() { const c = document.createElement('canvas'); c.width = min(2048, AN); c.height = round(c.width * AL / AN); const x = c.getContext('2d'); x.fillRect(0, 0, c.width, c.height); x.textAlign = 'center'; sem = 11; const u = px * c.width / AN, n = round(320 * (AN / px / 1080));
    for (let i = 0; i < n; i++) { const b = rnd() ** 2.2; x.fillStyle = `rgba(${['255,244,225', '205,205,255', '255,205,190'][floor(rnd() * 3)]},${.25 + .7 * b})`; x.shadowColor = x.fillStyle; x.shadowBlur = 12 * u * b; x.font = `700 ${(15 + 25 * b) * u}px Letra,monospace`; x.fillText('*', rnd() * c.width, rnd() * c.height); }
    sube(tS, c); }
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); const M = new Float32Array(480);
  let sello = ['', ''], cols = new Float32Array(60), lar = '', texto = '', tn = false;
  const E = {
    gl,
    tam(w, h) { if (w === AN && h === AL) return; cv.width = AN = w; cv.height = AL = h; px = min(w / 1080, h / 1560); estrellas(); const t = texto; texto = null; E.texto(...(t || '\u0001').split('\u0001')); },
    personas(a, b) { const f = (p, i) => [p[0], p[1], p[2], p[3], ...(p[4] ? ['#c4402c', '#f4ead2'] : ['#f4ead2', '#d8432f']), '#20141c', '#dfeaf2', '#fbf6ea', '#a8485a'].forEach((h, j) => cols.set(hex(h), (i * 10 + j) * 3)); f(a, 0); f(b, 1);
      const f2 = p => [4, 5, 6].map(i => +p[i] || 0), id = f2(a) + '|' + f2(b);
      if (lar !== id) { lar = id; sem = 7; const o = []; cuerpo(o, 0, ...f2(a)); cuerpo(o, 15, ...f2(b)); mC.pon(o); } },
    recorrido(img) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); sube(tR, img); E.listo = true; },
    texto(a = '', b = '', c1 = sello[0], c2 = sello[1]) { a = a.trim(); b = b.trim(); const k = [a, b, c1, c2].join('\u0001'); if (k === texto) return; texto = k; sello = [c1, c2]; tn = !!(a || b); hayT = tn || !!(c1 || c2); if (!hayT) return;
      const c = document.createElement('canvas'); c.width = AN; c.height = AL; const x = c.getContext('2d'); x.textAlign = 'center'; x.fillStyle = '#f6f0e6'; x.shadowColor = 'rgba(20,6,30,.75)'; x.shadowBlur = 18 * px; let y = (84 + max(0, AL / px - 1560) * .1) * px;
      x.font = `700 ${25 * px}px Letra,monospace`; x.textAlign = 'left'; x.fillText(c1, 40 * px, 52 * px); x.textAlign = 'right'; x.fillText(c2, AN - 40 * px, 52 * px); x.textAlign = 'center';
      const linea = (t, s) => { for (const par of t.split('\n')) { let l = ''; x.font = `700 ${s}px Letra,monospace`; const w = min(AN * .88, 1000 * px); for (const p of par.split(' ')) { if (l && x.measureText(l + ' ' + p).width > w) { y += s * 1.25; x.fillText(l, AN / 2, y); l = p; } else l = l ? l + ' ' + p : p; } y += s * 1.25; x.fillText(l, AN / 2, y); } };
      if (a) linea(a, 66 * px); if (b) { y += 10 * px; linea(b, 38 * px); } gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); sube(tT, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); },
    fondo(src) { sube(tM, src); },
    // B: tums que han pasado, k: tums por paso, e1: fondo en letras, e2: fondo real, ver: cuánto elefante
    pinta({B, k, t, e1, ver, anda = 9, alto = 9, crece = 9, fin = 0, w1 = 2, w2 = 2}) {
      gl.viewport(0, 0, AN, AL); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); const dia = suave(e1), yf = AL - 205 * px, FOCO = 2120 * px;
      const ya = (24 + 5 * sin(t * .13)) * PI / 180, pi = 7 * PI / 180, e = [sin(ya) * cos(pi), sin(pi), cos(ya) * cos(pi)], r = nor(cruz([0, 1, 0], e)), up = cruz(e, r), eye = add(mul(e, 7.05), [0, .78, 0]), vx = AN / 2, vy = yf - 233 * px;
      const pro = (x, y, z) => { const d = add([x, y, z], eye, -1), w = -dot(d, e); return [vx + FOCO * dot(d, r) / w, vy - FOCO * dot(d, up) / w]; };
      const liga = (n, x) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, x); }; liga(1, tS); liga(2, tM); liga(4, tR); liga(0, tA);
      const F = [], G = [], pa = B / k, n = floor(pa); for (const [sc, z] of PER) { for (const [s, ph] of [[1, 0], [-1, .5]]) { const [x, y] = pie(B / (2 * k), ph); F.push(...pro(x * sc + .04, 0, z + .088 * s), alto > .3 ? y : 9); }
        for (const j of [0, 1]) { const m = n - j, s = m % 2 ? -1 : 1, hace = pa - m; G.push(...pro(.35 * sc - .5 * hace, 0, z + .088 * s * sc), alto > .3 ? exp(-hace * 2.1) : 0); } }
      let u = pS.u; const fondo = pase => { gl.useProgram(pS.p); gl.uniform1i(u.uPase, pase); gl.uniform1i(u.uS, 1); gl.uniform1i(u.uM, 2); gl.uniform1i(u.uA, 0); gl.uniform1i(u.uR, 4); gl.uniform2f(u.uRes, AN, AL); gl.uniform1f(u.uPx, px); gl.uniform1f(u.uYf, yf); gl.uniform1f(u.uCam, mod(ZANCADA * B / (2 * k) * 111.6, 7093.333 * 20)); gl.uniform1f(u.uE1, e1); gl.uniform1f(u.uT, t); gl.uniform1f(u.uB1, B);
        gl.uniform1f(u.uFin, fin); gl.uniform1f(u.uAnda, anda); gl.uniform1f(u.uCre, crece); gl.uniform1f(u.uTx, tn ? 1 : 0); gl.uniform1f(u.uSe, sello[0] || sello[1] ? 1 : 0); gl.uniform3fv(u.uF, F); gl.uniform3fv(u.uGo, G); gl.uniform2fv(u.uCu, [...pro(0, 0, PER[0][1]), ...pro(0, 0, PER[1][1])]); gl.bindVertexArray(mP.a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
      fondo(0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (ver > -.12) { const yv = yf - 770 * px, esc = min(6.6, max(4, (yv / px - (tn ? 265 : 120)) / 72)) * px; u = pN.u; gl.useProgram(pN.p); gl.uniform2f(u.uRes, AN, AL); gl.uniform1i(u.uA, 0); gl.uniform1f(u.uDia, dia);
        for (const d of elefante(B, k, esc, AN / 2 - 51 * esc, yv - 70 * esc, ver, dia)) if (d.length) { mN.pon(d, gl.DYNAMIC_DRAW); mN.pinta(); } }
      u = pS.u; if (E.listo) fondo(1);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
      const cam = u => { gl.uniform3f(u.uEye, ...eye); gl.uniform3f(u.uR, ...r); gl.uniform3f(u.uU, ...up); gl.uniform3f(u.uE, ...e); gl.uniform4f(u.uP, FOCO, vx, vy, 0); gl.uniform2f(u.uRes, AN, AL); gl.uniform1i(u.uA, 0); gl.uniform1f(u.uDia, dia); };
      PER.forEach(([sc, z], i) => pose(M, i * 15, sc, z, B, k)); u = pC.u; gl.useProgram(pC.p); cam(u); gl.uniform1f(u.uAlto, alto); gl.uniform1f(u.uFin, fin); gl.uniformMatrix4fv(u.uB, false, M); gl.uniform3fv(u.uC, cols); mC.pinta();
      if (hayT) { gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(pT.p); liga(3, tT); gl.uniform1i(pT.u.uA, 3); gl.uniform3f(pT.u.uW, w1, w2, 74 * px / AL); gl.bindVertexArray(mP.a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    },
  };
  return E;
};
}
