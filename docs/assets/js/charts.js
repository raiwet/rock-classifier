// Charts and their fields. Nothing here touches the page.
//
// A chart is either
//   a triangle, with three `poles` (top, left, right), or
//   a square one, with two `axes` ({ id, name, from, to, step }: across, then up).
// It's cut into fields, and each field is one of
//   limits  { quartz: [20, 60], ratio: [10, 35] } (triangles only). Each limit is a pole's
//           share, or `ratio`, which is how much of the two bottom poles is the right-hand
//           one. A field starts at its first number and stops just before its second.
//   shape   its corners, in order, for a field with an uneven edge. Its number goes in the
//           middle, or at `label` if the middle is no good
// The same numbers name a rock and draw its field, so the two can't disagree.
const Charts = (function () {
	// Shares out of 100, or null if there's nothing to share out
	function shares(chart, amounts) {
		const total = chart.poles.reduce((sum, pole) => sum + (amounts[pole.id] || 0), 0);
		if (!(total > 0)) return null;
		return Object.fromEntries(chart.poles.map(pole => [pole.id, 100 * (amounts[pole.id] || 0) / total]));
	}

	const ROUNDING = 1e-9;
	const inside = (value, [from, to]) => value >= from - ROUNDING && (to >= 100 || value < to - ROUNDING);
	const partsOf = chart => (chart.poles || chart.axes).map(part => part.id);
	const flat = (chart, corner) => chart.poles ? [corner[2] + corner[0] / 2, corner[0]] : corner;  // a triangle's corner, laid out on a page

	// Is a point in a shape? Counts how many edges are to its right. A point on an edge counts as in.
	function within(shape, [x, y]) {
		let is = false;
		for (let i = 0, last = shape.length - 1; i < shape.length; last = i++) {
			const [x1, y1] = shape[i], [x2, y2] = shape[last];
			const off = (x - x1) * (y2 - y1) - (y - y1) * (x2 - x1);
			if (Math.abs(off) < 1e-7 && x >= Math.min(x1, x2) - 1e-7 && x <= Math.max(x1, x2) + 1e-7 && y >= Math.min(y1, y2) - 1e-7 && y <= Math.max(y1, y2) + 1e-7) return true;
			if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) is = !is;
		}
		return is;
	}

	// The field a point is in
	function find(chart, point) {
		const values = partsOf(chart).map(id => point[id]);
		const bottom = values[1] + values[2], ratio = bottom > 0 ? 100 * values[2] / bottom : 0;
		return chart.fields.find(field => field.shape
			? within(field.shape.map(corner => flat(chart, corner)), flat(chart, values))
			: Object.entries(field.limits).every(([id, limit]) => inside(id === 'ratio' ? ratio : point[id], limit)));
	}

	// The corners of a field. With limits, that's the whole triangle, cut along each of them.
	function corners(chart, field) {
		if (field.shape) return field.shape;
		const poles = partsOf(chart);
		let shape = [[100, 0, 0], [0, 100, 0], [0, 0, 100]];  // top, left, right
		const cut = side => {  // keeps the part where side(corner) is 0 or more
			shape = shape.flatMap((corner, i) => {
				const next = shape[(i + 1) % shape.length], here = side(corner), there = side(next);
				const kept = here >= -ROUNDING ? [corner] : [];
				if (here * there < -ROUNDING) kept.push(corner.map((value, k) => value + (next[k] - value) * here / (here - there)));
				return kept;
			});
		};
		for (const [id, [from, to]] of Object.entries(field.limits)) {
			const above = limit => id === 'ratio' ? corner => corner[2] - limit / 100 * (corner[1] + corner[2]) : corner => corner[poles.indexOf(id)] - limit;
			if (from > 0) cut(above(from));
			if (to < 100) cut(corner => -above(to)(corner));
		}
		return shape;
	}

	// The outline around a set of points on the page: the shape a rubber band round them would take
	function outline(points) {
		const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
		const turn = ([x1, y1], [x2, y2], [x3, y3]) => (x2 - x1) * (y3 - y1) - (y2 - y1) * (x3 - x1);
		const half = list => list.reduce((made, point) => {
			while (made.length > 1 && turn(made[made.length - 2], made[made.length - 1], point) <= 0) made.pop();
			return [...made, point];
		}, []).slice(0, -1);
		return sorted.length < 3 ? sorted : [...half(sorted), ...half(sorted.reverse())];
	}

	return { shares, find, corners, partsOf, within, outline };
})();
