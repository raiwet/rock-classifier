# Rock Classifier

Type in what a rock is made of, and get its name, the chart, and the names it could nearly be. It covers plutonic, volcanic, sandstone and limestone, and sandstones and limestones have two conventions each.

Live at **[raiwet.ca/rock-classifier](https://raiwet.ca/rock-classifier/)**, served by GitHub Pages from `docs/`.

## Files

| File | What it is |
| --- | --- |
| `docs/index.html` | The page |
| `docs/assets/css/style.css` | This tool's own styles |
| `docs/assets/js/charts.js` | Triangles and their fields: finds the field a point is in, and works out its corners |
| `docs/assets/js/conventions.js` | The rock types and conventions, with their limits. To add a convention, start here |
| `docs/assets/js/app.js` | The page itself |
| `docs/assets/svg/icon.svg`, `docs/assets/png/icon.png` | Its icon (the PNG is for home screens) |

## Where the limits come from

- **Plutonic and volcanic:** the IUGS scheme (Le Maitre and others, 2002). The limits were checked against the British Geological Survey's report RR 99-06 (Gillespie and Styles, 1999), which reproduces the IUGS charts, and against the BGS online definitions for lherzolite, websterite, norite and troctolite. The BGS troctolite entry says pyroxene is over 5%; this uses under 5%, since troctolite is plagioclase and olivine.
- **Sandstone:** Folk (1980), *Petrology of Sedimentary Rocks*, and Dott (1964) as revised by Pettijohn and others. For Dott, subarkose and sublitharenite run up to 25% feldspar or rock fragments; some books stop them at 75% quartz instead.
- **Limestone:** Dunham (1962), and Embry and Klovan (1971).

**Its own additions, not from a published scheme:** "Hornblende-bearing" and "Olivine-bearing" gabbros, for rocks with both of those minerals (the published charts take one at a time), and counting a gap up to 100% as dark minerals. The IUGS splits tephrite from basanite on olivine in the norm; this uses the olivine typed in.

**Not covered yet:** metamorphic rocks, the BGS names, and anything named from chemistry (TAS).

## Tests

The tests check that it opens without errors, can be installed, works offline, opens its Guide, and does its job. They run on GitHub after every push.

To run them on your own computer (needs Node):

```
cd tests
git clone https://github.com/raiwet/raiwet.github.io .site
npm ci
npx playwright install chromium
npx playwright test
```

## Shared files

It also loads files shared by all the tools from the main site (raiwet.github.io), by
dated release. This one uses **2026-12-23**:

- `/projects/assets/css/2026-12-23/`: `tool.css` (the base look), `popup.css` (the Guide pop-up) and `scroll.css` (scroll bars)
- `/projects/assets/js/2026-12-23/`: `look.js`, `remember.js`, `choices.js`, `guide.js`, `popup.js`, `install.js` and `store.js`

To move it to a newer release, change `2026-12-23` in `docs/index.html` and `docs/sw.js`, and check
the tool still looks and works right. Details are in the main site's `docs/projects/assets/README.md`.

What you type is kept until the tab is closed, and never sent.
