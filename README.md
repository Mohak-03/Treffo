# Treffo website

Plain HTML, CSS and JavaScript. No build step: open `index.html` in a browser.

## Where to change things

| To change | Edit |
| --- | --- |
| Any text, or the order of sections | `index.html` |
| Colours, fonts, heading sizes | `css/base.css` |
| Top bar | `css/nav.css` |
| Opening scroll scene (road, map, pins) | `js/drive.js`, `css/drive.css` |
| Papa driving home, including the "Almost home" / "Papa's home" text | `js/home.js`, `css/home.css` |
| "Pick your lane" | `css/who.css` |
| Phone preview | `index.html` (screens), `js/app-preview.js` (pins), `css/app.css` |
| Privacy section and switches | `js/privacy.js`, `css/privacy.css` |
| Download section | `css/get.css` |
| Footer and account deletion | `css/footer.css`, `js/account.js` |
| How the vehicles look | `js/vehicles.js` |
| Trees, water and clouds | `js/textures.js` |
| Scroll handling, and when the top bar hides or turns white | `js/main.js` |

## Good to know

- The scripts share variables, so keep the `<script>` tags in their current order, with `main.js` last.
- Keep the stylesheets in order too. Later files can override earlier ones.
- `css/app.css` also holds the two-column layout (`.two`) that the privacy section uses.
