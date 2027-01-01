const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search);
// Only known values are accepted from the address.
const state = { care: Object.hasOwn(CARE, q.get("care")) ? q.get("care") : "visit", who: "", day: null, time: "" };
state.who = CARE[state.care].who.includes(q.get("with")) ? q.get("with") : CARE[state.care].who[0];

const choice = (group, label, note, on, pick, photo) => {
  const input = el("input", { type: "radio", name: group, checked: on, onchange: pick });
  return el("label", {}, input, ...(photo ? [face(photo)] : []), el("span", {}, el("b", { textContent: label }), ...(note ? [el("small", { textContent: note })] : [])));
};
function draw(keep) {
  const c = CARE[state.care], days = openDays(6, [state.who]);
  if (!days.some((d) => state.day && dayKey(d) === dayKey(state.day))) state.day = days[0];
  const times = freeTimes(state.who, state.day);
  if (!times.includes(state.time)) state.time = "";
  $("care").replaceChildren(...Object.entries(CARE).map(([id, x]) => choice("care", x.name, `${x.minutes} min, £${x.price}`, id === state.care, () => { state.care = id; if (!x.who.includes(state.who)) state.who = x.who[0]; draw(`care:${id}`); })));
  $("who").replaceChildren(...c.who.map((id) => choice("who", TEAM[id].name, TEAM[id].role, id === state.who, () => { state.who = id; draw(`who:${id}`); }, id)));
  $("days").replaceChildren(...days.map((d) => choice("day", dayName(d), dayDate(d), dayKey(d) === dayKey(state.day), () => { state.day = d; draw("day"); })));
  $("hours").replaceChildren(...times.map((t) => choice("time", t, "", t === state.time, () => { state.time = t; $("when-error").textContent = ""; draw("time"); })));
  summary();
  if (keep) document.querySelector(`[name=${keep.split(":")[0]}]:checked`)?.focus({ preventScroll: true });
}
const facts = () => [["Visit", `${CARE[state.care].name}, ${CARE[state.care].minutes} minutes`], ["With", TEAM[state.who].name], ["When", state.time ? `${dayName(state.day)}, ${dayDate(state.day)} at ${state.time}` : "Choose a time"], ["Where", state.care === "video" ? "By video, we send you the link" : "14 Quay Street"], ["Price", `£${CARE[state.care].price}`]];
const table = () => el("dl", {}, ...facts().map(([a, b]) => el("div", {}, el("dt", { textContent: a }), el("dd", { textContent: b }))));
function summary() { $("summary").replaceChildren(el("h2", { textContent: "Your visit" }), table(), el("button", { type: "submit", className: "btn big", textContent: "Confirm this visit" }), el("p", { textContent: "Free to change or cancel up to four hours before." })); $("summary").querySelector("button").setAttribute("form", "form"); }

const day = (q.get("day") || "").match(/^(\d{4})-(\d\d)-(\d\d)$/);
if (day) state.day = new Date(+day[1], day[2] - 1, +day[3]);
state.time = q.get("time") || "";
draw();

const problems = {
  when: () => (state.time ? "" : "Choose a time to continue."),
  name: () => ($("name").value.trim().length > 1 ? "" : "Enter your full name."),
  tel: () => (/^\+?[\d ().-]{7,20}$/.test($("tel").value.trim()) ? "" : "Enter a phone number, for example 07700 900123."),
};
const check = (id) => { const m = problems[id](); $(`${id}-error`).textContent = m; if (id !== "when") { $(id).setAttribute("aria-invalid", String(!!m)); $(id).setAttribute("aria-describedby", `${id}-error`); } return !m; };
for (const id of ["name", "tel"]) $(id).addEventListener("input", () => { if ($(`${id}-error`).textContent) check(id); });

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const bad = ["when", "name", "tel"].filter((id) => !check(id));
  if (bad.length) { $(bad[0]).focus(); $(bad[0]).scrollIntoView({ block: "center" }); return; }
  const start = new Date(state.day); const [h, m] = state.time.split(":"); start.setHours(h, m);
  const stamp = (d) => `${dayKey(d).replace(/-/g, "")}T${pad(d.getHours())}${pad(d.getMinutes())}00`, end = new Date(+start + CARE[state.care].minutes * 60000);
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sorrel Clinic demo//EN", "BEGIN:VEVENT", `UID:${stamp(start)}-${state.who}@sorrel.example`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:Sorrel Clinic (demonstration)\\, ${TEAM[state.who].name}`, "LOCATION:14 Quay Street", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const first = $("name").value.trim().split(/\s+/)[0];
  $("done").replaceChildren(el("h1", { textContent: `See you soon, ${first}.` }), el("p", { className: "lead", textContent: "This is a demonstration, so no visit was booked and your details were not sent or saved." }), table(), el("div", { className: "row" }, el("a", { className: "btn big", href: URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), download: "sorrel-clinic.ics", textContent: "Add to my calendar" }), el("a", { className: "text", href: "index.html", textContent: "Back to the home page" })));
  $("form").hidden = $("summary").hidden = true; $("done").hidden = false; document.body.classList.add("finished"); scrollTo(0, 0); $("done").focus({ preventScroll: true });
});
