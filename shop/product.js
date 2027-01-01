const asked = new URLSearchParams(location.search).get("piece"), id = Object.hasOwn(PIECES, asked) ? asked : "trio", p = PIECES[id];
document.title = `${p.name}, Tessaly Row`;
let size = "";
const button = el("button", { type: "button", className: "btn", textContent: `Add to basket, £${p.price}` }), error = el("p", { className: "error", id: "size-error" }); error.setAttribute("role", "alert");
const info = el("div", { className: "info" }, el("h1", { textContent: p.name }), el("p", { className: "price", textContent: `£${p.price}` }), el("p", { className: "text", textContent: p.text }));
if (p.sizes) {
  const radios = {};
  const choose = (s) => { size = s; radios[s].checked = true; error.textContent = ""; };
  const row = el("div", { className: "sizes" }, ...Object.entries(SIZES).map(([s, t]) => { radios[s] = el("input", { type: "radio", name: "size", value: s, onchange: () => choose(s) }); return el("label", {}, radios[s], el("b", { textContent: s }), el("span", { textContent: t })); }));
  const range = el("input", { type: "range", id: "wrist", min: 13, max: 19, step: 0.5, value: 16 }), said = el("output", { htmlFor: "wrist", textContent: "Move the line to your wrist size." });
  range.oninput = () => { const w = +range.value, s = w <= 15 ? "S" : w <= 17 ? "M" : "L"; choose(s); said.textContent = `${w} cm: size ${s} fits you.`; range.setAttribute("aria-valuetext", said.textContent); };
  info.append(el("fieldset", {}, el("legend", { textContent: "Your size" }), row, error), el("div", { className: "wrist" }, el("label", { htmlFor: "wrist", textContent: "Not sure? Measure around your wrist" }), range, said));
}
button.onclick = () => { if (p.sizes && !size) { error.textContent = "Choose a size first."; document.querySelector("[name=size]").focus(); return; } add(id, size); };
info.append(button, el("dl", {}, ...[["Made of", p.made], ["Size", p.sizes ? Object.entries(SIZES).map(([s, t]) => `${s} ${t}`).join(", ") : p.size], ["Delivery", "Two to three working days. Free from £60."], ["Returns", "Within 30 days"]].map(([a, b]) => el("div", {}, el("dt", { textContent: a }), el("dd", { textContent: b })))));
const pics = el("div", { className: "pics" }, photo(id, p.alt), ...(p.worn ? [photo(`${id}-worn`, p.wornAlt)] : []));
if (p.worn) { pics.tabIndex = 0; pics.setAttribute("role", "group"); pics.setAttribute("aria-label", "Photos"); } // on a phone, the photos slide sideways
$("piece").replaceChildren(pics, info);

// Three others: first another kind, so that they can be worn together
const others = Object.entries(PIECES).filter(([k]) => k !== id).sort(([, a], [, b]) => (a.kind === p.kind) - (b.kind === p.kind) || (b.worn === true) - (a.worn === true)).slice(0, 3);
$("slab").append(...others.map(([k, o]) => el("li", {}, el("a", { href: `product.html?piece=${k}` }, photo(k, o.alt), el("span", { className: "what" }, el("b", { textContent: o.name }), ` £${o.price}`)))));
