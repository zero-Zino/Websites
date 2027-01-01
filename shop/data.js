// The shop's content. A real shop would edit the pieces here, and connect the basket to its stock and orders.
// sizes: only for bracelets that are made in three lengths. worn: there is a photo of the piece on a person.
const PIECES = {
  trio: { name: "Trio necklace", kind: "necklace", price: 54, tall: true, worn: true, text: "Three fine chains that never tangle, because they share one clasp. A bar on the second, a small disc on the third.", made: "Gold-plated brass", size: "38, 44 and 50 cm", alt: "A gold necklace with three chains, a bar and a disc, on white marble", wornAlt: "The Trio necklace worn over a bright blue top" },
  drops: { name: "Turquoise drops", kind: "earrings", price: 24, worn: true, text: "Two round stones on a simple hook. No two pairs have the same veins.", made: "Turquoise, gold-plated hooks", size: "Stone 10 mm, drop 22 mm", alt: "Two round turquoise earrings on gold hooks, on white marble", wornAlt: "A turquoise earring worn, seen from the side" },
  arrow: { name: "Arrow bangles", kind: "bracelet", price: 36, text: "Four bangles to wear together or apart. One of them is an open arrow.", made: "Gold-plated brass", size: "Inside 62 mm, one size", alt: "Four gold bangles, one shaped like an arrow, on white marble" },
  tide: { name: "Tide necklace", kind: "necklace", price: 58, tall: true, worn: true, text: "Two chains, a row of tiny turquoise stones and five discs that catch the light when you move.", made: "Turquoise, gold-plated brass", size: "42 and 50 cm", alt: "A gold necklace with two chains, small turquoise stones and discs, on white marble", wornAlt: "The Tide necklace worn over a pale top" },
  navy: { name: "Anchor bracelet, navy", kind: "bracelet", price: 32, sizes: true, text: "A leather cord that goes round twice and closes with a small anchor.", made: "Leather, gold-plated steel", size: "Three lengths", alt: "A navy leather bracelet with a gold anchor, on white marble" },
  violet: { name: "Violet point", kind: "necklace", price: 29, text: "One cut amethyst on a long, light chain. It sits just below the collarbone.", made: "Amethyst, silver-plated brass", size: "60 cm, stone 32 mm", alt: "A purple pointed stone on a silver chain, on white marble" },
  tassel: { name: "Tassel bangles", kind: "bracelet", price: 42, worn: true, text: "Six bangles with two silk tassels. Loud in the best way.", made: "Gold-plated brass, silk, glass beads", size: "Inside 62 mm, one size", alt: "A stack of gold and beaded bangles with two tassels, on white marble", wornAlt: "A stack of bangles with tassels on a wrist" },
  lava: { name: "Lava stone bracelet", kind: "bracelet", price: 26, tall: true, sizes: true, text: "Rough black stones on a strong elastic, with one gold Buddha bead.", made: "Lava stone, gold-plated bead", size: "Three lengths", alt: "A bracelet of round black lava stones with one gold Buddha bead, on white marble" },
  night: { name: "Night sky earrings", kind: "earrings", price: 27, text: "Blue and violet under glass, a little different every time you look.", made: "Glass, silver-plated brass", size: "Stone 12 mm", alt: "Two round earrings in blue and violet glass, on white marble" },
  wine: { name: "Anchor bracelet, wine", kind: "bracelet", price: 32, sizes: true, worn: true, text: "A deep red leather cord that goes round twice and closes with a small gold anchor.", made: "Leather, gold-plated steel", size: "Three lengths", alt: "A dark red leather bracelet with a gold anchor, on white marble", wornAlt: "The Anchor bracelet in wine on a wrist" },
  ribbon: { name: "Ribbon choker", kind: "necklace", price: 19, text: "A flat black band and nothing else. Goes with everything you own.", made: "Leather, gold-plated clasp", size: "32 cm, plus 6 cm of chain", alt: "A flat black leather choker, on white marble" },
  black: { name: "Anchor bracelet, black", kind: "bracelet", price: 32, sizes: true, text: "Black cord with a silver anchor, for people who don’t wear gold.", made: "Leather, steel", size: "Three lengths", alt: "A black leather bracelet with a silver anchor, on white marble" },
};
const SIZES = { S: "up to 15 cm", M: "15 to 17 cm", L: "17 to 19 cm" };
const DELIVERY = 4, FREE_FROM = 60, GIFT = 3, MAX = 9;

const el = (tag, props = {}, ...children) => { const e = Object.assign(document.createElement(tag), props); e.append(...children); return e; };
const $ = (id) => document.getElementById(id);
const photo = (name, alt, width = 900, height = 880) => el("img", { src: `photos/${name}.webp`, alt, width, height });

// The basket is kept on this device only. Anything unknown in it is ignored.
const KEY = "tessaly-basket";
function load() {
  let raw; try { raw = JSON.parse(localStorage.getItem(KEY)); } catch { return []; }
  if (!Array.isArray(raw)) return [];
  return raw.filter((l) => l && Object.hasOwn(PIECES, l.id) && Number.isInteger(l.count) && l.count >= 1 && l.count <= MAX && (PIECES[l.id].sizes ? Object.hasOwn(SIZES, l.size) : !l.size)).map(({ id, size, count }) => ({ id, size: size || "", count }));
}
let basket = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(basket)); } catch { /* private window: the basket lasts until the page closes */ } drawBasket(); document.dispatchEvent(new Event("basket")); }
function add(id, size = "", show = true) {
  const line = basket.find((l) => l.id === id && l.size === size);
  if (line) line.count = Math.min(MAX, line.count + 1); else basket.push({ id, size, count: 1 });
  save(); if (show) openBasket();
}
function change(line, count) { if (count < 1) basket = basket.filter((l) => l !== line); else line.count = Math.min(MAX, count); save(); }
function sums(gift = false) {
  const pieces = basket.reduce((n, l) => n + l.count * PIECES[l.id].price, 0), delivery = !pieces || pieces >= FREE_FROM ? 0 : DELIVERY;
  return { pieces, delivery, gift: gift ? GIFT : 0, total: pieces + delivery + (gift ? GIFT : 0), count: basket.reduce((n, l) => n + l.count, 0) };
}

const drawer = el("dialog", { className: "drawer", id: "drawer" }); drawer.setAttribute("aria-labelledby", "drawer-title");
function lineRow(l, editable) {
  const p = PIECES[l.id], name = `${p.name}${l.size ? `, ${l.size}` : ""}`;
  const row = el("li", {}, photo(l.id, ""), el("div", {}, el("b", { textContent: p.name }), el("span", { textContent: l.size ? `Size ${l.size}` : p.size })), el("strong", { textContent: `£${p.price * l.count}` }));
  if (editable) {
    const less = el("button", { type: "button", textContent: "−", onclick: () => edit(l, -1, "less") }), more = el("button", { type: "button", textContent: "+", disabled: l.count >= MAX, onclick: () => edit(l, 1, "more") });
    less.setAttribute("aria-label", l.count === 1 ? `Remove ${name}` : `One less: ${name}`); more.setAttribute("aria-label", `One more: ${name}`);
    less.dataset.key = `${l.id}${l.size}less`; more.dataset.key = `${l.id}${l.size}more`;
    row.append(el("div", { className: "count" }, less, el("span", { textContent: l.count }), more));
  } else if (l.count > 1) row.querySelector("span").textContent += `, ${l.count} pieces`;
  return row;
}
function edit(l, by, which) { const k = `${l.id}${l.size}${which}`; change(l, l.count + by); (drawer.querySelector(`[data-key="${k}"]:not(:disabled)`) || $("drawer-title")).focus(); }
function drawBasket() {
  const s = sums(), b = $("basket"); if (b) { b.querySelector("span").textContent = s.count; b.setAttribute("aria-label", `Basket, ${s.count} ${s.count === 1 ? "piece" : "pieces"}`); }
  const close = el("button", { type: "button", className: "close", textContent: "Close", onclick: () => drawer.close() });
  const top = el("div", { className: "drawer-top" }, el("h2", { id: "drawer-title", tabIndex: -1, textContent: "Your basket" }), close);
  if (!basket.length) return drawer.replaceChildren(top, el("p", { textContent: "There is nothing in it yet." }), el("a", { className: "btn", href: "index.html#shop", textContent: "See all the pieces", onclick: () => drawer.close() }));
  const left = FREE_FROM - s.pieces, bar = el("i"); bar.style.width = `${Math.min(100, (s.pieces / FREE_FROM) * 100)}%`;
  drawer.replaceChildren(top, el("div", { className: "free" }, el("p", { textContent: left > 0 ? `£${left} more and delivery is free.` : "Delivery is free." }), el("div", { className: "meter" }, bar)), el("ul", { className: "lines" }, ...basket.map((l) => lineRow(l, true))), el("dl", {}, el("div", {}, el("dt", { textContent: "Pieces" }), el("dd", { textContent: `£${s.pieces}` })), el("div", {}, el("dt", { textContent: "Delivery" }), el("dd", { textContent: s.delivery ? `£${s.delivery}` : "Free" })), el("div", { className: "total" }, el("dt", { textContent: "Total" }), el("dd", { textContent: `£${s.total}` }))), el("a", { className: "btn", href: "checkout.html", textContent: "Go to delivery" }));
}
function openBasket() { if (!drawer.open) drawer.showModal(); $("drawer-title").focus(); }
drawer.addEventListener("click", (e) => { if (e.target === drawer) drawer.close(); });
document.body.append(drawer); drawBasket();
if ($("basket")) $("basket").onclick = openBasket;
addEventListener("storage", (e) => { if (e.key === KEY) { basket = load(); drawBasket(); document.dispatchEvent(new Event("basket")); } });
