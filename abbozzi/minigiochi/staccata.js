/* STACCATA AL TAVOLO, BOZZA GRIGIA (31 dicembre 2026, idea scelta da Lorenzo). L'auto arriva lanciata, chi gioca decide SOLO quando frenare: il muso deve fermarsi sulla tovaglia stesa davanti al tavolo.
   La frenata non è finta: è il passo di fisica del gioco (js/fisica3d.js) con l'auto di serie, freno a fondo e ABS, su un piano d'asfalto (stato.mode = 'piazzale'). Il mondo è a scatole grigie apposta: prima si vede se diverte.
   Misure in metri. Il bordo del tavolo sta a x = 0, l'auto arriva da x negativo. Fisica: x avanti, y a sinistra, z in alto; disegno: X = x, Y = z, Z = -y. */
import { stato } from '../../js/stato.js';
import { P, CAR, DEF, CARS, BASE_ASSETTO, carPreset, fabbrica, gommaSerie, cedimento, altBar } from '../../js/parametri.js';
import { nuovaAuto, conAuto, step, angoloRuota } from '../../js/fisica.js';
import '../../js/fisica3d.js';
import { costruisciAuto } from '../../js/carrozzeria.js';
import { cerchioDi } from '../../js/cerchi.js';
import { K, fra, tira, scritta, tondo, suoni, nota, contesto, audio } from './comune.js';
import { T, disegnatore, vista } from './mondo.js';

export const nome = 'Staccata al tavolo', aiuto = 'L’auto arriva lanciata: tocca una volta sola per frenare. Il muso deve fermarsi sulla tovaglia, prima del tavolo. Tre bicchieri rotti e si chiude.';
const ASCIUTTO = 1, BAGNATO = .7, GHIACCIO = .22, FONDO = { 1: 'asciutto', .7: 'bagnato', .22: 'ghiaccio' };      /* gli stessi tre valori del cursore «Fondo» del gioco (SURF in parametri.js) */
/* LA SCALETTA, tutta qui in vista: [auto, km/h, fondo, tovaglia in metri]. Da un tavolo all'altro cambia una cosa sola alla volta, se no è tirare a indovinare */
export const SCALETTA = [['classica', 60, ASCIUTTO, 9], ['classica', 80, ASCIUTTO, 9], ['classica', 100, ASCIUTTO, 8.5], ['classica', 100, BAGNATO, 8.5], ['cinghiale', 80, ASCIUTTO, 8], ['cinghiale', 100, ASCIUTTO, 7.5], ['porchetta', 100, ASCIUTTO, 7], ['porchetta', 140, ASCIUTTO, 7], ['porchetta', 140, BAGNATO, 6.5], ['merenders', 90, ASCIUTTO, 6], ['merenders', 90, BAGNATO, 6], ['classica', 50, GHIACCIO, 6]];
export const TARA = { vite: 3, bacio: 1, premio: 1, minima: 3.5, stringe: .5, attesa: 3, sorpresa: .7 };      /* bacio: sotto questo spazio dal tavolo la tovaglia dopo è più lunga di «premio». attesa e sorpresa: secondi di rincorsa prima del punto giusto, così non si gioca contando */
const PIZZE = [4, 8, 12], BENE = ['Servito!', 'Il tavolo è vostro.', 'Pane e coperto offerti.', 'Parcheggio da manuale.'], CORTO = ['Troppo presto: il cameriere non arriva fin lì.', 'Troppo presto: vi portiamo il conto col binocolo?'], LUNGO = ['Troppo tardi: il tavolo 7 ha cambiato indirizzo.', 'Troppo tardi: gli spaghetti sono sul cofano.'];
const livello = n => { if (n < SCALETTA.length) return SCALETTA[n]; const [a, v, f] = SCALETTA[3 + (n * 5) % (SCALETTA.length - 3)], giro = n - SCALETTA.length; return [a, f === GHIACCIO ? v : v + 10 + Math.floor(giro / 4) * 5, f, Math.max(TARA.minima, 6 - giro * TARA.stringe)]; };

/* ---------- l'auto, coi parametri di serie del gioco: nessun ritocco nascosto ---------- */
const auto = (k, fondo) => nuovaAuto({ ...DEF, ...BASE_ASSETTO, ...carPreset(k), ...(fabbrica(k) || {}), gomma: gommaSerie(k), surface: fondo, tc: 1, abs: 1 });
const DT = 1 / 240, vel = c => Math.hypot(c.vx, c.vy);
function lancia(A, x, v) { Object.assign(A.car, { x, y: 0, h: 0, vx: v, vy: 0, r: 0, rdOK: false }); }
function muovi(A, v, frena) { const c = A.car; A.input.brake = frena ? 1 : 0; A.input.gas = frena ? 0 : fra(.15 + (v - vel(c)) * .6, 0, 1); step(DT); stato.simT += DT; }
/* quanto spazio ci vuole davvero: si misura facendo la frenata in silenzio, non con una formula */
function misuraFrenata(k, v, fondo) { const A = auto(k, fondo); stato.mode = 'piazzale'; lancia(A, 0, v); return conAuto(A, () => { for (let i = 0; i < 480; i++) muovi(A, v, false); const x = A.car.x; for (let i = 0; i < 9600 && vel(A.car) > .06; i++) muovi(A, v, true); return A.car.x - x; }); }

/* ---------- suono povero ma vero: il motore segue la velocità, le gomme fischiano se frenano. Se il gioco si ferma tacciono da soli in due decimi ---------- */
function voce() {
  let n = null; const vol = (g, v) => { const t = contesto().currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, .03); g.gain.setTargetAtTime(0, t + .15, .05); };
  return { dai(v, fischio) { const A = contesto(); if (!A || audio.muto) return; if (!n) { const o = A.createOscillator(), f = A.createBiquadFilter(), g = A.createGain(), b = A.createBufferSource(), q = A.createBiquadFilter(), h = A.createGain(), m = A.createBuffer(1, A.sampleRate, A.sampleRate), d = m.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; b.buffer = m; b.loop = true; o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 420; q.type = 'bandpass'; q.frequency.value = 1150; q.Q.value = 5; g.gain.value = h.gain.value = 0; o.connect(f).connect(g).connect(A.destination); b.connect(q).connect(h).connect(A.destination); o.start(); b.start(); n = { o, b, g, h }; }
    n.o.frequency.setTargetAtTime(38 + v * 2.4, A.currentTime, .04); vol(n.g, .05 + v * .0012); vol(n.h, fischio); }, taci() { if (n) { try { n.o.stop(); n.b.stop(); } catch (_) { /* già fermi */ } n = null; } } };
}

/* ---------- mondo grigio ---------- */
const grigio = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .9, ...o });
class Strada {
  constructor() {
    const S = this.S = new T.Scene(); this.cam = new T.PerspectiveCamera(46, 1, .3, 500); this.k = 0; this.scossa = 0; S.background = new T.Color(0xc9ccd0); S.fog = new T.Fog(0xc9ccd0, 90, 330);
    const l = this.sole = new T.DirectionalLight(0xffffff, 2.2); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 }); l.shadow.bias = -.0005; l.shadow.normalBias = .03; S.add(l, l.target, new T.HemisphereLight(0xffffff, 0x777777, 1.3));
    this.suolo = this.piano(700, 80, grigio(0x85888c), -200, 0, 0); this.righe = grigio(0xe8e8e8); for (let x = -400; x < -14; x += 10) this.piano(3, .18, this.righe, x, .012, 0); for (const z of [-5, 5]) this.piano(500, .16, this.righe, -240, .012, z);
    /* cartelli della distanza, come prima di una staccata vera: servono a prendere le misure */
    for (const d of [25, 50, 75, 100, 150, 200]) for (const z of [-6.2, 6.2]) { const t = document.createElement('canvas'); t.width = 128; t.height = 96; const x = t.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 96); scritta(x, d + '', 64, 50, 66, '#222'); const m = new T.CanvasTexture(t); m.colorSpace = T.SRGBColorSpace; this.scatola(.12, 1.2, .12, grigio(0x666666), -d, .6, z); const c = this.scatola(.06, 1.2, 1.6, [new T.MeshBasicMaterial({ color: 0x888888 }), new T.MeshBasicMaterial({ map: m, fog: false }), ...Array(4).fill(grigio(0x888888))], -d, 1.8, z); c.castShadow = false; }
    const q = document.createElement('canvas'); q.width = q.height = 64; const x = q.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.fillStyle = 'rgba(205,40,32,.6)'; x.fillRect(0, 0, 32, 64); x.fillRect(0, 0, 64, 32); this.tq = new T.CanvasTexture(q); this.tq.colorSpace = T.SRGBColorSpace; this.tq.wrapS = this.tq.wrapT = T.RepeatWrapping; this.tq.anisotropy = 8;
    this.tov = this.piano(1, 4.4, new T.MeshStandardMaterial({ map: this.tq, roughness: 1 }), 0, .02, 0); this.segni = [-.75, .75].map(z => this.piano(1, .22, grigio(0x2c2d2f), 0, .03, z)); this.prima = this.piano(.35, 4.4, new T.MeshBasicMaterial({ color: 0xff6a45 }), 0, .035, 0); this.prima.visible = false;
    /* tavolo, piatti e due sedie: ognuno un pezzo libero, così se arrivi lungo volano */
    this.pezzi = [[1.3, .1, 2.4, 0xb9bcc0, .7, .78, 0], [.12, .74, .12, 0x7c7f83, .7, .37, -.8], [.12, .74, .12, 0x7c7f83, .7, .37, .8], [.5, .9, .5, 0x9a9da1, 1.75, .45, -.6], [.5, .9, .5, 0x9a9da1, 1.75, .45, .6]].map(([a, b, c, k, X, Y, Z]) => this.libero(this.scatola(a, b, c, grigio(k), X, Y, Z), X, Y, Z, b / 2));
    for (const [X, Z] of [[.45, -.7], [.45, .65], [.95, 0]]) { const m = new T.Mesh(new T.CylinderGeometry(.22, .16, .05, 20), grigio(0xffffff, { roughness: .4 })); m.castShadow = true; S.add(m); this.pezzi.push(this.libero(m, X, .86, Z, .03)); } this.scatola(1, 5, 22, grigio(0xa9adb1), 14, 2.5, 0); this.scatola(1.1, 2.4, 1.6, grigio(0x6d7074), 13.6, 1.2, 0);
    this.auto = {};
  }
  piano(a, b, m, x, y, z) { const o = new T.Mesh(new T.PlaneGeometry(a, b), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; this.S.add(o); return o; }
  scatola(a, b, c, m, x, y, z) { const o = new T.Mesh(new T.BoxGeometry(a, b, c), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; this.S.add(o); return o; }
  libero(o, x, y, z, r) { return { o, casa: [x, y, z], r, v: null }; }
  apparecchia(zona, fondo) { for (const p of this.pezzi) { p.o.position.set(...p.casa); p.o.rotation.set(0, 0, 0); p.v = null; } this.tov.scale.x = zona; this.tov.position.x = -zona / 2; this.tq.repeat.set(zona / 1.1, 4); const m = this.suolo.material; m.color.set(fondo === GHIACCIO ? 0xc3dbe8 : fondo === BAGNATO ? 0x4d545c : 0x85888c); m.roughness = fondo === ASCIUTTO ? .95 : .25; for (const s of this.segni) s.visible = false; }
  botta(v) { for (const p of this.pezzi) p.v = [v * (.5 + Math.random() * .5), 1.5 + Math.random() * v * .28, (p.casa[2] + Math.random() - .5) * v * .25, Math.random() * 9 - 4, Math.random() * 9 - 4]; this.scossa = Math.min(.5, v * .04); }
  /* la carrozzeria vera del gioco. Si costruisce una volta sola per auto */
  monta(k) { for (const q in this.auto) this.auto[q].g.visible = false; let M = this.auto[k]; if (!M) { const A = costruisciAuto({ ...CAR(), cerchio: cerchioDi(k, null) }, false, 1.5, Math.max(stato.T / 2, 1.005), disegnatore(), true, false), g = new T.Group(); g.add(A.body, ...A.wheels.map(w => w.hold)); this.S.add(g); M = this.auto[k] = { ...A, g, gira: 0 }; } M.g.visible = true; this.M = M; }
  /* posa dell'auto: le stesse formule di poseCar (vista3d.js), senza le parti che servono solo in pista: buche, ponte, gomma che si deforma */
  posa(c, d, dt) { const M = this.M, b = c.b3; if (!b) return; const [qw, qx, qy, qz] = b.q, [cF, cR] = cedimento(), h = altBar() - (cF + cR) / 2, su = [2 * (qx * qz + qw * qy), 2 * (qy * qz - qw * qx), 1 - 2 * (qx * qx + qy * qy)], a = stato.L * (1 - P.wf), e = stato.L * P.wf, clr = P.clrR + (P.clrF - P.clrR) * ((a - e) / 2 + .05 + e) / (a + e), rd = c.rd || [0, 0, 0, 0];
    M.g.position.set(b.p[0] - h * su[0], b.p[2] - h * su[2], -(b.p[1] - h * su[1])); M.g.quaternion.set(qx, qz, -qy, qw); M.body.position.set((a - e) / 2 + .05, .68 + M.rMed - .32 + (clr - .25) - (cF + cR) / 2, 0); M.body.rotation.set(0, 0, -(c.th || 0) * .5 + (P.clrF - P.clrR) / stato.L); M.gira -= vel(c) / P.rRuota * dt;
    const m = M.passoDis, cx = (a - e) / 2; M.wheels.forEach((w, i) => { const s = i % 2 ? 1 : -1; w.hold.position.set(m ? cx + (i < 2 ? m : -m) / 2 : i < 2 ? a : -e, (w.r ?? .48) + rd[i], s * (w.z ?? 1)); w.hold.rotation.y = i < 2 ? angoloRuota(d, -s * stato.T / 2) : 0; w.spin.scale.setScalar(w.sc ?? 1.5); w.spin.rotation.z = M.gira; }); if (M.stop) M.stop.color.set(this.stop ? 0xff5040 : 0x8a2a24); }
  prepara() { this.guarda(0); disegnatore().compile(this.S, this.cam); }
  /* due sguardi: in corsa da dietro, coi cartelli davanti; quando l'auto è quasi ferma si passa di fianco, dove si vede bene quanto manca */
  guarda(dt) { const x = this.x || 0, lato = this.laterale ? 1 : 0; this.k += (lato - this.k) * (1 - Math.exp(-dt * 4.5)); const k = this.k * this.k * (3 - 2 * this.k), asp = vista.asp, largo = Math.max(9, this.mostra || 9), D = largo / 2 / (Math.tan(this.cam.fov * Math.PI / 360) * Math.max(.45, asp)), f = (a, b) => a + (b - a) * k, cx = (this.fuoco ?? x), s = this.scossa *= Math.exp(-dt * 3.5), t = performance.now() / 40;
    this.cam.aspect = asp; this.cam.position.set(f(x - 12.5, cx) + Math.sin(t) * s, f(5.6, 2.4 + D * .28) + Math.cos(t * 1.3) * s, f(0, D)); this.cam.lookAt(f(x + 12, cx), f(.4, .7), 0); this.cam.updateProjectionMatrix(); this.sole.position.set(x + 5, 16, 7); this.sole.target.position.set(x + 1, 0, 0); }
  rendi(dt) { for (const p of this.pezzi) if (p.v) { const o = p.o.position; p.v[1] -= 9.8 * dt; o.x += p.v[0] * dt; o.y += p.v[1] * dt; o.z += p.v[2] * dt; p.o.rotation.x += p.v[3] * dt; p.o.rotation.z += p.v[4] * dt; if (o.y < p.r) { o.y = p.r; p.v[1] *= -.3; for (const i of [0, 2, 3, 4]) p.v[i] *= .6; } } this.guarda(dt); disegnatore().render(this.S, this.cam); }
  butta() { this.S.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose?.(); } }); this.sole.shadow.map?.dispose(); }
}

export function nuovo() {
  const Q = new Strada(), V = voce(); const butta = Q.butta.bind(Q); Q.butta = () => { V.taci(); butta(); };
  const G = { Q, n: 0, serviti: 0, vite: TARA.vite, premio: 0, fase: 'arriva', t: 0, finito: null, prove: [], baci: 0,
    /* prepara il tavolo n; «ancora» = lo stesso di prima dopo un errore, col segno arancione dove avevi frenato */
    tavolo(ancora) { const [k, kmh, fondo, zona] = livello(G.n); stato.mode = 'piazzale'; Object.assign(G, { k, kmh, fondo, fase: 'arriva', t: 0, msg: '', frenaA: null, spazio: ancora ? G.spazio : misuraFrenata(k, kmh / 3.6, fondo) }); if (!ancora) { G.zona = zona + G.premio; G.premio = 0; G.vecchia = null; }
      G.A = auto(k, fondo); conAuto(G.A, () => { G.muso = stato.L * (1 - P.wf) + (CAR().ovF || .8); Q.monta(k); }); lancia(G.A, -(G.muso + G.zona / 2 + G.spazio + kmh / 3.6 * (TARA.attesa + (Math.random() * 2 - 1) * TARA.sorpresa)), kmh / 3.6);
      Q.apparecchia(G.zona, fondo); Q.laterale = false; Q.k = 0; Q.fuoco = null; Q.x = G.A.car.x; Q.stop = false; Q.prima.visible = G.vecchia !== null; if (G.vecchia !== null) Q.prima.position.x = G.vecchia; },
    get naso() { return G.A.car.x + G.muso; }, get v() { return vel(G.A.car); },
    tocca() { if (G.fase === 'arriva' && G.t > .25) { G.fase = 'frena'; G.frenaA = G.naso; Q.stop = true; nota(140, .08, 'square', .06); } else if (G.fase === 'esito' && G.t > .7) G.avanti(); },
    pulsante: () => null, premi() {},
    giudica(botta) { const d = -G.naso, ok = !botta && d >= 0 && d <= G.zona; G.fase = 'esito'; G.t = 0; G.d = d; G.ok = ok; G.prove.push({ n: G.n, d, ok }); Q.laterale = true;
      if (ok) { G.serviti++; G.bacio = d <= TARA.bacio; if (G.bacio) { G.baci++; G.premio = TARA.premio; suoni.perfetto(); } else suoni.bene(); G.msg = G.bacio ? 'Al bacio! Tovaglia più lunga.' : tira(BENE); } else { G.vite--; G.bacio = false; G.msg = tira(botta ? LUNGO : CORTO); G.vecchia = G.frenaA; botta ? suoni.crollo() : suoni.male(); }
      Q.mostra = Math.min(24, Math.max(9, (ok || botta ? G.zona : d) + 7)); Q.fuoco = botta ? .5 : (-Q.mostra / 2 + 3.5); },
    avanti() { if (!G.vite) { const p = PIZZE.filter(q => G.serviti >= q).length; G.finito = { punti: G.serviti, pizze: p, titolo: G.serviti >= PIZZE[2] ? 'Pilota di sala' : G.serviti >= PIZZE[0] ? 'Buona staccata' : 'Cucina chiusa', unita: G.serviti === 1 ? '1 tavolo servito' : G.serviti + ' tavoli serviti', testo: G.baci ? `Al bacio: ${G.baci}.` : p < 3 ? `Prossima pizza a ${PIZZE[p]} tavoli.` : '' }; V.taci(); return; } if (G.ok) G.n++; G.tavolo(!G.ok); },
    passo(dt) { if (G.finito) return; G.t += dt; const A = G.A, frena = G.fase === 'frena' || G.fase === 'esito';
      conAuto(A, () => { for (let i = 0; i < Math.round(dt / DT); i++) if (!(frena && vel(A.car) < .06)) muovi(A, G.kmh / 3.6, frena); });
      if (G.fase === 'arriva' || G.fase === 'frena') { if (G.naso > .05) { const v = G.v; Q.botta(v); G.fermo = v; G.giudica(true); } else if (G.fase === 'frena' && G.v < .06) G.giudica(false); }
      else if (G.t > 2.6) G.avanti(); },
    disegna(c, dt) { if (!G.finito) { const A = G.A; V.dai(G.v, G.fase !== 'arriva' && G.v > 1 ? (G.fondo === GHIACCIO ? .02 : .1) : 0); conAuto(A, () => Q.posa(A.car, A.car.delta, dt)); Q.x = A.car.x; if (G.frenaA !== null) { const L = G.naso - G.frenaA, dietro = G.frenaA - G.muso * 2; for (const s of Q.segni) { s.visible = L > .3; s.scale.x = Math.max(.1, L); s.position.x = dietro + L / 2; } } }
      const y = 112; tondo(c, 180, y - 44, 360, 88, 16, 'rgba(26,23,24,.72)'); scritta(c, `Tavolo ${G.n + 1}`, 360, y - 16, 34, K.crema); scritta(c, `${CARS[G.k].nome || CARS[G.k].name}, ${G.kmh} km/h, ${FONDO[G.fondo]}`, 360, y + 20, 26, G.fondo === ASCIUTTO ? K.senape : '#9fdcf5', { largo: 336 });
      for (let i = 0; i < TARA.vite; i++) { c.globalAlpha = i < G.vite ? 1 : .25; scritta(c, '🍷', 590 + i * 44, y, 38); } c.globalAlpha = 1;
      if (G.n === 0 && G.fase === 'arriva') scritta(c, 'Tocca per frenare', 360, 250, 46, K.crema, { bordo: K.nero });
      if (G.fase === 'esito') { const cm = Math.abs(G.d) < 1 ? `${Math.round(Math.abs(G.d) * 100)} cm` : `${Math.abs(G.d).toFixed(1).replace('.', ',')} m`; scritta(c, G.ok ? `${cm} dal tavolo` : G.d < 0 ? `Preso a ${Math.round(G.fermo * 3.6)} km/h` : `Corto di ${(G.d - G.zona).toFixed(1).replace('.', ',')} m`, 360, 262, 64, G.ok ? (G.bacio ? K.senape : '#8fe08f') : K.corallo, { bordo: K.nero, largo: 690 }); scritta(c, G.msg, 360, 326, 33, K.crema, { bordo: K.nero, largo: 690 }); }
      else if (G.vecchia !== null && G.fase === 'arriva') scritta(c, 'Riga arancione: prima il muso era lì quando hai frenato', 360, 190, 28, K.corallo, { bordo: K.nero, largo: 690 }); } };
  G.tavolo(false); return G;
}
