# Cinderhall

A demonstration website for a restaurant that cooks over a wood fire. Guests see the food, then reserve a table in about a minute.

![Home page](screenshot.png)

**This restaurant does not exist.** The dishes, prices and free tables are invented. Nothing you type is sent or saved.

## What it does

- Shows free tables on the first screen, by day and number of guests
- Lets guests explore a photo of the table: each dish shows its name and price
- Filters the menu: vegetarian, no gluten, no dairy, no nuts
- Lets guests choose where they sit, then creates a calendar file

## How it is built

HTML, CSS and JavaScript, with no framework, no tracker and no cookies. Open `index.html` to run it.

| File | Job |
|---|---|
| `data.js` | Dishes, prices, opening hours, seats and example free tables |
| `home.js`, `reserve.js` | The home page and the reservation page |
| `style.css` | The design |

A real restaurant would replace the example tables in `data.js` with its own booking system, and have its kitchen check all allergy information.

## Credits

Photos from [Burst](https://www.shopify.com/stock-photos), under the Burst licence: Farah, Madie Hamilton, Sarah Pflug, Ernest Tong, Gordon Hatusupy, Tomáš Hustoles, Matthew Henry, Avelino Calvar Martinez and Shopify. The photos are cropped.
Fonts: Young Serif and Instrument Sans, SIL Open Font License (`fonts/OFL-*.txt`).
Design and code: Rekhis Zinedine.
