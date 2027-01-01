function draw() {
  const ordered = !$("done").hidden; if (ordered) return;
  $("form").hidden = !basket.length; $("empty").hidden = !!basket.length;
  const s = sums($("gift").checked);
  $("lines").replaceChildren(...basket.map((l) => lineRow(l, false)));
  $("sums").replaceChildren(...[["Pieces", `£${s.pieces}`], ...(s.gift ? [["Gift box and card", `£${s.gift}`]] : []), ["Delivery", s.delivery ? `£${s.delivery}` : "Free"], ["To pay on delivery", `£${s.total}`]].map(([a, b], i, all) => el("div", { className: i === all.length - 1 ? "total" : "" }, el("dt", { textContent: a }), el("dd", { textContent: b }))));
}
const words = $("words"), count = () => { $("left").textContent = `${120 - words.value.length} letters left. We write it by hand.`; };
$("gift").onchange = () => { $("card").hidden = !$("gift").checked; draw(); }; words.oninput = count; count();
document.addEventListener("basket", draw); draw();

const problems = {
  name: (v) => (v.length > 1 ? "" : "Enter your full name."),
  phone: (v) => (/^\+?[\d ().-]{7,20}$/.test(v) ? "" : "Enter a phone number, for example 07700 900188."),
  street: (v) => (v.length > 4 ? "" : "Enter your street and number."),
  town: (v) => (v.length > 1 ? "" : "Enter your town."),
};
function check(id) { const m = problems[id]($(id).value.trim()); $(`${id}-error`).textContent = m; $(id).setAttribute("aria-invalid", String(!!m)); $(id).setAttribute("aria-describedby", `${id === "phone" ? "phone-help " : ""}${id}-error`); return !m; }
for (const id of Object.keys(problems)) $(id).addEventListener("input", () => { if ($(`${id}-error`).textContent) check(id); });
$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const bad = Object.keys(problems).filter((id) => !check(id)); if (bad.length) { $(bad[0]).focus(); return; }
  const s = sums($("gift").checked), lines = basket.map((l) => lineRow(l, false));
  $("done").replaceChildren(el("h1", { textContent: `Thank you, ${$("name").value.trim().split(/\s+/)[0]}` }), el("p", { textContent: `Your order would arrive in ${$("town").value.trim()} in two to three working days. You would pay £${s.total} at the door.` }), el("ul", { className: "lines" }, ...lines), el("p", { className: "help-text", textContent: "This is a demonstration: nothing was ordered, and your details were not sent or saved." }), el("a", { className: "btn", href: "index.html", textContent: "Back to the shop" }));
  $("form").hidden = true; $("done").hidden = false; $("form").reset(); basket = []; save();
  scrollTo({ top: 0, behavior: "instant" }); $("done").focus({ preventScroll: true });
});
