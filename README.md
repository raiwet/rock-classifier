# Rock Classifier

Type in what a rock is made of, and get its name, the chart, and the names it could nearly be. It covers plutonic, volcanic, sandstone, limestone and metamorphic rocks, and the last three have two conventions each. It also names lavas and sorts granites from a chemical analysis.

Live at **[raiwet.ca/rock-classifier](https://raiwet.ca/rock-classifier/)**, served by GitHub Pages from `docs/`.

## Before relying on it

- **A name is only as good as the amounts typed in.** Amounts by eye are often off by 10% or more, which is enough to change the name. That's why it lists the names it could nearly be.
- **Lava names from chemistry need fresh rock.** Weathering and alteration move sodium, potassium and calcium, so TAS, AFM and the aluminium index can all be wrong for altered or metamorphosed rock.
- **The Zr/Y and Th/Yb limits (Ross and Bédard, 2009) haven't been checked against the paper.** The Geochemistry Guide uses the same ones, and says they're from memory.
- **It names one sample.** What it means for a map or a report is up to a geologist.

## Files

| File | What it is |
| --- | --- |
| `docs/index.html` | The page |
| `docs/assets/css/style.css` | This tool's own styles |
| `docs/assets/js/charts.js` | Triangles and their fields: finds the field a point is in, and works out its corners |
| `docs/assets/js/conventions.js` | The rock types and conventions, with their limits. To add a convention, start here |
| `docs/assets/js/chemistry.js` | Naming from a chemical analysis: its charts, their limits, and reading a pasted row |
| `docs/assets/js/rocks.js` | A description of every rock. To change one, edit its line |
| `docs/assets/js/app.js` | The page itself |
| `docs/assets/svg/icon.svg`, `docs/assets/png/icon.png` | Its icon (the PNG is for home screens) |

## Where the limits come from

- **Plutonic and volcanic:** the IUGS scheme (Le Maitre and others, 2002). The limits were checked against the British Geological Survey's report RR 99-06 (Gillespie and Styles, 1999), which reproduces the IUGS charts, and against the BGS online definitions for lherzolite, websterite, norite and troctolite. The BGS troctolite entry says pyroxene is over 5%; this uses under 5%, since troctolite is plagioclase and olivine.
- **Sandstone:** Folk (1980), *Petrology of Sedimentary Rocks*, and Dott (1964) as revised by Pettijohn and others. For Dott, subarkose and sublitharenite run up to 25% feldspar or rock fragments; some books stop them at 75% quartz instead.
- **Limestone:** Dunham (1962), and Embry and Klovan (1971).
- **Metamorphic, IUGS:** Fettes and Desmons (2007). The book itself wasn't available, so the limits come from its published papers' summaries. Marble (over 50% carbonate, pure over 95%), amphibolite (at least 75% hornblende and plagioclase, at least 30% hornblende, which is at least half the dark minerals), eclogite (over 75% garnet and omphacite, no plagioclase) and the 5% rule for names agree between them. Quartzite and serpentinite don't: this uses over 80% for both, from an Italian university's translation of the definitions, and a US teaching handout says over 75% for quartzite and over 50% for serpentinite.
- **Metamorphic, BGS:** report RR 99-02 (Robertson, 1999). It gives no numbers for amphibolite, so this uses the IUGS ones.

- **Chemistry, TAS:** Le Bas and others (1986) and the IUGS. Corners checked in two open-source packages, pyrolite and GeoplotR, which agree. The outer edges of the open fields (foidite, phonolite, trachyte, rhyolite) are only where the drawing stops. Trachyte and trachydacite aren't told apart, since that takes a calculated (CIPW) norm.
- **Komatiite, meimechite, picrite and boninite:** the IUGS limits as revised by Le Bas (2000).
- **AFM:** Irvine and Baragar (1971). The line is GeoplotR's, and a second set of published points agrees to within about 1%. Alkaline basalts are split off with the line in pyrolite.
- **Zr/Y and Th/Yb:** Ross and Bedard (2009): tholeiitic under 2.8 and 0.35, calc-alkaline over 4.5 and 0.8.
- **Jensen:** Jensen (1976), with its fields stretched to fill the triangle, as in pyrolite. Checked against one source only.
- **Aluminium index:** molecules of Al2O3 / (CaO + Na2O + K2O), with no correction for apatite. The 1.1 limit for S-types is Chappell and White's.

The tests use certified analyses of real rocks from the US Geological Survey (BHVO-2, BCR-2 and GSP-2).

**Its own additions, not from a published scheme:** "Hornblende-bearing" and "Olivine-bearing" gabbros, for rocks with both of those minerals (the published charts take one at a time), and counting a gap up to 100% as dark minerals. The IUGS splits tephrite from basanite on olivine in the norm; this uses the olivine typed in.

**The descriptions** (`rocks.js`) are general geology, written for this tool rather than taken from one source.

**Not covered yet:** the BGS names for igneous and sedimentary rocks, metamorphic names that depend on more than amounts (like greenschist, granulite and hornfels), plutonic names from chemistry, and A-type granites.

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
- `/projects/assets/js/2026-12-23/`: `look.js`, `remember.js`, `choices.js`, `guide.js`, `popup.js`, `pin.js`, `install.js` and `store.js`

To move it to a newer release, change `2026-12-23` in `docs/index.html` and `docs/sw.js`, and check
the tool still looks and works right. Details are in the main site's `docs/projects/assets/README.md`.

What you type is kept until the tab is closed, and never sent.
