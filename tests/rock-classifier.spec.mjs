// The Rock Classifier's tests
import fs from 'node:fs/promises';
import vm from 'node:vm';
import { test, expect, toolTests } from './.site/tests/kit/common.mjs';

toolTests({ name: 'Rock Classifier' });

const script = name => fs.readFile(`../docs/assets/js/${name}.js`, 'utf8');
const { Charts, Conventions, Rocks } = vm.runInNewContext(`${await script('charts')}; ${await script('conventions')}; ${await script('rocks')}; ({ Charts, Conventions, Rocks })`);
const conventionOf = (type, id) => { const { conventions } = Conventions.ROCK_TYPES.find(rock => rock.id === type); return conventions.find(convention => convention.id === id) || conventions[0]; };
// Boxes that aren't given are left empty, as on the page
const classify = (type, id, amounts, answers) => {
	const convention = conventionOf(type, id), empty = Object.fromEntries(convention.inputs.flatMap(group => group.boxes).map(box => [box.id, null]));
	for (const box of Object.keys(amounts)) if (!(box in empty)) throw new Error(`no box called ${box}`);
	return Conventions.classify(convention, { ...empty, ...amounts }, answers);
};
const igneous = (quartz, alkali, plagioclase, foid, rest = {}) => ({ quartz, alkali, plagioclase, foid, ...rest });
const calcic = { 'plagioclase-type': 'calcic' }, sodic = { 'plagioclase-type': 'sodic' };

// Written out by hand from the published limits, not worked out from conventions.js
test('names plutonic rocks', () => {
	for (const [amounts, answers, name] of [
		[igneous(95, 3, 2, 0), {}, 'Quartzolite'], [igneous(70, 15, 15, 0), {}, 'Quartz-rich granitoid'],
		[igneous(30, 66, 4, 0), {}, 'Alkali feldspar granite'], [igneous(30, 50, 20, 0), {}, 'Syenogranite'], [igneous(30, 35, 35, 0), {}, 'Monzogranite'], [igneous(25, 15, 50, 0, { dark: 10 }), {}, 'Granodiorite'], [igneous(25, 2, 58, 0, { dark: 15 }), {}, 'Tonalite'],
		[igneous(10, 86, 4, 0), {}, 'Quartz alkali feldspar syenite'], [igneous(10, 70, 20, 0), {}, 'Quartz syenite'], [igneous(10, 45, 45, 0), {}, 'Quartz monzonite'], [igneous(10, 15, 55, 0, { dark: 20 }), sodic, 'Quartz monzodiorite'], [igneous(10, 2, 68, 0, { dark: 20 }), sodic, 'Quartz diorite'], [igneous(10, 2, 68, 0, { dark: 20 }), calcic, 'Quartz gabbro'],
		[igneous(2, 94, 4, 0), {}, 'Alkali feldspar syenite'], [igneous(2, 70, 28, 0), {}, 'Syenite'], [igneous(2, 49, 49, 0), {}, 'Monzonite'], [igneous(2, 15, 53, 0, { dark: 30 }), calcic, 'Monzogabbro'],
		[igneous(0, 0, 65, 0, { hornblende: 35 }), sodic, 'Diorite'], [igneous(0, 0, 95, 0, { dark: 5 }), {}, 'Anorthosite'], [igneous(8, 0, 87, 0, { dark: 5 }), {}, 'Quartz anorthosite'],
		[igneous(0, 65, 30, 5), {}, 'Foid-bearing syenite'], [igneous(0, 70, 5, 25), {}, 'Foid syenite'], [igneous(0, 50, 20, 30), {}, 'Foid monzosyenite'], [igneous(0, 15, 35, 20, { dark: 30 }), sodic, 'Foid monzodiorite'], [igneous(0, 0, 50, 20, { dark: 30 }), calcic, 'Foid gabbro'], [igneous(0, 10, 10, 80), {}, 'Foidolite'],
	]) expect(classify('plutonic', 'iugs', amounts, answers).name, JSON.stringify(amounts)).toBe(name);
});

test('names gabbros by their dark minerals', () => {
	for (const [rest, name] of [
		[{ clinopyroxene: 40 }, 'Gabbro'], [{ orthopyroxene: 40 }, 'Norite'], [{ orthopyroxene: 20, clinopyroxene: 20 }, 'Gabbronorite'], [{ olivine: 40 }, 'Troctolite'],
		[{ olivine: 20, clinopyroxene: 20 }, 'Olivine gabbro'], [{ olivine: 20, orthopyroxene: 20 }, 'Olivine norite'], [{ hornblende: 40 }, 'Hornblende gabbro'], [{ hornblende: 20, clinopyroxene: 20 }, 'Pyroxene hornblende gabbro'], [{ pyroxene: 40 }, 'Gabbro or norite'], [{ dark: 40 }, 'Gabbro'],
	]) expect(classify('plutonic', 'iugs', igneous(0, 0, 60, 0, rest), calcic).name, JSON.stringify(rest)).toBe(name);
});

test('names ultramafic rocks', () => {
	for (const [amounts, name] of [
		[{ olivine: 95, orthopyroxene: 5 }, 'Dunite'], [{ olivine: 70, orthopyroxene: 28, clinopyroxene: 2 }, 'Harzburgite'], [{ olivine: 60, orthopyroxene: 25, clinopyroxene: 15 }, 'Lherzolite'], [{ olivine: 60, clinopyroxene: 40 }, 'Wehrlite'],
		[{ olivine: 5, orthopyroxene: 95 }, 'Orthopyroxenite'], [{ orthopyroxene: 50, clinopyroxene: 50 }, 'Websterite'], [{ olivine: 20, orthopyroxene: 40, clinopyroxene: 40 }, 'Olivine websterite'], [{ olivine: 20, clinopyroxene: 80 }, 'Olivine clinopyroxenite'],
		[{ hornblende: 95, pyroxene: 5 }, 'Hornblendite'], [{ olivine: 60, hornblende: 40 }, 'Hornblende peridotite'], [{ olivine: 60, pyroxene: 20, hornblende: 20 }, 'Pyroxene hornblende peridotite'], [{ pyroxene: 60, hornblende: 40 }, 'Hornblende pyroxenite'], [{ olivine: 60, pyroxene: 40 }, 'Peridotite'], [{ dark: 100 }, 'Ultramafic rock'],
	]) expect(classify('plutonic', 'iugs', amounts).name, JSON.stringify(amounts)).toBe(name);
	expect(classify('plutonic', 'iugs', { plagioclase: 10, olivine: 60, orthopyroxene: 30 }).name, '90% dark is ultramafic').toBe('Harzburgite');
});

test('names volcanic rocks', () => {
	for (const [amounts, name] of [
		[igneous(30, 66, 4, 0), 'Alkali feldspar rhyolite'], [igneous(30, 40, 30, 0), 'Rhyolite'], [igneous(30, 15, 55, 0), 'Dacite'], [igneous(30, 2, 68, 0), 'Dacite'], [igneous(2, 70, 28, 0), 'Trachyte'], [igneous(2, 49, 49, 0), 'Latite'], [igneous(10, 45, 45, 0), 'Quartz latite'],
		[igneous(0, 0, 80, 0, { dark: 20 }), 'Andesite'], [igneous(0, 0, 55, 0, { olivine: 10, dark: 35 }), 'Basalt'], [igneous(0, 70, 5, 25), 'Phonolite'], [igneous(0, 50, 20, 30), 'Tephritic phonolite'],
		[igneous(0, 0, 50, 20, { olivine: 15, dark: 15 }), 'Basanite'], [igneous(0, 0, 50, 20, { olivine: 5, dark: 25 }), 'Tephrite'], [igneous(0, 0, 5, 60, { dark: 35 }), 'Foidite'], [igneous(0, 25, 5, 70), 'Phonolitic foidite'],
	]) expect(classify('volcanic', 'iugs', amounts).name, JSON.stringify(amounts)).toBe(name);
});

test('names sandstones, both ways', () => {
	for (const [quartz, feldspar, fragments, matrix, folk, dott] of [
		[97, 2, 1, 0, 'Quartzarenite', 'Quartz arenite'], [85, 10, 5, 0, 'Subarkose', 'Subarkose'], [85, 5, 10, 0, 'Sublitharenite', 'Sublitharenite'], [50, 45, 5, 0, 'Arkose', 'Arkosic arenite'], [50, 30, 20, 0, 'Lithic arkose', 'Arkosic arenite'],
		[50, 20, 30, 0, 'Feldspathic litharenite', 'Lithic arenite'], [50, 5, 45, 0, 'Litharenite', 'Lithic arenite'], [50, 20, 10, 20, 'Lithic arkose', 'Feldspathic wacke'], [50, 5, 25, 20, 'Litharenite', 'Lithic wacke'], [78, 1, 1, 20, 'Quartzarenite', 'Quartz wacke'],
	]) {
		expect(classify('sandstone', 'folk', { quartz, feldspar, fragments }).name, `Folk ${quartz} ${feldspar} ${fragments}`).toBe(folk);
		expect(classify('sandstone', 'dott', { quartz, feldspar, fragments, matrix }).name, `Dott ${quartz} ${feldspar} ${fragments}`).toBe(dott);
	}
	expect(classify('sandstone', 'dott', { quartz: 10, feldspar: 5, fragments: 5, matrix: 80 }).name).toBe('Mudrock');
	// Chert is a rock fragment to Folk, and quartz to Dott
	expect(classify('sandstone', 'folk', { quartz: 60, chert: 40 }).name).toBe('Litharenite');
	expect(classify('sandstone', 'dott', { quartz: 60, chert: 40, matrix: 0 }).name).toBe('Quartz arenite');
});

test('names limestones', () => {
	for (const [texture, amounts, extended, dunham] of [
		['mud', { small: 5, mud: 95 }, 'Mudstone', 'Mudstone'], ['mud', { small: 30, mud: 70 }, 'Wackestone', 'Wackestone'], ['grains', { small: 70, mud: 30 }, 'Packstone', 'Packstone'], ['grains', { small: 70, cement: 30 }, 'Grainstone', 'Grainstone'],
		['mud', { small: 10, large: 20, mud: 70 }, 'Floatstone', 'Wackestone'], ['grains', { small: 10, large: 60, mud: 30 }, 'Rudstone', 'Packstone'], ['bound', {}, 'Boundstone', 'Boundstone'], ['crystalline', {}, 'Crystalline carbonate', 'Crystalline carbonate'],
	]) {
		expect(classify('limestone', 'embry-klovan', amounts, { texture }).name).toBe(extended);
		expect(classify('limestone', 'dunham', amounts, { texture }).name).toBe(dunham);
	}
	expect(classify('limestone', 'dunham', { small: 50, mud: 50 }).problem).toContain('holds it together');
});

test('names metamorphic rocks, the IUGS way', () => {
	for (const [foliation, amounts, name] of [
		['schist', { quartz: 45, biotite: 30, muscovite: 15, garnet: 10 }, 'Garnet-muscovite-biotite-quartz schist'], ['schist', { quartz: 50, muscovite: 46, kyanite: 1, garnet: 3 }, 'Kyanite-garnet-bearing muscovite-quartz schist'],
		['gneiss', { quartz: 30, alkali: 40, plagioclase: 20, biotite: 10 }, 'Biotite-plagioclase-quartz-alkali feldspar gneiss'], ['granofels', { plagioclase: 60, pyroxene: 40 }, 'Pyroxene-plagioclase granofels'],
		['slate', {}, 'Slate'], ['phyllite', { quartz: 40, muscovite: 60 }, 'Phyllite'],
		[undefined, { quartz: 90, muscovite: 10 }, 'Muscovite quartzite'], [undefined, { carbonate: 98, quartz: 2 }, 'Pure marble'], [undefined, { carbonate: 80, calcsilicate: 20 }, 'Calc-silicate marble'], [undefined, { calcsilicate: 97, carbonate: 3 }, 'Calc-silicate rock'], [undefined, { calcsilicate: 70, carbonate: 30 }, 'Carbonate-silicate rock'],
		[undefined, { hornblende: 55, plagioclase: 45 }, 'Amphibolite'], ['schist', { hornblende: 50, plagioclase: 40, garnet: 10 }, 'Garnet amphibolite'], ['gneiss', { hornblende: 25, plagioclase: 75 }, 'Hornblende-plagioclase gneiss'],
		[undefined, { garnet: 40, omphacite: 50, quartz: 10 }, 'Quartz eclogite'], ['granofels', { garnet: 40, omphacite: 50, plagioclase: 10 }, 'Plagioclase-garnet-omphacite granofels'], [undefined, { serpentine: 95, other: 5 }, 'Serpentinite'],
	]) expect(classify('metamorphic', 'iugs', amounts, { foliation }).name, JSON.stringify(amounts)).toBe(name);
	expect(classify('metamorphic', 'iugs', { quartz: 50, biotite: 50 }).problem).toContain('texture');
});

test('names metamorphic rocks, the BGS way', () => {
	for (const [protolith, amounts, name] of [
		['sediment', { quartz: 60, plagioclase: 30, biotite: 10 }, 'Psammite'], ['sediment', { quartz: 60, plagioclase: 10, muscovite: 30 }, 'Semipelite'], ['sediment', { quartz: 40, muscovite: 40, garnet: 20 }, 'Pelite'], ['sediment', { quartz: 90, muscovite: 10 }, 'Quartzite'],
		['sediment', { quartz: 50, muscovite: 25, carbonate: 25 }, 'Calcareous semipelite'], ['sediment', { carbonate: 50, calcsilicate: 20, quartz: 30 }, 'Metacarbonate rock'], ['sediment', { carbonate: 20, calcsilicate: 50, quartz: 30 }, 'Calc-silicate rock'],
		['igneous', { quartz: 30, alkali: 50, biotite: 20 }, 'Metafelsic rock'], ['igneous', { plagioclase: 45, hornblende: 55 }, 'Metamafic rock'], ['igneous', { serpentine: 95, carbonate: 5 }, 'Meta-ultramafic rock'],
		[undefined, { plagioclase: 45, hornblende: 55 }, 'Amphibolite'], [undefined, { garnet: 40, omphacite: 33, quartz: 27 }, 'Eclogite'], [undefined, { carbonate: 60, quartz: 40 }, 'Marble'],
	]) expect(classify('metamorphic', 'bgs', amounts, { protolith }).name, JSON.stringify(amounts)).toBe(name);
	expect(classify('metamorphic', 'bgs', { quartz: 60, muscovite: 40 }, { protolith: 'sediment' }).name, '40% mica').toBe('Pelite');
});

test('minerals in a different order still count as the same rock', () => {
	const found = Conventions.nearby(conventionOf('metamorphic', 'iugs'), { quartz: 40, biotite: 35, muscovite: 25 }, { foliation: 'schist' }, 5);
	expect(found).toEqual([{ name: 'Muscovite-biotite-quartz schist', share: 100 }]);
});

test('every box has a short name for the bar, and no two in a rock type share one', () => {
	for (const type of Conventions.ROCK_TYPES) for (const convention of type.conventions) {
		const short = convention.inputs.flatMap(group => group.boxes).map(box => box.short);
		expect(short.every(Boolean), type.id).toBe(true);
		expect(new Set(short).size, type.id).toBe(short.length);
	}
});

test('every rock it can name has a description', () => {
	const names = Conventions.CHARTS.flatMap(chart => chart.fields.map(field => field.name)).filter(name => name !== 'No volcanic name');
	// The ones that aren't fields on a chart
	names.push('Olivine norite', 'Olivine gabbronorite', 'Pyroxene hornblende gabbro', 'Pyroxene hornblende norite', 'Pyroxene hornblende gabbronorite', 'Peridotite', 'Ultramafic rock', 'Ultramafic volcanic rock', 'Mudrock', 'Mudstone', 'Wackestone', 'Packstone', 'Grainstone', 'Floatstone', 'Rudstone', 'Boundstone', 'Crystalline carbonate',
		'Slate', 'Phyllite', 'Schist', 'Gneiss', 'Granofels', 'Quartzite', 'Serpentinite', 'Marble', 'Pure marble', 'Calc-silicate rock', 'Carbonate-silicate rock', 'Metacarbonate rock', 'Eclogite', 'Amphibolite', 'Metafelsic rock', 'Metamafic rock', 'Meta-ultramafic rock');
	for (const name of names) {
		const parts = name.split(/,? or |, /), found = Rocks.describe(name);
		expect(found.length, name).toBe(parts.length);
		// By its own name, not only by the rock at its end
		found.forEach((rock, i) => expect(rock.name.toLowerCase(), name).toBe(parts[i].toLowerCase().replace(/^(foid-bearing|calcareous) /, '')));
	}
	expect(Rocks.describe('Garnet-bearing muscovite-biotite-quartz schist').map(rock => rock.name)).toEqual(['Schist']);
	expect(Rocks.describe('Diorite or gabbro, or anorthosite').map(rock => rock.name)).toEqual(['Diorite', 'Gabbro', 'Anorthosite']);
	expect(Rocks.describe('Foid-bearing syenite')[0].text).toContain('under 10% feldspathoid');
});

test('a rock right on a line goes to the field above it', () => {
	expect(classify('plutonic', 'iugs', igneous(20, 40, 40, 0)).name).toBe('Monzogranite');
	expect(classify('plutonic', 'iugs', igneous(19.9, 40.05, 40.05, 0)).name).toBe('Quartz monzonite');
	expect(classify('plutonic', 'iugs', igneous(30, 45.5, 24.5, 0)).name).toBe('Monzogranite');  // 35% of the feldspar
	expect(classify('sandstone', 'folk', { quartz: 95, feldspar: 5 }).name).toBe('Quartzarenite');
	expect(classify('sandstone', 'folk', { quartz: 75, feldspar: 25 }).name).toBe('Subarkose');
});

test('every point on every chart is in exactly one field, and in the one it is drawn in', () => {
	for (const chart of Conventions.CHARTS) {
		const [top, left, right] = chart.poles.map(pole => pole.id);
		const areaOf = shape => Math.abs(shape.reduce((sum, [, a, b], i) => { const [, c, d] = shape[(i + 1) % shape.length]; return sum + a * d - c * b; }, 0)) / 2;
		const shapes = chart.fields.map(field => Charts.corners(chart, field));
		expect(shapes.reduce((sum, shape) => sum + areaOf(shape), 0), `${chart.id}: the fields fill the triangle`).toBeCloseTo(5000, 3);
		shapes.forEach((shape, i) => {
			const centre = [0, 1, 2].map(k => shape.reduce((sum, corner) => sum + corner[k], 0) / shape.length);
			expect(Charts.find(chart, { [top]: centre[0], [left]: centre[1], [right]: centre[2] }), `${chart.id}: ${chart.fields[i].name}`).toBe(chart.fields[i]);
		});
		const lost = [];
		for (let a = 0; a <= 100; a++) for (let b = 0; b <= 100 - a; b++) if (!Charts.find(chart, { [top]: a, [left]: b, [right]: 100 - a - b })) lost.push([a, b]);
		expect(lost, chart.id).toEqual([]);
	}
});

test('point counts and percentages give the same name', () => {
	expect(classify('plutonic', 'iugs', igneous(90, 105, 105, 0, { dark: 30 })).name).toBe('Monzogranite');
	expect(classify('plutonic', 'iugs', igneous(0, 0, 60, 0), sodic).facts.join(' '), 'a gap is dark minerals').toContain('Colour index 40');
	expect(classify('plutonic', 'iugs', igneous(0, 0, 100, 0)).name, 'nothing says how dark it is').toBe('Diorite or gabbro, or anorthosite');
	expect(classify('plutonic', 'iugs', igneous(10, 40, 40, 10)).problem).toContain('Quartz and feldspathoids');
});

test('what it could be: sure in the middle of a field, unsure near a line, and always the same', () => {
	const convention = conventionOf('plutonic');
	const near = (amounts, margin) => Conventions.nearby(convention, amounts, {}, margin);
	expect(near(igneous(40, 30, 30, 0), 2).map(found => found.name)).toEqual(['Monzogranite']);
	const unsure = near(igneous(30, 25, 45, 0), 5);
	expect(unsure.map(found => found.name).slice(0, 2).sort()).toEqual(['Granodiorite', 'Monzogranite']);
	expect(unsure.reduce((sum, found) => sum + found.share, 0)).toBeCloseTo(100, 6);
	expect(near(igneous(30, 25, 45, 0), 5)).toEqual(unsure);
});

test('typing names the rock, draws it, and copies it', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.goto('./');
	await page.getByLabel('Quartz').first().fill('30');
	await page.locator('#plutonic-alkali').fill('35');
	await page.locator('#plutonic-plagioclase').fill('35');
	await expect(page.locator('#rock-name')).toHaveText('Monzogranite');
	await expect(page.locator('.rock-point')).toHaveCount(1);
	await expect(page.locator('.current-field title')).toHaveText('Monzogranite');
	await expect(page.locator('#nearby-list .bar-row').first()).toContainText('Monzogranite');
	await page.click('#copy');
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Monzogranite (IUGS (Le Maitre and others, 2002)): quartz 30, alkali feldspar 35, plagioclase 35');
	await page.locator('#plutonic-quartz').fill('abc');
	await expect(page.locator('#rock-note')).toContainText('numbers only');
	await expect(page.locator('#plutonic-quartz')).toHaveClass(/bad/);
});

test('the bar shows what is in and what is left, and stays at the top', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 700 });
	await page.goto('./');
	await expect(page.locator('#total-left')).toHaveText('100% left');
	await page.locator('#plutonic-quartz').fill('10');
	await page.locator('#plutonic-clinopyroxene').fill('15');
	await expect(page.locator('#total-left')).toHaveText('75% left');
	await expect(page.locator('#total-list button')).toHaveText(['Qz 10%', 'Cpx 15%']);
	const widths = await page.locator('#total-meter').evaluate(meter => [...meter.children].map(part => part.getBoundingClientRect().width / meter.getBoundingClientRect().width));
	expect(widths[0]).toBeCloseTo(0.1, 1);
	expect(widths[1]).toBeCloseTo(0.15, 1);
	await page.locator('#plutonic-plagioclase').fill('75');
	await expect(page.locator('#total-left')).toHaveText('All 100% in');
	await page.locator('#plutonic-plagioclase').fill('80');
	await expect(page.locator('#total-left')).toHaveText('5% over');
	await page.locator('#plutonic-plagioclase').fill('300');
	await expect(page.locator('#total-left')).toHaveText('325 counted');
	await page.evaluate(() => scrollTo(0, 900));
	await expect.poll(() => page.locator('#total').evaluate(bar => Math.round(bar.getBoundingClientRect().top))).toBe(0);
	await page.click('#total-list button:first-child');
	await expect(page.locator('#plutonic-quartz')).toBeFocused();
});

test('metamorphic: a tucked-away mineral opens from the bar, and only the right questions show', async ({ page }) => {
	await page.goto('./');
	await page.click('label:has([value="metamorphic"])');
	await expect(page.locator('#question-protolith')).toBeHidden();
	await page.click('label:has([value="schist"])');
	await page.locator('#metamorphic-quartz').fill('60');
	await page.locator('#metamorphic-muscovite').fill('30');
	await page.click('summary:has-text("Aluminium")');
	await page.locator('#metamorphic-kyanite').fill('10');
	await expect(page.locator('#rock-name')).toHaveText('Kyanite-muscovite-quartz schist');
	await page.click('summary:has-text("Aluminium")');
	await page.click('#total-list button:last-child');
	await expect(page.locator('#metamorphic-kyanite')).toBeFocused();
	await page.click('label:has([value="bgs"])');
	await page.click('label:has([value="sediment"])');
	await expect(page.locator('#rock-name')).toHaveText('Pelite');
	await expect(page.locator('#others')).toHaveText('IUGS: Kyanite-muscovite-quartz schist');
	await page.reload();
	await expect(page.locator('#rock-name')).toHaveText('Pelite');
	await expect(page.locator('#metamorphic-kyanite')).toBeVisible();
});

test('descriptions show with the name, in a tapped field, and in the list of rocks', async ({ page }) => {
	await page.goto('./');
	await page.locator('#plutonic-plagioclase').fill('60');
	await page.locator('#plutonic-olivine').fill('40');
	await page.click('label:has([value="calcic"])');
	await expect(page.locator('#rock-description')).toContainText('troutstone');
	await page.locator('.field', { has: page.locator('title', { hasText: /^Tonalite$/ }) }).click();
	await expect(page.locator('.field-description').first()).toContainText('trondhjemite');
	await page.click('#open-rocks');
	await page.fill('#rocks-search', 'nickel');
	await expect(page.locator('.rock-entry:visible dt')).toContainText(['Norite', 'Peridotite']);
	await page.fill('#rocks-search', 'zzz');
	await expect(page.locator('#rocks-status')).toContainText('Nothing matches');
	await page.click('#rocks [data-close]');
	await expect(page.locator('#rocks')).toBeHidden();
});

// Chrome doesn't slide the page the way an iPhone does, so this stands in for it
test('with an iPhone keyboard up, the bar follows what is on screen', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 800 });
	await page.addInitScript(() => {
		const viewport = Object.assign(new EventTarget(), { height: 800, offsetTop: 0, scale: 1 });
		Object.defineProperty(window, 'visualViewport', { value: viewport });
		window.keyboard = (height, offsetTop) => { Object.assign(viewport, { height, offsetTop }); viewport.dispatchEvent(new Event('resize')); viewport.dispatchEvent(new Event('scroll')); };
	});
	await page.goto('./');
	await page.evaluate(() => scrollTo(0, 500));
	const top = () => page.locator('#total').evaluate(bar => Math.round(bar.getBoundingClientRect().top));
	await expect.poll(top).toBe(0);
	await page.locator('#plutonic-olivine').focus();
	await page.evaluate(() => window.keyboard(450, 120));
	await expect.poll(top).toBe(120);
	await page.evaluate(() => window.keyboard(800, 24));  // put away, though Safari can leave a few pixels behind
	await expect.poll(top).toBe(0);
	// A box that ends up behind the bar is brought out from under it
	await page.evaluate(() => { const box = document.getElementById('plutonic-olivine'); scrollBy(0, box.getBoundingClientRect().top - 130); window.keyboard(450, 120); });
	await expect.poll(() => page.evaluate(() => document.getElementById('plutonic-olivine').getBoundingClientRect().top - document.getElementById('total').getBoundingClientRect().bottom)).toBeGreaterThan(0);
});

test('a refresh keeps the rock, and Clear can be undone', async ({ page }) => {
	await page.goto('./');
	await page.click('label:has([value="sandstone"])');
	await page.locator('#sandstone-quartz').fill('60');
	await page.locator('#sandstone-chert').fill('40');
	await expect(page.locator('#others')).toHaveText('Dott: Quartz arenite');
	await page.click('label:has([value="dott"])');
	await page.reload();
	await expect(page.locator('#rock-name')).toHaveText('Quartz arenite');
	await expect(page.locator('#sandstone-matrix')).toBeVisible();
	await page.click('#clear');
	await expect(page.locator('#sandstone-quartz')).toHaveValue('');
	await page.click('#undo');
	await expect(page.locator('#rock-name')).toHaveText('Quartz arenite');
});

test('tapping a field gives its name, and tapping it again lets go', async ({ page }) => {
	await page.goto('./');
	await page.click('label:has([value="sandstone"])');
	const arkose = page.locator('.field', { has: page.locator('title', { hasText: /^Arkose$/ }) });
	await arkose.click();
	await expect(page.locator('.field-name')).toHaveText('Arkose');
	await arkose.click();
	await expect(page.locator('.field-name')).toContainText('Tap a field');
});

test('the plagioclase type can be picked and unpicked', async ({ page }) => {
	await page.goto('./');
	await page.locator('#plutonic-plagioclase').fill('60');
	await page.locator('#plutonic-orthopyroxene').fill('40');
	await expect(page.locator('#rock-name')).toHaveText('Diorite or gabbro');
	await page.click('label:has([value="calcic"])');
	await expect(page.locator('#rock-name')).toHaveText('Norite');
	await expect(page.locator('.rock-chart')).toHaveCount(2);
	await page.click('label:has([value="calcic"])');
	await expect(page.locator('#rock-name')).toHaveText('Diorite or gabbro');
});

test('on a phone, nothing is wider than the screen', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	await page.goto('./');
	for (const { id } of Conventions.ROCK_TYPES) {
		await page.click(`label:has([value="${id}"])`);
		expect(await page.evaluate(() => document.documentElement.scrollWidth), id).toBeLessThanOrEqual(360);
	}
});
