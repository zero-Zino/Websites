# Sorrel Clinic

A demonstration website for a small private clinic. Patients see who is free and book in about a minute.

![Home page](screenshot.png)

**This clinic does not exist.** The team, prices and free times are invented, and the people in the photos are models. Nothing you type is sent or saved.

## What it does

- Shows the free times of each doctor on the home page, by type of care
- Helps patients choose who to see, and sends emergencies to 999 or 112 instead of a booking page
- Shows every price before booking
- Books in one page, then creates a calendar file

## How it is built

HTML, CSS and JavaScript, with no framework, no tracker and no cookies. Open `index.html` to run it.

| File | Job |
|---|---|
| `data.js` | Team, care, prices, opening hours and example free times |
| `home.js`, `book.js` | The home page and the booking page |
| `style.css` | The design |

A real clinic would replace the example times in `data.js` with its own booking system, and add a secure server for patient details.

## Credits

Photos by Direct Media on [StockSnap](https://stocksnap.io), CC0. Fonts: Wix Madefor, SIL Open Font License (`fonts/OFL.txt`).
Design and code: Rekhis Zinedine.
