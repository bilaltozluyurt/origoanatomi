// Pilates pozları: kemikleri ileri kinematikle yerleştirir, kasları kemiklere bağlı olarak büker.
// Açılar derece. Omurga: bel/gog/boy öne eğilme (+), *Y sağa eğilme, *R sağa dönüş.
// Uzuv: kal/om öne (+), kalA/omA yana, kalR/omR içe dönüş, diz/dir bükülme, ayk yukarı (+), pro avuç içi dönüşü.
import * as T from "./vendor/three.js";

const d2r = Math.PI / 180, V = (x, y, z) => new T.Vector3(x, y, z);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), RU = V(7, 212, -41).normalize();
const C = { kok: V(0, 850, 0), omuz: V(-161, 1326, -13), dirsek: V(-209, 1061, -22), radioulnar: V(-231, 1037, -16), bilek: V(-252, 818, 28), kalca: V(-82, 820, 8), diz: V(-73, 433, -20), ayak: V(-76, 55, -20), akromion: V(-149, 1355, -21), sk: V(-15, 1350, 40) };
const OMUR = ["l5", "l4", "l3", "l2", "l1", ...Array.from({ length: 12 }, (_, i) => "t" + (12 - i)), ...Array.from({ length: 7 }, (_, i) => "c" + (7 - i)), "kafa"];
const ayna = new T.Matrix4().makeScale(-1, 1, 1);
const rot = (c, e, a) => { const m = new T.Matrix4().makeRotationAxis(e, a * d2r); return m.setPosition(c.clone().sub(c.clone().applyMatrix4(m))); };
const carp = (...m) => m.reduce((a, b) => a.multiply(b), new T.Matrix4());
const UZUV0 = { kal: 0, kalA: 0, kalR: 0, diz: 0, ayk: 0, om: 0, omA: 0, omR: 0, dir: 0, pro: 0, bil: 0 };
const GOVDE0 = { kok: 0, yan: 0, bel: 0, belY: 0, belR: 0, gog: 0, gogY: 0, gogR: 0, boy: 0, boyY: 0, boyR: 0 };

/** Kısa yazılmış pozu tam hale getirir: ortak uzuv değerleri iki tarafa, R/L kendi tarafına */
export function ac(p) {
  const g = { ...GOVDE0 }, o = {};
  for (const k in p) if (k in GOVDE0) g[k] = p[k]; else if (k in UZUV0) o[k] = p[k];
  return { g, R: { ...UZUV0, ...o, ...p.R }, L: { ...UZUV0, ...o, ...p.L } };
}
const karis = (a, b, u) => { const r = {}; for (const k in a) r[k] = a[k] + (b[k] - a[k]) * u; return r; };
export const ara = (a, b, u) => ({ g: karis(a.g, b.g, u), R: karis(a.R, b.R, u), L: karis(a.L, b.L, u) });

let merkez = null, ornek = null;
export function hazirla(parcalar) {
  merkez = OMUR.map(ad => { const p = parcalar[ad], c = p.orta.clone(); c.y = p.kutu.min.y + 4; c.x = 0; if (ad === "kafa") c.set(0, 1488, 4); else if (ad[0] !== "c") c.z += 12; return c; });
  ornek = {}; // zemin teması için seyrek köşe örnekleri
  for (const ad of ["pelvis", "sakrum", "skapula", "kafa", "humerus", "ulna", "radius", "karpal", "femur", "patella", "tibia", "ayak"]) {
    const a = parcalar[ad].ag[0].geometry.attributes.position, l = []; for (let i = 0; i < a.count; i += 5) l.push(V(a.getX(i), a.getY(i), a.getZ(i))); ornek[ad] = l;
  }
}
const kolVeri = (M, u) => {
  const yuk = Math.acos(Math.max(-1, Math.min(1, Math.cos(u.om * d2r) * Math.cos(u.omA * d2r)))) / d2r, sk = rot(C.akromion, Z, -Math.max(0, yuk - 30) * .36);
  const g = C.omuz.clone().applyMatrix4(sk).sub(C.omuz), r = {};
  r.skapula = carp(M, sk); r.klavikula = carp(M, rot(C.sk, Z, -Math.max(0, yuk - 30) * .1));
  r.humerus = carp(M, new T.Matrix4().makeTranslation(g.x, g.y, g.z), rot(C.omuz, X, -u.om), rot(C.omuz, Z, -u.omA), rot(C.omuz, Y, u.omR), rot(C.omuz, Z, 10));
  r.ulna = carp(r.humerus, rot(C.dirsek, X, 11 - u.dir));
  r.radius = carp(r.ulna, rot(C.radioulnar, RU, u.pro));
  r.karpal = carp(r.radius, rot(C.bilek, X, u.bil)); return r;
};
const bacakVeri = (M, u) => {
  const r = {}; r.femur = carp(M, rot(C.kalca, X, -u.kal), rot(C.kalca, Z, -u.kalA), rot(C.kalca, Y, u.kalR));
  r.patella = carp(r.femur, rot(C.diz, X, u.diz * .55)); r.tibia = carp(r.femur, rot(C.diz, X, u.diz)); r.ayak = carp(r.tibia, rot(C.ayak, X, -u.ayk)); return r;
};
function kur(p) {
  const R = {}, g = p.g; let M = carp(rot(C.kok, X, g.kok), rot(C.kok, Z, g.yan));
  R.pelvis = M.clone();
  OMUR.forEach((ad, i) => { const [b, n] = i < 5 ? ["bel", 5] : i < 17 ? ["gog", 12] : ["boy", 8]; M = carp(M, rot(merkez[i], Y, -g[b + "R"] / n), rot(merkez[i], Z, g[b + "Y"] / n), rot(merkez[i], X, g[b] / n)); R[ad] = M; });
  Object.assign(R, kolVeri(R.t4, p.R), bacakVeri(R.pelvis, p.R));
  const L = { ...R }, s = m => carp(ayna, m, ayna), I = new T.Matrix4(), a = { ...kolVeri(I, p.L), ...bacakVeri(I, p.L) };
  for (const k in a) L[k] = carp(["femur", "patella", "tibia", "ayak"].includes(k) ? R.pelvis : R.t4, s(a[k]));
  return { R, L };
}
const _v = V();
function enAlt(m, ad, taraf) { let y = 1e9; const M = m[taraf][ad === "sakrum" ? "pelvis" : ad]; for (const q of ornek[ad]) { _v.copy(q); if (taraf === "L") _v.x *= -1; _v.applyMatrix4(M); if (_v.y < y) y = _v.y; } return y; }
const TUM = ["pelvis", "sakrum", "skapula", "kafa", "humerus", "ulna", "karpal", "femur", "patella", "tibia", "ayak"];
const yer = (m, t, l, x = 0) => { const q = t === "L" ? V(-l.x, l.y, l.z) : l.clone(); return q.applyMatrix4(x); };
const PARMAK = V(-262, 720, 54), TOPUK = V(-76, 20, -60), BURUN = V(-90, 8, 120);

/** Küçük sayısal çözücü: seçilen açıları hedef farkları sıfırlanana kadar düzeltir */
function coz(p, anahtar, fark, tur = 14) {
  for (let t = 0; t < tur; t++) {
    const f = fark(p); if (Math.hypot(...f) < 1.2) break;
    const n = anahtar.length, J = anahtar.map(k => { const e = .5, v = p[k[0]][k[1]]; p[k[0]][k[1]] = v + e; const q = fark(p); p[k[0]][k[1]] = v; return q.map((x, i) => (x - f[i]) / e); });
    // sönümlü en küçük kareler
    const A = J.map((a, i) => J.map((b, j) => a.reduce((s, x, q) => s + x * b[q], 0) + (i === j ? 4 : 0))), y = J.map(a => -a.reduce((s, x, q) => s + x * f[q], 0));
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const c = A[j][i] / A[i][i]; for (let q = i; q < n; q++) A[j][q] -= c * A[i][q]; y[j] -= c * y[i]; }
    for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let q = i + 1; q < n; q++) s -= A[i][q] * d[q]; d[i] = s / A[i][i]; }
    anahtar.forEach((k, i) => { p[k[0]][k[1]] += Math.max(-25, Math.min(25, d[i])); });
  }
}
const d = [];

/** Pozu hesaplar. ayar.temas: yere değen parçalar, ayar.sabit: yerinde duran nokta, ayar.el/ayar.tab: el veya taban yere basar */
export function hesapla(p0, ayar = {}) {
  const p = { g: { ...p0.g }, R: { ...p0.R }, L: { ...p0.L } }, tx = new T.Matrix4();
  const otur = m => {
    const l = ayar.temas || TUM.map(a => [a]); let y = 1e9; for (const [ad, t] of l) { if (t !== "L") y = Math.min(y, enAlt(m, ad, "R")); if (t !== "R") y = Math.min(y, enAlt(m, ad, "L")); }
    let z = 0, x = 0; if (ayar.sabit) { const [ad, t] = ayar.sabit, c = { ayak: BURUN, tibia: V(-76, 380, 0), pelvis: V(0, 850, 0), t4: V(0, 1330, -50) }[ad]; const q = yer(m, t || "R", c, m[t || "R"][ad]); if (ayar.x) x = -q.x; else z = -q.z; }
    return tx.makeTranslation(x, 14 - y, z);
  };
  const dis = (m, t, ad, l) => yer(m, t, l, m[t][ad]).applyMatrix4(tx);
  if (ayar.denge) { // iki temas noktası aynı yüksekliğe gelene kadar gövdeyi çevirir
    const [e, a, b] = ayar.denge; coz(p, [["g", e]], q => { const m = kur(q); return [enAlt(m, a[0], a[1] || "R") - enAlt(m, b[0], b[1] || "R")]; }, 20);
  }
  if (ayar.tab) for (const t of ["R", "L"]) if (!ayar.tab.taraf || ayar.tab.taraf === t) coz(p, [[t, "kal"], [t, "diz"], [t, "ayk"]], q => { const m = kur(q); otur(m); const h = dis(m, t, "ayak", TOPUK), b = dis(m, t, "ayak", BURUN); return [h.y - 27, h.z - ayar.tab.z, (b.y - h.y + 12) * .8]; });
  if (ayar.el) for (const t of ["R", "L"]) if (!ayar.el.taraf || ayar.el.taraf === t) {
    coz(p, [[t, "om"], [t, "dir"]], q => { const m = kur(q); otur(m); const h = dis(m, t, "radius", C.bilek); return [h.y - (ayar.el.y ?? 46), h.z - ayar.el.z]; }, 18);
    if (ayar.el.y == null) coz(p, [[t, "bil"]], q => { const m = kur(q); otur(m); return [dis(m, t, "karpal", PARMAK).y - 24]; });
  }
  const m = kur(p); otur(m); for (const t of ["R", "L"]) { const g = new Map(); for (const k in m[t]) { let n = g.get(m[t][k]); if (!n) g.set(m[t][k], n = tx.clone().multiply(m[t][k])); m[t][k] = n; } }
  m.poz = p; return m;
}

// ---- Kas kaplama
let iskelet = null, kemikAd = null; export const deriler = {};
export async function deriYukle(parcalar, dunya) {
  const y = await fetch("deri.bin"); if (!y.ok) throw new Error("deri.bin " + y.status);
  let b = new Uint8Array(await y.arrayBuffer());
  if (b[0] === 31 && b[1] === 139) b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const hl = new Uint32Array(b.buffer, 0, 1)[0], bas = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + hl))); let o = 4 + hl;
  kemikAd = bas.kemik; iskelet = ["R", "L"].map(() => new T.Skeleton(kemikAd.map(() => { const k = new T.Bone(); k.matrixAutoUpdate = false; return k; }), kemikAd.map(() => new T.Matrix4())));
  for (const [ad, n] of bas.parca) {
    const si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4); for (let e = 0; e < 4; e++) for (let i = 0; i < n; i++) { si[i * 4 + e] = b[o + e * n + i]; sw[i * 4 + e] = b[o + (4 + e) * n + i]; } o += 8 * n;
    const p = parcalar[ad], g0 = p.ag[0].geometry;
    deriler[ad] = { ad, tur: p.tur, ag: p.ag.map((m, s) => {
      const g = new T.BufferGeometry(); let ps = g0.attributes.position, no = g0.attributes.normal, ix = g0.index;
      if (s) { const ters = a => { const c = a.array.slice(); for (let i = 0; i < c.length; i += 3) c[i] *= -1; return new T.BufferAttribute(c, 3); }; ps = ters(ps); no = ters(no); const c = ix.array.slice(); for (let i = 0; i < c.length; i += 3) { const x = c[i]; c[i] = c[i + 1]; c[i + 1] = x; } ix = new T.BufferAttribute(c, 1); }
      g.setAttribute("position", ps); g.setAttribute("normal", no); g.setIndex(ix); g.setAttribute("skinIndex", new T.BufferAttribute(si, 4)); g.setAttribute("skinWeight", new T.BufferAttribute(sw, 4, true));
      const a = new T.SkinnedMesh(g, m.material.clone()); a.bind(iskelet[s], new T.Matrix4()); a.frustumCulled = false; a.matrixAutoUpdate = false; a.visible = false; a.userData = { ...m.userData, deri: true }; dunya.add(a); return a;
    }) };
  }
}
export function deriUygula(m) {
  ["R", "L"].forEach((t, s) => kemikAd.forEach((k, i) => iskelet[s].bones[i].matrixWorld.copy(m[t][k])));
  for (const x of Object.values(deriler)) for (const a of x.ag) { a.boundingSphere = null; a.boundingBox = null; }
}
/** Katı kemiğin bağlı olduğu düğüm adı */
export const kemikDugum = ad => ({ sakrum: "pelvis", cene: "kafa", disler: "kafa", hyoid: "c4", talus: "ayak" })[ad] || ad;
