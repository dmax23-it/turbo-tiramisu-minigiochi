/* TIRA SU IL TIRAMISÙ. Savoiardi e mascarpone calano oscillando, un tocco li lascia andare.
   L'equilibrio è vero, in piccolo: a ogni giunto si guarda dove cade il peso di tutto quello che sta sopra. Se esce dall'appoggio, crolla da lì in su.
   La torre in più ondeggia come una molla: più è alta più è molle e lenta. Decidi tu quando servirla: se crolla, niente pizze. */
import { W, H, K, fra, tira, scritta, suoni, senzaMani, spavento, contento, fumetto } from './comune.js';
import { T, U, X, vista, Mondo, Briciole, Pupazzo, MAT, stanza, mensola, finestra, quadretto, paralume, tavolata, semina } from './mondo.js';
import { Pasta, FATTA, posto } from './molle.js';
import { geoSavoiardi, geoCrema, geoCacao, geoPiatto, portata3 } from './cibo.js';
const TAVOLO = 900, L = 220, SOGLIE = [10, 18, 26];
export const nome = 'Tira su il tiramisù', aiuto = 'Tocca per lasciare cadere lo strato. Dal decimo in poi puoi servirlo: se crolla, niente pizze.';
export function nuovo(pil) {
  semina(7); const Q = new Mondo({ centro: [0, 3.75], mezzo: [3.75, 5.35], giu: .15, sfondo: 0x14201c }).luci({ da: [0, 10.5, 7.5] }), S = Q.S;
  stanza(Q, { z: -4.8, terra: -3, alto: 34, intona: '#2f6f68', perline: 0x4a2a1c, zoccolo: 4.1 });
  Q.metti(finestra(2.3, 2.9), 2.9, 4, -4.75); Q.metti(mensola(3), -2.7, 3.7, -4.5); Q.metti(quadretto(0), -2.7, 5.9, -4.75); for (let y = 0; y < 6; y++) { Q.metti(mensola(3.4), y % 2 ? -2.4 : 2.5, 8 + y * 3.1, -4.5); Q.metti(quadretto(y + 1), y % 2 ? 2.4 : -2.4, 8.7 + y * 3.1, -4.75); } for (const q of [-1, 1]) { Q.metti(mensola(3.2), q * 8, 3.6, -4.5); Q.metti(quadretto(q + 2, 2, 1.5), q * 8, 6, -4.75); }
  Q.metti(paralume(40), -5.2, 5.6, -2.6); Q.metti(paralume(40), 5.2, 5.6, -2.6); Q.lampada(-4.6, 5, -2.2, 7, 0xff8a3c); Q.lampada(4.6, 5, -2.2, 7, 0xff8a3c);
  Q.metti(tavolata(30, -2.2, 2.3, 2.6), 0, -.09, 0); const pt = new T.Mesh(geoPiatto(1.95, .13), MAT.lucido()); pt.castShadow = pt.receiveShadow = true; Q.metti(pt, 0, -.1, 0);
  Q.metti(portata3(['moka', 44, 80]), 2.75, .31, -.9).rotation.y = .5; Q.metti(portata3(['bicchieri', 100, 90]), 2.7, .36, 1).rotation.y = .4; Q.metti(portata3(['budino', 80, 48]), -2.75, .15, 1.1);
  const F = new Pupazzo(Q, [[senzaMani(contento(pil))], [senzaMani(spavento(pil))]], 440); F.G.position.set(-2.55, -1.55, -1.75); F.G.rotation.y = .35; const br = new Briciole(Q, 0, .3);
  const G = { finito: null, strati: [], t: 0, A: 0, vA: 0, cam: 0, giu: null, crollo: null, fermo: 0, camion: 11, avviso: 0, detto: '', dettoT: 0, perfetti: 0, serve: false };
  const alt = i => i % 2 ? 30 : 40, cima = () => G.strati.reduce((s, b) => s + b.h, 0);
  const spinta = y => { const h = cima(); return h ? G.A * (y / h) ** 1.5 : 0; };
  const gru = (t = G.t) => { const n = G.strati.length, w = 1.8 + Math.min(2.4, n * .12); return W / 2 + Math.sin(G.fase + (t - G.t0) * w) * (150 + Math.min(80, n * 5)); };
  /* chi lascia andare un pezzo che corre se lo vede continuare a correre: scia = quanta della sua velocità di lato si porta dietro (1 = tutta, 0 = cade a piombo). Bisogna mollarlo prima */
  G.scia = .6; const corsa = (t = G.t) => { const n = G.strati.length, w = 1.8 + Math.min(2.4, n * .12); return Math.cos(G.fase + (t - G.t0) * w) * w * (150 + Math.min(80, n * 5)); }, VOLO = Math.sqrt(2 * 300 / 2600);
  G.fase = 0; G.t0 = 0; G.gru = gru; G.arriva = t => gru(t) + G.scia * corsa(t) * VOLO;      /* arriva: dove toccherebbe lasciandolo adesso. Solo per le prove automatiche */
  const di = t => { G.detto = t; G.dettoT = 1.8; };
  function lascia() { if (G.finito || G.crollo || G.giu) return; const n = G.strati.length, h = alt(n); G.giu = { x: gru(), vx: G.scia * corsa(), y: cima() + 300, vy: 0, h, tipo: n % 2 ? 'crema' : 'savoiardi' }; suoni.tic(); }
  function atterra() {
    const g = G.giu, n = G.strati.length, sotto = G.strati[n - 1], sx = sotto ? sotto.x + spinta(cima()) : W / 2, dx = g.x - sx;
    if (Math.abs(dx) > (sotto ? L * .5 : 200)) { manca(g, dx); G.giu = null; G.vA += dx * .25; di(tira(['Quello era per il gatto.', 'Il pavimento ringrazia.', 'Si chiamava tiraMI, non tiraLÀ.'])); suoni.male(); return; }
    const bravo = sotto && Math.abs(dx) < 9; G.strati.push({ x: sotto ? (bravo ? sotto.x : sotto.x + dx) : g.x, h: g.h, tipo: g.tipo, molle: 1, f: 7, vf: -g.vy * .3 }); G.giu = null; G.strati.slice(-5, -1).forEach((b, i) => { b.molle = Math.max(b.molle, .15 + i * .15); });
    if (bravo) { G.perfetti++; G.vA *= .4; G.A *= .6; di(tira(['Perfetto.', 'Al millimetro.', 'La nonna annuisce.'])); suoni.perfetto(); } else { G.vA += dx * (1.5 + n * .16); suoni.posa(); }
    br.via(g.x, TAVOLO - cima(), bravo ? 16 : 7, g.tipo === 'crema' ? ['#fff6df', K.crema] : [K.biscotto, K.cacao], 170);
    if (n + 1 === SOGLIE[0]) di('Ora puoi servirlo. Oppure essere avido.');
  }
  /* peso fuori dall'appoggio? restituisce lo strato da cui crolla. Per ogni giunto: margine = distanza dal bordo dell'appoggio comune */
  G.margine = () => { let y = cima(), m = 0, mx = 0, peggio = [1e9, -1]; for (let i = G.strati.length - 1; i > 0; i--) { const b = G.strati[i], s = G.strati[i - 1], p = b.tipo === 'crema' ? 1.3 : 1, yb = y - b.h / 2, xb = b.x + spinta(yb); m += p; mx += p * xb; y -= b.h; const xs = s.x + spinta(y - s.h / 2), a = Math.max(xb, xs) - L / 2, z = Math.min(xb, xs) + L / 2, cm = mx / m, d = Math.min(cm - a, z - cm); if (d < peggio[0]) peggio = [d, i]; } return peggio; };
  /* come sta ogni pezzetto della torre in piedi. Lo strato molle segue quello che ha sotto e, dove sporge nel vuoto, cede: solo figura, l'equilibrio non lo sente */
  G.torre = () => { let y = 0, sotto = null; return G.strati.map(b => { const yb = y + b.h / 2, cx = b.x + spinta(yb); y += b.h; const giu = x => { if (!sotto) return 0; const q = sotto, k = fra((x - q[0].x) / (q.at(-1).x - q[0].x) * (q.length - 1), 0, q.length - 1), i = Math.min(q.length - 2, k | 0), fuori = Math.max(0, q[0].x - 14 - x, x - q.at(-1).x - 14); return Math.min(20, q[i].giu + (q[i + 1].giu - q[i].giu) * (k - i) + fuori * fuori * (b.tipo === 'crema' ? .0016 : .0011)); };
    const q = Array.from({ length: FATTA[b.tipo].n }, (_, j) => { const o = posto(b.tipo, j), x = cx + o, s = giu(x), u = o / (L / 2), fl = (b.f || 0) * (u * u - .33); return { x, giu: s, y: yb - s - o * G.A / 1800 + (s > .5 ? fl : Math.max(-1, fl)) }; }); q.forEach((o, j) => { const a = q[Math.max(0, j - 1)], z = q[Math.min(q.length - 1, j + 1)]; o.a = Math.atan2(z.y - a.y, z.x - a.x); }); sotto = q; return q; }); };
  /* la torre dentro il mondo molle: finché è in piedi fa solo da appoggio */
  function appoggi(P) { const q = G.torre(); q.forEach((l, i) => { const s = P.torre[i]; if (!s) P.torre[i] = P.strato(G.strati[i].tipo, l, undefined, true); else s.p.forEach((p, j) => { p.x = l[j].x; p.y = l[j].y; p.a = l[j].a; }); }); }
  const nuova = () => { const P = G.pasta || new Pasta(); P.torre ??= []; P.eta ??= 0; return P; };
  function manca(g, dx) { const P = nuova(); appoggi(P); P.perso = P.strato(g.tipo, Array.from({ length: FATTA[g.tipo].n }, (_, j) => ({ x: g.x + posto(g.tipo, j), y: cima() + g.h / 2 + 2 })), () => [Math.sign(dx) * 30 + g.vx * .8, -g.vy * .6]); P.perso.z = .12; P.eta = 0; G.pasta = P; }
  /* IL CROLLO. Ogni strato parte con la velocità che la torre aveva in quel punto: ferma in basso, veloce in cima. Dove l'equilibrio ha ceduto la colla è già strappata a metà */
  function crolla(da) { const P = nuova(), h = cima(), alto = G.strati.length; appoggi(P); P.torre.forEach((s, i) => { P.libera(s, p => [G.vA * fra(p.y / h, 0, 1) ** 1.5, 0]); s.vz = Math.sin(i * 2.4) * .22; s.vg = Math.sin(i * 1.7 + 1) * .5; if (i) P.incolla(P.torre[i - 1], s, i === da ? .3 : 1); }); G.pasta = P; G.crollo = P; G.alti = alto; G.strati.length = 0; G.A = G.vA = 0; G.fermo = 0; G.tonfo = 0; suoni.crollo(); }
  function schizzi(P) { for (const b of P.botti) if (Math.random() < Math.min(.6, b.f / 1400)) br.via(b.x, TAVOLO - b.y, 2, b.tipo === 'crema' ? ['#fff6df', K.crema] : [K.biscotto, K.cacao], 90 + b.f * .12); if (P.botti.some(b => b.f > 420) && !(G.tonfo > 0)) { suoni.posa(); G.tonfo = .11; } P.botti.length = 0; }
  G.tocca = lascia;
  G.pulsante = () => !G.finito && !G.crollo && G.strati.length >= SOGLIE[0] ? 'Servilo adesso' : null;
  G.premi = () => { if (!G.pulsante()) return; const n = G.strati.length; G.finito = { punti: n, unita: n + ' strati', pizze: SOGLIE.filter(s => n >= s).length, titolo: 'Servito', testo: n >= 26 ? 'Serve una scala per mangiarlo. Il tavolo sei chiede se è una scultura.' : n >= 18 ? 'Il cliente lo guarda dal basso, con rispetto.' : 'Dignitoso. La nonna ne ha fatto uno più alto nel 1974.' }; suoni.bene(); };
  /* un attimo al rallentatore quando cede, poi il tempo torna vero: a metà velocità per sempre sembrerebbe di piuma */
  const ritmo = () => fra(.45 + (G.fermo - .5) * 1.1, .45, 1);
  G.passo = dt => {
    if (G.crollo) { const l = dt * ritmo(); G.fermo += dt; G.tonfo -= dt; if (G.fermo < 9 && !(G.fermo > 3 && G.crollo.fermo)) G.crollo.passo(l); schizzi(G.crollo); br.passo(l); /* la telecamera scende a vedere dove va a finire */ G.cam += (Math.max(0, G.crollo.cima - 420) - G.cam) * Math.min(1, dt * 3); Q.centro[0] += (fra((G.crollo.mezzo - W / 2) * U * .55, -1.3, 1.3) - Q.centro[0]) * Math.min(1, dt * 1.6); if (G.fermo > 4 && !G.finito) G.finito = { punti: 0, unita: G.alti + ' strati prima del crollo', pizze: 0, titolo: 'Crollato', testo: tira(['La tovaglia era pulita da sei minuti.', 'Tecnicamente è ancora un tiramisù. Orizzontale.', 'Tira su, dicevano. Nessuno ha parlato di tenerlo su.']) }; return; }
    G.t += dt; G.dettoT -= dt; br.passo(dt); const n = G.strati.length;
    if (G.pasta) { const P = G.pasta; G.tonfo -= dt; appoggi(P); P.passo(dt); schizzi(P); P.eta += dt; if (P.eta > 2.3) G.pasta = null; }
    if (G.giu) { G.giu.vy += 2600 * dt; G.giu.x += G.giu.vx * dt; G.giu.y -= G.giu.vy * dt; if (G.giu.y <= cima()) atterra(); }
    if (n) { const f = 1.4 / (1 + n * .09), k = (2 * Math.PI * f) ** 2, storto = G.strati.reduce((s, b) => s + b.x, 0) / n - G.strati[0].x; G.vA += (-k * (G.A - storto * .02 * n) - .8 * G.vA) * dt; G.A += G.vA * dt; for (const b of G.strati) { b.molle += (0 - b.molle) * Math.min(1, dt * 9); /* le punte frustano e si calmano, come una molla */ b.vf += (-900 * b.f - 9 * b.vf) * dt; b.f += b.vf * dt; } }
    G.camion -= dt; if (n > 5 && G.camion < 1.5 && !G.avviso) { G.avviso = 1; di('Passa un camion sulla statale…'); } if (G.camion < 0) { if (n > 5) G.vA += (Math.random() < .5 ? -1 : 1) * (24 + n * 2.5); G.camion = 10 + Math.random() * 6; G.avviso = 0; }
    G.cam += (Math.max(0, cima() - 330) - G.cam) * Math.min(1, dt * 4);
    const [d, i] = G.margine(); if (n > 1 && d < 0) crolla(i);
  };
  /* DISEGNO. Ogni strato è una pelle tesa su sei o otto ossa, una per pallina: si muovono le ossa e la scheda grafica piega la forma */
  const OSSA = 8, gS = pelle(geoSavoiardi(L * U, .4), 'savoiardi', true), gC = [0, 2.1, 4.4].map(f => pelle(geoCrema(L * U, .3, f), 'crema')), mS = MAT.opaco(), mC = MAT.umido(), scorta = []; let usati = 0;
  const INV = Object.fromEntries(Object.keys(FATTA).map(k => [k, Array.from({ length: OSSA }, (_, j) => new T.Matrix4().makeTranslation(-posto(k, Math.min(j, FATTA[k].n - 1)) * U, 0, 0))]));
  function pelle(g, tipo, intero) { const f = FATTA[tipo], a = g.attributes.position, I = new Uint16Array(a.count * 4), P = new Float32Array(a.count * 4); for (let v = 0; v < a.count; v++) { const k = fra(a.getX(v) / U / f.passo + (f.n - 1) / 2, 0, f.n - 1), i = intero ? Math.round(k) : Math.min(f.n - 2, k | 0); I[v * 4] = i; P[v * 4] = intero ? 1 : 1 - (k - i); if (!intero) { I[v * 4 + 1] = i + 1; P[v * 4 + 1] = k - i; } } g.setAttribute('skinIndex', new T.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(P, 4)); return g; }
  function molle(g, m) { const o = new T.SkinnedMesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.bind(new T.Skeleton(Array.from({ length: OSSA }, () => new T.Bone())), new T.Matrix4()); S.add(o); return o; }
  const pos = new T.Vector3(), gir = new T.Quaternion(), eul = new T.Euler(0, 0, 0, 'YZX'), mis = new T.Vector3();
  /* q = [{x, y, a}] in punti; gira = giro attorno alla verticale; s = quanto è schiacciato ogni pezzo */
  function ossa(o, tipo, q, { z = 0, gira = 0, k = 1, su = 0 } = {}) { o.skeleton.boneInverses = INV[tipo]; let cx = 0; for (const p of q) cx += p.x / q.length; const co = Math.cos(gira), si = Math.sin(gira); for (let j = 0; j < OSSA; j++) { const p = q[Math.min(j, q.length - 1)], dx = (p.x - cx) * U, s = p.s ?? 1; pos.set(X(cx) + dx * co - Math.sin(p.a || 0) * su, p.y * U + Math.cos(p.a || 0) * su, z - dx * si + (p.z || 0) * U); gir.setFromEuler(eul.set(0, gira, p.a || 0)); mis.set(k * (2 - s) ** .5, k * s, k * (2 - s)); o.skeleton.bones[j].matrixWorld.compose(pos, gir, mis); } }
  function strato(b, i, q, come) { let m = scorta[usati]; if (!m) m = scorta[usati] = molle(gS, mS); usati++; m.visible = m.castShadow = true; const crema = b.tipo === 'crema'; m.geometry = crema ? gC[(i >> 1) % 3] : gS; m.material = crema ? mC : mS; ossa(m, b.tipo, q, come); return m; }
  const dritto = (tipo, x, y, a = 0, f = 0, s = 1) => Array.from({ length: FATTA[tipo].n }, (_, j) => { const o = posto(tipo, j), u = o / (L / 2); return { x: x + o * Math.cos(a), y: y + o * Math.sin(a) + f * (u * u - .33), a: a + Math.atan(2 * f * u / (L / 2)), s }; });
  const cacao = molle(pelle(geoCacao(L * U), 'crema'), MAT.opaco()); cacao.castShadow = false;
  /* il cacao sta sull'ultimo strato e ne segue la forma, qualunque sia il numero di pezzi sotto */
  const spolvera = (q, come) => { cacao.visible = true; ossa(cacao, 'crema', Array.from({ length: 8 }, (_, j) => { const k = j / 7 * (q.length - 1), i = Math.min(q.length - 2, k | 0), t = k - i, a = q[i], b = q[i + 1]; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, a: a.a + (b.a - a.a) * t }; }), come); };
  /* i due tipi si creano subito, così i materiali sono pronti prima del primo tocco */ scorta.push(molle(gS, mS), molle(gC[0], mC)); for (const o of [...scorta, cacao]) ossa(o, 'crema', dritto('crema', W / 2, 0));
  /* l'ombra di chi galleggia: cade a piombo sull'ultimo strato e si taglia dove finisce l'appoggio. Quella della lampada finirebbe sul muro, spostata, e ingannerebbe */
  const ombra = new T.Mesh(new T.PlaneGeometry(1, 1.3), new T.MeshBasicMaterial({ color: 0x1a0a04, transparent: true, opacity: .42, depthWrite: false })); ombra.rotation.x = -Math.PI / 2; S.add(ombra);
  let inclina = 0, xp = W / 2;
  G.Q = Q; G.disegna = (c, dt) => {
    usati = 0; ombra.visible = cacao.visible = false; const y = cima(), u = G.strati.at(-1), T0 = G.torre();
    T0.forEach((q, i) => { const b = G.strati[i], s = 1 - .16 * b.molle; for (const p of q) p.s = s; strato(b, i, q); }); if (u) spolvera(T0.at(-1), { su: u.h / 2 * U + .012 });
    if (G.pasta) { const P = G.pasta, l = G.crollo ? dt * ritmo() : dt; P.strati.forEach(s => { if (s.ferma) return; if (s !== P.perso && !P.fermo && P.t > .3) { s.z = fra(s.z + s.vz * l, -.5, .6); s.g = fra(s.g + s.vg * l, -.45, .45); } strato(s, P.strati.indexOf(s), s.p, { z: s === P.perso ? .12 : s.z, gira: s.g, k: s === P.perso && !G.crollo ? fra((2.3 - P.eta) * 4, .01, 1) : 1 }); });
      /* il velo di cacao resta finché l'ultimo strato è intero, poi è polvere */ const c0 = G.crollo && P.torre.at(-1); if (c0 && !G.polvere) { if (c0.p.slice(0, -1).every(p => !P.fili || P.fili.has(p)) && G.fermo < 1.1) spolvera(c0.p, { z: c0.z, gira: c0.g, su: FATTA[c0.tipo].r * U + .012 }); else { G.polvere = 1; for (const p of c0.p) br.via(p.x, TAVOLO - p.y - 20, 5, [K.cacao, K.caffe], 150); } } }
    /* il pezzo in arrivo galleggia: si piega verso dove sta andando, come un vassoio portato in fretta, e si raddrizza appena lo lasci */
    if (G.giu) { const g = G.giu; inclina *= Math.exp(-dt * 16); /* cadendo le punte restano indietro: è l'aria più l'inerzia */ strato(g, G.strati.length, dritto(g.tipo, g.x, g.y + g.h / 2, -inclina, Math.min(9, g.vy * .008))); }
    else if (!G.crollo && !G.finito) { const n = G.strati.length, tipo = n % 2 ? 'crema' : 'savoiardi', x = gru(), v = dt > 0 ? (x - xp) / dt : 0; inclina += (fra(v * .00042, -.22, .22) - inclina) * Math.min(1, dt * 10); xp = x; strato({ tipo }, n, dritto(tipo, x, cima() + 300 + alt(n) / 2 + Math.sin(G.t * 3.1) * 5, -inclina, -3.5 + Math.sin(G.t * 5.2) * 2.5), { gira: Math.sin(G.t * 1.7) * .06 }).castShadow = false;
      const cx = u ? u.x + spinta(y) : W / 2, largo = u ? L : 340, a = Math.max(x - L / 2, cx - largo / 2), z = Math.min(x + L / 2, cx + largo / 2); if (z - a > 2) { ombra.visible = true; ombra.position.set(X((a + z) / 2), y * U + (u ? .055 : .03), 0); ombra.scale.set((z - a) * U, 1, 1); } }
    for (let i = usati; i < scorta.length; i++) scorta[i].visible = false;
    const paura = G.crollo || Math.abs(G.A) > 26; F.mostra(paura ? 1 : 0); F.G.position.y = -1.55 + (paura ? Math.abs(Math.sin(G.t * 16 + G.fermo * 16)) * .07 : Math.sin(G.t * 2.4) * .02); F.G.rotation.z = paura ? Math.sin((G.t + G.fermo) * 21) * .02 : 0; br.disegna();
    if (G.crollo && !G.botto) { G.botto = 1; Q.scossa = .13; } Q.su = G.cam * U;
    scritta(c, String(G.crollo ? G.alti : G.strati.length), W / 2, 74, 92, K.crema, { bordo: K.caffe }); scritta(c, 'strati · pizze a 10, 18 e 26', W / 2, 134, 28, K.crema, { peso: 700, bordo: K.caffe });
    if (G.dettoT > 0 && !G.crollo) fumetto(c, G.detto, vista.w > 1250 ? W / 2 + 440 : W / 2, vista.h - (G.pulsante() && vista.w <= 1250 ? 130 : 40), 520, K.senape, 34, false);
  };
  return G;
}
