// The Rock Classifier's tests
import fs from 'node:fs/promises';
import vm from 'node:vm';
import { test, expect, toolTests } from './.site/tests/kit/common.mjs';

toolTests({ name: 'Rock Classifier' });

const script = name => fs.readFile(`../docs/assets/js/${name}.js`, 'utf8');
const { Charts, Conventions, Rocks, Chemistry } = vm.runInNewContext(`${await script('charts')}; ${await script('chemistry')}; ${await script('conventions')}; ${await script('rocks')}; ({ Charts, Conventions, Rocks, Chemistry })`);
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
	const found = Conventions.nearby(conventionOf('metamorphic', 'iugs'), { quartz: 40, biotite: 35, muscovite: 25 }, { foliation: 'schist' }, 5).names;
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
	const names = Conventions.CHARTS.filter(chart => chart.id !== 'jensen').flatMap(chart => chart.fields.map(field => field.name)).filter(name => name !== 'No volcanic name');
	// The ones that aren't fields on a chart
	names.push('Komatiite', 'Meimechite', 'Picrite', 'Boninite', 'Komatiitic basalt', 'Transitional', 'Olivine norite', 'Olivine gabbronorite', 'Pyroxene hornblende gabbro', 'Pyroxene hornblende norite', 'Pyroxene hornblende gabbronorite', 'Peridotite', 'Ultramafic rock', 'Ultramafic volcanic rock', 'Mudrock', 'Mudstone', 'Wackestone', 'Packstone', 'Grainstone', 'Floatstone', 'Rudstone', 'Boundstone', 'Crystalline carbonate',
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

// Certified analyses of real rocks: US Geological Survey reference materials
const BHVO2 = { sio2: 49.9, tio2: 2.73, al2o3: 13.5, fe2o3: 12.3, mgo: 7.23, cao: 11.4, na2o: 2.22, k2o: 0.52, p2o5: 0.27, zr: 172, y: 26, th: 1.2, yb: 2 };  // tholeiitic basalt, Hawaii
const BCR2 = { sio2: 54.1, tio2: 2.26, al2o3: 13.5, fe2o3: 13.8, mgo: 3.59, cao: 7.12, na2o: 3.16, k2o: 1.79, p2o5: 0.35, zr: 188, y: 37, th: 6.2, yb: 3.5 };  // Columbia River flood basalt
const GSP2 = { sio2: 66.6, tio2: 0.66, al2o3: 14.9, fe2o3: 4.9, mgo: 0.96, cao: 2.1, na2o: 2.78, k2o: 5.38, p2o5: 0.29 };  // granodiorite, Silver Plume, Colorado
test('names lavas from their chemistry', () => {
	const hawaii = classify('chemistry', 'lava', BHVO2), facts = hawaii.facts.join(' ');
	expect(hawaii.name).toBe('Basalt');
	expect(facts).toContain('AFM chart: tholeiitic.');
	expect(facts).toContain('Zr/Y 6.62: calc-alkaline.');  // wrong, and known to be for ocean islands: the note says so
	expect(hawaii.notes.join(' ')).toContain('ocean islands');
	expect(classify('chemistry', 'lava', BCR2).name).toBe('Basaltic andesite');
	expect(classify('chemistry', 'lava', BCR2).facts.join(' ')).toContain('AFM chart: tholeiitic.');
	const lava = (sio2, na2o, k2o, rest = {}) => classify('chemistry', 'lava', { sio2, na2o, k2o, al2o3: 100 - sio2 - na2o - k2o, ...rest }).name;
	for (const [sio2, na2o, k2o, name] of [[43, 1, 1, 'Picrobasalt'], [60, 3, 2, 'Andesite'], [67, 4, 2, 'Dacite'], [75, 4, 4, 'Rhyolite'], [49, 4, 2, 'Trachybasalt'], [53, 5, 2, 'Basaltic trachyandesite'], [58, 5, 3.5, 'Trachyandesite'], [65, 6, 5, 'Trachyte or trachydacite'], [44, 4, 2, 'Tephrite or basanite'], [49, 6, 3.5, 'Phonotephrite'], [53, 8, 4, 'Tephriphonolite'], [57, 9, 5, 'Phonolite'], [40, 6, 4, 'Foidite']]) expect(lava(sio2, na2o, k2o), name).toBe(name);
	const rest = (sio2, mgo, tio2) => ({ mgo, tio2, al2o3: 100 - sio2 - mgo - tio2 - 0.5 });
	expect(lava(45, 0.4, 0.1, rest(45, 28, 0.3))).toBe('Komatiite');
	expect(lava(42, 0.4, 0.1, rest(42, 28, 2.5))).toBe('Meimechite');
	expect(lava(46, 0.4, 0.1, rest(46, 14, 1))).toBe('Picrite');
	expect(lava(56, 0.4, 0.1, rest(56, 11, 0.3))).toBe('Boninite');
	expect(classify('chemistry', 'lava', { sio2: 50 }).problem).toContain('Na\u2082O and K\u2082O');
	// Total iron gives the same answer whichever way the lab wrote it
	const { fe2o3, ...others } = BHVO2;
	expect(classify('chemistry', 'lava', { ...others, feo: fe2o3 * 0.8998 }).facts.join(' ')).toContain('AFM chart: tholeiitic.');
	// A typical Cascades-style andesite is calc-alkaline
	expect(classify('chemistry', 'lava', { sio2: 60, tio2: 0.7, al2o3: 17.3, fe2o3: 6.2, mgo: 3.2, cao: 6.3, na2o: 4, k2o: 1.6 }).facts.join(' ')).toContain('AFM chart: calc-alkaline.');
	expect(classify('chemistry', 'lava', { ...BHVO2, loi: 5 }).notes.join(' ')).toContain('altered');
	expect(classify('chemistry', 'lava', { ...BHVO2, loi: 5 }).name, 'water taken out first').toBe('Basalt');
});

test('sorts granites by their aluminium', () => {
	// By hand for GSP-2: 14.9/101.961 = 0.1461; 2.1/56.077 + 2.78/61.979 + 5.38/94.196 = 0.0374 + 0.0449 + 0.0571 = 0.1394; so 1.05
	const silverPlume = classify('chemistry', 'granite', GSP2);
	expect(silverPlume.name).toBe('Weakly peraluminous');
	expect(silverPlume.facts[0]).toContain('is 1.05');
	expect(classify('chemistry', 'granite', { al2o3: 15, cao: 5, na2o: 3.5, k2o: 2.5 }).name).toBe('Metaluminous');
	expect(classify('chemistry', 'granite', { al2o3: 15, cao: 0.6, na2o: 2.5, k2o: 4.5 }).name).toBe('Strongly peraluminous');
	expect(classify('chemistry', 'granite', { al2o3: 10, cao: 0.3, na2o: 5, k2o: 4.5 }).name).toBe('Peralkaline');
});

test('the TAS fields fit together, and each is where it is drawn', () => {
	const tas = Conventions.CHARTS.find(chart => chart.id === 'tas');
	const areaOf = shape => Math.abs(shape.reduce((sum, [x1, y1], i) => { const [x2, y2] = shape[(i + 1) % shape.length]; return sum + x1 * y2 - x2 * y1; }, 0)) / 2;
	expect(tas.fields.reduce((sum, field) => sum + areaOf(field.shape), 0), 'no gaps or overlaps, but for the empty corner under foidite').toBeCloseTo(50 * 18 - 6 * 3, 6);
});

test('reads analyses pasted from a spreadsheet', () => {
	const read = text => ({ ...Chemistry.readPasted(text) });
	expect(read('Sample\tSiO2\tAl2O3\tFe2O3(T)\tLOI\tZr\nunits\t%\t%\t%\t%\tppm\nRG-01\t49.9\t13.5\t12.3\t<0.01\t172\nRG-02\t60\t15\t6\t1\t99')).toEqual({ sio2: 49.9, al2o3: 13.5, fe2o3: 12.3, loi: 0, zr: 172 });
	expect(read('SiO2_pct,TiO2_pct,FeOT,Zr_ppm\n54.1,2.26,12.4,188')).toEqual({ sio2: 54.1, tio2: 2.26, feo: 12.4, zr: 188 });
	expect(read('SiO\u2082 (wt%)\t54.1\nMgO\t3.59\nY (ppm)\t37')).toEqual({ sio2: 54.1, mgo: 3.59, y: 37 });
	expect(read('nothing to see here')).toEqual({});
});

test('a rock right on a line goes to the field above it', () => {
	expect(classify('plutonic', 'iugs', igneous(20, 40, 40, 0)).name).toBe('Monzogranite');
	expect(classify('plutonic', 'iugs', igneous(19.9, 40.05, 40.05, 0)).name).toBe('Quartz monzonite');
	expect(classify('plutonic', 'iugs', igneous(30, 45.5, 24.5, 0)).name).toBe('Monzogranite');  // 35% of the feldspar
	expect(classify('sandstone', 'folk', { quartz: 95, feldspar: 5 }).name).toBe('Quartzarenite');
	expect(classify('sandstone', 'folk', { quartz: 75, feldspar: 25 }).name).toBe('Subarkose');
});

test('every point on every chart is in exactly one field, and in the one it is drawn in', () => {
	for (const chart of Conventions.CHARTS.filter(chart => chart.poles)) {
		const [top, left, right] = chart.poles.map(pole => pole.id);
		const areaOf = shape => Math.abs(shape.reduce((sum, [, a, b], i) => { const [, c, d] = shape[(i + 1) % shape.length]; return sum + a * d - c * b; }, 0)) / 2;
		const shapes = chart.fields.map(field => Charts.corners(chart, field));
		expect(shapes.reduce((sum, shape) => sum + areaOf(shape), 0), `${chart.id}: the fields fill the triangle`).toBeCloseTo(5000, 3);
		shapes.forEach((shape, i) => {
			if (chart.id === 'afm') return;  // its fields bend, so the middle of their corners can be outside them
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
	const near = (amounts, margin) => Conventions.nearby(convention, amounts, {}, margin).names;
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
	await expect(page.locator('#total-left')).toHaveText('0% left');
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
	// Leaving the box lets go at once, before Safari says the keyboard has gone, and going to another keeps it
	await page.locator('#plutonic-hornblende').focus();
	await page.waitForTimeout(100);
	expect(await top()).toBe(120);
	await page.evaluate(() => document.activeElement.blur());
	await expect.poll(top).toBe(0);
	await page.evaluate(() => window.keyboard(800, 24));  // put away, though Safari can leave a few pixels behind
	await expect.poll(top).toBe(0);
	await page.locator('#plutonic-olivine').focus();
	// A box that ends up behind the bar is brought out from under it
	await page.evaluate(() => { const box = document.getElementById('plutonic-olivine'); scrollBy(0, box.getBoundingClientRect().top - 130); window.keyboard(450, 120); });
	await expect.poll(() => page.evaluate(() => document.getElementById('plutonic-olivine').getBoundingClientRect().top - document.getElementById('total').getBoundingClientRect().bottom)).toBeGreaterThan(0);
});

test('chemistry: paste, name, charts and total', async ({ page }) => {
	await page.goto('./');
	await page.click('label:has([value="chemistry"])');
	await page.click('summary:has-text("Paste")');
	await page.fill('#chemistry-paste', 'SiO2\tTiO2\tAl2O3\tFe2O3\tMgO\tCaO\tNa2O\tK2O\tP2O5\tZr\tY\n49.9\t2.73\t13.5\t12.3\t7.23\t11.4\t2.22\t0.52\t0.27\t172\t26');
	await expect(page.locator('.paste-status')).toContainText('Filled in 11 amounts');
	await expect(page.locator('#rock-name')).toHaveText('Basalt');
	await expect(page.locator('#total-left')).toHaveText('Total 100.1');  // the ppm ones aren't in it
	await expect(page.locator('.rock-chart h2')).toHaveText([/TAS/, /AFM/, /Jensen/]);
	await expect(page.locator('.rock-point')).toHaveCount(3);
	await expect(page.locator('#others')).toBeHidden();
	await page.click('label:has([value="granite"])');
	await expect(page.locator('#rock-name')).toHaveText('Metaluminous');
	await expect(page.locator('#chemistry-zr')).toBeHidden();
	await expect(page.getByRole('heading', { name: 'Trace elements' })).toBeHidden();
	await page.reload();
	await expect(page.locator('#rock-name')).toHaveText('Metaluminous');
});

test('the shading covers what it could be, and nothing it couldn\u2019t', () => {
	const convention = conventionOf('plutonic', 'iugs');
	for (const margin of [2, 5, 10]) for (const amounts of [igneous(30, 25, 45, 0), igneous(19, 40, 41, 0), igneous(15, 20, 25, 0, { dark: 40 })]) {
		const { names, spots } = Conventions.nearby(convention, amounts, {}, margin);
		const [[chart, landed]] = spots;
		expect(new Set(landed.map(([top, left, right]) => Charts.find(chart, { quartz: top, alkali: left, plagioclase: right }).name))).toEqual(new Set(names.map(({ name }) => name)));
	}
	// By hand: with 40% dark minerals, 60 is left, so quartz 15 +5 and feldspar 45 -10 is 20 of 55, or 36%, and 10 of 65 is 15%
	const quartz = Conventions.nearby(convention, igneous(15, 20, 25, 0, { dark: 40 }), {}, 5).spots.values().next().value.map(([top]) => top);
	expect(Math.max(...quartz)).toBeGreaterThan(34); expect(Math.max(...quartz)).toBeLessThanOrEqual(36.4);
	expect(Math.min(...quartz)).toBeLessThan(17); expect(Math.min(...quartz)).toBeGreaterThanOrEqual(15.3);
	expect(Charts.outline([[0, 0], [4, 0], [4, 4], [0, 4], [2, 2], [1, 3]]).length).toBe(4);
});

test('the shading grows with the margin, stays under the words, and waits for the last amounts', async ({ page }) => {
	await page.goto('./');
	await page.locator('#plutonic-dark').fill('10');
	await page.locator('#plutonic-quartz').fill('30');
	await page.locator('#plutonic-alkali').fill('30');
	await expect(page.locator('.rock-reach')).toHaveCount(0);
	await page.locator('#plutonic-plagioclase').fill('30');
	const width = async margin => { await page.click(`label:has([name="margin"][value="${margin}"])`); return page.locator('.rock-reach').evaluate(e => e.getBBox().width); };
	const widths = [await width(2), await width(5), await width(10)];
	expect(widths[1]).toBeGreaterThan(widths[0] * 2);
	expect(widths[2]).toBeGreaterThan(widths[1] * 1.7);
	await expect(page.locator('.reach-note')).toContainText('off by up to 10.');
	expect(await page.locator('.rock-chart svg').first().evaluate(svg => { const all = [...svg.children], reach = all.findIndex(e => e.tagName === 'g'); return all.every((e, i) => e.tagName !== 'text' || i > reach); })).toBe(true);
	// The dot is close to the middle of Monzogranite, so its label has moved out of the way
	const gap = await page.locator('.rock-chart svg').first().evaluate(svg => { const dot = svg.querySelector('.rock-point'), label = svg.querySelector('.current-code'); return Math.hypot(dot.getAttribute('cx') - label.getAttribute('x'), dot.getAttribute('cy') - label.getAttribute('y')); });
	expect(gap).toBeGreaterThan(13);
	// A tap goes through it to the field below
	await page.locator('.rock-reach').scrollIntoViewIfNeeded();
	const dot = await page.locator('.rock-reach').boundingBox();
	await page.mouse.click(dot.x + dot.width / 2 + 22, dot.y + dot.height / 2 + 14);
	await expect(page.locator('.picked-field')).toHaveCount(1);
});

test('says when it is unfinished, and what the margin changes', async ({ page }) => {
	await page.goto('./');
	await page.locator('#plutonic-quartz').fill('25');
	await page.locator('#plutonic-pyroxene').fill('15');
	await page.locator('#plutonic-dark').fill('15');
	await expect(page.locator('#rock-note')).toContainText('So far, with 45% left');
	await expect(page.locator('#nearby-note')).toContainText('Fill in the last 45% first');
	await expect(page.locator('#margin-choices')).toBeHidden();
	await page.locator('#plutonic-pyroxene').fill('');
	await page.locator('#plutonic-dark').fill('10');
	await page.locator('#plutonic-alkali').fill('25');
	await page.locator('#plutonic-plagioclase').fill('40');
	await expect(page.locator('#rock-note')).not.toContainText('So far');
	const shares = () => page.locator('#nearby-list .bar-row').allTextContents();
	const at5 = await shares();
	await page.click('label:has([name="margin"][value="10"])');
	expect(await shares()).not.toEqual(at5);
	await page.locator('#plutonic-quartz').fill('40');
	await page.locator('#plutonic-alkali').fill('25');
	await page.locator('#plutonic-plagioclase').fill('25');
	await page.click('label:has([name="margin"][value="2"])');
	await expect(page.locator('#nearby-note')).toContainText('Monzogranite every time');
	// A sandstone's cement isn't asked for, so it's never unfinished
	await page.click('label:has([value="sandstone"])');
	await page.locator('#sandstone-quartz').fill('70');
	await expect(page.locator('#rock-note')).toHaveText('Folk (1980)');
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
