// Pilates hareketleri. Her hareketin kare dizisi bir tam tekrardır (ilk ve son kare aynı).
// gruplar.tur: ana (hareketi yapan), destek (sabitleyen), esneyen. t: yalnız bir taraf (R/L).
export const PGRUP = { merkez: "Karın ve merkez", omurga: "Omurga ve sırt", kalca: "Kalça ve bacak", tumvucut: "Omuz ve tüm vücut" };
const KARIN = ["rektus-abdominis", "eksternal-oblik", "internal-oblik"], DERIN = ["transversus-abdominis", "internal-oblik"], KBUKEN = ["iliopsoas", "rektus-femoris"];
const KUAD = ["rektus-femoris", "vastus-lateralis", "vastus-medialis", "vastus-intermedius"], HAM = ["biseps-femoris", "semitendinosus", "semimembranosus"], SIRT = ["erektor-spina", "multifidus"];
const ADD = ["adduktor-longus", "adduktor-magnus", "adduktor-brevis", "grasilis", "pektineus"], MANSET = ["supraspinatus", "infraspinatus", "teres-minor", "subskapularis"];
const YANTEMAS = [["pelvis", "L"], ["femur", "L"], ["tibia", "L"], ["ayak", "L"]];
const g = (tur, ad, kas, n, t) => ({ tur, ad, kas, n, t });
const dongu = (...k) => [...k, k[0]], git = (a, b, ...c) => [a, b, b, a].concat(c);
const SU = { kok: -90 }, YU = { kok: 90, ayk: -50 }, KURL = { kok: -90, bel: 15, gog: 30, boy: 30, ayk: -35 };
const OTUR = { kok: 0, kal: 90, ayk: 10 }, EMEK = { kal: 90, diz: 90, ayk: -65, om: 90, omR: 60, pro: 95, bil: 80 };
const PLANK = { kok: 70, ayk: 12, om: 72, omR: 60, pro: 95, bil: 80, boy: -5 };

export const PILATES = [
{ id: "hundred", ad: "Yüzler", en: "The Hundred", grup: "merkez", sev: "Orta", sure: 2.4, tekrar: "5 nefeste alın, 5 nefeste verin; 10 tur",
  ne: "Karın dayanıklılığını ve nefes kontrolünü geliştirir. Baş ve bacaklar havadayken gövdenin sabit kalmasını öğretir.",
  gruplar: [g("ana", "Karın ön ve yan duvarı", KARIN, "Baş ve omuzları yerden kaldırır, kıvrık pozisyonu tutar."), g("destek", "Kalça bükücüler", KBUKEN, "Bacakları havada taşır."), g("destek", "Derin karın", ["transversus-abdominis"], "Beli mindere yakın tutar."), g("destek", "Boyun önü", ["scm", "longus-colli"], "Başın ağırlığını taşır."), g("destek", "Kol ve omuz", ["latissimus", "triseps", "deltoid"], "Kolların küçük vuruşlarını yapar.")],
  yap: ["Sırtüstü yatın, bacakları 45° kaldırın.", "Nefes verirken başı ve kürek kemiklerini yerden kaldırın.", "Kolları gövde yanında küçük vuruşlarla aşağı yukarı pompalayın."], kolay: "Dizleri 90° bükün veya başı yerde bırakın.", dikkat: "Bel minderden kalkıyorsa bacakları yükseltin.", fl: 1,
  kare: dongu({ ...KURL, kal: 45, om: 46, omA: 3 }, { ...KURL, kal: 45, om: 60, omA: 3 }) },

{ id: "roll-up", ad: "Yukarı yuvarlanma", en: "Roll-Up", grup: "merkez", sev: "Orta", sure: 8, tekrar: "5–8 tekrar",
  ne: "Omurgayı omur omur hareket ettirmeyi öğretir, karnı güçlendirir, sırt ve bacak arkasını esnetir.",
  gruplar: [g("ana", "Karın ön ve yan duvarı", KARIN, "Gövdeyi yerden kaldırır, dönüşte yavaşça indirir."), g("destek", "Kalça bükücüler", KBUKEN, "Yarı yoldan sonra gövdeyi bacaklara yaklaştırır."), g("destek", "Derin karın", ["transversus-abdominis"], "Karnı içeride tutar."), g("esneyen", "Sırt", SIRT, "Öne uzanırken uzar."), g("esneyen", "Uyluk arkası", HAM, "Bacaklar düzken gerilir.")],
  yap: ["Sırtüstü yatın, kollar başın üstünde.", "Nefes alırken kolları tavana, başı öne getirin.", "Nefes verirken omur omur kalkıp ayaklara uzanın, aynı yolla dönün."], kolay: "Dizleri bükün veya uyluk arkasından tutarak çıkın.", dikkat: "Hız alarak kalkılmaz; takılınan noktada durup geri dönülür.", fl: 1, ayar: { sabit: ["pelvis"] },
  kare: [{ ...SU, om: 165, ayk: 5 }, { kok: -88, kal: 2, gog: 30, boy: 35, bel: 12, om: 95, ayk: 5 }, { kok: -48, kal: 42, bel: 38, gog: 32, boy: 28, om: 112, ayk: 8 }, { kok: 6, kal: 96, bel: 34, gog: 30, boy: 20, om: 155, ayk: 12 }, { kok: -48, kal: 42, bel: 38, gog: 32, boy: 28, om: 112, ayk: 8 }, { kok: -88, kal: 2, gog: 30, boy: 35, bel: 12, om: 95, ayk: 5 }, { ...SU, om: 165, ayk: 5 }] },

{ id: "tek-bacak-germe", ad: "Tek bacak germe", en: "Single Leg Stretch", grup: "merkez", sev: "Başlangıç", sure: 4, tekrar: "Her bacak 8–10 tekrar",
  ne: "Bacaklar yer değiştirirken gövdeyi sabit tutmayı öğretir. Karın gücü ile kalça hareketini ayırır.",
  gruplar: [g("ana", "Karın ön ve yan duvarı", KARIN, "Gövdeyi kalkık ve sabit tutar."), g("destek", "Kalça bükücüler", KBUKEN, "Uzanan bacağı havada taşır, diğerini çeker."), g("destek", "Derin karın", ["transversus-abdominis"], "Bel boşluğunun açılmasını önler."), g("esneyen", "Kalça arkası", ["gluteus-maksimus"], "Göğse çekilen bacakta uzar.")],
  yap: ["Baş ve omuzlar kalkık, bir dizi göğse çekin.", "Diğer bacağı 45° ileri uzatın.", "Nefes verirken bacakları değiştirin."], kolay: "Başı yerde tutun, bacağı daha yükseğe uzatın.", dikkat: "Gövde sağa sola sallanmamalı.", fl: 1,
  kare: dongu({ ...KURL, om: 50, dir: 22, R: { kal: 112, diz: 115 }, L: { kal: 38 } }, { ...KURL, om: 50, dir: 22, L: { kal: 112, diz: 115 }, R: { kal: 38 } }) },

{ id: "cift-bacak-germe", ad: "Çift bacak germe", en: "Double Leg Stretch", grup: "merkez", sev: "Orta", sure: 5, tekrar: "6–10 tekrar",
  ne: "Kollar ve bacaklar aynı anda uzaklaşırken merkezi sabit tutar. Karın dayanıklılığını belirgin zorlar.",
  gruplar: [g("ana", "Karın ön ve yan duvarı", KARIN, "Uzayan kol ve bacaklara karşı gövdeyi tutar."), g("destek", "Kalça bükücüler", KBUKEN, "İki bacağı birden taşır."), g("destek", "Derin karın", ["transversus-abdominis"], "Beli korur."), g("destek", "Uyluk önü", ["vastus-lateralis", "vastus-medialis", "vastus-intermedius"], "Dizleri düzeltir.")],
  yap: ["Dizleri göğse çekip kaval kemiklerini tutun.", "Nefes alırken kolları ve bacakları uzatın.", "Nefes verirken kolları daire çizerek dizlere dönün."], kolay: "Bacakları tavana doğru uzatın.", dikkat: "Bel kalkarsa bacak açısını yükseltin.", fl: 1,
  kare: git({ ...KURL, kal: 112, diz: 118, om: 54, dir: 20 }, { ...KURL, kal: 45, om: 160 }) },

{ id: "criss-cross", ad: "Çapraz mekik", en: "Criss-Cross", grup: "merkez", sev: "Orta", sure: 5, tekrar: "Her yana 6–8 tekrar",
  ne: "Karnın yan kaslarını hedefler, gövde dönüşünü kontrol etmeyi öğretir.",
  gruplar: [g("ana", "Karnın yan kasları", ["eksternal-oblik", "internal-oblik"], "Dönüşte bir tarafın dış obliği ile karşı tarafın iç obliği birlikte çalışır."), g("ana", "Karın ön duvarı", ["rektus-abdominis"], "Gövdeyi kalkık tutar."), g("destek", "Kalça bükücüler", KBUKEN, "Bacakları taşır ve değiştirir."), g("destek", "Derin karın", ["transversus-abdominis"], "Beli sabitler.")],
  yap: ["Eller başın arkasında, omuzlar kalkık.", "Bir dizi çekerken karşı omzu o dize yöneltin.", "Ortadan geçip diğer yana dönün."], kolay: "Ayaklar yerdeyken yalnız gövdeyi döndürün.", dikkat: "Dönüş göğüsten gelir; eller başı çekmez.", fl: 1,
  kare: [{ ...KURL, om: 30, omA: 118, omR: -60, dir: 135, gogR: 28, belR: 8, R: { kal: 105, diz: 110 }, L: { kal: 38 } }, { ...KURL, om: 30, omA: 118, omR: -60, dir: 135, kal: 72, diz: 55 }, { ...KURL, om: 30, omA: 118, omR: -60, dir: 135, gogR: -28, belR: -8, L: { kal: 105, diz: 110 }, R: { kal: 38 } }, { ...KURL, om: 30, omA: 118, omR: -60, dir: 135, kal: 72, diz: 55 }, { ...KURL, om: 30, omA: 118, omR: -60, dir: 135, gogR: 28, belR: 8, R: { kal: 105, diz: 110 }, L: { kal: 38 } }] },

{ id: "teaser", ad: "V oturuşu", en: "Teaser", grup: "merkez", sev: "İleri", sure: 7, tekrar: "3–5 tekrar",
  ne: "Karın gücü, kalça gücü ve dengeyi birleştirir. Merkez kontrolünün ileri düzey sınavıdır.",
  gruplar: [g("ana", "Karın ön ve yan duvarı", KARIN, "Gövdeyi kaldırır ve V biçiminde tutar."), g("ana", "Kalça bükücüler", KBUKEN, "Bacak ile gövde arasındaki açıyı korur."), g("destek", "Uyluk önü", ["vastus-lateralis", "vastus-medialis", "vastus-intermedius"], "Dizleri düz tutar."), g("destek", "Sırt", SIRT, "Göğsü açık tutar."), g("esneyen", "Uyluk arkası", HAM, "Düz bacakta gerilir.")],
  yap: ["Sırtüstü, bacaklar 45° havada, kollar başın üstünde.", "Nefes verirken gövdeyi kaldırıp kolları bacaklara paralel uzatın.", "Dengede bir nefes kalıp omur omur inin."], kolay: "Dizleri bükün veya tek bacakla yapın.", dikkat: "Ağırlık kuyruk sokumunda değil, oturma kemiklerinin hemen arkasında olmalı.", fl: 1, ayar: { temas: [["pelvis"], ["sakrum"], ["skapula"]], sabit: ["pelvis"] },
  kare: git({ kok: -90, kal: 42, om: 160, ayk: -35 }, { kok: -42, kal: 92, bel: 12, gog: 10, boy: 8, om: 92, ayk: -35 }) },

{ id: "omurga-esnetme", ad: "Öne omurga esnetme", en: "Spine Stretch Forward", grup: "omurga", sev: "Başlangıç", sure: 6, tekrar: "5–8 tekrar",
  ne: "Sırtı ve bacak arkasını esnetir, omurganın her bölümünü ayrı ayrı bükmeyi öğretir.",
  gruplar: [g("esneyen", "Sırt", ["erektor-spina", "multifidus", "splenius"], "Öne kıvrılırken baştan kuyruğa doğru uzar."), g("esneyen", "Uyluk arkası ve baldır", [...HAM, "gastroknemius"], "Dizler düz, ayaklar yukarı çekiliyken gerilir."), g("ana", "Karın", KARIN, "Kıvrılmayı başlatır, karnı içeri çeker."), g("destek", "Derin karın", ["transversus-abdominis"], "Öne yığılmayı engeller.")],
  yap: ["Bacaklar omuz genişliğinde açık, dik oturun.", "Nefes verirken baştan başlayıp C biçiminde öne kıvrılın.", "Nefes alırken belden başlayarak doğrulun."], kolay: "Bir yastığın üzerine oturun veya dizleri hafif bükün.", dikkat: "Amaç ayağa değmek değil, sırtı yuvarlamaktır.", fl: 1, ayar: { sabit: ["pelvis"] },
  kare: git({ ...OTUR, kalA: 20, om: 88 }, { ...OTUR, kok: 4, kal: 94, kalA: 20, bel: 30, gog: 34, boy: 30, om: 138 }) },

{ id: "omurga-donusu", ad: "Oturarak dönüş", en: "Spine Twist", grup: "omurga", sev: "Başlangıç", sure: 6, tekrar: "Her yana 5 tekrar",
  ne: "Göğüs omurgasının dönüşünü artırır, dik oturma dayanıklılığını geliştirir.",
  gruplar: [g("ana", "Karnın yan kasları", ["eksternal-oblik", "internal-oblik"], "Gövdeyi döndürür."), g("ana", "Derin sırt", ["multifidus", "erektor-spina"], "Dönüşe katılır ve omurgayı dik tutar."), g("destek", "Omuz ve kürek", ["deltoid", "trapez-orta", "romboid"], "Kolları yanda taşır."), g("esneyen", "Uyluk arkası", HAM, "Bacaklar düzken gerilir.")],
  yap: ["Dik oturun, kolları yanlara açın.", "Nefes verirken gövdeyi bir yana döndürün.", "Nefes alırken ortaya dönün, diğer yana geçin."], kolay: "Bağdaş kurun veya sandalyede yapın.", dikkat: "Kalçalar yerde eşit kalır; dönüş kollardan değil gövdeden gelir.", ro: 1, ayar: { sabit: ["pelvis"] }, bak: [-.75, .5, .8],
  kare: [{ ...OTUR, omA: 90 }, { ...OTUR, omA: 90, gogR: 36, belR: 6, boyR: 12 }, { ...OTUR, omA: 90 }, { ...OTUR, omA: 90, gogR: -36, belR: -6, boyR: -12 }, { ...OTUR, omA: 90 }] },

{ id: "kedi-deve", ad: "Kedi deve", en: "Cat-Cow", grup: "omurga", sev: "Başlangıç", sure: 6, tekrar: "8–10 tekrar",
  ne: "Omurgayı iki yöne nazikçe hareket ettirir. Isınmada ve sabah tutukluğunda kullanılır.",
  gruplar: [g("ana", "Karın", [...KARIN, "transversus-abdominis"], "Sırtı yukarı yuvarlarken kasılır."), g("ana", "Sırt", SIRT, "Beli çukurlaştırırken kasılır, yuvarlarken uzar."), g("destek", "Kürek sabitleyiciler", ["serratus-anterior"], "Kolları yere iterken kürek kemiğini tutar."), g("destek", "Kol arkası", ["triseps"], "Dirsekleri düz tutar.")],
  yap: ["Eller omuz, dizler kalça altında.", "Nefes verirken sırtı tavana yuvarlayın, başı bırakın.", "Nefes alırken göğsü öne açıp kuyruk sokumunu kaldırın."], kolay: "Bilek ağrısında yumruk üzerinde veya masaya yaslanarak yapın.", dikkat: "Ağrısız aralıkta, yavaş yapılır.", fl: 1, ayar: { temas: [["tibia"], ["patella"]], sabit: ["tibia"], el: { z: 490 } },
  kare: git({ ...EMEK, kok: 103, kal: 103, bel: -24, gog: -14, boy: -35 }, { ...EMEK, kok: 74, kal: 74, bel: 32, gog: 26, boy: 28 }) },

{ id: "swan", ad: "Kuğu", en: "Swan", grup: "omurga", sev: "Orta", sure: 6, tekrar: "5–6 tekrar",
  ne: "Sırt kaslarını güçlendirir, göğsü ve karnı açar. Uzun süre oturmanın öne eğik duruşunu dengeler.",
  gruplar: [g("ana", "Sırt", ["erektor-spina", "multifidus", "splenius"], "Göğsü yerden kaldırır."), g("destek", "Kalça arkası", ["gluteus-maksimus", ...HAM], "Pelvisi ve bacakları sabitler."), g("destek", "Alt trapez ve kol arkası", ["trapez-alt", "triseps"], "Omuzları aşağıda tutar, iter."), g("esneyen", "Karın", ["rektus-abdominis", "eksternal-oblik"], "Gövde geriye açılırken uzar."), g("esneyen", "Göğüs ve kalça önü", ["pektoralis-major", "iliopsoas"], "Açılan ön yüzde gerilir.")],
  yap: ["Yüzüstü, eller omuz hizasında.", "Nefes alırken önce başı, sonra göğsü kaldırın.", "Nefes verirken göğüsten başlayarak inin."], kolay: "Yalnız göğsü birkaç santim kaldırın.", dikkat: "Belde sıkışma olursa yüksekliği azaltın. Spinal stenoz ve spondilolistezde geriye eğilme sınırlanır.", ayar: { temas: [["pelvis"], ["patella"], ["tibia"], ["femur"]], sabit: ["pelvis"], el: { z: 470 } },
  kare: git({ ...YU, bel: -4, gog: -4, boy: -6, om: -25, omA: 18, dir: 120, omR: 40, pro: 110, bil: 80 }, { ...YU, kok: 84, kal: -6, bel: -38, gog: -24, boy: -18, om: 10, omA: 12, dir: 60, omR: 40, pro: 110, bil: 80 }) },

{ id: "yuzme", ad: "Yüzme", en: "Swimming", grup: "omurga", sev: "Orta", sure: 2.6, tekrar: "20–30 saniye",
  ne: "Sırt, kalça ve omuz arkasını birlikte güçlendirir. Çapraz kol bacak uyumunu geliştirir.",
  gruplar: [g("ana", "Sırt", SIRT, "Gövdeyi kalkık tutar, dönmeye direnir."), g("ana", "Kalça arkası", ["gluteus-maksimus", ...HAM], "Bacakları yerden kaldırır."), g("destek", "Omuz ve kürek", ["deltoid", "trapez-alt", "trapez-orta"], "Kolları yukarıda taşır."), g("destek", "Derin karın", DERIN, "Belin çökmesini önler.")],
  yap: ["Yüzüstü, kollar ileride uzun.", "Sağ kol ile sol bacağı aynı anda kaldırın.", "Yüzer gibi hızla değiştirin, gövde sabit kalsın."], kolay: "Emekleme pozisyonunda karşı kol ve bacağı uzatın.", dikkat: "Baş omurganın devamında kalır, geriye atılmaz.", ayar: { temas: [["pelvis"], ["patella"], ["tibia"]], sabit: ["pelvis"] },
  kare: dongu({ ...YU, bel: -10, gog: -14, boy: -10, omR: -60, R: { om: 178, kal: -3 }, L: { om: 156, kal: -17 } }, { ...YU, bel: -10, gog: -14, boy: -10, omR: -60, L: { om: 178, kal: -3 }, R: { om: 156, kal: -17 } }) },

{ id: "omuz-koprusu", ad: "Omuz köprüsü", en: "Shoulder Bridge", grup: "kalca", sev: "Başlangıç", sure: 6, tekrar: "8–12 tekrar",
  ne: "Kalça ve uyluk arkasını güçlendirir, kalça önünü açar. Bel rehabilitasyonunda sık kullanılır.",
  gruplar: [g("ana", "Kalça", ["gluteus-maksimus"], "Kalçayı yukarı iter."), g("ana", "Uyluk arkası", HAM, "Kalça açılırken birlikte çalışır."), g("destek", "Sırt", SIRT, "Omurgayı düz tutar."), g("destek", "Derin karın", DERIN, "Belin aşırı çukurlaşmasını önler."), g("destek", "Uyluk önü", ["vastus-lateralis", "vastus-medialis", "vastus-intermedius"], "Ayak yere basarken dizi destekler."), g("esneyen", "Kalça önü", KBUKEN, "Üst noktada uzar.")],
  yap: ["Sırtüstü, dizler bükülü, ayaklar kalça genişliğinde.", "Nefes verirken kuyruk sokumundan başlayıp kalçayı kaldırın.", "Omuz, kalça ve diz aynı çizgiye gelince durun, omur omur inin."], kolay: "Hareketi küçük aralıkta yapın.", dikkat: "Ağırlık boyunda değil kürek kemiklerinde olmalı. Uyluk arkasına kramp girerse topukları kalçaya yaklaştırın.", ayar: { temas: [["skapula"], ["kafa"], ["pelvis"]], sabit: ["t4"], tab: { z: 760 } },
  kare: git({ ...SU, kal: 50, diz: 100, om: 4 }, { kok: -117, bel: -4, gog: 10, boy: 24, kal: 0, diz: 85, om: -8 }) },

{ id: "tek-bacak-daire", ad: "Tek bacak daire", en: "Single Leg Circle", grup: "kalca", sev: "Başlangıç", sure: 5, tekrar: "Her yöne 5 daire",
  ne: "Kalça eklemini döndürürken pelvisi sabit tutmayı öğretir. Kalça hareketliliğini artırır.",
  gruplar: [g("ana", "Kalça bükücüler", [...KBUKEN, "sartorius"], "Bacağı havada taşır ve yönlendirir.", "R"), g("ana", "İç uyluk", ADD, "Bacağı orta hattın karşısına geçirir.", "R"), g("ana", "Dış kalça", ["gluteus-medius", "gluteus-minimus", "tfl"], "Bacağı dışarı açar.", "R"), g("destek", "Karın", ["eksternal-oblik", "internal-oblik", "transversus-abdominis"], "Pelvisin sallanmasını engeller."), g("esneyen", "Uyluk arkası", HAM, "Bacak dikeyken gerilir.", "R")],
  yap: ["Sırtüstü, bir bacak tavana uzanır.", "Bacakla önce içe, sonra aşağı ve dışa daire çizin.", "Yönü değiştirip tekrarlayın."], kolay: "Daireyi küçültün, yerdeki dizi bükün.", dikkat: "Pelvis hareketsiz kalabildiği kadar büyük daire çizilir.", bak: [-1, .45, .5],
  kare: [{ ...SU, omA: 12, R: { kal: 88, ayk: -30 } }, { ...SU, omA: 12, R: { kal: 74, kalA: -16, ayk: -30 } }, { ...SU, omA: 12, R: { kal: 50, kalA: 4, ayk: -30 } }, { ...SU, omA: 12, R: { kal: 66, kalA: 30, ayk: -30 } }, { ...SU, omA: 12, R: { kal: 88, ayk: -30 } }] },

{ id: "yan-tekme", ad: "Yan tekme", en: "Side Kick", grup: "kalca", sev: "Orta", sure: 4.5, tekrar: "Her bacak 8–10 tekrar",
  ne: "Kalça dengesini ve gövde sabitliğini geliştirir. Yürüyüşte tek ayak üstü kontrolüne yardım eder.",
  gruplar: [g("ana", "Dış kalça", ["gluteus-medius", "gluteus-minimus", "tfl"], "Üst bacağı havada taşır.", "R"), g("ana", "Kalça bükücüler", KBUKEN, "Bacağı öne savurur.", "R"), g("ana", "Kalça ve uyluk arkası", ["gluteus-maksimus", ...HAM], "Bacağı geriye götürür, önde uzar.", "R"), g("destek", "Karnın yan kasları", ["eksternal-oblik", "internal-oblik", "kuadratus-lumborum"], "Gövdenin öne arkaya devrilmesini önler.")],
  yap: ["Yan yatın, bacaklar hafif önde.", "Üst bacağı kalça yüksekliğine kaldırıp öne uzatın.", "Aynı yükseklikte geriye götürün."], kolay: "Alttaki dizi bükün, hareketi küçültün.", dikkat: "Omuz ve kalça üst üste kalır, bel çukurlaşmaz.", minder: 1, bak: [.35, 1, .9], ayar: { x: 1, sabit: ["pelvis"], temas: YANTEMAS },
  kare: dongu({ kok: 0, yan: -90, L: { omA: 184, kal: 18, ayk: 5 }, R: { om: 45, dir: 70, kal: 62, kalA: 6, ayk: 8 } }, { kok: 0, yan: -90, L: { omA: 184, kal: 18, ayk: 5 }, R: { om: 45, dir: 70, kal: -14, kalA: 6, ayk: -25 } }) },

{ id: "yan-bacak", ad: "Yan bacak kaldırma", en: "Side Leg Lift", grup: "kalca", sev: "Başlangıç", sure: 4, tekrar: "Her bacak 10–12 tekrar",
  ne: "Kalçanın dış yanını güçlendirir. Yürürken pelvisin düşmesini (Trendelenburg) azaltmaya yönelik temel egzersizdir.",
  gruplar: [g("ana", "Dış kalça", ["gluteus-medius", "gluteus-minimus"], "Bacağı yukarı kaldırır.", "R"), g("destek", "TFL", ["tfl"], "Kaldırmaya yardım eder.", "R"), g("destek", "Karnın yan kasları", ["eksternal-oblik", "internal-oblik", "kuadratus-lumborum"], "Gövdeyi ve pelvisi sabitler."), g("esneyen", "İç uyluk", ADD, "Bacak yükselirken uzar.", "R")],
  yap: ["Yan yatın, vücut düz bir çizgi.", "Üst bacağı topuk önde olacak şekilde kaldırın.", "Yavaşça indirin, tam bırakmayın."], kolay: "Alttaki dizi bükün.", dikkat: "Ayak ucu tavana dönerse iş kalça bükücülere kayar.", minder: 1, bak: [.1, .35, 1], ayar: { x: 1, sabit: ["pelvis"], temas: YANTEMAS },
  kare: git({ yan: -90, L: { omA: 184 }, R: { om: 45, dir: 70, kalA: 2 } }, { yan: -90, L: { omA: 184 }, R: { om: 45, dir: 70, kalA: 40 } }) },

{ id: "istiridye", ad: "İstiridye", en: "Clam", grup: "kalca", sev: "Başlangıç", sure: 3.6, tekrar: "Her bacak 12–15 tekrar",
  ne: "Kalçanın dış döndürücülerini ve gluteus mediusu düşük yükle çalıştırır. Diz ve kalça rehabilitasyonunda ilk basamaklardandır.",
  gruplar: [g("ana", "Dış kalça", ["gluteus-medius"], "Dizi yukarı açar.", "R"), g("ana", "Kalça dış döndürücüler", ["piriformis", "kalca-derin", "gluteus-maksimus"], "Uyluğu dışa döndürür.", "R"), g("destek", "Karnın yan kasları", ["eksternal-oblik", "internal-oblik"], "Pelvisin geriye devrilmesini önler."), g("esneyen", "İç uyluk", ADD, "Diz açılırken uzar.", "R")],
  yap: ["Yan yatın, kalça 45°, dizler 90° bükülü.", "Topukları birleşik tutarak üst dizi açın.", "Yavaşça kapatın."], kolay: "Sırtı duvara yaslayın.", dikkat: "Pelvis geriye dönüyorsa açıklığı azaltın.", minder: 1, bak: [.15, .5, 1], ayar: { x: 1, sabit: ["pelvis"], temas: YANTEMAS },
  kare: git({ yan: -90, kal: 45, diz: 90, L: { omA: 184 }, R: { om: 45, dir: 70 } }, { yan: -90, kal: 45, diz: 90, L: { omA: 184 }, R: { om: 45, dir: 70, kalA: 24, kalR: -36 } }) },

{ id: "tek-bacak-tekme", ad: "Tek bacak tekme", en: "Single Leg Kick", grup: "kalca", sev: "Orta", sure: 4, tekrar: "Her bacak 6–8 tekrar",
  ne: "Uyluk arkasını güçlendirir, uyluk önünü esnetir. Dirsek üstünde duruş omuz ve sırtı da çalıştırır.",
  gruplar: [g("ana", "Uyluk arkası", HAM, "Topuğu kalçaya çeker."), g("ana", "Sırt", SIRT, "Göğsü kalkık tutar."), g("destek", "Kalça", ["gluteus-maksimus"], "Uyluğu yerde, pelvisi sabit tutar."), g("destek", "Kürek sabitleyiciler", ["serratus-anterior", "trapez-alt"], "Omuzların çökmesini önler."), g("esneyen", "Uyluk önü", KUAD, "Diz bükülünce uzar.")],
  yap: ["Yüzüstü, dirsekler omuz altında.", "Bir topuğu iki küçük vuruşla kalçaya çekin.", "Bacağı uzatırken diğerini bükün."], kolay: "Alnı ellerin üzerine koyun.", dikkat: "Bel ağrısında göğsü alçaltın; karın içeride kalır.", ayar: { temas: [["pelvis"], ["patella"], ["femur"]], sabit: ["pelvis"], el: { z: 690, y: 34 } },
  kare: dongu({ ...YU, kok: 86, kal: -4, bel: -28, gog: -16, boy: -10, om: 30, dir: 85, omR: 25, pro: 120, R: { diz: 108 } }, { ...YU, kok: 86, kal: -4, bel: -28, gog: -16, boy: -10, om: 30, dir: 85, omR: 25, pro: 120, L: { diz: 108 } }) },

{ id: "plank-bacak", ad: "Plankta bacak kaldırma", en: "Leg Pull Front", grup: "tumvucut", sev: "İleri", sure: 5, tekrar: "Her bacak 5 tekrar",
  ne: "Omuz, karın ve kalçayı aynı anda çalıştırır. Dayanak azalırken gövdeyi düz tutmayı öğretir.",
  gruplar: [g("ana", "Karın", [...KARIN, "transversus-abdominis"], "Belin çökmesini engeller."), g("ana", "Kalça", ["gluteus-maksimus"], "Bacağı kaldırır.", "R"), g("ana", "Uyluk arkası", HAM, "Kalkan bacağı destekler.", "R"), g("destek", "Omuz kuşağı", ["serratus-anterior", "pektoralis-major", "deltoid", "triseps"], "Gövdeyi kollar üzerinde taşır."), g("destek", "Uyluk önü", KUAD, "Yerdeki bacağın dizini düz tutar.", "L")],
  yap: ["Eller omuz altında, vücut düz çizgi.", "Kalçayı oynatmadan bir bacağı kaldırın.", "İndirip diğer bacağa geçin."], kolay: "Dirsek üstünde veya dizler yerde plank yapın.", dikkat: "Kalça yükselmemeli, bel çukurlaşmamalı. Bilek ağrısında dirseğe geçin.", ayar: { temas: [["ayak", "L"]], sabit: ["ayak", "L"], el: { z: 1215 } },
  kare: git({ ...PLANK }, { ...PLANK, R: { kal: -17, ayk: -30 } }) },

{ id: "sinav", ad: "Pilates şınavı", en: "Push-Up", grup: "tumvucut", sev: "İleri", sure: 5, tekrar: "3–5 tekrar",
  ne: "Göğüs, kol arkası ve omuzu güçlendirir; gövde boyunca plank kontrolü ister.",
  gruplar: [g("ana", "Göğüs", ["pektoralis-major"], "Gövdeyi yerden iter."), g("ana", "Kol arkası", ["triseps"], "Dirseği düzeltir; dar tutuşta daha çok çalışır."), g("ana", "Omuz", ["deltoid"], "Ön parçası itişe katılır."), g("destek", "Kürek sabitleyiciler", ["serratus-anterior", "trapez-alt"], "Kürek kemiğini kaburgaya yapışık tutar."), g("destek", "Karın", [...KARIN, "transversus-abdominis"], "Vücudu düz tutar.")],
  yap: ["Plankta eller omuz altında.", "Dirsekleri gövdeye yakın bükerek inin.", "Nefes verirken yeri iterek yükselin."], kolay: "Dizler yerde veya eller duvarda yapın.", dikkat: "Omuz önünde ağrı varsa inişi azaltın.", ayar: { temas: [["ayak"]], sabit: ["ayak"], el: { z: 1215 } },
  kare: git({ ...PLANK }, { ...PLANK, kok: 81, om: 10, dir: 90 }) },

{ id: "yan-plank", ad: "Yan köprü", en: "Side Bend", grup: "tumvucut", sev: "İleri", sure: 6, tekrar: "Her yana 3–5 tekrar",
  ne: "Gövdenin yan duvarını ve omuz sabitliğini güçlendirir, üstte kalan yanı uzatır.",
  gruplar: [g("ana", "Alttaki yan karın", ["eksternal-oblik", "internal-oblik", "kuadratus-lumborum"], "Kalçayı yerden yukarı kaldırır.", "L"), g("ana", "Alttaki dış kalça", ["gluteus-medius", "gluteus-minimus"], "Pelvisin düşmesini önler.", "L"), g("destek", "Destek omzu", ["deltoid", "serratus-anterior", "latissimus", ...MANSET], "Gövdeyi tek kol üzerinde taşır.", "L"), g("esneyen", "Üstteki yan gövde", ["latissimus", "eksternal-oblik"], "Kol baş üstüne uzanırken uzar.", "R")],
  yap: ["Yan oturup bir ele yaslanın, bacaklar uzun.", "Nefes verirken kalçayı yukarı kaldırıp üst kolu başın üstüne uzatın.", "Kontrollü inin."], kolay: "Dirsek ve diz üzerinde yapın.", dikkat: "Destek omzu kulağa çökmemeli. Omuz çıkığı öyküsünde önce uzmana danışılır.", minder: 1, bak: [.1, .25, 1], ayar: { x: 1, denge: ["yan", ["karpal", "L"], ["ayak", "L"]], temas: [["karpal", "L"], ["ayak", "L"]], sabit: ["ayak", "L"] },
  kare: git({ yan: -72, belY: 20, kalA: 0, L: { omA: 78, pro: 90, bil: 80, omR: 0, kalA: 12 }, R: { omA: 12, kalA: -10 } }, { yan: -58, belY: -14, gogY: -10, L: { omA: 70, pro: 90, bil: 80, kalA: -8 }, R: { omA: 168, kalA: 8 } }) },
];
