# Ostrel House

A demonstration website for a small guesthouse by the sea. Guests see which of the five rooms is free for their dates, then book directly.

![Home page](screenshot.png)

**This guesthouse does not exist.** The rooms, prices and free nights are invented. Nothing you type is sent or saved.

## What it does

- Shows all five rooms on the first screen, with the total price or "Taken" for the chosen dates
- Compares beds, size, bathroom and view side by side
- Has a calendar for each room, where taken nights cannot be booked
- Shows the full price before booking, then creates a calendar file

## How it is built

HTML, CSS and JavaScript, with no framework, no tracker and no cookies. Open `index.html` to run it.

| File | Job |
|---|---|
| `data.js` | Rooms, prices and example free nights |
| `home.js`, `book.js` | The home page and the booking page |
| `style.css` | The design |

A real guesthouse would replace the example nights in `data.js` with its own booking system, and add a secure server for guest details.

## Credits

Photos from [Burst](https://www.shopify.com/stock-photos), under the Burst licence: Matthew Henry, Sarah Pflug, Brodie, Samantha Hurley and Shopify. The photos are cropped.
Font: Ysabeau Office, SIL Open Font License (`fonts/OFL.txt`).
Design and code: Rekhis Zinedine.
