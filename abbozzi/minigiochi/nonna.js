/* LA NONNA. Ti riempie il piatto e tu dici «basta». Il trucco: lei dopo il basta aggiunge sempre ancora un po', e quanto lo dice la frase di prima. Quindi si tocca in anticipo.
   Poco = si offende. Troppo = mangi tutto lo stesso, e la pancia del pilota cresce per davvero (è il cursore «pancia» dell'editor). */
import { W, H, K, fra, tira, scritta, tondo, suoni, senzaMani, fumetto } from './comune.js';
import { T, U, vista, Mondo, Briciole, Pupazzo, versatrice, MAT, cosa, cuscino, scatola, stanza, mensola, finestra, quadretto, paralume, tavolata, semina } from './mondo.js';
import { Mucchio, mestolo, geoPiatto, portata3 } from './cibo.js';
const TAV = 780;
const PORTATE = [['Antipasto', '#d9694f', '#f3b8a0', 26], ['Lasagne', '#c8452f', '#f1d79a', 32], ['Polpette', '#8a4a2a', '#c23b28', 38], ['Purè', '#f1dfa4', '#e2c878', 46], ['Tiramisù', '#6b4029', '#f6ecd8', 54]];
const POI = [[7, ['Va bene, giusto un goccino.', 'Un assaggino e smetto.']], [15, ['Un altro cucchiaio, che si fredda.', 'Finiscilo tu, che si butta.']], [25, ['Ma sei sciupato! Guardati!', 'Tua madre ti fa mangiare?']]];
const NONNA = { genere: .9, capelli: 'chignon', tinta: 0xb9b2a6, pelle: 0xf0bd94, sopra: 'niente', occhi: 'normali', iride: 0x7a4a26, naso: 'patata', occhiali: 'tondi', ciglia: 'niente', sopracciglia: 'ad arco', bocca: 'chiusa', sorriso: .7, baffi: 'niente', barba: 'niente', corpo: 'barile', disegno: 'pois', tuta: 0x2f5fb0, accento: 0xf6ecd8, collo: 'niente', piedi: 'ciabattone', altezza: -.5, pancia: .1, testone: .1, robona: .3 };
export const nome = 'La nonna', aiuto = 'Tocca per dire «basta». Lei aggiunge sempre ancora un po’: la frase ti dice quanto.';
export function nuovo(pil) {
  const p = senzaMani({ ...pil, dritto: true }), base = Math.min(.4, p.pancia || 0), pance = Array.from({ length: 6 }, (_, i) => ({ ...p, pancia: base + (1 - base) * i / 5 }));
  const n = { ...pil, ...senzaMani(NONNA), destra: 'forchetta', dritto: true, numero: 1 };
  for (const k in pil) if (typeof pil[k] === 'number' && !(k in NONNA) && k !== 'numero') n[k] = 0;      /* i cursori strani del pilota non devono finire addosso alla nonna */
  semina(41); const Q = new Mondo({ centro: [0, 1.95], mezzo: [3.4, 5], giu: .2 }).luci({ da: [0, 9.5, 8], largo: .62, cielo: .55 }), S = Q.S;
  stanza(Q, { z: -4.8, terra: -3, alto: 16, intona: '#d19a4c', perline: 0x2f5f57, zoccolo: 4.2 });
  Q.metti(finestra(2.4, 2.9), .1, 4.2, -4.75); Q.metti(mensola(2.7), -3.2, 4.3, -4.5); Q.metti(quadretto(1), 3.1, 3.9, -4.75); Q.metti(quadretto(3, 1.2, 1.4), 3.1, 5.8, -4.75); Q.metti(quadretto(2), -3.2, 6.4, -4.75); for (const q of [-1, 1]) { Q.metti(mensola(3.2), q * 7.6, 4, -4.5); Q.metti(finestra(), q * 11.5, 4.2, -4.75); } Q.metti(paralume(), 0, 6.3, -2.4); Q.lampada(0, 5.4, -2.6, 16); Q.lampada(-6, 4, -2, 8); Q.lampada(6, 4, -2, 8);
  Q.metti(tavolata(30, -.75, 3.1, 2.6), 0, 0, 0); const PZ = 1.05, pt = new T.Mesh(geoPiatto(1.5, .16, 0x2f5fb0), MAT.lucido()); pt.castShadow = pt.receiveShadow = true; Q.metti(pt, 0, .01, PZ);
  Q.metti(portata3(['bicchieri', 100, 90]), 2.05, .46, 2.35).rotation.y = .5; Q.metti(portata3(['moka', 44, 80]), -2.7, .41, 1.5).rotation.y = .4; Q.metti(portata3(['zuppa', 110, 40]), -2.05, .21, 2.4);
  const FP = [1.4, -1.95, -1.5], F = new Pupazzo(Q, [pance], 560, { fermo: true }); F.G.position.set(...FP); F.G.rotation.y = -.3;
  /* la mano sta a sinistra del piatto: in basso quando è vuoto, in alto quando la montagna cresce */
  const BASSA = [-.72, .8, .85], ALTA = [-.72, 3.2, .85], N = versatrice(Q, [n, { ...n, bocca: 'aperta', sorriso: .9, boccaGrande: .3 }, { ...n, bocca: 'chiusa', sorriso: -1, cigliaStorte: .9 }], 510, [-2.05, -1.75, -1.35], [BASSA, ALTA]);
  const mu = new Mucchio(Q, 0, .06, PZ), me = mestolo(), manico = cosa([[new T.CylinderGeometry(.03, .03, 1, 8), 0xd4d8dc]], MAT.metallo()), giuY = new T.Vector3(0, 1, 0), v1 = new T.Vector3(), v2 = new T.Vector3(); S.add(me, manico); const br = new Briciole(Q, .02, PZ);
  /* il metro da cucina: verde = quello che la nonna ritiene giusto */
  const metro = new T.Group(), GY = 2.62 / 125, verde = new T.Mesh(scatola(.62, 1, .05), new T.MeshStandardMaterial({ color: 0x3fae4c, emissive: 0x1f7a2c, emissiveIntensity: .7, roughness: .4 })), ago = cosa([[new T.ConeGeometry(.24, .42, 3), 0xd81f12, { p: [-.56, 0, 0], r: [0, 0, -Math.PI / 2] }], [scatola(.86, .07, .05), 0xd81f12, {}]], new T.MeshStandardMaterial({ vertexColors: true, emissive: 0xc01208, emissiveIntensity: .5, roughness: .4 })), tac = [[cuscino(.8, 2.95, .1, .04, [3, 6, 2]), 0xe9c98c, { p: [0, 1.36, 0] }], [cuscino(1.1, .1, .5, .04, [3, 2, 3]), 0x6b4029, { p: [0, -.08, 0] }]]; for (let i = 0; i <= 10; i++) tac.push([scatola(i % 5 ? .16 : .3, .022, .02), 0x3a2219, { p: [.22, i * .262, .055] }]); metro.add(cosa(tac, MAT.cibo()), verde, ago); metro.position.set(2.78, .12, .7); metro.rotation.y = -.12; S.add(metro); verde.position.z = .035; ago.position.set(0, 0, .12);
  const G = { finito: null, t: 0, giro: 0, fase: 'pronti', ft: 0, piatto: 0, resta: 0, bravi: 0, offese: 0, pancia: 0, esito: '', faccia: 0 };
  const apri = () => { const i = Math.min(2, Math.random() * 3 | 0), [q, f] = POI[i]; Object.assign(G, { fase: 'pronti', ft: 0, piatto: 0, dopo: q, frase: tira(f), giusto: 62 + Math.random() * 16, mezzo: 10 - G.giro, faccia: 0, resta: 0 }); }; apri();
  G.velocita = () => PORTATE[G.giro][3] * (1 + .35 * Math.sin(G.ft * 5));
  G.tocca = () => { if (G.fase !== 'versa') return; G.fase = 'ancora'; G.resta = G.dopo; suoni.tic(); }; G.pulsante = () => null; G.premi = () => {};
  function giudica() { const d = G.piatto - G.giusto; G.fase = 'esito'; G.ft = 0;
    if (Math.abs(d) <= G.mezzo) { G.bravi++; G.faccia = 1; G.esito = tira(['Bravo. Così si mangia.', 'Mangia che cresci.', 'Lui sì che è un bravo ragazzo.']); suoni.perfetto(); br.via(360, TAV - 190, 26, [K.senape, K.crema, K.verde], 300, TAV); }
    else if (d < 0) { G.offese++; G.faccia = 2; G.esito = tira(['Non ti piace. Dillo.', 'Ah. Ho capito. Va bene.', 'Allora lo do al cane.']); suoni.male(); }
    else { G.pancia = Math.min(5, G.pancia + (d > 22 ? 2 : 1)); G.faccia = 1; G.esito = tira(['Vedi che avevi fame?', 'E adesso il bis.', 'Slaccia la cintura, tesoro.']); suoni.posa(); } }
  G.passo = dt => { G.t += dt; G.ft += dt; br.passo(dt);
    if (G.fase === 'pronti' && G.ft > 1.7) { G.fase = 'versa'; G.ft = 0; }
    else if (G.fase === 'versa') { G.piatto += G.velocita() * dt; if (G.piatto > 125) giudica(); }
    else if (G.fase === 'ancora') { const q = Math.min(G.resta, 34 * dt); G.piatto += q; G.resta -= q; if (G.resta <= 1e-6) giudica(); }
    else if (G.fase === 'esito' && G.ft > 2 && !G.finito) { if (G.offese >= 3) fine(); else if (++G.giro >= 5) { G.giro = 4; fine(); } else apri(); } };
  function fine() { const b = G.bravi; G.finito = { punti: b, unita: b + (b === 1 ? ' portata giusta' : ' portate giuste') + ' su 5', pizze: b >= 5 ? 3 : b >= 4 ? 2 : b >= 2 ? 1 : 0,
    titolo: G.offese >= 3 ? 'La nonna si è offesa' : G.pancia >= 4 ? 'Non passi dalla portiera' : b >= 4 ? 'Il nipote preferito' : 'Sopravvissuto al pranzo', testo: G.offese >= 3 ? 'Non dice niente. È molto peggio.' : G.pancia >= 4 ? 'La gara la fai con lo sportello aperto. Pesi più della Merenders.' : b >= 4 ? 'Ti ha dato anche la vaschetta da portare via. Pesa quattro chili.' : 'Ti aspetta domenica. Non era una domanda.' }; (b >= 2 ? suoni.bene : suoni.male)(); }
  let panciaV = 0, panciaS = 0, su = 0, versa = 0, ora = 0;
  G.Q = Q; G.disegna = (c, dt) => { ora += dt; const P = PORTATE[G.giro], serve = G.fase === 'versa' || G.fase === 'ancora';
    /* la pancia arriva come una molla: cresce, rimbalza, si ferma */ panciaS += ((G.pancia - panciaV) * 60 - panciaS * 7) * dt; panciaV = fra(panciaV + panciaS * dt, 0, 5); const pi = Math.min(4, Math.floor(panciaV)); F.mostra(0, pi, pi + 1, panciaV - pi); F.G.position.y = FP[1] + Math.sin(G.t * 2.2) * .015;
    const cima = G.piatto * GY; su += (fra(cima / 2.62, 0, 1) - su) * Math.min(1, dt * 9); versa += ((serve ? 1 : 0) - versa) * Math.min(1, dt * 8);
    const b = Math.sin(G.t * 9), k = fra(su * .92 + .04 + b * .035 * versa, 0, 1); N.mostra(G.faccia, 0, 1, k); N.G.rotation.z = b * .012 * versa;
    /* mestolo: la ciotola sta sopra la cima, il manico arriva alla mano */ v1.set(BASSA[0], BASSA[1] + (ALTA[1] - BASSA[1]) * k, BASSA[2]); v2.set(.02 + b * .1 * versa, v1.y + .2 + Math.abs(b) * .16 * versa, PZ - .05); me.position.copy(v2); me.scale.setScalar(1.3); me.pieno.visible = serve; me.pieno.material.color.set(P[1]); me.rotation.set(.25 * versa, 0, -.15 - versa * (.55 + b * .35)); const d = v1.clone().sub(v2); d.x -= .2; const l = d.length() + .02; d.normalize(); manico.quaternion.setFromUnitVectors(giuY, d); manico.scale.set(1, l, 1); manico.position.copy(v2).addScaledVector(d, l / 2 + .16);
    mu.mostra(G.giro, G.fase === 'pronti' ? 0 : G.piatto, ora, [v2.x + .12, v2.y - .1, 0]);
    verde.scale.y = G.mezzo * 2 * GY; verde.position.y = G.giusto * GY; ago.position.y = Math.min(125, G.piatto) * GY; br.disegna();
    scritta(c, P[0], W / 2, 74, 78, K.crema, { bordo: K.caffe }); scritta(c, `portata ${G.giro + 1} di 5 · giuste ${G.bravi} · offese ${G.offese} di 3`, W / 2, 132, 28, K.crema, { peso: 700, bordo: K.caffe });
    const [bx, by] = Q.foglio(-1.7, -1.75 + N.G.scale.y * 2.62, -1.3); fumetto(c, G.fase === 'esito' ? G.esito : G.frase, fra(bx + 110, 270, 450), Math.max(290, by - 24), 500, K.crema, 38);
    const y = vista.h - 150; if (G.fase === 'versa') { tondo(c, 198, y, 324, 120, 24, K.crema); tondo(c, 210, y + 12, 300, 96, 16, K.caffe); scritta(c, 'BASTA!', W / 2, y + 62, 60); } else if (G.fase === 'ancora') scritta(c, '…ancora un po’…', W / 2, y + 62, 46, K.crema, { bordo: K.caffe }); };
  return G;
}
