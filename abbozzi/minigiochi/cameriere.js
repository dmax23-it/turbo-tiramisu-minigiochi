/* IL CAMERIERE. Il pilota del giocatore, in divisa, attraversa la sala. La pila è un pendolo rovesciato: cade dalla parte in cui pende e la salvi portandoci sotto la mano.
   a = quanto in fretta scappa, b = quanto la mano la riprende. Ogni tavolo aggiunge un piatto, il dodicesimo è un'oliva. */
import { W, H, K, fra, tira, scritta, tondo, cade, suoni, fumetto, asse, senzaMani } from './comune.js';
import { T, U, X, Mondo, Briciole, Pupazzo, cameriere3, MAT, cosa, tornio, cilindro, scatola, stanza, mensola, finestra, quadretto, paralume, tavolino, semina } from './mondo.js';
import { portata3 } from './cibo.js';
const TERRA = 960, OGNI = 5.2, CADE = .62;
const PORTATE = [['piatto', 116, 16], ['zuppa', 96, 34], ['piatto', 124, 16], ['bicchieri', 100, 44], ['piatto', 110, 16], ['pollo', 104, 40], ['piatto', 118, 16], ['torta', 92, 38], ['moka', 44, 50], ['piatto', 90, 14], ['budino', 58, 34], ['oliva', 16, 16]];
const INTOPPI = ['Il gatto!', 'Pavimento bagnato!', 'Un bambino in triciclo!', 'La sedia del tavolo tre!', 'Un applauso improvviso!', 'Lo zio che fa il brindisi!'];
export const nome = 'Il cameriere', aiuto = 'Tieni premuto a destra o a sinistra, o usa le frecce: porta la mano sotto la pila, dalla parte in cui cade.';
export function nuovo(pil) {
  semina(23); const Q = new Mondo({ centro: [0, 4.15], mezzo: [3.05, 5.4], giu: .12, sfondo: 0x2a0f0a }).luci({ da: [0, 11, 8.5], largo: .7, cielo: .6 }), S = Q.S;
  const F = cameriere3(Q, pil, 400), br = new Briciole(Q, 0, F.manoZ), PX = W / 2 - F.mano[0];
  stanza(Q, { z: -4.8, terra: 0, alto: 16, intona: '#b5523a', zoccolo: 2.4 });
  const G = { finito: null, th: 0, v: 0, u: 0, t: 0, metri: 0, pila: [PORTATE[0]], prossimo: 2.2, intoppo: 6, avviso: null, crollo: null, fermo: 0, detto: 'Tavolo dodici. Ti prego.', dettoT: 2, arrivo: 0 };
  const di = (t, d = 1.7) => { G.detto = t; G.dettoT = d; };
  G.tocca = () => {}; G.pulsante = () => null; G.premi = () => {}; G.comando = null;      /* comando: solo per le prove automatiche */
  const vx = () => PX + F.mano[0] + G.u * 46, SOPRA = Math.max(...F.mani.map(m => m[1])) + 5, vy = () => TERRA - SOPRA;
  /* il primo piatto è appoggiato in piano sul vassoio: non ha niente sotto su cui dondolare, segue il vassoio e basta. La pila pende dal secondo in su */
  const posti = () => { let h = 0; return G.pila.map((p, i) => { const yv = h + p[2] / 2; h += p[2]; if (!i) return { p, x: vx(), y: vy() - yv, a: -G.u * .12 }; const y = yv - G.pila[0][2]; return { p, x: vx() + Math.tan(G.th) * y * .9 + G.th * y * y * .0011, y: vy() - yv, a: G.th * (.35 + y * .002) }; }); };
  G.passo = dt => {
    if (G.crollo) { G.fermo += dt; const l = dt * (G.fermo < 1.3 ? .4 : 1); for (const o of G.crollo) cade(o, l, TERRA); br.passo(l); if (G.fermo > 3.2 && !G.finito) { const n = G.persi, pizze = n >= 11 ? 2 : n >= 8 ? 1 : 0; G.finito = { punti: n, unita: n + (n === 1 ? ' portata' : ' portate') + ' su 12', pizze, titolo: n === 12 ? 'Per un’oliva' : 'Mancia: zero', testo: n === 12 ? 'Undici portate salve per tre minuti. Poi l’oliva.' : tira(['Il proprietario conta i cocci. A voce alta.', 'Il tavolo quattro applaude. Il proprietario no.', 'Il gatto, invece, ha cenato benissimo.']) }; } return; }
    G.t += dt; G.dettoT -= dt; G.metri += dt * 150; br.passo(dt); const n = G.pila.length;
    G.u += ((G.comando ? G.comando(G) : asse()) - G.u) * Math.min(1, dt * 14);
    if (n > 1) { const a = 2 + n * .16, passo = Math.sin(G.t * 7.5) * (.18 + n * .015); G.v += (a * G.th - 4 * G.u - 1.1 * G.v + passo) * dt; G.th += G.v * dt; }
    if (n < 12) { G.prossimo -= dt; if (G.prossimo <= 0) { G.pila.push(PORTATE[n]); G.prossimo = OGNI; G.v += (Math.random() < .5 ? -1 : 1) * (.10 + n * .008); suoni.posa(); di(n === 11 ? 'E l’oliva. Con calma.' : tira(['Già che va in cucina…', 'Mi porta via anche questo?', 'Tanto un piatto in più…', 'Lei ha due mani, no?', 'Questo scotta.']), 1.5); if (n === 11) G.arrivo = 8; } }
    else { G.arrivo -= dt; if (G.arrivo <= 0 && !G.finito) { G.finito = { punti: 13, unita: '12 portate su 12', pizze: 3, titolo: 'In cucina, intero', testo: 'Il cuoco guarda la pila, guarda te e dice: «Erano per il tavolo dodici.»' }; suoni.bene(); } }
    G.intoppo -= dt; if (n > 1 && G.intoppo < 1.1 && !G.avviso) G.avviso = { t: tira(INTOPPI), v: Math.random() < .5 ? -1 : 1 };
    if (G.intoppo < 0) { if (G.avviso) { G.v += G.avviso.v * (.42 + n * .016); suoni.male(); } G.avviso = null; G.intoppo = 5 + Math.random() * 4; }
    if (n && Math.abs(G.th) > CADE) { G.persi = n; G.botto = 1; G.crollo = posti().map(o => ({ x: o.x, y: o.y, a: o.a, w: o.p[1], h: o.p[2], p: o.p, vx: Math.sign(G.th) * (80 + (vy() - o.y) * .42) + (Math.random() - .5) * 60, vy: -40 * Math.random(), va: Math.sign(G.th) * (1 + Math.random() * 2) })); br.via(vx(), vy() - 60, 26, ['#fff', K.rosso, K.senape, K.verde], 260, TERRA); G.pila = []; G.avviso = null; suoni.crollo(); }
  };
  /* LA SALA. Quattro moduli larghi 10 che scorrono e rientrano dall'altra parte: il corridoio non finisce mai. La lontananza la fa la prospettiva, non due velocità diverse */
  const LM = 10, NM = 4, sala = Array.from({ length: NM }, (_, i) => { const m = new T.Group(); S.add(m); const g = (o, x, y, z) => Q.metti(o, x, y, z, m);
    g(finestra(2.2, 2.7), -3, 4.9, -4.75); g(mensola(2.9), 1.1, 2.75, -4.5); g(quadretto(i, 1.7, 1.25), 1.3, 5.2, -4.75); g(quadretto(i + 1, 1, 1.25), 3.9, 4.6, -4.75); g(paralume(), -.9, 6.9, -2.9); const t = g(tavolino(1.05, 1.5), -.9, 0, -3.1); g(portata3([['pollo', 104, 40], ['torta', 92, 38], ['zuppa', 96, 34], ['bicchieri', 100, 44]][i]), -.9, 1.72, -3); return m; });
  /* i clienti: parenti alla lontana del pilota, in piedi dietro al tavolo e molto coinvolti */
  [{ capelli: 'chignon', tinta: 0xb9b2a6, corpo: 'barile', disegno: 'pois', tuta: 0x2f5fb0, posa: 'saluta' }, { capelli: 'pelato', baffi: 'baffoni', corpo: 'barile', disegno: 'strisce', tuta: 0x3f6a4a, posa: 'conserte' }, { capelli: 'afro', tinta: 0x1a1718, corpo: 'stecco', disegno: 'righe', tuta: 0x8a2f5a, posa: 'esulta' }, { capelli: 'ricci', tinta: 0xd9a03c, corpo: 'triangolo', disegno: 'cuoco', tuta: 0xf6ecd8, posa: 'sui fianchi' }].forEach((d, i) => { const p = { ...senzaMani(pil), sopra: 'niente', collo: 'niente', ...d }; for (const k in pil) if (typeof pil[k] === 'number' && !['tinta', 'pelle', 'tuta', 'accento', 'iride', 'numero'].includes(k)) p[k] = 0; const f = new Pupazzo({ S: sala[i] }, [[p]], 330); f.mostra(0); f.G.position.set(-.5, 0, -4.05); f.G.rotation.y = -.25; });
  for (const x of [-3.4, 3.4]) Q.lampada(x, 5.4, -2.6, 13);
  /* porta della cucina: arriva alla fine, con la luce che esce */
  const porta = new T.Group(); { const l = new T.Mesh(new T.PlaneGeometry(2.2, 4.6), new T.MeshBasicMaterial({ color: 0xffd894 })); l.position.set(0, 2.3, .05); const n = document.createElement('canvas'); n.width = 512; n.height = 128; const x = n.getContext('2d'); x.fillStyle = '#3a2219'; x.fillRect(0, 0, 512, 128); scritta(x, 'CUCINA', 256, 68, 96, '#f2b52c'); const q = new T.CanvasTexture(n); q.colorSpace = T.SRGBColorSpace; const s = new T.Mesh(new T.PlaneGeometry(2.4, .6), new T.MeshBasicMaterial({ map: q })); s.position.set(0, 5.2, .12); porta.add(l, s, cosa([[scatola(.3, 4.8, .3), 0x3a2219, { p: [-1.2, 2.4, .1] }], [scatola(.3, 4.8, .3), 0x3a2219, { p: [1.2, 2.4, .1] }], [scatola(2.7, .3, .3), 0x3a2219, { p: [0, 4.75, .1] }]])); porta.position.z = -4.1; porta.visible = false; S.add(porta); }
  /* i tavoli da cui si raccoglie: passano dietro al cameriere, uno ogni portata */
  const tavoli = [0, 1, 2, 3].map(() => { const t = tavolino(.95, 1.62); S.add(t); return t; }), TZ = -1.35, piatti = PORTATE.map(p => { const o = portata3(p); o.visible = false; o.rotation.order = 'YZX'; S.add(o); return o; });
  const vassoio = new T.Group(); vassoio.add(cosa([[tornio([[0, -.045], [.86, -.045], [.95, .03], [.93, .04], [.85, -.02], [0, -.02]], 44), 0xe2e5e8]], MAT.metallo())); S.add(vassoio); const voli = [-9]; let f0 = 0, ora = 0;      /* ora = orologio del solo disegno */
  G.Q = Q; G.disegna = (c, dt) => { ora += dt;
    const s = G.metri * U; sala.forEach((m, i) => { m.position.x = ((i * LM - s + LM * 1.5) % (NM * LM) + NM * LM) % (NM * LM) - LM * 1.5; });
    const n = G.crollo ? G.persi : G.pila.length, passo = OGNI * 1.5, x0 = X(PX + 60) + G.prossimo * 1.5; tavoli.forEach((t, i) => { const k = i - 1, q = n + k; t.position.set(x0 + k * passo, 0, TZ); t.visible = q >= 0 && q < 12; if (k >= 0 && q < 12 && n < 12) { const o = piatti[q]; o.visible = true; o.position.set(x0 + k * passo, 1.62 + PORTATE[q][2] * U / 2 + .01, TZ); o.rotation.set(0, 0, 0); } });
    if (n >= 12) tavoli.forEach((t, i) => { t.position.x = x0 - (i + 1) * passo - (8 - G.arrivo) * 1.5; t.visible = true; }); porta.visible = n >= 12 && !G.crollo; porta.position.x = X(PX) + 1 + G.arrivo * 1.5;
    /* la faccia e il passo */ const paura = G.crollo || Math.abs(G.th) > .3; f0 = G.t * 9.5; F.cammina(paura ? 1 : 0, G.crollo ? 0 : f0); F.G.position.set(X(PX + G.u * 46), 0, 0);
    /* il vassoio è appoggiato sul punto più alto della mano, che camminando sale e scende: con lui tutta la pila */ const Z = F.manoZ, su = (F.sopra(G.crollo ? 0 : f0)[1] + 5 - SOPRA) * U; vassoio.position.set(X(vx()), (TERRA - vy()) * U + su, Z); vassoio.rotation.z = G.u * .12;
    if (G.crollo) { vassoio.position.y = Math.max(.12, vassoio.position.y - Math.max(0, G.fermo - .25) ** 2 * 5); /* scivola in avanti prima di cadere, se no passa attraverso il braccio */ vassoio.position.z = Z + Math.min(1.7, G.fermo * 4.2); vassoio.rotation.z = Math.min(.06, G.fermo); G.crollo.forEach((o, i) => { if (o.z === undefined) { o.z = Z; o.vz = ((i * 37 % 11) / 10 - .25) * 1.6; o.g = 0; } const l = dt * (G.fermo < 1.3 ? .4 : 1); if (Math.abs(o.vx) > 5) { o.z = fra(o.z + o.vz * l, -1, 2); o.g += o.vz * l; } const m = piatti[i]; m.position.set(X(o.x), (TERRA - o.y) * U, o.z); m.rotation.set(0, o.g, -o.a);
        /* cocci: quando un piatto tocca terra la prima volta */ if (!o.rotto && TERRA - o.y < Math.max(o.w, o.h) * .5 + 4) { o.rotto = 1; br.via(o.x, TERRA - 12, 9, ['#ffffff', '#f3ead8', K.rosso, K.senape], 210, TERRA); Q.scossa = Math.min(.14, Q.scossa + .05); } }); }
    else posti().forEach((o, i) => { const m = piatti[i]; if (voli[i] === undefined) voli[i] = ora; m.visible = true; const k = fra((ora - voli[i]) / .26, 0, 1), e = k * k * (3 - 2 * k), px = X(PX + 60) - (ora - voli[i]) * 1.5, py = 1.62 + o.p[2] * U / 2, y = (TERRA - o.y) * U + su; m.position.set(px + (X(o.x) - px) * e, py + (y - py) * e + Math.sin(k * Math.PI) * .5, TZ + (Z - TZ) * e); m.rotation.set(0, 0, -o.a * e); });
    br.disegna();
    scritta(c, n + ' / 12', W / 2, 74, 86, K.crema, { bordo: K.caffe }); scritta(c, 'portate · pizze a 8, 11 e in cucina', W / 2, 134, 28, K.crema, { peso: 700, bordo: K.caffe });
    if (G.avviso) { const sx = G.avviso.v > 0 ? 'spinge a destra →' : '← spinge a sinistra'; tondo(c, 90, 168, 540, 92, 14, K.senape); scritta(c, G.avviso.t, W / 2, 198, 36, K.caffe); scritta(c, sx, W / 2, 236, 26, K.caffe, { peso: 600 }); } else if (G.dettoT > 0 && !G.crollo) fumetto(c, G.detto, 480, 262, 400);
  };
  return G;
}
