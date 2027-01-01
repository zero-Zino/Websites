const $ = (id) => document.getElementById(id);
const link = (care, who, day, time) => `book.html?care=${care}&with=${who}${day ? `&day=${dayKey(day)}&time=${time}` : ""}`;

// Who is free
let need = "visit";
for (const [id, c] of Object.entries(CARE)) {
  const b = el("button", { type: "button", textContent: c.name });
  b.setAttribute("aria-pressed", String(id === need));
  b.onclick = () => { need = id; for (const x of $("needs").children) x.setAttribute("aria-pressed", String(x === b)); board(); };
  $("needs").append(b);
}
function board() {
  const people = CARE[need].who, days = openDays(3, people);
  const head = el("div", { className: "line head" }, el("p", { textContent: `${CARE[need].minutes} minutes, £${CARE[need].price}` }), ...days.map((d) => el("p", {}, el("b", { textContent: dayName(d) }), ` ${dayDate(d)}`)));
  $("board").replaceChildren(head, ...people.map((id) => el("div", { className: "line" },
    el("div", { className: "person" }, face(id), el("div", {}, el("h3", { textContent: TEAM[id].name }), el("p", { textContent: TEAM[id].role }))),
    ...days.map((d) => {
      const all = freeTimes(id, d), box = el("div", { className: "slots" }, el("span", { className: "when", textContent: `${dayName(d)}, ${dayDate(d)}` }));
      for (const t of all.slice(0, 3)) { const a = el("a", { href: link(need, id, d, t), textContent: t }); a.setAttribute("aria-label", `${t}, ${dayName(d)}, ${TEAM[id].name}`); box.append(a); }
      if (!all.length) box.append(el("span", { className: "none", textContent: "Fully booked" }));
      if (all.length > 3) { const a = el("a", { className: "more", href: `${link(need, id)}&day=${dayKey(d)}`, textContent: `${all.length - 3} more` }); a.setAttribute("aria-label", `${all.length - 3} more times, ${dayName(d)}, ${TEAM[id].name}`); box.append(a); }
      return box;
    }))));
}
board();

// Who to see
const SIGNS = [
  ["Fever, cough or sore throat", "See a family doctor", "If you feel too unwell to travel, start with a video visit.", "consult", "visit"],
  ["My child is unwell", "See Dr Elsa Lind", "A baby under three months with a temperature of 38°C or more needs urgent care now: call 111 or go to hospital.", "family", "child"],
  ["Chest pain or trouble breathing", "Call 999 or 112 now", "Do not book a visit and do not drive yourself. Emergency teams can treat you on the way.", "", ""],
  ["I want a check-up", "Start with Dr Martin Hale", "He checks your blood pressure, listens to your heart and records an ECG, all in one visit.", "consult", "heart"],
  ["I need a test, vaccine or dressing", "See our nurse, Karim Nadir", "Fifteen minutes is usually enough. Bring your prescription if you have one.", "hands", "nurse"],
];
function advise(i) {
  const [, title, text, photo, care] = SIGNS[i], box = $("advice");
  box.classList.toggle("emergency", !care);
  const words = el("div", {}, el("h3", { textContent: title }), el("p", { textContent: text }), care ? el("a", { className: "btn", href: `book.html?care=${care}`, textContent: `Book, £${CARE[care].price}` }) : el("a", { className: "btn", href: "tel:999", textContent: "Call 999" }));
  box.replaceChildren(...(photo ? [el("img", { src: `photos/${photo}.webp`, alt: "", width: 960, height: 640 })] : []), words);
  [...$("signs").children].forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
}
SIGNS.forEach(([name], i) => $("signs").append(el("button", { type: "button", textContent: name, onclick: () => advise(i) })));
advise(0);

// Prices
const NOTES = { me: "Pay by card or cash after your visit.", direct: "We ask your insurer before your visit and tell you if anything is left to pay.", back: "You pay us, and we give you a detailed receipt for your insurer the same day." };
function prices() {
  const pay = document.querySelector("[name=pay]:checked").value;
  $("pay-note").textContent = NOTES[pay];
  $("list").replaceChildren(...Object.entries(CARE).map(([id, c]) => el("a", { href: `book.html?care=${id}` }, el("span", {}, el("b", { textContent: c.name }), el("small", { textContent: c.text })), el("span", { textContent: `${c.minutes} min` }), el("strong", { textContent: pay === "direct" ? "Billed to insurer" : `£${c.price}` }))));
}
for (const r of document.querySelectorAll("[name=pay]")) r.onchange = prices;
prices();

// Team
for (const [id, p] of Object.entries(TEAM)) {
  const care = Object.keys(CARE).find((c) => CARE[c].who[0] === id) || "visit", day = openDays(1, [id])[0];
  $("people").append(el("li", {}, face(id), el("div", {}, el("h3", { textContent: p.name }), el("p", { textContent: p.role })), el("a", { href: `book.html?care=${care}&with=${id}`, textContent: day ? `Free ${dayName(day) === "Today" || dayName(day) === "Tomorrow" ? dayName(day).toLowerCase() : `on ${dayName(day)}`}` : "See times" })));
}

// Open now?
{
  const now = new Date(), h = HOURS[now.getDay()], hour = now.getHours() + now.getMinutes() / 60, open = h && hour >= h[0] && hour < h[1];
  let next = new Date(now); if (!open && h && hour >= h[0]) next.setDate(next.getDate() + 1);
  while (!HOURS[next.getDay()]) next.setDate(next.getDate() + 1);
  $("open").textContent = open ? `Open now, until ${h[1]}:00` : `Closed now. Opens ${dayName(next).replace(/^T/, "t")} at ${HOURS[next.getDay()][0]}:00`;
  $("open").classList.toggle("yes", !!open);
}
