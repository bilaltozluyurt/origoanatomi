import { KASLAR, KAS, BOLGE } from "./kaslar.js";
import { EKLEMLER, SINIRLER } from "./eklemler.js";
import { PILATES, PGRUP } from "./pilates.js";
import * as S from "./sahne.js";

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const panel = $("#panel"), sayfa = $("#sayfa"), bolunmus = $("#bolunmus"), tuval = $("#tuval");
const HAREKET = EKLEMLER.flatMap(e => e.h.map(h => ({ ...h, eklem: e.ad })));
const tamAd = h => h.eklem === "Dirsek ve önkol" ? h.ad : `${h.eklem} ${h.ad.toLocaleLowerCase("tr")}u`;
const sade = s => s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const ara = q => { const k = sade(q).split(/\s+/).filter(Boolean); return m => { const t = sade([m.ad, m.latin, m.kg || "", BOLGE[m.b], m.s, ...m.f, m.k].join(" ")); return k.every(x => t.includes(x)); }; };
const mobil = matchMedia("(max-width:820px),(max-height:500px)"), azHareket = matchMedia("(prefers-reduced-motion:reduce)");
const karistir = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };

// Kamera: [yatay açı, dikey açı]. 0 ön, 90 sağ yan, 180 arka.
const YON = {};
const yon = (a, y, s) => s.split(" ").forEach(i => YON[i] = [a, y]);
yon(180, 0, "trapez-ust trapez-orta trapez-alt romboid infraspinatus teres-minor teres-major latissimus triseps erektor-spina multifidus kuadratus-lumborum gluteus-maksimus piriformis kalca-derin semitendinosus semimembranosus gastroknemius soleus plantaris popliteus tibialis-posterior fdl fhl ekrb ekstansor-digitorum edm eku epb epl eip apl interossei-el splenius suboksipital ankoneus adduktor-magnus");
yon(160, 35, "supraspinatus"); yon(135, 0, "levator-scapulae biseps-femoris supinator"); yon(120, 0, "gluteus-medius gluteus-minimus");
yon(75, 0, "deltoid serratus-anterior temporalis masseter tfl ekrl peroneus-longus peroneus-brevis"); yon(50, 0, "scm skalen eksternal-oblik internal-oblik transversus-abdominis vastus-lateralis brakioradialis edl tibialis-anterior ehl zigomatikus");
yon(25, 5, "orbikularis-okuli frontalis interkostal"); yon(-25, 0, "vastus-medialis grasilis"); yon(0, -72, "fdb ayak-derin kuadratus-plante"); yon(-75, -15, "abduktor-hallusis"); yon(40, 50, "edb"); yon(0, -50, "pelvik-taban");
const acisi = id => YON[id] || [0, 0];
// Modelde üst tabakanın altında kalan, tek başına daha iyi görünen kaslar
const ORTULU = new Set("rektus-abdominis erektor-spina levator-scapulae skalen adduktor-magnus soleus fds semimembranosus gluteus-medius ekrb interkostal".split(" "));
const tekMi = k => !!k.derin || ORTULU.has(k.id);
const BOLGE_YON = { bacak: 30, omuz: 180, kalca: 150 };

// Mobil başlık satırı: geri, ad, önceki ve sonraki. Masaüstünde gizlidir.
const OK = { g: "M15 5l-7 7 7 7", i: "M9 5l7 7-7 7" };
const okSvg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const mbar = (ad, alt, geri, geriAd, on, a, b) => `<div class="mbar">${geri ? `<a class="mgeri" href="#${geri}" aria-label="${geriAd}">${okSvg("M20 12H5M11 5l-7 7 7 7")}</a>` : ""}<div><b>${ad}</b>${alt ? `<small>${alt}</small>` : ""}</div>${a ? `<a href="#${on}${a.id}" aria-label="Önceki: ${a.ad}">${okSvg(OK.g)}</a><a href="#${on}${b.id}" aria-label="Sonraki: ${b.ad}">${okSvg(OK.i)}</a>` : ""}</div>`;
const komsu = (l, x) => { const i = l.indexOf(x), n = l.length; return [l[(i + n - 1) % n], l[(i + 1) % n]]; };
const ikili = (on, a, b) => `<div class="ikili"><a href="#${on}${a.id}"><small>Önceki</small>${a.ad}</a><a href="#${on}${b.id}"><small>Sonraki</small>${b.ad}</a></div>`;

// ---------- Atlas
let suzgec = null, sorgu = "";
const satir = k => `<li><a href="#kas-${k.id}"><span>${k.ad}</span><small>${k.kg || (k.derin ? "derin" : "yüzeyel")}</small></a></li>`;
function atlasListe() {
  const l = KASLAR.filter(k => (!suzgec || k.b === suzgec) && ara(sorgu)(k));
  $("#kasliste").innerHTML = l.length ? l.map(satir).join("") : `<li>"${sorgu.replace(/[<&]/g, "")}" için kas bulunamadı. Latince adı veya bir hareketi deneyin.</li>`;
}
function atlas(temiz) {
  panel.innerHTML = `<p class="mtanit"><b>Origo Anatomi</b> Bir kasa dokunun veya arayın</p><h1 class="genis">Kasa dokunun, bilgisi açılsın</h1><p class="genis">Her kas için origo, insersiyo, sinir, palpasyon, kas testi ve germe bilgisi var.</p>
  <label><span class="atla">Kas ara</span><input type="search" id="ara" placeholder="Kas, sinir veya hareket arayın" value="${sorgu.replace(/"/g, "&quot;")}"></label>
  <div class="cip kay" role="group" aria-label="Bölge"><button data-b="" aria-pressed="${!suzgec}">Tüm vücut</button>${Object.entries(BOLGE).map(([i, a]) => `<button data-b="${i}" aria-pressed="${suzgec === i}">${a}</button>`).join("")}</div>
  <ul class="liste" id="kasliste"></ul>`;
  atlasListe();
  $("#ara").oninput = e => { sorgu = e.target.value; atlasListe(); };
  panel.querySelectorAll("[data-b]").forEach(b => b.onclick = () => { suzgec = b.dataset.b || null; panel.querySelectorAll("[data-b]").forEach(x => x.setAttribute("aria-pressed", x === b)); atlasListe(); bolgeyeGit(); });
  S.goster({ sec: [], tek: false, eklem: null, etiketsiz: false }); bolgeyeGit();
}
function bolgeyeGit() {
  if (!suzgec) return S.butunGovde(18);
  S.kasCercevele(KASLAR.filter(k => k.b === suzgec).map(k => k.id), BOLGE_YON[suzgec] ?? 15, 0);
}
const kasBilgi = k => { const sat = (a, b) => b ? `<dt>${a}</dt><dd>${b}</dd>` : ""; return `<dl>${sat("Origo", k.o)}${sat("İnsersiyo", k.i)}${sat("Sinir", k.s)}${sat("Palpasyon", k.p)}${sat("Kas testi", k.t)}${sat("Germe", k.g)}</dl>
  <div class="klinik"><h3>Klinikte</h3><p>${k.k}</p></div>`; };
function donusAdi(h) {
  if (h.startsWith("pilates-")) return `Harekete dön: ${PILATES.find(p => p.id === h.slice(8).split("--")[0])?.ad}`;
  if (h.startsWith("eklem")) return `Eklem hareketine dön${h[5] ? ": " + tamAd(HAREKET.find(x => x.id === h.slice(6))) : ""}`;
  if (h.startsWith("sinir-")) return `Sinire dön: ${SINIRLER.find(x => x.id === h.slice(6))?.ad}`;
  return { kaslar: "Kas kütüphanesine dön", test: "Kas testine dön", sinav: "Sınava dön", pilates: "Pilates listesine dön" }[h] || "Kas listesine dön";
}
function kas(id) {
  const k = KAS[id], h = HAREKET.filter(x => x.kas.includes(id)), sn = SINIRLER.filter(s => k.sk.includes(s.id));
  const ayni = KASLAR.filter(x => x.b === k.b), i = ayni.indexOf(k), sonraki = ayni[(i + 1) % ayni.length], onceki_ = ayni[(i + ayni.length - 1) % ayni.length], pl = PILATES.filter(p => p.gruplar.some(g => g.tur === "ana" && g.kas.includes(id)));
  panel.innerHTML = `${mbar(k.ad, k.latin, donus, donusAdi(donus), "kas-", onceki_, sonraki)}<button class="geri" id="geri">${donusAdi(donus)}</button>
  <div><h1>${k.ad}</h1><p class="latin" lang="la">${k.latin}</p></div>
  <ul class="fonk">${k.f.map(x => `<li>${x}</li>`).join("")}</ul>
  <div class="sira"><button class="dugme" id="tek" aria-pressed="${tekMi(k)}">Tek başına göster</button></div>
  ${kasBilgi(k)}
  ${h.length ? `<h3>Yaptığı hareketi gör</h3><div class="cip">${h.map(x => `<a href="#eklem-${x.id}">${tamAd(x)}</a>`).join("")}</div>` : ""}
  ${pl.length ? `<h3>Çalıştıran pilates hareketleri</h3><div class="cip">${pl.map(x => `<a href="#pilates-${x.id}">${x.ad}</a>`).join("")}</div>` : ""}
  ${sn.length ? `<h3>Aynı sinirin kasları</h3><div class="cip">${sn.map(x => `<a href="#sinir-${x.id}">${x.ad}</a>`).join("")}</div>` : ""}
  ${ikili("kas-", onceki_, sonraki)}`;
  $("#geri").onclick = () => { location.hash = donus; };
  $("#tek").onclick = e => { const y = !S.durumAl().tek; e.currentTarget.setAttribute("aria-pressed", y); S.goster({ tek: y }); };
  S.goster({ sec: [id], tek: tekMi(k), katman: S.durumAl().katman === "kemik" ? "hepsi" : S.durumAl().katman, eklem: null, etiketsiz: false }); katmanYaz();
  S.kasCercevele([id], ...acisi(id));
}

// ---------- Eklem açıklığı
let oynat = 0;
function eklem(id) {
  const h = HAREKET.find(x => x.id === id) || HAREKET.find(x => x.id === "diz-fleksiyon"), grup = EKLEMLER.find(e => e.ad === h.eklem);
  panel.innerHTML = `${mbar(tamAd(h), "", null, "", "eklem-", ...komsu(HAREKET, h))}<h1>${tamAd(h)}</h1>
  <div><div class="derece"><b id="derece">0°</b><span>Normal: 0°–${h.max}°</span></div>
  <input type="range" id="aci" min="0" max="${h.max}" value="0" aria-label="Hareket açısı"><div class="uc"><span>0°</span><span>${h.max}°</span></div></div>
  <label><span class="atla">Eklem</span><select id="eklemsec">${EKLEMLER.map(e => `<option value="${e.h[0].id}"${e === grup ? " selected" : ""}>${e.ad}</option>`).join("")}</select></label>
  <div class="cip kay">${grup.h.map(x => `<a href="#eklem-${x.id}"${x.id === h.id ? ' aria-current="true"' : ""}>${x.ad}</a>`).join("")}</div>
  <h2>Gonyometre yerleşimi</h2>
  <dl><dt>Pozisyon</dt><dd>${h.poz}</dd><dt>Pivot</dt><dd>${h.piv}</dd><dt>Sabit kol</dt><dd>${h.sabit}</dd><dt>Hareketli kol</dt><dd>${h.har}</dd></dl>
  ${h.not ? `<div class="klinik"><p>${h.not}</p></div>` : ""}
  <h2>Hareketi yapan kaslar</h2><div class="cip">${h.kas.map(i => `<a href="#kas-${i}">${KAS[i].ad}</a>`).join("")}</div>
  <p class="latin">Açılar AAOS referans değerleridir; yaş, cinsiyet ve ölçüm yöntemine göre değişir. Karşı taraf ile karşılaştırın.</p>`;
  const yaz = a => { $("#derece").textContent = Math.round(a) + "°"; $("#aci").value = a; S.goster({ aci: a }); };
  $("#eklemsec").onchange = e => { location.hash = "eklem-" + e.target.value; };
  $("#aci").oninput = e => { oynat++; yaz(+e.target.value); };
  S.goster({ sec: [], tek: false, eklem: h, aci: 0 }); S.eklemCercevele(h);
  const n = ++oynat, hedef = h.max; // bir kez tam açıklığa kadar oynar
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return yaz(hedef);
  let t0 = 0; const adim = t => { if (n !== oynat) return; t0 ||= t; const u = Math.min(1, Math.max(0, (t - t0 - 550) / 1500)); yaz(hedef * (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2)); if (u < 1) requestAnimationFrame(adim); };
  requestAnimationFrame(adim);
}

// ---------- Sinirler
function sinirler(id) {
  const s = SINIRLER.find(x => x.id === id), gr = [...new Set(SINIRLER.map(x => x.g))];
  if (!s) {
    panel.innerHTML = `<h1 class="genis">Sinir seçin, çalıştırdığı kaslar yansın</h1><p class="genis">Her sinirde kök düzeyi, seyri ve hasarında görülen tablo yer alır.</p>${gr.map(g => `<h3>${g}</h3><ul class="liste">${SINIRLER.filter(x => x.g === g).map(x => `<li><a href="#sinir-${x.id}"><span>${x.ad}</span><small>${x.kok}</small></a></li>`).join("")}</ul>`).join("")}`;
    S.goster({ sec: [], tek: false, eklem: null }); return S.butunGovde(18);
  }
  const l = KASLAR.filter(k => k.sk.includes(s.id));
  panel.innerHTML = `${mbar(s.ad, s.kok, "sinirler", "Sinir listesine dön", "sinir-", ...komsu(SINIRLER, s))}<button class="geri" id="geri">Sinir listesine dön</button><div><h1>${s.ad}</h1><p class="latin">${s.kok}</p></div>
  <div class="klinik"><h3>Hasarında</h3><p>${s.bul}</p></div>
  <dl><dt>Seyri</dt><dd>${s.yol}</dd><dt>Dikkat</dt><dd>${s.bak}</dd></dl>
  <h2>Çalıştırdığı kaslar</h2><ul class="liste">${l.map(satir).join("")}</ul>`;
  $("#geri").onclick = () => { location.hash = "sinirler"; };
  S.goster({ sec: l.map(k => k.id), tek: true, eklem: null });
  const arka = l.filter(k => { const a = acisi(k.id)[0]; return a > 90; }).length > l.length / 2;
  S.kasCercevele(l.length === 1 ? [l[0].id] : l.map(k => k.id), l.length === 1 ? acisi(l[0].id)[0] : arka ? 160 : 20, 0);
}

// ---------- Pilates
let pgrup = null, ptum = false;
const pson = { id: null, u: 0, oynuyor: true }; // kalınan hareket ve an
const TUR = { ana: "çalışır", destek: "destekler", esneyen: "esner" };
const OYNAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>', DUR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
function oynatYaz() { const o = S.pilOynuyor(), b = $("#oynat"); b.innerHTML = o ? DUR : OYNAT; b.setAttribute("aria-label", o ? "Duraklat" : "Oynat"); }
function pilSahne(h, kasId = null) {
  if (!S.hazir) return;
  if (S.durumAl().pilates === h) return S.pilSec(kasId); // hareket zaten ekranda: an, açı ve oynatma korunur
  const ayni = pson.id === h.id, bas = ayni ? pson.u : 0; if (!ayni) Object.assign(pson, { id: h.id, u: 0, oynuyor: true });
  S.goster({ sec: [], tek: false, eklem: null });
  S.pilatesAc(h, u => { pson.u = u; $("#pilkonum").value = u * 1000; }, bas).then(ok => {
    if (!ok) return; S.pilTum(ptum); S.pilSec(kasId); if (azHareket.matches && !ayni) S.pilKonum(h.kare.length > 3 ? .5 : 0); else if (pson.oynuyor && !azHareket.matches) S.pilOynat(true); oynatYaz();
  }).catch(e => { console.error(e); const p = document.createElement("p"); p.className = "uyari"; p.textContent = "Hareket dosyası yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin."; panel.prepend(p); });
}
function pilatesKas(h, k) {
  const g = h.gruplar.filter(x => x.kas.includes(k.id));
  panel.innerHTML = `${mbar(k.ad, h.ad + " hareketinde", "pilates-" + h.id, donusAdi("pilates-" + h.id))}<button class="geri" id="geri">${donusAdi("pilates-" + h.id)}</button>
  <div><h1>${k.ad}</h1><p class="latin" lang="la">${k.latin}</p></div>
  <div><h2>Bu harekette</h2>${g.length ? `<ul class="gruplar">${g.map(x => `<li><i class="${x.tur}"></i><div><b>${x.ad}</b> <small>${TUR[x.tur]}</small><p>${x.n}</p></div></li>`).join("")}</ul>` : `<p>Öne çıkan kaslardan değil.</p>`}</div>
  <ul class="fonk">${k.f.map(x => `<li>${x}</li>`).join("")}</ul>
  ${kasBilgi(k)}
  <div class="sira"><a class="dugme bag" href="#kas-${k.id}">Atlasta aç</a></div>`;
  $("#geri").onclick = () => { location.hash = "pilates-" + h.id; }; pilSahne(h, k.id);
}
function pilates(yol) {
  const [id, kid] = (yol || "").split("--"), h = PILATES.find(x => x.id === id);
  if (h && KAS[kid]) return pilatesKas(h, KAS[kid]);
  if (!h) {
    const ciz = () => {
      const l = PILATES.filter(x => !pgrup || x.grup === pgrup);
      $("#pliste").innerHTML = l.map(x => `<li><a href="#pilates-${x.id}"><div><b>${x.ad}</b><small>${x.sev}</small></div><p>${x.gruplar.filter(g => g.tur === "ana").map(g => g.ad).join(", ")}</p></a></li>`).join("");
    };
    panel.innerHTML = `<h1 class="genis">Hangi hareket hangi kası çalıştırır?</h1><p class="genis">Bir hareket seçin. Model hareketi yapar, çalışan kas grupları renklenir.</p>
    <div class="cip kay" role="group" aria-label="Hareket grubu"><button data-b="" aria-pressed="${!pgrup}">Tümü</button>${Object.entries(PGRUP).map(([i, a]) => `<button data-b="${i}" aria-pressed="${pgrup === i}">${a}</button>`).join("")}</div><ul class="pliste" id="pliste"></ul>`;
    panel.querySelectorAll("[data-b]").forEach(b => b.onclick = () => { pgrup = b.dataset.b || null; panel.querySelectorAll("[data-b]").forEach(x => x.setAttribute("aria-pressed", x === b)); ciz(); });
    ciz(); return pilSahne(PILATES.find(x => x.id === "omuz-koprusu"));
  }
  const i = PILATES.indexOf(h), n = PILATES.length;
  panel.innerHTML = `${mbar(h.ad, `<span lang="en">${h.en}</span>, ${h.sev.toLocaleLowerCase("tr")}`, "pilates", "Hareket listesine dön", "pilates-", PILATES[(i + n - 1) % n], PILATES[(i + 1) % n])}<button class="geri" id="geri">Hareket listesine dön</button>
  <div><h1>${h.ad}</h1><p class="latin"><span lang="en">${h.en}</span>, ${h.sev.toLocaleLowerCase("tr")} düzey</p></div>
  <p class="ne">${h.ne}</p>
  <div><h2>Etkilediği kas grupları</h2><ul class="gruplar">${h.gruplar.map(g => `<li><i class="${g.tur}"></i><div><b>${g.ad}</b> <small>${TUR[g.tur]}</small><p>${g.n}</p><div class="cip">${g.kas.map(k => `<a href="#pilates-${h.id}--${k}">${KAS[k].ad}</a>`).join("")}</div></div></li>`).join("")}</ul></div>
  <div><h2>Nasıl yapılır</h2><ol class="adim">${h.yap.map(x => `<li>${x}</li>`).join("")}</ol></div>
  <dl><dt>Tekrar</dt><dd>${h.tekrar}</dd><dt>Kolaylaştır</dt><dd>${h.kolay}</dd><dt>Dikkat</dt><dd>${h.dikkat}</dd></dl>
  ${h.fl || h.ro ? `<div class="uyari"><h3>Osteoporozda</h3><p>Bu harekette omurga ${h.fl ? "öne bükülür" : "döner"}. Kemik erimesi veya omur kırığı öyküsünde olduğu gibi uygulanmaz; hekim ya da fizyoterapist uyarlar.</p></div>` : ""}
  ${ikili("pilates-", PILATES[(i + n - 1) % n], PILATES[(i + 1) % n])}`;
  $("#geri").onclick = () => { location.hash = "pilates"; }; pilSahne(h);
}
$("#oynat").onclick = () => { S.pilOynat(!S.pilOynuyor()); pson.oynuyor = S.pilOynuyor(); oynatYaz(); };
$("#pilkonum").oninput = e => { S.pilKonum(e.target.value / 1000); pson.oynuyor = false; oynatYaz(); };
$("#tumkas").onclick = e => { ptum = !ptum; e.currentTarget.setAttribute("aria-pressed", ptum); S.pilTum(ptum); };

// ---------- Sınav
let sinav = null;
const KONU = { ad: "Kas adı", sinir: "Siniri", is: "Fonksiyonu" };
function soruUret() {
  const q = karistir(KASLAR.filter(k => k.b !== "ayak" || !k.derin)).slice(0, 10).map((k, i) => {
    const tur = ["ad", "ad", "sinir", "ad", "is"][i % 5], yan = karistir(KASLAR.filter(x => x !== k && x.b === k.b)), uzak = karistir(KASLAR.filter(x => x.b !== k.b));
    const al = tur === "ad" ? x => x.ad : tur === "sinir" ? x => x.s : x => x.f[0], dogru = al(k), sec = [dogru], sinirGrup = new Set(k.sk);
    const uygun = x => tur === "ad" || (tur === "sinir" ? !x.sk.some(s => sinirGrup.has(s)) : !k.f.some(f => x.f.includes(f)) && x.kg !== k.kg | !k.kg && x.b !== k.b);
    for (const x of [...yan, ...uzak]) { if (sec.length > 3) break; const v = al(x); if (uygun(x) && !sec.includes(v)) { sec.push(v); if (tur === "sinir") x.sk.forEach(s => sinirGrup.add(s)); } }
    return { k, tur, dogru, sec: karistir(sec) };
  });
  return { q, i: 0, sonuc: [] };
}
function sinavCiz() {
  const s = sinav, enIyi = (() => { try { return localStorage.getItem("origo-en-iyi"); } catch { return null; } })();
  if (!s) {
    panel.innerHTML = `<h1>On soruda kendinizi deneyin</h1><p>Modelde yeşil yanan kasın adını, sinirini veya fonksiyonunu bulun. Her sınavda kaslar değişir.</p>${enIyi ? `<p>Bu cihazdaki en iyi sonucunuz: <b>${enIyi}/10</b></p>` : ""}<button class="dugme dolu" id="basla">Sınava başla</button>`;
    $("#basla").onclick = () => { sinav = soruUret(); sinavCiz(); }; S.goster({ sec: [], tek: false, eklem: null }); return S.butunGovde(18);
  }
  const serit = `<div class="ilerle" aria-hidden="true">${s.q.map((_, i) => `<i class="${s.sonuc[i] === undefined ? "" : s.sonuc[i] ? "d" : "y"}"></i>`).join("")}</div>`;
  if (s.i >= 10) {
    const p = s.sonuc.filter(Boolean).length, hata = s.q.filter((_, i) => !s.sonuc[i]);
    try { if (p > +(enIyi || -1)) localStorage.setItem("origo-en-iyi", p); } catch { }
    panel.innerHTML = `${serit}<h1>10 soruda ${p} doğru</h1>${hata.length ? `<h3>Tekrar bakılacak kaslar</h3><ul class="liste">${hata.map(x => satir(x.k)).join("")}</ul>` : "<p>Hepsini bildiniz.</p>"}<button class="dugme dolu" id="basla">Yeni sınav başlat</button>`;
    $("#basla").onclick = () => { sinav = soruUret(); sinavCiz(); }; S.goster({ sec: hata.map(x => x.k.id), tek: false }); return S.butunGovde(18);
  }
  const q = s.q[s.i], metin = { ad: "Yeşil yanan kas hangisi?", sinir: `${q.k.ad} kasını hangi sinir çalıştırır?`, is: `${q.k.ad} kasının işi hangisidir?` }[q.tur];
  panel.innerHTML = `${serit}<p>Soru ${s.i + 1}/10</p><p class="soru">${metin}</p><div class="secenek">${q.sec.map((x, i) => `<button data-i="${i}">${x}</button>`).join("")}</div><div id="cevap"></div>`; panel.scrollTop = 0;
  S.goster({ sec: [q.k.id], tek: tekMi(q.k), katman: "hepsi", eklem: null, etiketsiz: true }); katmanYaz(); S.kasCercevele([q.k.id], ...acisi(q.k.id));
  panel.querySelectorAll(".secenek button").forEach(b => b.onclick = () => {
    const sec = q.sec[+b.dataset.i], tamam = sec === q.dogru; s.sonuc[s.i] = tamam;
    panel.querySelectorAll(".secenek button").forEach(x => { x.disabled = true; if (q.sec[+x.dataset.i] === q.dogru) x.className = "dogru"; else if (x === b) x.className = "yanlis"; });
    $("#cevap").innerHTML = `<p><b>${tamam ? "Doğru." : "Doğru yanıt: " + q.dogru + "."}</b> ${q.k.ad}: ${q.k.f.join(", ").toLocaleLowerCase("tr")}.</p><p style="margin-top:12px"><button class="dugme dolu" id="ileri">${s.i === 9 ? "Sonucu gör" : "Sonraki soru"}</button></p>`;
    $("#ileri").onclick = () => { s.i++; sinavCiz(); panel.scrollTop = 0; }; $("#ileri").focus({ preventScroll: true });
  });
}

// ---------- Kas kütüphanesi
// Küçük resimler tek dosyada: 11 sütun, 10 satır, KASLAR sırasıyla
const resim = k => { const i = KASLAR.indexOf(k); return `<i class="resim" style="background-position:${i % 11 * 10}% ${(i / 11 | 0) / 9 * 100}%"></i>`; };
const kut = { b: null, q: "", test: "omuz" };
function kaslar() {
  sayfa.innerHTML = `<h1>Kas kütüphanesi</h1><p class="giris">Hastanın önünde aradığınız kası hızla bulun. Karta dokununca kas 3B modelde açılır.</p>
  <div class="arac"><label><span class="atla">Kas ara</span><input type="search" id="ara2" placeholder="Örneğin: diz fleksiyonu, radialis"></label><div class="cip kay" role="group" aria-label="Bölge">${Object.entries(BOLGE).map(([i, a]) => `<button data-b="${i}" aria-pressed="false">${a}</button>`).join("")}</div></div><div id="kutup"></div>`;
  let b = kut.b; $("#ara2").value = kut.q; const yaz = () => {
    kut.b = b; kut.q = $("#ara2").value;
    const l = KASLAR.filter(ara($("#ara2").value)).filter(k => !b || k.b === b);
    $("#kutup").innerHTML = Object.entries(BOLGE).map(([i, a]) => { const g = l.filter(k => k.b === i); return g.length ? `<section class="bolge"><h2>${a}</h2><div class="izgara">${g.map(k => `<a href="#kas-${k.id}">${resim(k)}<b>${k.ad}</b><span>${k.f[0]}</span></a>`).join("")}</div></section>` : ""; }).join("") || `<p class="bolge">Eşleşen kas yok. Daha kısa bir arama deneyin.</p>`;
  };
  $("#ara2").oninput = yaz; sayfa.querySelectorAll("[data-b]").forEach(x => x.onclick = () => { b = b === x.dataset.b ? null : x.dataset.b; sayfa.querySelectorAll("[data-b]").forEach(y => y.setAttribute("aria-pressed", y.dataset.b === b)); yaz(); }); yaz();
}

// ---------- Kas testi
function kolCizimi(d) {
  // Yandan görünen kol: omuz solda, dirsek ortada. d: kas testi derecesi
  const aci = [0, 0, 0, -78, -78, -78][d], r = aci * Math.PI / 180, ex = 128, ey = 128, hx = ex + 92 * Math.cos(r), hy = ey + 92 * Math.sin(r), kas = ["#7d6a62", "#8FCB7C", "#8FCB7C", "#8FCB7C", "#8FCB7C", "#8FCB7C"][d], sis = [6, 9, 12, 19, 21, 23][d];
  const ok = (x1, y1, x2, y2, w) => { const a = Math.atan2(y2 - y1, x2 - x1), u = w * 2.4; return `<path d="M${x1} ${y1}L${x2 - u * .8 * Math.cos(a)} ${y2 - u * .8 * Math.sin(a)}" stroke="#fff" stroke-width="${w}"/><path d="M${x2} ${y2}L${x2 - u * Math.cos(a - .5)} ${y2 - u * Math.sin(a - .5)}L${x2 - u * Math.cos(a + .5)} ${y2 - u * Math.sin(a + .5)}Z" fill="#fff"/>`; };
  const kol = (x, y, a, b) => `<path d="M${x} ${y}L${a} ${b}" stroke="#D9CBB2" stroke-width="27" stroke-linecap="round"/>`;
  let ek = "";
  if (d === 2) { const x = ex + 80 * Math.cos(1.05), y = ey + 80 * Math.sin(1.05) * .55; ek = `<ellipse cx="${ex}" cy="${ey + 4}" rx="118" ry="62" fill="#373A35"/>`; return `<svg viewBox="0 0 260 190" role="img" aria-label="Kol masada yatay düzlemde hareket ediyor"><rect x="8" y="62" width="244" height="112" rx="8" fill="#454840"/>${kol(38, 108, ex, 108)}<path d="M${ex} 108L214 150" stroke="#D9CBB2" stroke-width="27" stroke-linecap="round" opacity=".35"/>${kol(ex, 108, 216, 84)}<path d="M52 104Q88 ${104 - 12 * 1.6} 122 104Z" fill="${kas}"/><path d="M232 140Q246 118 236 98" fill="none" stroke="#fff" stroke-width="5"/><path d="M231 82L246 100L227 104Z" fill="#fff"/><text x="20" y="44" fill="#E9E1D3" font-size="15">masa üstünde, yerçekimi etkisiz</text></svg>`; }
  if (d < 2) ek = `<path d="M8 146H252" stroke="#6b6f66" stroke-width="5"/>`;
  if (d === 1) ek += `<text x="52" y="86" fill="#E9E1D3" font-size="17">elle hissedilir</text><path d="M86 92V106" stroke="#E9E1D3" stroke-width="3"/>`;
  if (d >= 3) ek = `<path d="M8 146H152" stroke="#6b6f66" stroke-width="5"/>`;
  if (d === 4) ek += ok(200, 30, 160, 38, 6); if (d === 5) ek += ok(238, 26, 162, 40, 12);
  if (d >= 3) ek += ok(214, 92, 214, 146, 4) + `<text x="224" y="128" fill="#E9E1D3" font-size="16">g</text>`;
  return `<svg viewBox="0 0 260 190" role="img" aria-label="Derece ${d} kol çizimi">${ek}${kol(38, 128, ex, ey)}${kol(ex, ey, hx, hy)}<circle cx="${hx}" cy="${hy}" r="17" fill="#D9CBB2"/><path d="M50 122Q86 ${122 - sis * 1.7} 120 122Z" fill="${kas}"/></svg>`;
}
const DERECE = [["0", "Kasılma yok", "Gözle görülen veya elle hissedilen kasılma yok."], ["1", "Kasılma var, hareket yok", "Parmak altında kasılma hissedilir, eklem oynamaz."], ["2", "Yerçekimi ortadan kalkınca tam hareket", "Yatay düzlemde, destekli pozisyonda tüm açıklık tamamlanır."], ["3", "Yerçekimine karşı tam hareket", "Direnç olmadan tüm açıklık tamamlanır. Karar noktası budur."], ["4", "Orta dirence karşı", "Yerçekimi ve orta dirence karşı pozisyonu korur."], ["5", "Tam dirence karşı", "En yüksek dirence karşı pozisyonu korur, karşı tarafla eşittir."]];
function test() {
  sayfa.innerHTML = `<h1>Manuel kas testi</h1><p class="giris">Kas gücü 0 ile 5 arasında derecelendirilir. Test 3. dereceyle başlar: hasta yerçekimine karşı hareketi tamamlıyorsa direnç eklenir, tamamlayamıyorsa yerçekimi ortadan kaldırılır.</p>
  <div class="dereceler">${DERECE.map(([d, a, t]) => `<div>${kolCizimi(+d)}<h3>${d}: ${a}</h3><p>${t}</p></div>`).join("")}</div>
  <h2>Testi güvenilir yapan kurallar</h2><ul class="kural"><li>Önce sağlam tarafı test edin.</li><li>Pasif açıklığı kontrol edin; kısıtlılık varsa kaydedin.</li><li>Proksimal segmenti sabitleyin.</li><li>Direnci segmentin ucuna, hareketin tersine ve yavaş artırarak verin.</li><li>Kompansasyonu izleyin: gövde eğme, omuz kaldırma gibi.</li><li>Ağrı varsa dereceyle birlikte "ağrılı" diye yazın.</li><li>Yeni kırık, tendon onarımı veya hekimin direnç yasağı varsa direnç vermeyin.</li><li>Belirgin spastisitede derece yanıltıcıdır; notla belirtin.</li></ul>
  <h2>Test pozisyonları</h2><div class="cip kay" style="margin-top:14px">${Object.entries(BOLGE).map(([i, a], n) => `<button data-b="${i}" aria-pressed="false">${a}</button>`).join("")}</div><div class="testler"><ul id="testul"></ul></div>`;
  const yaz = b => { kut.test = b; sayfa.querySelectorAll("[data-b]").forEach(x => x.setAttribute("aria-pressed", x.dataset.b === b)); $("#testul").innerHTML = KASLAR.filter(k => k.b === b).map(k => `<li>${resim(k)}<a href="#kas-${k.id}"><b>${k.ad}</b></a><p>${k.t}</p></li>`).join(""); };
  sayfa.querySelectorAll("[data-b]").forEach(x => x.onclick = () => yaz(x.dataset.b)); yaz(kut.test);
}

// ---------- Mobil: model ile bilgi alanının payı
const KAYNAK = `<div class="kaynak">${document.querySelector("footer").innerHTML}</div>`;
let elle = null, oran = .5;
function oranAyarla(o) { oran = Math.min(.82, Math.max(.24, o)); bolunmus.style.setProperty("--sahne", oran * 100 + "%"); }
{ const t = $("#tutamac"); let b = null;
  t.onpointerdown = e => { b = { y: e.clientY, o: oran, h: bolunmus.clientHeight, oynadi: false }; t.setPointerCapture(e.pointerId); };
  t.onpointermove = e => { if (!b) return; const f = e.clientY - b.y; if (Math.abs(f) > 5) b.oynadi = true; if (b.oynadi) oranAyarla(b.o + f / b.h); };
  t.onpointerup = t.onpointercancel = () => { if (!b) return; if (b.oynadi) { elle = [.3, .5, .78].reduce((a, x) => Math.abs(x - oran) < Math.abs(a - oran) ? x : a); oranAyarla(elle); t.dataset.surukle = 1; } b = null; };
  t.onclick = () => { if (t.dataset.surukle) { delete t.dataset.surukle; return; } elle = oran > .6 ? .3 : oran > .4 ? .78 : .5; oranAyarla(elle); };
}

// ---------- Yönlendirme
const katmanYaz = () => $$("#katman button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === S.durumAl().katman));
let onceki = null, oncekiYol = null, donus = "atlas";
const kaydirma = {}, geldigi = {}; // her ekranın kaydırma yeri ve hangi ekrandan açıldığı
function git() {
  const h = decodeURIComponent(location.hash.slice(1)) || "atlas"; oynat++;
  const geriMi = geldigi[oncekiYol] === h;
  if (oncekiYol && oncekiYol !== h) { kaydirma[oncekiYol] = bolunmus.hidden ? scrollY : panel.scrollTop; if (!geriMi) geldigi[h] = oncekiYol.startsWith("kas-") && h.startsWith("kas-") ? geldigi[oncekiYol] : oncekiYol; }
  if (h.startsWith("kas-") && oncekiYol !== h) { if (!oncekiYol?.startsWith("kas-")) donus = (oncekiYol || "atlas").split("--")[0]; geldigi[h] = donus; }
  const yer = geriMi ? kaydirma[h] || 0 : 0;
  const bolum = h.startsWith("kas-") ? "atlas" : h.startsWith("eklem") ? "eklem" : h.startsWith("sinir") ? "sinirler" : h.startsWith("pilates") ? "pilates" : h;
  const uc = { kaslar, test }[bolum];
  bolunmus.hidden = !!uc; sayfa.hidden = !uc; document.body.classList.toggle("bol", !uc);
  $$("nav a").forEach(a => { const s = a.hash.slice(1).split("-")[0] === bolum; s ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  const pil = bolum === "pilates"; $("#pilcubuk").hidden = !pil; $$("#yonler [data-y]").forEach((b, i) => { b.textContent = (pil ? ["Yan", "Üst", "Uç"] : ["Ön", "Yan", "Arka"])[i]; });
  $("#katman").hidden = bolum === "eklem" || bolum === "sinirler" || pil; $("#ipucu").hidden = h !== "atlas"; $("#yonler").hidden = bolum === "eklem";
  if (uc) { uc(); scrollTo(0, yer); } else {
    if (h.startsWith("kas-") && KAS[h.slice(4)]) kas(h.slice(4)); else if (bolum === "eklem") eklem(h.slice(6)); else if (bolum === "sinirler") sinirler(h.startsWith("sinir-") ? h.slice(6) : null);
    else if (pil) pilates(h.startsWith("pilates-") ? h.slice(8) : null); else if (bolum === "sinav") sinavCiz(); else atlas();
    $("#sahne").classList.toggle("duz", pil || bolum === "sinirler");
    S.payAyarla(...(!mobil.matches ? (pil ? [40, 0, 70] : [0, 0, 0]) : bolum === "eklem" ? [0, 0, 16] : pil ? [48, 0, 60] : bolum === "sinirler" ? [44, 0, 14] : [44, 46, 14]));
    if (bolum !== onceki) oranAyarla(bolum === "sinav" ? .38 : elle ?? (pil ? .56 : .52));
    panel.insertAdjacentHTML("beforeend", KAYNAK); panel.scrollTop = yer; scrollTo(0, 0); panel.querySelectorAll(".kay").forEach(k => { const a = k.querySelector("[aria-pressed=true],[aria-current]"); if (a) k.scrollLeft = a.offsetLeft - k.offsetLeft - 60; });
  }
  document.title = (bolum === "atlas" && h !== "atlas" && KAS[h.slice(4)] ? KAS[h.slice(4)].ad + " | " : "") + "Origo Anatomi"; onceki = bolum; oncekiYol = h;
  $('nav a:nth-child(5)').hash = bolum !== "pilates" && pson.acik ? pson.acik : "pilates"; if (pil) pson.acik = h === "pilates" ? null : h.split("--")[0];
}
addEventListener("hashchange", git);
tuval.addEventListener("kas", e => { if (onceki === "sinav") return;
  if (onceki === "pilates") { location.hash = `pilates-${S.durumAl().pilates.id}--${e.detail}`; return; } location.hash === "#kas-" + e.detail ? kas(e.detail) : location.hash = "kas-" + e.detail; });
$$("#katman button").forEach(b => b.onclick = () => { S.goster({ katman: b.dataset.k, tek: false }); katmanYaz(); const t = $("#tek"); t?.setAttribute("aria-pressed", "false"); });
$$("#yonler button").forEach(b => b.onclick = () => { if (b.id) S.ortala(); else if (onceki === "pilates") S.pilGorunum({ 0: "yan", 90: "ust", 180: "on" }[b.dataset.y]); else S.yonCevir(+b.dataset.y); });
katmanYaz(); git();
S.yukle(o => { $("#yukleniyor i").style.width = o * 100 + "%"; }).then(() => { $("#yukleniyor").remove(); if (!bolunmus.hidden) git(); document.documentElement.dataset.hazir = "1"; })
  .catch(e => { console.error(e); $("#yukleniyor").innerHTML = "<p>3B model açılamadı. Sayfayı yenileyin ya da tarayıcınızı güncelleyin. Kas bilgileri modelsiz de çalışır.</p>"; });
window.origo = { S, kasAci: acisi, tekMi };
