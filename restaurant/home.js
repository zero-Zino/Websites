// Find a table
const guests = $("guests"), day = $("day");
for (let i = 1; i <= 8; i++) guests.append(el("option", { value: i, textContent: i === 1 ? "1 person" : `${i} people`, selected: i === 2 }));
function fillDays() {
  const before = day.value, days = openDays(12, +guests.value);
  day.replaceChildren(...days.map((d) => el("option", { value: dayKey(d), textContent: `${dayName(d)}, ${dayDate(d)}`, selected: dayKey(d) === before })));
  fillTimes();
}
function fillTimes() {
  const date = new Date(`${day.value}T00:00`), all = times(date, +guests.value).filter((t) => t.places.length), dinner = all.filter((t) => t.h >= 18.5);
  const show = (dinner.length >= 3 ? dinner : all).slice(0, 3);
  $("next").replaceChildren(...show.map((t) => { const a = el("a", { href: `reserve.html?guests=${guests.value}&day=${day.value}&time=${clock(t.h)}`, textContent: clock(t.h) }); a.setAttribute("aria-label", `Reserve at ${clock(t.h)}`); return a; }));
}
guests.onchange = fillDays; day.onchange = fillTimes; fillDays();

// The table
const photo = $("photo"), card = el("div", { className: "card" }); let hideTimer;
function pick(id) {
  const d = DISHES.find((x) => x.id === id), [x, y] = TABLE[id];
  card.replaceChildren(el("b", { textContent: d.name }), el("span", { textContent: d.text }), el("strong", { textContent: `£${d.price}` }));
  card.style.left = `${x}%`; card.style.top = `${y}%`;
  card.className = `card${x > 60 ? " left" : ""}${y > 60 ? " up" : ""}`;
  for (const b of photo.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.id === id));
}
for (const [id, [x, y]] of Object.entries(TABLE)) {
  const d = DISHES.find((q) => q.id === id), b = el("button", { type: "button" });
  b.dataset.id = id; b.style.left = `${x}%`; b.style.top = `${y}%`; b.setAttribute("aria-label", `${d.name}, £${d.price}`);
  b.onclick = b.onfocus = () => pick(id); b.onpointerenter = (e) => { if (e.pointerType === "mouse") pick(id); };
  photo.append(b);
}
card.setAttribute("aria-live", "polite"); photo.append(card); pick("tbone");
const scroll = $("scroll"), centre = () => { scroll.scrollLeft = scroll.scrollWidth * 0.5 - scroll.clientWidth / 2; };
photo.querySelector("img").addEventListener("load", centre); centre();

// The menu
const FILTERS = { v: "Vegetarian", g: "No gluten", d: "No dairy", n: "No nuts" }, NAMES = { v: "vegetarian", g: "no gluten", d: "no dairy", n: "no nuts" }, on = new Set();
for (const [key, name] of Object.entries(FILTERS)) {
  const b = el("button", { type: "button", textContent: name }); b.setAttribute("aria-pressed", "false");
  b.onclick = () => { on.has(key) ? on.delete(key) : on.add(key); b.setAttribute("aria-pressed", String(on.has(key))); menu(); };
  $("filters").append(b);
}
function menu() {
  const fits = (d) => [...on].every((k) => d.fits.includes(k));
  $("dishes").replaceChildren(...Object.entries(MENU).filter(([, list]) => list.some(fits)).map(([title, list]) => el("section", {}, el("h3", { textContent: title }), el("ul", {}, ...list.filter(fits).map((d) => {
    const li = el("li", {}, el("img", { src: `photos/${d.id}.webp`, alt: "", width: 76, height: 76, loading: "lazy" }), el("div", {}, el("h4", { textContent: d.name }), el("p", { textContent: d.text }), el("small", { textContent: [...d.fits].map((k) => NAMES[k]).join(", ") })), el("strong", { textContent: `£${d.price}` }));
    li.onpointerenter = () => { $("plate").src = `photos/${d.id}.webp`; };
    return li;
  })))));
  const n = DISHES.filter(fits).length; $("count").textContent = on.size ? `${n} of ${DISHES.length} dishes` : "";
}
menu();

// The room
$("places").append(...Object.entries(PLACES).map(([id, p]) => el("a", { href: `reserve.html?seat=${id}` }, el("img", { src: `photos/${p.photo}.webp`, alt: "", width: 900, height: 1125, loading: "lazy" }), el("h3", { textContent: p.name }), el("p", { textContent: p.text }))));

// Open now? The kitchen takes the last table 90 minutes before closing.
{
  const now = new Date(), h = now.getHours() + now.getMinutes() / 60, today = (HOURS[now.getDay()] || []).map(([a, b]) => [a, b === 14.5 ? 15.5 : b + 1.5]);
  const current = today.find(([a, b]) => h >= a && h < b), later = today.find(([a]) => h < a);
  let text;
  if (current) text = `Open now, until ${clock(current[1])}`;
  else if (later) text = `Opens today at ${clock(later[0])}`;
  else { const d = new Date(now); do d.setDate(d.getDate() + 1); while (!HOURS[d.getDay()]); text = `Closed now. Opens ${dayName(d).replace("Tomorrow", "tomorrow")} at ${clock(HOURS[d.getDay()][0][0])}`; }
  $("open").textContent = text;
}
