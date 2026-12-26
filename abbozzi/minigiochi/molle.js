/* ROBA MOLLE. Ogni strato del tiramisù è una fila di palline legate tra loro: sei per i savoiardi (una per biscotto), otto per la crema.
   Nessuno decide come cade: ogni pallina ha peso e velocità, i legami la tirano, i contatti la fermano. La colla tra uno strato e l'altro tiene finché non la si tira troppo.
   Il metodo si chiama «dinamica a posizioni»: prima si lascia andare tutto per inerzia, poi si correggono le posizioni finché i legami tornano della misura giusta. La velocità è quello che resta.
   Misure in punti, y verso l'alto, 0 = il tavolo. */
const G = 1500, GIRI = 10, ATTRITO = .12;
export const FATTA = {
  savoiardi: { n: 6, r: 20, passo: 220 / 6, m: 1 / 6, tiene: .9, piega: .09, strappo: 1.14 },      /* il biscotto non si allunga: o tiene o si stacca */
  crema: { n: 8, r: 15, passo: 27.4, m: 1.3 / 8, tiene: .45, piega: .015, strappo: 2 },           /* la crema si piega da sola e fila prima di rompersi */
};
export const posto = (tipo, j) => (j - (FATTA[tipo].n - 1) / 2) * FATTA[tipo].passo;
export class Pasta {
  constructor() { this.P = []; this.strati = []; this.legami = []; this.colla = []; this.botti = []; this.t = 0; }
  /* q = posizioni iniziali [{x, y, a}], v = velocità iniziale per pallina; ferma = appoggio che non si muove (la torre ancora in piedi) */
  strato(tipo, q, v = () => [0, 0], ferma = false) {
    const f = FATTA[tipo], s = { tipo, p: [], ferma, z: 0, vz: 0, g: 0, vg: 0 }, da = this.P.length;
    q.forEach((o, j) => { const [vx, vy] = v(j), p = { x: o.x, y: o.y, px: o.x, py: o.y, vx, vy, a: o.a || 0, r: f.r, s: 1, m: 1 / f.m, w: ferma ? 0 : 1 / f.m, i: da + j, st: s, j, z: 0, vz: 0, vivi: 0, vicini: new Set() }; s.p.push(p); this.P.push(p); });
    const lega = (a, b, k, strappo, tipo) => { const l = { a, b, l: f.passo * (b.j - a.j), k, strappo, tipo }; this.legami.push(l); a.vicini.add(b); b.vicini.add(a); if (tipo === 'filo') { a.vivi++; b.vivi++; } };
    for (let j = 0; j + 1 < f.n; j++) lega(s.p[j], s.p[j + 1], f.tiene, f.strappo, 'filo'); for (let j = 0; j + 2 < f.n; j++) lega(s.p[j], s.p[j + 2], f.piega, f.strappo * 1.1, 'piega');
    this.strati.push(s); return s;
  }
  incolla(sotto, sopra, forza = 1) { for (const a of sopra.p) for (const b of sotto.p) if (Math.abs(a.x - b.x) < 32) { this.legami.push({ a, b, l: Math.hypot(a.x - b.x, a.y - b.y), k: .4, strappo: 1 + .13 * forza, tipo: 'colla' }); a.vicini.add(b); b.vicini.add(a); } }
  /* la torre smette di essere un appoggio e diventa roba che cade */
  libera(s, v) { s.ferma = false; this.t0 ??= this.t; s.p.forEach((p, j) => { p.w = p.m; [p.vx, p.vy] = v(p, j); }); }
  passo(dt) {
    if (dt <= 0) return; this.t += dt; const P = this.P, coppie = [];
    /* col passare dei decimi il dolce cede: la colla molla un punto alla volta e gli strati perdono la schiena. Senza, le lastre si puntellano come carte da gioco e restano in piedi */
    const eta = this.t0 === undefined ? 0 : this.t - this.t0, schiena = Math.max(.06, Math.min(1, 1.5 - eta * 1.7));
    for (const p of P) { p.px = p.x; p.py = p.y; if (!p.w) continue; p.vy -= G * dt; p.vx *= 1 - .25 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    /* chi può toccarsi in questo passo: in ordine di x, così ognuno guarda solo i vicini */
    const O = [...P].sort((a, b) => a.x - b.x); for (let i = 0; i < O.length; i++) for (let j = i + 1; j < O.length && O[j].x - O[i].x < 46; j++) { const a = O[i], b = O[j]; if (a.w + b.w && Math.abs(a.y - b.y) < 46 && !a.vicini.has(b)) coppie.push([a, b]); }
    for (let g = 0; g < GIRI; g++) {
      for (const l of this.legami) { const { a, b } = l, w = a.w + b.w; if (!w) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, c = (l.tipo === 'piega' ? l.k * schiena : l.k) * (d - l.l) / (d * w); a.x += dx * c * a.w; a.y += dy * c * a.w; b.x -= dx * c * b.w; b.y -= dy * c * b.w; }
      for (const [a, b] of coppie) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, R = a.r * a.s + b.r * b.s - d; if (R <= 0) continue; const w = a.w + b.w, nx = dx / d, ny = dy / d, c = R * .7 / w; a.x -= nx * c * a.w; a.y -= ny * c * a.w; b.x += nx * c * b.w; b.y += ny * c * b.w;
        /* attrito: lo scivolamento di questo passo si frena, ma non più di quanto i due si premono */ const sx = (b.x - b.px) - (a.x - a.px), sy = (b.y - b.py) - (a.y - a.py), t = -sx * ny + sy * nx, q = Math.max(-R * ATTRITO, Math.min(R * ATTRITO, t)) / w; a.x -= ny * q * a.w; a.y += nx * q * a.w; b.x += ny * q * b.w; b.y -= nx * q * b.w; }
      for (const p of P) { const R = p.r * p.s - p.y; if (R > 0 && p.w) { p.y += R; const t = p.x - p.px; p.x -= Math.max(-R * .16 - .01, Math.min(R * .16 + .01, t)); } }
    }
    for (const p of P) { if (!p.w) continue; const vy = p.vy; p.vx = (p.x - p.px) / dt; p.vy = (p.y - p.py) / dt; const u = p.vy - vy;      /* u = colpo preso in questo passo */
      if (u > 520) p.colpo = true;      /* botta forte: qui il biscotto si spezza e la colla molla */
      if (u > 260) { if (p.st.tipo === 'crema') p.s = Math.max(.62, p.s - u * .00022); this.botti.push({ x: p.x, y: p.y, f: u, tipo: p.st.tipo }); }
      const m = Math.hypot(p.vx, p.vy); if (m > 1900) { p.vx *= 1900 / m; p.vy *= 1900 / m; } }
    let rotti = false; for (const l of this.legami) if (l.a.w + l.b.w && (Math.hypot(l.b.x - l.a.x, l.b.y - l.a.y) > l.l * l.strappo || (l.tipo === 'colla' && eta > .55 + (l.a.i * 5 + l.b.i * 3) % 11 * .07) || ((l.a.colpo || l.b.colpo) && (l.tipo === 'colla' || (l.tipo === 'filo' && l.a.st.tipo === 'savoiardi' && (l.a.i * 7 + l.a.st.p[0].i) % 3 === 0))))) { l.rotto = rotti = true; l.a.vicini.delete(l.b); l.b.vicini.delete(l.a); if (l.tipo === 'filo') { l.a.vivi--; l.b.vivi--; for (const p of [l.a, l.b]) if (!p.vivi) p.vz = Math.sin(p.i * 7.3) * 70; this.botti.push({ x: l.a.x, y: l.a.y, f: 500, tipo: l.a.st.tipo }); } }
    for (const p of P) p.colpo = false;
    /* se il filo tra due biscotti si rompe, non ha più senso nemmeno la piega che lo scavalcava */
    if (rotti) { const via = new Set(this.legami.filter(l => l.rotto && l.tipo === 'filo').map(l => l.a)); for (const l of this.legami) if (l.tipo === 'piega' && (via.has(l.a) || via.has(l.a.st.p[l.a.j + 1]))) { l.rotto = true; l.a.vicini.delete(l.b); l.b.vicini.delete(l.a); } this.legami = this.legami.filter(l => !l.rotto); this.fili = new Set(this.legami.filter(l => l.tipo === 'filo').map(l => l.a)); }
    this.fili ??= new Set(this.legami.filter(l => l.tipo === 'filo').map(l => l.a));
    /* come è girato ogni pezzo: segue i vicini a cui è ancora attaccato; se è solo, rotola */
    for (const s of this.strati) if (!s.ferma) for (const p of s.p) { const a = this.fili.has(s.p[p.j - 1]) ? s.p[p.j - 1] : p, b = this.fili.has(p) ? s.p[p.j + 1] : p; if (a !== b) { let d = Math.atan2(b.y - a.y, b.x - a.x) - p.a; d -= Math.round(d / 6.28318) * 6.28318; p.a += d * .5; } else { p.a -= (p.x - p.px) / p.r * .6; p.z += p.vz * dt; p.vz *= 1 - 1.5 * dt; } }
  }
  get mezzo() { let s = 0; for (const p of this.P) s += p.x; return s / this.P.length; }
  get cima() { let m = 0; for (const p of this.P) m = Math.max(m, p.y + p.r); return m; }
  get fermo() { let m = 0; for (const p of this.P) if (p.w) m = Math.max(m, Math.abs(p.vx) + Math.abs(p.vy)); return m < 6; }
}
