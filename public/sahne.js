// 3B sahne: modeli yükler, kasları boyar, eklemleri döndürür, kamerayı yönetir.
import * as T from "./vendor/three.js";
import { KAS } from "./kaslar.js";
import * as Poz from "./poz.js";

const $ = s => document.querySelector(s);
const tuval = $("#tuval"), ust = $("#ustcizim"), sahneEl = $("#sahne");
const az = matchMedia("(prefers-reduced-motion:reduce)");
const RENK = { kemik: 0xE3D8C2, disk: 0xB9AE98, kas: 0xA97F74, derin: 0x9A7268, sec: 0x8FCB7C, hareket: 0xA9CF9C, sonuk: 0x8C8475, destek: 0x6FA9BF, esneyen: 0xB496CC };

let cizer, kamera, kontrol, dunya, bekleyen = false, tween = null, sonrasi = null;
export const parcalar = {};          // ad -> {ad, tur, tekTaraf, ag:[sağ, sol]}
export let hazir = false;
const durum = { katman: "hepsi", sec: [], tek: false, gizle: [], eklem: null, aci: 0, pilates: null };

// ---- Model dosyası: [başlık uzunluğu][başlık JSON][köşe farkları int16][indeks farkları int16], gzip
export async function yukle(ilerle) {
  const y = await fetch("model.bin");
  if (!y.ok) throw new Error("Model dosyası bulunamadı (" + y.status + ").");
  const toplam = 1350590; let gelen = 0; const dilim = [], ok = y.body.getReader();
  for (;;) { const { done, value } = await ok.read(); if (done) break; dilim.push(value); gelen += value.length; ilerle(Math.min(1, gelen / toplam)); }
  let veri = new Uint8Array(await new Blob(dilim).arrayBuffer());
  if (veri[0] === 31 && veri[1] === 139)
    veri = new Uint8Array(await new Response(new Blob([veri]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const b = veri.buffer, hl = new Uint32Array(b, 0, 1)[0];
  const liste = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl)));
  const nk = liste.reduce((a, m) => a + m[3], 0);
  const K = new Int16Array(b, 4 + hl, nk * 3), I = new Int16Array(b, 4 + hl + nk * 6);
  kur();
  let ko = 0, io = 0;
  for (const [ad, tur, tekTaraf, nv, ni] of liste) {
    const p = new Float32Array(nv * 3), ix = new Uint16Array(ni);
    for (let e = 0; e < 3; e++) { let t = 0; for (let j = 0; j < nv; j++) { t = (t + K[ko++]) << 16 >> 16; p[j * 3 + e] = t / 16; } }
    for (let j = 0, t = 0; j < ni; j++) { t = (t + I[io++]) & 65535; ix[j] = t; }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setIndex(new T.BufferAttribute(ix, 1));
    g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
    const k = KAS[ad], renk = tur === 0 ? (k?.derin ? RENK.derin : RENK.kas) : tur === 1 ? RENK.kemik : RENK.disk;
    const ag = [];
    for (let s = 0; s < (tekTaraf ? 2 : 1); s++) {
      const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: renk, roughness: tur ? .8 : .62, side: T.DoubleSide }));
      m.userData = { ad, tur, sol: s === 1, renk }; m.matrixAutoUpdate = false;
      if (s) m.matrix.makeScale(-1, 1, 1);
      dunya.add(m); ag.push(m);
    }
    parcalar[ad] = { ad, tur, ag, kutu: g.boundingBox, orta: g.boundingBox.getCenter(new T.Vector3()) };
  }
  hazir = true; uygula();
}
function kur() {
  cizer = new T.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, preserveDrawingBuffer: true });
  cizer.setPixelRatio(Math.min(devicePixelRatio, 2));
  dunya = new T.Scene(); kamera = new T.PerspectiveCamera(26, 1, 50, 14000);
  dunya.add(new T.HemisphereLight(0xFFF6E8, 0x4A4438, 1.5));
  const l = new T.DirectionalLight(0xFFFFFF, 2.3); l.position.set(-.5, .8, 1); kamera.add(l); kamera.add(l.target); l.target.position.set(0, 0, -1);
  const r = new T.DirectionalLight(0xDDE8D4, .8); r.position.set(1, .2, -.6); kamera.add(r); dunya.add(kamera);
  kontrol = new T.OrbitControls(kamera, tuval); kontrol.enableDamping = false; kontrol.minDistance = 150; kontrol.maxDistance = 7000;
  kontrol.addEventListener("change", ciz); kontrol.addEventListener("start", () => { tween = null; });
  new ResizeObserver(boyut).observe(sahneEl); boyut();
  let bas = null;
  tuval.addEventListener("pointerdown", e => { bas = [e.clientX, e.clientY, Date.now()]; });
  tuval.addEventListener("pointerup", e => { if (bas && Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) < 7 && Date.now() - bas[2] < 600) { const a = isabet(e); if (a) tuval.dispatchEvent(new CustomEvent("kas", { detail: a })); } bas = null; });
  tuval.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && !e.buttons && hazir && !pil.h) { const a = isabet(e); tuval.title = a ? KAS[a].ad : ""; tuval.style.cursor = a ? "pointer" : ""; } });
}
const isin = new T.Raycaster(), fare = new T.Vector2();
function isabet(e) {
  const r = tuval.getBoundingClientRect(); fare.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
  isin.setFromCamera(fare, kamera);
  const v = isin.intersectObjects(dunya.children.filter(m => m.isMesh && m.visible), false)[0];
  return v?.object.userData.tur === 0 ? v.object.userData.ad : null;
}
// Düğmelerin kapladığı kenar payı (piksel): model kalan boşluğun ortasına yerleşir
const pay = { ust: 0, sag: 0, alt: 0 };
export function payAyarla(ust, sag, alt) { Object.assign(pay, { ust, sag, alt }); if (cizer) boyut(); }
function uzaklik([, yc, , kutu]) {
  const w = sahneEl.clientWidth, h = sahneEl.clientHeight, tg = Math.tan(kamera.fov * Math.PI / 360), ty = tg * Math.max(.35, (h - pay.ust - pay.alt) / h), tx = tg * w / h * Math.max(.35, (w - pay.sag) / w);
  return kutu ? Math.max(kutu[0] / tx, kutu[1] / ty) + (w < 600 ? 120 : 220) : yc / Math.min(tx, ty);
}
let sonCerceve = null;
function boyut() {
  const w = sahneEl.clientWidth, h = sahneEl.clientHeight; if (!w || !h) return;
  const once = boyut.r || 1;
  cizer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); kamera.setViewOffset(w, h, pay.sag / 2, (pay.alt - pay.ust) / 2, w, h); ust.setAttribute("viewBox", `0 0 ${w} ${h}`);
  if (sonCerceve && (tween || !boyut.ilk)) { boyut.ilk = 1; cercevele(sonCerceve[0], sonCerceve[1], sonCerceve[2], true, sonCerceve[3]); }
  else if (sonCerceve) kamera.position.sub(kontrol.target).multiplyScalar(uzaklik(sonCerceve) / once).add(kontrol.target); // kullanıcının çevirdiği açı korunur
  if (sonCerceve) boyut.r = uzaklik(sonCerceve);
  ciz();
}
export function ciz() {
  if (bekleyen || !cizer) return; bekleyen = true;
  requestAnimationFrame(t => {
    bekleyen = false;
    if (tween) {
      const u = Math.min(1, (t - tween.t0) / 520), e = 1 - (1 - u) ** 3;
      const y = tween.a.clone().lerp(tween.b, e).normalize();
      kontrol.target.lerpVectors(tween.ha, tween.hb, e);
      kamera.position.copy(y.multiplyScalar(tween.ra + (tween.rb - tween.ra) * e)).add(kontrol.target); kamera.lookAt(kontrol.target);
      if (u >= 1) tween = null; else ciz();
    }
    kontrol.update(); cizer.render(dunya, kamera); sonrasi?.();
  });
}
/** merkez ve yarıçapı ekrana sığdırır. yon: modelden kameraya vektör */
export function cercevele(merkez, yaricap, yon, aninda, kutu) {
  sonCerceve = [merkez, yaricap, yon, kutu]; if (!kamera) return;
  const r = boyut.r = uzaklik(sonCerceve);
  const b = new T.Vector3(...yon).normalize(), h = new T.Vector3(...merkez);
  if (Math.abs(b.y) > .98) b.set(0, b.y, .05).normalize();
  const a = kamera.position.clone().sub(kontrol.target);
  if (aninda || az.matches || a.length() < 1) { tween = null; kontrol.target.copy(h); kamera.position.copy(b.multiplyScalar(r)).add(h); kamera.lookAt(h); }
  else { const ra = a.length(); a.normalize(); if (a.dot(b) < -.95) a.add(new T.Vector3(-.4, 0, .1)).normalize(); tween = { t0: performance.now(), a, b, ra, rb: r, ha: kontrol.target.clone(), hb: h }; }
  ciz();
}
export const yonden = (aci, yuk = 0) => { const a = aci * Math.PI / 180, e = yuk * Math.PI / 180; return [-Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; };
export function butunGovde(aci = 0) { cercevele([0, 815, 0], 870, yonden(aci)); }
export function yonCevir(aci) { if (sonCerceve) cercevele(sonCerceve[0], sonCerceve[1], yonden(aci)); }
export function ortala() { if (sonCerceve) cercevele(sonCerceve[0], sonCerceve[1], sonCerceve[2], false, sonCerceve[3]); }

// ---- Görünürlük ve renk
const ONDEN_GIZLE = { subskapularis: ["kaburga", "kikirdak", "sternum"], diyafram: ["kaburga", "kikirdak", "sternum"], "longus-colli": ["cene", "disler", "hyoid", "sternum", "kaburga", "kikirdak", "klavikula"], "pelvik-taban": ["femur", "patella", "tibia", "talus", "ayak"] };
const GOVDE_KASLARI = new Set(["diyafram", "interkostal", "orbikularis-oris"]);
export function goster(y) { if (pil.h || pil.istek) { pil.h = null; pil.istek = null; pil.oynuyor = false; durum.pilates = null; if (hazir) pilatesRenk(); } Object.assign(durum, y); uygula(); }
export const durumAl = () => durum;
function uygula() {
  if (!hazir) return;
  if (durum.pilates) { pilatesRenk(); return; }
  const { katman, sec, tek, eklem } = durum, S = new Set(sec), G = new Set(sec.length === 1 && tek ? ONDEN_GIZLE[sec[0]] || [] : []);
  for (const p of Object.values(parcalar)) for (const m of p.ag) {
    const u = m.userData, k = KAS[p.ad]; let gor = true, renk = u.renk;
    if (u.tur === 0) {
      const s = S.has(p.ad) && (!u.sol || sec.length > 1);
      if (eklem) gor = false;
      else if (s) renk = RENK.sec;
      else if (tek || katman === "kemik") gor = false;
      else if (katman === "derin" && !k?.derin) gor = false;
    } else if (G.has(p.ad)) gor = false;
    else if (eklem) { if (p.ad === "diskler" && /boyun|govde/.test(eklem.zincir[0][0])) gor = false; renk = hareketli(p.ad, u.sol, eklem) ? RENK.hareket : RENK.kemik; if (eklemGizle(eklem, p.ad)) gor = false; }
    m.visible = gor; m.material.color.setHex(renk);
  }
  eklemUygula(); ciz();
}

// ---- Pilates
let deriSoz = null, minder = null, oynar = null;
const pil = { h: null, u: 0, oynuyor: false, tum: false, kareler: [], sonT: 0, bildir: null };
function pilatesRenk() {
  const acik = !!pil.h; if (minder) minder.visible = acik;
  for (const p of Object.values(Poz.deriler)) for (const m of p.ag) {
    if (!acik) { m.visible = false; continue; }
    if (p.tur) { m.visible = true; m.material.color.setHex(m.userData.renk); continue; }
    const t = m.userData.sol ? "L" : "R", g = pil.h.gruplar.find(g => g.kas.includes(p.ad) && (!g.t || g.t === t));
    const sec = pil.secili === p.ad; m.visible = !!g || pil.tum || sec;
    m.material.color.setHex(g ? { ana: RENK.sec, destek: RENK.destek, esneyen: RENK.esneyen }[g.tur] : m.userData.renk);
const soluk = !!pil.secili && !sec; // bir kas seçiliyken diğerleri saydamlaşır, arkadaki kas da görünür
    m.material.transparent = soluk; m.material.opacity = soluk ? .2 : 1; m.material.depthWrite = !soluk;
  }
  if (acik) for (const p of Object.values(parcalar)) for (const m of p.ag) m.visible = !!p.tur && !Poz.deriler[p.ad];
}
const yumusak = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2;
function pozCiz() {
  const h = pil.h, n = pil.kareler.length - 1, x = Math.min(n - 1e-6, pil.u * n), i = Math.floor(x);
  const m = Poz.hesapla(Poz.ara(pil.kareler[i], pil.kareler[i + 1], yumusak(x - i)), h.ayar);
  Poz.deriUygula(m);
  for (const p of Object.values(parcalar)) if (p.tur && !Poz.deriler[p.ad]) for (const a of p.ag) { a.matrix.copy(m[a.userData.sol ? "L" : "R"][Poz.kemikDugum(p.ad)]); if (a.userData.sol) a.matrix.multiply(ayna); a.matrixWorldNeedsUpdate = true; }
  pil.bildir?.(pil.u);
}
function pilDongu(t) {
  if (!pil.oynuyor || !pil.h) { oynar = null; return; }
  const dt = Math.min(60, t - (pil.sonT || t)); pil.sonT = t; pil.u += dt / 1000 / pil.h.sure; if (pil.u >= 1) pil.u -= 1;
  pozCiz(); ciz(); oynar = requestAnimationFrame(pilDongu);
}
export function pilOynat(y) { pil.oynuyor = y; pil.sonT = 0; if (y && !oynar) oynar = requestAnimationFrame(pilDongu); }
export const pilOynuyor = () => pil.oynuyor;
export function pilKonum(u) { pilOynat(false); pil.u = Math.min(.99999, u); pozCiz(); ciz(); }
export function pilTum(y) { pil.tum = y; pilatesRenk(); ciz(); }
export function pilSec(ad) { pil.secili = ad; pilatesRenk(); ciz(); }
export async function pilatesAc(h, bildir, bas = 0) {
  deriSoz ||= Poz.deriYukle(parcalar, dunya).then(() => {
    Poz.hazirla(parcalar); minder = new T.Mesh(new T.BoxGeometry(760, 16, 2150), new T.MeshStandardMaterial({ color: 0x55604F, roughness: .95 })); minder.position.y = -9; dunya.add(minder);
  }).catch(e => { deriSoz = null; throw e; });
  const istek = pil.istek = {}; await deriSoz; if (istek !== pil.istek) return false;
  Object.assign(durum, { sec: [], tek: false, eklem: null, pilates: h }); pil.bildir = bildir;
  pil.h = h; pil.kareler = h.kare.map(Poz.ac); pil.u = bas; pil.secili = null; uygula(); pozCiz();   pilGorunum("yan"); return true;
}
/** Hareketin tamamını sığdırır: birkaç ara karedeki uç noktalara bakar */
export function pilGorunum(yon) {
  const h = pil.h, k = new T.Box3(); if (!h) return;
  for (let i = 0; i < pil.kareler.length; i++) { const m = Poz.hesapla(pil.kareler[i], h.ayar); for (const t of ["R", "L"]) for (const [ad, q] of [["kafa", [0, 1630, 20]], ["karpal", [-280, 690, 50]], ["ayak", [-90, 5, 130]], ["pelvis", [-110, 900, -40]], ["tibia", [-75, 420, 20]], ["skapula", [-150, 1340, -40]]]) k.expandByPoint(new T.Vector3(t === "L" ? -q[0] : q[0], q[1], q[2]).applyMatrix4(m[t][ad])); }
  const c = k.getCenter(new T.Vector3()), b = k.getSize(new T.Vector3()), v = { yan: h.bak || [-1, .22, .28], ust: h.bak ? [0, 1, .15] : [-.15, 1, 0], on: h.minder ? [1, .3, .15] : [h.onz ? 0 : -.12, .35, h.onz || 1] }[yon];
  const gen = yon === "on" ? Math.max(b.x, 300) : Math.max(b.z, b.x), yuk = yon === "ust" ? Math.min(b.x, b.z) : b.y;
  minder.rotation.y = h.minder ? Math.PI / 2 : 0; minder.position.x = h.minder ? c.x : 0; minder.position.z = h.minder ? 0 : c.z;
  cercevele(c.toArray(), 0, v, false, pay.sag || pay.alt > 55 && sahneEl.clientWidth < 600 ? [gen / 2 + 35, yuk / 2 + 40] : [gen / 2 + 70, yuk / 2 + 90]);
}
export function kasCercevele(ids, aci, yuk, aninda) {
  const k = new T.Box3(); let var_ = 0;
  for (const i of ids) { const p = parcalar[i]; if (!p) continue; var_ = 1; const b = p.kutu.clone(); if (ids.length > 1 && !GOVDE_KASLARI.has(i)) b.max.x = Math.max(b.max.x, -b.min.x); k.union(b); }
  if (!var_) return;
  const c = k.getCenter(new T.Vector3()), s = k.getSize(new T.Vector3()).length() / 2;
  cercevele(c.toArray(), Math.max(75, s * (ids.length > 1 ? 1.02 : 1.3)), yonden(aci, yuk), aninda);
}

// ---- Eklem hareketi
const MERKEZ = { omuz: [-161, 1326, -13], dirsek: [-209, 1061, -22], radioulnar: [-231, 1037, -16], bilek: [-252, 818, 28], kalca: [-82, 820, 8], diz: [-73, 433, -20], ayakbilegi: [-76, 55, -20], subtalar: [-76, 42, -5], akromion: [-149, 1355, -21] };
const RU = new T.Vector3(-231 + 238, 1037 - 825, -16 - 25).normalize();
const BOYUN = ["c7", "c6", "c5", "c4", "c3", "c2", "c1", "kafa"], BEL = ["l5", "l4", "l3", "l2", "l1", "t12"];
const KOLP = { humerus: ["omuz"], ulna: ["omuz", "dirsek"], radius: ["omuz", "dirsek", "radioulnar"], karpal: ["omuz", "dirsek", "radioulnar", "bilek"] };
const BACAKP = { femur: ["kalca"], patella: ["kalca", "diz"], tibia: ["kalca", "diz"], talus: ["kalca", "diz", "ayakbilegi"], ayak: ["kalca", "diz", "ayakbilegi", "subtalar"] };
const SABIT = new Set(["pelvis", "sakrum", ...Object.keys(BACAKP)]);
const boyunSira = ad => ["kafa", "cene", "hyoid", "disler"].includes(ad) ? 7 : BOYUN.indexOf(ad);
function uyeler(ad, sol) {
  const u = []; if (!SABIT.has(ad)) u.push("govde"); if (boyunSira(ad) >= 0) u.push("boyun");
  if (!sol) u.push(...(KOLP[ad] || BACAKP[ad] || [])); return u;
}
const hareketli = (ad, sol, h) => { const z = h.zincir.find(x => x[2] === "*"); return uyeler(ad, sol).includes(z[0]) || (h.omuz && ad === "skapula" && !sol); };
// Ölçülen eklemin önünü kapatan uzak parçaları gizler
const UZAK_BACAK = new Set(["pelvis", "sakrum", ...Object.keys(BACAKP)]), BAS = new Set(["kafa", "cene", "disler"]);
function eklemGizle(h, ad) {
  const j = h.zincir.find(z => z[2] === "*")[0];
  if (j === "bilek" || j === "radioulnar") return UZAK_BACAK.has(ad);
  if (j === "kalca" || j === "diz") return !!KOLP[ad];
  return j === "govde" && !!h.zincir[0][1][1] && BAS.has(ad);
}
const d2r = Math.PI / 180;
function donus(merkez, eksen, derece) {
  const m = new T.Matrix4().makeRotationAxis(eksen, derece * d2r), c = merkez.clone(), d = c.clone().applyMatrix4(m);
  return m.setPosition(c.sub(d));
}
const omurMerkez = ad => { const p = parcalar[ad], c = p.orta.clone(); c.y = p.kutu.min.y + 4; if (ad === "kafa") c.set(0, 1488, 4); return c; };
function matris(ad, sol, h, aci) {
  const M = new T.Matrix4(), U = uyeler(ad, sol);
  if (h.omuz && !sol && (ad === "skapula" || KOLP[ad])) {           // skapulohumeral ritim
    const sk = donus(new T.Vector3(...MERKEZ.akromion), new T.Vector3(0, 0, -1), Math.max(0, aci - 30) * 60 / 150);
    if (ad === "skapula") return sk;
    const g = new T.Vector3(...MERKEZ.omuz), y = g.clone().applyMatrix4(sk).sub(g); M.makeTranslation(y.x, y.y, y.z);
  }
  for (const [j, e, d0] of h.zincir) {
    if (!U.includes(j)) continue;
    const d = d0 === "*" ? aci : d0, eks = new T.Vector3(...e);
    if (j === "boyun" || j === "govde") {
      const dizi = j === "boyun" ? BOYUN : BEL, n = j === "boyun" ? boyunSira(ad) : (BEL.includes(ad) ? BEL.indexOf(ad) : BEL.length - 1);
      for (let i = 0; i <= n; i++) { const w = j === "govde" ? [.36, .25, .15, .1, .08, .06][i] : e[1] ? (i === 6 ? .5 : .5 / 7) : 1 / 8; M.multiply(donus(omurMerkez(dizi[i]), eks, d * w)); }
    } else if (j === "radioulnar") M.multiply(donus(new T.Vector3(...MERKEZ[j]), RU.clone().multiplyScalar(e[1]), d));
    else M.multiply(donus(new T.Vector3(...MERKEZ[j]), eks, ad === "patella" && j === "diz" ? d * .55 : d));
  }
  if (h.diz && ["patella", "tibia", "talus", "ayak"].includes(ad) && !sol) M.multiply(donus(new T.Vector3(...MERKEZ.diz), new T.Vector3(1, 0, 0), aci * h.diz * (ad === "patella" ? .55 : 1)));
  return M;
}
const ayna = new T.Matrix4().makeScale(-1, 1, 1);
function eklemUygula() {
  const h = durum.eklem;
  for (const p of Object.values(parcalar)) if (p.tur) for (const m of p.ag) {
    if (h) m.matrix.copy(matris(p.ad, m.userData.sol, h, durum.aci)); else m.matrix.identity();
    if (h?.diger && m.userData.sol && BACAKP[p.ad]) m.matrix.copy(donus(new T.Vector3(82, 820, 8), new T.Vector3(0, 0, 1), 35));
    if (m.userData.sol) m.matrix.multiply(ayna); m.matrixWorldNeedsUpdate = true;
  }
}
const EKLEM_MERKEZ = { boyun: () => omurMerkez("c7"), govde: () => omurMerkez("l5") };
function nokta(h, aci) { return new T.Vector3(...h.uc[1]).applyMatrix4(matris(h.uc[0], false, h, aci)); }
function pivot(h, aci) {
  const j = h.piv0 || h.zincir.find(z => z[2] === "*")[0], parca = { omuz: "humerus", dirsek: "ulna", bilek: "karpal", kalca: "femur", diz: "tibia", ayakbilegi: "talus", subtalar: "talus" }[j];
  if (j === "boyun") return new T.Vector3(0, h.zincir[0][1][1] ? 1638 : 1500, h.zincir[0][1][2] ? -70 : -5).applyMatrix4(matris("kafa", false, h, aci));
  if (j === "govde") { const c = EKLEM_MERKEZ[j](); if (h.zincir[0][1][1]) c.y = 1400; return c; }
  return new T.Vector3(...MERKEZ[j]).applyMatrix4(matris(parca, false, h, aci));
}
export function eklemCercevele(h) {
  const ek = h.zincir[0];
  if (ek[0] === "govde") return ek[1][1] ? cercevele([0, 1250, 0], 300, h.bak) : cercevele([0, 1190, ek[1][0] ? 60 * Math.sign(ek[1][0]) : 0], 560, h.bak);
  if (ek[0] === "boyun") return cercevele([0, 1480, 0], ek[1][1] ? 190 : 230, h.bak);
  const k = new T.Box3(), o = pivot(h, 0); k.expandByPoint(o);
  for (let i = 0; i <= 4; i++) { k.expandByPoint(nokta(h, h.max * i / 4)); k.expandByPoint(pivot(h, h.max * i / 4)); }
  const r = h.yakin ? 130 : Math.max(170, k.getSize(new T.Vector3()).length() / 2 * 1.5);
  cercevele(k.getCenter(new T.Vector3()).toArray(), r, h.bak);
}
const ekran = v => { const p = v.clone().project(kamera); return [(p.x + 1) / 2 * sahneEl.clientWidth, (1 - p.y) / 2 * sahneEl.clientHeight]; };
const f1 = a => a.map(n => n.toFixed(1)).join(" ");
function gonyometre(h, aci) {
  const P = pivot(h, aci), a0 = nokta(h, 0).sub(pivot(h, 0)), [j, eks] = h.zincir.find(z => z[2] === "*"), omurga = j === "boyun" || j === "govde";
  const R = omurga ? (j === "govde" ? (eks[1] ? 190 : 440) : 150) : Math.max(70, a0.length() * .98), e0 = eks[1] ? new T.Vector3(0, 0, R) : new T.Vector3(0, R, 0);
  // Omurgada hareket segmentlere dağılır; kol, son segmentin yönünü gösterir
  const yon = d => omurga ? e0.clone().applyAxisAngle(new T.Vector3(...eks), d * d2r).add(P) : nokta(h, d).sub(pivot(h, d)).normalize().multiplyScalar(R).add(P);
  const merkez = ekran(P), bas = ekran(yon(0)), son = ekran(yon(aci)), yay = [];
  const ic = d => P.clone().add(yon(d).sub(P).multiplyScalar(.5)); for (let i = 0; i <= 24; i++) yay.push(f1(ekran(ic(aci * i / 24))));
  const orta = ekran(P.clone().add(yon(aci / 2).sub(P).multiplyScalar(.72)));
  return `<path d="M${f1(merkez)}L${yay.join("L")}Z" fill="#A7CF9B" fill-opacity=".38"/><path d="M${yay.join("L")}" fill="none" stroke="#A7CF9B" stroke-width="3"/>
  <path d="M${f1(merkez)}L${f1(bas)}" stroke="#E9E1D3" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/><path d="M${f1(merkez)}L${f1(son)}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  <circle cx="${merkez[0]}" cy="${merkez[1]}" r="11" fill="#262825" stroke="#fff" stroke-width="4"/><text class="aci" text-anchor="middle" x="${orta[0]}" y="${orta[1] + 11}">${Math.round(aci)}°</text>`;
}
function etiket(id) {
  const p = parcalar[id], [x, y] = ekran(p.orta), w = sahneEl.clientWidth - pay.sag, h = sahneEl.clientHeight, ad = KAS[id].ad, sag = x < w * .5;
  const ty = Math.min(h - 26, Math.max(82, y - h * .2)), tx = sag ? Math.min(w - 14, x + w * .2) : Math.max(14, x - w * .2), gen = ad.length * 9;
  const kx = sag ? Math.min(tx, w - 14 - gen) : Math.max(tx, 14 + gen);
  return `<path d="M${x} ${y}L${kx} ${ty + 6}" stroke="#fff" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5" fill="#fff"/><text x="${kx + (sag ? 5 : -5)}" y="${ty}" text-anchor="${sag ? "start" : "end"}">${ad}</text>`;
}
sonrasi = () => { ust.innerHTML = durum.pilates ? "" : durum.eklem ? gonyometre(durum.eklem, durum.aci) : durum.sec.length === 1 && !durum.etiketsiz ? etiket(durum.sec[0]) : ""; };
export const _foto = () => { kontrol.update(); cizer.render(dunya, kamera); return tuval.toDataURL("image/png"); };
