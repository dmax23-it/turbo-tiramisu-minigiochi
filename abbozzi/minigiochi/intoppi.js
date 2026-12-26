/* GLI INTOPPI DEL CAMERIERE, che succedono davvero. Ognuno cambia la velocità del cameriere, e la pila lo sente per inerzia, come chi sta in piedi sull'autobus:
   lui frena e i piatti vanno avanti (a destra), lui scatta e i piatti restano indietro (a sinistra). Niente cartelli: si vede arrivare la cosa e si sa cosa farà.
   In alto le regole, in basso le figure. Le distanze sono in unità (100 punti), la strada fatta è G.metri * U */
import { T, U, cosa, MAT, sfera, scatola, cilindro } from './mondo.js';
import { K, suoni } from './comune.js';

export const PASSO = 1.5;                                  /* unità al secondo, camminando tranquillo */
const LEAD = 9, TIPI = ['gatto', 'acqua', 'palla'];          /* nasce a 9 unità: fuori dallo schermo anche sul Mac */
/* velocità da raggiungere (1 = passo normale) e quanto in fretta, secondo i secondi passati dall'intoppo */
const ANDATURA = {
  gatto: t => t < .9 ? [.05, 9] : [1, 2],
  acqua: t => t < .45 ? [1.9, 8] : [1, 2],
  palla: t => t < .3 ? [1.75, 9] : t < .9 ? [.4, 6] : [1, 2.5],
};
export function regole(G) {
  Object.assign(G, { vel: 1, eventi: [], dopo: 19, ultimo: null });      /* dopo = punto della strada del prossimo intoppo: il primo dopo circa 13 secondi */
  return dt => {
    const qui = G.metri * U, n = G.pila.length;
    if (n > 1 && G.dopo - qui < LEAD && (n < 12 || G.arrivo * PASSO > LEAD + 4)) {
      /* mai addosso al tavolo da cui si raccoglie: coprirebbe la scena, e due guai insieme non si leggono */
      let d = Math.max(LEAD, G.dopo - qui); const giro = G.ogni * PASSO; if (n < 12) for (let i = 0; i < 80; i++) { const r = (((d - G.prossimo * PASSO) % giro) + giro) % giro; if (r > 2 && r < 4.6) break; d += .1; }
      const l = TIPI.filter(t => t !== G.ultimo && !G.eventi.some(e => e.tipo === t)), tipo = l[Math.random() * l.length | 0]; G.ultimo = tipo; G.eventi.push({ tipo, dove: qui + d, t: -d / PASSO, preso: false }); G.dopo = qui + d + 8 + Math.random() * 4;
    }
    let meta = 1, scatto = 2;
    for (const e of G.eventi) {
      if (!e.preso) { e.t = (qui - e.dove) / PASSO; if (e.tipo === 'gatto' && e.t > -.5 && !e.via) { e.via = true; suoni.gatto(); } if (e.t >= 0) { e.preso = true; e.t = 0; G.colpo = e.tipo; suoni[{ gatto: 'frena', acqua: 'scivola', palla: 'palla' }[e.tipo]](); } }
      else e.t += dt;
      if (e.preso && e.t < 2.5) [meta, scatto] = ANDATURA[e.tipo](e.t);
    }
    G.eventi = G.eventi.filter(e => !e.preso || qui - e.dove < 12);
    const prima = G.vel; G.vel += (meta - G.vel) * Math.min(1, dt * scatto);
    return n > 1 ? -(G.vel - prima) * (G.P.urto + n * G.P.urtoN) : 0;      /* quanto cambia la velocità di caduta della pila */
  };
}

/* ---------- le figure ---------- */
function gatto() {
  const G = new T.Group(), corpo = new T.Group(), chiaro = 0xf5ead6, rosso = 0xd97a2b, cono = new T.ConeGeometry(.075, .16, 4);
  const macchie = (x, y, z, k) => { if (Math.sin(x * 19 + z * 13) + Math.sin(y * 23) > .75) k.set(rosso); };
  corpo.add(cosa([[sfera(.24, 12, 9), chiaro, { p: [0, .46, 0], s: [.82, .82, 1.5], f: macchie }], [sfera(.21, 12, 9), chiaro, { p: [0, .72, .42] }], [sfera(.09, 8, 6), 0xffffff, { p: [0, .66, .59], s: [1.1, .8, .8] }], [cono, rosso, { p: [-.12, .92, .4], r: [0, .8, .12] }], [cono, rosso, { p: [.12, .92, .4], r: [0, .8, -.12] }],
    [sfera(.05, 8, 6), 0x7fd05a, { p: [-.085, .77, .585] }], [sfera(.05, 8, 6), 0x7fd05a, { p: [.085, .77, .585] }], [sfera(.026, 6, 5), 0x111111, { p: [-.085, .77, .63] }], [sfera(.026, 6, 5), 0x111111, { p: [.085, .77, .63] }], [sfera(.025, 6, 5), 0xe0707a, { p: [0, .7, .67] }]], MAT.pupazzo()));
  const coda = cosa([[cilindro(.035, .05, .62, 7), rosso, { p: [0, .31, 0] }], [sfera(.045, 7, 5), 0xffffff, { p: [0, .62, 0] }]], MAT.pupazzo()); coda.position.set(0, .5, -.34); corpo.add(coda); G.add(corpo);
  const zampe = [[-.11, .24], [.11, .24], [-.11, -.22], [.11, -.22]].map(([x, z]) => { const z0 = cosa([[cilindro(.05, .055, .36, 7), chiaro, { p: [0, -.18, 0] }]], MAT.pupazzo()); z0.position.set(x, .37, z); G.add(z0); return z0; });
  /* corre = 0 seduto ad aspettare, 1 di corsa verso di noi */
  G.anima = (corre, t) => { corpo.rotation.x = corre ? Math.sin(t * 24) * .12 : -.42; corpo.position.y = corre ? Math.abs(Math.sin(t * 24)) * .12 : -.02; coda.rotation.x = corre ? -1.1 : -.5; coda.rotation.z = Math.sin(t * (corre ? 18 : 4)) * .5; zampe.forEach((z, i) => { z.rotation.x = corre ? Math.sin(t * 24 + (i > 1 ? 2.4 : 0)) * .95 : i > 1 ? -1.2 : 0; z.position.y = .37 + (corre ? corpo.position.y : i > 1 ? -.24 : 0); }); };
  G.scale.setScalar(1.3); return G;
}
function acqua() {
  const G = new T.Group(), g = new T.CircleGeometry(1, 48), a = g.attributes.position; for (let i = 1; i < a.count; i++) { const t = Math.atan2(a.getY(i), a.getX(i)), r = 1 + .12 * Math.sin(t * 3 + 1) + .07 * Math.sin(t * 5); a.setXY(i, a.getX(i) * r * 1.25, a.getY(i) * r * .62); }
  const p = new T.Mesh(g, new T.MeshPhysicalMaterial({ color: 0x4fb0dc, roughness: .04, transparent: true, opacity: .78, envMapIntensity: 2.6, depthWrite: false })); p.rotation.x = -Math.PI / 2; p.position.set(0, .015, .1); p.receiveShadow = true; G.add(p);
  /* il cavalletto giallo, senza parole: basta il punto esclamativo */
  const s = cosa([[scatola(.62, 1.15, .05), 0xf5c518, { p: [0, .56, .17], r: [-.28, 0, 0] }], [scatola(.62, 1.15, .05), 0xd9a90f, { p: [0, .56, -.17], r: [.28, 0, 0] }], [scatola(.1, .42, .02), 0x1a1718, { p: [0, .68, .172], r: [-.28, 0, 0] }], [scatola(.1, .1, .02), 0x1a1718, { p: [0, .34, .266], r: [-.28, 0, 0] }]], MAT.cibo()); s.position.set(-.75, 0, -.95); s.rotation.y = .15; G.add(s); return G;
}
const pallone = () => cosa([[sfera(.32, 20, 14), 0xf6ecd8, { f: (x, y, z, k) => { const s = Math.floor((Math.atan2(y, x) + Math.PI) / (Math.PI / 3)); k.set([0xd8322b, 0xf6ecd8, 0x2f5fb0][s % 3]); } }]], MAT.lucido());

export function figure(Q, br, X0) {
  const F = { gatto: gatto(), acqua: acqua(), palla: pallone() }; for (const o of Object.values(F)) { o.visible = false; Q.S.add(o); }
  /* X0 = dove sta il cameriere sullo schermo */
  return (G, ora) => {
    for (const o of Object.values(F)) o.visible = false;
    for (const e of G.eventi) { const o = F[e.tipo], x = X0 + e.dove - G.metri * U, t = e.t; o.visible = true;
      if (e.tipo === 'gatto') { const via = Math.max(0, t + .5), z = -1.7 + via * 3.9; o.position.set(x + 1.25, 0, z); o.anima(via > 0 ? 1 : 0, ora); o.visible = z < 7; }
      else if (e.tipo === 'acqua') { o.position.set(x + .35, 0, 0); if (e.preso && !(e.schizzi >= 2) && t > (e.schizzi || 0) * .2) { e.schizzi = (e.schizzi || 0) + 1; br.via(360 + (X0 + .3) / U, 950, 12, ['#bfe9f5', '#8fd0e6', '#ffffff'], 190, 960); } }
      else { const px = t < 0 ? X0 - .5 + t * 2.1 : X0 - .5 + t * 1.6; o.position.set(px, .32 + (t > 0 ? Math.abs(Math.sin(t * 6)) * .7 * Math.exp(-t * 1.3) : 0), .2 + Math.max(0, t) * 3.2); o.rotation.z = -px / .32; o.visible = t < 2.2; }
    }
  };
}
