(function () {
	const $ = id => document.getElementById(id);
	const el = (tag, set, ...inside) => { const made = Object.assign(document.createElement(tag), set); made.append(...inside); return made; };
	const drawn = (tag, set, ...inside) => { const made = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [name, value] of Object.entries(set)) made.setAttribute(name, value); made.append(...inside); return made; };
	const picked = name => (document.querySelector(`[name="${name}"]:checked`) || {}).value;
	const pills = (name, options, first) => options.map(([value, text]) => el('label', {}, el('input', { type: 'radio', name, value, checked: value === first }), el('span', { textContent: text })));

	// ── What's typed in, kept for this browser tab so a refresh doesn't lose it ──
	const STORAGE_KEY = 'rock-classifier';
	let typed = {};  // by rock type, then by box: switching convention keeps the numbers
	try { typed = JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || {}; } catch (e) {}
	const keep = () => { try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(typed)); } catch (e) {} };

	// A number, null for an empty box, or NaN for something that isn't a number
	const read = text => { const typedIn = (text || '').trim().replace(/\s*%$/, '').replace(',', '.'); return typedIn === '' ? null : /^(\d+\.?\d*|\.\d+)$/.test(typedIn) ? Number(typedIn) : NaN; };

	const tidy = value => String(Math.round(value * 10) / 10);  // for showing

	// ── The page: a part for each rock type ──────
	$('rock-types').append(...pills('view', Conventions.ROCK_TYPES.map(type => [type.id, type.name]), Conventions.ROCK_TYPES[0].id));
	for (const type of Conventions.ROCK_TYPES) {
		const part = el('div', { id: `type-${type.id}`, className: 'rock-type' });
		if (type.conventions.length > 1) {
			const row = el('div', { className: 'choices' }, ...pills(`convention-${type.id}`, type.conventions.map(convention => [convention.id, convention.name]), type.conventions[0].id));
			row.setAttribute('role', 'radiogroup');
			row.setAttribute('aria-label', type.pick || 'Convention');
			part.append(el('section', {}, el('h2', { textContent: type.pick || 'Convention' }), row));
		}
		if (type.paste) part.append(pasteBox(type));
		// Every question and box any of its conventions asks for, once each
		const made = new Set();
		for (const question of [...type.conventions].sort((a, b) => b.questions.length - a.questions.length).flatMap(convention => convention.questions)) if (!made.has(question.id)) {
			made.add(question.id);
			const row = el('div', { className: 'choices' }, ...pills(question.id, question.options));
			row.dataset.unpick = '';
			row.setAttribute('role', 'radiogroup');
			row.setAttribute('aria-label', question.title);
			part.append(el('section', { className: 'question', id: `question-${question.id}` }, el('h2', { textContent: question.title }), row));
		}
		for (const { inputs } of [...type.conventions].sort((a, b) => b.inputs.flatMap(group => group.boxes).length - a.inputs.flatMap(group => group.boxes).length)) {
			for (const group of inputs) {
				const boxes = group.boxes.filter(box => !made.has(box.id)).map(box => { made.add(box.id); return amountBox(type, box); });
				if (!boxes.length) continue;
				const grid = el('div', { className: 'amount-boxes' }, ...boxes);
				part.append(group.folded
					? el('details', { className: 'more-minerals', open: group.boxes.some(box => (typed[type.id] || {})[box.id]) }, el('summary', { textContent: group.title }), grid)
					: el('section', {}, el('h2', { textContent: group.title }), grid));
			}
		}
		// Percentages first, then what the plagioclase is
		if (type.id === 'plutonic') part.append(part.querySelector('.question'));
		$('types').append(part);
	}

	// Fills in the boxes from a row copied out of a spreadsheet
	function pasteBox(type) {
		const id = `${type.id}-paste`, box = el('textarea', { id, rows: 3, autocomplete: 'off', spellcheck: false }), status = el('p', { className: 'paste-status' });
		status.setAttribute('role', 'status');
		box.addEventListener('input', () => {
			if (!box.value.trim()) { status.textContent = ''; return; }
			const found = Chemistry.readPasted(box.value), ids = Object.keys(found);
			if (!ids.length) { status.textContent = 'Couldn\u2019t find any amounts. Copy the row of names (SiO2, Al2O3\u2026) along with the row of numbers.'; return; }
			fillIn(type.id, Object.fromEntries(ids.map(id => [id, String(found[id])])));
			status.textContent = `Filled in ${ids.length} ${ids.length === 1 ? 'amount' : 'amounts'}. Check them below.`;
		});
		return el('details', { className: 'more-minerals' }, el('summary', { textContent: 'Paste from a spreadsheet' }), el('label', { htmlFor: id }, 'The row of names and a row of numbers', el('span', { className: 'box-hint', textContent: 'with several samples, it takes the first' })), box, status);
	}

	function amountBox(type, box) {
		const id = `${type.id}-${box.id}`;
		const input = el('input', { type: 'text', id, inputMode: 'decimal', autocomplete: 'off', enterKeyHint: 'next', value: (typed[type.id] || {})[box.id] || '' });
		input.addEventListener('input', () => { (typed[type.id] = typed[type.id] || {})[box.id] = input.value; keep(); update(); });
		input.addEventListener('focus', () => setTimeout(() => { if (document.activeElement === input) input.select(); }, 0));
		input.addEventListener('keydown', e => {  // on to the next box, and the last one puts a phone's keyboard away
			if (e.key !== 'Enter') return;
			const boxes = [...document.querySelectorAll('#types input[type="text"]')].filter(other => other.offsetParent), next = boxes[boxes.indexOf(input) + 1];
			if (next) next.focus(); else input.blur();
		});
		const label = el('label', { htmlFor: id }, box.name);
		if (box.hint) label.append(el('span', { className: 'box-hint', textContent: box.hint }));
		return el('div', { className: 'amount-box' }, label, input);
	}

	// A rock's description, or several when the name could be more than one
	const describe = name => { const found = Rocks.describe(name); return found.map(rock => el('p', {}, ...(found.length > 1 ? [el('b', { textContent: `${rock.name}: ` })] : []), rock.text)); };

	// ── The name, and everything that goes with it ──
	let answer = null;  // what Copy copies
	function update() {
		const type = Conventions.ROCK_TYPES.find(type => type.id === picked('view'));
		for (const { id } of Conventions.ROCK_TYPES) $(`type-${id}`).hidden = id !== type.id;
		const convention = type.conventions.find(convention => convention.id === picked(`convention-${type.id}`)) || type.conventions[0];
		const boxes = convention.inputs.flatMap(group => group.boxes);
		for (const input of document.querySelectorAll(`#type-${type.id} input[type="text"]`)) {
			input.closest('.amount-box').hidden = !boxes.some(box => input.id === `${type.id}-${box.id}`);
			input.classList.toggle('bad', Number.isNaN(read(input.value)));
		}
		for (const grid of document.querySelectorAll(`#type-${type.id} .amount-boxes`)) grid.parentElement.hidden = !grid.querySelector('.amount-box:not([hidden])');  // no heading with nothing under it
		const amountsFor = asked => Object.fromEntries(asked.inputs.flatMap(group => group.boxes).map(box => [box.id, read((typed[type.id] || {})[box.id])]));
		const amounts = amountsFor(convention), values = Object.values(amounts), total = values.reduce((sum, value) => sum + (value || 0), 0);
		const asked = type.conventions.flatMap(other => other.questions), answers = Object.fromEntries(asked.map(question => [question.id, picked(question.id)]));
		for (const { id } of asked) $(`question-${id}`).hidden = !convention.questions.some(question => question.id === id);
		const counted = boxes.filter(box => amounts[box.id] > 0 && !box.apart).map(box => ({ ...box, amount: amounts[box.id] }));
		showTotal(type, counted, counted.reduce((sum, box) => sum + box.amount, 0), convention.assay);

		const wrong = values.some(Number.isNaN), result = wrong ? { problem: 'Type numbers only, like 30 or 12.5.' } : Conventions.classify(convention, amounts, answers);
		const { name, problem, facts = [], notes = [], plots = [] } = result;
		answer = name ? { name, source: convention.source, boxes: boxes.filter(box => amounts[box.id] !== null).map(box => `${box.asWritten ? box.name : box.name.charAt(0).toLowerCase() + box.name.slice(1)} ${amounts[box.id]}`) } : null;

		// Not everything is in yet. (With no dark minerals typed in, the gap is counted as those.)
		const prepared = convention.prepare ? convention.prepare(amounts) : amounts, left = 100 - total;
		const unfinished = Boolean(name) && total > 0 && left > 2 && !convention.partial && !convention.assay && !prepared.gap;
		$('rock-name').textContent = name || (problem ? 'Not yet' : 'Your rock');
		$('rock-name').classList.toggle('muted', !name);
		$('rock-note').textContent = problem || (unfinished ? `So far, with ${tidy(left)}% left to fill in. ${convention.source}` : name ? convention.source : convention.assay ? 'Type in its analysis, or paste it from a spreadsheet.' : 'Type in what it\u2019s made of. Percentages or point counts both work.');
		const scaled = name && !unfinished && !convention.assay && total > 0 && Math.abs(total - 100) > 0.5 && !(convention.prepare && convention.prepare(amounts).gap) ? [`It adds up to ${Math.round(total * 10) / 10}, so it was rescaled to 100.`] : [];
		$('rock-description').replaceChildren(...(name ? describe(name) : []));
		$('facts').replaceChildren(...[...facts, ...notes, ...scaled].map(text => el('li', { textContent: text })));
		$('copy').disabled = !name;
		$('clear').disabled = !Object.values(typed[type.id] || {}).some(Boolean);

		// The same rock in its type's other conventions
		const others = name && !type.unrelated ? type.conventions.filter(other => other !== convention).map(other => [other, Conventions.classify(other, amountsFor(other), answers).name]).filter(([, name]) => name) : [];
		$('others').hidden = !others.length;
		$('others').textContent = others.map(([other, name]) => `${other.name}: ${name}`).join('. ');

		// How sure is it?
		const margin = Number(picked('margin')), { names: found, spots } = name && !unfinished && values.some(value => value > 0) ? Conventions.nearby(convention, amounts, answers, margin) : { names: [], spots: new Map() };
		const names = found.filter(({ share }) => share >= 1).slice(0, 6), rest = 100 - names.reduce((sum, { share }) => sum + share, 0);
		if (names.length && rest >= 1) names.push({ name: 'Something else', share: rest });
		$('nearby').hidden = !names.length && !unfinished;
		$('nearby-note').textContent = unfinished ? `Fill in the last ${tidy(left)}% first. Until then, it could still be many things.` : names.length === 1 ? `${names[0].name} every time, so that wouldn\u2019t change its name.` : names.length ? 'How often each name comes up:' : '';
		$('margin-choices').hidden = $('margin-note').hidden = unfinished;
		$('margin-note').textContent = convention.assay ? 'If each number could be off by this % of itself:' : 'If each amount could be off by:';
		$('nearby-list').replaceChildren(...names.map(({ name, share }) => el('div', { className: 'bar-row' }, el('div', {},
			el('div', { className: 'bar-label' }, el('span', { textContent: name }), el('span', { className: 'amount', textContent: `${Math.round(share)}%` })),
			el('div', { className: 'meter' }, Object.assign(el('span', {}), { style: `width: ${share}%` }))))));

		$('charts').replaceChildren(...(plots.length ? plots : convention.charts.map(chart => ({ chart }))).map(plot => drawChart(plot, spots.get(plot.chart), `${margin}${convention.assay ? '%' : ''}`)));
	}

	// ── The bar at the top: what's been put in, and what's left ──
	function showTotal(type, parts, total, assay) {
		const left = 100 - total, room = Math.max(100, total);
		const isFull = assay && Math.abs(left) <= 2;  // an analysis rarely adds up to exactly 100
		$('total-left').textContent = isFull ? `Total ${tidy(total)}` : Math.abs(left) < 0.05 ? '0% left' : left > 0 ? `${tidy(left)}% left` : total > 150 ? `${tidy(total)} counted` : `${tidy(-left)}% over`;  // well past 100, they're point counts
		$('total-left').classList.toggle('over', !isFull && left <= -0.05 && total <= 150);
		$('total-meter').setAttribute('aria-label', `${tidy(total)} of 100 filled in`);
		$('total-meter').replaceChildren(...parts.map(({ name, short, amount }) => {
			const share = 100 * amount / room, part = el('span', { title: `${name} ${tidy(amount)}`, textContent: share >= 3.2 * short.length ? short : '' });  // the letters only where they fit
			part.style.width = `${share}%`;
			return part;
		}));
		$('total-list').replaceChildren(...parts.map(({ id, name, short, amount }) => {
			const made = el('button', { type: 'button' }, el('b', { textContent: short }), ` ${tidy(amount)}${total > 150 ? '' : '%'}`);
			made.setAttribute('aria-label', `${name} ${tidy(amount)}: go to its box`);
			made.addEventListener('click', () => {
				const input = $(`${type.id}-${id}`), folded = input.closest('details');
				if (folded) folded.open = true;
				input.focus();
			});
			return made;
		}));
	}

	// ── Charts ───────────────────────────────────
	const WIDTH = 400, MARGIN = 24;
	const areaOf = shape => Math.abs(shape.reduce((sum, [x1, y1], i) => { const [x2, y2] = shape[(i + 1) % shape.length]; return sum + x1 * y2 - x2 * y1; }, 0)) / 2;
	const middle = shape => {  // the middle of a field, by area
		let area = 0, x = 0, y = 0;
		shape.forEach(([x1, y1], i) => { const [x2, y2] = shape[(i + 1) % shape.length], cross = x1 * y2 - x2 * y1; area += cross; x += (x1 + x2) * cross; y += (y1 + y2) * cross; });
		return [x / (3 * area), y / (3 * area)];
	};

	// spots is everywhere it could be, if each amount is off by the margin
	function drawChart({ chart, point, field: current }, spots, margin) {
		const { axes } = chart, FLOOR = 300, SIDES = [44, 12];  // a square chart: how tall it is, and the room beside it
		const halves = chart.partner ? (chart.upsideDown ? [chart.partner, chart] : [chart, chart.partner]) : [chart];
		const SIDE = halves.length > 1 ? 300 : 340, HEIGHT = SIDE * Math.sqrt(3) / 2;  // the diamond is narrower, to leave room for its side labels
		const place = axes ? ([across, up]) => [SIDES[0] + (WIDTH - SIDES[0] - SIDES[1]) * (across - axes[0].from) / (axes[0].to - axes[0].from), MARGIN + FLOOR * (1 - (up - axes[1].from) / (axes[1].to - axes[1].from))] : ([top, left, right], upsideDown) => [(WIDTH - SIDE) / 2 + SIDE * (right + top / 2) / 100, MARGIN + HEIGHT + (upsideDown ? 1 : -1) * HEIGHT * top / 100];
		const spot = el('p', { className: 'field-name' }), key = el('ol', { className: 'field-key' }), codes = new Map(), labels = [];
		const picture = drawn('svg', { viewBox: `0 0 ${WIDTH} ${axes ? MARGIN * 2 + FLOOR + 16 : MARGIN * 2 + HEIGHT * halves.length}`, role: 'img', 'aria-label': `${chart.title} chart${current ? `, with this rock in ${current.name}` : ''}` });
		const about = el('div', { className: 'field-description' });
		const say = (field, tapped) => {
			spot.textContent = field ? field.name : 'Tap a field to see its name.';
			about.replaceChildren(...(field && tapped ? describe(field.name) : []));  // the rock's own is already with its name, above
		};
		const dot = point && place((chart.poles || axes).map(pole => point[pole.id]), chart.upsideDown);
		// Where a field's label goes: moved over, if the dot would cover it and there's room in the field
		const clearOfDot = (label, shape) => {
			const isClear = ([x, y]) => !dot || Math.hypot(x - dot[0], y - dot[1]) >= 17;
			const isRoomy = ([x, y]) => [[-8, -5], [8, -5], [8, 5], [-8, 5]].every(([across, down]) => Charts.within(shape, [x + across, y + down]));
			if (isClear(label)) return label;
			const others = [18, 24, 30].flatMap(far => [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([across, down]) => [label[0] + across * far, label[1] + down * far]));
			return others.find(other => isClear(other) && isRoomy(other)) || label;
		};
		for (const half of halves) half.fields.forEach((field, i) => {
			const code = field.code || String(i + 1), shape = Charts.corners(half, field).map(corner => place(corner, half.upsideDown)), [x, y] = clearOfDot(field.label ? place(field.label, half.upsideDown) : middle(shape), shape);
			const made = drawn('path', { d: `M${shape.map(corner => corner.map(value => value.toFixed(1)).join(' ')).join('L')}Z`, class: field === current ? 'field current-field' : 'field' }, drawn('title', {}, field.name));
			made.addEventListener('click', () => {
				const again = made.classList.contains('picked-field');
				picture.querySelectorAll('.picked-field').forEach(other => other.classList.remove('picked-field'));
				made.classList.toggle('picked-field', !again);
				say(again ? current : field, !again);
			});
			picture.append(made);
			labels.push(drawn('text', { x: x.toFixed(1), y: (y + 3.5).toFixed(1), class: field === current ? 'field-code current-code' : 'field-code' }, code));
			codes.set(code, field.name);
		});
		if (spots) drawReach();
		picture.append(...labels);  // over the shading, so it never covers one
		if (axes) drawAxes(); else drawPoles();
		function drawReach() {
			const id = `chart-edge-${chart.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
			const edge = axes ? [[0, 0], [1, 0], [1, 1], [0, 1]].map(corner => place(corner.map((end, i) => end ? axes[i].to : axes[i].from))) : [[100, 0, 0], [0, 100, 0], [0, 0, 100]].map(corner => place(corner, chart.upsideDown));
			const reach = Charts.outline(spots.map(spot => place(spot, chart.upsideDown))), length = Math.max(...reach.map(([x, y]) => Math.hypot(x - reach[0][0], y - reach[0][1])));
			const isThin = areaOf(reach) < 4 * length;
			const path = corners => `M${corners.map(corner => corner.map(value => value.toFixed(1)).join(' ')).join('L')}Z`;
			picture.append(drawn('clipPath', { id }, drawn('path', { d: path(edge) })),
				drawn('g', { 'clip-path': `url(#${id})` }, drawn('path', { d: path(reach), class: isThin ? 'rock-reach thin-reach' : 'rock-reach' })));
		}
		function drawAxes() {
			for (const [i, { from, to, step, first, name }] of axes.entries()) {
				for (let value = first; value <= to + 1e-9; value += step) {
					const [x, y] = place(i ? [axes[0].from, value] : [value, axes[1].from]);
					picture.append(drawn('text', { x: (i ? x - 6 : x).toFixed(1), y: (i ? y + 4 : y + 15).toFixed(1), class: i ? 'tick tick-up' : 'tick' }, String(value)));
				}
				picture.append(drawn('text', i ? { x: 0, y: MARGIN - 9, class: 'pole pole-left' } : { x: WIDTH - SIDES[1], y: MARGIN + FLOOR + 34, class: 'pole pole-right' }, name));
			}
		}
		function drawPoles() {
			const [top, left, right] = halves[0].poles, baseline = MARGIN + HEIGHT;
			picture.append(drawn('text', { x: WIDTH / 2, y: MARGIN - 9, class: 'pole' }, top.name));
			if (halves.length > 1) picture.append(drawn('text', { x: WIDTH / 2, y: baseline + HEIGHT + 17, class: 'pole' }, halves[1].poles[0].name));
			// Beside the diamond's corners there's no room for whole words, so those two sit above them, clear of its edges
			const cornerY = halves.length > 1 ? baseline - 50 : baseline + 17;
			picture.append(drawn('text', { x: halves.length > 1 ? 0 : 6, y: cornerY, class: 'pole pole-left' }, ...poleLines(left.name, halves.length > 1, 0)));
			picture.append(drawn('text', { x: halves.length > 1 ? WIDTH : WIDTH - 6, y: cornerY, class: 'pole pole-right' }, ...poleLines(right.name, halves.length > 1, WIDTH)));
		}
		if (point) {
			const [x, y] = dot;
			picture.append(drawn('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 7, class: 'rock-point' }));
		}
		for (const [code, name] of codes) key.append(el('li', {}, el('b', { textContent: code }), ` ${name}`));
		say(current);
		return el('section', { className: 'rock-chart' }, el('h2', { textContent: chart.title }), picture, ...(spots ? [el('p', { className: 'reach-note muted', textContent: `Shaded: where it could be, if off by up to ${margin}.` })] : []), spot, about, el('details', {}, el('summary', { textContent: 'All the fields' }), key));
	}
	function poleLines(name, stacked, x) {
		if (!stacked || !name.includes(' ')) return [name];
		const [first, ...rest] = name.split(' ');
		return [drawn('tspan', { x, dy: -14 }, first), drawn('tspan', { x, dy: 14 }, rest.join(' '))];
	}

	// ── Every rock, in a pop-up ──────────────────
	for (const { title, note, rocks } of Rocks.GROUPS) $('rocks-list').append(el('section', { className: 'part' }, el('h3', { textContent: title }), ...(note ? [el('p', { className: 'muted', textContent: note })] : []),
		el('dl', {}, ...Object.entries(rocks).map(([name, text]) => el('div', { className: 'rock-entry' }, el('dt', { textContent: name }), el('dd', { textContent: text }))))));
	function findRocks() {
		const words = $('rocks-search').value.toLowerCase().split(/\s+/).filter(Boolean), wanted = text => words.every(word => text.toLowerCase().split(/[^\p{L}\p{N}]+/u).some(other => other.startsWith(word)));
		let count = 0;
		for (const part of $('rocks-list').children) {
			for (const entry of part.querySelectorAll('.rock-entry')) { entry.hidden = !wanted(`${entry.firstChild.textContent} ${entry.lastChild.textContent}`); if (!entry.hidden) count++; }
			part.hidden = !part.querySelector('.rock-entry:not([hidden])');
		}
		$('rocks-status').textContent = !words.length ? '' : count ? `${count} ${count === 1 ? 'rock' : 'rocks'}` : 'Nothing matches. Try fewer letters.';
	}
	$('rocks-search').addEventListener('input', findRocks);
	$('rocks-search').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
	$('open-rocks').addEventListener('click', () => { $('rocks-search').value = ''; findRocks(); $('rocks').showModal(); $('rocks').querySelector('.dialog-body').scrollTop = 0; });

	// ── Buttons ──────────────────────────────────
	$('copy').addEventListener('click', async () => {
		let said = 'Copied';
		try { await navigator.clipboard.writeText(`${answer.name} (${answer.source})${answer.boxes.length ? `: ${answer.boxes.join(', ')}` : ''}`); } catch (e) { said = 'Couldn\u2019t copy'; }
		$('copy').textContent = said;
		setTimeout(() => { $('copy').textContent = 'Copy'; }, 1500);
	});
	let cleared = null;
	$('clear').addEventListener('click', () => {
		const type = picked('view');
		cleared = { type, amounts: typed[type] };
		fillIn(type, {});
		$('undo').hidden = false;
	});
	$('undo').addEventListener('click', () => { document.querySelector(`[name="view"][value="${cleared.type}"]`).checked = true; fillIn(cleared.type, cleared.amounts); });
	function fillIn(type, amounts) {
		typed[type] = amounts;
		for (const input of document.querySelectorAll(`#type-${type} input[type="text"]`)) {
			input.value = amounts[input.id.slice(type.length + 1)] || '';
			if (input.value && input.closest('details')) input.closest('details').open = true;
		}
		$('undo').hidden = true;
		keep();
		update();
	}
	document.querySelector('main').addEventListener('change', e => { if (e.target.type === 'radio') update(); });
	$('types').addEventListener('input', () => { $('undo').hidden = true; });
	update();
})();
