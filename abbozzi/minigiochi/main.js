import { W, H, dito, tasti, sveglia, audio, leggi, scrivi, mioPilota, codiceBuono } from './comune.js';
import { accendi, misura3d, vista, conta } from './mondo.js';
import * as tiramisu from './tiramisu.js'; import * as cameriere from './cameriere.js'; import * as nonna from './nonna.js'; import * as staccata from './staccata.js'; import * as comande from './comanda.js';
/* la nonna è in panchina dal 31 dicembre 2026 (Lorenzo): fuori dal menu ma non cancellata. Per rimetterla basta spostarla in GIOCHI; i test la aprono ancora */
const GIOCHI = { tiramisu, staccata, comanda: comande, cameriere }, TUTTI = { ...GIOCHI, nonna }, $ = i => document.getElementById(i), cv = $('c'), c = cv.getContext('2d');
let G = null, quale = null, scala = 1, prima = 0, avanzo = 0, visto = false;
accendi($('c3'));
/* il mondo 3D riempie tutto lo schermo; le scritte stanno su un foglio trasparente sopra, largo 720 punti e attaccato in alto, sotto la tacca */
function misura() { const w = innerWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1); misura3d(w, h, $('tacca').offsetHeight); scala = vista.scala; cv.width = Math.round(w * d); cv.height = Math.round(h * d); c.setTransform(d * scala, 0, 0, d * scala, d * vista.ox, d * vista.oy); }
addEventListener('resize', misura); misura();
const dove = e => { dito.x = (e.clientX - vista.ox) / scala; dito.y = (e.clientY - vista.oy) / scala; };
/* ogni dito ha il suo posto: con due pollici, alzarne uno non deve spegnere l'altro. Comanda l'ultimo appoggiato */
const dita = new Map(), comanda = () => { const e = [...dita.values()].at(-1); dito.giu = !!e; if (e) dove(e); };
/* Safari, se tieni premuto, seleziona il testo e apre la lente. Sul campo di gioco il tocco è solo nostro */
for (const k of ['touchstart', 'touchmove', 'touchend']) cv.addEventListener(k, e => e.cancelable && e.preventDefault(), { passive: false });
for (const k of ['selectstart', 'contextmenu', 'dragstart', 'gesturestart']) document.addEventListener(k, e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
cv.addEventListener('pointerdown', e => { sveglia(); dita.set(e.pointerId, e); comanda(); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* tocco già finito */ } G?.tocca(); }); cv.addEventListener('pointermove', e => { if (dita.has(e.pointerId)) dita.set(e.pointerId, e); comanda(); });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { dita.delete(e.pointerId); comanda(); });
addEventListener('keydown', e => { if (!G || !$('esito').hidden) return; tasti.add(e.key); if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && e.target.tagName !== 'BUTTON') { e.preventDefault(); sveglia(); G.tocca(); } if (e.key === 'Escape') menu(); });
addEventListener('keyup', e => tasti.delete(e.key)); addEventListener('blur', () => { tasti.clear(); dita.clear(); dito.giu = false; });
function elenco() { $('lista').replaceChildren(...Object.entries(GIOCHI).map(([k, g]) => { const a = document.createElement('article'), h = document.createElement('h2'), b = document.createElement('button'), p = document.createElement('p'), s = document.createElement('small'), r = leggi('record.' + k, null); a.className = 'g'; h.textContent = g.nome; b.textContent = 'Gioca'; b.setAttribute('aria-label', 'Gioca a ' + g.nome); b.onclick = () => apri(k); p.textContent = g.aiuto; s.textContent = r ? `Record: ${r.unita}. Pizze: ${r.pizze} su 3` : 'Mai giocato'; a.append(h, b, p, s); return a; }));
  $('tot').textContent = Object.keys(GIOCHI).reduce((s, k) => s + (leggi('record.' + k, null)?.pizze || 0), 0); $('chi').textContent = mioPilota().di; $('muto').textContent = audio.muto ? 'Accendi i suoni' : 'Spegni i suoni'; }
function via() { G?.Q.butta(); G = null; }
function menu() { via(); $('menu').hidden = false; $('esito').hidden = $('alto').hidden = $('servi').hidden = true; elenco(); }
function gioca(k) { sveglia(); quale = k; tasti.clear(); dita.clear(); dito.giu = false; via(); G = TUTTI[k].nuovo(mioPilota().p); visto = false; avanzo = 0; $('menu').hidden = $('esito').hidden = true; $('alto').hidden = false; }
/* CARICAMENTO. Costruire la scena blocca la pagina per un attimo: prima si mostra la pizza (due giri di schermo, se no non fa in tempo a comparire), poi si lavora, poi si toglie.
   «Ancora una» invece riparte subito: i materiali sono già pronti e aspettare fa passare la voglia */
const FRASI = ['La nonna sta apparecchiando.', 'Il mascarpone arriva dal frigo.', 'Il gatto è stato spostato. Per ora.', 'Si stira la tovaglia buona.', 'Si contano le olive.', 'Il cameriere si allaccia il papillon.'];
let attesa = false; const schermo = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
async function apri(k) { if (attesa) return; attesa = true; sveglia(); $('cT').textContent = TUTTI[k].nome; $('cF').textContent = FRASI[Math.random() * FRASI.length | 0]; $('carica').className = ''; $('carica').hidden = false; const t = performance.now(); await schermo();
  try { gioca(k); G.Q.prepara(); G.disegna(c, 0); G.Q.rendi(0); await new Promise(r => setTimeout(r, Math.max(0, 900 - performance.now() + t))); window.__mg.attesa = Math.round(performance.now() - t); }
  catch (e) { console.error(e); menu(); $('cT').textContent = 'In cucina è caduto qualcosa'; $('cF').textContent = 'Il gioco non è partito. Ricarica la pagina.'; $('carica').className = 'rotto'; return; }
  $('carica').hidden = true; attesa = false; }
/* le pizze si pagano solo sul miglioramento: rifare la prova facile non ne stampa altre */
function chiudi() { const f = G.finito, r = leggi('record.' + quale, { punti: -1, pizze: 0, unita: '' }), nuove = Math.max(0, f.pizze - r.pizze); if (f.punti > r.punti || nuove) scrivi('record.' + quale, { punti: Math.max(f.punti, r.punti), pizze: Math.max(f.pizze, r.pizze), unita: f.punti > r.punti ? f.unita : r.unita });
  $('eT').textContent = f.titolo; $('eU').textContent = f.unita; $('pz').textContent = '🍕'.repeat(f.pizze); $('pz').setAttribute('aria-label', f.pizze + ' pizze'); $('eX').textContent = f.testo + (nuove ? ` Pizze nuove: ${nuove}.` : ''); $('esito').hidden = false; $('alto').hidden = $('servi').hidden = true; $('ancora').focus({ preventScroll: true }); }
$('alto').onclick = $('fuori').onclick = menu; $('ancora').onclick = () => gioca(quale); $('servi').onclick = () => G?.premi(); $('muto').onclick = () => { audio.muto = !audio.muto; scrivi('muto', audio.muto); elenco(); };
$('usa').onclick = () => { const t = $('cod').value.trim(); if (!codiceBuono(t)) { $('codM').textContent = 'Questo codice non si legge. Ricopialo intero dall’editor, da TT1 in poi.'; return; } scrivi('codice', t); $('codM').textContent = 'Fatto: è in servizio.'; elenco(); };
$('togli').onclick = () => { scrivi('codice', null); $('codM').textContent = 'Tolto il codice.'; elenco(); };
const PASSO = 1 / 120;
function giro(t) { requestAnimationFrame(giro); const dt = Math.min(.05, (t - prima) / 1000 || 0); prima = t; if (!G || attesa) return; if (!window.__mg.ferma) { avanzo += dt; while (avanzo >= PASSO) { G.passo(PASSO); avanzo -= PASSO; } } /* il risultato non aspetta il disegno: se la scheda grafica arranca, la partita finisce lo stesso */ if (G.finito && !visto) { visto = true; chiudi(); } c.clearRect(-vista.ox / scala, -vista.oy / scala, vista.w, vista.h + vista.oy / scala); G.disegna(c, dt); G.Q.rendi(dt); const b = G.pulsante(); $('servi').hidden = !b; if (b) $('servi').textContent = b; }
window.__mg = { ferma: false, conta, gioca, apri, menu, get G() { return G; }, avanti(s) { for (let i = 0; i < s / PASSO && G && !G.finito; i++) G.passo(PASSO); } };      /* porta per le prove automatiche */
menu(); $('carica').hidden = true; requestAnimationFrame(giro);
