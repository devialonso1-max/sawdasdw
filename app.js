/* GeDa Studio – közös felület: téma, fejléc/lábléc, toast értesítések, ablakok, katalógus,
   mérettáblázat, webshop szűrők, szavazások, űrlapok.
   BETÖLTÉSI SORREND (minden HTML-ben): products.js → app.js → cart.js */
"use strict";

/* ==========================================================================
   1) SZERKESZTHETŐ TARTALMAK (menü, közösségi linkek, szavazások, hírek, GYIK)
   ========================================================================== */
const NAV_LINKS = [["index.html", "Főoldal"], ["webshop.html", "Webshop"], ["kozosseg.html", "Közösség"], ["kapcsolat.html", "Kapcsolat"]];

/* IDE ÍRD BE A VALÓS KÖZÖSSÉGI OLDALAK LINKJEIT (név, megjelenő felirat, link, emoji): */
const SOCIALS = [
  ["TikTok", "@gedastudio", "https://www.tiktok.com/@gedastudio", "🎵"],
  ["Instagram", "@gedastudio", "https://www.instagram.com/gedastudio", "📸"],
  ["Facebook", "GeDa Studio", "https://www.facebook.com/gedastudio", "👍"],
  ["YouTube", "GeDa Studio csatorna", "https://www.youtube.com/@gedastudio", "▶️"],
  ["Discord", "GeDa Közösség", "https://discord.gg/gedastudio", "💬"]
];

/* Szavazások: [opció szövege, kezdő szavazatszám]. FIGYELEM: a leadott szavazatot a látogató
   a saját böngészőjében tárolja (nincs szerver), tehát a százalékok bemutató jellegűek. */
const POLLS = [
  { id: "s1", q: "Melyik legyen a következő pólószöveg?", opts: [["„Nem alszom, csak töltök”", 41], ["„Jövő héten már jó leszek”", 67], ["„Elnézést, ez tényleg én vagyok”", 29]] },
  { id: "s2", q: "Milyen színű legyen az új párnakollekció?", opts: [["Neonsárga", 34], ["Éjkék", 52], ["Pasztellrózsaszín", 18]] },
  { id: "s3", q: "Mi kerüljön a következő bögrére?", opts: [["„Kávé: a felnőttek tejesüvege”", 38], ["„Ma nem vagyok elérhető”", 61], ["Szerintem ne legyen bögre", 9]] },
  { id: "s4", q: "Geri vs. Dani: ki írja a hülyébb pólószöveget?", opts: [["Geri", 48], ["Dani", 51], ["Mindketten egyformán hülyék", 77]] }
];

/* Akciók és hírek. A {BUNDLE} helyére a cart.js-ben beállított csomagkedvezmény összege kerül. */
const NEWS = [
  { tag: "Akció", title: "Póló + párna csomag: {BUNDLE} kedvezmény", text: "Tegyél a kosárba egy tetszőleges pólót és egy párnát, a kosár pedig automatikusan levon {BUNDLE}-ot minden póló–párna párra. Kódot sem kell beírnod." },
  { tag: "Szezon", title: "Téli ajándékszezon: egyedi párna karácsonyra", text: "A prémium egyedi képes párnák rendelését december 12-ig fogadjuk, hogy időben megérkezzen a fa alá." },
  { tag: "Hír", title: "Új kollekció érkezik: a „Hétfő” széria", text: "Geri és Dani műhelyében készülnek az új hétfős szövegek. Szavazz fent, melyik kerüljön nyomdába!" },
  { tag: "Archívum", title: "Elutasított ötletek archívuma", text: "Ezek nem kerültek pólóra: „Mosógép: az első szerelmem”, „Ma még nem, holnap sem” és „Adóbevallás: a béke szigete”. Maradjanak is így." },
  { tag: "Hír", title: "Közösségi szövegötlet nyert", text: "Az egyik beküldött ötletből póló lesz. Ha neked is van egy hülye jó szövegötleted, küldd be a főoldalon." }
];

const FAQS = [
  ["Milyen méretekben kaphatók a pólók?", "S, M, L, XL és XXL méretben. Ha két méret között vagy, válaszd a nagyobbat: a pólóink alap szabásúak, pamutból készülnek."],
  ["Hogyan választom ki a jó méretet?", "Minden terméknél van „Mérettáblázat” gomb. Add meg a mellkas körméretedet, és megmondjuk, melyik méretet válaszd. Párnáknál méretarányos összehasonlítást is találsz."],
  ["Hogyan mossam a termékeket?", "Kifordítva, maximum 30 °C-on, vasalás nélkül a nyomaton. Szárítógépet kerüld, így a minta évekig tartani fog."],
  ["Milyen képet küldhetek az egyedi nyomtatáshoz?", "Legalább 1500×1500 pixeles JPG vagy PNG a jó. A kosárba tétel előtt add meg a kép linkjét (Drive, Dropbox) vagy írd le az ötleted. Jogsértő vagy sértő tartalmat nem nyomtatunk."],
  ["Van kuponkód vagy csomagkedvezmény?", "A csomagkedvezmény automatikus: ha pólót és párnát is teszel a kosárba, a kosár levonja a kedvezményt. Kuponkódot a kosárban, a „Kuponkód” mezőben tudsz beváltani."],
  ["Mennyi a szállítási idő és díj?", "Sorozatgyártott termékek: 3–5 munkanap, egyedi képesek: 7–10 munkanap. A szállítás jelenleg ingyenes Magyarország egész területére."],
  ["Hogyan fizethetek?", "PayPallal vagy bankkártyával, a fizetési módot a pénztárnál választod ki. A rendelés után megkapod a fizetési adatokat és a rendelésszámot. A fizetés beérkezése után indítjuk a gyártást."]
];

/* ==========================================================================
   2) SEGÉDFÜGGVÉNYEK
   ========================================================================== */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* Minden dinamikus szöveget ezen keresztül írunk HTML-be (XSS ellen). */
const esc = s => String(s ?? "").replace(/[&<>"'`]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" }[c]));
/* Magyar ezres tagolás minden összegnél (a böngésző hu-HU formátuma a 4 jegyű számokat nem tagolja). */
const ft = n => { const v = Math.round(Number(n) || 0); return (v < 0 ? "−" : "") + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0") + "\u00A0Ft"; };
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* privát mód / tele a tár: nem baj */ } }
};
const norm = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const domId = s => String(s).replace(/[^\w-]/g, "_");
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const rateLeft = (key, ms) => Math.max(0, ms - (Date.now() - Number(store.get("geda_rl_" + key, 0))));
const rateMark = key => store.set("geda_rl_" + key, Date.now());
function syncLock() { const d = $("#drawer"); document.body.classList.toggle("lock", $("#modal").classList.contains("show") || !!(d && d.classList.contains("open"))); }

/* ==========================================================================
   3) TOAST ÉRTESÍTÉSEK (a natív alert()/confirm() helyett)
   toast("Szöveg", { type: "ok" | "err" | "info", ms: 3000, action: { label: "Visszavonás", fn: () => {} } })
   A szöveg textContent-tel kerül ki, így semmilyen HTML nem futhat le benne.
   ========================================================================== */
function toast(text, opts = {}) {
  const box = $("#toasts"); if (!box) return;
  const { type = "info", action = null, ms = action ? 6000 : 2800 } = opts;
  const el = document.createElement("div"); el.className = "toast " + type;
  const span = document.createElement("span"); span.textContent = text; el.appendChild(span);
  const close = () => { if (!el.isConnected) return; el.classList.add("out"); setTimeout(() => el.remove(), 260); };
  if (action) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = action.label;
    b.addEventListener("click", () => { close(); action.fn(); }); el.appendChild(b);
  }
  box.appendChild(el);
  while (box.children.length > 3) box.firstElementChild.remove();
  setTimeout(close, ms);
}

/* Vágólapra másolás (régi böngészők és http oldalak ellen is). */
async function copyText(text, okMsg = "Vágólapra másolva!") {
  try {
    if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
    else {
      const t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;top:0;opacity:0";
      document.body.appendChild(t); t.select(); const ok = document.execCommand("copy"); t.remove(); if (!ok) throw new Error("copy");
    }
    toast(okMsg, { type: "ok" });
  } catch (e) { toast("Nem sikerült másolni, jelöld ki és másold ki kézzel: " + text, { type: "err", ms: 7000 }); }
}

/* ==========================================================================
   4) VILÁGOS / SÖTÉT MÓD
   ========================================================================== */
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  const b = $("#themeBtn");
  if (b) { b.textContent = t === "dark" ? "☀️" : "🌙"; b.setAttribute("aria-label", t === "dark" ? "Váltás világos módra" : "Váltás sötét módra"); b.setAttribute("aria-pressed", String(t === "dark")); }
}
const systemTheme = () => matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
(() => { const saved = store.get("geda_theme", null); applyTheme(saved === "dark" || saved === "light" ? saved : systemTheme()); })();
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", e => { if (!store.get("geda_theme", null)) applyTheme(e.matches ? "dark" : "light"); });

/* ==========================================================================
   5) FELUGRÓ ABLAK (checkout, mérettáblázat)
   ========================================================================== */
const Modal = (() => {
  let last = null, backdropClose = true;
  const el = () => $("#modal");
  const isOpen = () => el().classList.contains("show");
  function open(html, o = {}) {
    const m = el(); last = document.activeElement; backdropClose = o.backdrop !== false;
    m.innerHTML = html; m.setAttribute("aria-label", o.label || "Ablak");
    m.classList.add("show"); m.inert = false; syncLock();
    const first = $("[data-autofocus]", m) || $("input,select,textarea,button,a[href]", m);
    if (first) first.focus({ preventScroll: true });
  }
  function close() {
    const m = el(); if (!isOpen()) return;
    m.classList.remove("show"); m.inert = true; m.innerHTML = ""; syncLock();
    if (last && last.isConnected) last.focus({ preventScroll: true }); last = null;
  }
  function init() {
    const m = el(); m.inert = true;
    m.addEventListener("mousedown", e => { if (e.target === m && backdropClose) close(); });
    m.addEventListener("click", e => { if (e.target.closest("[data-close]")) close(); });
    m.addEventListener("keydown", e => {
      if (e.key !== "Tab") return;
      const f = $$("a[href],button:not([disabled]),input:not([disabled]),select,textarea", m).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
  }
  return { open, close, isOpen, init };
})();

/* ==========================================================================
   6) FEJLÉC, LÁBLÉC, ÉRTESÍTÉS- ÉS ABLAKTARTÓ (minden oldalon ugyanaz)
   ========================================================================== */
function buildLayout() {
  const page = location.pathname.split("/").pop() || "index.html";
  const links = NAV_LINKS.map(([h, t]) => `<a href="${esc(h)}"${h === page ? ' class="on" aria-current="page"' : ""}>${esc(t)}</a>`).join("");
  document.body.insertAdjacentHTML("afterbegin", `<a class="skip" href="#main">Ugrás a tartalomhoz</a><header class="top"><div class="wrap bar"><a class="logo" href="index.html" aria-label="GD STUDIO – főoldal"><img src="logo.png" alt="GD STUDIO logó" width="48" height="48" onerror="if(!this.dataset.t){this.dataset.t=1;this.src='logo.jpg'}else{this.onerror=null;this.src='data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 48 48%27%3E%3Ccircle cx=%2724%27 cy=%2724%27 r=%2723%27 fill=%27%23000%27 stroke=%27%23f5c451%27 stroke-width=%272%27/%3E%3Ctext x=%2724%27 y=%2730%27 text-anchor=%27middle%27 font-size=%2716%27 font-weight=%27800%27 fill=%27%23f5c451%27 font-family=%27sans-serif%27%3EGD%3C/text%3E%3C/svg%3E'}"><span>GeDa Studio</span></a><nav id="nav" aria-label="Főmenü">${links}</nav><button class="icon-btn" id="themeBtn" type="button"></button><button class="icon-btn" id="cartBtn" type="button" aria-haspopup="dialog" aria-controls="drawer" aria-label="Kosár megnyitása">🛒<span id="cartCount">0</span></button><button class="icon-btn burger" id="burger" type="button" aria-controls="nav" aria-expanded="false" aria-label="Menü">☰</button></div></header>`);
  document.body.insertAdjacentHTML("beforeend", `<footer><div class="wrap"><div><strong>GeDa Studio</strong><p class="muted">Geri &amp; Dani műhelye. Hülye szövegek, prémium minőség.</p></div><div class="muted">${SOCIALS.map(s => `<a href="${esc(s[2])}" target="_blank" rel="noopener noreferrer">${esc(s[0])}</a>`).join(" · ")}<p>© ${new Date().getFullYear()} GeDa Studio. Minden jog fenntartva.</p></div></div></footer><div id="toasts" aria-live="polite"></div><div id="modal" role="dialog" aria-modal="true" aria-label="Ablak"></div>`);
  applyTheme(document.documentElement.dataset.theme);
  $("#themeBtn").addEventListener("click", () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; store.set("geda_theme", t); applyTheme(t); });
  const nav = $("#nav"), burger = $("#burger");
  burger.addEventListener("click", () => { const o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", String(o)); });
  $$("#nav a").forEach(a => a.addEventListener("click", () => { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }));
}

/* ==========================================================================
   7) TERMÉKKÁRTYÁK
   ========================================================================== */
/* Termékminta SVG-ként (nem kell hozzá külső kép). A szöveg a products.js "quote" mezőjéből jön. */
function art(p, hex) {
  if (p.imageUrl) return `<img class="art" src="${esc(p.imageUrl)}" alt="${esc(p.name)}" loading="lazy">`;
  const h = /^#[0-9a-f]{6}$/i.test(hex) ? hex : "#f5f5f0";
  const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
  const fg = (r * 299 + g * 587 + b * 114) / 1000 > 140 ? "#111" : "#fff";
  const pillowShape = p.shape === "pillow";
  const lines = String(p.quote || p.name).toUpperCase().split("|");
  const longest = Math.max(...lines.map(l => l.length), 1);
  const fs = Math.max(7, Math.min(14, (pillowShape ? 150 : 108) / (longest * 0.68))), lh = fs * 1.4;
  const y0 = 100 - ((lines.length - 1) * lh) / 2 + fs * 0.35;
  const shape = pillowShape
    ? `<rect x="14" y="14" width="172" height="162" rx="30" fill="${h}" stroke="currentColor" stroke-width="3"/>`
    : `<path d="M62 14Q100 34 138 14L178 30L198 70L168 84L160 72V182H40V72L32 84L2 70L22 30Z" fill="${h}" stroke="currentColor" stroke-width="3"/>`;
  const txt = lines.map((l, i) => `<text x="100" y="${(y0 + i * lh).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" font-weight="800" font-family="Bricolage Grotesque,DM Sans,sans-serif" fill="${fg}">${esc(l)}</text>`).join("");
  return `<svg class="art" viewBox="0 0 200 190" role="img" aria-label="${esc(p.name)}">${shape}${txt}</svg>`;
}

function productCard(p) {
  const PRINT_CHECK = p.allowsCustomImage ? `<ul class="print-check" aria-label="Nyomtatási minőség ellenőrzőlista"><li>Legalább 1500×1500 px méretű, éles kép.</li><li>JPG vagy PNG fájl, ne képernyőkép.</li><li>A fontos rész ne a kép szélén legyen.</li></ul>` : "";
  const colors = p.colors && p.colors.length ? p.colors : [{ name: "Alap", hex: "#f5f5f0" }];
  const sid = domId(p.id), single = p.sizes.length === 1, pillowKind = p.shape === "pillow";
  const sizeOpts = (single ? "" : `<option value="" selected disabled>Válassz…</option>`) + p.sizes.map(s => `<option value="${esc(s)}"${single ? " selected" : ""}>${esc(s)}</option>`).join("");
  const RISK = p.risk || ["Enyhe cinkosság", "Közepes pimaszság", "Magas önirónia", "Életveszélyesen igaz"][[...String(p.id)].reduce((t, ch) => t + ch.charCodeAt(0), 0) % 4];
  const PLACE = p.allowsCustomImage ? `<label for="pl-${sid}">Elhelyezés</label><select id="pl-${sid}" class="place"><option>Előlapra középre</option><option>Nagy minta</option><option>Kétoldalas</option></select>` : "";
  const note = p.allowsCustomImage ? `<label for="n-${sid}">Egyedi kép linkje vagy leírása</label><textarea id="n-${sid}" rows="2" maxlength="300" placeholder="pl. https://drive.google.com/... vagy: a kutyám napszemüvegben"></textarea>` : "";
  return `<article class="card" data-id="${esc(p.id)}">${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}<div class="art-box">${art(p, colors[0].hex)}</div><h3>${esc(p.name)}</h3><span class="risk">⚠️ Kockázati besorolás: ${esc(RISK)}</span><p class="muted">${esc(p.description)}</p>${note}${PLACE}${PRINT_CHECK}<div class="row"><div><label for="s-${sid}">${pillowKind ? "Párnaméret" : "Méret"}</label><select id="s-${sid}" class="size">${sizeOpts}</select></div><div><label for="c-${sid}">Szín</label><select id="c-${sid}" class="color">${colors.map(c => `<option value="${esc(c.hex)}">${esc(c.name)}</option>`).join("")}</select></div></div><button type="button" class="link-btn" data-a="copyq">💬 Sztori-szöveg másolása</button><button type="button" class="link-btn" data-a="guide">📏 ${pillowKind ? "Párnaméret segéd" : "Mérettáblázat"}</button><div class="row" style="align-items:center"><span class="price">${ft(p.priceHuf)}</span><button type="button" class="btn sm add" aria-label="Kosárba: ${esc(p.name)}">Kosárba</button></div></article>`;
}

/* Egy konténer, amit egyszer kötünk be eseménykezelőkkel, és bármikor újrarajzolható. */
function mountCatalog(el) {
  el.addEventListener("change", e => {
    if (!e.target.classList.contains("color")) return;
    const card = e.target.closest(".card[data-id]"); if (!card) return;
    const p = PRODUCTS.find(x => x.id === card.dataset.id); if (!p) return;
    $(".art-box", card).innerHTML = art(p, e.target.value);
  });
  el.addEventListener("click", e => {
    const card = e.target.closest(".card[data-id]"); if (!card) return;
    const p = PRODUCTS.find(x => x.id === card.dataset.id); if (!p) return;
    if (e.target.closest('[data-a="guide"]')) { openSizeGuide(p.shape === "pillow" ? "pillow" : "tee", card); return; }
    const btn = e.target.closest(".add"); if (!btn) return;
    const sizeEl = $(".size", card), colorEl = $(".color", card), noteEl = $("textarea", card);
    const note = noteEl ? noteEl.value.trim() : "";
    if (!sizeEl.value) { toast("Válassz méretet a kosárba tétel előtt!", { type: "err" }); sizeEl.classList.add("field-bad"); sizeEl.focus(); return; }
    sizeEl.classList.remove("field-bad");
    if (p.allowsCustomImage && note.length < 5) { toast("Add meg az egyedi kép linkjét vagy leírását!", { type: "err" }); noteEl.classList.add("field-bad"); noteEl.focus(); return; }
    if (noteEl) noteEl.classList.remove("field-bad");
    GedaCart.add({ id: p.id, size: sizeEl.value, color: colorEl.options[colorEl.selectedIndex].text, note: (p.allowsCustomImage ? "[" + $(".place", btn.closest(".card")).value + "] " : "") + note }, btn);
  });
  return {
    render(list, emptyHtml) { el.innerHTML = list.length ? list.map(productCard).join("") : (emptyHtml || `<p class="muted">Ebben a kategóriában még nincs termék, hamarosan jön!</p>`); },
    find(id) { return $$(".card[data-id]", el).find(c => c.dataset.id === id); }
  };
}

/* ==========================================================================
   8) MÉRETTÁBLÁZAT ÉS PÁRNAMÉRET SEGÉD
   ========================================================================== */
function recommendSize(v) {
  const rows = SIZE_GUIDE.tee.rows, i = rows.findIndex(r => v <= r.bodyMax), idx = i === -1 ? rows.length - 1 : i;
  return { row: rows[idx], next: rows[idx + 1] || null, over: i === -1, borderline: i !== -1 && !!rows[idx + 1] && rows[idx].bodyMax - v <= 2 };
}

function openSizeGuide(kind, card) {
  const G = SIZE_GUIDE; let tab = kind === "pillow" ? "pillow" : "tee";
  const pickBtn = size => (card && tab === kind) ? `<button class="btn sm alt" type="button" data-pick="${esc(size)}">Ezt kérem</button>` : "";

  const teeHtml = () => `<p class="muted">${esc(G.tee.note)}</p>
    <label for="sgChest">Mellkas körméreted (cm)</label>
    <input id="sgChest" type="number" inputmode="numeric" min="50" max="200" placeholder="pl. 98">
    <small class="muted">Mérd körbe a mellkasodat a legszélesebb ponton, a karod alatt.</small>
    <div id="sgResult" class="msg" role="status" hidden></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th scope="col">Méret</th><th scope="col">Testméret (mellkas)</th><th scope="col">Póló szélessége</th><th scope="col">Póló hossza</th><th scope="col">Ujjhossz</th>${card && tab === kind ? "<th></th>" : ""}</tr></thead><tbody>${G.tee.rows.map(r => `<tr data-size="${esc(r.size)}"><th scope="row">${esc(r.size)}</th><td>${r.bodyMin}–${r.bodyMax} cm</td><td>${r.width} cm</td><td>${r.length} cm</td><td>${r.sleeve} cm</td>${card && tab === kind ? `<td>${pickBtn(r.size)}</td>` : ""}</tr>`).join("")}</tbody></table></div>`;

  const pillowHtml = () => {
    const s = 3.4, padX = 16, gap = 26, items = G.pillow.items, maxCm = Math.max(...items.map(i => i.cm)), a4w = 21 * s, a4h = 29.7 * s;
    const H = Math.round(maxCm * s + 40); let x = padX;
    const sq = items.map(i => {
      const w = i.cm * s, y = H - 26 - w;
      const out = `<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="14" fill="var(--pop)" stroke="var(--border)" stroke-width="3"/><text x="${x + w / 2}" y="${y + w / 2 + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#0d1030">${esc(i.cm)}×${esc(i.cm)}</text><text x="${x + w / 2}" y="${H - 6}" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">${esc(i.size)}</text>`;
      x += w + gap; return out;
    }).join("");
    const a4 = `<rect x="${x}" y="${H - 26 - a4h}" width="${a4w}" height="${a4h}" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4"/><text x="${x + a4w / 2}" y="${H - 26 - a4h / 2 + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">A4 lap</text>`;
    const W = Math.round(x + a4w + padX);
    return `<p class="muted">${esc(G.pillow.note)}</p><div class="pillow-cmp"><svg viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="Párnaméretek méretarányos összehasonlítása egy A4-es laphoz képest">${sq}${a4}</svg></div><div class="sg-list">${items.map(i => `<div class="sg-item"><div><strong>${esc(i.size)}</strong><p>${esc(i.tip)}</p></div>${pickBtn(i.size)}</div>`).join("")}</div>`;
  };

  Modal.open(`<div class="m-box"><div class="m-top"><h2>Méret- és párnasegéd</h2><button class="icon-btn" type="button" data-close aria-label="Bezárás">✕</button></div><div class="tabs" style="margin:16px 0 8px"><button class="tab" type="button" data-k="tee">👕 Pólók</button><button class="tab" type="button" data-k="pillow">🛋️ Párnák</button></div><div id="sgBody"></div></div>`, { label: "Mérettáblázat és párnaméret segéd" });
  const box = $("#modal .m-box");
  const draw = () => {
    $$(".tab", box).forEach(b => { const on = b.dataset.k === tab; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    $("#sgBody", box).innerHTML = tab === "tee" ? teeHtml() : pillowHtml();
  };
  draw();
  box.addEventListener("click", e => {
    const t = e.target.closest(".tab[data-k]"); if (t) { tab = t.dataset.k; draw(); return; }
    const pk = e.target.closest("[data-pick]"); if (!pk || !card) return;
    const sel = $(".size", card), size = pk.dataset.pick;
    if ([...sel.options].some(o => o.value === size)) { sel.value = size; sel.classList.remove("field-bad"); Modal.close(); toast("Méret kiválasztva: " + size, { type: "ok" }); }
    else toast("Ez a méret ennél a terméknél nem elérhető.", { type: "err" });
  });
  box.addEventListener("input", e => {
    if (e.target.id !== "sgChest") return;
    const out = $("#sgResult", box), v = parseFloat(String(e.target.value).replace(",", "."));
    $$("#sgBody tbody tr", box).forEach(tr => tr.classList.remove("hit"));
    if (!Number.isFinite(v) || v < 50 || v > 200) { out.hidden = true; return; }
    const r = recommendSize(v);
    let text = `Neked a(z) ${r.row.size} méretet ajánljuk.`;
    if (r.borderline) text += ` Határeset: lazább viselethez a(z) ${r.next.size} is jó.`;
    if (r.over) text += " Ez a legnagyobb méretünk. Ha bizonytalan vagy, írj nekünk!";
    out.textContent = text; out.hidden = false;
    const tr = $$("#sgBody tbody tr", box).find(x => x.dataset.size === r.row.size); if (tr) tr.classList.add("hit");
  });
}

/* ==========================================================================
   9) WEBSHOP: fülek, kereső, rendezés, meglepetés darab
   ========================================================================== */
function initShop() {
  const tabEl = $("#tabs"), qEl = $("#q"), sortEl = $("#sort"), info = $("#resultInfo"), grid = $("#catalog");
  const cats = [["mind", "Mind"], ...Object.entries(CATEGORY_LABELS)];
  const catalog = mountCatalog(grid), state = { cat: "mind", q: "", sort: "default", mood: "" };
  let lastSurprise = "";
  const hay = new Map(PRODUCTS.map(p => [p.id, norm([p.name, p.description, String(p.quote || "").replace(/\|/g, " "), CATEGORY_LABELS[p.category] || "", p.badge].join(" "))]));
  const countOf = k => k === "mind" ? PRODUCTS.length : PRODUCTS.filter(p => p.category === k).length;
  tabEl.innerHTML = cats.map(([k, t]) => `<button class="tab" type="button" data-k="${esc(k)}">${esc(t)}<span class="cnt">${countOf(k)}</span></button>`).join("");

  /* Hangulat szerinti gyorsszűrők (a MOOD_TAGS a products.js-ben van). */
  const moodMatch = (p, id) => {
    const t = MOOD_TAGS.find(m => m.id === id); if (!t) return true;
    return (p.moods || []).includes(id) || (!!t.customOnly && !!p.allowsCustomImage) || (t.words || []).some(w => hay.get(p.id).includes(norm(w)));
  };
  const moodEl = document.createElement("div");
  moodEl.className = "chips"; moodEl.setAttribute("role", "group"); moodEl.setAttribute("aria-label", "Hangulat szerint");
  moodEl.innerHTML = [{ id: "", label: "Minden hangulat" }, ...MOOD_TAGS].map(t => `<button class="chip" type="button" data-m="${esc(t.id)}">${esc(t.label)}<span class="cnt">${t.id ? PRODUCTS.filter(p => moodMatch(p, t.id)).length : PRODUCTS.length}</span></button>`).join("");
  tabEl.insertAdjacentElement("afterend", moodEl);
  const moodSync = () => $$(".chip", moodEl).forEach(b => { const on = b.dataset.m === state.mood; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
  moodEl.addEventListener("click", e => { const b = e.target.closest(".chip"); if (b) { state.mood = b.dataset.m; render(); } });

  function visible() {
    const terms = norm(state.q).split(/\s+/).filter(Boolean);
    const list = PRODUCTS.filter(p => (state.cat === "mind" || p.category === state.cat) && terms.every(t => hay.get(p.id).includes(t)) && moodMatch(p, state.mood));
    if (state.sort === "price-asc") list.sort((a, b) => a.priceHuf - b.priceHuf);
    else if (state.sort === "price-desc") list.sort((a, b) => b.priceHuf - a.priceHuf);
    else if (state.sort === "name") list.sort((a, b) => a.name.localeCompare(b.name, "hu"));
    return list;
  }
  function render() {
    moodSync(); const list = visible(), q = state.q.trim();
    $$(".tab", tabEl).forEach(b => { const on = b.dataset.k === state.cat; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    const empty = `<div class="card empty"><h3>Nincs találat${q ? " erre: „" + esc(q) + "”" : ""}</h3><p class="muted">Próbálj másik szót, vagy nézd meg az összes terméket.</p><button type="button" class="btn sm" data-a="reset">Szűrők törlése</button></div>`;
    catalog.render(list, empty);
    info.textContent = list.length ? `${list.length} termék${q ? " erre: „" + q + "”" : ""}` : "";
  }
  /* A cím végi #hash frissítése (hiba esetén, pl. file:// megnyitásnál, csendben kihagyjuk). */
  const setHash = h => { try { history.replaceState(null, "", h ? "#" + h : location.href.split("#")[0]); } catch (e) { /* nem baj */ } };
  function setCat(k, updateHash) {
    state.cat = k; if (updateHash) setHash(k === "mind" ? "" : k); render();
  }
  function surprise() {
    const pool = PRODUCTS.filter(p => !p.allowsCustomImage);
    if (!pool.length) { toast("Most még nincs kiválasztható termék.", { type: "err" }); return; }
    const choices = pool.filter(p => p.id !== lastSurprise), p = (choices.length ? choices : pool)[Math.floor(Math.random() * (choices.length || pool.length))];
    lastSurprise = p.id; state.mood = ""; state.cat = "mind"; state.q = ""; qEl.value = ""; setHash(""); render();
    const card = catalog.find(p.id);
    if (card) { card.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" }); card.classList.add("pulse"); setTimeout(() => card.classList.remove("pulse"), 2200); }
    toast("🎲 Meglepetés darab: " + p.name, { type: "ok" });
  }
  const readHash = () => { const h = location.hash.slice(1); return h === "surprise" ? "surprise" : (cats.some(c => c[0] === h) ? h : "mind"); };

  tabEl.addEventListener("click", e => { const b = e.target.closest(".tab"); if (b) setCat(b.dataset.k, true); });
  qEl.addEventListener("input", debounce(() => { state.q = qEl.value; render(); }, 150));
  qEl.addEventListener("keydown", e => { if (e.key === "Escape" && qEl.value) { qEl.value = ""; state.q = ""; render(); } });
  sortEl.addEventListener("change", () => { state.sort = sortEl.value; render(); });
  $("#surprise").addEventListener("click", surprise);
  grid.addEventListener("click", e => { if (e.target.closest('[data-a="reset"]')) { state.q = ""; state.sort = "default"; state.mood = ""; qEl.value = ""; sortEl.value = "default"; setCat("mind", true); } });
  window.addEventListener("hashchange", () => { const h = readHash(); if (h === "surprise") surprise(); else setCat(h, false); });

  const start = readHash();
  if (start === "surprise") { setCat("mind", false); surprise(); } else setCat(start, false);
}

/* ==========================================================================
   10) SZAVAZÁSOK, HÍREK
   ========================================================================== */
function initPolls() {
  const el = $("#polls"), saved = store.get("geda_polls", {});
  const stateOf = poll => {
    const s = saved && saved[poll.id];
    const good = s && Array.isArray(s.counts) && s.counts.length === poll.opts.length && s.counts.every(n => Number.isFinite(n) && n >= 0) && Number.isInteger(s.voted) && s.voted >= 0 && s.voted < poll.opts.length;
    return good ? s : null;
  };
  const draw = (poll, animate) => {
    const st = stateOf(poll), counts = st ? st.counts : poll.opts.map(o => o[1]), total = counts.reduce((a, b) => a + b, 0) || 1;
    return `<div class="card" data-id="${esc(poll.id)}"><h3>${esc(poll.q)}</h3>${poll.opts.map((o, i) => {
      const pct = Math.round(counts[i] / total * 100);
      return `<button class="opt ${st && st.voted === i ? "mine" : ""}" type="button" data-i="${i}" ${st ? "disabled" : ""}><i class="fill" data-w="${pct}" style="width:${st && !animate ? pct : 0}%"></i><span>${esc(o[0])}<b>${st ? pct + "%" : ""}</b></span></button>`;
    }).join("")}<p class="muted">${st ? `Összesen ${total} szavazat. Köszi, hogy szavaztál!` : "Kattints, és megmutatjuk az eredményt."}</p></div>`;
  };
  el.innerHTML = POLLS.map(p => draw(p, false)).join("");
  /* Szavazás után megjelenő "Szöveg másolása storyhoz" gomb. */
  const addStory = () => $$(".card", el).forEach(c => { const poll = POLLS.find(p => p.id === c.dataset.id); if (poll && stateOf(poll) && !$("[data-story]", c)) c.insertAdjacentHTML("beforeend", `<button class="btn sm alt" type="button" data-story="${esc(poll.id)}" style="margin-top:10px">Szöveg másolása storyhoz</button>`); });
  addStory();
  el.addEventListener("click", e => { const b = e.target.closest("[data-story]"); if (!b) return; const poll = POLLS.find(p => p.id === b.dataset.story), st = poll && stateOf(poll); if (st) copyTxt("Szavaztam: " + poll.opts[st.voted][0] + " – " + poll.q + " #gdstudio", "Story-szöveg kimásolva!"); });
  el.addEventListener("click", e => {
    const b = e.target.closest(".opt"); if (!b || b.disabled) return;
    const card = b.closest(".card"), poll = POLLS.find(p => p.id === card.dataset.id), i = Number(b.dataset.i);
    if (!poll || stateOf(poll) || !(i >= 0 && i < poll.opts.length)) return;
    const counts = poll.opts.map(o => o[1]); counts[i]++;
    saved[poll.id] = { voted: i, counts }; store.set("geda_polls", saved);
    card.outerHTML = draw(poll, true);
    requestAnimationFrame(() => requestAnimationFrame(() => $$(".card", el).filter(c => c.dataset.id === poll.id).forEach(c => $$(".fill", c).forEach(f => { f.style.width = f.dataset.w + "%"; }))));
    toast("Szavazatodat rögzítettük!", { type: "ok" }); addStory();
  });
}
function initNews() {
  const bundle = typeof BUNDLE_DISCOUNT_HUF === "number" ? ft(BUNDLE_DISCOUNT_HUF) : "kedvezmény";
  const fill = s => esc(s).replace(/\{BUNDLE\}/g, esc(bundle));
  $("#news").innerHTML = NEWS.map(n => `<article class="card"><span class="badge" style="position:static;align-self:start">${esc(n.tag)}</span><h3>${fill(n.title)}</h3><p class="muted">${fill(n.text)}</p></article>`).join("");
}

/* ==========================================================================
   11) ŰRLAPOK: validálás, szövegötlet, kapcsolat
   ========================================================================== */
function validate(form, rules) {
  let ok = true;
  Object.entries(rules).forEach(([name, [test, message]]) => {
    const f = form.elements[name]; if (!f) return;
    const e = form.querySelector(`[data-err="${name}"]`), good = test(String(f.value).trim());
    if (e) e.textContent = good ? "" : message;
    f.classList.toggle("field-bad", !good); f.setAttribute("aria-invalid", String(!good));
    if (!good) ok = false;
  });
  return ok;
}
function setStatus(out, text, bad) { out.className = bad ? "msg bad" : "msg"; out.textContent = text; }

/* Üzenetküldés: EmailJS-sel (cart.js), ha az nincs beállítva, akkor e-mail program megnyitásával. */
async function deliver({ kind, name, email, message }, out, okText, failText) {
  const r = await GedaMail.sendMessage({ kind, name, email, message });
  if (r.sent) { setStatus(out, okText, false); toast(okText, { type: "ok", ms: 4500 }); return true; }
  const link = GedaMail.mailto(`${kind}: ${name || "névtelen"}`, `Név: ${name || "–"}\nE-mail: ${email || "–"}\n\n${message}`);
  const why = r.reason === "not-configured" ? "Az automatikus küldés még nincs beállítva." : "Az automatikus küldés most nem sikerült.";
  setStatus(out, `${why} ${failText}`, true);
  toast("Az üzeneted még nem ment el.", { type: "err", ms: 9000, action: { label: "Küldés e-mailben", fn: () => { location.href = link; } } });
  return false;
}

function initIdeas() {
  const f = $("#ideaForm"), out = $("#ideaMsg"), cnt = $("#ideaCount"), ta = f.elements.idea;
  const upd = () => { if (cnt) cnt.textContent = ta.value.length + " / 140"; };
  ta.addEventListener("input", upd); upd();
  f.addEventListener("submit", async e => {
    e.preventDefault();
    if (f.elements.website && f.elements.website.value) return; /* rejtett csapdamező: robotok */
    const good = validate(f, { idea: [v => v.length >= 10 && v.length <= 140, "A szövegötlet 10 és 140 karakter között legyen."], name: [v => v.length <= 40, "A név legfeljebb 40 karakter lehet."] });
    if (!good) { setStatus(out, "Javítsd a pirossal jelölt mezőket.", true); return; }
    const wait = rateLeft("idea", 15000);
    if (wait) { toast(`Lassan a testtel! ${Math.ceil(wait / 1000)} mp múlva küldheted a következőt.`, { type: "err" }); return; }
    const btn = $("button[type=submit]", f), idea = ta.value.trim(), name = f.elements.name.value.trim();
    btn.disabled = true;
    const ok = await deliver({ kind: "Szövegötlet", name, email: "", message: "[" + f.elements.target.value + "] " + idea }, out, `Köszi${name ? ", " + name : ""}! Az ötleted megérkezett, Geri és Dani el fogják olvasni.`, "Használd a „Küldés e-mailben” gombot, vagy írj nekünk közvetlenül.");
    btn.disabled = false;
    if (ok) { rateMark("idea"); const list = store.get("geda_ideas", []); list.push({ idea, name, at: Date.now() }); store.set("geda_ideas", list.slice(-20)); f.reset(); upd(); }
  });
}

function initContact() {
  const f = $("#contactForm"), out = $("#contactMsg");
  f.addEventListener("submit", async e => {
    e.preventDefault();
    if (f.elements.website && f.elements.website.value) return;
    const good = validate(f, { name: [v => v.length >= 2 && v.length <= 80, "Add meg a neved."], email: [isMail, "Adj meg érvényes e-mail címet."], message: [v => v.length >= 10 && v.length <= 2000, "Az üzenet 10 és 2000 karakter között legyen."] });
    if (!good) { setStatus(out, "Néhány mező hibás, nézd át őket.", true); return; }
    const wait = rateLeft("contact", 15000);
    if (wait) { toast(`Egy pillanat! ${Math.ceil(wait / 1000)} mp múlva küldheted újra.`, { type: "err" }); return; }
    const btn = $("button[type=submit]", f); btn.disabled = true;
    const ok = await deliver({ kind: "Üzenet a weboldalról", name: f.elements.name.value.trim(), email: f.elements.email.value.trim(), message: f.elements.message.value.trim() }, out, "Köszönjük az üzeneted! Hamarosan válaszolunk.", "Használd a „Küldés e-mailben” gombot, vagy írj nekünk közvetlenül.");
    btn.disabled = false;
    if (ok) { rateMark("contact"); f.reset(); }
  });
}

function initSocials() {
  $("#socials").innerHTML = SOCIALS.map(s => `<a class="card social" href="${esc(s[2])}" target="_blank" rel="noopener noreferrer"><span style="font-size:2rem" aria-hidden="true">${esc(s[3])}</span>${esc(s[0])}<small>${esc(s[1])}</small></a>`).join("");
  $("#faq").innerHTML = FAQS.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
}

function initHome() {
  mountCatalog($("#featured")).render(FEATURED_IDS.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean));
  initIdeas();
}

/* ==========================================================================
   12) INDÍTÁS
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const run = fn => { try { fn(); } catch (err) { console.error("[GeDa Studio]", err); } };
  buildLayout(); Modal.init(); run(() => GedaCart.init());
  if ($("#featured")) run(initHome);
  if ($("#tabs")) run(initShop);
  if ($("#polls")) { run(initPolls); run(initNews); }
  if ($("#socials")) { run(initSocials); run(initContact); }
});


/* ===== Közös segédek: másolás, poén-generátor, vissza a tetejére ===== */
function copyTxt(t, ok) {
  (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast(ok, { type: "ok" })).catch(() => toast("Nem sikerült másolni, jelöld ki kézzel.", { type: "err" }));
}
document.addEventListener("click", e => {
  const q = e.target.closest('[data-a="copyq"]'); if (!q) return;
  const p = PRODUCTS.find(x => x.id === q.closest(".card").dataset.id);
  if (p) copyTxt(String(p.quote || p.name).split("|").join(" ") + " – GeDa Studio #gdstudio", "Sztori-szöveg kimásolva!");
});
(function initJoke() {
  const b = document.getElementById("jokeBtn"), out = document.getElementById("jokeOut"), cp = document.getElementById("jokeCopy"); if (!b) return;
  const lines = PRODUCTS.filter(p => !p.allowsCustomImage).map(p => String(p.quote || p.name).split("|").join(" "));
  let cur = "";
  b.addEventListener("click", () => { cur = lines[Math.floor(Math.random() * lines.length)]; out.textContent = "„" + cur + "”"; cp.hidden = false; });
  cp.addEventListener("click", () => copyTxt(cur + " – GeDa Studio #gdstudio", "A poén kimásolva!"));
})();
(function initToTop() {
  const t = document.createElement("button"); t.className = "to-top"; t.type = "button"; t.hidden = true; t.textContent = "↑ Vissza a tetejére";
  t.setAttribute("aria-label", "Vissza a tetejére"); document.body.appendChild(t);
  window.addEventListener("scroll", () => { t.hidden = window.scrollY < 600; }, { passive: true });
  t.addEventListener("click", () => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
})();
