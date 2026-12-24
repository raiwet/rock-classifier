// Naming rocks from a chemical analysis: the oxides in weight %, and a few trace elements in ppm.
// conventions.js puts these on the page. Where the limits come from is in the README.
// Nothing here touches the page.
const Chemistry = (function () {
	// ── The boxes ────────────────────────────────
	const oxide = (id, name, hint) => ({ id, name, short: name, hint, asWritten: true });
	const trace = (id, name) => ({ id, name, short: name, hint: 'ppm', asWritten: true, apart: true });  // apart: not part of the 100%
	const OXIDES = [oxide('sio2', 'SiO\u2082'), oxide('tio2', 'TiO\u2082'), oxide('al2o3', 'Al\u2082O\u2083'), oxide('fe2o3', 'Fe\u2082O\u2083', 'or total iron as Fe\u2082O\u2083'), oxide('feo', 'FeO', 'or total iron as FeO'), oxide('mno', 'MnO'), oxide('mgo', 'MgO'), oxide('cao', 'CaO'), oxide('na2o', 'Na\u2082O'), oxide('k2o', 'K\u2082O'), oxide('p2o5', 'P\u2082O\u2085'), oxide('loi', 'LOI', 'loss on ignition')];
	const TRACES = [trace('zr', 'Zr'), trace('y', 'Y'), trace('th', 'Th'), trace('yb', 'Yb')];
	const MOLAR = { tio2: 79.866, al2o3: 101.961, feo: 71.844, mgo: 40.304, cao: 56.077, na2o: 61.979, k2o: 94.196 };
	const FEO_IN_FE2O3 = 0.8998;

	const isGiven = value => value !== null && value !== undefined;
	const round = (value, digits = 1) => String(Number(value.toFixed(digits)));
	const SILICA = 'sio2', NEEDED = [['sio2', 'SiO\u2082'], ['na2o', 'Na\u2082O'], ['k2o', 'K\u2082O']];
	const asList = names => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
	const missing = (amounts, needed) => needed.filter(([id]) => !isGiven(amounts[id])).map(([, name]) => name);

	// Without the water and gases, and out of 100. A part analysis is left as it was typed.
	function withoutVolatiles(amounts) {
		const total = OXIDES.reduce((sum, { id }) => sum + (id === 'loi' ? 0 : amounts[id] || 0), 0), full = total >= 85;
		const rock = Object.fromEntries(OXIDES.map(({ id }) => [id, (amounts[id] || 0) * (full ? 100 / total : 1)]));
		return { rock: { ...rock, iron: rock.feo + FEO_IN_FE2O3 * rock.fe2o3 }, total, full };
	}

	// ── TAS: total alkalis against silica ────────
	const TAS = { id: 'tas', title: 'TAS (alkalis and silica)', axes: [{ id: 'silica', name: 'SiO\u2082 %', from: 35, to: 85, step: 10, first: 40 }, { id: 'alkalis', name: 'Na\u2082O + K\u2082O %', from: 0, to: 18, step: 4, first: 0 }], fields: [
		{ code: 'Pc', name: 'Picrobasalt', shape: [[41, 0], [45, 0], [45, 3], [41, 3]] },
		{ code: 'B', name: 'Basalt', shape: [[45, 0], [52, 0], [52, 5], [45, 5]] },
		{ code: 'O1', name: 'Basaltic andesite', shape: [[52, 0], [57, 0], [57, 5.9], [52, 5]] },
		{ code: 'O2', name: 'Andesite', shape: [[57, 0], [63, 0], [63, 7], [57, 5.9]] },
		{ code: 'O3', name: 'Dacite', shape: [[63, 0], [77, 0], [69, 8], [63, 7]] },
		{ code: 'R', name: 'Rhyolite', shape: [[77, 0], [85, 0], [85, 18], [69, 18], [69, 8]] },
		{ code: 'S1', name: 'Trachybasalt', shape: [[45, 5], [52, 5], [49.4, 7.3]], sodic: 'hawaiite', potassic: 'potassic trachybasalt' },
		{ code: 'S2', name: 'Basaltic trachyandesite', shape: [[52, 5], [57, 5.9], [53, 9.3], [49.4, 7.3]], sodic: 'mugearite', potassic: 'shoshonite' },
		{ code: 'S3', name: 'Trachyandesite', shape: [[57, 5.9], [63, 7], [57.6, 11.7], [53, 9.3]], sodic: 'benmoreite', potassic: 'latite' },
		{ code: 'T', name: 'Trachyte or trachydacite', shape: [[63, 7], [69, 8], [69, 18], [64.2, 18], [61, 13.5], [57.6, 11.7]] },
		{ code: 'U1', name: 'Tephrite or basanite', shape: [[41, 3], [45, 3], [45, 5], [49.4, 7.3], [45, 9.4], [41, 7]] },
		{ code: 'U2', name: 'Phonotephrite', shape: [[49.4, 7.3], [53, 9.3], [48.4, 11.5], [45, 9.4]] },
		{ code: 'U3', name: 'Tephriphonolite', shape: [[53, 9.3], [57.6, 11.7], [52.5, 14], [48.4, 11.5]] },
		{ code: 'Ph', name: 'Phonolite', shape: [[57.6, 11.7], [61, 13.5], [64.2, 18], [52.5, 18], [52.5, 14]] },
		{ code: 'F', name: 'Foidite', shape: [[35, 3], [41, 3], [41, 7], [45, 9.4], [48.4, 11.5], [52.5, 14], [52.5, 18], [35, 18]] },
	] };

	// ── AFM: tholeiitic or calc-alkaline ─────────
	// The line between them, as [iron, alkalis, magnesium]
	const AFM_LINE = [[35, 60, 5], [37.9, 55, 7.1], [40.8, 50, 9.2], [43.8, 45, 11.2], [46.7, 40, 13.3], [49.6, 35, 15.4], [52.5, 30, 17.5], [54.1, 26.4, 19.5], [54.5, 23, 22.5], [53.5, 20.5, 26], [51, 19.1, 29.9], [46.9, 18.1, 35], [42.8, 17.1, 40.1], [38.6, 16.2, 45.2], [34.5, 15.2, 50.3]];
	const AFM = { id: 'afm', title: 'AFM (alkalis, iron and magnesium)', poles: [{ id: 'iron', name: 'FeO (all iron)' }, { id: 'alkalis', name: 'Na\u2082O + K\u2082O' }, { id: 'mgo', name: 'MgO' }], fields: [
		{ name: 'Tholeiitic', label: [75, 12.5, 12.5], shape: [[100, 0, 0], [0, 100, 0], ...AFM_LINE, [0, 0, 100]] },
		{ name: 'Calc-alkaline', shape: [[0, 100, 0], ...AFM_LINE, [0, 0, 100]] },
	] };

	// ── Jensen: for lavas whose alkalis have moved ──
	const JENSEN = { id: 'jensen', title: 'Jensen (for altered lavas)', poles: [{ id: 'iron', name: 'Iron + titanium' }, { id: 'aluminium', name: 'Aluminium' }, { id: 'magnesium', name: 'Magnesium' }], fields: [
		{ name: 'Komatiite', shape: [[40, 0, 60], [0, 0, 100], [0, 40, 60]] },
		{ name: 'Komatiitic basalt', shape: [[85, 0, 15], [40, 0, 60], [0, 40, 60], [0, 50, 50], [70, 15, 15]] },
		{ name: 'High-magnesium tholeiitic basalt', shape: [[0, 50, 50], [12, 52, 36], [25, 50, 25], [35, 32.5, 32.5]] },
		{ name: 'High-iron tholeiitic basalt', shape: [[85, 15, 0], [70, 15, 15], [35, 32.5, 32.5], [25, 50, 25], [29, 52, 19], [50, 50, 0]] },
		{ name: 'Tholeiitic andesite', shape: [[50, 50, 0], [29, 52, 19], [25, 60, 15], [40, 60, 0]] },
		{ name: 'Tholeiitic dacite', shape: [[40, 60, 0], [25, 60, 15], [20, 70, 10], [30, 70, 0]] },
		{ name: 'Tholeiitic rhyolite', shape: [[30, 70, 0], [20, 70, 10], [10, 90, 0]] },
		{ name: 'Calc-alkaline basalt', shape: [[0, 60, 40], [25, 60, 15], [29, 52, 19], [25, 50, 25], [12, 52, 36], [0, 50, 50]] },
		{ name: 'Calc-alkaline andesite', shape: [[0, 70, 30], [20, 70, 10], [25, 60, 15], [0, 60, 40]] },
		{ name: 'Calc-alkaline dacite', shape: [[0, 80, 20], [15, 80, 5], [20, 70, 10], [0, 70, 30]] },
		{ name: 'Calc-alkaline rhyolite', shape: [[10, 90, 0], [15, 80, 5], [0, 80, 20], [0, 100, 0]] },
		{ name: 'Very rich in iron and titanium', shape: [[100, 0, 0], [85, 0, 15], [70, 15, 15], [85, 15, 0]] },
	] };

	// ── Aluminium against calcium, sodium and potassium ──
	const ALUMINIUM = { id: 'aluminium', title: 'Aluminium index', axes: [{ id: 'cnk', name: 'Al / (Ca + Na + K)', from: 0.5, to: 2, step: 0.5, first: 0.5 }, { id: 'nk', name: 'Al / (Na + K)', from: 0.5, to: 3, step: 0.5, first: 0.5 }], fields: [
		{ code: '1', name: 'Peralkaline', shape: [[0.5, 0.5], [1, 0.5], [1, 1], [0.5, 1]] },
		{ code: '2', name: 'Metaluminous', shape: [[0.5, 1], [1, 1], [1, 3], [0.5, 3]] },
		{ code: '3', name: 'Weakly peraluminous', shape: [[1, 1], [1.1, 1.1], [1.1, 3], [1, 3]] },
		{ code: '4', name: 'Strongly peraluminous', shape: [[1.1, 1.1], [2, 2], [2, 3], [1.1, 3]] },
	] };

	const triangle = (chart, amounts) => { const point = Charts.shares(chart, amounts); return point && { chart, point, field: Charts.find(chart, point) }; };
	// A point past the edge of a square chart is shown at its edge
	const square = (chart, values) => {
		const point = Object.fromEntries(chart.axes.map(axis => [axis.id, Math.min(axis.to, Math.max(axis.from, values[axis.id]))]));
		return { chart, point, field: Charts.find(chart, point) };
	};

	// ── Notes both ways of using it share ────────
	function startNotes(amounts, total, full) {
		const notes = [];
		if (!full) notes.push(`Only ${round(total)}% of the rock is filled in, so the numbers were used as they are. Add the other oxides for a fair answer.`);
		if (amounts.loi > 3) notes.push(`Its loss on ignition is ${round(amounts.loi)}%, so it\u2019s probably altered. Sodium, potassium and calcium may have moved.`);
		return notes;
	}
	const startFacts = (full, total) => full ? [`Worked out without water and gases, and rescaled to 100 (the oxides add up to ${round(total)}).`] : [];

	// ── Lavas ────────────────────────────────────
	function classifyLava(amounts) {
		if (!isGiven(amounts[SILICA])) return {};
		const lacking = missing(amounts, NEEDED);
		if (lacking.length) return { problem: `Add ${asList(lacking)}. Type 0 if there\u2019s none.` };
		const { rock, total, full } = withoutVolatiles(amounts), alkalis = rock.na2o + rock.k2o, { sio2, mgo, tio2 } = rock;
		const notes = startNotes(amounts, total, full), facts = [`SiO\u2082 ${round(sio2)}%, Na\u2082O + K\u2082O ${round(alkalis)}%.`];
		if (sio2 > 85) return { problem: 'Over 85% silica is too much for a lava. It may be silicified, or not igneous.' };
		const tas = square(TAS, { silica: sio2, alkalis }), plots = [tas];

		// The high-magnesium lavas come before the chart
		let name = tas.field && tas.field.name;
		const isHigh = isGiven(amounts.mgo) && isGiven(amounts.tio2);
		if (isHigh && sio2 > 52 && mgo > 8 && tio2 < 0.5) name = 'Boninite';
		else if (isHigh && sio2 > 30 && sio2 <= 52 && mgo > 18 && alkalis < 2) name = tio2 < 1 ? 'Komatiite' : 'Meimechite';
		else if (isHigh && sio2 > 30 && sio2 <= 52 && mgo > 12 && alkalis < 3) name = 'Picrite';
		const special = tas.field && name !== tas.field.name;
		if (special) facts.push(`Named from its magnesium (MgO ${round(mgo)}%) and titanium, not from the TAS chart.`);
		if (!name) return { problem: 'It\u2019s off the TAS chart. Check the numbers, or it may not be a lava.' };
		if (tas.field && tas.field.sodic && !special) facts.push(rock.na2o - 2 >= rock.k2o ? `Sodic, so you can call it ${tas.field.sodic}.` : `Potassic, so you can call it ${tas.field.potassic}.`);

		// Which series? Only for rocks that aren't alkaline
		const isBasalt = tas.field && tas.field.code === 'B';
		const alkaline = !tas.field || /^[SUFT]|Ph/.test(tas.field.code) || (isBasalt && alkalis > 2 + (sio2 - 45) * 3 / 7);
		const hasIron = isGiven(amounts.fe2o3) || isGiven(amounts.feo), series = new Set();
		if (!special) facts.push(alkaline ? 'Alkaline, so tholeiitic and calc-alkaline don\u2019t apply.' : 'Subalkaline.');
		if (!alkaline && hasIron && isGiven(amounts.mgo)) {
			const afm = triangle(AFM, { iron: rock.iron, alkalis, mgo });
			if (afm.point.alkalis > 60 || afm.point.mgo > 50.3) notes.push('It\u2019s past the end of the line on the AFM chart, so that chart can\u2019t place it.');
			else {
				plots.push(afm);
				series.add(afm.field.name);
				facts.push(`AFM chart: ${afm.field.name.toLowerCase()}.`);
			}
		}
		if (!alkaline) for (const [top, bottom, label, low, high] of [['zr', 'y', 'Zr/Y', 2.8, 4.5], ['th', 'yb', 'Th/Yb', 0.35, 0.8]]) {
			if (!(amounts[top] >= 0 && isGiven(amounts[top]) && amounts[bottom] > 0)) continue;
			const ratio = amounts[top] / amounts[bottom], found = ratio < low ? 'Tholeiitic' : ratio <= high ? 'Transitional' : 'Calc-alkaline';
			series.add(found);
			facts.push(`${label} ${round(ratio, 2)}: ${found.toLowerCase()}.`);
		}
		if (series.size > 1) notes.push('Those don\u2019t all agree. Go by Zr/Y and Th/Yb if it\u2019s altered. They can call basalts from ocean islands and plateaus calc-alkaline when they aren\u2019t, so go by the AFM chart for a fresh one.');
		else if (!alkaline && !series.size && !special) notes.push('Add iron and MgO, or Zr, Y, Th and Yb, to tell tholeiitic from calc-alkaline.');
		if (!alkaline && hasIron && isGiven(amounts.mgo) && isGiven(amounts.al2o3)) {
			const jensen = triangle(JENSEN, { iron: rock.iron / MOLAR.feo + rock.tio2 / MOLAR.tio2, aluminium: 2 * rock.al2o3 / MOLAR.al2o3, magnesium: rock.mgo / MOLAR.mgo });
			plots.push(jensen);
			facts.push(`Jensen chart: ${jensen.field.name.toLowerCase()}.`);
		}
		facts.push(...startFacts(full, total));
		return { name, plots, facts, notes };
	}

	// ── Granites ─────────────────────────────────
	function classifyGranite(amounts) {
		if (!isGiven(amounts.al2o3)) return isGiven(amounts[SILICA]) ? { problem: 'Add Al\u2082O\u2083, CaO, Na\u2082O and K\u2082O.' } : {};
		const lacking = missing(amounts, [['cao', 'CaO'], ['na2o', 'Na\u2082O'], ['k2o', 'K\u2082O']]);
		if (lacking.length) return { problem: `Add ${asList(lacking)}. Type 0 if there\u2019s none.` };
		const moles = id => (amounts[id] || 0) / MOLAR[id], soda = moles('na2o') + moles('k2o');
		if (!(soda > 0)) return { problem: 'With no sodium or potassium, it isn\u2019t a granite.' };
		const nk = moles('al2o3') / soda, cnk = moles('al2o3') / (soda + moles('cao'));
		const made = square(ALUMINIUM, { cnk, nk }), { name } = nk < 1 ? { name: 'Peralkaline' } : cnk < 1 ? { name: 'Metaluminous' } : cnk <= 1.1 ? { name: 'Weakly peraluminous' } : { name: 'Strongly peraluminous' };
		made.field = ALUMINIUM.fields.find(field => field.name === name);
		const notes = amounts.loi > 3 ? [`Its loss on ignition is ${round(amounts.loi)}%, so it\u2019s probably altered. Losing sodium or calcium makes a granite look S-type.`] : [];
		if (amounts.sio2 > 0 && amounts.sio2 < 56) notes.push('It has little silica for a granite. The index still works, but the S- and I-type labels are for granites.');
		if (cnk > 1.5) notes.push('An index this high usually means alteration, or a rock that was a sediment.');
		return { name, plots: [made], facts: [`Al / (Ca + Na + K) is ${round(cnk, 2)}, and Al / (Na + K) is ${round(nk, 2)}, counted in molecules.`, {
			'Peralkaline': 'Neither S- nor I-type. Peralkaline granites are usually A-type.',
			'Metaluminous': 'Points to I-type. Some A-types plot here too.',
			'Weakly peraluminous': 'Could be either: S-types usually have more, but evolved I-types reach this too.',
			'Strongly peraluminous': 'Points to S-type. Check for muscovite, cordierite, garnet or sillimanite.',
		}[name]], notes };
	}

	// ── A row pasted from a spreadsheet ──────────
	// Names above numbers, or names beside them. Takes the first sample if there are several.
	const BOX_FOR = Object.fromEntries([...OXIDES, ...TRACES].map(({ id }) => [id, id]));
	Object.assign(BOX_FOR, { fe2o3t: 'fe2o3', tfe2o3: 'fe2o3', fe2o3tot: 'fe2o3', fe2o3total: 'fe2o3', feot: 'feo', tfeo: 'feo', feotot: 'feo', feototal: 'feo', lossonignition: 'loi' });
	const plain = text => text.normalize('NFKC').toLowerCase().replace(/\b(wt|pct|ppm|percent|weight)\b|_(wt|pct|ppm|percent)\b/g, '').replace(/[^a-z0-9]/g, '');  // NFKC: small 2s to plain ones
	const amountOf = text => { const tidy = text.trim().replace(/%$/, ''); return /^<\s*\d*\.?\d+$/.test(tidy) ? 0 : /^\d*\.?\d+$/.test(tidy) || /^\d+\.$/.test(tidy) ? Number(tidy) : null; };  // "<0.01" is as good as none
	function readPasted(text) {
		const rows = text.split(/\r?\n/).map(line => (/\t/.test(line) ? line.split('\t') : /[,;]/.test(line) ? line.split(/[,;]/) : line.trim().split(/\s+/)).map(cell => cell.trim().replace(/^"|"$/g, ''))).filter(row => row.some(Boolean));
		const found = {};
		const add = (name, cell) => { const id = BOX_FOR[plain(name)], amount = amountOf(cell || ''); if (id && amount !== null && !(id in found)) found[id] = amount; };
		const head = rows.findIndex(row => row.filter(cell => BOX_FOR[plain(cell)]).length > 1);
		if (head >= 0) {
			const names = rows[head], isKnown = i => BOX_FOR[plain(names[i])];
			const sample = rows.slice(head + 1).find(row => row.filter((cell, i) => i < names.length && isKnown(i) && amountOf(cell) !== null).length > 1);  // past a row of units
			if (sample) names.forEach((name, i) => add(name, sample[i]));
		} else for (const row of rows) add(row[0], row.slice(1).find(cell => amountOf(cell) !== null));
		return found;
	}

	const BOXES = [{ title: 'Oxides, in weight %', boxes: OXIDES }];
	return {
		CHARTS: [TAS, AFM, JENSEN, ALUMINIUM], readPasted,
		CONVENTIONS: [
			{ id: 'lava', name: 'Volcanic', source: 'IUGS TAS chart (Le Bas and others, 1986)', assay: true, charts: [TAS], inputs: [...BOXES, { title: 'Trace elements, in ppm', boxes: TRACES }], questions: [], classify: classifyLava },
			{ id: 'granite', name: 'Granite', source: 'Aluminium saturation index (Shand; Chappell and White)', assay: true, charts: [ALUMINIUM], inputs: BOXES, questions: [], classify: classifyGranite },
		],
	};
})();
