const q = new URLSearchParams(location.search);
// Only known values are accepted from the address.
const s = { room: Object.hasOwn(ROOMS, q.get("room")) ? q.get("room") : "window", from: day(q.get("from")), to: day(q.get("to")), guests: 2 };
if (/^[1-3]$/.test(q.get("guests") || "")) s.guests = Math.min(+q.get("guests"), ROOMS[s.room].sleeps);
if (!stay(s.room, s.from, s.to)?.free) s.from = s.to = null;
const first = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1);
let shown = s.from ? new Date(s.from.getFullYear(), s.from.getMonth(), 1) : first;

const option = (group, on, pick, disabled, ...children) => el("label", {}, el("input", { type: "radio", name: group, checked: on, disabled, onchange: pick }), ...children);
function drawRooms(focus) {
  $("rooms").replaceChildren(...Object.entries(ROOMS).map(([id, r]) => option("room", id === s.room, () => {
    s.room = id; s.guests = Math.min(s.guests, r.sleeps); let lost = false;
    if (s.from && (s.to ? !stay(id, s.from, s.to).free : !isFree(id, s.from))) { s.from = s.to = null; lost = true; }
    draw("room"); if (lost) $("hint").textContent = `${r.name} is taken on those nights. Choose others below.`;
  }, false, el("img", { src: `photos/${r.photos[0]}.webp`, alt: "", width: 1400, height: 933 }), el("span", {}, el("b", { textContent: r.name }), `From £${r.price} a night`))));
  $("guests").replaceChildren(...[1, 2, 3].map((n) => option("guests", n === s.guests, () => { s.guests = n; draw("guests"); }, n > ROOMS[s.room].sleeps, el("span", { textContent: n }))));
  if (focus) document.querySelector(`[name=${focus}]:checked`)?.focus({ preventScroll: true });
}
// While choosing the last day, a day is possible when every night before it is free.
function canPick(d) {
  if (s.from && !s.to && d > s.from) return !!stay(s.room, s.from, d)?.free;
  return isFree(s.room, d);
}
function month(start) {
  const body = el("tbody"), offset = (start.getDay() + 6) % 7, days = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  let row;
  for (let i = 0; i < offset + days; i++) {
    if (i % 7 === 0) body.append((row = el("tr")));
    if (i < offset) { row.append(el("td")); continue; }
    const d = plus(start, i - offset), can = canPick(d), end = s.to || s.from, isFrom = s.from && +d === +s.from, isTo = s.to && +d === +s.to;
    const b = el("button", { type: "button", textContent: d.getDate(), disabled: !can && !isTo }); b.dataset.day = key(d);
    b.setAttribute("aria-label", `${longDate(d)}${isFrom ? ", you arrive" : isTo ? ", you leave" : can ? "" : d < TODAY ? "" : ", not available"}`);
    b.setAttribute("aria-pressed", String(!!(isFrom || isTo)));
    b.onclick = () => choose(d);
    const td = el("td", {}, b); if (s.from && d >= s.from && d <= end) td.className = `in${isFrom ? " from" : ""}${isTo || (isFrom && !s.to) ? " to" : ""}`;
    row.append(td);
  }
  return el("table", {}, el("caption", { textContent: start.toLocaleDateString("en-GB", { month: "long", year: "numeric" }) }), el("thead", {}, el("tr", {}, ...["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((n) => { const h = el("th", { scope: "col", textContent: n.slice(0, 2), abbr: n }); return h; }))), body);
}
function choose(d) {
  if (s.from && !s.to && d > s.from) s.to = d; else { s.from = d; s.to = null; }
  $("dates-error").textContent = ""; draw(); document.querySelector(`[data-day="${key(d)}"]`)?.focus({ preventScroll: true });
}
const monthsFrom = (n) => new Date(shown.getFullYear(), shown.getMonth() + n, 1);
const wide = matchMedia("(min-width:700px)");
function draw(focus) {
  drawRooms(focus);
  const count = wide.matches ? 2 : 1;
  $("months").replaceChildren(...Array.from({ length: count }, (_, i) => monthsFrom(i)).filter((m) => m <= LAST).map(month));
  $("prev").disabled = shown <= first; $("next").disabled = monthsFrom(count) > LAST;
  $("hint").textContent = !s.from ? "Choose the day you arrive." : !s.to ? "Now choose the day you leave." : "Choose another day to start again.";
  const r = ROOMS[s.room], x = stay(s.room, s.from, s.to);
  $("bill-photo").src = `photos/${r.photos[0]}.webp`;
  const lines = [];
  if (x) { const late = x.nights.filter((d) => [5, 6].includes(d.getDay())).length, week = x.count - late; if (week) lines.push([plural(week, "night"), `£${week * r.price}`]); if (late) lines.push([plural(late, "weekend night"), `£${late * (r.price + WEEKEND)}`]); lines.push(["Breakfast", "Included"]); }
  $("bill").replaceChildren(el("h2", { textContent: r.name }), el("p", { textContent: x ? `${shortDate(s.from)} to ${shortDate(s.to)}, ${plural(s.guests, "guest")}` : s.from ? `Arriving ${shortDate(s.from)}` : `${r.bed}. ${r.size} m².` }), ...(x ? [el("dl", {}, ...lines.map(([a, b]) => el("div", {}, el("dt", { textContent: a }), el("dd", { textContent: b }))), el("div", { className: "total" }, el("dt", { textContent: "Total" }), el("dd", { textContent: `£${x.total}` })))] : []));
}
$("prev").onclick = () => { shown = monthsFrom(-1); draw(); }; $("next").onclick = () => { shown = monthsFrom(1); draw(); };
wide.addEventListener("change", () => draw()); draw();

const problems = {
  dates: () => (s.from && s.to ? "" : s.from ? "Choose the day you leave." : "Choose the day you arrive and the day you leave."),
  name: () => ($("name").value.trim().length > 1 ? "" : "Enter your full name."),
  email: () => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($("email").value.trim()) ? "" : "Enter an email address, for example nora@mail.example."),
};
function check(id) { const m = problems[id](); $(`${id}-error`).textContent = m; if (id !== "dates") { $(id).setAttribute("aria-invalid", String(!!m)); $(id).setAttribute("aria-describedby", `${id}-error`); } return !m; }
for (const id of ["name", "email"]) $(id).addEventListener("input", () => { if ($(`${id}-error`).textContent) check(id); });
$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const bad = ["dates", "name", "email"].filter((id) => !check(id));
  if (bad.length) { const t = $(bad[0] === "dates" ? "dates-title" : bad[0]); t.focus(); t.scrollIntoView({ block: "center" }); return; }
  const r = ROOMS[s.room], x = stay(s.room, s.from, s.to), stamp = (d) => key(d).replace(/-/g, "");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ostrel House demo//EN", "BEGIN:VEVENT", `UID:${s.room}-${stamp(s.from)}@ostrelhouse.example`, `DTSTAMP:${stamp(TODAY)}T000000`, `DTSTART;VALUE=DATE:${stamp(s.from)}`, `DTEND;VALUE=DATE:${stamp(plus(s.to, 1))}`, `SUMMARY:Ostrel House (demonstration)\\, ${r.name}`, "LOCATION:2 Warren Lane", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  $("done").replaceChildren(el("img", { src: `photos/${r.photos[0]}.webp`, alt: r.alt, width: 1400, height: 933 }), el("div", {}, el("h1", { textContent: `${r.name} is yours, ${$("name").value.trim().split(/\s+/)[0]}` }), el("p", { textContent: `${longDate(s.from)}, from 15:00, to ${longDate(s.to)}, by 11:00. ${plural(x.count, "night")} for ${plural(s.guests, "guest")}, with breakfast: £${x.total}.` }), el("p", { className: "hint", textContent: "This is a demonstration: no room was booked, and your details were not sent or saved." }), el("p", { className: "row" }, el("a", { className: "btn", href: URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), download: "ostrel-house.ics", textContent: "Add to my calendar" }), el("a", { href: "index.html#sea", textContent: "See what is nearby" }))));
  $("form").hidden = true; $("done").hidden = false; scrollTo({ top: 0, behavior: "instant" }); $("done").focus({ preventScroll: true });
});
