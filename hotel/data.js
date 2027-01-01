// The house's content. A real hotel would edit the rooms here, and connect the nights to its booking system.
const ROOMS = {
  window: { name: "The Window Room", short: "Window", text: "White walls, a teak bed and the first light of the day.", price: 118, sleeps: 2, bed: "Double, 150 cm", size: 19, bath: "Shower", view: "Garden", photos: ["window", "window-2"], alt: "A teak bed with white sheets beside a small table with a copper lamp" },
  brick: { name: "The Brick Room", short: "Brick", text: "The largest one, with a high ceiling and a tall arched window.", price: 164, sleeps: 3, bed: "King, 180 cm, and a sofa bed", size: 34, bath: "Bath and shower", view: "Street", photos: ["brick", "brick-2"], alt: "A large bedroom with brick walls and an arched window" },
  dark: { name: "The Dark Room", short: "Dark", text: "Deep brown walls and heavy blankets, for people who sleep late.", price: 126, sleeps: 2, bed: "Queen, 160 cm", size: 21, bath: "Shower", view: "Courtyard", photos: ["dark"], alt: "A bed with a mustard pillow against a dark brown wall" },
  blue: { name: "The Blue Room", short: "Blue", text: "A carved headboard, and a cat called Biscuit who thinks it is hers.", price: 142, sleeps: 3, bed: "King, 180 cm, and a single", size: 26, bath: "Bath", view: "Sea", photos: ["blue"], alt: "A cat resting on a blue bed under a carved wooden headboard" },
  lamp: { name: "The Lamp Room", short: "Lamp", text: "Small, warm and very quiet, at the end of the corridor.", price: 98, sleeps: 2, bed: "Double, 140 cm", size: 15, bath: "Shower", view: "Garden", photos: ["lamp"], alt: "A bed under a warm reading lamp" },
};
const MAX_NIGHTS = 14, MONTHS_OPEN = 6, WEEKEND = 20; // Friday and Saturday nights cost a little more

const pad = (n) => String(n).padStart(2, "0");
const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const TODAY = plus(new Date(), 0), LAST = new Date(TODAY.getFullYear(), TODAY.getMonth() + MONTHS_OPEN, 0);
// Turns "2027-01-08" into a date, or null when it is not a real day.
function day(text) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(text || ""); if (!m) return null;
  const d = new Date(+m[1], m[2] - 1, +m[3]); return key(d) === text ? d : null;
}
const nightsBetween = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
const nightPrice = (room, d) => ROOMS[room].price + ([5, 6].includes(d.getDay()) ? WEEKEND : 0);
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const longDate = (d) => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
const shortDate = (d) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long" }).replace(",", "");

// Example stays: always the same answer for the same room and night.
function isFree(room, d) {
  if (d < TODAY || d > LAST) return false;
  const block = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + room.length) / 3);
  let x = 2166136261; for (const c of room + block) x = Math.imul(x ^ c.charCodeAt(0), 16777619);
  x = Math.imul(x ^ (x >>> 15), 2246822507); x = Math.imul(x ^ (x >>> 13), 3266489909);
  return ((x ^ (x >>> 16)) >>> 0) % 100 > 27;
}
function stay(room, from, to) {
  const count = from && to ? nightsBetween(from, to) : 0;
  if (count < 1 || count > MAX_NIGHTS) return null;
  const nights = Array.from({ length: count }, (_, i) => plus(from, i));
  return { count, free: nights.every((d) => isFree(room, d)), total: nights.reduce((sum, d) => sum + nightPrice(room, d), 0), nights };
}
const el = (tag, props = {}, ...children) => { const e = Object.assign(document.createElement(tag), props); e.append(...children); return e; };
const $ = (id) => document.getElementById(id);
