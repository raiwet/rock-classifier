// A short description of every rock the tool can name, and some it can't.
//
// To change one, edit its line. To add one, add a line to its group. Names are matched
// whatever their capitals. A name with extra minerals in front ("Garnet amphibolite") falls
// back to the rock at its end, and the starts in STARTS get a sentence of their own.
// Nothing here touches the page.
const Rocks = (function () {
	const GROUPS = [
		{ title: 'Granites and their relatives', rocks: {
			'Quartzolite': 'Almost all quartz, from a melt or its last fluids. Very rare. Check that it isn\u2019t a quartz vein or quartzite, which are far more common.',
			'Quartz-rich granitoid': 'A granite-like rock with more than 60% quartz among its light minerals. Uncommon. Often a sign that silica was added later (silicification or greisen).',
			'Alkali feldspar granite': 'Pink, red or grey granite with almost no plagioclase. Often a late, evolved granite, and some carry sodium-rich amphibole or pyroxene. Common in A-type (rift and within-plate) settings.',
			'Syenogranite': 'Granite with clearly more alkali feldspar than plagioclase, so it\u2019s often pink. Biotite is the usual dark mineral. Common in thick continental crust.',
			'Monzogranite': 'Granite with about equal alkali feldspar and plagioclase. The most ordinary kind of granite, with biotite, and sometimes muscovite or hornblende. Look for two feldspars of different colours.',
			'Granodiorite': 'Like granite, but plagioclase clearly outweighs alkali feldspar. Usually grey, with biotite and hornblende. Makes up much of the big batholiths above subduction zones. Easily called granite in the field.',
			'Tonalite': 'Quartz and plagioclase with almost no alkali feldspar. Grey, often with hornblende and biotite. A main part of Archean grey gneiss terranes. A pale one, with under 10% dark minerals, is a trondhjemite.',
		} },
		{ title: 'Syenites to gabbros', rocks: {
			'Quartz alkali feldspar syenite': 'Mostly alkali feldspar, with 5 to 20% quartz. A step between alkali feldspar syenite and alkali feldspar granite, found in alkaline complexes.',
			'Quartz syenite': 'A syenite with 5 to 20% quartz. Looks like a quartz-poor granite, often pink or grey. Count the quartz with care: 20% is the line to granite.',
			'Quartz monzonite': 'About equal feldspars, with 5 to 20% quartz. A common host of porphyry copper deposits. Older North American reports used this name for what is now monzogranite, so check the date.',
			'Quartz monzodiorite': 'Mostly plagioclase, some alkali feldspar and 5 to 20% quartz, with hornblende and biotite. Common in arc plutons, between granodiorite and diorite.',
			'Quartz monzogabbro': 'Like quartz monzodiorite, but with calcium-rich plagioclase (above An50) and usually pyroxene. Darker, and less common.',
			'Quartz diorite': 'Diorite with 5 to 20% quartz. Grey, salt-and-pepper, usually with hornblende and biotite. Common at the edges of granite batholiths. Over 20% quartz makes it tonalite.',
			'Quartz gabbro': 'Gabbro with 5 to 20% quartz, often in tiny intergrowths with feldspar. Found in the upper, last-to-freeze parts of thick sills and layered intrusions.',
			'Quartz anorthosite': 'Almost all plagioclase, with 5 to 20% quartz. Uncommon.',
			'Alkali feldspar syenite': 'Nearly all alkali feldspar with little or no quartz. Pink, grey or white. Found in alkaline complexes, often in continental rifts.',
			'Syenite': 'Mostly alkali feldspar, with little quartz. It looks like a granite with the quartz missing. Hornblende, biotite or pyroxene are its dark minerals. Found in rifts and alkaline complexes.',
			'Monzonite': 'About equal plagioclase and alkali feldspar, with almost no quartz. Grey, often with pyroxene, hornblende and biotite. Some host copper and gold.',
			'Monzodiorite': 'Mostly plagioclase (below An50) with some alkali feldspar. Between diorite and monzonite, and hard to tell from diorite without staining.',
			'Monzogabbro': 'Mostly plagioclase (above An50) with some alkali feldspar, plus pyroxene. Looks like gabbro, so the alkali feldspar is easily missed.',
			'Diorite': 'Plagioclase (below An50) and dark minerals, usually hornblende, with little or no quartz. Medium to dark grey, salt-and-pepper. The plutonic match for andesite, typical of volcanic arcs.',
			'Anorthosite': 'At least 90% plagioclase. White, grey or nearly black, sometimes with a blue shimmer. Found in layered intrusions, big Proterozoic massifs, and the highlands of the Moon.',
		} },
		{ title: 'Gabbros', rocks: {
			'Gabbro': 'Dark and coarse: plagioclase (above An50) with clinopyroxene. The plutonic match for basalt. Makes up much of the lower ocean crust, and thick sills and layered intrusions.',
			'Norite': 'Like gabbro, but its pyroxene is orthopyroxene, often bronze or brownish. Found in layered intrusions, and at Sudbury with its nickel ores.',
			'Gabbronorite': 'A gabbro with both orthopyroxene and clinopyroxene. Common in layered intrusions. Telling the two pyroxenes apart usually takes a thin section.',
			'Troctolite': 'Plagioclase and olivine with almost no pyroxene. Often spotted (\u201ctroutstone\u201d), with olivine altered to dark serpentine. Found low in layered intrusions.',
			'Olivine gabbro': 'Gabbro with at least 5% olivine. Dark, and the olivine often weathers rusty. Common in the lower ocean crust and layered intrusions.',
			'Olivine norite': 'Norite with at least 5% olivine. Found in the lower, hotter parts of layered intrusions.',
			'Olivine gabbronorite': 'Gabbronorite with at least 5% olivine. Found in the lower parts of layered intrusions.',
			'Hornblende gabbro': 'Plagioclase (above An50) and hornblende, with little pyroxene. A sign of a wet magma, so common in arcs. It looks like diorite: the plagioclase settles it.',
			'Pyroxene hornblende gabbro': 'Gabbro with both hornblende and clinopyroxene. Hornblende often rims the pyroxene, where the last melt was wet.',
			'Pyroxene hornblende norite': 'Norite with hornblende as well as orthopyroxene. Seen in wet, arc-related intrusions.',
			'Pyroxene hornblende gabbronorite': 'Both pyroxenes and hornblende. Seen in wet, arc-related intrusions.',
		} },
		{ title: 'Rocks with feldspathoids', rocks: {
			'Foid syenite': 'Alkali feldspar with 10 to 60% feldspathoid, most often nepheline. No quartz. Nepheline looks like greasy grey quartz, but is softer and weathers into pits. Can host rare earths, zirconium and niobium.',
			'Foid monzosyenite': 'Alkali feldspar, less plagioclase, and 10 to 60% feldspathoid. Rare, and found in alkaline complexes.',
			'Foid monzodiorite': 'Mostly plagioclase (below An50) with alkali feldspar and 10 to 60% feldspathoid. Rare. The old name essexite covers part of it.',
			'Foid monzogabbro': 'Mostly plagioclase (above An50) with alkali feldspar and 10 to 60% feldspathoid. Dark, with pyroxene. Rare. The old name essexite covers part of it.',
			'Foid diorite': 'Plagioclase (below An50) with 10 to 60% feldspathoid. Rare.',
			'Foid gabbro': 'Plagioclase (above An50), pyroxene and 10 to 60% feldspathoid. Dark. With nepheline it\u2019s called theralite, and with analcime, teschenite.',
			'Foidolite': 'More than 60% of its light minerals are feldspathoids. Rare. Includes ijolite (nepheline and pyroxene), often found with carbonatite.',
		} },
		{ title: 'Ultramafic rocks', rocks: {
			'Ultramafic rock': 'Over 90% dark minerals. Heavy, dark green to black, and often altered to serpentine or talc.',
			'Plagioclase-bearing ultramafic rock': 'Nearly all dark minerals, with a little plagioclase. A step between gabbro and peridotite, common low in layered intrusions.',
			'Dunite': 'At least 90% olivine. Fresh, it\u2019s sugary and olive green; weathered, it\u2019s tan or orange. Often has streaks of chromite. Found in the mantle part of ophiolites and in layered intrusions.',
			'Harzburgite': 'Olivine and orthopyroxene, with almost no clinopyroxene. Mantle rock left behind after basalt melted out of it. The main rock in many ophiolites. Pyroxene stands out as knobs on weathered faces.',
			'Lherzolite': 'Olivine with both pyroxenes. The ordinary rock of the upper mantle, brought up as lumps in basalt and kimberlite. Bright green clinopyroxene helps to spot it.',
			'Wehrlite': 'Olivine and clinopyroxene. Usually crystals that settled from a magma, found in ophiolites, layered intrusions and arc complexes.',
			'Peridotite': 'Any ultramafic rock with over 40% olivine. The upper mantle is mostly peridotite. Often altered to serpentinite. Can host nickel, chromium and platinum.',
			'Pyroxene peridotite': 'A peridotite with pyroxene. Splitting the pyroxene names it harzburgite, lherzolite or wehrlite.',
			'Pyroxene hornblende peridotite': 'Over 40% olivine, with pyroxene and hornblende. The hornblende points to water in the magma or mantle.',
			'Hornblende peridotite': 'Olivine and hornblende, with little pyroxene. Uncommon, and tied to wet magmas, often in arcs. The old name cortlandtite covers part of it.',
			'Orthopyroxenite': 'At least 90% orthopyroxene. Brown or bronze. Forms layers in layered intrusions, some of them beside chromite or platinum ore.',
			'Clinopyroxenite': 'At least 90% clinopyroxene. Dark green to black. Found in layered and arc intrusions, and in alkaline complexes.',
			'Websterite': 'Both pyroxenes, with almost no olivine. Found as layers and veins in mantle rocks and as cumulates in intrusions.',
			'Pyroxenite': 'At least 90% pyroxene, kind not worked out. Dark and heavy. Found in layered intrusions and as bands in mantle rocks.',
			'Olivine orthopyroxenite': 'Mostly orthopyroxene, with 5 to 40% olivine. A step between orthopyroxenite and harzburgite.',
			'Olivine websterite': 'Both pyroxenes, with 5 to 40% olivine. A step between websterite and lherzolite.',
			'Olivine clinopyroxenite': 'Mostly clinopyroxene, with 5 to 40% olivine. Typical of zoned, arc-related intrusions (Alaskan type).',
			'Olivine pyroxenite': 'Mostly pyroxene, with 5 to 40% olivine.',
			'Hornblendite': 'At least 90% hornblende. Black, with flashing cleavage faces. Forms from wet magmas, often as pods beside gabbro and diorite. Not the same as amphibolite, which is metamorphic and has plagioclase.',
			'Olivine hornblendite': 'Mostly hornblende, with 5 to 40% olivine. Rare, and from wet magmas.',
			'Olivine hornblende pyroxenite': 'Mostly pyroxene, with hornblende and 5 to 40% olivine. Found in zoned, arc-related intrusions.',
			'Olivine pyroxene hornblendite': 'Mostly hornblende, with pyroxene and 5 to 40% olivine. Found in zoned, arc-related intrusions.',
			'Hornblende pyroxenite': 'Mostly pyroxene, with hornblende, often growing around it. Found in arc-related intrusions.',
			'Pyroxene hornblendite': 'Mostly hornblende, with pyroxene. Found in arc-related intrusions.',
		} },
		{ title: 'Volcanic rocks', rocks: {
			'Alkali feldspar rhyolite': 'Rhyolite with almost no plagioclase. Pale, pink or greenish. Some are rich in sodium, with blue or green dark minerals. Common in rifts.',
			'Rhyolite': 'The volcanic match for granite. Pale, pink or grey, often banded or glassy, with crystals of quartz and alkali feldspar. Thick and sticky, so it makes domes and huge ash eruptions.',
			'Dacite': 'The volcanic match for granodiorite and tonalite. Light to mid grey, with crystals of plagioclase, quartz, and hornblende or biotite. Common in arc volcanoes and lava domes.',
			'Quartz alkali feldspar trachyte': 'Nearly all alkali feldspar, with 5 to 20% quartz. A step between trachyte and rhyolite.',
			'Quartz trachyte': 'Trachyte with 5 to 20% quartz. A step between trachyte and rhyolite.',
			'Quartz latite': 'Latite with 5 to 20% quartz. A step between latite and rhyolite or dacite. Older reports used the name more loosely.',
			'Alkali feldspar trachyte': 'Trachyte with almost no plagioclase. Found in alkaline volcanoes, often in rifts and on ocean islands.',
			'Trachyte': 'The volcanic match for syenite. Pale grey, often rough to touch, with feldspar crystals lined up by flow. Little or no quartz. Found in rifts and on ocean islands.',
			'Latite': 'The volcanic match for monzonite, with about equal feldspars. Grey, and easily taken for andesite without chemistry.',
			'Andesite': 'The volcanic match for diorite. Mid grey, with white plagioclase crystals and pyroxene or hornblende. The typical rock of arc volcanoes like those of the Andes.',
			'Basalt': 'The volcanic match for gabbro. Dark grey to black, fine-grained, sometimes with olivine or gas bubbles. The ocean floor and most lava plateaus are basalt.',
			'Phonolite': 'The volcanic match for foid syenite: alkali feldspar and feldspathoid. Greenish grey, and thin slabs can ring when struck. Found in rifts and on ocean islands.',
			'Tephritic phonolite': 'Phonolite with some plagioclase. Found in potassium-rich and sodium-rich volcanoes.',
			'Phonolitic tephrite': 'Plagioclase, with less alkali feldspar, feldspathoid and pyroxene, and under 10% olivine. Common among the potassium-rich lavas of Italy.',
			'Phonolitic basanite': 'Plagioclase, with less alkali feldspar, feldspathoid, pyroxene and over 10% olivine.',
			'Tephrite': 'Plagioclase, feldspathoid and pyroxene, with under 10% olivine. Dark, and looks like basalt. Vesuvius has erupted lava like this.',
			'Basanite': 'Like tephrite, with over 10% olivine. Dark, and looks like basalt. Often carries green lumps of mantle peridotite.',
			'Phonolitic foidite': 'Mostly feldspathoid, with alkali feldspar. Rare.',
			'Tephritic foidite': 'Mostly feldspathoid, with plagioclase and under 10% olivine. Rare.',
			'Basanitic foidite': 'Mostly feldspathoid, with plagioclase and over 10% olivine. Rare.',
			'Foidite': 'A lava whose light minerals are nearly all feldspathoid, like nephelinite or leucitite. Dark and rare, found in rifts and sometimes with carbonatite.',
			'Ultramafic volcanic rock': 'Lava with over 90% dark minerals. Includes komatiite, with its blades of olivine, which is mostly Archean and can host nickel.',
		} },
		{ title: 'Sandstones', rocks: {
			'Quartzarenite': 'At least 95% quartz. White to pale, hard and well sorted. Sand that was recycled or weathered for a long time, often on beaches and in dunes. Don\u2019t mix it up with quartzite: it breaks around its grains if it\u2019s poorly cemented.',
			'Quartz arenite': 'At least 95% quartz, with little mud. White to pale, hard and well sorted. Sand that was recycled or weathered for a long time, often on beaches and in dunes.',
			'Subarkose': 'Mostly quartz, with some feldspar. Pink to grey. Sand from granite or gneiss that travelled or weathered for a while.',
			'Sublitharenite': 'Mostly quartz, with some rock fragments. Often salt-and-pepper. Common in rivers draining mountain belts.',
			'Arkose': 'Sandstone rich in feldspar, often pink or red. It comes from granite or gneiss, buried quickly or in a dry climate before the feldspar could rot. Common in rift basins. Can look like granite until you see rounded grains.',
			'Lithic arkose': 'Mostly feldspar over rock fragments, with quartz. Sand from uplifted basement mixed with other rocks.',
			'Feldspathic litharenite': 'Rock fragments over feldspar, with quartz. Often sand shed from volcanic arcs.',
			'Litharenite': 'Sandstone rich in rock fragments. Grey or salt-and-pepper. Sand shed quickly from mountains or volcanoes. The kinds of fragments tell you what was eroding.',
			'Arkosic arenite': 'Clean sandstone with at least 25% feldspar, often pink. It comes from granite or gneiss, buried quickly or in a dry climate. Includes arkose and lithic arkose.',
			'Lithic arenite': 'Clean sandstone with at least 25% rock fragments. Grey or salt-and-pepper. Shed quickly from mountains or volcanoes.',
			'Quartz wacke': 'Muddy sandstone whose grains are nearly all quartz. Uncommon: old, well-worn sand that ended up in quiet, muddy water.',
			'Feldspathic wacke': 'Muddy sandstone with more feldspar than rock fragments. Dark grey and hard. Often carried into deep water by turbidity currents. Often called feldspathic greywacke.',
			'Lithic wacke': 'Muddy sandstone with more rock fragments than feldspar. Dark grey or green and hard. Common in deep-water turbidites near mountain belts and arcs. Often called lithic greywacke.',
			'Mudrock': 'Over 75% mud. Named from its grain size and how it splits: shale splits in sheets, mudstone and claystone break in blocks, and siltstone feels gritty on the teeth.',
		} },
		{ title: 'Limestones', rocks: {
			'Mudstone': 'Lime mud with under 10% grains. Smooth and dull, often breaking with curved faces. From quiet water: lagoons, tidal flats or deep basins. Here it means a limestone, not a clay-rich mudstone.',
			'Wackestone': 'Lime mud holding scattered shells or other grains, 10% or more. From quiet water below the reach of waves.',
			'Packstone': 'Grains that touch, with lime mud between them. From fairly quiet water, or mud settling into sand. Can be a good reservoir where the mud has dissolved.',
			'Grainstone': 'Grains that touch, with no mud. From rough water that washed the mud away: beaches, shoals and bars. Often ooids or broken shells, and often a good reservoir.',
			'Floatstone': 'Pieces over 2 mm floating in finer material. Often broken reef or shells that settled in quiet water beside a reef.',
			'Rudstone': 'Pieces over 2 mm that touch each other. Often reef rubble on a steep front slope.',
			'Boundstone': 'Built in place by corals, algae, microbes or other life that bound it together. Reefs and stromatolites.',
			'Crystalline carbonate': 'Recrystallized until its first texture is gone. Often dolomite. If heat and pressure did it, it\u2019s marble.',
		} },
		{ title: 'Metamorphic rocks', rocks: {
			'Slate': 'Very fine, dull, and splits into flat sheets. Mudrock at low grade. Its cleavage can cut across the old bedding. Taps with a clear ring, unlike shale.',
			'Phyllite': 'Between slate and schist. A silky sheen, often crinkled, with mica too fine to see. Low grade.',
			'Schist': 'Mica or other flaky or needle-like minerals you can see, lined up so it splits under 1 cm apart. Often from mudrock, sometimes from basalt. Its minerals, like garnet or staurolite, tell you how hot it got.',
			'Gneiss': 'Coarser, and splits over 1 cm apart, often with light and dark bands. Medium to high grade. From granite (orthogneiss) or sediment (paragneiss). Common in shields.',
			'Granofels': 'No foliation, with grains fitting together like a mosaic. From rock with few flaky minerals, or heated without much squeezing. Baked and very fine, it\u2019s a hornfels.',
			'Quartzite': 'Over 80% quartz, from sandstone or chert. Hard and glassy, and it breaks through its grains, not around them.',
			'Marble': 'Over 50% carbonate, from limestone or dolostone. Soft enough to scratch with a knife. Calcite fizzes in cold dilute acid; dolomite barely does unless powdered.',
			'Pure marble': 'Over 95% carbonate, from very clean limestone or dolostone. White and sugary, and soft enough to scratch with a knife.',
			'Calc-silicate rock': 'Calcium-rich silicates like diopside, garnet, epidote and wollastonite, with little carbonate left. From impure limestone. Often banded green, white and pink. Skarn is a close relative made by fluids beside an intrusion, and can host tungsten, copper or gold.',
			'Carbonate-silicate rock': 'Mostly calcium-rich silicates, with 5 to 50% carbonate. From impure limestone. Weathered faces are often ribbed, where the carbonate has dissolved.',
			'Metacarbonate rock': 'Carbonate outweighs calcium-rich silicates. From limestone or dolostone. Most people would call it marble.',
			'Amphibolite': 'Hornblende and plagioclase. Black to dark green, sometimes streaky. Usually basalt or gabbro at medium grade, though some come from limy sediment. Common in greenstone belts.',
			'Eclogite': 'Red garnet in green omphacite, with no plagioclase. Very dense. Basalt or gabbro taken very deep, usually by subduction. Rare at surface.',
			'Serpentinite': 'Mostly serpentine. Green to black, smooth or waxy, often slickensided. From peridotite altered by water. May hold asbestos (chrysotile), so avoid making or breathing its dust.',
			'Psammite': 'Once a sandstone. Mostly quartz and feldspar, with under 20% mica and other minerals. Grey, massive or flaggy. A BGS name, and a common one in Scotland.',
			'Semipelite': 'Once a silty or muddy sandstone. 20 to 40% mica and other minerals. Between psammite and pelite.',
			'Pelite': 'Once a mudrock. Over 40% mica and other minerals. Usually a schist or phyllite, and the best rock for index minerals like garnet, staurolite and kyanite.',
			'Metafelsic rock': 'Once a pale igneous rock, like rhyolite or granite. 35% dark minerals or less.',
			'Metamafic rock': 'Once a dark igneous rock, like basalt or gabbro. 35 to 90% dark minerals. Includes many greenstones and amphibolites.',
			'Meta-ultramafic rock': 'Once peridotite, pyroxenite or komatiite. At least 90% dark minerals, often serpentine, talc or chlorite. Serpentine may include asbestos, so avoid its dust.',
		} },
		{ title: 'Rocks this tool can\u2019t name', note: 'These go by texture, setting or chemistry, not only by amounts.', rocks: {
			'Greenschist': 'Green and foliated, with chlorite, epidote, actinolite and albite. Basalt at low grade. Without the foliation it\u2019s a greenstone.',
			'Blueschist': 'Blue-grey, from glaucophane, often with lawsonite or epidote. Basalt pushed deep but kept cool, in a subduction zone.',
			'Granulite': 'High grade and mostly dry: feldspar, often with pyroxene or garnet, and little or no mica. From the deep crust.',
			'Hornfels': 'Baked hard beside an intrusion. Fine-grained, tough and not foliated. It can look like basalt or chert.',
			'Skarn': 'Made when fluids from an intrusion react with limestone. Coarse garnet, pyroxene and epidote. Can host tungsten, copper, iron, zinc or gold.',
			'Migmatite': 'Part metamorphic, part melted. Pale granite-like veins swirled through dark gneiss.',
			'Mylonite': 'Ground fine and streaked out in a deep fault zone, often around surviving larger grains. Can come from any rock.',
			'Pegmatite': 'Very coarse, with crystals over about 3 cm. Usually granite in make-up. Can host lithium, tantalum, beryl and tin.',
			'Aplite': 'Fine, sugary and pale, in thin dykes. Usually granite in make-up.',
			'Diabase': 'Gabbro in make-up, but finer, in dykes and sills. Laths of plagioclase are set in pyroxene. Also called dolerite.',
			'Porphyry': 'Large crystals in a much finer groundmass. A texture, not a make-up: put the rock\u2019s name in front, like quartz monzonite porphyry.',
			'Kimberlite': 'Olivine-rich and full of fragments, from deep in the mantle, in pipes and dykes. Look for red garnet, green chrome diopside and ilmenite. Some hold diamonds.',
			'Lamprophyre': 'Dark dykes with large biotite or hornblende crystals and no large feldspars. Found with many gold deposits.',
			'Carbonatite': 'An igneous rock with over 50% carbonate. Looks like marble, but found in alkaline complexes. The main source of niobium, and a big one of rare earths.',
			'Tuff': 'Volcanic ash turned to rock. Named by the size of its pieces, and then by chemistry.',
			'Conglomerate': 'Rounded pebbles over 2 mm in finer sediment. With angular pieces, it\u2019s a breccia. Named by the size of its pieces.',
		} },
	];

	const STARTS = {
		'foid-bearing': 'It has under 10% feldspathoid, so no quartz.',
		'calcareous': 'It also has 10 to 50% carbonate and calcium-rich silicates.',
	};
	const listed = new Map(GROUPS.flatMap(group => Object.entries(group.rocks).map(([name, text]) => [name.toLowerCase(), { name, text }])));

	// The descriptions that fit a name, as a list: "Diorite or gabbro" has two
	function describe(name) {
		const found = new Map();
		for (const part of name.toLowerCase().split(/,? or |, /)) {
			const start = Object.keys(STARTS).find(start => part.startsWith(`${start} `));
			// The whole name first, then with words taken off its front: "garnet amphibolite", then "amphibolite"
			const words = part.split(' ');
			const rock = words.map((word, i) => listed.get(words.slice(i).join(' '))).find(Boolean);
			if (rock) found.set(rock.name, { name: rock.name, text: start ? `${rock.text} ${STARTS[start]}` : rock.text });
		}
		return [...found.values()];
	}

	return { GROUPS, describe };
})();
