/* ============================================================================
   GeDa Studio – TERMÉKKATALÓGUS  (products.js)

   Geri és Dani: EZ AZ EGYETLEN FÁJL, AMIT A TERMÉKEKHEZ ÁT KELL ÍRNOTOK.

   HOGYAN VEGYETEK FEL EGY ÚJ TERMÉKET? (3 lépés)
   ------------------------------------------------------------------------
   1) Görgessetek le a megfelelő RUBRIKÁHOZ:
        • PÓLÓK                      (S–XXL)
        • PÁRNÁK                     (40x40 és 50x50 cm)
        • PRÉMIUM EGYEDI KÉPES       (a vevő képet / ötletet is megad)
   2) A rubrikában találtok előre elkészített "ÚJ TERMÉK HELYE" sorokat.
      Válasszatok egyet, és írjátok át az idézőjelek ("...") közötti szöveget:
      név, ár, leírás, a termékre kerülő vicces szöveg (quote).
   3) A sor elején írjátok át:   show: false   →   show: true
      Mentsétek el a fájlt, frissítsétek az oldalt. Kész, kint van a webshopban!

   Kell több hely? Másoljatok le egy TELJES sort (a végén lévő vesszővel együtt),
   és adjatok neki új, egyedi id-t (pl. "polo-sajat-4"). Az id-ben csak betű, szám,
   kötőjel és aláhúzás lehet, szóköz és ékezet NEM.

   MEZŐK (minden termékhez):
     show        – true: megjelenik | false: rejtve marad (sablon sorok így indulnak)
     id          – egyedi azonosító, szóköz és ékezet nélkül (pl. "polo-kave")
     name        – a termék neve a kártyán
     priceHuf    – ár forintban, számként, idézőjel nélkül (pl. 8990)
     badge       – kis felirat a kártya sarkában (pl. "Új", "Sztár"), vagy "" ha nem kell
     description – rövid leírás
     quote       – a generált mintán látható szöveg; a sorokat a  |  jellel válaszd el
     imageUrl    – saját termékfotó elérési útja (pl. "img/kave.jpg"). Ha "", akkor a
                   weboldal a quote szövegéből rajzol egy mintát.
   Ritkábban kell (alapértékük jó, csak ha eltérnétek):
     sizes / colors / category / shape / allowsCustomImage
   ============================================================================ */

/* ---------- 1) KÖZÖS LISTÁK (méretek, színek) ---------- */
const SIZES_TEE = ["S", "M", "L", "XL", "XXL"];
const SIZES_PILLOW = ["40x40 cm", "50x50 cm"];
const COLORS_TEE = [
  { name: "Fekete", hex: "#111111" },
  { name: "Fehér", hex: "#f5f5f0" },
  { name: "Napsárga", hex: "#ffe14d" }
];
const COLORS_PILLOW = [
  { name: "Fehér", hex: "#f5f5f0" },
  { name: "Homok", hex: "#e9dcc0" },
  { name: "Fekete", hex: "#111111" }
];

/* Kategóriák neve (ezek jelennek meg a fülekben a webshopban). */
const CATEGORY_LABELS = {
  polok: "Pólók",
  parnak: "Párnák",
  premium: "Prémium Egyedi Képes"
};

/* Melyik termékek látszódjanak a főoldali "Kedvenc hülyeségeink" részben?
   Írjátok be a termékek id-jét. Ha egy id nem létezik, egyszerűen kimarad. */
const FEATURED_IDS = ["p1", "p3", "a1", "e1"];

/* HANGULAT / HELYZET SZŰRŐK (a webshopban a kategóriafülek alatt jelennek meg).
   Egy termék automatikusan bekerül egy szűrőbe, ha a neve, leírása vagy felirata tartalmazza
   valamelyik "words" szót (ékezet nélkül is működik). Kézzel is hozzárendelhetitek a termékhez:
   írjátok be a termék sorába, pl.  moods: ["reggel"]   (a "id" értékeket használd).
   Új szűrőt úgy adtok hozzá, hogy másoltok egy sort és átírjátok. customOnly: true = csak a képes termékek. */
const MOOD_TAGS = [
  { id: "reggel",  label: "Reggel & Kávé",  words: ["kave", "reggel", "ebred", "aludt", "szunyo", "alvas"] },
  { id: "kifogas", label: "Kifogás & Meló", words: ["hetfo", "melo", "munka", "kesik", "megoldas", "lusta", "uzemmod", "hatarido", "fonok"] },
  { id: "egyedi",  label: "Egyedi Kép",     customOnly: true }
];

/* ---------- 2) MÉRETTÁBLÁZAT ÉS PÁRNAMÉRET SEGÉD ADATAI ----------
   FONTOS: az alábbi számok MINTAÉRTÉKEK. Mérjétek le a valódi alapanyagot
   (lapon fekvő póló), és írjátok át őket, hogy a vevők a pontos méretet lássák!
   bodyMin–bodyMax: a vevő mellkas körmérete (testméret) cm-ben
   width:  a póló lapon mért szélessége a hónaljnál (cm)
   length: a póló hossza a nyaktól az aljáig (cm)
   sleeve: ujjhossz (cm)                                                     */
const SIZE_GUIDE = {
  tee: {
    note: "A méretek a lapon fekvő póló mérései centiméterben, ±1–2 cm gyártási eltéréssel. Ha két méret között vagy, válaszd a nagyobbat.",
    rows: [
      { size: "S",   bodyMin: 86,  bodyMax: 94,  width: 50, length: 70, sleeve: 20 },
      { size: "M",   bodyMin: 94,  bodyMax: 102, width: 53, length: 72, sleeve: 21 },
      { size: "L",   bodyMin: 102, bodyMax: 110, width: 56, length: 74, sleeve: 22 },
      { size: "XL",  bodyMin: 110, bodyMax: 118, width: 59, length: 76, sleeve: 23 },
      { size: "XXL", bodyMin: 118, bodyMax: 126, width: 62, length: 78, sleeve: 24 }
    ]
  },
  pillow: {
    note: "A párnák méretarányosan láthatók lent. A szaggatott téglalap egy A4-es lap (21×29,7 cm), hogy legyen viszonyítási alapod.",
    items: [
      { size: "40x40 cm", cm: 40, tip: "Klasszikus díszpárna: kanapéra, fotelba, ölelgetni. Jól elfér a legtöbb ágyon is." },
      { size: "50x50 cm", cm: 50, tip: "Nagyobb, látványosabb felület: hosszabb szöveg vagy egyedi fotó esetén ezt ajánljuk." }
    ]
  }
};

/* ---------- 3) KÉSZÍTŐ FÜGGVÉNYEK (ezekhez nem kell nyúlni) ---------- */
const _base = { show: true, badge: "", description: "", imageUrl: "", quote: "" };
const tee = o => ({ ..._base, category: "polok", shape: "tee", sizes: SIZES_TEE, colors: COLORS_TEE, priceHuf: 8990, allowsCustomImage: false, ...o });
const pillow = o => ({ ..._base, category: "parnak", shape: "pillow", sizes: SIZES_PILLOW, colors: COLORS_PILLOW, priceHuf: 6990, allowsCustomImage: false, ...o });
const premiumTee = o => ({ ..._base, category: "premium", shape: "tee", sizes: SIZES_TEE, colors: COLORS_TEE, priceHuf: 11990, allowsCustomImage: true, badge: "Egyedi", quote: "ITT A TE|KÉPED", ...o });
const premiumPillow = o => ({ ..._base, category: "premium", shape: "pillow", sizes: SIZES_PILLOW, colors: COLORS_PILLOW, priceHuf: 9990, allowsCustomImage: true, badge: "Egyedi", quote: "ITT A TE|KÉPED", ...o });

/* ============================================================================
   RUBRIKA 1: PÓLÓK
   ============================================================================ */
const TEE_PRODUCTS = [
  tee({ id: "p1", name: "Energiatakarékos üzemmód", priceHuf: 8990, badge: "Sztár", description: "Mert a nyugalom is egy életstílus.", quote: "NEM VAGYOK LUSTA|ENERGIATAKARÉKOS|ÜZEMMÓDBAN VAGYOK" }),
  tee({ id: "p2", name: "Kávé nélkül ne szólj hozzám", priceHuf: 8990, description: "Reggeli figyelmeztetés a környezetednek.", quote: "KÁVÉ NÉLKÜL|NEM MEGY.|MÁSSAL SEM." }),
  tee({ id: "p3", name: "Hétfő bocsánatkérés", priceHuf: 9490, badge: "Új", description: "Hétfőre, amikor semmi sem sikerül.", quote: "HÉTFŐ:|BOCSÁNATOT KÉREK|A VILÁGTÓL" }),
  tee({ id: "p4", name: "A megoldás késik", priceHuf: 8990, description: "Önbizalom, ironikus mértékben.", quote: "NEM ÉN VAGYOK|A PROBLÉMA.|A MEGOLDÁS KÉSIK." }),

  /* ▼▼▼ ÚJ PÓLÓ HELYE ▼▼▼  Írd át a szövegeket, majd a  show: false  helyett írj  show: true  -t. */
  tee({ show: false, id: "polo-sajat-1", name: "IDE A PÓLÓ NEVE", priceHuf: 8990, badge: "Új", description: "IDE A RÖVID LEÍRÁS", quote: "ELSŐ SOR|MÁSODIK SOR|HARMADIK SOR", imageUrl: "" }),
  tee({ show: false, id: "polo-sajat-2", name: "IDE A PÓLÓ NEVE", priceHuf: 8990, badge: "", description: "IDE A RÖVID LEÍRÁS", quote: "ELSŐ SOR|MÁSODIK SOR|HARMADIK SOR", imageUrl: "" }),
  tee({ show: false, id: "polo-sajat-3", name: "IDE A PÓLÓ NEVE", priceHuf: 8990, badge: "", description: "IDE A RÖVID LEÍRÁS", quote: "ELSŐ SOR|MÁSODIK SOR|HARMADIK SOR", imageUrl: "" })
  /* ▲▲▲ Több hely kell? Másolj le egy sort, tegyél vesszőt az előző sor végére, és adj új id-t. ▲▲▲ */
];

/* ============================================================================
   RUBRIKA 2: PÁRNÁK
   ============================================================================ */
const PILLOW_PRODUCTS = [
  pillow({ id: "a1", name: "Itt aludt egy zseni", priceHuf: 6990, badge: "Kedvenc", description: "Puha lelkitámasz minden szunyókáláshoz.", quote: "ITT ALUDT|EGY ZSENI" }),
  pillow({ id: "a2", name: "A pszichológusom párnája", priceHuf: 7490, description: "Mindent elbír, semmit nem árul el.", quote: "TÖBBET HALLOTT,|MINT A|PSZICHOLÓGUSOM" }),

  /* ▼▼▼ ÚJ PÁRNA HELYE ▼▼▼  Írd át a szövegeket, majd a  show: false  helyett írj  show: true  -t. */
  pillow({ show: false, id: "parna-sajat-1", name: "IDE A PÁRNA NEVE", priceHuf: 6990, badge: "Új", description: "IDE A RÖVID LEÍRÁS", quote: "ELSŐ SOR|MÁSODIK SOR", imageUrl: "" }),
  pillow({ show: false, id: "parna-sajat-2", name: "IDE A PÁRNA NEVE", priceHuf: 6990, badge: "", description: "IDE A RÖVID LEÍRÁS", quote: "ELSŐ SOR|MÁSODIK SOR", imageUrl: "" }),
  pillow({ show: false, id: "parna-sajat-3", name: "IDE A PÁRNA NEVE", priceHuf: 6990, badge: "", description: "IDE A RÖVID LEÍRÁS", quote: "ELSŐ SOR|MÁSODIK SOR", imageUrl: "" })
  /* ▲▲▲ Több hely kell? Másolj le egy sort, tegyél vesszőt az előző sor végére, és adj új id-t. ▲▲▲ */
];

/* ============================================================================
   RUBRIKA 3: PRÉMIUM EGYEDI KÉPES
   (A vevőnek a kosárba tétel előtt meg kell adnia a kép linkjét vagy az ötletét.)
   ============================================================================ */
const PREMIUM_PRODUCTS = [
  premiumTee({ id: "e1", name: "Prémium Egyedi Póló", priceHuf: 11990, description: "Küldd el a képed linkjét vagy írd le az ötleted, mi kinyomtatjuk." }),
  premiumPillow({ id: "e2", name: "Prémium Egyedi Párna", priceHuf: 9990, description: "Családi fotó, kedvenc kutya vagy belsős vicc: párnára nyomtatjuk." }),

  /* ▼▼▼ ÚJ PRÉMIUM PÓLÓ HELYE ▼▼▼  (show: false  →  show: true) */
  premiumTee({ show: false, id: "premium-polo-sajat-1", name: "IDE A TERMÉK NEVE", priceHuf: 12990, description: "IDE A RÖVID LEÍRÁS" }),
  premiumTee({ show: false, id: "premium-polo-sajat-2", name: "IDE A TERMÉK NEVE", priceHuf: 12990, description: "IDE A RÖVID LEÍRÁS" }),

  /* ▼▼▼ ÚJ PRÉMIUM PÁRNA HELYE ▼▼▼  (show: false  →  show: true) */
  premiumPillow({ show: false, id: "premium-parna-sajat-1", name: "IDE A TERMÉK NEVE", priceHuf: 10990, description: "IDE A RÖVID LEÍRÁS" }),
  premiumPillow({ show: false, id: "premium-parna-sajat-2", name: "IDE A TERMÉK NEVE", priceHuf: 10990, description: "IDE A RÖVID LEÍRÁS" })
  /* ▲▲▲ Több hely kell? Másolj le egy sort, tegyél vesszőt az előző sor végére, és adj új id-t. ▲▲▲ */
];

/* ---------- 4) VÉGLEGES LISTA + HIBAJELZÉS (ehhez nem kell nyúlni) ----------
   Ha elírtok valamit, a böngésző konzolja (F12) pontosan megmondja, mi a baj. */
const PRODUCTS = (() => {
  const seen = new Set();
  const out = [];
  [...TEE_PRODUCTS, ...PILLOW_PRODUCTS, ...PREMIUM_PRODUCTS].forEach(p => {
    if (p.show === false) return;
    const label = `"${p.name}" (id: ${p.id})`;
    if (!/^[A-Za-z0-9_-]+$/.test(String(p.id))) { console.error(`[Termékek] Hibás id, csak betű, szám, - és _ lehet: ${label}. A termék kimaradt.`); return; }
    if (seen.has(p.id)) { console.error(`[Termékek] Ez az id már foglalt: ${p.id}. A második termék kimaradt, adj neki egyedi id-t.`); return; }
    if (!Number.isFinite(p.priceHuf) || p.priceHuf <= 0) { console.error(`[Termékek] Az ár legyen pozitív szám, idézőjel nélkül: ${label}. A termék kimaradt.`); return; }
    if (!Array.isArray(p.sizes) || !p.sizes.length) { console.error(`[Termékek] Hiányzik a méretlista: ${label}. A termék kimaradt.`); return; }
    if (/^IDE A /.test(String(p.name))) console.warn(`[Termékek] Figyelem: a(z) ${p.id} termék neve még a sablon szövege.`);
    seen.add(p.id);
    out.push(p);
  });
  return out;
})();
