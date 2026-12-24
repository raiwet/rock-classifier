// The rock types, their conventions, and what each one asks for.
//
// To add a convention: add it to its rock type in ROCK_TYPES, with
//   inputs     the boxes to fill in, in groups (folded: tucked away until needed). A box's short
//              name is for the bar at the top: the usual mineral abbreviation where there is one
//   questions  anything that isn't a percentage, as pills
//   classify   takes the amounts typed in and gives back { name, plots, facts, notes },
//              or { problem } when it can't name the rock. Add `same` when names that differ only
//              in word order should count as one in "What it could be". Its limits belong in a chart
//              (see charts.js), so they're drawn as well as used.
//   partial    true when it leaves something out on purpose (a sandstone's cement), so what's
//              typed in needn't reach 100
//   assay      true for a chemical analysis, which is off by a share of each number, and
//              needn't add up to exactly 100
// A rock type whose conventions answer different questions is `unrelated`, so they aren't compared.
// Naming from chemistry is in chemistry.js.
// Nothing here touches the page. Where the limits come from is in the README.
const Conventions = (function () {
	const sum = list => list.reduce((total, value) => total + (value || 0), 0);
	const round = value => String(Math.round(value));
	const lower = name => name.charAt(0).toLowerCase() + name.slice(1);
	const plot = (chart, amounts) => { const point = Charts.shares(chart, amounts); return point && { chart, point, field: Charts.find(chart, point) }; };
	const rescaled = ({ chart, point }) => chart.poles.filter(pole => point[pole.id] > 0).map(pole => `${lower(pole.name)} ${round(point[pole.id])}`).join(', ');

	// ── Igneous: the IUGS double triangle ────────
	// Field numbers are the IUGS ones. ratio is plagioclase out of all the feldspar.
	const FELDSPAR = [[0, 10], [10, 35], [35, 65], [65, 90], [90, 100]];
	const across = (codes, pole, limit, ratios) => codes.map((code, i) => ({ code, limits: { [pole]: limit, ratio: ratios[i] } }));
	const QUARTZ_FIELDS = [
		{ code: '1a', limits: { quartz: [90, 100] } }, { code: '1b', limits: { quartz: [60, 90] } },
		...across(['2', '3a', '3b', '4', '5'], 'quartz', [20, 60], FELDSPAR),
		...across(['6*', '7*', '8*', '9*', '10*'], 'quartz', [5, 20], FELDSPAR),
		...across(['6', '7', '8', '9', '10'], 'quartz', [0, 5], FELDSPAR),
	];
	const FOID_FIELDS = [
		...across(["6'", "7'", "8'", "9'", "10'"], 'foid', [0, 10], FELDSPAR),
		...across(['11', '12', '13', '14'], 'foid', [10, 60], [[0, 10], [10, 50], [50, 90], [90, 100]]),
	];
	const QUARTZ = { id: 'quartz', name: 'Quartz', short: 'Qz' }, ALKALI = { id: 'alkali', name: 'Alkali feldspar', short: 'Afs' }, PLAGIOCLASE = { id: 'plagioclase', name: 'Plagioclase', short: 'Pl' }, FOID = { id: 'foid', name: 'Feldspathoids', short: 'Foid' };
	// Two triangles that share their bottom edge: quartz above, feldspathoids below (never both in one rock)
	function doubleTriangle(names, foidRich) {
		const named = fields => fields.map(field => ({ ...field, name: names[field.code] }));
		const above = { id: 'qapf', title: 'QAPF', poles: [QUARTZ, ALKALI, PLAGIOCLASE], fields: named(QUARTZ_FIELDS) };
		const below = { id: 'qapf', title: 'QAPF', poles: [FOID, ALKALI, PLAGIOCLASE], fields: named([...FOID_FIELDS, ...foidRich]), upsideDown: true };
		above.partner = below;
		below.partner = above;
		return { above, below };
	}

	const PLUTONIC = doubleTriangle({
		'1a': 'Quartzolite', '1b': 'Quartz-rich granitoid', '2': 'Alkali feldspar granite', '3a': 'Syenogranite', '3b': 'Monzogranite', '4': 'Granodiorite', '5': 'Tonalite',
		'6*': 'Quartz alkali feldspar syenite', '7*': 'Quartz syenite', '8*': 'Quartz monzonite', '9*': 'Quartz monzodiorite or quartz monzogabbro', '10*': 'Quartz diorite, quartz gabbro or quartz anorthosite',
		'6': 'Alkali feldspar syenite', '7': 'Syenite', '8': 'Monzonite', '9': 'Monzodiorite or monzogabbro', '10': 'Diorite, gabbro or anorthosite',
		"6'": 'Foid-bearing alkali feldspar syenite', "7'": 'Foid-bearing syenite', "8'": 'Foid-bearing monzonite', "9'": 'Foid-bearing monzodiorite or foid-bearing monzogabbro', "10'": 'Foid-bearing diorite, foid-bearing gabbro or foid-bearing anorthosite',
		'11': 'Foid syenite', '12': 'Foid monzosyenite', '13': 'Foid monzodiorite or foid monzogabbro', '14': 'Foid diorite or foid gabbro', '15': 'Foidolite',
	}, [{ code: '15', limits: { foid: [60, 100] } }]);

	const VOLCANIC = doubleTriangle({
		'1a': 'No volcanic name', '1b': 'No volcanic name', '2': 'Alkali feldspar rhyolite', '3a': 'Rhyolite', '3b': 'Rhyolite', '4': 'Dacite', '5': 'Dacite',
		'6*': 'Quartz alkali feldspar trachyte', '7*': 'Quartz trachyte', '8*': 'Quartz latite', '9*': 'Andesite or basalt', '10*': 'Andesite or basalt',
		'6': 'Alkali feldspar trachyte', '7': 'Trachyte', '8': 'Latite', '9': 'Andesite or basalt', '10': 'Andesite or basalt',
		"6'": 'Foid-bearing alkali feldspar trachyte', "7'": 'Foid-bearing trachyte', "8'": 'Foid-bearing latite', "9'": 'Andesite or basalt', "10'": 'Andesite or basalt',
		'11': 'Phonolite', '12': 'Tephritic phonolite', '13': 'Phonolitic tephrite or phonolitic basanite', '14': 'Tephrite or basanite',
		'15a': 'Phonolitic foidite', '15b': 'Tephritic foidite or basanitic foidite', '15c': 'Foidite',
	}, [{ code: '15a', limits: { foid: [60, 90], ratio: [0, 50] } }, { code: '15b', limits: { foid: [60, 90], ratio: [50, 100] } }, { code: '15c', limits: { foid: [90, 100] } }]);

	// ── Ultramafic: over 90% dark minerals ───────
	const OLIVINE = { id: 'olivine', name: 'Olivine', short: 'Ol' }, ORTHOPYROXENE = { id: 'orthopyroxene', name: 'Orthopyroxene', short: 'Opx' }, CLINOPYROXENE = { id: 'clinopyroxene', name: 'Clinopyroxene', short: 'Cpx' }, PYROXENE = { id: 'pyroxene', name: 'Pyroxene', short: 'Px' }, HORNBLENDE = { id: 'hornblende', name: 'Hornblende', short: 'Hbl' };
	const ULTRAMAFIC = { id: 'ultramafic', title: 'Ultramafic rocks', poles: [OLIVINE, ORTHOPYROXENE, CLINOPYROXENE], fields: [
		{ name: 'Dunite', limits: { olivine: [90, 100] } },
		{ name: 'Harzburgite', limits: { olivine: [40, 90], clinopyroxene: [0, 5] } },
		{ name: 'Lherzolite', limits: { olivine: [40, 90], orthopyroxene: [5, 100], clinopyroxene: [5, 100] } },
		{ name: 'Wehrlite', limits: { olivine: [40, 90], orthopyroxene: [0, 5] } },
		{ name: 'Orthopyroxenite', limits: { orthopyroxene: [90, 100] } },
		{ name: 'Clinopyroxenite', limits: { clinopyroxene: [90, 100] } },
		{ name: 'Olivine orthopyroxenite', limits: { olivine: [5, 40], clinopyroxene: [0, 5], orthopyroxene: [0, 90] } },
		{ name: 'Olivine websterite', limits: { olivine: [5, 40], orthopyroxene: [5, 90], clinopyroxene: [5, 90] } },
		{ name: 'Olivine clinopyroxenite', limits: { olivine: [5, 40], orthopyroxene: [0, 5], clinopyroxene: [0, 90] } },
		{ name: 'Websterite', limits: { olivine: [0, 5], orthopyroxene: [0, 90], clinopyroxene: [0, 90] } },
	] };
	const ULTRAMAFIC_HORNBLENDE = { id: 'ultramafic-hornblende', title: 'Ultramafic rocks, with hornblende', poles: [OLIVINE, PYROXENE, HORNBLENDE], fields: [
		{ name: 'Dunite', limits: { olivine: [90, 100] } },
		{ name: 'Pyroxene peridotite', limits: { olivine: [40, 90], hornblende: [0, 5] } },
		{ name: 'Pyroxene hornblende peridotite', limits: { olivine: [40, 90], pyroxene: [5, 100], hornblende: [5, 100] } },
		{ name: 'Hornblende peridotite', limits: { olivine: [40, 90], pyroxene: [0, 5] } },
		{ name: 'Pyroxenite', limits: { pyroxene: [90, 100] } },
		{ name: 'Hornblendite', limits: { hornblende: [90, 100] } },
		{ name: 'Olivine pyroxenite', limits: { olivine: [5, 40], hornblende: [0, 5], pyroxene: [0, 90] } },
		{ name: 'Olivine hornblende pyroxenite', limits: { olivine: [5, 40], hornblende: [5, 100], pyroxene: [0, 90], ratio: [0, 50] } },
		{ name: 'Olivine pyroxene hornblendite', limits: { olivine: [5, 40], pyroxene: [5, 100], hornblende: [0, 90], ratio: [50, 100] } },
		{ name: 'Olivine hornblendite', limits: { olivine: [5, 40], pyroxene: [0, 5], hornblende: [0, 90] } },
		{ name: 'Hornblende pyroxenite', limits: { olivine: [0, 5], pyroxene: [0, 90], ratio: [0, 50] } },
		{ name: 'Pyroxene hornblendite', limits: { olivine: [0, 5], hornblende: [0, 90], ratio: [50, 100] } },
	] };

	// ── Gabbros, by their dark minerals ──────────
	const ENDS = [{ name: 'Anorthosite', limits: { plagioclase: [90, 100] } }, { name: 'Plagioclase-bearing ultramafic rock', limits: { plagioclase: [0, 10] } }];
	const GABBRO_PYROXENE = { id: 'gabbro-pyroxene', title: 'Gabbros, by pyroxene', poles: [PLAGIOCLASE, ORTHOPYROXENE, CLINOPYROXENE], fields: [...ENDS,
		{ name: 'Norite', limits: { plagioclase: [10, 90], clinopyroxene: [0, 5] } },
		{ name: 'Gabbronorite', limits: { plagioclase: [10, 90], orthopyroxene: [5, 100], clinopyroxene: [5, 100] } },
		{ name: 'Gabbro', limits: { plagioclase: [10, 90], orthopyroxene: [0, 5] } },
	] };
	const GABBRO_OLIVINE = { id: 'gabbro-olivine', title: 'Gabbros, with olivine', poles: [PLAGIOCLASE, PYROXENE, OLIVINE], fields: [...ENDS,
		{ name: 'Gabbro, norite or gabbronorite', limits: { plagioclase: [10, 90], olivine: [0, 5] }, rename: kind => kind },
		{ name: 'Olivine gabbro, norite or gabbronorite', limits: { plagioclase: [10, 90], pyroxene: [5, 100], olivine: [5, 100] }, rename: kind => `Olivine ${lower(kind)}` },
		{ name: 'Troctolite', limits: { plagioclase: [10, 90], pyroxene: [0, 5] } },
	] };
	const GABBRO_HORNBLENDE = { id: 'gabbro-hornblende', title: 'Gabbros, with hornblende', poles: [PLAGIOCLASE, PYROXENE, HORNBLENDE], fields: [...ENDS,
		{ name: 'Gabbro, norite or gabbronorite', limits: { plagioclase: [10, 90], hornblende: [0, 5] }, rename: kind => kind },
		{ name: 'Pyroxene hornblende gabbro, norite or gabbronorite', limits: { plagioclase: [10, 90], pyroxene: [5, 100], hornblende: [5, 100] }, rename: kind => `Pyroxene hornblende ${lower(kind)}` },
		{ name: 'Hornblende gabbro', limits: { plagioclase: [10, 90], pyroxene: [0, 5] } },
	] };

	const DARK = ['olivine', 'orthopyroxene', 'clinopyroxene', 'pyroxene', 'hornblende', 'dark'];
	const isGiven = value => value !== null && value !== undefined;

	// Dark minerals out of the whole rock, or null when nothing says. If none are typed in and the
	// rest falls short of 100, the gap is taken to be dark minerals.
	function fillGap(amounts) {
		if (DARK.some(id => isGiven(amounts[id]))) return amounts;
		const light = sum([amounts.quartz, amounts.alkali, amounts.plagioclase, amounts.foid]);
		return light > 0 && light < 99.5 ? { ...amounts, dark: 100 - light, gap: true } : amounts;
	}
	function colourIndex(amounts) {
		if (!DARK.some(id => isGiven(amounts[id]))) return null;
		const dark = sum(DARK.map(id => amounts[id])), all = dark + sum([amounts.quartz, amounts.alkali, amounts.plagioclase, amounts.foid]);
		return all > 0 ? 100 * dark / all : null;
	}
	const describeColour = index => `Colour index ${round(index)} (${index < 10 ? 'hololeucocratic' : index < 35 ? 'leucocratic' : index < 65 ? 'mesocratic' : index < 90 ? 'melanocratic' : 'holomelanocratic'})`;
	const BOTH = { problem: 'Quartz and feldspathoids don\u2019t crystallize together, so one of them must be 0.' };

	// What both igneous conventions start with
	function startIgneous(amounts, charts) {
		if (amounts.quartz > 0 && amounts.foid > 0) return BOTH;
		const index = colourIndex(amounts), foids = amounts.foid > 0;
		const main = plot(foids ? charts.below : charts.above, amounts);
		const facts = main ? [`Light minerals out of 100: ${rescaled(main)}.`] : [];
		if (index !== null) facts.push(`${describeColour(index)}.${amounts.gap ? ' The gap up to 100% was counted as dark minerals.' : ''}`);
		return { index, main, facts, notes: [] };
	}

	function classifyPlutonic(amounts, answers) {
		const start = startIgneous(amounts, PLUTONIC);
		if (start.problem) return start;
		const { index, main, facts, notes } = start;
		if (index !== null && index >= 90 - 1e-9) return classifyUltramafic(amounts, facts.slice(-1), notes);
		if (!main) return {};
		const code = main.field.code, plots = [main], calcic = answers['plagioclase-type'] === 'calcic', sodic = answers['plagioclase-type'] === 'sodic';
		let name = main.field.name;
		const prefix = { '9*': 'Quartz ', '10*': 'Quartz ', "9'": 'Foid-bearing ', "10'": 'Foid-bearing ', '13': 'Foid ', '14': 'Foid ' }[code] || '';
		const called = rock => prefix ? prefix + rock : rock.charAt(0).toUpperCase() + rock.slice(1);
		const isTen = ['10', '10*', "10'"].includes(code);
		if (isTen && index !== null && index < 10) name = called('anorthosite');
		else if (isTen || code === '14') {
			name = calcic ? called('gabbro') : sodic ? called('diorite') : `${called('diorite')} or ${lower(called('gabbro'))}${isTen && index === null ? `, or ${lower(called('anorthosite'))}` : ''}`;
			if (!calcic && !sodic) notes.push('Pick the plagioclase type to tell diorite from gabbro.');
			if (isTen && index === null) notes.push('Add the dark minerals: under 10% makes it an anorthosite.');
			if (code === '10' && calcic) {
				const detail = nameGabbro(amounts);
				if (detail) { name = detail.name; plots.push(detail.plot); } else notes.push('Add olivine, pyroxene or hornblende for a more exact name, like norite or troctolite.');
			}
		} else if (['9', '9*', "9'", '13'].includes(code)) {
			name = calcic ? called('monzogabbro') : sodic ? called('monzodiorite') : `${called('monzodiorite')} or ${lower(called('monzogabbro'))}`;
			if (!calcic && !sodic) notes.push('Pick the plagioclase type to tell monzodiorite from monzogabbro.');
		}
		if (amounts.foid > 0) notes.push('Use the feldspathoid\u2019s own name in place of \u201cfoid\u201d where you know it, like nepheline syenite.');
		return { name, plots, facts, notes };
	}

	function nameGabbro(amounts) {
		const { plagioclase, olivine, hornblende, orthopyroxene, clinopyroxene } = amounts;
		const pyroxene = sum([orthopyroxene, clinopyroxene, amounts.pyroxene]);
		if (!(sum([olivine, hornblende, pyroxene]) > 0)) return null;
		const byPyroxene = plot(GABBRO_PYROXENE, { plagioclase, orthopyroxene, clinopyroxene });
		const all = sum([plagioclase, pyroxene, olivine, hornblende]), split = !(amounts.pyroxene > 0);
		const [ortho, clino] = [orthopyroxene || 0, clinopyroxene || 0].map(value => 100 * value / sum([plagioclase, pyroxene]));
		const kind = !split ? 'Gabbro or norite' : ortho >= 5 && clino >= 5 ? 'Gabbronorite' : ortho > clino ? 'Norite' : 'Gabbro';
		const chart = (hornblende || 0) / all >= 0.05 && (hornblende || 0) >= (olivine || 0) ? GABBRO_HORNBLENDE : (olivine || 0) / all >= 0.05 || !split ? GABBRO_OLIVINE : GABBRO_PYROXENE;
		const made = chart === GABBRO_PYROXENE ? byPyroxene : plot(chart, { plagioclase, pyroxene, olivine, hornblende });
		if (made.field.name === 'Anorthosite') return null;  // its other dark minerals are what make it a gabbro
		let name = made.field.rename ? made.field.rename(kind) : made.field.name;
		if (chart === GABBRO_OLIVINE && (hornblende || 0) / all >= 0.05) name = `Hornblende-bearing ${lower(name)}`;
		if (chart === GABBRO_HORNBLENDE && (olivine || 0) / all >= 0.05) name = `Olivine-bearing ${lower(name)}`;
		return { name, plot: made };
	}

	function classifyUltramafic(amounts, facts, notes) {
		const pyroxene = sum([amounts.orthopyroxene, amounts.clinopyroxene, amounts.pyroxene]), known = sum([amounts.olivine, pyroxene, amounts.hornblende]);
		if (!(known > 0)) return { name: 'Ultramafic rock', plots: [], facts, notes: ['Add olivine, pyroxene and hornblende to name it.'] };
		const hornblende = (amounts.hornblende || 0) / known >= 0.05;
		const made = hornblende || amounts.pyroxene > 0 ? plot(ULTRAMAFIC_HORNBLENDE, { ...amounts, pyroxene }) : plot(ULTRAMAFIC, amounts);
		let name = made.field.name;
		if (name === 'Pyroxene peridotite') { name = 'Peridotite'; notes.push('Split the pyroxene into orthopyroxene and clinopyroxene to tell harzburgite, lherzolite and wehrlite apart.'); }
		if (known < (amounts.dark || 0)) notes.push('More than half of its dark minerals aren\u2019t on this chart, so treat the name with care.');
		return { name, plots: [made], facts: [`Out of 100: ${rescaled(made)}.`, ...facts], notes };
	}

	function classifyVolcanic(amounts) {
		const start = startIgneous(amounts, VOLCANIC);
		if (start.problem) return start;
		const { index, main, facts, notes } = start;
		if (index !== null && index >= 90 - 1e-9) return { name: 'Ultramafic volcanic rock', plots: [], facts: facts.slice(-1), notes: ['Rocks like picrite and komatiite are named from their chemistry.'] };
		if (!main) return {};
		const code = main.field.code;
		let name = main.field.name;
		if (code.startsWith('1') && code.length === 2 && 'ab'.includes(code[1])) notes.push('No lava has this much quartz. It may be altered, silicified, or not volcanic.');
		if (/^(9|10)[*']?$/.test(code)) {
			if (index === null) notes.push('Add the dark minerals: 35% or more points to basalt.');
			else name = index >= 35 ? 'Basalt' : 'Andesite';
			notes.push('Silica settles it: andesite has over 52% SiO\u2082, basalt less.');
		}
		if (['13', '14', '15b'].includes(code) && isGiven(amounts.olivine)) {
			const all = sum([amounts.quartz, amounts.alkali, amounts.plagioclase, amounts.foid, amounts.olivine, amounts.dark]);
			const basanite = 100 * amounts.olivine / all > 10;
			name = { '13': basanite ? 'Phonolitic basanite' : 'Phonolitic tephrite', '14': basanite ? 'Basanite' : 'Tephrite', '15b': basanite ? 'Basanitic foidite' : 'Tephritic foidite' }[code];
		} else if (['13', '14', '15b'].includes(code)) notes.push('Add olivine: over 10% makes it basanite, less makes it tephrite.');
		return { name, plots: [main], facts, notes };
	}

	// ── Sandstones ───────────────────────────────
	const GRAINS = [QUARTZ, { id: 'feldspar', name: 'Feldspar' }, { id: 'fragments', name: 'Rock fragments' }];
	const FOLK = { id: 'folk', title: 'Folk', poles: GRAINS, fields: [
		{ name: 'Quartzarenite', limits: { quartz: [95, 100] } },
		{ name: 'Subarkose', limits: { quartz: [75, 95], ratio: [0, 50] } }, { name: 'Sublitharenite', limits: { quartz: [75, 95], ratio: [50, 100] } },
		{ name: 'Arkose', limits: { quartz: [0, 75], ratio: [0, 25] } }, { name: 'Lithic arkose', limits: { quartz: [0, 75], ratio: [25, 50] } },
		{ name: 'Feldspathic litharenite', limits: { quartz: [0, 75], ratio: [50, 75] } }, { name: 'Litharenite', limits: { quartz: [0, 75], ratio: [75, 100] } },
	] };
	const ARENITE = { id: 'arenite', title: 'Arenites', poles: GRAINS, fields: [
		{ name: 'Quartz arenite', limits: { quartz: [95, 100] } },
		{ name: 'Subarkose', limits: { quartz: [0, 95], feldspar: [0, 25], ratio: [0, 50] } }, { name: 'Sublitharenite', limits: { quartz: [0, 95], fragments: [0, 25], ratio: [50, 100] } },
		{ name: 'Arkosic arenite', limits: { feldspar: [25, 100], ratio: [0, 50] } }, { name: 'Lithic arenite', limits: { fragments: [25, 100], ratio: [50, 100] } },
	] };
	const WACKE = { id: 'wacke', title: 'Wackes', poles: GRAINS, fields: [
		{ name: 'Quartz wacke', limits: { quartz: [95, 100] } },
		{ name: 'Feldspathic wacke', limits: { quartz: [0, 95], ratio: [0, 50] } }, { name: 'Lithic wacke', limits: { quartz: [0, 95], ratio: [50, 100] } },
	] };

	function classifyFolk({ quartz, chert, feldspar, fragments }) {
		const made = plot(FOLK, { quartz, feldspar, fragments: sum([fragments, chert]) });
		return made ? { name: made.field.name, plots: [made], facts: [`Grains out of 100: ${rescaled(made)}.`], notes: chert > 0 ? ['Folk counts chert as a rock fragment.'] : [] } : {};
	}
	function classifyDott({ quartz, chert, feldspar, fragments, matrix }) {
		const grains = sum([quartz, chert, feldspar, fragments]), share = grains + (matrix || 0) > 0 ? 100 * (matrix || 0) / (grains + (matrix || 0)) : 0;
		if (share > 75) return { name: 'Mudrock', plots: [], facts: [`Matrix ${round(share)}% of the rock.`], notes: ['Over 75% matrix is a mudrock, not a sandstone.'] };
		const made = plot(share < 15 - 1e-9 ? ARENITE : WACKE, { quartz: sum([quartz, chert]), feldspar, fragments });
		if (!made) return {};
		const notes = chert > 0 ? ['Dott counts chert with the quartz.'] : [];
		if (!isGiven(matrix)) notes.push('No matrix was entered, so it\u2019s taken to be under 15%.');
		return { name: made.field.name, plots: [made], facts: [`Grains out of 100: ${rescaled(made)}.`, ...(isGiven(matrix) ? [`Matrix ${round(share)}% of the rock.`] : [])], notes };
	}

	// ── Limestones: by what holds them together ──
	function classifyDunham(amounts, answers, coarse) {
		const texture = answers.texture, mud = amounts.mud || 0, large = amounts.large || 0, grains = (amounts.small || 0) + large, all = grains + mud + (amounts.cement || 0);
		if (texture === 'bound') return { name: 'Boundstone', plots: [], facts: ['Its parts grew together where they are, like a reef.'], notes: coarse ? ['By what built it: framestone (a rigid frame), bindstone (crusts that bind) or bafflestone (stalks that trap mud).'] : [] };
		if (texture === 'crystalline') return { name: 'Crystalline carbonate', plots: [], facts: ['Its original texture is gone.'], notes: [] };
		if (!(all > 0)) return {};
		if (!texture) return { problem: 'Pick what holds it together.' };
		const share = value => 100 * value / all, facts = [`Grains ${round(share(grains))}%, lime mud ${round(share(mud))}%${large > 0 ? `, grains over 2 mm ${round(share(large))}%` : ''}.`];
		if (texture === 'mud' && !(mud > 0)) return { problem: 'Held up by mud, so it needs some lime mud.' };
		if (coarse && share(large) > 10) return { name: texture === 'mud' ? 'Floatstone' : 'Rudstone', plots: [], facts, notes: [] };
		const name = texture === 'mud' ? (share(grains) < 10 ? 'Mudstone' : 'Wackestone') : share(mud) < 1 ? 'Grainstone' : 'Packstone';
		return { name, plots: [], facts, notes: name === 'Mudstone' ? ['This is a lime mudstone, not the clay-rich kind.'] : [] };
	}

	// ── Metamorphic rocks ────────────────────────
	const METAMORPHIC_BOXES = [
		{ title: 'Common minerals', boxes: [QUARTZ, ALKALI, PLAGIOCLASE, { id: 'muscovite', name: 'Muscovite', short: 'Ms', hint: 'and sericite' }, { id: 'biotite', name: 'Biotite', short: 'Bt' }, { id: 'chlorite', name: 'Chlorite', short: 'Chl' }, HORNBLENDE, { id: 'garnet', name: 'Garnet', short: 'Grt' }] },
		{ title: 'Aluminium-rich minerals', folded: true, boxes: [{ id: 'andalusite', name: 'Andalusite', short: 'And' }, { id: 'kyanite', name: 'Kyanite', short: 'Ky' }, { id: 'sillimanite', name: 'Sillimanite', short: 'Sil' }, { id: 'staurolite', name: 'Staurolite', short: 'St' }, { id: 'cordierite', name: 'Cordierite', short: 'Crd' }] },
		{ title: 'Carbonate and calc-silicates', folded: true, boxes: [{ id: 'carbonate', name: 'Carbonate', short: 'Cb', hint: 'calcite, dolomite' }, { id: 'calcsilicate', name: 'Calc-silicates', short: 'Ca-sil', hint: 'diopside, tremolite, wollastonite' }] },
		{ title: 'Other minerals', folded: true, boxes: [{ id: 'epidote', name: 'Epidote', short: 'Ep' }, { id: 'actinolite', name: 'Actinolite', short: 'Act' }, { id: 'glaucophane', name: 'Glaucophane', short: 'Gln' }, { id: 'pyroxene', name: 'Pyroxene', short: 'Px', hint: 'not omphacite' }, { id: 'omphacite', name: 'Omphacite', short: 'Omp' }, OLIVINE, { id: 'serpentine', name: 'Serpentine', short: 'Srp' }, { id: 'talc', name: 'Talc', short: 'Tlc' }, { id: 'other', name: 'Other', short: 'Other', hint: 'oxides, graphite, titanite' }] },
	];
	const METAMORPHIC_MINERALS = METAMORPHIC_BOXES.flatMap(group => group.boxes);
	const DARK_METAMORPHIC = ['biotite', 'chlorite', 'hornblende', 'garnet', 'epidote', 'actinolite', 'glaucophane', 'pyroxene', 'omphacite', 'olivine', 'serpentine', 'talc', 'other'];
	const INDEX_MINERALS = ['garnet', 'andalusite', 'kyanite', 'sillimanite', 'staurolite', 'cordierite', 'glaucophane'];  // say how hot and deep it got, so they're named even under 5%
	const FOLIATION = { id: 'foliation', title: 'Texture', options: [['slate', 'Slate'], ['phyllite', 'Phyllite'], ['schist', 'Schist'], ['gneiss', 'Gneiss'], ['granofels', 'Not foliated']] };
	const PROTOLITH = { id: 'protolith', title: 'What it was before', options: [['sediment', 'Sediment'], ['igneous', 'Igneous rock']] };

	// Every amount as a share of the whole rock, or null for an empty rock
	function sharesOfRock(amounts) {
		const total = sum(Object.values(amounts));
		return total > 0 ? Object.fromEntries(Object.entries(amounts).map(([id, value]) => [id, 100 * (value || 0) / total])) : null;
	}

	// Its minerals in front of `root`, least first: those of 5% or more, and index minerals under
	// that as "-bearing". `implied` are the ones the root already says.
	function withMinerals(rock, root, implied = []) {
		const listed = METAMORPHIC_MINERALS.filter(({ id }) => rock[id] > 0 && id !== 'other' && !implied.includes(id)).sort((a, b) => rock[a.id] - rock[b.id]);
		const word = { calcsilicate: 'calc-silicate', alkali: 'alkali feldspar' };
		const major = listed.filter(({ id }) => rock[id] >= 5 - 1e-9), minor = listed.filter(({ id }) => rock[id] < 5 - 1e-9 && INDEX_MINERALS.includes(id));
		const join = minerals => minerals.map(({ id }) => word[id] || id).join('-');
		const name = [minor.length ? `${join(minor)}-bearing` : '', join(major), root].filter(Boolean).join(' ');
		return { name: name.charAt(0).toUpperCase() + name.slice(1), same: [root, ...major.map(({ id }) => id).sort(), '/', ...minor.map(({ id }) => id).sort()].join(' ') };
	}
	const isAmphibolite = rock => rock.hornblende + rock.plagioclase >= 75 - 1e-9 && rock.hornblende >= 30 - 1e-9 && rock.hornblende >= 0.5 * sum(DARK_METAMORPHIC.map(id => rock[id]));
	const NO_TEXTURE = { problem: 'Pick its texture to name it.' };
	const byTexture = (rock, foliation) => withMinerals(rock, foliation);
	const FINE = { slate: 'Slate', phyllite: 'Phyllite' };

	function classifyMetamorphic(amounts, { foliation }) {
		const rock = sharesOfRock(amounts), notes = [], facts = [];
		if (FINE[foliation] && !(rock && (rock.quartz > 80 || rock.carbonate > 50))) return { name: FINE[foliation], plots: [], facts: ['Named from its texture. Its grains are usually too fine to measure by eye.'], notes };
		if (!rock) return {};
		if (rock.other >= 5) notes.push(`\u201cOther\u201d is ${round(rock.other)}% of the rock and isn\u2019t in the name. Add what it is yourself.`);
		let made = null;
		if (rock.quartz > 80) made = withMinerals(rock, 'quartzite', ['quartz']);
		else if (rock.serpentine > 80) made = withMinerals(rock, 'serpentinite', ['serpentine']);
		else if (rock.carbonate > 50) {
			made = rock.carbonate > 95 ? { name: 'Pure marble' } : withMinerals(rock, 'marble', ['carbonate']);
			if (rock.carbonate <= 95) facts.push('An impure marble: 95% carbonate or less.');
		} else if (rock.calcsilicate > 50) made = rock.carbonate < 5 ? { name: 'Calc-silicate rock' } : { name: 'Carbonate-silicate rock' };
		else if (rock.garnet + rock.omphacite > 75 && rock.garnet >= 5 && rock.omphacite >= 5 && !(rock.plagioclase > 0)) made = withMinerals(rock, 'eclogite', ['garnet', 'omphacite']);
		else if (isAmphibolite(rock)) made = withMinerals(rock, 'amphibolite', ['hornblende', 'plagioclase']);
		if (made) {
			if (foliation && !FINE[foliation]) facts.push(`From its minerals and texture alone: ${lower(byTexture(rock, foliation).name)}.`);
			return { ...made, plots: [], facts, notes };
		}
		if (!foliation) return NO_TEXTURE;
		return { ...byTexture(rock, foliation), plots: [], facts: ['Minerals run from least to most.'], notes };
	}

	// The BGS way: what it was before, then its amounts. "Mica" is everything that isn't quartz,
	// feldspar, carbonate or a calc-silicate.
	const across3 = (top, prefix) => [['Psammite', [0, 20]], ['Semipelite', [20, 40]], ['Pelite', [40, 100]]].map(([name, ratio]) => ({ name: prefix ? `${prefix} ${lower(name)}` : name, limits: { calcium: top, ratio } }));
	const METASEDIMENT = { id: 'metasediment', title: 'Once a sediment', poles: [{ id: 'calcium', name: 'Carbonate and calc-silicates' }, { id: 'felsic', name: 'Quartz and feldspar' }, { id: 'mica', name: 'Mica and others' }], fields: [
		...across3([0, 10]), ...across3([10, 50], 'Calcareous'), { name: 'Metacarbonate rock or calc-silicate rock', limits: { calcium: [50, 100] } },
	] };
	function classifyBgs(amounts, { foliation, protolith }) {
		const rock = sharesOfRock(amounts);
		if (!rock) return {};
		const calcium = rock.carbonate + rock.calcsilicate, felsic = rock.quartz + rock.alkali + rock.plagioclase;
		if (protolith === 'sediment') {
			const made = plot(METASEDIMENT, { calcium, felsic, mica: 100 - calcium - felsic });
			let name = made.field.name;
			if (calcium >= 50) name = rock.carbonate > rock.calcsilicate ? 'Metacarbonate rock' : 'Calc-silicate rock';
			else if (100 * rock.quartz / (100 - calcium) > 80) name = calcium >= 10 ? 'Calcareous quartzite' : 'Quartzite';
			return { name, plots: [made], facts: [`Out of 100: ${rescaled(made)}.`], notes: name.toLowerCase().includes('quartzite') ? ['A psammite with over 80% quartz is a quartzite.'] : [] };
		}
		if (protolith === 'igneous') {
			const dark = sum(DARK_METAMORPHIC.map(id => rock[id]));
			return { name: dark >= 90 - 1e-9 ? 'Meta-ultramafic rock' : dark > 35 ? 'Metamafic rock' : 'Metafelsic rock', plots: [], facts: [`Dark minerals ${round(dark)}%.`], notes: ['If you know the rock it was, use that instead, like metagabbro.'] };
		}
		const notes = ['Pick what it was before, if you can tell, for a more exact name.'];
		if (rock.garnet + rock.omphacite > 70 && rock.garnet >= 5 && rock.omphacite >= 5 && !(rock.plagioclase > 0)) return { name: 'Eclogite', plots: [], facts: [], notes };
		if (isAmphibolite(rock)) return { name: 'Amphibolite', plots: [], facts: [], notes };
		if (calcium > 50) return { name: 'Marble', plots: [], facts: [], notes };
		if (!foliation) return { problem: 'Pick what it was before, or its texture.' };
		return FINE[foliation] ? { name: FINE[foliation], plots: [], facts: [], notes } : { ...byTexture(rock, foliation), plots: [], facts: [], notes };
	}

	// ── What's on the page ───────────────────────
	const LIGHT_BOXES = { title: 'Light minerals', boxes: [QUARTZ, ALKALI, PLAGIOCLASE, { ...FOID, hint: 'nepheline, leucite, sodalite' }] };
	ALKALI.hint = 'K-feldspar and albite';
	const PLUTONIC_BOXES = [LIGHT_BOXES, { title: 'Dark minerals', boxes: [OLIVINE, ORTHOPYROXENE, CLINOPYROXENE, { ...PYROXENE, hint: 'if you can\u2019t tell which' }, HORNBLENDE, { id: 'dark', name: 'Other', short: 'Other', hint: 'biotite, garnet, oxides' }] }];
	const VOLCANIC_BOXES = [LIGHT_BOXES, { title: 'Dark minerals', boxes: [OLIVINE, { id: 'dark', name: 'Other', short: 'Other', hint: 'pyroxene, hornblende, biotite' }] }];
	const SAND_BOXES = [QUARTZ, { id: 'chert', name: 'Chert', short: 'Chert' }, { id: 'feldspar', name: 'Feldspar', short: 'Fsp', hint: 'and granite or gneiss bits' }, { id: 'fragments', name: 'Rock fragments', short: 'Frag', hint: 'fine-grained' }];
	const LIME_BOXES = [{ id: 'small', name: 'Grains up to 2 mm', short: 'Small' }, { id: 'large', name: 'Grains over 2 mm', short: 'Large' }, { id: 'mud', name: 'Lime mud', short: 'Mud' }, { id: 'cement', name: 'Cement and pores', short: 'Cement' }];
	const TEXTURE = { id: 'texture', title: 'What holds it together?', options: [['mud', 'Mud'], ['grains', 'Touching grains'], ['bound', 'It grew that way'], ['crystalline', 'Can\u2019t tell, recrystallized']] };

	const ROCK_TYPES = [
		{ id: 'plutonic', name: 'Plutonic', conventions: [{ id: 'iugs', name: 'IUGS', source: 'IUGS (Le Maitre and others, 2002)', prepare: fillGap, charts: [PLUTONIC.above], inputs: PLUTONIC_BOXES, questions: [{ id: 'plagioclase-type', title: 'Plagioclase type', options: [['sodic', 'Below An50'], ['calcic', 'Above An50']] }], classify: classifyPlutonic }] },
		{ id: 'volcanic', name: 'Volcanic', conventions: [{ id: 'iugs', name: 'IUGS', source: 'IUGS (Le Maitre and others, 2002)', prepare: fillGap, charts: [VOLCANIC.above], inputs: VOLCANIC_BOXES, questions: [], classify: classifyVolcanic }] },
		{ id: 'sandstone', name: 'Sandstone', conventions: [
			{ id: 'folk', name: 'Folk', source: 'Folk (1980)', partial: true, charts: [FOLK], inputs: [{ title: 'What it\u2019s made of', boxes: SAND_BOXES }], questions: [], classify: classifyFolk },
			{ id: 'dott', name: 'Dott', source: 'Dott (1964), as revised by Pettijohn and others', partial: true, charts: [ARENITE], inputs: [{ title: 'What it\u2019s made of', boxes: [...SAND_BOXES, { id: 'matrix', name: 'Matrix', short: 'Matrix', hint: 'mud between the grains' }] }], questions: [], classify: classifyDott },
		] },
		{ id: 'limestone', name: 'Limestone', conventions: [
			{ id: 'embry-klovan', name: 'Embry and Klovan', source: 'Dunham (1962), as extended by Embry and Klovan (1971)', charts: [], inputs: [{ title: 'What it\u2019s made of', boxes: LIME_BOXES }], questions: [TEXTURE], classify: (amounts, answers) => classifyDunham(amounts, answers, true) },
			{ id: 'dunham', name: 'Dunham', source: 'Dunham (1962)', charts: [], inputs: [{ title: 'What it\u2019s made of', boxes: LIME_BOXES }], questions: [TEXTURE], classify: (amounts, answers) => classifyDunham(amounts, answers, false) },
		] },
		{ id: 'metamorphic', name: 'Metamorphic', conventions: [
			{ id: 'iugs', name: 'IUGS', source: 'IUGS (Fettes and Desmons, 2007)', charts: [], inputs: METAMORPHIC_BOXES, questions: [FOLIATION], classify: classifyMetamorphic },
			{ id: 'bgs', name: 'BGS', source: 'British Geological Survey (Robertson, 1999)', charts: [METASEDIMENT], inputs: METAMORPHIC_BOXES, questions: [PROTOLITH, FOLIATION], classify: classifyBgs },
		] },
		{ id: 'chemistry', name: 'Chemistry', pick: 'Kind of rock', unrelated: true, paste: true, conventions: Chemistry.CONVENTIONS },
	];
	const CHARTS = [METASEDIMENT, PLUTONIC.above, PLUTONIC.below, VOLCANIC.above, VOLCANIC.below, ULTRAMAFIC, ULTRAMAFIC_HORNBLENDE, GABBRO_PYROXENE, GABBRO_OLIVINE, GABBRO_HORNBLENDE, FOLK, ARENITE, WACKE, ...Chemistry.CHARTS];

	// Names a rock. amounts are numbers, or null for a box left empty.
	const classify = (convention, amounts, answers = {}) => convention.classify(convention.prepare ? convention.prepare(amounts) : amounts, answers);

	// What it could be if every amount typed in were off by up to `margin` points (or, for a
	// chemical analysis, by up to that % of each number). Gives back
	//   names   what it could be called, and how often each came up
	//   spots   for each chart, everywhere on it the rock landed
	// The random numbers start the same every time, so the same rock always gets the same answer.
	const TRIES = 2000;
	function nearby(convention, typed, answers, margin) {
		const amounts = convention.prepare ? convention.prepare(typed) : typed, scale = Math.max(1, sum(Object.values(amounts).filter(Number.isFinite)) / 100), counts = new Map(), spots = new Map();
		let seed = 1, named = 0;
		const random = () => { seed = seed * 48271 % 2147483647; return seed / 2147483647; };
		for (let i = 0; i < TRIES; i++) {
			const moved = Object.fromEntries(Object.entries(amounts).map(([id, value]) => [id, value > 0 && value !== true ? Math.max(0, value + (2 * random() - 1) * margin * (convention.assay ? value / 100 : scale)) : value]));
			const { name, same = name, plots = [] } = convention.classify(moved, answers);
			if (!name) continue;
			for (const { chart, point } of plots) {
				if (!point) continue;
				if (!spots.has(chart)) spots.set(chart, []);
				spots.get(chart).push(Charts.partsOf(chart).map(id => point[id]));
			}
			named++;
			if (!counts.has(same)) counts.set(same, new Map());
			counts.get(same).set(name, (counts.get(same).get(name) || 0) + 1);
		}
		// Names that count as one go by the rock's own name if that's among them, or else the commonest
		const own = classify(convention, typed, answers).name;
		const names = [...counts.values()].map(names => {
			const [commonest] = [...names].sort((a, b) => b[1] - a[1])[0];
			return { name: names.has(own) ? own : commonest, share: 100 * sum([...names.values()]) / named };
		}).sort((a, b) => b.share - a.share);
		return { names, spots };
	}

	return { ROCK_TYPES, CHARTS, classify, nearby };
})();
