const from = $("from"), to = $("to"), guests = $("guests"), doors = $("doors");
const friday = plus(TODAY, ((5 - TODAY.getDay() + 7) % 7) || 7);
from.value = key(friday); to.value = key(plus(friday, 2));
from.min = key(TODAY); from.max = key(LAST); to.max = key(plus(LAST, 1));

const cards = {}; let opened = "";
for (const [id, r] of Object.entries(ROOMS)) {
  const state = el("span", { className: "state" }), more = el("p", { className: "more" }), link = el("a", { className: "btn" });
  const cover = el("button", { type: "button" }, el("img", { src: `photos/${r.photos[0]}.webp`, alt: "", width: 1400, height: 933 }), el("span", { className: "label" }, el("b", { textContent: r.short }), " ", state));
  const info = el("div", { className: "info", id: `info-${id}` }, el("h2", { textContent: r.name }), el("p", { textContent: r.text }), more, link);
  cover.setAttribute("aria-controls", info.id);
  const card = el("article", { className: "door" }, cover, info); card.dataset.id = id;
  cover.onclick = () => open(id);
  cards[id] = { card, cover, state, more, link }; doors.append(card);
}
function open(id) { for (const [k, c] of Object.entries(cards)) { c.card.classList.toggle("open", k === id); c.cover.setAttribute("aria-expanded", String(k === id)); } opened = id; bar(); }
// On a phone, the button at the bottom follows the open room.
function bar() {
  if (!opened) return;
  const c = cards[opened], a = $("bar");
  a.href = c.link.href; a.textContent = c.card.classList.contains("taken") ? `See free nights, ${ROOMS[opened].short}` : `Book ${ROOMS[opened].name.replace("The", "the")}, ${c.state.textContent}`;
}

function update() {
  const a = day(from.value); let b = day(to.value);
  if (a) { to.min = key(plus(a, 1)); if (!b || b <= a || nightsBetween(a, b) > MAX_NIGHTS) { b = plus(a, b && b > a ? MAX_NIGHTS : 1); to.value = key(b); } }
  const ok = !!a && b && a >= TODAY && a <= LAST, n = +guests.value; let free = 0;
  for (const [id, r] of Object.entries(ROOMS)) {
    const s = ok && stay(id, a, b), fits = n <= r.sleeps, yes = !!(s && s.free && fits), c = cards[id]; if (yes) free++;
    c.card.classList.toggle("taken", !yes);
    const state = yes ? `£${s.total}` : !fits ? `For ${r.sleeps}` : ok ? "Taken" : "";
    c.state.textContent = state;
    c.more.textContent = yes ? `£${s.total} for ${plural(s.count, "night")}, with breakfast` : !fits ? `This room is for up to ${r.sleeps} people.` : ok ? "Taken on your dates. Other nights are free." : `From £${r.price} a night, with breakfast`;
    c.link.textContent = yes ? "Book this room" : "See free nights";
    c.link.href = yes ? `book.html?room=${id}&from=${key(a)}&to=${key(b)}&guests=${n}` : `book.html?room=${id}&guests=${Math.min(n, r.sleeps)}`;
  }
  $("summary").textContent = !ok ? `Choose a day between today and ${longDate(LAST)}.` : free ? `${free === 5 ? "All five rooms are" : free === 1 ? "One room is" : `${["", "", "Two", "Three", "Four"][free]} rooms are`} free from ${shortDate(a)} to ${shortDate(b)}.` : "No room is free on all of these nights. Try other dates, or open a room to see its free nights.";
  bar();
}
for (const f of [from, to, guests]) f.addEventListener("change", update);
$("finder").addEventListener("submit", (e) => e.preventDefault());
update(); open((Object.values(cards).find((c) => !c.card.classList.contains("taken")) || cards.window).card.dataset.id);

// The comparison
const rooms = Object.entries(ROOMS);
document.querySelector(".compare thead tr").append(...rooms.map(([id, r]) => el("th", { scope: "col" }, el("img", { src: `photos/${r.photos[1] || r.photos[0]}.webp`, alt: r.photos[1] ? "" : r.alt, width: 1100, height: 733, loading: "lazy" }), r.name)));
for (const [name, value] of [["A night", (r) => `From £${r.price}`], ["Guests", (r) => `Up to ${r.sleeps}`], ["Bed", (r) => r.bed], ["Size", (r) => `${r.size} m²`], ["Bathroom", (r) => r.bath], ["View", (r) => r.view]]) $("rows").append(el("tr", {}, el("th", { scope: "row", textContent: name }), ...rooms.map(([, r]) => el("td", { textContent: value(r) }))));
$("rows").append(el("tr", {}, el("th", { scope: "row", textContent: "Free nights" }), ...rooms.map(([id, r]) => { const a = el("a", { href: `book.html?room=${id}`, textContent: "See calendar" }); a.setAttribute("aria-label", `See calendar, ${r.name}`); return el("td", {}, a); })));
