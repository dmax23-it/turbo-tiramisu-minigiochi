/* MINIGIOCHI, PROTOTIPI GREZZI (26 dicembre 2026). Pezzi in comune: foglio da disegno, comandi, suoni e scritte. Il 3D sta in mondo.js, il cibo in cibo.js.
   Dal gioco si legge soltanto: generatore del pilota e salvataggio. Qui non si scrive niente di suo (le chiavi di questa cartella cominciano per «mg.»). */
import { controlla, partenza } from '../../js/cliente/pilota_editor.js';
import { daCodice } from '../../js/cliente/pilota_codice.js';

export const W = 720, H = 1080;
export const K = { caffe: '#3a2219', cacao: '#6b4029', crema: '#f6ecd8', senape: '#f2b52c', corallo: '#ff6a45', petrolio: '#12666b', petrolioS: '#0c4a50', rosso: '#d8322b', nero: '#1a1718', verde: '#3f9a4a', biscotto: '#d99a4e', biscottoS: '#b87732' };
export const fra = (v, a, b) => Math.max(a, Math.min(b, v));
export const tira = l => l[Math.random() * l.length | 0];

/* ---------- memoria di prova ---------- */
export const leggi = (k, se) => { try { return JSON.parse(localStorage.getItem('mg.' + k)) ?? se; } catch (_) { return se; } };
export const scrivi = (k, v) => { try { localStorage.setItem('mg.' + k, JSON.stringify(v)); } catch (_) { /* navigazione privata: si gioca lo stesso */ } };

/* ---------- comandi: un dito, il mouse, le frecce o il controller ---------- */
export const dito = { giu: false, x: W / 2, y: 0 }, tasti = new Set();
export function asse() {      /* da -1 a 1 */
  const pad = [...(navigator.getGamepads?.() || [])].find(Boolean)?.axes[0] || 0;
  if (Math.abs(pad) > .12) return pad;
  const k = (tasti.has('ArrowRight') ? 1 : 0) - (tasti.has('ArrowLeft') ? 1 : 0);
  return k || (dito.giu ? fra((dito.x - W / 2) / (W * .34), -1, 1) : 0);
}

/* ---------- suoni: inviluppo morbido all'inizio e alla fine, se no fanno clic ---------- */
let A = null; export const audio = { muto: leggi('muto', false) };
export function sveglia() { try { A ??= new AudioContext(); if (A.state === 'suspended') A.resume(); } catch (_) { A = null; } }
export const contesto = () => A;      /* per i suoni continui, come il motore della staccata */
export function nota(f, dur = .12, tipo = 'triangle', vol = .12, fine = f) {
  if (!A || audio.muto) return; const t = A.currentTime, o = A.createOscillator(), g = A.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, fine), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g).connect(A.destination); o.start(t); o.stop(t + dur + .03);
}
export const suoni = {
  posa: () => nota(190, .1, 'triangle', .2, 110), perfetto: () => { nota(660, .1); setTimeout(() => nota(990, .16), 70); },
  crollo: () => { for (let i = 0; i < 9; i++) setTimeout(() => nota(300 + Math.random() * 1500, .09, 'square', .035, 120), i * 65); nota(120, .7, 'sawtooth', .09, 40); },
  bene: () => [523, 659, 784].forEach((f, i) => setTimeout(() => nota(f, .15), i * 90)), male: () => nota(220, .45, 'sawtooth', .07, 90), gatto: () => { nota(560, .16, 'sawtooth', .05, 820); setTimeout(() => nota(820, .3, 'sawtooth', .05, 430), 150); }, frena: () => nota(950, .22, 'triangle', .07, 620), scivola: () => nota(320, .42, 'sine', .12, 1150), palla: () => nota(170, .14, 'sine', .22, 80),
  coccio: () => nota(2100 + Math.random() * 1100, .07, 'triangle', .07), tic: () => nota(900, .04, 'triangle', .06),
};

/* scatola che cade: serve ai crolli. Gli spigoli sentono solo il piano (y verso il basso), le scatole tra loro no: per un crollo di un secondo non si nota */
export function cade(o, dt, piano) {
  o.vy += 1500 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.va * dt;
  const c = Math.cos(o.a), s = Math.sin(o.a); let giu = -1e9, bx = 0;
  for (const i of [-1, 1]) for (const j of [-1, 1]) { const dx = i * o.w / 2 * c - j * o.h / 2 * s, dy = i * o.w / 2 * s + j * o.h / 2 * c; if (dy > giu) { giu = dy; bx = dx; } }
  if (o.y + giu > piano) { o.y = piano - giu; const I = (o.w * o.w + o.h * o.h) / 12, v = o.vy + o.va * bx; if (v > 0) { const j = -1.28 * v / (1 + bx * bx / I); o.vy += j; o.va += j * bx / I; } o.vx *= .93; o.va *= .97; }
}

/* ---------- disegno ---------- */
export function scritta(c, t, x, y, px, col = K.crema, { al = 'center', peso = 800, bordo = null, largo = 0 } = {}) {
  c.font = `${peso} ${px}px "Avenir Next Condensed","Arial Narrow",sans-serif`; c.textAlign = al; c.textBaseline = 'middle';
  if (bordo) { c.lineJoin = 'round'; c.lineWidth = px * .22; c.strokeStyle = bordo; c.strokeText(t, x, y, largo || undefined); } c.fillStyle = col; c.fillText(t, x, y, largo || undefined);
}
export function tondo(c, x, y, w, h, r, col) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
export function fumetto(c, t, x, y, largo = 400, col = K.crema, px = 34, coda = true) {
  c.font = `700 ${px}px "Avenir Next Condensed","Arial Narrow",sans-serif`; const righe = ['']; for (const p of t.split(' ')) { const r = righe.at(-1) + (righe.at(-1) ? ' ' : '') + p; if (c.measureText(r).width > largo - 44 && righe.at(-1)) righe.push(p); else righe[righe.length - 1] = r; }
  const h = righe.length * px * 1.15 + 30; tondo(c, x - largo / 2, y - h, largo, h, 20, col); if (coda) { c.beginPath(); c.moveTo(x - 60, y - 2); c.lineTo(x - 22, y - 2); c.lineTo(x - 66, y + 28); c.fill(); }
  righe.forEach((r, i) => scritta(c, r, x, y - h + 15 + px * .58 + i * px * 1.15, px, K.caffe, { peso: 700 }));
}

/* ---------- il pilota del giocatore ---------- */
export function mioPilota() {
  const cod = leggi('codice', null), da = cod && daCodice(cod); if (da) return { p: controlla(da), di: 'dal codice che hai incollato' };
  try { const m = JSON.parse(localStorage.getItem('tt.pilota'))?.mio; if (m) return { p: controlla(m), di: 'quello che hai costruito' }; } catch (_) { /* salvataggio rotto: si usa quello di serie */ }
  return { p: partenza(), di: 'quello di serie, perché qui non ne hai ancora costruito uno' };
}
export const codiceBuono = t => !!daCodice(t);
const NUDO = { destra: 'niente', sinistra: 'niente', bottone: 'niente' };
/* camicia, pantaloni neri con le bretelle e papillon: sono la «salopette» e il «papillon» dell'editor, coi colori giusti. Faccia, capelli, cappello e misure restano i suoi */
export const daCameriere = p => ({ ...p, ...NUDO, disegno: 'salopette', tuta: 0xf6ecd8, accento: 0x1a1718, collo: 'papillon', piedi: 'scarpe' });
export const senzaMani = p => ({ ...p, ...NUDO, posa: 'sui fianchi' });
export const spavento = p => ({ ...p, bocca: 'stupita', boccaGrande: .6, occhioni: Math.min(1, (p.occhioni || 0) + .55), sopracciglia: p.sopracciglia === 'niente' ? 'niente' : 'ad arco', cigliaStorte: -.8 });
export const contento = p => ({ ...p, bocca: 'denti', sorriso: .8, boccaGrande: Math.max(.3, p.boccaGrande || 0) });
