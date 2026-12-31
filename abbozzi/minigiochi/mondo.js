/* IL MONDO IN 3D dei minigiochi: un solo disegnatore per tutti, luci, materiali, stanza, schegge e il pilota che si muove.
   Le regole dei giochi restano in «punti» su un foglio 720 x 1080 (x a destra, y in giù). Qui 100 punti = 1 unità, il centro del foglio è x = 0. Il disegno legge le regole, mai il contrario. */
import * as T from '../../vendor/three.module.js';
import { pilota } from '../../js/cliente/pilota_generatore.js';
import { POSE } from '../../js/cliente/pilota_pose.js';
import { W, H, fra, daCameriere, spavento } from './comune.js';
export { T };
export const U = .01, X = x => (x - W / 2) * U;

/* ---------- caso tutto suo: gli abbellimenti non devono consumare i numeri a caso delle regole ---------- */
let seme = 11; export const caso = () => (seme = seme * 16807 % 2147483647) / 2147483647, semina = n => { seme = n; };
export const uno = l => l[caso() * l.length | 0];
const onda = (x, y, z) => (Math.sin(x * 2.1 + y * 1.3 + z * 3.1) + Math.sin(x * 4.7 - z * 3.7 + y * 2.9) * .5 + Math.sin(y * 7.3 + z * 6.1 - x * 5.3) * .25) / 1.75;
export { onda };

/* ---------- disegnatore, un contesto solo ---------- */
let R, aria; export const vista = { scala: 1, ox: 0, oy: 0, h: H, w: W, asp: 1 };
export function accendi(cv) {
  R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.42;
  /* i riflessi di piatti, bicchieri e moka vengono da questa stanzetta finta: due pannelli caldi, uno freddo. Senza, il metallo è grigio e basta */
  const s = new T.Scene(), p = (x, y, z, w, h, d, r, g, b) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ side: T.DoubleSide })); m.material.color.setRGB(r, g, b); m.position.set(x, y, z); s.add(m); };
  p(0, 0, 0, 20, 12, 20, .34, .25, .19); p(-3, 5.6, 3, 5, .2, 3, 13, 9, 5.5); p(5, 4, 6, 3, 3, .2, 7, 5.4, 3.8); p(-9.6, 1, 0, .2, 5, 5, 1.6, 2.8, 4.4); p(0, -5.8, 0, 19, .2, 19, .22, .13, .08);
  const g = new T.PMREMGenerator(R); aria = g.fromScene(s, .03).texture; g.dispose();
}
export function misura3d(w, h, tacca) { const d = Math.min(2, devicePixelRatio || 1), k = Math.min(w / W, h / H); R.setPixelRatio(d); R.setSize(w, h); Object.assign(vista, { scala: k, ox: (w - W * k) / 2, oy: tacca, h: (h - tacca) / k, w: w / k, asp: w / h }); }
export const disegnatore = () => R;      /* per chi ha una scena tutta sua (staccata.js, comanda.js) */
export const conta = () => ({ ordini: R.info.render.calls, triangoli: R.info.render.triangles, geometrie: R.info.memory.geometries });

/* ---------- un mondo per partita ---------- */
export class Mondo {
  constructor({ centro = [0, 4], mezzo = [3.75, 5.4], giu = .14, fov = 34, sfondo = 0x1c0f0b }) {
    this.S = new T.Scene(); this.S.background = new T.Color(sfondo); this.S.fog = new T.Fog(sfondo, 18, 40); this.S.environment = aria; this.S.environmentIntensity = .55;
    this.cam = new T.PerspectiveCamera(fov, 1, .5, 90); Object.assign(this, { centro, mezzo, giu, su: 0, scossa: 0 }); this.v = new T.Vector3();
  }
  /* luce chiave da sopra e da davanti, MAI di lato: così l'ombra di ciò che cade sta esattamente sotto, e chi gioca può fidarsene */
  luci({ chiave = 0xffd9a8, forza = 3.4, da = [0, 9.5, 7], largo = .62, cielo = .5, taglio = 0x5f8fd0, tForza = 1.5 } = {}) {
    const k = this.chiave = new T.SpotLight(chiave, forza, 0, largo, .75, 0); k.position.set(...da); k.castShadow = true; k.shadow.mapSize.set(1536, 1536); k.shadow.camera.near = 2; k.shadow.camera.far = 26; k.shadow.bias = -.0006; k.shadow.normalBias = .025; k.shadow.radius = 5; this.da = da;
    const t = this.taglio = new T.DirectionalLight(taglio, tForza); t.position.set(-6, 5, -5); t.target.position.set(0, 1, 0); this.S.add(k, k.target, t, t.target, new T.HemisphereLight(0xffe2bd, 0x54301f, cielo)); return this;
  }
  lampada(x, y, z, forza = 9, col = 0xffb566) { const l = new T.PointLight(col, forza, 9, 1.6); l.position.set(x, y, z); this.S.add(l); return l; }
  metti(o, x = 0, y = 0, z = 0, dentro = this.S) { o.position.set(x, y, z); dentro.add(o); return o; }
  inquadra(dt) {
    const c = this.cam, t = Math.tan(c.fov * Math.PI / 360), d = Math.max(this.mezzo[1] / t, this.mezzo[0] / (t * vista.asp)), [cx, cy] = this.centro, y = cy + this.su; this.scossa *= Math.exp(-dt * 4);
    const s = this.scossa, q = performance.now() / 1000; c.aspect = vista.asp; c.position.set(cx + Math.sin(q * 61) * s, y + Math.sin(this.giu) * d + Math.sin(q * 47) * s, Math.cos(this.giu) * d); c.lookAt(cx, y, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); /* foschia misurata dal punto di gioco: il muro si spegne un po', quello che conta no */ this.S.fog.near = d + 1.2; this.S.fog.far = d + 11;
    if (this.chiave) { this.chiave.position.set(this.da[0], this.da[1] + this.su, this.da[2]); this.chiave.target.position.set(0, 1.6 + this.su, 0); }
  }
  /* dove cade sul foglio delle scritte un punto del mondo */
  foglio(x, y, z) { const v = this.v.set(x, y, z).project(this.cam); return [(v.x * .5 + .5) * vista.w - vista.ox / vista.scala, (.5 - v.y * .5) * (vista.h + vista.oy / vista.scala) - vista.oy / vista.scala]; }
  /* prepara tutti i materiali prima di cominciare, anche quelli ancora nascosti: se no il primo pezzo nuovo fa uno scatto */
  prepara() { this.inquadra(0); R.compile(this.S, this.cam); }
  rendi(dt) { this.inquadra(dt); R.render(this.S, this.cam); }
  butta() { this.S.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) m?.dispose?.(); o.isInstancedMesh && o.dispose(); o.skeleton?.dispose(); }); this.chiave?.shadow.map?.dispose(); }
}

/* ---------- materiali. I colori stanno sui vertici: un oggetto intero = un ordine di disegno ---------- */
const M = (o = {}) => new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, ...o });
export const MAT = { opaco: () => M({ roughness: .9 }), cibo: () => M({ roughness: .62 }), lucido: () => M({ roughness: .22 }), umido: () => new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, clearcoat: .28, clearcoatRoughness: .35 }), metallo: () => M({ roughness: .27, metalness: .92 }), vetro: () => new T.MeshPhysicalMaterial({ color: 0xe8f4f2, roughness: .06, transparent: true, opacity: .26, depthWrite: false, side: T.DoubleSide, envMapIntensity: 2.4 }), pupazzo: () => M({ flatShading: true, roughness: .6 }) };
/* unisce pezzi [geometria, colore, {p, r, s, f}] in una geometria sola; f(x,y,z,colore) sfuma il colore punto per punto */
export function unisci(pezzi) {
  const P = [], N = [], C = [], m = new T.Matrix4(), k = new T.Color();
  for (const [g0, c, o = {}] of pezzi) { const g = g0.index ? g0.toNonIndexed() : g0.clone(), s = o.s ?? 1; if (!g.attributes.normal) g.computeVertexNormals();
    m.compose(new T.Vector3(...(o.p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(o.r || [0, 0, 0]))), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s)); const col = g.attributes.color, loc = g.attributes.position.array.slice(); g.applyMatrix4(m);
    const a = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < a.length; i += 3) { P.push(a[i], a[i + 1], a[i + 2]); N.push(n[i], n[i + 1], n[i + 2]); if (col) k.fromArray(col.array, i); else k.set(c); if (o.f) o.f(loc[i], loc[i + 1], loc[i + 2], k); C.push(k.r, k.g, k.b); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
}
export function cosa(pezzi, mat = MAT.opaco(), ombra = true) { const o = new T.Mesh(Array.isArray(pezzi) ? unisci(pezzi) : pezzi, mat); o.castShadow = ombra; o.receiveShadow = true; return o; }
/* mattone coi bordi tondi: ogni punto si allontana di r dal mattone più piccolo che sta dentro. morbido(p) lo deforma */
export function cuscino(w, h, d, r, n = [10, 5, 8], morbido) {
  const g = new T.BoxGeometry(w, h, d, ...n), a = g.attributes.position, b = g.attributes.normal, v = new T.Vector3(), q = new T.Vector3(), l = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); q.set(fra(v.x, -l[0], l[0]), fra(v.y, -l[1], l[1]), fra(v.z, -l[2], l[2])); v.sub(q).normalize(); b.setXYZ(i, v.x, v.y, v.z); q.addScaledVector(v, r); if (morbido) morbido(q, v); a.setXYZ(i, q.x, q.y, q.z); } return g;
}
export const tornio = (p, n = 28) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n), sfera = (r = 1, n = 14, m = 10) => new T.SphereGeometry(r, n, m), cilindro = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n), scatola = (w, h, d) => new T.BoxGeometry(w, h, d);

/* ---------- stoffe e muri disegnati al volo ---------- */
function tela(n, f, rx = 1, ry = 1) { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
const grana = (x, n, q, a) => { for (let i = 0; i < q; i++) { x.fillStyle = `rgba(${caso() < .5 ? '0,0,0' : '255,255,255'},${caso() * a})`; x.fillRect(caso() * n, caso() * n, 1 + caso() * 2, 1 + caso() * 2); } };
/* quadretti veri: due strisce incrociate, quindi bianco, mezzo rosso e rosso pieno. Più il filo della trama */
const quadretti = (rx, ry) => tela(256, (x, n) => { x.fillStyle = '#f4e8d2'; x.fillRect(0, 0, n, n); x.fillStyle = 'rgba(196,34,28,.56)'; x.fillRect(0, 0, n / 2, n); x.fillRect(0, 0, n, n / 2); for (let i = 0; i < n; i += 3) { x.fillStyle = `rgba(60,10,5,${.03 + caso() * .06})`; x.fillRect(i, 0, 1, n); x.fillRect(0, i, n, 1); } }, rx, ry);
const cotto = (rx, ry) => tela(512, (x, n) => { x.fillStyle = '#5d3a2a'; x.fillRect(0, 0, n, n); const l = n / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = `hsl(${14 + caso() * 8},${46 + caso() * 10}%,${35 + caso() * 9}%)`; x.beginPath(); x.roundRect(i * l + 3, j * l + 3, l - 6, l - 6, 6); x.fill(); } grana(x, n, 5000, .10); }, rx, ry);
const intonaco = (col, rx, ry) => tela(512, (x, n) => { x.fillStyle = col; x.fillRect(0, 0, n, n); for (let i = 0; i < 90; i++) { const a = caso() * n, b = caso() * n, r = 30 + caso() * 90, s = caso() < .5 ? '0,0,0' : '255,240,210'; /* ripetuta anche oltre i bordi: se no le piastrelle di intonaco mostrano la giunta */ for (const p of [-n, 0, n]) for (const q of [-n, 0, n]) { const g = x.createRadialGradient(a + p, b + q, 0, a + p, b + q, r); g.addColorStop(0, `rgba(${s},.05)`); g.addColorStop(1, `rgba(${s},0)`); x.fillStyle = g; x.fillRect(0, 0, n, n); } } grana(x, n, 7000, .06); }, rx, ry);
const quadro = i => tela(256, (x, n) => { const s = [['#f2b52c', '#d8322b'], ['#7fb6b2', '#f6ecd8'], ['#e8935a', '#3f6a4a'], ['#d9c08a', '#12666b']][i % 4]; const g = x.createLinearGradient(0, 0, 0, n); g.addColorStop(0, s[0]); g.addColorStop(1, '#f6ecd8'); x.fillStyle = g; x.fillRect(0, 0, n, n); x.fillStyle = s[1]; x.beginPath(); x.arc(n * .68, n * .32, 26, 0, 7); x.fill(); x.fillStyle = '#5c6b3f'; x.beginPath(); x.moveTo(0, n * .72); x.quadraticCurveTo(n * .3, n * .45, n * .6, n * .7); x.quadraticCurveTo(n * .8, n * .55, n, n * .66); x.lineTo(n, n); x.lineTo(0, n); x.fill(); x.fillStyle = '#3c3f45'; x.beginPath(); x.moveTo(n * .2, n); x.quadraticCurveTo(n * .5, n * .85, n * .52, n * .68); x.lineTo(n * .56, n * .68); x.quadraticCurveTo(n * .7, n * .85, n * .55, n); x.fill(); });
const alone = () => tela(128, (x, n) => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(255,214,140,.85)'); g.addColorStop(.3, 'rgba(255,170,80,.28)'); g.addColorStop(1, 'rgba(255,140,40,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); });
const stoffa = (map, o = {}) => new T.MeshStandardMaterial({ map, roughness: .93, ...o });

/* tavolo con la tovaglia che piega oltre il bordo e fa le onde cadendo */
export function tavolata(largo, dietro, davanti, cade = 1.7) {
  const giro = davanti - dietro, tot = giro + cade, g = new T.PlaneGeometry(largo, tot, 120, 44), a = g.attributes.position, r = .16;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), s = tot / 2 - a.getY(i), giu = Math.max(0, s - giro); let y = 0, z = dietro + s; if (giu > 0) { const t = Math.min(giu / r, Math.PI / 2), q = Math.max(0, giu - r * Math.PI / 2); z = davanti + Math.sin(t) * r + q * .10 + Math.sin(x * 3.4 + Math.sin(x * 1.3)) * q * .16; y = -(1 - Math.cos(t)) * r - q; } else y = onda(x * .5, 0, s * .6) * .012; a.setXYZ(i, x, y, z); }
  g.computeVertexNormals(); const o = new T.Mesh(g, stoffa(quadretti(largo / 1.1, tot / 1.1), { side: T.DoubleSide })); o.receiveShadow = true; return o;
}
/* tavolino tondo con la tovaglia */
export function tavolino(r = .95, alto = 1.75) {
  const P = [[.001, 0], [r * .5, 0], [r - .05, 0], [r, -.05]]; for (let i = 1; i <= 7; i++) P.push([r + i * .014, -.05 - i * .13]); const g = tornio(P, 56), a = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < a.count; i++) { let x = a.getX(i), y = a.getY(i), z = a.getZ(i); const t = Math.atan2(z, x), q = Math.max(0, -y - .05), k = 1 + Math.sin(t * 9) * q * .13; x *= k; z *= k; a.setXYZ(i, x, y, z); const d = Math.hypot(x, z) + q; uv.setXY(i, Math.cos(t) * d / .62, Math.sin(t) * d / .62); } g.computeVertexNormals();
  const G = new T.Group(), s = new T.Mesh(g, stoffa(quadretti(1, 1), { side: T.DoubleSide })); s.position.y = alto; s.castShadow = s.receiveShadow = true; G.add(s, cosa([[cilindro(.08, .08, alto), 0x3a2219, { p: [0, alto / 2, 0] }], [cilindro(.42, .48, .08), 0x3a2219, { p: [0, .04, 0] }]])); return G;
}

/* ---------- arredo ---------- */
const VINI = [0x2f5a36, 0x5a1a24, 0x7a4a1c, 0x24424a, 0x86602a, 0x3f6b3a];
function bottiglia(x, y, z, h = 1) { const c = uno(VINI), k = .85 + caso() * .3; return [[tornio([[0, 0], [.13, 0], [.14, .03], [.14, .52], [.05, .70], [.05, .92], [.001, .92]], 12), c, { p: [x, y, z], s: [k, h * k, k] }], [cilindro(.143, .143, .22, 12), uno([0xf3e6cc, 0xe4c98a, 0xd8644a]), { p: [x, y + .28 * h * k, z], s: k }], [cilindro(.056, .056, .15, 10), uno([0x9c2342, 0xc9a04a, 0x1a1718]), { p: [x, y + .87 * h * k, z], s: k }]]; }
export function mensola(largo = 3) { const v = [], G = new T.Group(); for (let x = -largo / 2 + .2; x < largo / 2 - .1;) { if (caso() < .8) { v.push(...bottiglia(x, .05, 0, .9 + caso() * .3)); x += .31 + caso() * .08; } else { const r = .13 + caso() * .05; v.push([tornio([[0, 0], [r, 0], [r * 1.1, .28], [r * .7, .34], [.001, .34]], 12), uno([0xf1dfb4, 0xc9512f, 0x7f9a3a]), { p: [x + .06, .05, 0] }]); x += .44; } } G.add(cosa([[scatola(largo, .08, .44), 0x5a3322], [scatola(.08, .3, .3), 0x44251a, { p: [-largo / 2 + .3, -.18, -.04] }], [scatola(.08, .3, .3), 0x44251a, { p: [largo / 2 - .3, -.18, -.04] }]]), cosa(v, MAT.lucido())); return G; }
export function quadretto(i, w = 1.5, h = 1.15) { const G = new T.Group(), o = new T.Mesh(new T.PlaneGeometry(w - .16, h - .16), new T.MeshStandardMaterial({ map: quadro(i), roughness: .5 })); o.position.z = .05; o.receiveShadow = true; const l = .1; G.add(o, cosa([[scatola(w, l, .12), 0x6b4029, { p: [0, h / 2 - l / 2, .04] }], [scatola(w, l, .12), 0x6b4029, { p: [0, -h / 2 + l / 2, .04] }], [scatola(l, h, .12), 0x7a4a30, { p: [-w / 2 + l / 2, 0, .04] }], [scatola(l, h, .12), 0x7a4a30, { p: [w / 2 - l / 2, 0, .04] }]], MAT.cibo())); return G; }
/* finestra sulla notte: il vetro fa luce da sé, fredda, contro il caldo della sala */
export function finestra(w = 2.2, h = 2.6) { const t = tela(256, (x, n) => { const g = x.createLinearGradient(0, 0, 0, n); g.addColorStop(0, '#16264a'); g.addColorStop(.62, '#3f5f8f'); g.addColorStop(.8, '#c9805a'); g.addColorStop(1, '#2a2230'); x.fillStyle = g; x.fillRect(0, 0, n, n); x.fillStyle = '#fff'; for (let i = 0; i < 26; i++) x.fillRect(caso() * n, caso() * n * .5, 1.6, 1.6); x.fillStyle = '#141826'; for (let i = 0; i < 12; i++) { const a = caso() * n, b = 30 + caso() * 50; x.beginPath(); x.ellipse(a, n, 9, b, 0, 0, 7); x.fill(); } });
  const G = new T.Group(), v = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t })), L = 0xe9dcc2, b = .13; v.position.z = .03; G.add(v, cosa([[scatola(w + .3, b, .2), L, { p: [0, h / 2, .06] }], [scatola(w + .5, b, .42), L, { p: [0, -h / 2, .14] }], [scatola(b, h, .2), L, { p: [-w / 2, 0, .06] }], [scatola(b, h, .2), L, { p: [w / 2, 0, .06] }], [scatola(.07, h, .12), L, { p: [0, 0, .06] }], [scatola(w, .07, .12), L, { p: [0, .25, .06] }]])); return G; }
export function paralume(filo = 6) { const G = new T.Group(), c = new T.Mesh(tornio([[.1, .34], [.16, .3], [.52, 0], [.54, 0]], 28), new T.MeshStandardMaterial({ color: 0xc8322a, roughness: .35, side: T.DoubleSide, emissive: 0x5a1206 })), b = new T.Mesh(sfera(.13), new T.MeshBasicMaterial({ color: 0xffe2a8, toneMapped: false })), a = new T.Sprite(new T.SpriteMaterial({ map: alone(), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); b.position.y = .03; a.scale.set(2.6, 2.6, 1); G.add(c, b, a, cosa([[cilindro(.012, .012, filo, 5), 0x1a1718, { p: [0, filo / 2 + .3, 0] }]], MAT.opaco(), false)); return G; }
/* muro: perlinato sotto, intonaco sopra, pavimento di cotto. terra = altezza del pavimento */
export function stanza(Q, { z = -4.6, terra = 0, alto = 14, largo = 70, intona = '#b8573f', perline = 0x5b3323, zoccolo = 2.5 }) {
  const m = new T.Mesh(new T.PlaneGeometry(largo, alto), stoffa(intonaco(intona, largo / 5, alto / 5))); m.position.set(0, terra + alto / 2, z); m.receiveShadow = true;
  const p = new T.Mesh(new T.PlaneGeometry(largo, 30), stoffa(cotto(largo / 3.4, 30 / 3.4), { roughness: .55 })); p.rotation.x = -Math.PI / 2; p.position.set(0, terra, z + 15); p.receiveShadow = true; Q.S.add(m, p);
  const v = []; for (let x = -largo / 2; x < largo / 2; x += .5) v.push([scatola(.46, zoccolo, .08), perline, { p: [x, terra + zoccolo / 2, z + .04] }]); v.push([scatola(largo, .14, .22), perline, { p: [0, terra + zoccolo, z + .1] }], [scatola(largo, .26, .16), 0x3a2219, { p: [0, terra + .13, z + .08] }]); const l = cosa(v, MAT.cibo(), false); Q.S.add(l);
  /* per chi cammina: parete, pavimento e perlinato arretrano insieme. Ognuno torna indietro di un suo disegno intero (5, 3,4 e mezza unità), e il salto non si vede */
  return s => { m.position.x = -(s % 5); p.position.x = -(s % 3.4); l.position.x = -(s % .5); };
}

/* ---------- schegge: stesso nome e stessi comandi delle vecchie briciole, ma rimbalzano ---------- */
export class Briciole {
  constructor(Q, terra, z = 0, n = 220) { this.l = []; this.terra = terra; this.z = z; this.n = n; this.i = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshStandardMaterial({ flatShading: true, roughness: .6 }), n); this.i.castShadow = true; this.i.frustumCulled = false; this.i.setColorAt(0, new T.Color(1, 1, 1)); Q.S.add(this.i); this.o = new T.Object3D(); this.k = new T.Color(); }
  via(x, y, n, colori, forza = 300, zero = 900) { for (let i = 0; i < n; i++) { const a = caso() * 6.283, v = forza * U * (.3 + caso()) * 1.15; this.l.push({ x: X(x), y: (zero - y) * U, z: this.z + (caso() - .5) * .9, vx: Math.cos(a) * v, vy: Math.abs(Math.sin(a)) * v + 1.2, vz: (caso() - .3) * v, r: .02 + caso() * .055, c: uno(colori), t: 1 + caso() * 1.1, g: caso() * 6 }); } if (this.l.length > this.n) this.l.splice(0, this.l.length - this.n); }
  passo(dt) { for (const p of this.l) { p.vy -= 11 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < this.terra + p.r && p.vy < 0) { p.y = this.terra + p.r; p.vy *= -.35; p.vx *= .6; p.vz *= .6; } p.t -= dt; } this.l = this.l.filter(p => p.t > 0); }
  disegna() { const o = this.o; this.l.forEach((p, i) => { o.position.set(p.x, p.y, p.z); o.rotation.set(p.g + p.x * 3, p.g, p.y * 3); o.scale.setScalar(p.r * Math.min(1, p.t * 3)); o.updateMatrix(); this.i.setMatrixAt(i, o.matrix); this.i.setColorAt(i, this.k.set(p.c)); }); this.i.count = this.l.length; this.i.instanceMatrix.needsUpdate = true; this.i.instanceColor.needsUpdate = true; }
}

/* ---------- il pilota in carne e poligoni ----------
   facce = elenco di file di fotogrammi. Tra un fotogramma e l'altro i vertici sono gli stessi nello stesso ordine, quindi basta scivolare da una posizione all'altra: niente scatti */
export class Pupazzo {
  constructor(Q, facce, alto, { fermo = false } = {}) {
    const mat = MAT.pupazzo(), M = facce.map(f => f.map(p => pilota(p, mat))), su = Math.max(...M.flat().map(m => m.userData.ingombro[0])) + .05, la = Math.max(...M.flat().map(m => m.userData.ingombro[1])) + .05;
    this.q = Math.min(alto / su, alto * .62 / la); this.G = new T.Group(); this.G.scale.setScalar(this.q * U); this.alto = M[0][0].userData.alto * this.q * U; Q.S.add(this.G);
    this.facce = M.map(f => { const P = f.map(m => m.geometry.attributes.position.array); if (fermo) for (const a of P) { const d = [0, 1, 2].map(j => P[0][j] - a[j]); if (a !== P[0]) for (let i = 0; i < a.length; i++) a[i] += d[i % 3]; }      /* fermo: i piedi non si spostano da un fotogramma all'altro */
      const o = f[0]; o.geometry.setAttribute('position', new T.BufferAttribute(P[0].slice(), 3).setUsage(T.DynamicDrawUsage)); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.visible = false; this.G.add(o); for (const m of f.slice(1)) m.geometry.dispose(); return { o, P, ora: '' }; });
  }
  mostra(k, i = 0, j = i, t = 0) { this.facce.forEach((f, n) => { f.o.visible = n === k; }); const f = this.facce[k], ora = i + '/' + j + '/' + t.toFixed(3); if (f.ora === ora) return; f.ora = ora; const a = f.P[i], b = f.P[j], at = f.o.geometry.attributes.position, c = at.array; if (a.length !== c.length) return; if (b.length !== a.length) c.set(a); else for (let n = 0; n < c.length; n++) c[n] = a[n] + (b[n] - a[n]) * t; at.needsUpdate = true; }
}
/* dove sta la mano che si muove: si allunga di un pelo il braccio e si guarda chi si è spostato. La mano è una palla rigida, quindi tutti i suoi punti fanno lo stesso identico passo; la manica è una curva e ogni punto fa il suo (qualcuno anche più lungo della mano) */
const finto = new T.MeshBasicMaterial();
function vertici(p, posa) { POSE['mg-prova'] = posa; const m = pilota({ ...p, posa: 'mg-prova' }, finto), a = m.geometry.attributes.position.array; delete POSE['mg-prova']; m.geometry.dispose(); return [a, m.userData]; }
function mano(a, b) { let mx = 0; const d = i => Math.hypot(b[i] - a[i], b[i + 1] - a[i + 1], b[i + 2] - a[i + 2]); for (let i = 0; i < a.length; i += 3) mx = Math.max(mx, d(i)); const passi = {}; for (let i = 0; i < a.length; i += 3) if (d(i) > mx * .7) { const k = Math.round(d(i) / mx * 500); passi[k] = (passi[k] || 0) + 1; } const suo = +Object.entries(passi).sort((x, y) => y[1] - x[1])[0][0] / 500; const s = [0, 0, 0]; let n = 0; const suoi = []; for (let i = 0; i < a.length; i += 3) if (Math.abs(d(i) / mx - suo) < .003) { for (let j = 0; j < 3; j++) s[j] += a[i + j]; n++; suoi.push(i); } const r = s.map(v => v / n); r.suoi = suoi; return r; }

/* LA CAMMINATA COL VASSOIO: otto pose, e in mezzo si scivola. La mano deve stare sopra la testa qualunque testa sia: prima si misura quanto sale, poi si allunga il braccio quanto serve */
const PASSI = 8;
const posaVassoio = (i, su) => { const f = i / PASSI * Math.PI * 2; return { gira: .85, busto: [.02, 0, 0], capo: [0, -.55, 0],
  g: q => { const s = Math.sin(f + (q > 0 ? 0 : Math.PI)), z = Math.max(0, Math.cos(f + (q > 0 ? 0 : Math.PI))); return [[0, -.47 + .05 * z, .20 * s + .14 * z], [0, -.95 + .16 * z, .42 * s], [-.4 * s, 0, 0]]; },
  b: q => q < 0 ? [[.24, su * .45, .10], [.12, su, .20]] : [[.12, -.28, -.10], [.10, -.52, .04]] }; };
export function cameriere3(Q, p0, alto) {
  const p = daCameriere(p0), prova = v => { const [a, u] = vertici(p, posaVassoio(0, v)), [b] = vertici(p, posaVassoio(0, v + .02)); return [mano(a, b), u.alto]; }, [a, t] = prova(.6), [b] = prova(1.6), su = fra(.6 + (t + .12 - a[1]) / (b[1] - a[1]), .6, 9), [m] = prova(su);
  for (let i = 0; i < PASSI; i++) POSE['mg-' + i] = posaVassoio(i, su); const F = new Pupazzo(Q, [p, spavento(p)].map(f => Array.from({ length: PASSI }, (_, i) => ({ ...f, posa: 'mg-' + i }))), alto); for (let i = 0; i < PASSI; i++) delete POSE['mg-' + i];
  F.passi = PASSI; F.mano = [m[0] * F.q, m[1] * F.q]; F.manoZ = m[2] * F.q * U;
  /* camminando la mano sale, scende e si sposta: per ogni passo il centro e il punto più alto, in punti. Il vassoio le sta appoggiato sopra, non a un'altezza fissa */
  const mani = F.facce[0].P.map(a => { let x = 0, z = 0, y = -1e9; for (const i of m.suoi) { x += a[i]; z += a[i + 2]; y = Math.max(y, a[i + 1]); } return [x / m.suoi.length * F.q, y * F.q, z / m.suoi.length * F.q]; });
  F.mani = mani; F.sopra = f => { const i = Math.floor(f) % PASSI, a = mani[i], b = mani[(i + 1) % PASSI], t = f % 1; return a.map((v, j) => v + (b[j] - v) * t); };
  F.cammina = (k, f) => { const i = Math.floor(f) % PASSI; F.mostra(k, i, (i + 1) % PASSI, f % 1); }; return F;
}
/* IL BRACCIO CHE VERSA: due pose, mestolo basso e mestolo alto. La mano si sposta in proporzione ai numeri della posa, quindi si misura quanto risponde nelle tre direzioni e si risolve.
   mete = punti del mondo dove deve arrivare la mano; dove = posizione della figura */
export function versatrice(Q, facce, alto, dove, mete, gira = .5) {
  const po = v => ({ gira, capo: [0, -gira * .5, 0], g: q => [[0, -.5, .02], [0, -1, 0], [0, q * .12, 0]], b: q => q > 0 ? [[v[0] * .5 + .12, v[1] * .5 - .16, v[2] * .5], v] : null }), p = { ...facce[0], dritto: false }, base = [.3, 0, .6], A = vertici(p, po(base))[0];
  const col = [0, 1, 2].map(j => { const v = [...base]; v[j] += .1; const a = vertici(p, po(v))[0].slice(), d = [0, 1, 2].map(i => A[i] - a[i]); for (let i = 0; i < a.length; i++) a[i] += d[i % 3]; return a; }), m0 = mano(A, col[1]), giu = col.map(a => { const n = mano(a, A); return n.map((v, i) => (v - m0[i]) / .1); });
  const inv = new T.Matrix3().set(giu[0][0], giu[1][0], giu[2][0], giu[0][1], giu[1][1], giu[2][1], giu[0][2], giu[1][2], giu[2][2]).invert();
  /* la scala della figura dipende dall'ingombro, che dipende dal braccio: la si decide prima, a braccio fermo */
  const q0 = alto * U / (vertici(p, po(base))[1].alto + .05), V = mete.map(t => { const d = new T.Vector3(...t.map((v, i) => (v - dove[i]) / q0 - m0[i])).applyMatrix3(inv); return [base[0] + d.x, base[1] + d.y, base[2] + d.z]; });
  V.forEach((v, i) => { POSE['mg-v' + i] = po(v); }); const F = new Pupazzo(Q, facce.map(f => V.map((_, i) => ({ ...f, dritto: false, posa: 'mg-v' + i }))), alto, { fermo: true }); V.forEach((_, i) => delete POSE['mg-v' + i]);
  /* i fotogrammi si allineano sul primo: anche il primo va riportato alla prova di misura */
  for (const f of F.facce) { const d = [0, 1, 2].map(i => A[i] - f.P[0][i]); for (const a of f.P) for (let i = 0; i < a.length; i++) a[i] += d[i % 3]; f.ora = ''; }
  F.G.scale.setScalar(q0); F.G.position.set(...dove); return F;
}
