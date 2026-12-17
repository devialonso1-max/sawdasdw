/* GeDa Studio – kosár (fiók + teljes oldal), kuponkód, csomagkedvezmény, fly-to-cart animáció,
   fizetés (PayPal / bankkártya) és EmailJS rendeléskiküldés.
   BETÖLTÉSI SORREND (minden HTML-ben): products.js → app.js → cart.js */
"use strict";

/* ==========================================================================
   1) ÁTÍRANDÓ BEÁLLÍTÁSOK – GERI ÉS DANI, EZEKET KELL KITÖLTENETEK
   ========================================================================== */
const BRAND_NAME = "GeDa Studio";

/* ⚠️ IDEIGLENES HELYŐRZŐK. Cseréljétek le az értéket (az idézőjelek közötti részt) a valódira!
   A VÁLTOZÓK NEVÉT NE ÍRJÁTOK ÁT, csak az értéküket. Amíg "TEMP_" -pel kezdődnek, a böngésző
   konzolja (F12) figyelmeztet, hogy még nincsenek kitöltve. */

/* 1) A cég e-mail címe: ide érkeznek a rendelések és az üzenetek.
      Példa: "rendeles@gedastudio.hu"                                              */
const TEMP_COMPANY_EMAIL = "TEMP_COMPANY_EMAIL_RND_847291@example.com"; // ⬅ IDE ÍRD BE A CÉGES E-MAIL CÍMET!

/* 2) PayPal azonosító VAGY paypal.me link.
      Példa: "https://www.paypal.me/gedastudio"  (ilyenkor a vevő gombbal, kitöltött összeggel fizethet)
      vagy a PayPal-fiókhoz tartozó e-mail cím.                                    */
const TEMP_PAYPAL_ACCOUNT = "TEMP_PAYPAL_ID_OR_LINK_X9K4M2P7"; // ⬅ IDE ÍRD BE A PAYPAL AZONOSÍTÓT / LINKET!

/* 3) Bankkártyás / banki fizetéshez használt azonosító (pl. számlaszám vagy fizetési link).
      Példa: "12345678-12345678-12345678"                                           */
const TEMP_BANK_CARD_ACCOUNT = "TEMP_BANK_OR_CARD_ACCOUNT_3910485726"; // ⬅ IDE ÍRD BE A SZÁMLASZÁMOT / FIZETÉSI AZONOSÍTÓT!

/* 4) EmailJS (https://www.emailjs.com) – ingyenes fiókkal automatikus e-mail a rendelésekről.
      Hozzatok létre egy Service-t és KÉT Template-et, majd másoljátok be az azonosítókat:
        • EMAILJS_TEMPLATE_ID          → RENDELÉS sablon. Használható változók:
            {{order_id}} {{customer_name}} {{customer_email}} {{customer_phone}} {{shipping_address}}
            {{customer_note}} {{order_items}} {{order_subtotal}} {{bundle_discount}} {{coupon_code}}
            {{coupon_discount}} {{order_total}} {{payment_method}} {{gift_mode}} {{gift_note}} {{brand}}
            A sablonban a "To email" mező legyen {{to_email}}, a "Reply-To" pedig {{reply_to}}.
            Tipp: egy második, "Auto-Reply" sablonnal visszaigazolást küldhettek a vevőnek ({{customer_email}}).
        • EMAILJS_MESSAGE_TEMPLATE_ID  → ÜZENET / SZÖVEGÖTLET sablon. Változók:
            {{message_type}} {{from_name}} {{from_email}} {{reply_to}} {{message}} {{brand}}
            A "To email" mező itt is {{to_email}}.                                   */
const EMAILJS_PUBLIC_KEY = "YOUR_EMAILJS_PUBLIC_KEY";
const EMAILJS_SERVICE_ID = "YOUR_EMAILJS_SERVICE_ID";
const EMAILJS_TEMPLATE_ID = "YOUR_EMAILJS_TEMPLATE_ID";
const EMAILJS_MESSAGE_TEMPLATE_ID = "YOUR_EMAILJS_MESSAGE_TEMPLATE_ID";
const EMAILJS_SDK_URL = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4.4.1/dist/email.min.js";

/* 5) BARION (bankkártya / online fizetés) – IDE ÍRJÁTOK A BARION ADATAIT.
      FONTOS: az éles Barion fizetés indításához (Barion/Payment/Start hívás) szerveroldali végpont kell,
      mert a POSKey titkos kulcs, és nem kerülhet nyilvános weboldalra. A frontend ezért csak a
      Barion-formátumú rendelés-adatcsomagot (payload) állítja össze: ezt egy backendnek kell továbbadni. */
const BARION_POS_KEY_PLACEHOLDER = "TEMP_BARION_POS_KEY"; // ⬅ Barion POSKey (éles használatnál csak a szerveren tárold!)
const BARION_PAYEE_EMAIL_PLACEHOLDER = "TEMP_BARION_PAYEE_EMAIL@example.com"; // ⬅ a Barion-fiók e-mail címe

/* Elnevezési aliasok: a fenti TEMP_ értékeket használják. A PayPal és a bankszámla helye továbbra is a 1)–3) pont. */
const PAYPAL_PLACEHOLDER = TEMP_PAYPAL_ACCOUNT;
const BANK_ACCOUNT_PLACEHOLDER = TEMP_BANK_CARD_ACCOUNT;

function payName(o) {
  return o.payment === "barion" ? "Barion (Bankkártya / Online fizetés)" : o.payment === "paypal" ? "PayPal" : "Banki átutalás / Egyéb";
}

/* Barion-formátumú rendelés-adatcsomag (backendnek továbbadható). */
function barionPayload(o) {
  const items = o.items.map(i => {
    const unit = Number(i.priceHuf || i.price || 0), qty = Number(i.qty || 1);
    return { Name: i.name + " (" + i.size + ", " + i.color + ")", Description: i.note || i.customNote || "", Quantity: qty, Unit: "db", UnitPrice: unit, ItemTotal: unit * qty };
  });
  return {
    POSKey: BARION_POS_KEY_PLACEHOLDER, PaymentType: "Immediate", GuestCheckOut: true, FundingSources: ["All"],
    PaymentRequestId: o.id, Currency: "HUF", Locale: "hu-HU",
    Transactions: [{ POSTransactionId: o.id + "-1", Payee: BARION_PAYEE_EMAIL_PLACEHOLDER, Total: o.pricing.total, Items: items }]
  };
}

/* ==========================================================================
   2) KUPONOK ÉS CSOMAGKEDVEZMÉNY
   ========================================================================== */
/* Kuponkódok (NAGYBETŰVEL írjátok a kulcsot). A GEDA10 DEMÓ kód: indulás előtt töröljétek vagy
   cseréljétek, különben bárki használhatja!
     type: "percent" (százalék) vagy "fixed" (fix forintösszeg)
     value: a kedvezmény mértéke (10 = 10% vagy 10 Ft)
     label: ez jelenik meg a vevőnek
     minSubtotal: minimális kosárérték Ft-ban (0 = nincs)
     expires: lejárat "ÉÉÉÉ-HH-NN" formában, vagy "" ha nem jár le                      */
const COUPONS = {
  GEDA10: { type: "percent", value: 10, label: "10% kedvezmény", minSubtotal: 0, expires: "" },
  CSOMAG15: { type: "percent", value: 15, label: "15% csomagkedvezmény", minSubtotal: 15000, expires: "" }
  /* ÚJ KUPON: tegyél vesszőt az előző sor végére, és másold be ezt (vedd ki a /* jelet):
  , NYAR500: { type: "fixed", value: 500, label: "500 Ft kedvezmény", minSubtotal: 8000, expires: "2027-08-31" } */
};

/* Csomagkedvezmény: minden póló + párna PÁR után ennyi Ft-ot levon a kosár automatikusan. */
const BUNDLE_DISCOUNT_HUF = 2000;
/* true: a prémium egyedi termékek is számítanak a csomagba; false: csak a sorozatgyártottak. */
const BUNDLE_INCLUDES_PREMIUM = true;
/* Egy kosársoron legfeljebb ennyi darab rendelhető online. */
const MAX_QTY_PER_LINE = 20;

/* ==========================================================================
   3) E-MAIL KÜLDÉS (EmailJS) – a rendeléshez és az űrlapokhoz is ez használja
   ========================================================================== */
const GedaMail = (() => {
  const ready = tpl => ![EMAILJS_PUBLIC_KEY, EMAILJS_SERVICE_ID, tpl].some(v => !v || String(v).startsWith("YOUR_"));
  let sdk = null;
  const loadSdk = () => sdk || (sdk = new Promise((res, rej) => {
    if (window.emailjs) return res();
    const s = document.createElement("script"); s.src = EMAILJS_SDK_URL; s.async = true;
    s.onload = res; s.onerror = () => { sdk = null; rej(new Error("EmailJS SDK nem töltődött be")); };
    document.head.appendChild(s);
  }));
  /* Visszatérés: { sent: true } | { sent: false, reason: "not-configured" | "error" } */
  async function send(tpl, params) {
    if (!ready(tpl)) return { sent: false, reason: "not-configured" };
    try {
      await loadSdk(); emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
      await emailjs.send(EMAILJS_SERVICE_ID, tpl, { brand: BRAND_NAME, to_email: TEMP_COMPANY_EMAIL, ...params });
      return { sent: true };
    } catch (err) { console.error("[EmailJS] küldési hiba:", err); return { sent: false, reason: "error" }; }
  }
  const sendMessage = ({ kind, name, email, message }) => send(EMAILJS_MESSAGE_TEMPLATE_ID, { message_type: kind, from_name: name || "névtelen", from_email: email || "–", reply_to: email || TEMP_COMPANY_EMAIL, message });
  const mailto = (subject, body) => `mailto:${TEMP_COMPANY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { send, sendMessage, mailto, ready };
})();

/* Figyelmeztetés a konzolban, ha maradt kitöltetlen helyőrző. */
(() => {
  const todo = [["TEMP_COMPANY_EMAIL", TEMP_COMPANY_EMAIL], ["TEMP_PAYPAL_ACCOUNT", TEMP_PAYPAL_ACCOUNT], ["TEMP_BANK_CARD_ACCOUNT", TEMP_BANK_CARD_ACCOUNT], ["EMAILJS_PUBLIC_KEY", EMAILJS_PUBLIC_KEY], ["EMAILJS_SERVICE_ID", EMAILJS_SERVICE_ID], ["EMAILJS_TEMPLATE_ID", EMAILJS_TEMPLATE_ID], ["EMAILJS_MESSAGE_TEMPLATE_ID", EMAILJS_MESSAGE_TEMPLATE_ID]].filter(([, v]) => /^(TEMP_|YOUR_)/.test(v));
  if (todo.length) console.warn("[GeDa Studio] Még kitöltendő a cart.js-ben: " + todo.map(t => t[0]).join(", "));
})();

/* ==========================================================================
   4) KOSÁR
   ========================================================================== */
const GedaCart = (() => {
  let items = [];          /* [{ id, name, price, kind, premium, size, color, hex, note, qty }] */
  let promo = "";          /* aktív kuponkód */
  let promoErr = "", promoDraft = "";
  let lastTotal = null, lastFocus = null, orderId = "";

  const hasCoupon = c => Object.prototype.hasOwnProperty.call(COUPONS, c);
  const keyOf = i => [i.id, i.size, i.color, i.note].join("\u0001");
  const count = () => items.reduce((s, i) => s + i.qty, 0);

  /* A kosárba csak azonosítót, méretet, színt, megjegyzést és darabszámot mentünk.
     A nevet és az árat mindig a products.js-ből olvassuk vissza, így a böngészőben
     módosított adat nem írhatja felül az árat. */
  function hydrate(raw) {
    if (!raw || typeof raw !== "object") return null;
    const p = PRODUCTS.find(x => x.id === raw.id); if (!p) return null;
    const color = String(raw.color ?? "").slice(0, 40), c = (p.colors || []).find(x => x.name === color);
    return {
      id: p.id, name: p.name, price: Number(p.priceHuf), kind: p.shape === "pillow" ? "pillow" : "tee", premium: p.category === "premium",
      size: String(raw.size ?? "").slice(0, 30), color, hex: c ? c.hex : "", note: String(raw.note ?? "").trim().slice(0, 300),
      qty: Math.min(MAX_QTY_PER_LINE, Math.max(1, Math.floor(Number(raw.qty)) || 1))
    };
  }
  const load = () => { const raw = store.get("geda_cart", []); return Array.isArray(raw) ? raw.map(hydrate).filter(Boolean) : []; };
  const loadPromo = () => { const c = String(store.get("geda_promo", "")).toUpperCase(); return hasCoupon(c) ? c : ""; };
  const persist = () => { store.set("geda_cart", items.map(({ id, size, color, note, qty }) => ({ id, size, color, note, qty }))); store.set("geda_promo", promo); };
  const save = () => { persist(); render(); };

  /* ---------- Árszámítás: részösszeg → csomagkedvezmény → kupon → végösszeg ---------- */
  function couponProblem(code, subtotal) {
    if (!hasCoupon(code)) return "Ez a kuponkód nem érvényes.";
    const c = COUPONS[code];
    if (c.expires && new Date(c.expires + "T23:59:59") < new Date()) return "Ez a kupon már lejárt.";
    if (c.minSubtotal && subtotal < c.minSubtotal) return `A kupon ${ft(c.minSubtotal)} feletti kosárértéknél használható.`;
    return "";
  }
  function pricing() {
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const qtyOf = k => items.filter(i => i.kind === k && (BUNDLE_INCLUDES_PREMIUM || !i.premium)).reduce((s, i) => s + i.qty, 0);
    const tees = qtyOf("tee"), pillows = qtyOf("pillow"), pairs = Math.min(tees, pillows);
    const bundle = Math.min(pairs * BUNDLE_DISCOUNT_HUF, subtotal), base = subtotal - bundle;
    let couponDiscount = 0, couponNote = "";
    if (promo) {
      couponNote = couponProblem(promo, subtotal);
      if (!couponNote) { const c = COUPONS[promo]; couponDiscount = c.type === "percent" ? Math.round(base * c.value / 100) : Math.min(Number(c.value) || 0, base); }
    }
    return { subtotal, tees, pillows, pairs, bundle, couponDiscount, couponNote, total: Math.max(0, base - couponDiscount) };
  }

  /* ---------- Megjelenítés ---------- */
  const swatch = i => i.hex ? `<span class="sw" style="background:${esc(i.hex)}" aria-hidden="true"></span>` : "";
  function lineHtml(i, n, full) {
    return `<div class="ci"><div class="ci-head"><strong>${esc(i.name)}</strong><button class="icon-x" type="button" data-a="del" data-n="${n}" aria-label="${esc(i.name)} törlése a kosárból">✕</button></div>
      <small>${swatch(i)}Méret: ${esc(i.size)} · Szín: ${esc(i.color)}${full ? ` · ${ft(i.price)} / db` : ""}</small>${i.note ? `<small class="note">Egyedi kép / megjegyzés: ${esc(i.note)}</small>` : ""}
      <div class="row" style="align-items:center"><div class="qty"><button type="button" data-a="dec" data-n="${n}" aria-label="Kevesebb: ${esc(i.name)}">−</button><b aria-live="polite">${i.qty}</b><button type="button" data-a="inc" data-n="${n}" aria-label="Több: ${esc(i.name)}">+</button></div><span class="price" style="text-align:right">${ft(i.price * i.qty)}</span></div></div>`;
  }
  const emptyHtml = `<p class="muted">A kosarad üres. Nézz körül a webshopban, és válassz valami hülyét!</p>`;

  function promoHtml(idp, p) {
    const active = !!promo, ok = active && !p.couponNote;
    const msg = ok ? `<span class="ok-text">✔ ${esc(promo)}: ${esc(COUPONS[promo].label)}</span>` : (active ? `<span class="bad-text">${esc(p.couponNote)}</span>` : (promoErr ? `<span class="bad-text">${esc(promoErr)}</span>` : ""));
    return `<div class="promo-box"><label for="promo-${idp}">Kuponkód</label><div class="promo"><input id="promo-${idp}" data-promo-input maxlength="24" autocomplete="off" placeholder="pl. GEDA10" value="${esc(active ? promo : promoDraft)}"${active ? " readonly" : ""}>${active ? `<button class="btn sm alt" type="button" data-a="promo-remove">Eltávolítás</button>` : `<button class="btn sm" type="button" data-a="promo-apply">Beváltás</button>`}</div><div class="promo-msg" role="status">${msg}</div></div>`;
  }
  function summaryHtml(p, withHint = true) {
    let hint = "";
    if (withHint && p.tees > 0 && p.pillows === 0) hint = `<p class="hint">💡 Tegyél a kosárba egy párnát is, és ${ft(BUNDLE_DISCOUNT_HUF)} kedvezményt kapsz!</p>`;
    else if (withHint && p.pillows > 0 && p.tees === 0) hint = `<p class="hint">💡 Tegyél a kosárba egy pólót is, és ${ft(BUNDLE_DISCOUNT_HUF)} kedvezményt kapsz!</p>`;
    return `<div class="sums"><div class="sumline"><span>Részösszeg</span><span>${ft(p.subtotal)}</span></div>
      ${p.bundle ? `<div class="sumline disc"><span>Csomagkedvezmény (${p.pairs}× póló + párna)</span><span>${ft(-p.bundle)}</span></div>` : ""}
      ${p.couponDiscount ? `<div class="sumline disc"><span>Kupon: ${esc(promo)}</span><span>${ft(-p.couponDiscount)}</span></div>` : ""}
      <div class="sumline"><span>Szállítás</span><span>Ingyenes</span></div>
      <div class="total"><span>Fizetendő</span><span class="tv">${ft(p.total)}</span></div></div>${hint}`;
  }

  function render() {
    const p = pricing(), n = count();
    $("#cartCount").textContent = n;
    $("#cartBtn").setAttribute("aria-label", `Kosár megnyitása, ${n} tétel`);
    $("#cartItems").innerHTML = items.length ? items.map((i, k) => lineHtml(i, k, false)).join("") : emptyHtml;
    $("#drawerSum").innerHTML = (items.length ? promoHtml("d", p) + summaryHtml(p) : "") + crossHtml() + ordersHtml();
    $("#checkoutBtn").disabled = !items.length;
    renderPage(p); ordersMount();
    if (lastTotal !== null && p.total !== lastTotal) $$(".tv").forEach(el => { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); });
    lastTotal = p.total;
    refocus();
  }
  /* Kosár oldal (kosar.html): teljes tételkezelés */
  function renderPage(p) {
    const pg = $("#cartPage"); if (!pg) return;
    pg.innerHTML = items.length
      ? `<div class="cart-page"><div style="display:grid;gap:12px;align-content:start">${items.map((i, k) => lineHtml(i, k, true)).join("")}<div><button class="btn sm alt" type="button" data-a="clear">Kosár ürítése</button></div></div><aside class="card"><h3>Összesítés</h3>${promoHtml("p", p)}${summaryHtml(p)}<button class="btn" type="button" data-a="checkout">Fizetés</button><a class="btn alt" href="webshop.html" style="text-align:center">Vásárlás folytatása</a></aside></div>`
      : `<div class="card"><p>A kosarad üres. Nézz körül a webshopban!</p><a class="btn" href="webshop.html" style="text-align:center">Irány a webshop</a></div>`;
  }
  /* Újrarajzolás után a billentyűzetfókusz maradjon ugyanazon a gombon. */
  function refocus() {
    if (!lastFocus) return; const { a, n, root } = lastFocus; lastFocus = null;
    if (!root || !root.isConnected) return;
    const t = $$("[data-a]", root).find(x => x.dataset.a === a && x.dataset.n === n); if (t) t.focus({ preventScroll: true });
  }

  /* ---------- Műveletek ---------- */
  function removeAt(n) {
    const [gone] = items.splice(n, 1); if (!gone) return; save();
    toast("Törölve: " + gone.name, { action: { label: "Visszavonás", fn: () => { items.splice(Math.min(n, items.length), 0, gone); save(); } } });
  }
  function changeQty(n, d) {
    const it = items[n]; if (!it) return;
    if (d > 0 && it.qty >= MAX_QTY_PER_LINE) { toast(`Egy tételből legfeljebb ${MAX_QTY_PER_LINE} db rendelhető itt. Nagyobb tételért írj nekünk!`, { type: "err" }); return; }
    if (d < 0 && it.qty <= 1) { removeAt(n); return; }
    it.qty += d; save();
  }
  function clearAll() {
    if (!items.length) return; const snap = items.map(i => ({ ...i }));
    items = []; save();
    toast("A kosarad kiürült.", { ms: 7000, action: { label: "Visszavonás", fn: () => { items = snap; save(); } } });
  }
  function applyPromo(box) {
    const input = $("[data-promo-input]", box), code = String(input.value).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    promoDraft = code;
    if (!code) { promoErr = "Írd be a kuponkódot."; render(); toast(promoErr, { type: "err" }); return; }
    const bad = couponProblem(code, pricing().subtotal);
    if (bad) { promoErr = bad; render(); toast(bad, { type: "err" }); return; }
    promo = code; promoErr = ""; promoDraft = ""; save();
    toast(`Kupon aktiválva: ${code} (${COUPONS[code].label})`, { type: "ok" });
  }
  function removePromo() { promo = ""; promoErr = ""; promoDraft = ""; save(); toast("Kupon eltávolítva.", {}); }

  function onAction(e) {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a, n = Number(b.dataset.n);
    if (a === "inc" || a === "dec" || a === "del") lastFocus = { a, n: b.dataset.n, root: b.closest("#drawer, #cartPage") };
    if (a === "inc") changeQty(n, 1);
    else if (a === "dec") changeQty(n, -1);
    else if (a === "del") removeAt(n);
    else if (a === "promo-apply") applyPromo(b.closest(".promo-box"));
    else if (a === "promo-remove") removePromo();
    else if (a === "clear") clearAll();
    else if (a === "checkout") openCheckout();
  }
  function onKey(e) {
    if (e.key === "Enter" && e.target.matches("[data-promo-input]")) { e.preventDefault(); if (!promo) applyPromo(e.target.closest(".promo-box")); }
  }

  function openDrawer(v) {
    const d = $("#drawer"); d.classList.toggle("open", v); d.inert = !v; $("#scrim").classList.toggle("show", v);
    $("#cartBtn").setAttribute("aria-expanded", String(v)); syncLock();
    if (v) $("#closeCart").focus({ preventScroll: true }); else if (!Modal.isOpen()) $("#cartBtn").focus({ preventScroll: true });
  }

  /* Fly-to-cart animáció: egy kis kör repül a termékgombtól a kosár ikonra. */
  function fly(from, emoji) {
    const target = $("#cartBtn").getBoundingClientRect(), s = from.getBoundingClientRect();
    const dot = document.createElement("div"); dot.className = "fly"; dot.setAttribute("aria-hidden", "true"); dot.textContent = emoji;
    dot.style.left = s.left + s.width / 2 - 27 + "px"; dot.style.top = s.top + s.height / 2 - 27 + "px";
    document.body.appendChild(dot); dot.getBoundingClientRect();
    dot.style.transform = `translate(${target.left + target.width / 2 - s.left - s.width / 2}px,${target.top + target.height / 2 - s.top - s.height / 2}px) scale(.3)`; dot.style.opacity = ".3";
    setTimeout(() => { dot.remove(); const c = $("#cartCount"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }, 800);
  }
  /* item: { id, size, color, note } – a többit a products.js-ből töltjük ki. */
  function add(item, originEl) {
    const it = hydrate({ ...item, qty: 1 });
    if (!it) { toast("Ezt a terméket nem találjuk, frissítsd az oldalt.", { type: "err" }); return; }
    const found = items.find(i => keyOf(i) === keyOf(it));
    if (found) { if (found.qty >= MAX_QTY_PER_LINE) { toast(`Egy tételből legfeljebb ${MAX_QTY_PER_LINE} db rendelhető itt.`, { type: "err" }); return; } found.qty++; }
    else items.push(it);
    save();
    if (originEl && !prefersReducedMotion()) fly(originEl, it.kind === "pillow" ? "🛋️" : "👕");
    toast("Kosárba tetted: " + it.name, { type: "ok", action: { label: "Kosár", fn: () => openDrawer(true) } });
  }

  /* ==========================================================================
     5) FIZETÉS
     ========================================================================== */
  const itemsText = list => list.map(i => `${i.qty}× ${i.name} | ${i.size} | ${i.color}${i.note ? " | Egyedi kép / megjegyzés: " + i.note : ""} | ${ft(i.price * i.qty)}`).join("\n");
  /* "Legutóbbi rendeléseim": csak ebben a böngészőben mentett rendelésszámok és összegek. */
  function ordersHtml() {
    const list = (store.get("geda_orders", []) || []).slice(-5).reverse();
    const rows = list.length
      ? `<ul>${list.map(o => `<li><span><strong>${esc(o.id)}</strong><br><small class="muted">${new Date(o.at).toLocaleDateString("hu-HU")} · ${ft(o.total)}</small></span><button class="btn sm alt" type="button" data-copyid="${esc(o.id)}">Másolás</button></li>`).join("")}</ul>`
      : `<p class="muted" style="margin-top:8px">Még nincs mentett rendelésed.</p>`;
    return `<details class="orders"><summary>Legutóbbi rendeléseim (${list.length})</summary>${rows}<p class="muted" style="font-size:.8rem;margin-top:6px">Csak ezen az eszközön, ebben a böngészőben látszanak.</p></details>`;
  }
  /* "Passzoló párja": ha csak póló (vagy csak párna) van a kosárban, a párját ajánljuk. */
  function crossHtml() {
    if (!items.length) return "";
    const hasPillow = items.some(i => i.kind === "pillow"), hasTee = items.some(i => i.kind !== "pillow");
    if (hasPillow && hasTee) return "";
    const p = PRODUCTS.find(x => !x.allowsCustomImage && (hasTee ? x.shape === "pillow" : x.shape !== "pillow") && !items.some(i => i.id === x.id));
    if (!p) return "";
    return `<div class="cross"><span><strong>Passzoló párja</strong><br><small class="muted">${esc(p.name)} · ${ft(p.priceHuf)}</small></span><button class="btn sm pop" type="button" data-cross="${esc(p.id)}">Hozzáadom</button></div>`;
  }
  function ordersMount() { const pg = $("#cartPage"); if (pg) pg.insertAdjacentHTML("beforeend", crossHtml() + ordersHtml()); }
  const newOrderId = () => {
    const d = new Date(), yy = String(d.getFullYear()).slice(2), mm = String(d.getMonth() + 1).padStart(2, "0"), dd = String(d.getDate()).padStart(2, "0");
    const buf = new Uint32Array(1); (window.crypto || window.msCrypto).getRandomValues(buf);
    return `GD-${yy}${mm}${dd}-${buf[0].toString(36).toUpperCase().padStart(4, "0").slice(-4)}`;
  };
  /* paypal.me linknél az összeget is beírjuk, egyéb https linknél változatlanul adjuk tovább. */
  function paypalLink(total) {
    const v = TEMP_PAYPAL_ACCOUNT.trim();
    if (/^https:\/\/(www\.)?paypal\.me\/[\w.-]+\/?$/i.test(v)) return v.replace(/\/$/, "") + "/" + total + "HUF";
    return /^https:\/\/\S+$/i.test(v) ? v : "";
  }

  function checkoutHtml(p) {
    return `<div class="m-box"><div class="m-top"><h2>Fizetés</h2><button class="icon-btn" type="button" data-close aria-label="Mégsem, vissza a kosárhoz">✕</button></div>
      <p class="muted">Add meg az adataidat, és válaszd ki a fizetési módot: Barion (bankkártya), PayPal vagy banki átutalás.</p>
      ${ordersHtml()}<div class="card" style="margin:14px 0;box-shadow:none"><strong>Rendelésed</strong><ul class="mini">${items.map(i => `<li>${i.qty}× ${esc(i.name)} <span class="muted">(${esc(i.size)}, ${esc(i.color)})</span></li>`).join("")}</ul>${summaryHtml(p, false)}${promo && !p.couponNote ? "" : `<p class="muted" style="font-size:.88rem">Kuponkódot a kosárban tudsz megadni.</p>`}</div>
      <form id="orderForm" novalidate>
      <div class="hp" aria-hidden="true"><label>Ezt hagyd üresen<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <label for="o-name">Teljes név</label><input id="o-name" name="name" autocomplete="name" maxlength="80"><div class="err" data-err="name"></div>
      <div class="two"><div><label for="o-email">E-mail cím</label><input id="o-email" name="email" type="email" autocomplete="email" maxlength="120"><div class="err" data-err="email"></div></div>
      <div><label for="o-phone">Telefonszám</label><input id="o-phone" name="phone" type="tel" autocomplete="tel" maxlength="25" placeholder="+36 30 123 4567"><div class="err" data-err="phone"></div></div></div>
      <div class="two"><div><label for="o-zip">Irányítószám</label><input id="o-zip" name="zip" inputmode="numeric" maxlength="4" autocomplete="postal-code"><div class="err" data-err="zip"></div></div>
      <div><label for="o-city">Város</label><input id="o-city" name="city" autocomplete="address-level2" maxlength="60"><div class="err" data-err="city"></div></div></div>
      <label for="o-street">Utca és házszám</label><input id="o-street" name="street" autocomplete="street-address" maxlength="100"><div class="err" data-err="street"></div>
      <label style="display:flex;gap:8px;align-items:center;margin-top:12px;font-weight:700"><input type="checkbox" id="o-gift" name="gift"> 🎁 Ajándékba küldöm</label>
      <div id="o-giftWrap" hidden><label for="o-giftNote">Üzenet az ajándékhoz (nem kötelező)</label><textarea id="o-giftNote" name="giftNote" rows="2" maxlength="200" placeholder="pl. Boldog szülinapot, Dani!"></textarea><p class="muted" style="font-size:.85rem">Az üzenetet a rendeléssel együtt továbbítjuk Geri és Daninak.</p></div>
      <label for="o-note">Megjegyzés (pl. egyedi kép leírása/linkje)</label><textarea id="o-note" name="note" rows="3" maxlength="500"></textarea>
      <fieldset style="border:0;padding:0;min-width:0"><legend style="font-weight:700;font-size:.9rem;margin:12px 0 4px">Fizetési mód</legend><div class="pay"><label><input type="radio" name="payment" value="barion" checked> Barion (Bankkártya / Online fizetés)</label><label><input type="radio" name="payment" value="paypal"> PayPal</label><label><input type="radio" name="payment" value="card"> Banki átutalás / Egyéb</label></div></fieldset>
      <div class="cta-row"><button class="btn" type="submit" id="orderSubmit">Rendelés elküldése</button><button class="btn alt" type="button" data-close>Mégsem</button></div><div id="orderMsg" role="status"></div></form></div>`;
  }
  function openCheckout() {
    if (!items.length) { toast("A kosarad üres, előbb válassz valamit!", { type: "err" }); return; }
    const p = pricing(); orderId = newOrderId();
    openDrawer(false);
    Modal.open(checkoutHtml(p), { backdrop: false, label: "Fizetés" });
    $("#orderForm").addEventListener("submit", submitOrder);
    $("#o-gift").addEventListener("change", ev => { $("#o-giftWrap").hidden = !ev.target.checked; });
  }

  function orderText(o) {
    return `Rendelésszám: ${o.id}\nNév: ${o.name}\nE-mail: ${o.email}\nTelefon: ${o.phone}\nCím: ${o.address}\nFizetési mód: ${payName(o)}\nMegjegyzés: ${o.note || "–"}\nAjándék: ${o.gift ? "igen" : "nem"}${o.giftNote ? " | Üzenet: " + o.giftNote : ""}\n\nTételek:\n${itemsText(o.items)}\n\nRészösszeg: ${ft(o.pricing.subtotal)}\nCsomagkedvezmény: ${ft(-o.pricing.bundle)}\nKupon (${o.coupon || "nincs"}): ${ft(-o.pricing.couponDiscount)}\nFizetendő: ${ft(o.pricing.total)}`;
  }
  async function sendOrderEmail(o) {
    return GedaMail.send(EMAILJS_TEMPLATE_ID, {
      order_id: o.id, customer_name: o.name, customer_email: o.email, reply_to: o.email, customer_phone: o.phone, shipping_address: o.address,
      customer_note: o.note || "–", gift_mode: o.gift ? "Igen, ajándékba küldik" : "Nem", gift_note: o.giftNote || "–", order_items: itemsText(o.items), order_subtotal: ft(o.pricing.subtotal), bundle_discount: ft(-o.pricing.bundle),
      coupon_code: o.coupon || "–", coupon_discount: ft(-o.pricing.couponDiscount), order_total: ft(o.pricing.total), payment_method: payName(o)
    });
  }

  async function submitOrder(e) {
    e.preventDefault();
    const f = e.target, msg = $("#orderMsg"), btn = $("#orderSubmit"), el = f.elements;
    if (el.website && el.website.value) return; /* rejtett csapdamező: robotok */
    if (!items.length) { toast("A kosarad üres.", { type: "err" }); return; }
    const valid = validate(f, {
      name: [v => v.split(/\s+/).length >= 2 && v.length >= 5, "Add meg a teljes neved (vezeték- és keresztnév)."],
      email: [isMail, "Adj meg érvényes e-mail címet."],
      phone: [v => v.replace(/\D/g, "").length >= 9, "Adj meg érvényes telefonszámot."],
      zip: [v => /^\d{4}$/.test(v), "Az irányítószám 4 számjegy."],
      city: [v => v.length >= 2, "Add meg a várost."],
      street: [v => v.length >= 4, "Add meg az utcát és a házszámot."]
    });
    if (!valid) { setStatus(msg, "Néhány mező hibás, nézd át őket.", true); return; }
    const p = pricing();
    const order = {
      id: orderId || (orderId = newOrderId()), name: el.name.value.trim(), email: el.email.value.trim(), phone: el.phone.value.trim(),
      address: `${el.zip.value.trim()} ${el.city.value.trim()}, ${el.street.value.trim()}`, note: el.note.value.trim(), gift: !!el.gift.checked, giftNote: el.gift.checked ? el.giftNote.value.trim() : "",
      items: items.map(i => ({ ...i })), pricing: p, coupon: p.couponDiscount ? promo : "", payment: el.payment.value
    };
    btn.disabled = true; btn.textContent = "Küldés…";
    const mail = await sendOrderEmail(order);
    if (mail.reason === "error") { /* a kosarat megtartjuk, hogy újra lehessen próbálni */
      btn.disabled = false; btn.textContent = "Rendelés elküldése";
      setStatus(msg, "Az e-mail küldése nem sikerült. Próbáld újra, vagy küldd el e-mailben.", true);
      const link = GedaMail.mailto("Rendelés: " + order.id, orderText(order));
      toast("A rendelés még nem ment el.", { type: "err", ms: 9000, action: { label: "Küldés e-mailben", fn: () => { location.href = link; } } });
      return;
    }
    const history = store.get("geda_orders", []); history.push({ id: order.id, total: p.total, at: Date.now() }); store.set("geda_orders", history.slice(-20));
    items = []; promo = ""; promoErr = ""; promoDraft = ""; orderId = ""; save();
    confirmation(order, mail);
  }

  function confirmation(o, mail) {
    const pp = o.payment === "paypal", bar = o.payment === "barion", payId = pp ? PAYPAL_PLACEHOLDER : bar ? BARION_PAYEE_EMAIL_PLACEHOLDER : BANK_ACCOUNT_PLACEHOLDER, total = o.pricing.total;
    if (bar) { const bp = barionPayload(o); try { localStorage.setItem("geda_barion_payload", JSON.stringify(bp)); } catch (e) {} console.info("Barion payload (az éles fizetéshez backend kell):", bp); }
    const link = pp ? paypalLink(total) : "", mailLink = GedaMail.mailto("Rendelés: " + o.id, orderText(o));
    const statusText = mail.sent
      ? "A rendelést elküldtük Geri és Daninak, hamarosan jelentkezünk."
      : "Az automatikus e-mail küldés még nincs beállítva, ezért a rendelés még nem ért el hozzánk. Kérjük, küldd el e-mailben az alábbi gombbal.";
    Modal.open(`<div class="m-box"><div class="m-top"><h2>Köszönjük a rendelésed! 🎉</h2><button class="icon-btn" type="button" data-close aria-label="Bezárás">✕</button></div>
      <p class="msg ${mail.sent ? "" : "bad"}">${esc(statusText)}</p>
      <p class="lead" style="margin-top:14px">Rendelésszámod: <strong>${esc(o.id)}</strong>. A gyártást a fizetés beérkezése után indítjuk. Kérjük, őrizd meg a számot.</p>
      <h3 style="margin-top:16px">${pp ? "Fizetés PayPalon" : "Fizetés: " + payName(o)}</h3><dl>
      <dt>Kedvezményezett</dt><dd>${esc(BRAND_NAME)}</dd><dt>${pp ? "PayPal azonosító / link" : bar ? "Barion kedvezményezett" : "Számlaszám / azonosító"}</dt><dd>${esc(payId)}</dd>
      <dt>Összeg</dt><dd>${ft(total)}</dd><dt>Közlemény</dt><dd>${esc(o.id)}</dd></dl>
      <p class="muted">${pp ? "Küldd el a fenti összeget a megadott PayPal azonosítóra vagy linkre, a megjegyzésbe írd a rendelésszámot." : bar ? "A Barion fizetési linket e-mailben küldjük el a rendelés ellenőrzése után. Online fizetési oldal csak élesített Barion szerverkapcsolattal indítható." : "Utald át a fenti összeget a megadott számlaszámra, a közleménybe írd a rendelésszámot."}</p>
      <div class="cta-row">${link ? `<a class="btn pop" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Fizetés PayPalon</a>` : ""}${mail.sent ? "" : `<a class="btn pop" href="${esc(mailLink)}">Rendelés küldése e-mailben</a>`}
      <button class="btn" type="button" data-copy="order">Rendelésszám másolása</button><button class="btn alt" type="button" data-copy="pay">${pp ? "PayPal azonosító másolása" : "Fizetési azonosító másolása"}</button><button class="btn alt" type="button" data-close>Bezárás</button></div></div>`, { backdrop: false, label: "Rendelés visszaigazolása" });
    $("#modal .m-box").addEventListener("click", ev => {
      const b = ev.target.closest("[data-copy]"); if (!b) return;
      if (b.dataset.copy === "order") copyText(o.id, "Rendelésszám a vágólapon!"); else copyText(payId, "Fizetési azonosító a vágólapon!");
    });
  }

  /* ==========================================================================
     6) INDÍTÁS (az app.js hívja meg, miután a fejléc elkészült)
     ========================================================================== */
  function init() {
    items = load(); promo = loadPromo();
    document.body.insertAdjacentHTML("beforeend", `<div class="scrim" id="scrim"></div><aside id="drawer" role="dialog" aria-modal="true" aria-label="Kosár" inert><div class="d-head"><h2 style="font-size:1.6rem">Kosarad</h2><button class="icon-btn" id="closeCart" type="button" aria-label="Kosár bezárása">✕</button></div><div id="cartItems"></div><div class="d-foot"><div id="drawerSum"></div><a class="btn alt" href="kosar.html" style="text-align:center">Teljes kosár nézet</a><button class="btn" id="checkoutBtn" type="button" data-a="checkout">Fizetés</button></div></aside>`);
    $("#cartBtn").addEventListener("click", () => openDrawer(true));
    $("#closeCart").addEventListener("click", () => openDrawer(false));
    $("#scrim").addEventListener("click", () => openDrawer(false));
    document.addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      if (Modal.isOpen()) Modal.close(); else if ($("#drawer").classList.contains("open")) openDrawer(false);
    });
    const drawer = $("#drawer"), pg = $("#cartPage");
    drawer.addEventListener("click", onAction); drawer.addEventListener("keydown", onKey);
    if (pg) { pg.addEventListener("click", onAction); pg.addEventListener("keydown", onKey); }
    /* Ha egy másik fülön módosul a kosár, ez a fül is frissül. */
    document.addEventListener("click", e => {
      const x = e.target.closest("[data-cross]");
      if (x) { const p = PRODUCTS.find(q => q.id === x.dataset.cross); if (p) add({ id: p.id, size: p.sizes.includes("L") ? "L" : p.sizes[0], color: p.colors[0].name, note: "" }, x); return; }
      const b = e.target.closest("[data-copyid]"); if (!b) return; const id = b.dataset.copyid;
      (navigator.clipboard ? navigator.clipboard.writeText(id) : Promise.reject()).then(() => toast("Rendelésszám másolva: " + id, { type: "ok" })).catch(() => toast("Nem sikerült másolni, jelöld ki kézzel: " + id, { type: "err" }));
    });
    window.addEventListener("storage", e => { if (e.key === "geda_cart" || e.key === "geda_promo") { items = load(); promo = loadPromo(); render(); } });
    render();
  }
  return { add, init, open: openDrawer, pricing };
})();
