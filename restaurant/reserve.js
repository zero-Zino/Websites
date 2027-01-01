const q = new URLSearchParams(location.search), number = Number(q.get("guests"));
// Only known values are accepted from the address.
const state = { guests: Number.isInteger(number) && number >= 1 && number <= 8 ? number : 2, day: q.get("day"), time: q.get("time"), seat: Object.hasOwn(PLACES, q.get("seat")) ? q.get("seat") : "" };
if (state.seat && !q.has("guests")) state.guests = Math.min(2, PLACES[state.seat].max);

const option = (group, on, pick, disabled, ...children) => el("label", {}, el("input", { type: "radio", name: group, checked: on, disabled, onchange: pick }), ...children);
function draw(group) {
  const days = openDays(10, state.guests);
  const date = days.find((d) => dayKey(d) === state.day) || days[0]; state.day = dayKey(date); state.date = date;
  const list = times(date, state.guests), chosen = list.find((t) => clock(t.h) === state.time && t.places.length);
  if (!chosen) state.time = "";
  const free = chosen ? chosen.places : Object.keys(PLACES).filter((p) => state.guests <= PLACES[p].max);
  if (chosen && !free.includes(state.seat)) state.seat = free[0];
  if (!free.includes(state.seat)) state.seat = free[0];
  $("guests").replaceChildren(...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => option("guests", n === state.guests, () => { state.guests = n; draw("guests"); }, false, el("span", { textContent: n }))));
  $("days").replaceChildren(...days.map((d) => option("day", d === date, () => { state.day = dayKey(d); draw("day"); }, false, el("span", {}, el("b", { textContent: dayName(d) }), dayDate(d)))));
  $("times").replaceChildren(...list.map((t) => { const o = option("time", t === chosen, () => { state.time = clock(t.h); $("when-error").textContent = ""; draw("time"); }, !t.places.length, el("span", { textContent: clock(t.h) })); if (!t.places.length) o.querySelector("input").setAttribute("aria-label", `${clock(t.h)}, full`); return o; }));
  $("where").replaceChildren(...Object.entries(PLACES).map(([id, p]) => option("seat", id === state.seat, () => { state.seat = id; draw("seat"); }, !free.includes(id), el("img", { src: `photos/${p.photo}.webp`, alt: "", width: 900, height: 1125 }), el("span", {}, el("b", { textContent: p.name }), free.includes(id) ? p.text : state.guests > p.max ? `For up to ${p.max}` : "Full at this time"))));
  $("view").src = `photos/${PLACES[state.seat].photo}.webp`;
  $("recap").textContent = recap();
  if (group) document.querySelector(`[name=${group}]:checked`)?.focus({ preventScroll: true });
}
const people = () => (state.guests === 1 ? "1 person" : `${state.guests} people`);
const recap = () => `${people()}, ${dayName(state.date).replace(/^T(?=od|om)/, "t")} ${dayDate(state.date)}${state.time ? ` at ${state.time}` : ""}`;
draw();

const problems = {
  when: () => (state.time ? "" : "Choose a time to continue."),
  name: () => ($("name").value.trim().length > 1 ? "" : "Enter a name for the table."),
  tel: () => (/^\+?[\d ().-]{7,20}$/.test($("tel").value.trim()) ? "" : "Enter a phone number, for example 07700 900456."),
};
function check(id) { const m = problems[id](); $(`${id}-error`).textContent = m; if (id !== "when") { $(id).setAttribute("aria-invalid", String(!!m)); $(id).setAttribute("aria-describedby", `${id}-error`); } return !m; }
for (const id of ["name", "tel"]) $(id).addEventListener("input", () => { if ($(`${id}-error`).textContent) check(id); });
$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const bad = ["when", "name", "tel"].filter((id) => !check(id));
  if (bad.length) { $(bad[0]).focus(); $(bad[0]).scrollIntoView({ block: "center" }); return; }
  const [h, m] = state.time.split(":"), start = new Date(state.date); start.setHours(h, m);
  const stamp = (d) => `${dayKey(d).replace(/-/g, "")}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Cinderhall demo//EN", "BEGIN:VEVENT", `UID:${stamp(start)}@cinderhall.example`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(+start + 7200000))}`, `SUMMARY:Cinderhall (demonstration)\\, ${people()}`, "LOCATION:8 Foundry Lane", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  $("done").replaceChildren(el("h1", { textContent: `See you ${dayName(state.date).replace(/^T(?=od|om)/, "t")}, ${$("name").value.trim().split(/\s+/)[0]}` }), el("p", { textContent: `${recap()}, ${PLACES[state.seat].name.toLowerCase()}.` }), el("p", { className: "hint", textContent: "This is a demonstration: no table was reserved, and your details were not sent or saved." }), el("p", { className: "row" }, el("a", { className: "btn big", href: URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), download: "cinderhall.ics", textContent: "Add to my calendar" }), el("a", { href: "index.html#menu", textContent: "Read the menu" })));
  $("form").hidden = true; $("done").hidden = false; scrollTo({ top: 0, behavior: "instant" }); $("done").focus({ preventScroll: true });
});
