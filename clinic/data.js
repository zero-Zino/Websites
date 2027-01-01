// The clinic's content. A real clinic would load this from its booking system.
const TEAM = {
  lind: { name: "Dr Elsa Lind", role: "Family doctor and children", photo: "lind" },
  hale: { name: "Dr Martin Hale", role: "Heart and general medicine", photo: "hale" },
  reyes: { name: "Dr Adam Reyes", role: "Family doctor, also by video", photo: "reyes" },
  nadir: { name: "Karim Nadir", role: "Nurse", photo: "nadir" },
};
const CARE = {
  visit: { name: "See a doctor", minutes: 30, price: 95, who: ["lind", "reyes", "hale"], text: "New symptoms, a prescription, a second opinion" },
  child: { name: "My child", minutes: 30, price: 90, who: ["lind"], text: "From birth to 16 years" },
  heart: { name: "Heart check", minutes: 45, price: 240, who: ["hale"], text: "Examination, blood pressure and ECG" },
  women: { name: "Women's health", minutes: 40, price: 110, who: ["lind"], text: "Contraception, cervical screening, menopause" },
  nurse: { name: "Test or vaccine", minutes: 15, price: 45, who: ["nadir"], text: "Blood tests, vaccines and dressings" },
  video: { name: "Video visit", minutes: 20, price: 60, who: ["reyes"], text: "For advice, results and repeat prescriptions" },
};
const HOURS = { 1: [8, 19], 2: [8, 19], 3: [8, 19], 4: [8, 19], 5: [8, 19], 6: [9, 14] };

const pad = (n) => String(n).padStart(2, "0");
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayName = (d) => {
  const today = new Date(), next = new Date(); next.setDate(today.getDate() + 1);
  return dayKey(d) === dayKey(today) ? "Today" : dayKey(d) === dayKey(next) ? "Tomorrow" : d.toLocaleDateString("en-GB", { weekday: "long" });
};
const dayDate = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long" });

// Example free times: always the same for a given person and day.
function freeTimes(id, date, now = new Date()) {
  const hours = HOURS[date.getDay()];
  if (!hours) return [];
  const times = [];
  for (let m = hours[0] * 60; m < hours[1] * 60; m += 20) {
    let h = 7;
    for (const c of `${id}${dayKey(date)}${m}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const at = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, m);
    if ((h ^ (h >>> 11)) % 100 < 24 && at - now > 45 * 60000) times.push(`${pad((m / 60) | 0)}:${pad(m % 60)}`);
  }
  return times;
}
// The next days on which the clinic is open and someone is free.
function openDays(count, people, now = new Date()) {
  const days = [];
  for (let i = 0; i < 21 && days.length < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (people.some((p) => freeTimes(p, d, now).length)) days.push(d);
  }
  return days;
}
const el = (tag, props = {}, ...children) => { const e = Object.assign(document.createElement(tag), props); e.append(...children); return e; };
const face = (id) => el("img", { src: `photos/${TEAM[id].photo}.webp`, alt: "", width: 64, height: 64 });
