const KINDS = { all: "Everything", necklace: "Necklaces", earrings: "Earrings", bracelet: "Bracelets" };
let kind = "all", worn = false;
function tile([id, p]) {
  const shown = worn ? `${id}-worn` : id;
  const link = el("a", { href: `product.html?piece=${id}` }, photo(shown, worn ? p.wornAlt : p.alt), el("span", { className: "what" }, el("b", { textContent: p.name }), ` £${p.price}`));
  if (!worn && p.worn) { const over = photo(`${id}-worn`, ""); over.className = "over"; over.loading = "lazy"; link.prepend(over); }
  const plus = p.sizes ? el("a", { className: "plus", href: `product.html?piece=${id}`, textContent: "Choose size" }) : el("button", { type: "button", className: "plus", textContent: "Add", onclick: () => add(id) });
  plus.setAttribute("aria-label", p.sizes ? `Choose size: ${p.name}` : `Add ${p.name} to the basket`);
  return el("li", { className: !worn && p.tall ? "tall" : "" }, link, plus);
}
function draw() {
  const list = Object.entries(PIECES).filter(([, p]) => (kind === "all" || p.kind === kind) && (!worn || p.worn));
  $("slab").className = `slab${worn ? " on" : ""}`;
  const whole = kind === "all" && !worn;
  $("slab").replaceChildren(...list.map(tile), ...(whole ? [el("li", { className: "note" }, el("p", { textContent: "Free delivery from £60. Pay when it arrives." }))] : []));
  $("found").textContent = worn ? `${list.length} ${list.length === 1 ? "piece" : "pieces"} photographed on a person` : whole ? "" : `${list.length} pieces`;
  $("table").setAttribute("aria-pressed", String(!worn)); $("worn").setAttribute("aria-pressed", String(worn));
  for (const b of $("kinds").children) b.setAttribute("aria-pressed", String(b.dataset.kind === kind));
}
for (const [k, name] of Object.entries(KINDS)) { const b = el("button", { type: "button", textContent: name, onclick: () => { kind = k; draw(); } }); b.dataset.kind = k; $("kinds").append(b); }
$("table").onclick = () => { worn = false; draw(); }; $("worn").onclick = () => { worn = true; draw(); };
draw();

const pair = ["tide", "drops"];
$("pair").append(...pair.map((id) => el("li", {}, el("a", { href: `product.html?piece=${id}` }, photo(id, ""), el("b", { textContent: PIECES[id].name }), el("span", { textContent: `£${PIECES[id].price}` })))));
$("both").textContent = `Add both for £${pair.reduce((n, id) => n + PIECES[id].price, 0)}`;
$("both").onclick = () => { for (const id of pair) add(id, "", false); openBasket(); };
