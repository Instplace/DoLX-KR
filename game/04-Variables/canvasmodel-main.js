/* globals normaliseFileName, clothesImgFolder, nnpcSpriteGender */
/* eslint-disable jsdoc/no-undefined-types */
/* eslint-disable eqeqeq */
/* eslint-disable camelcase */
/* eslint-disable prettier/prettier */
/* eslint-disable jsdoc/check-tag-names */
/* eslint-disable jsdoc/newline-after-description */
/* eslint-disable jsdoc/require-description-complete-sentence */
/* eslint-disable spaced-comment */
/* eslint-disable no-useless-return */
/* eslint-disable prefer-const */
/* eslint-disable dot-notation */

/*
twine expression conversion (simple cases only):
replace (?<!["'\w])\$(?=\w) with V.
replace (?<!["'\w])_(?=\w) with T.
"to", "is", "gte" etc - fix manually
*/
// noinspection JSUnusedGlobalSymbols,JSUnusedLocalSymbols

// "andro" only ships its own base sprite; arms, masks and clips reuse the slender art.
function bodyArtType(bodyType) {
	return bodyType === "andro" ? "slender" : bodyType;
}

/**
 * MODEL OPTIONS
 * =============
 * See also defaultOptions()
 * Be careful searching for option usages in this file: there's a lot of computed-name property accesses
 * like options["arm_"+arm] or options["arm_"+arm]
 *
 * GROUP TOGGLES:
 * -------------
 * "show_face": boolean, default true
 * "show_hair": boolean, default true
 * "show_writings": boolean, default true
 * "show_tf": boolean, default true
 * "show_clothes": boolean, default true
 *
 * BODY OPTIONS:
 * -------------
 * "mannequin":boolean - use mannequin images
 * "breasts":""|"default"|"cleavage" - visible breasts
 * "breast_size":number - breast size tier 1..6
 * "crotch_visible":boolean - display crotch layers
 * "crotch_exposed":boolean - render crotch layers above clothes (unzipped)
 * "penis":""|"default"|"virgin" - has penis
 * "penis_size":number - penis size tier -1..5
 * "penis_parasite":""|"urchin"|"slime"|"parasite" - from $parasite.penis.name
 * "penis_condom": ""|"plain" - from $player.condom.type
 * "condom_colour": "" - from $player.condom.colour
 * "balls":boolean - has balls
 * "nipples_parasite":""|"urchin"|"slime" - from $parasite.nipples.name
 * "chest_parasite":""|"parasite" - from $parasite.breasts.name
 * "tummy_parasite":""|"urchin"|"slime" - from $parasite.tummy.name
 * "clit_parasite":""|"urchin"|"slime"|"parasite" - from $parasite.clit.name
 * "arm_left":"none"|"idle"|"cover" - left arm position ("cover" = covering breasts)
 * "arm_right":"none"|"idle"|"cover"|"hold" - right arm position ("cover" = covering crotch, "hold" = handheld item equipped)
 *
 * SKIN OPTIONS:
 * -------------
 * "skin_type": "wraith"|"light"|"medium"|"dark"|"gyaru"|"light"|"medium"|"dark"|"gyaru" -
 *              key of setup.colours.skin_gradients.
 *
 * HAIR OPTIONS:
 * -------------
 * "hair_colour":string - key from setup.colours.hair_map,
 *                        or "custom" (need to configure "hair" filter manually)
 * "hair_sides_type":string - side hair style or "" for no sides
 * "hair_sides_length":string - visible side hair length stage, "short".."feet"
 * "hair_sides_position":"front"|"back"
 * "hair_fringe_type":string - fringe style or "" for no fringe
 * "hair_fringe_length":string - visible fringe length stage, "short".."feet"
 * "brows_colour":string - key rom setup.colours.hair_map,
 *                         or "custom" (need to configure "brows" filter manually)
 *                         or "" (same as hair_colour) - this is the default
 * "pbhair_colour":string - pubic hair colour, key from setup.colours.hair_map,
 *                          or "custom" (need to configure "brows" filter manually)
 *                          or "" (same as hair_colour) - this is the default
 * "pbhair_level":number - pubic hair level, 0..9, 0 for none
 * "pbhair_strip":number - pubic hair strip level, 0..3. 0 for none
 * "pbhair_balls":number - pubic hair balls level, 0..9, 0 for none
 *
 * FACE OPTIONS:
 * -------------
 * "facevariant:" "default"|"catty"|"aloof"|"foxy"|"gloomy" - $facevariant variable, the img/face/{facestyle}/{facevariant} one.
 * "facestyle": "default" - $facestyle variable, the img/face/XXXX one.
 * "freckles": boolean
 * "trauma": boolean - traumatised state (empty eyes, less blinking)
 * "blink": boolean - blinking enabled
 * "eyes_half": boolean - eyes half closed
 * "eyes_bloodshot":boolean - bloodshot sclera
 * "left_eye": string - colour of left eye
 * "right_eye": string - colour of right eye
 * "brows": "none"|"top"|"low"|"orgasm"|"mid"
 * "mouth": "none"|"neutral"|"cry"|"frown"|"smile"|"chew"
 * "tears":number - tears level, 0..4, 0 is "no tears"
 * "blush":number - blush level, 0..5, 0 is "no blush"
 * "lipstick_colour": "" (none), key from setup.colours.lipstick_map, or "custom" ("lipstick" filter required)
 * "eyeshadow_colour": "" (none), key from setup.colours.eyeshadow_map, or "custom" ("eyeshadow" filter required)
 * "mascara_colour": "" (none), key from setup.colours.mascara_map, or "custom" ("mascara" filter required)
 * "mascara_running": number - mascara smear level, 0..4, 0 is "no smears"
 * "blusher_colour": "" (none), key from setup.colours.blusher_map, or "custom" ("blusher" filter required)
 * "makeup_adjustment": number - to determine makeup brightness based on tan level
 *
 * TF OPTIONS: ("disabled" & "hidden" types hide the layer)
 * ----------
 * "angel_wings_type": "disabled"|"hidden"|"default"
 * "angel_wing_right": "idle"|"cover"
 * "angel_wing_left": "idle"|"cover"
 * "angel_wings_layer": "front"|"back",
 * "angel_halo_type": "disabled"|"hidden"|"default"|"wdDefault"|"wdPurple"
 * "fallen_wings_type": "disabled"|"hidden"|"default"
 * "fallen_wing_right": "idle"|"cover"
 * "fallen_wing_left": "idle"|"cover"
 * "fallen_wings_layer": "front"|"back",
 * "fallen_halo_type": "disabled"|"hidden"|"default"
 * "demon_wings_type": "disabled"|"hidden"|"default"
 * "demon_wings_state": "idle"|"cover"|"flaunt"
 * "demon_wings_layer": "front"|"back",
 * "demon_tail_type": "disabled"|"hidden"|"default"|"classic"|"default-wd"
 * "demon_tail_state": "idle"|"cover"|"flaunt"
 * "demon_tail_layer": "front"|"back"
 * "demon_horns_type": "disabled"|"hidden"|"default"|"classic" | "antler"
 * "demon_horns_layer": "front"|"back"
 * "wolf_tail_type": "disabled"|"hidden"|"default"|"feral"
 * "wolf_tail_layer": "front"|"back"
 * "wolf_ears_type": "disabled"|"hidden"|"default"|"feral"
 * "wolf_pits_type": "disabled"|"hidden"|"default"
 * "wolf_pubes_type": "disabled"|"hidden"|"default"
 * "wolf_cheeks_type": "disabled"|"hidden"|"feral"
 * "cat_tail_type": "disabled"|"hidden"|"default"
 * "cat_tail_layer": "front"|"back"
 * "cat_ears_type": "disabled"|"hidden"|"default"
 * "cow_horns_type": "disabled"|"hidden"|"default"
 * "cow_horns_layer": "front"|"back"
 * "cow_tail_type": "disabled"|"hidden"|"default"
 * "cow_tail_layer": "front"|"back"
 * "cow_ears_type": "disabled"|"hidden"|"default"
 * "bird_wings_type": "disabled"|"hidden"|"default"
 * "bird_wing_right": "idle"|"cover"
 * "bird_wing_left": "idle"|"cover"
 * "bird_wings_layer": "front"|"back",
 * "bird_tail_type": "disabled"|"hidden"|"default"
 * "bird_tail_layer": "front"|"back"
 * "bird_eyes_type": "disabled"|"hidden"|"default"
 * "bird_malar_type": "disabled"|"hidden"|"default"
 * "bird_plumage_type": "disabled"|"hidden"|"default"
 * "bird_pubes_type": "disabled"|"hidden"|"default"
 * "fox_tail_type": "disabled"|"hidden"|"default"|"fluffy"
 * "fox_tail_layer": "front"|"back"
 * "fox_ears_type": "disabled"|"hidden"|"default"|"floppy"
 * "fox_cheeks_type": "disabled"|"hidden"|
 * "bunny_tail_type": "disabled"|"hidden"|"default"| "fluffy"
 * "bunny_tail_layer": "front"|"back"|
 * "bunny_ears_type": "disabled"|"hidden"|"default"| "lop"
 *
 * BODY WRITING OPTIONS:
 * --------------------
 * For each body writing SLOT (key in $skin):
 * - "writing_SLOT" - key in setup.bodywwriting, "" for no writing
 *
 * BODY FRECKLE OPTIONS:
 * --------------------
 * "bodyFreckles": "none"|"upper"|"full"
 *
 * DRIPPING FLUIDS OPTIONS:
 * -----------------------
 * "drip_vaginal": ""|"Start"|"VerySlow"|"Slow"|"Fast"|"VeryFast"
 * "drip_anal"   : ""|"Start"|"VerySlow"|"Slow"|"Fast"|"VeryFast"
 * "drip_mouth"  : ""|"Start"|"VerySlow"|"Slow"|"Fast"|"VeryFast"
 *
 * CLOTHING OPTIONS:
 * ----------------
 * For each clothing SLOT (key in $worn)
 * - "worn_SLOT.index":number - index of the worn item; 0 for no item
 * - "worn_SLOT.alpha":0..1 - opacity, default 1
 * - "worn_SLOT.integrity":"tattered"|"torn|"frayed"|"full" - integrity suffix attached to file name
 * - "worn_SLOT.colour":string - colour name, key from setup.colours.clothes_map
 *                               or "custom" (need to configure "worn_SLOT_custom" filter manually)
 * - "worn_SLOT.accColour":string - accessory colour name, key from setup.colours.clothes_map
 *                                   or "custom" (need to configure "worn_SLOT_acc_custom" filter manually)
 *
 * MISC OPTIONS:
 * -------------
 * "upper_tucked":boolean - $worn.upper tucked in $worn.lower
 * "lower_tucked":boolean - $worn.lower tucked in $worn.feet
 * "hood_down":boolean - hood is pulled down
 * "facewear_layer": "front"|"back"
 *
 * GENERATED OPTIONS (temp variables configured by the model itself in preprocess())
 * ------------------
 * "genitals_chastity":boolean - $worn.genitals type has 'chastity'
 * "handheld_overhead":boolean - $worn.handheld type includes 'rainproof' or $worn.handheld.name includes "balloon"
 * "blink_animation":string - "blink"|"blink-trauma"|null
 * "zarms":number - Z-index of arms
 * "zupper":number - Z-index of "upper" clothing
 *
 * =============
 * MODEL FILTERS
 * =============
 * Following filters are required if related colour option is "custom",
 *  - "hair_custom"
 *  - "pbhair_custom"
 *  - "brows_custom"
 *  - "eyes_custom"
 *  - "eyeshadow_custom"
 *  - "mascara_custom"
 *  - "blusher_custom"
 *  - "lipstick_custom"
 * Following filters are generated by applying sprite prefilter to custom or predefined colour
 *  - "hair"
 *  - "pbhair"
 *  - "brows"
 *  - "eyes"
 *  - "eyeshadow"
 *  - "mascara"
 *  - "blusher"
 *  - "lipstick"
 *
 * CLOTHING COLOUR FILTERS
 * -----------------------
 * For each clothing SLOT:
 * - "worn_SLOT_custom" - required is options.worn_SLOT_colour is "custom"
 * - "worn_SLOT_acc_custom" - required is options.worn_SLOT_acc_colour is "custom"
 * - "worn_SLOT" - generated from sprite prefilter and custom or predefined colour
 * - "worn_SLOT_acc" - generated from sprite prefilter and custom or predefined colour
 */
// Layers that live in scene/world space rather than on the body: never scaled with player height.
const bodySizeIndependentLayers = new Set([
	"decoration_background1", "decoration_background2", "nnpc",
	"precipitation_back", "precipitation_front", "cold_breath", "water_breath", "water_back", "water_front",
	"fire_back", "fire_front", "petals_back", "petals_front", "wraithFlash", "wraithFlashAccent", "wraithMirror",
]);

const dollHighlightStyles = {
	sides: new Set([
		"afro pouf", "afro puffs", "all down", "bedhead", "braid left", "braid right", "bubble tails", "crescent tails",
		"curly side up", "default", "dreads", "drill ringlets", "fishtail left", "fishtail right", "flat ponytail",
		"curly pigtails", "fluffy half up twintail", "fluffy pigtails", "fluffy ponytail", "french bob", "half up", "half-up", "half up twintail", "half up twintails",
		"heart braid", "jellyfish ponytail", "jellyfish twintails", "layered bob", "loop braid", "low tails", "messy bun",
		"messy ponytail", "neat", "pigtails", "ponytail", "princess twintails", "princess wave", "ribbon tail",
		"sailor buns", "scorpion tails",
		"shaved", "short spiky", "sidecut", "sidetail left", "sidetail right", "sleek", "space buns", "straight", "left fishtail", "right fishtail", "swept left",
		"straight bob", "swept right", "thick pigtails", "thick ponytail", "thick sidetail",
		"thick princess twintail", "thick twintails", "twin braids", "twin double braids", "twin fishtails", "twintails", "wavy braid",
	]),
	fringe: new Set([
		"aerial", "air vents", "bedhead", "blunt locks", "bowl", "centred", "curtain", "curtain locks", "default", "dread bun", "dreadlocks",
		"drill ringlets", "emo", "emo left", "emo right", "framed", "fro", "front braids",
		"fluffy wave", "goopy", "hime", "hime classic", "loose antenna", "messy curls", "middlepart", "mohawk", "opened curtain", "overgrown", "parted",
		"princess wave", "quiff", "ringlet curl", "ringlets", "ruffled", "sectioned", "side pinned",
		"side-pinned", "short air vents", "sideswept braid", "sleek", "split", "straight", "straight tails", "swept back", "swept left", "swept right",
		"thin flaps", "thorn and curl", "trident", "wavy sickle", "wide flaps", "wispy",
	]),
	fringeByLength: new Set(["sidecut", "voluminous smoke"]),
	sidesByLength: new Set(["all down"]),
};

/*
 * Length-suffixed styles need one color2_highlights.png per hair_*_length stage ("short".."feet", see calchairlengthstage in ingame.js);
 * "sidecut" ships the full set, but "all down" only ships "chest"/"feet" so far.
 * Anything not listed here for a *ByLength style has no art yet.
 */
const dollHighlightLengthCoverage = {
	sides: { "all down": new Set(["chest", "feet"]) },
	fringe: {
		sidecut: new Set(["short", "shoulder", "chest", "navel", "thighs", "feet"]),
		"voluminous smoke": new Set(["short", "shoulder", "chest", "navel", "thighs", "feet"]),
	},
};

/**
 * Whether a "special vanilla two-tone" (highlights) dye is available for the given hair part/style/length.
 * Only vanilla hairstyles that ship a matching color2_highlights.png overlay support it - imagepack-replaced hairstyles won't have one, so this gates the UI to avoid offering a style that would silently render flat.
 * Length-suffixed styles are further gated per-length since art hasn't been prepared for every stage yet.
 *
 * @param {"sides"|"fringe"} hairPart
 * @param {string} hairType
 * @param {string} [lengthStage] hair_*_length stage ("short".."feet"); required for *ByLength styles.
 * @returns {boolean}
 */
function dollHighlightsAvailable(hairPart, hairType, lengthStage) {
	const byLength = hairPart === "fringe" ? dollHighlightStyles.fringeByLength : dollHighlightStyles.sidesByLength;
	if (byLength.has(hairType)) {
		return !!dollHighlightLengthCoverage[hairPart]?.[hairType]?.has(lengthStage);
	}
	const plain = hairPart === "fringe" ? dollHighlightStyles.fringe : dollHighlightStyles.sides;
	return plain.has(hairType);
}
window.dollHighlightsAvailable = dollHighlightsAvailable;

Renderer.CanvasModels.main = {
	name: "main",
	width: 256,
	height: 256,
	frames: 2,
	scale: true, // Can be overridden for each layer
	generatedOptions() {
		return [
			"blink_animation",
			"coinFlip",
			"genitals_chastity",
			"handheld_overhead",
			"zarms",
		]
	},
	defaultOptions() {
		return {
			"clothesPath": "img/clothes/",
			// group toggles
			"show_face": true,
			"show_hair": true,
			"show_writings": true,
			"show_tf": true,
			"show_clothes": true,
			// body
			"mannequin": false,
			"breasts": "",
			"breast_size": 1,
			"crotch_visible": false,
			"crotch_exposed": false,
			"penis": "",
			"penis_size": -1,
			"penis_parasite": "",
			"penis_condom": "",
			"condom_colour": "",
			"balls": false,
			"nipples_parasite": "",
			"chest_parasite": "",
			// Magical Menagerie: sprite name of the carried pet, "" for none.
			"pet": "",
			"clit_parasite": "",
			"arm_left": "idle",
			"arm_right": "idle",
			"body_type": "classic",
			// Skin & tan
			"skin_type": "light",
			"skin_tone": 0,
			"skin_scars":false,
			"bodyFreckles": "none",
			"freckles": false,
			// Hair
			"hair_colour": "red",
			"hair_colour_gradient": {
				style: "split",
				colours: ["red", "black"]
			},
			"hair_colour_style": "simple",
			"hair_sides_type": "default",
			"hair_sides_length": "short",
			"hair_sides_position": "back",
			"hair_fringe_colour": "red",
			"hair_fringe_colour_gradient": {
				style: "split",
				colours: ["red", "black"]
			},
			"hair_fringe_colour_style": "simple",
			"hair_fringe_type": "default",
			"hair_fringe_length": "short",
			"brows_colour": "",
			"brows_position": "front",
			"pbhair_colour": "",
			"pbhair_level": 0,
			"pbhair_strip": 0,
			"pbhair_balls": 0,
			// Face
			"facestyle": "default",
			"facevariant": "default",
			"ears_position": "back",
			"trauma": false,
			"blink": true,
			"eyes_half": false,
			"eyes_bloodshot": false,
			"left_eye": "purple",
			"right_eye": "purple",
			"brows": "none",
			"mouth": "none",
			"tears": 0,
			"blush": 0,
			"toast": 0,
			"lipstick_colour": "",
			"eyeshadow_colour": "",
			"mascara_colour": "",
			"mascara_running": 0,
			"blusher_colour": "",
			"makeup_adjustment": 0,
			// tf
			"angel_wings_type": "disabled",
			"angel_wing_right": "idle",
			"angel_wing_left": "idle",
			"angel_wings_layer": "front",
			"angel_halo_type": "disabled",
			"angel_halo_lower": false,
			"fallen_wings_type": "disabled",
			"fallen_wing_right": "idle",
			"fallen_wing_left": "idle",
			"fallen_wings_layer": "front",
			"fallen_halo_type": "disabled",
			"demon_wings_type": "disabled",
			"demon_wings_state": "idle",
			"demon_wings_layer": "front",
			"demon_tail_type": "disabled",
			"demon_tail_state": "idle",
			"demon_tail_layer": "front",
			"demon_horns_type": "disabled",
			"demon_horns_layer": "back",
			"wolf_tail_type": "disabled",
			"wolf_tail_layer": "front",
			"wolf_ears_type": "disabled",
			"wolf_pits_type": "disabled",
			"wolf_pubes_type": "disabled",
			"wolf_cheeks_type": "disabled",
			"cat_tail_type": "disabled",
			"cat_tail_state": "idle",
			"cat_tail_layer": "front",
			"cat_ears_type": "disabled",
			"catsith_tail_type": "disabled",
			"catsith_tail_layer": "front",
			"catsith_ears_type": "disabled",
			"cow_horns_type": "disabled",
			"cow_horns_layer": "back",
			"cow_tail_type": "disabled",
			"cow_tail_layer": "front",
			"cow_ears_type": "disabled",
			"waterdragon_horns_type": "disabled",
			"waterdragon_horns_layer": "back",
			"waterdragon_tail_type": "disabled",
			"waterdragon_tail_layer": "front",
			"waterdragon_ears_type": "disabled",
			"bird_wings_type": "disabled",
			"bird_wing_right": "idle",
			"bird_wing_left": "idle",
			"bird_wings_layer": "front",
			"bird_tail_type": "disabled",
			"bird_tail_layer": "front",
			"bird_eyes_type": "disabled",
			"bird_malar_type": "disabled",
			"bird_plumage_type": "disabled",
			"bird_pubes_type": "disabled",
			"fox_tail_type": "disabled",
			"fox_tail_layer": "front",
			"fox_ears_type": "disabled",
			"fox_cheeks_type": "disabled",
			"bunny_tail_type": "disabled",
			"bunny_tail_layer": "front",
			"bunny_ears_type": "disabled",
			"bunny_ears_layer": "front",
			"bear_plumage_type": "disabled",
			"bear_pubes_type": "disabled",
			"bear_tail_type": "disabled",
			"bear_tail_layer": "front",
			"bear_ears_type": "disabled",
			"okami_tail_type": "disabled",
			"okami_tail_layer": "front",
			"okami_ears_type": "disabled",
			"okami_ears_layer": "front",
			"okami_wings_type": "disabled",
			"okami_wings_layer": "front",
			"okami_misc_type": "disabled",
			"seraphim_wings_type": "disabled",
			"seraphim_wings_layer": "front",
			"seraphim_plumage_type": "disabled",
			"seraphim_eyes_type": "disabled",
			"kitsune_tail_type": "disabled",
			"kitsune_tail_layer": "disabled",
			"kitsune_ears_type": "disabled",
			"kitsune_cheeks_type": "disabled",
			"kitsune_misc_type": "disabled",
			"melusine_ears_type": "disabled",
			"melusine_horns_type": "disabled",
			"melusine_horns_layer": "back",
			"melusine_halo_type": "disabled",
			"melusine_tail_type": "disabled",
			"melusine_tail_layer": "front",
			"melusine_wings_type": "disabled",
			"melusine_wing_right": "idle",
			"melusine_wing_left": "idle",
			"melusine_wings_layer": "front",
			// body writings
			"writing_forehead": "",
			"writing_left_cheek": "",
			"writing_right_cheek": "",
			"writing_breasts": "",
			"writing_left_shoulder": "",
			"writing_right_shoulder": "",
			"writing_pubic": "",
			"writing_left_thigh": "",
			"writing_right_thigh": "",
			// fluids
			"drip_vaginal": "",
			"drip_anal": "",
			"drip_mouth": "",
			"cum_chest": "",
			"cum_face": "",
			"cum_feet": "",
			"cum_leftarm": "",
			"cum_rightarm": "",
			"cum_neck": "",
			"cum_thigh": "",
			"cum_tummy": "",
			// clothing
			"worn": {
				upper: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				},
				genitals: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				},
				over_upper: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				},
				lower: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				},
				over_lower: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				},
				under_lower: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				},
				under_upper: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				},
				hands: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				},
				rings: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					setup: { type: [] },
				},
				handheld: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				},
				bag: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					setup: { type: [] },
				},
				scarf: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					setup: { type: [] },
				},
				earrings: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					setup: { type: [] },
				},
				head: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				},
				over_head: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				},
				face: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				},
				neck: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				},
				legs: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				},
				feet: {
					index: 0,
					alpha: 1,
					integrity: "full",
					colour: "white",
					accColour: "white",
					pattern: 0,
					pattern_integrity: 0,
					setup: { type: [] },
				}
			},
			//DecoMod
			"background_image_type1": "",
			"foreground_image_type1": "",
			"background_image_type2": "",
			"foreground_image_type2": "",
			"show_background1": true,
			"show_foreground1": true,
			"show_background2": true,
			"show_foreground2": true,

			"show_nnpc": true,

			// followers
			"follower": false,
			// weather
			"precipitation_back": "",
			"precipitation_front": "",
			"cold_breath": "",
			"water_back": "",
			"water_front": "",
			"water_breath": "",
			"fire_back": "",
			"fire_front": "",
			// misc
			"tanningEnabled": true,
			"genitals_chastity": false, // generated option
			"handheld_overhead": false, // generated option
			"neck_tucked": false,
			"upper_tucked": false,
			"lower_tucked": false,
			"hood_down": false,
			"alt_sleeve": false,
			"acc_layer_under": false,
			"belly_mask_src": "", // generated option
			"blink_animation": "", // generated option
			"zarms": ZIndices.armsidle, // generated options
			"zupper": ZIndices.upper, // generated options
			"zupperleft": ZIndices.upper_arms, // generated options
			"zupperright": ZIndices.upper_arms, // generated options
			"zreacharmleft": ZIndices.left_cover_arm, // generated options
			"zreacharmright": ZIndices.right_cover_arm, // generated options
			"zreachgloveleft": ZIndices.left_cover_arm + 0.5, // generated options
			"zreachgloveright": ZIndices.right_cover_arm + 0.5, // generated options
			// filters
			"filters": {
				body: { blend: "#ffffff", blendMode: "multiply", desaturate: false },
			},
		}
	},
	/*
	 *	██████  ██████  ███████ ██████  ██████   ██████   ██████ ███████ ███████ ███████
	 *	██   ██ ██   ██ ██      ██   ██ ██   ██ ██    ██ ██      ██      ██      ██
	 *	██████  ██████  █████   ██████  ██████  ██    ██ ██      █████   ███████ ███████
	 *	██      ██   ██ ██      ██      ██   ██ ██    ██ ██      ██           ██      ██
	 *	██      ██   ██ ███████ ██      ██   ██  ██████   ██████ ███████ ███████ ███████
	 */
	preprocess(options) {
		// Generate base skin tones
		options.filters.body = setup.colours.getSkinFilter(options.skin_type, 0);
		if (options.skin_type !== "custom") {
			options.filters.tan = setup.colours.getSkinFilter(options.skin_type, options.skin_tone);
		}

		const blink = options.trauma ? "blink-trauma" : "blink";
		options.blink_animation = options.blink ? blink : "";
		options.handheld_animation = V.worn.handheld.name === "heart hand warmer" ? "handWarmer" : "idle";

		options.filters.left_eye = lookupColour(options, setup.colours.eyes_map, options.left_eye, "eyes", "eyes_custom", "eyes");
		options.filters.right_eye = lookupColour(options, setup.colours.eyes_map, options.right_eye, "eyes", "eyes_custom", "eyes");

		if (options.hair_colour_style === "gradient") {
			options.filters.hair = createHairColourGradient(
				"sides",
				options.hair_colour_gradient,
				options.hair_sides_type,
				hairLengthStringToNumber(options.hair_sides_length),
				"hair"
			);
		}
		if (options.hair_colour_style === "simple") {
			options.filters.hair = lookupColour(
				options,
				setup.colours.hair_map,
				options.hair_colour,
				"hair",
				"hair_custom",
				"hair"
			);
		}
		if (options.hair_fringe_colour_style === "gradient") {
			options.filters.hair_fringe = createHairColourGradient(
				"fringe",
				options.hair_fringe_colour_gradient || options.hair_colour_gradient,
				options.hair_fringe_type,
				hairLengthStringToNumber(options.hair_sides_length),
				"hair_fringe"
			);
		}
		if (options.hair_fringe_colour_style === "simple") {
			options.filters.hair_fringe = lookupColour(
				options,
				setup.colours.hair_map,
				options.hair_fringe_colour || options.hair_colour,
				"hair_fringe",
				"hair_fringe_custom",
				"hair_fringe"
			);
		}
		if (options.hair_colour_style === "highlights") {
			options.filters.hair = lookupColour(
				options,
				setup.colours.hair_map,
				options.hair_colour_gradient.colours[0],
				"hair",
				"hair_custom",
				"hair"
			);
			options.filters.hair_highlights = lookupColour(
				options,
				setup.colours.hair_map,
				options.hair_colour_gradient.colours[1],
				"hair",
				"hair_custom",
				"hair"
			);
		}
		if (options.hair_fringe_colour_style === "highlights") {
			const fringeGradient = options.hair_fringe_colour_gradient || options.hair_colour_gradient;
			options.filters.hair_fringe = lookupColour(
				options,
				setup.colours.hair_map,
				fringeGradient.colours[0],
				"hair fringe",
				"hair_fringe_custom",
				"hair_fringe"
			);
			options.filters.hair_fringe_highlights = lookupColour(
				options,
				setup.colours.hair_map,
				fringeGradient.colours[1],
				"hair fringe",
				"hair_fringe_custom",
				"hair_fringe"
			);
		}

		if (options.sides_accessory) {
			if (options.sides_accessory.colour === "custom") {
				options.filters.sides_accessory = getCustomClothesColourCanvasFilter(options.sides_accessory.colourCustom);
			} else {
				options.filters.sides_accessory = lookupColour(options, setup.colours.clothes_map, options.sides_accessory.colour, "sides_accessory", "sides_accessory.colourCustom");
			}
		}

		const empty = Renderer.emptyLayerFilter();
		options.filters.brows = lookupColour(options, setup.colours.hair_map, options.brows_colour || options.hair_colour, "brows", "brows_custom", "brows");
		options.filters.pbhair = lookupColour(options, setup.colours.hair_map, options.pbhair_colour || options.hair_colour, "pbhair", "pbhair_custom", "pbhair");
		options.filters.lipstick = (options.lipstick_colour) ? lookupColour(
			options, setup.colours.lipstick_map, options.lipstick_colour, "lipstick", "lipstick_custom", "lipstick"
		) : empty;
		options.filters.blusher = (options.blusher_colour && options.blusher_custom) ? lookupColour(options, setup.colours.blusher_map, options.blusher_colour, 'blusher', 'blusher_custom', 'blusher') : empty;
		options.filters.eyeshadow = (options.eyeshadow_colour) ? lookupColour(
			options, setup.colours.eyeshadow_map, options.eyeshadow_colour, "eyeshadow", "eyeshadow_custom", "eyeshadow"
		) : empty;
		options.filters.mascara = (options.mascara_colour) ? lookupColour(
			options, setup.colours.mascara_map, options.mascara_colour, "mascara", "mascara_custom", "mascara"
		) : empty;

		if (options.condom_colour) options.filters.condom = lookupColour(options, setup.colours.condom_map, options.condom_colour, "condom", "condom_custom", "condom");

		if (options.breasts_parasite === "parasite") {
			options.filters.breasts_parasite = lookupColour(options, setup.colours.clothes_map, "red", "breasts_parasite");
		}
		if (options.ear_slime_panties) {
			options.filters.ear_slime = lookupColour(options, setup.colours.clothes_map, "red", "ear_slime");
		}
		if (options.prop?.colour && options.prop?.colour !== "hair") {
			options.filters.prop = lookupColour(options, setup.colours.clothes_map, options.prop.colour, "prop");
		}
		if (options.prop?.accColour && options.prop?.accColour !== "hair") {
			options.filters.prop_acc = lookupColour(options, setup.colours.clothes_map, options.prop.accColour, "prop");
		}
		// Calculate blend pattern for demon TF
		const filterBase = {
			blendMode: "hard-light",
			brightness: 0,
			contrast: 1,
			desaturate: false,
		};
		// eslint-disable-next-line no-undef
		const demonHsl = ColourUtils.toHslString(Transformations.defaults.demon.colour);
		options.filters.demon_wings = { ...filterBase, blend: ColourUtils.toHslString(V.transformationParts.demon.wings_colour, demonHsl) };
		options.filters.demon_tail = { ...filterBase, blend: ColourUtils.toHslString(V.transformationParts.demon.tail_colour, demonHsl) };
		options.filters.demon_horns = { ...filterBase, blend: ColourUtils.toHslString(V.transformationParts.demon.horns_colour, demonHsl) };
		// eslint-disable-next-line no-undef
		const catsithHsl = ColourUtils.toHslString(Transformations.defaults.catsith.colour);
		options.filters.catsith_pattern = {
			...filterBase,
			blend: ColourUtils.toHslString(V.transformationParts?.catsith?.pattern_colour, catsithHsl),
		};

		// Animal TF parts keep their natural renderer filter until the player assigns a custom colour.
		const hairColouredAnimalTfs = new Set(["wolf", "cat", "bird", "fox", "bunny", "bear"]);
		for (const [tf, parts] of Object.entries(Transformations.colourableAnimalParts)) {
			for (const part of parts) {
				const colour = V.transformationParts?.[tf]?.[`${part}_colour`];
				const validColour = colour && ["h", "s", "l"].every(channel => Number.isFinite(Number(colour[channel])));
				const naturalFilter = tf === "waterdragon" && part === "horns"
					? options.filters.body
					: hairColouredAnimalTfs.has(tf) ? options.filters.hair : empty;
				options.filters[`${tf}_${part}`] = validColour
					? { ...filterBase, ...setup.colours.sprite_prefilters.hair, blend: ColourUtils.toHslString(colour) }
					: naturalFilter;
			}
		}

		// Clothing filters and options
		const clothingObject = this.defaultOptions().worn;
		for (const slot of setup.clothes_all_slots) {
			const index = options.worn[slot]?.index ?? -1;
			if (index <= -1) continue;
			// Merge with default options
			clothingObject[slot].deepMerge(options.worn[slot]);

			let setupObj = clothingObject[slot].setup;
			if (!setupObj?.variable) {
				const lookup = setup.clothes[slot]?.[index];
				if (lookup?.variable) {
					setupObj = lookup;
					clothingObject[slot].setup = setupObj;
				}
				// If lookup fails (e.g. index from a cross-mod save not present in
				// the current setup.clothes[slot]), leave the default { type: [] }
				// in place. showfn checks like `setup.leftImage === 1` evaluate
				// false against the default, so the layer silently doesn't render.
			}

			setClothingFilter(options, slot, clothingObject[slot], setupObj, '', 'colour_sidebar', 'colour');
			setClothingFilter(options, slot, clothingObject[slot], setupObj, '_acc', 'accessory_colour_sidebar', 'accColour');
		}
		options.worn = clothingObject;

		// Show arm and hand just below outermost clothes layer to fully show its main/breasts layer and hide others
		// -0.1 is to move arms behind sleeves; to display gloves above sleeves they get +0.2 in hand layer decls

		// A sleeveless coat has no arm layer to hide the skin behind, so the arms stay with the top underneath.
		if (options.worn.over_upper.index && options.worn.over_upper.setup.sleeve_img === 1) {
			// Keep the shoulder skin and writing beneath the coat torso as well as its sleeves.
			options.zarms = ZIndices.over_upper - 0.1;
		} else if (options.worn.upper.index) {
			if (options.arm_left === "cover") {
				if (options.upper_tucked) {
					options.zarms = ZIndices.upper_arms_tucked - 0.1;
				} else {
					options.zarms = ZIndices.upper_arms - 0.1;
				}
			} else {
				options.zarms = ZIndices.under_upper_arms - 0.1;
			}
		} else if (options.worn.under_upper.index) {
			options.zarms = ZIndices.under_upper_arms - 0.1;
		} else {
			options.zarms = ZIndices.armsidle
		}


		// Do not put skin above sleeves
		if (options.worn.under_upper.setup.sleeve_img === 1) {
			options.zarms = ZIndices.under_upper_arms - 0.1;
		} else if (options.worn.upper.setup.sleeve_img === 1) {
			if (options.arm_left === "cover") {
				if (options.upper_tucked) {
					options.zarms = ZIndices.upper_arms_tucked - 0.1;
				} else {
					options.zarms = ZIndices.upper_arms - 0.1;
				}
			} else {
				options.zarms = ZIndices.under_upper_arms - 0.1;
			}
		}

		// Arms reaching across the body draw over clothes, but under coat sleeves.
		options.zreacharmleft = options.worn.over_upper.index ? ZIndices.over_upper_arms + 0.5 : ZIndices.left_cover_arm;
		options.zreacharmright = options.worn.over_upper.index ? ZIndices.over_upper_arms + 0.6 : ZIndices.right_cover_arm;
		options.zreachgloveleft = options.worn.over_upper.index ? options.zreacharmleft + 0.2 : ZIndices.left_cover_arm + 0.5;
		options.zreachgloveright = options.worn.over_upper.index ? options.zreacharmright + 0.2 : ZIndices.right_cover_arm + 0.5;

		options.zneck = (options.neck_tucked) ? ZIndices.neck_tucked : ZIndices.neck;
		options.zscarf = options.neck_tucked ? ZIndices.neck_tucked + 0.1 : ZIndices.over_upper_arms_cover + 0.1;
		// The kaiju costume's mask only trims what is outside its outline, so the suit itself has to draw over hair and hats.
		options.zoverwear = options.worn.over_upper.setup.name === "kaiju costume" ? 46.3 : 0;
		options.hide_all = false;
		if (options.worn.upper.setup.name === "cocoon") {
			options.hide_all = true;
			options.show_hair = false;
		}

		options.zupper = (options.upper_tucked) ? ZIndices.upper_tucked : ZIndices.upper;
		options.zupperleft = (options.upper_tucked) ? ZIndices.upper_arms_tucked : ZIndices.upper_arms;
		if (V.rightArmPosition == "above") {
			options.zupperright = (options.upper_tucked) ? ZIndices.upper_arms_tucked + 3.5 : ZIndices.upper_arms + 3.5;
		} else {
			options.zupperright = (options.upper_tucked) ? ZIndices.upper_arms_tucked : ZIndices.upper_arms;
		}	

		if (options.arm_right === "cover" || options.arm_right === "hold")
			options.zupperright = options.worn.over_upper.index ? options.zreachgloveright + 0.05 : ZIndices.right_cover_arm + 2;
		if (options.arm_left === "cover" || options.arm_left === "hold")
			options.zupperleft = options.worn.over_upper.index ? options.zreachgloveleft + 0.05 : ZIndices.left_cover_arm + 2;
		if (options.worn.head.setup.name === "sage witch hat") {
			const ears = isPartEnabled(options.fox_ears_type) || isPartEnabled(options.wolf_ears_type) || isPartEnabled(options.cat_ears_type)
			if (ears) options.hideHeadAcc = true;
		}
		if (options.worn.neck.setup.name === "familiar collar") {
			if (T.magicLeash) {
				// For debug purposes to determine leash escapes
				V.magicLeashPassage = V.passage;
				V.magicLeashPassagePrev = V.passagePrev;
			} else if (!V.worn.neck.type.includes("leash")) {
				options.hideLeash = true;
			}
		}

		// Generate mask images
		options.lowerMask = [];
		options.lowerBellyMask = [];
		options.lowerShadowMask = [];
		options.underLowerMask = [];
		options.underLowerShadowMask = [];
		options.underUpperMask = [];
		options.upperMask = [];
		options.legsMask = [];
		options.headMask = [];
		if (options.worn.lower.setup.mask_img === 1) {
			options.lowerMask.push(`img/clothes/lower/${options.worn.lower.setup.variable}/${options.worn.lower.integrity}.png`)
		}
		if (options.worn.upper.setup.mask_img === 1) {
			options.upperMask.push(`img/clothes/upper/${options.worn.upper.setup.variable}/${options.worn.upper.integrity}.png`)
		}

		const hairTails = ["fluffy pigtails", "fluffy ponytail", "thick sidetail", "thick twintails", "ribbon tail", "thick ponytail", "half up"];
		const thickTails = ["scorpion tails", "thick pigtails", "thick twintails"];
		const furCap = ["furcap f", "furcap m"];
		if (
			options.worn.over_head.setup.mask_img === 1
			&& !(options.hood_down && options.worn.over_head.setup.hood && options.worn.over_head.setup.outfitSecondary !== undefined) && V.tfearshatposition == "under"
		) {
			options.headMask.push(`img/clothes/over-head/${options.worn.over_head.setup.variable}/mask.png`);
		}
		if (
			options.worn.head.setup.mask_img === 1
			&& !(options.hood_down && options.worn.head.setup.hood && options.worn.head.setup.outfitSecondary !== undefined) && V.tfearshatposition == "under"
		) {
			if (
				options.worn.head.setup.mask_img_ponytail === 1
				&& hairTails.includes(options.hair_sides_type)
				|| thickTails.includes(options.hair_sides_type)
				&& furCap.includes(options.worn.head.setup.variable)
			) {
				options.headMask.push(`img/clothes/head/${options.worn.head.setup.variable}/mask-ponytail.png`);
			} else {
				options.headMask.push(`img/clothes/head/${options.worn.head.setup.variable}/mask.png`);
			}
		}
		if (options.worn.handheld.setup.mask_img === 1 && options.headMask.length === 0) {
			options.headMask.push(`img/clothes/handheld/${options.worn.handheld.setup.variable}/mask.png`);
		}

		if (["fro"].includes(options.hair_sides_type) && options.hair_fringe_type === "fro") {
			options.fringe_mask_src = `img/hair/fringe/${options.hair_fringe_type}/mask.png`;
		} else {
			options.fringe_mask_src = null;
		}

		// These are derived per render; cached models can be redrawn after size or clothing changes.
		options.belly_mask_src = null;
		options.belly_mask_clip_src = null;
		options.belly_mask_lower_shadow_src = null;
		options.belly_mask_upper_shadow_src = null;
		options.belly_hides_lower = false;
		options.belly_hides_under_lower = false;
		options.shirt_mask_clip_src = null;
		options.shirt_mask_breasts_src = null;
		options.shirt_move_left_src = null;
		options.shirt_move_left2_src = null;
		options.shirt_move_right_src = null;
		options.shirt_move_right2_src = null;
		options.shirt_move_right3_src = null;

		const bellyDir = "img/clothes/belly"
		if (between(options.belly, 8, 24)) {
			options.belly_mask_lower_shadow_src = `${bellyDir}/shadow-${options.belly}.png`;
			options.lowerShadowMask.push(options.belly_mask_lower_shadow_src);
			options.underLowerShadowMask.push(options.belly_mask_lower_shadow_src);
			options.belly_mask_upper_shadow_src = `${bellyDir}/shadow-${options.belly}.png`;
		}

		if (between(options.belly, 15, 24)) {
			options.belly_mask_src = options.worn.upper.setup.pregType == "min" ?
				`${bellyDir}/mask-min-${options.belly}.png` : `${bellyDir}/mask-${options.belly}.png`;
			options.lowerBellyMask.push(options.belly_mask_src);

			if (options.worn.upper.setup.outfitPrimary == undefined && options.worn.lower.setup.pregType !== "cover") {
				if (options.belly >= 19) {
					options.belly_hides_lower = true;
					options.belly_mask_clip_src = `${bellyDir}/mask-clip-${options.belly}.png`;
					options.lowerMask.push(options.belly_mask_clip_src);
					options.legsMask.push(options.belly_mask_clip_src);

					const check = options.worn.upper.setup.pregType == "split";
					const suffix = options.belly >= 22 ? "-big.png" : ".png";
					options.shirt_mask_clip_src = check ? `${bellyDir}/mask-shirt-clip${suffix}` : null;
					options.shirt_move_left_src = check ? `${bellyDir}/mask-shirt-left${suffix}` : null;
					options.shirt_move_left2_src = check ? `${bellyDir}/mask-shirt-left2.png` : null;
					options.shirt_move_right_src = check ? `${bellyDir}/mask-shirt-right.png` : null;
					options.shirt_move_right2_src = check ? `${bellyDir}/mask-shirt-right2.png` : null;
					options.shirt_move_right3_src = check ? `${bellyDir}/mask-shirt-right3.png` : null;

					if (check) options.shirt_mask_breasts_src = `${bellyDir}/mask-shirt-breasts.png`;
				} else {
					options.belly_mask_clip_src = null;
				}
			}

			if (options.worn.under_upper.setup.outfitPrimary == undefined) {
				options.belly_hides_under_lower = true;
				options.underLowerMask.push(`${bellyDir}/mask-clip-${options.belly}.png`);
				options.underLowerShadowMask.push(`${bellyDir}/mask-clip-${options.belly}.png`);
			}
		}

		/*
		TODO: Find a better solution for preventing underwear from clipping through pants without under-lower clothes disappearing - Song on behalf of Kirsty

		if (!options.worn.lower.setup.type.includes("naked")) {
			const isAltPosition = !options.alt_override && setup.altposition !== undefined
				&& options.worn.lower.alt === "alt"
				&& !setup.altdisabled.includes("full");
			const pattern = options.worn.lower.pattern && !["secondary", "tertiary"].includes(options.worn.lower.setup.pattern_layer) ? "-" + options.worn.lower.pattern?.replace(/ /g,"-") : '';
			const end = isAltPosition ? '-alt' : '';

			options.underLowerMask.push(`img/clothes/lower/${options.worn.lower.setup.variable}/${options.worn.lower.integrity}${pattern}${end}.png`);
		}
		*/

		const notMasc = ["curvy", "slender", "andro"].includes(options.body_type);
		const soft = options.body_type === "soft" && !(between(options.belly, 8, 24));
		if (notMasc && options.breasts === "cleavage") {
			const suffix = between(options.breast_size, 3, 4) ? "-3-4.png" : ".png";
			options.breasts_mask_src = `img/body/breasts/mask-${bodyArtType(options.body_type)}${suffix}`
		} else {
			options.breasts_mask_src = null;
		}

		if (
			options.worn.neck.setup.name === "suspenders"
			&& options.worn.neck.setup.altposition != "alt"
			&& ["retro shorts", "retro trousers", "baseball shorts", "wide leg trousers"].includes(options.worn.lower.setup.name)
		) {
			options.high_waist_suspenders = true;
		} else {
			options.high_waist_suspenders = null;
		}

		if (notMasc) {
			["upper", "under_upper"].forEach(slot => {
				const isFormfitting = options.worn[slot].setup.formfitting;
				options[`${slot}_fitted_clip_src`] = isFormfitting ? `img/clothes/masks/formfitting-${bodyArtType(options.body_type)}.png` : null;
				options[`${slot}_fitted_right_move_src`] = isFormfitting ? "img/clothes/masks/formfitting-right-move.png" : null;
				options[`${slot}_fitted_left_move_src`] = isFormfitting ? "img/clothes/masks/formfitting-left-move.png" : null;
			});
		} else if (soft) {
			const upperCheck = !(options.worn.lower.setup.outfitSecondary && options.worn.lower.setup.outfitSecondary[1] === options.worn.upper.setup.name) && !options.worn.lower.setup.type.includes("overalls") && !options.high_waist_suspenders && !options.belly_mask_clip_src;
			const underUpperCheck = !(options.worn.under_lower.setup.outfitSecondary && options.worn.under_lower.setup.outfitSecondary[1] === options.worn.under_upper.setup.name) && !options.belly_mask_clip_src;
			["upper", "under_upper"].forEach(slot => {
				options[`${slot}_fitted_right_move_src`] = "img/clothes/masks/soft-right-move.png";
				options[`${slot}_fitted_left_move_src`]  = "img/clothes/masks/soft-left-move.png";
			});
			if (upperCheck && !options.belly_tucked) {
				options.lowerMask.push("img/clothes/masks/soft-lower-clip.png");
				options.legsMask.push("img/clothes/masks/soft-lower-clip.png");
			}
			if (upperCheck) options.lowerShadowMask.push("img/clothes/masks/soft-shadow.png");
			if (underUpperCheck) {
				options.underLowerShadowMask.push("img/clothes/masks/soft-shadow.png");
				options.underLowerMask.push("img/clothes/masks/soft-lower-clip.png");
			}
		}

		if (options.lower_tucked && !options.worn.lower.setup.notuck && !options.worn.feet.setup.notuck) {
			options.feet_clip_src = `img/clothes/feet/${options.worn.feet.setup.variable}/mask.png`;
			options.lowerMask.push(options.feet_clip_src);
			options.legsMask.push(options.feet_clip_src);
			options.lowerBellyMask.push(options.feet_clip_src);
		} else if (!options.worn.feet.setup.notuck && options.worn.feet.setup.variable) {
			options.legsMask.push(`img/clothes/feet/${options.worn.feet.setup.variable}/mask.png`);
		} else {
			options.feet_clip_src = null;
		}

		options.genitals_chastity = options.worn.genitals.setup.type.includes("chastity");

		if (options.worn.handheld.setup.zIndex === "over_head" ) {
			options.handheld_overhead = true;
			const lowerHaloEnabled = (["default", "wdDefault", "wdPurple"].includes(options.angel_halo_type) || options.fallen_halo_type === "default") && V.options.lowerHalo == true;
			options.angel_halo_lower = lowerHaloEnabled && options.arm_right !== "cover";
		} else if (["right_cover", "over_head"].includes(options.worn.handheld.setup.holdPosition)) {
			options.handheld_overhead = true;
			options.angel_halo_lower = false;
		} else {
			options.handheld_overhead = null;
			options.angel_halo_lower = false;
		}

		options.genitals_chastity = options.worn.genitals.setup.type.includes("chastity");

		if (
			options.worn.head.setup.mask_img === 1
			&& !(options.hood_down && options.worn.head.setup.hood && options.worn.head.setup.outfitSecondary !== undefined)
		) {
			options.hood_mask = true;
		} else {
			options.hood_mask = null;
		}

		if (options.shirt_mask_clip_src) {
			options.underUpperMask.push(options.shirt_mask_clip_src)
			options.upperMask.push(options.shirt_mask_clip_src)
		} else {
			options.underUpperMask.push(options.under_upper_fitted_clip_src)
			options.upperMask.push(options.upper_fitted_clip_src)
		};

		T.canvasOptions = options;
	},
	postprocess(options) {
		options.generatedLayers = {};
		if (options.tanningEnabled) {
			if (V.options.tanLines) {
				if (!Skin.cachedLayers) {
					const canvasModel = this;

					// Don't modify the original options object
					const newOptions = canvasModel.options.deepCopy();

					// Highest tanning values are added first
					const tanningGroups = [...Skin.tanningLayers].sort((a, b) => a.value - b.value);

					for (let i = 0; i < tanningGroups.length; i++) {
						const layerGroup = tanningGroups[i];
						if (layerGroup.layers.length === 0) continue;

						// For every item in tanning layers, create a new entry in options.worn and set up the filters
						for (const [slot, props] of Object.entries(layerGroup.slots)) {
							const item = {
								index: Number(props.index),
								integrity: props.integrity ?? "full",
								alt: props.alt,
								altsleeve: props.altsleeve,
								pattern: props.pattern,
								colour: props.colour || "black",
								accColour: props.accColour || "black",
								// A stale cached layer can carry an index that no longer exists in setup.clothes[slot] (e.g. an outfit change didn't refresh every sub-layer).
								// Fall back to an empty setup rather than crash; the filter below just resolves to an empty layer filter in that case.
								setup: setup.clothes[slot]?.[props.index] ?? { type: [] },
							  };														  newOptions.worn[slot] = { ...newOptions.worn[slot], ...item };
							// Set up the filters for the tanning layer in order to choose the correct sprites
							// Uses default "black" colour since undefined will try to load the incorrect path
							setClothingFilter(newOptions, slot, item, item.setup, '', 'colour_sidebar', 'colour');
							setClothingFilter(newOptions, slot, item, item.setup, '_acc', 'accessory_colour_sidebar', 'accColour');
						}

						// Get the source paths for the tanning layer
						// Filter out non-unique rows
						const layers = { arms: [], body: [] };
						for (const layerName of layerGroup.layers) {
							const layer = canvasModel.layers[layerName];

							// Set offsets (mostly for preg belly)
							const srcObject = {
								path: getGenderedPath(layer.srcfn(newOptions)),
								offsetX: layer.dxfn ? layer.dxfn(newOptions) : 0,
								offsetY: layer.dyfn ? layer.dyfn(newOptions) : 0,
							};

							const target = layerName.includes("rightarm") || layerName.includes("leftarm") ? layers.arms : layers.body;
							if (!target.some(item => item.path === srcObject.path && item.offsetX === srcObject.offsetX)) {
								target.push(srcObject);
							}
						}

						// Generate final tanning layers
						// Separate the base with the arms, since they can overlap
						// Base layer has disabled animations
						const alpha = layerGroup.value * (["gyaru", "rgyaru", "ygyaru", "ggyaru", "bgyaru"].includes(options.skin_type) ? 0.3 : 1);
						if (layers.body.length) {
							options.generatedLayers[`tan_base${i}`] = (genlayer_tanning("base", i, layers.body, alpha, null));
							options.generatedLayers[`tan_breasts${i}`] = (genlayer_tanning("breasts", i, layers.body, alpha));
							options.generatedLayers[`tan_belly${i}`] = (genlayer_tanning("belly", i, layers.body, alpha));
						}
						if (layers.arms.length) {
							options.generatedLayers[`tan_leftarm${i}`] = (genlayer_tanning("leftarm", i, layers.arms, alpha));
							options.generatedLayers[`tan_rightarm${i}`] = (genlayer_tanning("rightarm", i, layers.arms, alpha));
						}
					}
					Skin.cachedLayers = options.generatedLayers;
				} else {
					options.generatedLayers = Skin.cachedLayers;
				}
			}

			// Only use necessary data for tanning layers. Filter out the rest.
			// Only clothing items that aren't handheld or headwear will be used
			// Only use the base pregnancy layers
			const skippedSlots = ["handheld", "bag", "rings", "earrings", "head", "neck", "scarf", "face", "under_upper_belly_", "upper_belly_", "lower_belly_", "under_lower_belly_"];
			this.tanningLayers = this.layerList
				.filter(obj => obj.show === true
					&& obj.worn
					&& !skippedSlots.some(prefix => obj.name.startsWith(prefix))
				).reduce((acc, obj) => {
					if (!acc.layers.includes(obj.name)) {
						acc.layers.push(obj.name);
					}

					acc.slots[obj.worn.slot] = {
						index: obj.worn.index,
						  ...(obj.worn.integrity !== "full" && { integrity: obj.worn.integrity }),
						  ...(obj.worn.alt !== undefined && { alt: obj.worn.alt }),
						  ...(options.worn[obj.worn.slot].altsleeve === "alt" && canRollSleeves(options.worn[obj.worn.slot].setup, obj.worn.alt) && { altsleeve: "alt" }),
						  ...(options.worn[obj.worn.slot].pattern !== undefined && { pattern: options.worn[obj.worn.slot].pattern }),
						};
					return acc;
				}, { layers: [], slots: {} });
		}

		// Mittens outline just the hands, so forearms and sleeves stay beneath the scarf.
		if (this.layers.scarf.show && !options.hide_all) {
			options.generatedLayers = { ...options.generatedLayers };
			for (const side of ["left", "right"]) {
				const pose = options[`arm_${side}`];
				if (!(side === "left" ? pose === "cover" : ["cover", "hold"].includes(pose))) continue;
				for (const name of [`${side}arm`, `hands_${side}`, `hands_${side}_acc`, `hands_${side}_detail`]) {
					const layer = this.layers[name];
					if (!layer.show || layer.z >= this.layers.scarf.z) continue;
					options.generatedLayers[`scarf_${name}`] = {
						...layer.defaultOptions,
						show: true,
						masksrcfn() { return `img/clothes/hands/mittens/${side}-${pose}.png`; },
						zfn: () => this.layers.scarf.z + 0.2,
					};
				}
			}
		}

		const bodySizeScale = Number(options.body_size_scale) || 1;
		if (bodySizeScale !== 1) {
			for (const layer of this.layerList) {
				if (!bodySizeIndependentLayers.has(layer.name) && !layer.name.startsWith("follower_")) layer.renderScale = bodySizeScale;
			}
		}
		// Generated (tanning) layers are a persistent cached object, so always (re)stamp their scale to clear a stale value left by an earlier render at a different body size.
		for (const layer of Object.values(options.generatedLayers)) layer.renderScale = bodySizeScale;
	},
	layers: {
		/* A carried Magical Menagerie pet, drawn as its own layer beside the parasites */
		"pet": {
			animation: "idle",
			srcfn(options) {
				return `img/body/pet/${options.pet}.png`;
			},
			showfn(options) {
				return !!options.pet;
			},
			zfn(options) {
				return options.pet.endsWith("slime") ? ZIndices.over_head + 1 : ZIndices.front_hair + 1;
			},
			z: ZIndices.over_head + 1,
		},
		// banner comments generated in http://patorjk.com/software/taag/#p=display&c=c&f=ANSI%20Regular&t=base
		/***
		 *    ██████   █████  ███████ ███████
		 *    ██   ██ ██   ██ ██      ██
		 *    ██████  ███████ ███████ █████
		 *    ██   ██ ██   ██      ██ ██
		 *    ██████  ██   ██ ███████ ███████
		 *
		 *
		 */
		"base": {
			show: true,
			filters: ["tan"],
			z: ZIndices.base,
			animation: "idle",

			srcfn(options) {
				return options.mannequin ? "img/body/mannequin/base-body.png" : `img/body/base-${options.body_type}.png`;
			},
		},
		"basehead": {
			show: true,
			filters: ["tan"],
			z: ZIndices.basehead,
			animation: "idle",

			srcfn(options) {
				return options.mannequin ? "img/body/mannequin/base-head.png" : "img/body/base-head.png";
			},
		},
		"breasts": {
			show: true,
			filters: ["tan"],
			z: ZIndices.breasts,
			animation: "idle",

			masksrcfn(options) {
				return options.breasts_mask_src;
			},
			srcfn(options) {
				const mannequin = (options.mannequin) ? "mannequin/" : "";
				const prefix = `img/body/${mannequin}`;
				const breasts = options.breasts === "cleavage" && options.breast_size >= 3 ? "clothed" : "breasts";
				return `${prefix}breasts/${breasts}-${options.breast_size}.png`;
			},
		},
		"belly": {
			filters: ["tan"],
			z: ZIndices.bellyBase,
			animation: "idle",

			showfn(options) {
				return !!options.belly
			},
			srcfn(options) {
				return between(options.belly, 1, 24) ? `img/body/pregnant-belly/${options.belly}.png` : "";
			},
		},
		"bellyLeft": {
			filters: ["tan"],
			z: ZIndices.bellyBase,
			animation: "idle",

			showfn(options) {
				return !!options.belly
			},
			srcfn(options) {
				return options.body_type === "soft" && between(options.belly, 11, 14) ? `img/body/pregnant-belly/${options.belly}.png` : "";
			},
			masksrcfn(options) {
				return options.upper_fitted_left_move_src;
			},
			dxfn(options) {
				return 2;
			},
		},
		"bellyRight": {
			filters: ["tan"],
			z: ZIndices.bellyBase,
			animation: "idle",

			showfn(options) {
				return !!options.belly
			},
			srcfn(options) {
				return options.body_type === "soft" && between(options.belly, 11, 14) ? `img/body/pregnant-belly/${options.belly}.png` : "";
			},
			masksrcfn(options) {
				return options.upper_fitted_right_move_src;
			},
			dxfn(options) {
				return -2;
			},
		},
		"nipples_parasite": {
			z: ZIndices.breastsparasite + 0.1,
			animation: "idle",

			showfn(options) {
				return !!options.nipples_parasite;
			},
			srcfn(options) {
				switch (options.nipples_parasite) {
					case "urchin":
						return `img/body/breasts/urchin-${options.breast_size}.png`;
					case "slime":
						return `img/body/breasts/slime-${options.breast_size}.png`;
					default:
						return "";
				}
			},
		},
		"breasts_parasite": {
			filters: ["breasts_parasite"],
			z: ZIndices.breastsparasite,
			animation: "idle",
			showfn(options) {
				return !!options.breasts_parasite;
			},
			srcfn(options) {
				return options.breasts_parasite === 'parasite' ? `img/body/breasts/ear-slime-${options.breast_size}.png` : "";
			},
		},
		"leftarm": {
			filters: ["tan"],
			animation: "idle",
			zfn(options) {
				return (options.arm_left === "cover") ? options.zreacharmleft : ZIndices.armsidle;
			},
			showfn(options) {
				return options.arm_left !== "none";
			},
			srcfn(options) {
				if (options.mannequin) return "img/body/mannequin/left-arm-idle.png";
				if (options.arm_left === "cover") return "img/body/left-arm-cover.png";
				return `img/body/left-arm-idle-${bodyArtType(options.body_type)}.png`;
			},
		},
		"rightarm": {
			filters: ["tan"],
			animation: "idle",

			zfn(options) {
				if (["cover", "hold"].includes(options.arm_right)) return options.zreacharmright;
				return (V.rightArmPosition == "above") ? ZIndices.under_upper_arm_right - 0.2 : options.zarms;
			},
			showfn(options) {
				return options.arm_right !== "none";
			},
			srcfn(options) {
				if (options.mannequin) return `img/body/mannequin/right-arm-${options.arm_right}.png`;
				if (options.arm_right === "idle") return `img/body/right-arm-idle-${bodyArtType(options.body_type)}.png`;
				return `img/body/right-arm-${options.arm_right}.png`;
			},
		},
		"tummy_parasite": {
			filters: ["tummy_parasite"],
			animation: "idle",

			srcfn(options) {
				switch (options.tummy_parasite) {
					case "urchin":
						/* Swap to img/body/tummyurchingray for new sprites, make sure to include colour changes to the code */
						return 'img/body/parasites/urchin-tummy.png';
					case "slime":
						return 'img/body/parasites/slime-tummy.png';
					default:
						return "";
				}
			},
			showfn(options) {
				return !!options.tummy_parasite
			},
			zfn(options) {
				if (options.crotch_exposed) return ZIndices.parasite;
				return ZIndices.underParasite;
			},
			dxfn(options) {
				if (options.belly >= 23) return 10;
				if (options.belly >= 22) return 8;
				if (options.belly >= 20) return 6;
				if (options.belly >= 15) return 4;
				if (options.belly >= 8) return 2;
				return 0;
			},
			dyfn(options) {
				if (options.belly >= 24) return 6;
				if (options.belly >= 8) return 4;
				if (options.belly >= 2) return 2;
				return 0;
			},
		},

		/***
		 *    ███████  █████   ██████ ███████
		 *    ██      ██   ██ ██      ██
		 *    █████   ███████ ██      █████
		 *    ██      ██   ██ ██      ██
		 *    ██      ██   ██  ██████ ███████
		 *
		 *
		 */
		"freckles": {
			filters: ["tan"],
			z: ZIndices.faceFreckles,

			srcfn(options) {
				return `img/face/${options.facestyle}/${options.facevariant}/freckles.png`;
			},
			showfn(options) {
				return options.show_face && !!options.freckles && ((options.blush <= 0 && !options.blusher_colour) || (!!options.blusher_colour && !!options.blusher_custom));
			},
		},
		// Combination of freckles and blush
		"freckles_blush": {
			z: ZIndices.faceFrecklesBlushCombo,
			filters: ["tan"],

			srcfn(options) {
				return `img/face/${options.facestyle}/${options.facevariant}/blush-freckles/freckles-blush-${options.blush}.png`;
			},
			showfn(options) {
				return options.show_face && !!options.freckles && options.blush > 0 && !(options.blusher_colour && options.blusher_custom);
			},
		},
		// Combination of freckles and blusher
		"freckles_blusher": {
			z: ZIndices.faceFrecklesBlushCombo + 1,
			filters: ["tan"],

			srcfn(options) {
				return `img/face/${options.facestyle}/${options.facevariant}/blush-freckles/freckles-blusher.png`;
			},
			showfn(options) {
				return options.show_face && !!options.freckles && !!options.blusher_colour && !options.blusher_custom;
			},
		},
		"ears": {
			filters: ["tan"],
			z: ZIndices.ears,

			srcfn(options) {
				return `img/face/${options.facestyle}/ears.png`;
			},
			showfn(options) {
				return options.show_face && options.ears_position === "front";
			},
		},
		"eyes": {
			filters: ["tan"],
			z: ZIndices.eyes,

			srcfn(options) {
				return `img/face/${options.facestyle}/${options.facevariant}/eyes.png`;
			},
			showfn(options) {
				return options.show_face;
			},
		},
		"sclera": {
			z: ZIndices.sclera,

			srcfn(options) {
				return `img/face/${options.facestyle}/${options.facevariant}/${options.eyes_bloodshot ? "sclera-bloodshot" : "sclera"}.png`;
			},
			showfn(options) {
				return options.show_face;
			},
		},
		"left_iris": {
			filters: ["left_eye"],
			z: ZIndices.iris,
			animation: "idle",

			srcfn(options) {
				const iris = options.trauma || V.traumaeyes ? "iris-empty" : "iris";
				const half = options.eyes_half ? "-half-closed" : "";
				return `img/face/${options.facestyle}/${options.facevariant}/${iris}${half}.png`;
			},
			showfn(options) {
				return options.show_face;
			},
			masksrcfn(options) {
				return "img/face/masks/left.png"
			}
		},
		"right_iris": {
			filters: ["right_eye"],
			z: ZIndices.iris,
			animation: "idle",

			srcfn(options) {
				const iris = options.trauma || V.traumaeyes ? "iris-empty" : "iris";
				const half = options.eyes_half ? "-half-closed" : "";
				return `img/face/${options.facestyle}/${options.facevariant}/${iris}${half}.png`;
			},
			showfn(options) {
				return options.show_face;
			},
			masksrcfn(options) {
				return "img/face/masks/right.png"
			}
		},
		"eyelids": {
			show: true,
			filters: ["tan"],
			z: ZIndices.eyelids,

			srcfn(options) {
				const half = options.eyes_half ? "-half-closed" : "";
				return `img/face/${options.facestyle}/${options.facevariant}/eyelids${half}.png`;
			},
			animationfn(options) {
				return options.blink_animation;
			},
		},
		"lashes": {
			filters: ["tan"],
			z: ZIndices.lashes,

			srcfn(options) {
				const half = options.eyes_half ? "-half-closed" : "";
				return `img/face/${options.facestyle}/${options.facevariant}/lashes${half}.png`;
			},
			showfn(options) {
				return options.show_face;
			},
			animationfn(options) {
				return options.blink_animation;
			},
		},
		"makeup_eyeshadow": {
			filters: ["eyeshadow"],
			z: ZIndices.eyelids,

			brightnessfn(options) {
				makeupAdjustment(options);
				return options.makeup_adjustment;
			},

			srcfn(options) {
				const half = options.eyes_half ? "-half-closed" : "";
				return `img/face/${options.facestyle}/${options.facevariant}/makeup/eyeshadow${half}.png`;
			},
			animationfn(options) {
				return options.blink_animation;
			},
			showfn(options) {
				return options.show_face && !!options.eyeshadow_colour;
			},
		},
		"makeup_mascara": {
			filters: ["mascara"],
			z: ZIndices.lashes,

			srcfn(options) {
				const half = options.eyes_half ? "-half-closed" : "";
				return `img/face/${options.facestyle}/${options.facevariant}/makeup/mascara${half}.png`;
			},
			animationfn(options) {
				return options.blink_animation;
			},
			showfn(options) {
				return options.show_face && !!options.mascara_colour;
			},
		},
		"makeup_blusher": {
			z: ZIndices.blush + 1,

			srcfn(options) {
				return `img/face/${options.facestyle}/${options.facevariant}/blusher.png`;
			}, filtersfn(options) { return (options.blusher_custom) ? ["blusher"] : ["tan"]; },
			showfn(options) {
				return options.show_face && !!options.blusher_colour && (!options.freckles || !!options.blusher_custom);
			},
		},
		"brows": {
			filters: ["brows"],
			z: ZIndices.brow,

			srcfn(options) {
				return `img/face/${options.facestyle}/${options.facevariant}/brow-${options.brows}.png`;
			},
			zfn(options) {
				return options.brows_position === "back" ? ZIndices.back_brow : ZIndices.brow;
			},
			showfn(options) {
				return options.show_face && options.brows !== "none";
			},
		},
		"mouth": {
			filters: ["tan"],
			z: ZIndices.mouth,

			srcfn(options) {
				return `img/face/${options.facestyle}/${options.facevariant}/mouth-${options.mouth}.png`;
			},
			showfn(options) {
				return options.show_face && options.mouth !== "none";
			},
		},
		"makeup_lipstick": {
			filters: ["lipstick"],
			z: ZIndices.mouth,

			brightnessfn(options) {
				makeupAdjustment(options);
				return options.makeup_adjustment;
			},

			srcfn(options) {
				return `img/face/${options.facestyle}/${options.facevariant}/lipstick-${options.mouth}.png`;
			},
			showfn(options) {
				return options.show_face && !!options.lipstick_colour;
			},
		},
		"blush": {
			z: ZIndices.blush,
			filters: ["tan"],

			srcfn(options) {
				// Mod keeps facevariant subdirectory (X-Change face variants). Adopting vanilla's dash separator.
				return `img/face/${options.facestyle}/${options.facevariant}/blush-${options.blush}.png`;
			},
			showfn(options) {
				return options.show_face && options.blush > 0 && (!options.freckles || (!!options.blusher_colour && !!options.blusher_custom));
			},
		},
		"tears": {
			z: ZIndices.tears,
			animation: "idle",

			srcfn(options) {
				// Mod keeps facevariant subdirectory. Adopting vanilla's dash separator and "tears" (plural) rename.
				return `img/face/${options.facestyle}/${options.facevariant}/tears-${options.tears}.png`;
			},
			showfn(options) {
				return options.show_face && options.tears > 0;
			},
		},
		"makeup_mascara_tears": {
			filters: ["mascara"],
			z: ZIndices.mascara_running,

			srcfn(options) {
				return `img/face/${options.facestyle}/${options.facevariant}/makeup/mascara${options.mascara_running}.png`;
			},
			showfn(options) {
				return options.show_face && options.mascara_running > 0 && !!options.mascara_colour;
			},
		},
		"toast": {
			filters: ["toast"],
			z: ZIndices.toast,

			srcfn() {
				return `img/clothes/props/food/toast-${V.trauma > 4000 ? "raw" : "buttered"}.png`;
			},
			showfn(options) {
				return options.show_face && !!options.toast;
			},
		},
		"scars": {
			z: ZIndices.neck,

			srcfn() {
				return 'img/body/scars-wraith.png';
			},
			showfn(options) {
				return options.show_face && options.scars;
			},
		},
		/***
		 *    ██   ██  █████  ██ ██████
		 *    ██   ██ ██   ██ ██ ██   ██
		 *    ███████ ███████ ██ ██████
		 *    ██   ██ ██   ██ ██ ██   ██
		 *    ██   ██ ██   ██ ██ ██   ██
		 *
		 *
		 */
		"hair_sides": {
			filters: ["hair"],
			animation: "idle",

			srcfn(options) {
				const length = options.hair_sides_type === "crude" ? "short" : options.hair_sides_length;
				return `img/hair/sides/${options.hair_sides_type}/${length}.png`;
			},
			zfn(options) {
				return options.hair_sides_position === "front" ? ZIndices.hair_forward : ZIndices.backhair;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
				return `img/clothes/over-upper/kaiju/mask.png`;
				return options.headMask;
			},
			showfn(options) {
				return !!options.show_hair && !!options.hair_sides_type;
			},
		},
		"hair_sides_highlights": {
			filters: ["hair_highlights"],
			animation: "idle",

			srcfn(options) {
				const fileName = dollHighlightStyles.sidesByLength.has(options.hair_sides_type)
					? `${options.hair_sides_length}_color2_highlights.png`
					: "color2_highlights.png";
				return `img/hair/sides/${options.hair_sides_type}/${fileName}`;
			},
			zfn(options) {
				return (options.hair_sides_position === "front" ? ZIndices.hair_forward : ZIndices.backhair) + 0.01;
			},
			masksrcfn(options) {
				return [
					Renderer.CanvasModels.main.layers.hair_sides.srcfn(options),
					...options.headMask,
				];
			},
			showfn(options) {
				return options.hair_colour_style === "highlights"
					&& !!options.show_hair
					&& dollHighlightsAvailable("sides", options.hair_sides_type, options.hair_sides_length);
			},
		},
		"sides_accessory": {
			filters: ["sides_accessory"],
			animation: "idle",

			srcfn(options) {
				return `img/clothes/accessories/hair/ribbons/${options.sides_accessory.variable}/${options.hair_sides_length}.png`;
			},
			zfn(options) {
				return (options.hair_sides_position === "front" ? ZIndices.hair_forward : ZIndices.backhair)+1;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
				return `img/clothes/over-upper/kaiju/mask.png`;
				return options.headMask;
			},
			showfn(options) {
				return !!options.show_hair && !!options.hair_sides_type && options.sides_accessory !== undefined;
			},
		},
		"hair_fringe": {
			filters: ["hair_fringe"],
			z: ZIndices.front_hair,
			animation: "idle",

			srcfn(options) {
				const length = options.hair_fringe_type === "crude" ? "short" : options.hair_fringe_length;
				return `img/hair/fringe/${options.hair_fringe_type}/${length}.png`;
			},
			showfn(options) {
				return !!options.show_hair && !!options.hair_fringe_type;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
				return `img/clothes/over-upper/kaiju/mask.png`;
				return options.headMask.length ? options.headMask : options.fringe_mask_src;
			},
		},
		"hair_fringe_highlights": {
			filters: ["hair_fringe_highlights"],
			z: ZIndices.front_hair + 0.01,
			animation: "idle",

			srcfn(options) {
				const fileName = dollHighlightStyles.fringeByLength.has(options.hair_fringe_type)
					? `${options.hair_fringe_length}_color2_highlights.png`
					: "color2_highlights.png";
				return `img/hair/fringe/${options.hair_fringe_type}/${fileName}`;
			},
			masksrcfn(options) {
				const masks = [Renderer.CanvasModels.main.layers.hair_fringe.srcfn(options)];
				return options.headMask.length ? masks.concat(options.headMask) : masks.concat(options.fringe_mask_src);
			},
			showfn(options) {
				return options.hair_fringe_colour_style === "highlights"
					&& !!options.show_hair
					&& dollHighlightsAvailable("fringe", options.hair_fringe_type, options.hair_fringe_length);
			},
		},
		"hair_extra": { // Extra layer for thighs+ long hair for certain styles
			filters: ["hair"],
			z: ZIndices.backhair,
			animation: "idle",

			srcfn(options) {
				const hairs = [
					"afro pouf",
					"afro puffs",
					"all down",
					"bedhead",
					"braid left",
					"braid right",
					"bubble tails",
					"classic",
					"cornrows",
					"crescent tails",
					"curl",
					"curly pigtails",
					"curly side up",
					"default",
					"defined curl",
					"dreads",
					"drill ringlets",
					"fishtail left",
					"fishtail right",
					"flat ponytail",
					"fluffy half up twintail",
					"fluffy pigtails",
					"fluffy ponytail",
					"french bob",
					"french curls",
					"fro",
					"half up",
					"half-up",
					"half up twintail",
					"half up twintails",
					"heart braid",
					"jellyfish bob",
					"jellyfish ponytail",
					"jellyfish twintails",
					"layered bob",
					"left fishtail",
					"loop braid",
					"loose",
					"low tails",
					"messy",
					"messy bun",
					"messy ponytail",
					"neat",
					"pigtails",
					"ponytail",
					"princess ponytail",
					"princess twintails",
					"princess wave",
					"ribbon tail",
					"right fishtail",
					"ruffled",
					"sailor buns",
					"scorpion tails",
					"shaved",
					"short",
					"short spiky",
					"sidecut",
					"sidetail left",
					"sidetail right",
					"sleek",
					"space buns",
					"straight",
					"straight bob",
					"swept left",
					"swept right",
					"thick pigtails",
					"thick princess twintail",
					"thick ponytail",
					"thick sidetail",
					"thick twintails",
					"twin braids",
					"twin double braids",
					"twin fishtails",
					"twintails",
					"wavy braid",
					"blowout",
					"emo",
					"half up half down",
					"half up ponytail",
					"horn buns",
					"spiky",
					"skunk stripes",
					"unkempt",
					"voluminous curls",
					"wavy",
					"wolfcut",
				];

				const path = `img/hair/back/${options.hair_sides_type}`;
				if (options.hair_sides_length === "navel"
					&& ["classic", "cornrows", "french curls", "jellyfish bob", "princess ponytail"].includes(options.hair_sides_type))
					return "";
				if (["feet", "thighs", "navel"].includes(options.hair_sides_length) && hairs.includes(options.hair_sides_type))
					return `${path}/${options.hair_sides_length}.png`;
				return "";
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
				return `img/clothes/over-upper/kaiju/mask.png`;
				return options.headMask;
			},
			showfn(options) {
				return !!options.show_hair && !!options.hair_sides_type;
			},
		},
		"hair_fringe_extra": {
			filters: ["hair_fringe"],
			z: ZIndices.backhair,
			animation: "idle",

			srcfn(options) {
				return `img/hair/back/voluminous smoke/${options.hair_fringe_length}.png`;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				return options.headMask;
			},
			showfn(options) {
				return !!options.show_hair
					&& options.hair_fringe_type === "voluminous smoke"
					&& ["thighs", "feet"].includes(options.hair_fringe_length);
			},
		},
		/***
		 *     ██████ ██████   ██████  ████████  ██████ ██   ██
		 *    ██      ██   ██ ██    ██    ██    ██      ██   ██
		 *    ██      ██████  ██    ██    ██    ██      ███████
		 *    ██      ██   ██ ██    ██    ██    ██      ██   ██
		 *     ██████ ██   ██  ██████     ██     ██████ ██   ██
		 *
		 *
		 */
		"pbhair": {
			filters: ["pbhair"],
			z: ZIndices.pbhair,
			animation: "idle",

			srcfn(options) {
				return `img/hair/phair/pb${options.pbhair_level}.png`;
			},
			showfn(options) {
				// $pblevel 4 does not exist
				return options.crotch_visible
					&& options.pbhair_level > 1
					&& !options.belly_hides_under_lower
					&& options.pbhair_level !== 4;
			},
			masksrcfn(options) {
				return options.body_type === "soft" ? "img/clothes/masks/soft-lower-clip.png" : null;
			}
		},
		"pbhair_strip": {
			filters: ["pbhair"],
			z: ZIndices.pbhair,
			animation: "idle",

			srcfn(options) {
				return `img/hair/phair/pbstrip${options.pbhair_strip}.png`;
			},
			showfn(options) {
				return options.crotch_visible
					&& options.pbhair_strip >= 1
					&& !options.belly_hides_under_lower;
			},
			masksrcfn(options) {
				return options.body_type === "soft" ? "img/clothes/masks/soft-lower-clip.png" : null;
			}
		},
		"pbhair_balls": {
			filters: ["pbhair"],
			animation: "idle",

			zfn(options) {
				return options.crotch_exposed ? ZIndices.pbhairballs : ZIndices.pbhairballsunderclothes;
			},
			srcfn(options) {
				return `img/hair/phair/balls/${options.penis_size}-pb${options.pbhair_balls}.png`;
			},
			showfn(options) {
				return options.crotch_visible
					&& options.pbhair_balls > 1
					&& options.balls
					&& !options.genitals_chastity;
			},
		},
		"penis": {
			filters: ["tan"],
			animation: "idle",

			zfn(options) {
				if (!options.crotch_exposed) return ZIndices.penisunderclothes
				return (options.genitals_chastity) ? ZIndices.penis_chastity : ZIndices.penis
			},
			srcfn(options) {
				if (options.mannequin) return "img/body/mannequin/penis.png";
				if (V.worn.genitals.name === "flat chastity cage") return;
				if (options.genitals_chastity) return "img/body/penis/chastity.png";
				const penis = options.balls ? "penis" : "penis-no-balls";
				return `img/body/${penis}/${options.penis}.png`;
			},
			showfn(options) {
				return options.crotch_visible && !!options.penis && !playerHasStrapon() && !(options.ear_slime_panties && V.arousal < 6000);
			},
		},
		"penis_parasite": {
			animation: "idle",
			filtersfn(options) {
				if (options.ear_slime_panties) return ["ear_slime"];
				return [];
			},
			srcfn(options) {
				if (!options.penis_parasite.includes("ear-slime")) return `img/body/parasites/${options.penis_parasite}.png`;
				const folder = options.balls ? "penis" : "penis-no-balls";
				return `img/body/${folder}/${options.penis_parasite}.png`;
			},
			showfn(options) {
				return options.crotch_visible && !!options.penis && !!options.penis_parasite && !playerHasStrapon();
			},
			zfn(options) {
				if (options.genitals_chastity) return options.crotch_exposed ? ZIndices.penis_chastity : ZIndices.penisunderclothes;
				if (options.crotch_exposed) return ZIndices.parasite;
				return ZIndices.underParasite;
			},
		},
		"clit_parasite": {
			animation: "idle",

			srcfn(options) {
				switch (options.clit_parasite) {
					case "urchin":
						return "img/body/parasites/urchin-clit.png";
					case "slime":
						return "img/body/parasites/slime-clit.png";
					default:
						return "";
				}
			},
			showfn(options) {
				return options.crotch_visible && ["urchin", "slime"].includes(options.clit_parasite) && !options.genitals_chastity && !options.belly_hides_under_lower
			},
			zfn(options) {
				if (options.crotch_exposed) return ZIndices.parasite;
				return ZIndices.underParasite;
			},
		},
		"ear_slime_panties": {
			filters: ["ear_slime"],
			animation: "idle",

			srcfn(options) {
				return `img/body/${options.ear_slime_panties}.png`;
			},
			showfn(options) {
				return !!options.ear_slime_panties && !options.belly_hides_under_lower;
			},
			zfn(options) {
				return options.crotch_exposed ? ZIndices.penis_chastity - 0.1 : ZIndices.penisunderclothes - 0.1;
			},
		},
		"penis_condom": {
			alpha: 0.4,
			animation: "idle",
			filters: ["condom"],

			srcfn(options) {
				return options.penis_condom === 'plain' ? `img/body/penis/condom-${options.penis.replace("-virgin", "")}.png` : '';
			},
			showfn(options) {
				return options.crotch_visible
					&& !!options.penis
					&& !!options.penis_condom
					&& !options.genitals_chastity;
			},
			zfn(options) {
				return options.crotch_exposed ? ZIndices.parasite : ZIndices.underParasite;
			},
		},
		/***
		 *    ████████ ███████ ███████
		 *       ██    ██      ██
		 *       ██    █████   ███████
		 *       ██    ██           ██
		 *       ██    ██      ███████
		 *
		 *
		 */

		/***
		 *    ██     ██  ██████  ██      ███████
		 *    ██     ██ ██    ██ ██      ██
		 *    ██  █  ██ ██    ██ ██      █████
		 *    ██ ███ ██ ██    ██ ██      ██
		 *     ███ ███   ██████  ███████ ██
		 *
		 *
		 */
		"wolf_tail": genlayer_tail("wolf"),
		"wolf_ears": genlayer_ears("wolf"),
		"wolf_cheeks": genlayer_cheeks("wolf"),
		"wolf_pits": genlayer_tf_pits("wolf", "hirsute"),
		"wolf_pubes": genlayer_tf_pubes("wolf", "hirsute"),
		/***
		 *     ██████  █████  ████████
		 *    ██      ██   ██    ██
		 *    ██      ███████    ██
		 *    ██      ██   ██    ██
		 *     ██████ ██   ██    ██
		 *
		 *
		 */

		"cat_tail": genlayer_tail("cat"),
		"cat_ears": genlayer_ears("cat"),
		"catsith_tail": genlayer_tail("catsith", { filters: ["cat_tail"] }),
		"catsith_tail_pattern": genlayer_tail("catsith", {
			filters: ["catsith_pattern"],
			srcfn(options) {
				return `img/transformations/catsith/tail-${options.cat_tail_state}/${options.catsith_tail_type}-cat.png`;
			},
			zfn(options) {
				if (["cover", "flaunt"].includes(options.cat_tail_state)) return ZIndices.tailPenisCoverOverlay;
				if (options.catsith_tail_layer === "back") return ZIndices.tail + 0.5;
				return ZIndices.back_lower + 0.5;
			},
		}),
		"catsith_ears": genlayer_ears("catsith", { filters: ["cat_ears"] }),

		/***
		 *     ██████  ██████  ██     ██
		 *    ██      ██    ██ ██     ██
		 *    ██      ██    ██ ██  █  ██
		 *    ██      ██    ██ ██ ███ ██
		 *     ██████  ██████   ███ ███
		 *
		 *
		 */
		"cow_horns": genlayer_horns("cow", {
			zfn(options) {
				return options.cow_horns_layer === "front" ? ZIndices.over_head + 1 : ZIndices.horns + 1;
			},
		}),
		"cow_ear_left": genlayer_ears("cow", {
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				return "img/face/masks/left.png"
			}
		}),
		"cow_ear_right": genlayer_ears("cow", {
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				return "img/face/masks/right.png"
			}
		}),
		"cow_tag": genlayer_ears("cow", {
			filters: [],
			z: ZIndices.facewear,
			src: `img/transformations/cow/ears/tag.png`,
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
			}
		}),
		"cow_tail": genlayer_tail("cow"),

		/***
		 *    ██     ██  █████  ████████ ███████ ██████
		 *    ██     ██ ██   ██    ██    ██      ██   ██
		 *    ██  █  ██ ███████    ██    █████   ██████
		 *    ██ ███ ██ ██   ██    ██    ██      ██   ██
		 *     ███ ███  ██   ██    ██    ███████ ██   ██
		 *
		 *    ██████  ██████   █████   ██████   ██████  ███    ██
		 *    ██   ██ ██   ██ ██   ██ ██       ██    ██ ████   ██
		 *    ██   ██ ██████  ███████ ██   ███ ██    ██ ██ ██  ██
		 *    ██   ██ ██   ██ ██   ██ ██    ██ ██    ██ ██  ██ ██
		 *    ██████  ██   ██ ██   ██  ██████   ██████  ██   ████
		 */
		"waterdragon_horns": genlayer_horns("waterdragon", {
			filters: ["waterdragon_horns"],
			zfn(options) {
				return options.waterdragon_horns_layer === "front" ? ZIndices.over_head + 1 : ZIndices.horns + 1;
			},
		}),
		"waterdragon_ears": genlayer_ears("waterdragon", {
			z: ZIndices.horns,
		}),
		"waterdragon_tail": genlayer_tail("waterdragon"),

		/***
		 *    ██████  ██ ██████  ██████
		 *    ██   ██ ██ ██   ██ ██   ██
		 *    ██████  ██ ██████  ██   ██
		 *    ██   ██ ██ ██   ██ ██   ██
		 *    ██████  ██ ██   ██ ██████
		 *
		 *
		 */

		"bird_wings_right": genlayer_wings("right", "bird", true),
		"bird_wings_left": genlayer_wings("left", "bird", true),
		"bird_wings_loose": {
			filters: ["bird_wings"],
			animation: "looseFeathers",
			z: ZIndices.tailPenisCover,
			src: `img/transformations/bird/feathers/loose.png`,
			showfn(options) {
				return options.show_tf && isPartEnabled(options.bird_wings_type) && !options.hide_all && T.selfFeatherNum > 0;
			},
		},
		"bird_tail": genlayer_tail("bird"),
		"bird_eyes": {
			z: ZIndices.irisacc,
			animation: "idle",

			srcfn(options) {
				return `img/transformations/bird/eyes/${options.bird_eyes_type}.png`;
			},
			showfn(options) {
				return options.show_tf
					&& options.show_face
					&& isPartEnabled(options.bird_eyes_type)
					&& !options.hide_all;
			},
			masksrcfn(options) {
				return {
					path: `img/face/${options.facestyle}/${options.facevariant}/iris.png`,
					convert: true,
				};
			}
		},
		"bird_malar": genlayer_tf("bird", "feathers", "malar"),
		"bird_plumage": genlayer_tf("bird", "feathers", "plumage"),
		"bird_pubes": genlayer_tf_pubes("bird", "feathers"),
		/***
		 *    ███████  ██████  ██   ██
		 *    ██      ██    ██  ██ ██
		 *    █████   ██    ██   ███
		 *    ██      ██    ██  ██ ██
		 *    ██       ██████  ██   ██
		 *
		 *
		 */
		"fox_tail": genlayer_tail("fox"),
		"fox_ears": genlayer_ears("fox"),
		"fox_cheeks": genlayer_cheeks("fox"),

		/***
		 *     █████  ███    ██  ██████  ███████ ██
		 *    ██   ██ ████   ██ ██       ██      ██
		 *    ███████ ██ ██  ██ ██   ███ █████   ██
		 *    ██   ██ ██  ██ ██ ██    ██ ██      ██
		 *    ██   ██ ██   ████  ██████  ███████ ███████
		 *
		 *
		 */
		"angel_wings_right": genlayer_wings("right", "angel", false, {
			showfn(options) {
				return showDivineWing(options, "angel")
			},
		}),
		"angel_wings_left": genlayer_wings("left", "angel", false, {
			showfn(options) {
				return showDivineWing(options, "angel")
			},
		}),
		"angel_wings_right_back": genlayer_wings_back("right", "angel", false, {
			showfn(options) {
				return showDivineWing(options, "angel")
			},
		}),
		"angel_wings_left_back": genlayer_wings_back("left", "angel", false, {
			showfn(options) {
				return showDivineWing(options, "angel")
			},
		}),
		"angel_halo_back": genlayer_halo("back", "angel"),
		"angel_halo_front": genlayer_halo("front", "angel"),
		/***
		 *    ███████  █████  ██      ██      ███████ ███    ██
		 *    ██      ██   ██ ██      ██      ██      ████   ██
		 *    █████   ███████ ██      ██      █████   ██ ██  ██
		 *    ██      ██   ██ ██      ██      ██      ██  ██ ██
		 *    ██      ██   ██ ███████ ███████ ███████ ██   ████
		 *
		 *
		 */
		"fallen_wings_right": genlayer_wings("right", "fallen", false, {
			showfn(options) {
				return showDivineWing(options, "fallen")
			},
		}),
		"fallen_wings_left": genlayer_wings("left", "fallen", false, {
			showfn(options) {
				return showDivineWing(options, "fallen")
			},
		}),
		"fallen_wings_right_back": genlayer_wings_back("right", "fallen", false, {
			showfn(options) {
				return showDivineWing(options, "fallen")
			},
		}),
		"fallen_wings_left_back": genlayer_wings_back("left", "fallen", false, {
			showfn(options) {
				return showDivineWing(options, "fallen")
			},
		}),
		"fallen_halo_back": genlayer_halo("back", "fallen"),
		"fallen_halo_front": genlayer_halo("front", "fallen"),

		/***
		 *    ██████  ███████ ███    ███  ██████  ███    ██
		 *    ██   ██ ██      ████  ████ ██    ██ ████   ██
		 *    ██   ██ █████   ██ ████ ██ ██    ██ ██ ██  ██
		 *    ██   ██ ██      ██  ██  ██ ██    ██ ██  ██ ██
		 *    ██████  ███████ ██      ██  ██████  ██   ████
		 *
		 *
		 */
		"demon_wings": {
			filters: ["demon_wings"],
			animation: "idle",

			srcfn(options) {
				return `img/transformations/demon/wings-${options.demon_wings_state}/${options.demon_wings_type}.png`;
			},
			showfn(options) {
				return showDivineWing(options, "demon")
			},
			zfn(options) {
				if (["cover", "flaunt"].includes(options.demon_wings_state)) return ZIndices.tailPenisCover
				if (options.demon_wings_layer === "back") return ZIndices.head_back;
				return ZIndices.backhair
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
			},
		},
		"demon_tail": genlayer_tail("demon", {
			filters: ["demon_tail"],
		}),
		"demon_horns": genlayer_horns("demon", {
			filters: ["demon_horns"],
		}),

		/***
		 *    ██████  ███████  █████  ██████  
		 *    ██   ██ ██      ██   ██ ██   ██ 
		 *    ██████  █████   ███████ ██████  
		 *    ██   ██ ██      ██   ██ ██   ██ 
		 *    ██████  ███████ ██   ██ ██   ██ 
		 *
		 *    
		 */
		"bear_ears": {
			filters: ["bear_ears"],
			srcfn(options) {
				return `img/transformations/bear/ears/${options.bear_ears_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.bear_ears_type) && !options.hide_all;
			},
			masksrcfn(options) {
				return options.head_mask_src;
			},
			zfn(options) {
				return tfEarsZ();
			},
			animation: "idle"
		},
		"bear_tail": {
			filters: ["bear_tail"],
			srcfn(options) {
				return `img/transformations/bear/tail/${options.bear_tail_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.bear_tail_type) && !options.hide_all && !kaijuHidesTail(options);
			},
			zfn(options) {
				if (options.bear_tail_layer === "back") {
					return ZIndices.tail
				} else {
					return ZIndices.back_lower
				}
			},
			animation: "idle"
		},
		"bear_plumage": {
			filters: ["bear_plumage"],
			srcfn(options) {
				return `img/transformations/bear/plumage/${options.bear_plumage_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.bear_plumage_type) && !options.hide_all;
			},
			z: ZIndices.lower,
			animation: "idle"
		},
		"bear_pubes": {
			filters: ["bear_pubes"],
			srcfn(options) {
				return `img/transformations/bear/pubes/${options.bear_pubes_type}.png`;
			},
			showfn(options) {
				return options.show_tf
				&& isPartEnabled(options.bear_pubes_type)
				&& !options.belly_hides_under_lower
				&& !options.hide_all;
			},
			z: ZIndices.hirsute,
			animation: "idle"
		},
		/*


		██████╗ ███████╗ ██████╗ ██████╗ ██████╗  █████╗ ████████╗██╗ ██████╗ ███╗   ██╗███████╗
		██╔══██╗██╔════╝██╔════╝██╔═══██╗██╔══██╗██╔══██╗╚══██╔══╝██║██╔═══██╗████╗  ██║██╔════╝
		██║  ██║█████╗  ██║     ██║   ██║██████╔╝███████║   ██║   ██║██║   ██║██╔██╗ ██║███████╗
		██║  ██║██╔══╝  ██║     ██║   ██║██╔══██╗██╔══██║   ██║   ██║██║   ██║██║╚██╗██║╚════██║
		██████╔╝███████╗╚██████╗╚██████╔╝██║  ██║██║  ██║   ██║   ██║╚██████╔╝██║ ╚████║███████║
		╚═════╝ ╚══════╝ ╚═════╝ ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝   ╚═╝ ╚═════╝ ╚═╝  ╚═══╝╚══════╝
																								
		*/
		"decoration_foreground1": {
			srcfn(options) {
				if (options.foreground_image_type1 == "" || options.foreground_image_type1 == "none") return;
				return `img/decorations/foreground1/${options.foreground_image_type1}.png`;
			},
			showfn(options) {
				return options.show_foreground1
				&& isPartEnabled(options.foreground_image_type1);
			},
			z: ZIndices.deco_fg1,
			animation: "idle"
		},

		"decoration_background1": {
			srcfn(options) {
				if (options.background_image_type1 == "" || options.background_image_type1 == "none") return;
				return `img/decorations/background1/${options.background_image_type1}.png`;
			},
			showfn(options) {
				return options.show_background1
				&& isPartEnabled(options.background_image_type1);
			},
			z: ZIndices.deco_bg1,
			animation: "idle"
		},

		"decoration_foreground2": {
			srcfn(options) {
				if (options.foreground_image_type2 == "" || options.foreground_image_type2 == "none") return;
				return `img/decorations/foreground2/${options.foreground_image_type2}.png`;
			},
			showfn(options) {
				return options.show_foreground2
				&& isPartEnabled(options.foreground_image_type2);
			},
			z: ZIndices.deco_fg2,
			animation: "idle"
		},

		"decoration_background2": {
			srcfn(options) {
				if (options.background_image_type2 == "" || options.background_image_type2 == "none") return;
				return `img/decorations/background2/${options.background_image_type2}.png`;
			},
			showfn(options) {
				return options.show_background2
				&& isPartEnabled(options.background_image_type2);
			},
			z: ZIndices.deco_bg2,
			animation: "idle"
		},

		"nnpc": {
			srcfn() {
				delete T.activeNNPC;
				// Helpers
				// NPCs with no art folder of their own, borrowing the generic "others" set.
				// 'Mickey' is stored with the quotes as part of the name, so strip those before matching.
				const folderAliases = {
					mickey: "others",
				};
				const norm = (name) => {
					if (!name || name === 0) return null;
					// Folder names are the lowercased name with spaces as underscores, so this is the whole mapping.
					const key = String(name).trim().replace(/^['"]+|['"]+$/g, "").toLowerCase().replace(/\s+/g, "_");
					return folderAliases[key] ?? key;
				};

				const autoEnabled = V.options?.autoNNPCDisplay?.enabled === true;
				const inOptions = !!T.optionsEnabled;

				// =============================
				// OPTIONS MENU PREVIEW ONLY
				// =============================
				if (inOptions) {
					if (!V.options.nnpcDisplay || V.options.nnpcDisplaySlot === 0) return;

					const active = norm(V.options.nnpcDisplay);
					if (!active) return;

					T.activeNNPC = active;

					const isBeast = (active === "black_wolf" || active === "great_hawk");

					let gender = V.options.nnpcDisplayGender || "male";
					let skinChoice = V.options.nnpcDisplaySkin || "pale";

					// Guard: monster only for beasts (in preview too)
					if (skinChoice === "monster" && !isBeast) skinChoice = "pale";

					let skin = "/" + skinChoice;

					if (active === "sydney") {
						skin += (C.npc.Sydney.purity >= 1) ? "/pure" : "/corrupt";
					}
					if (active === "ivory_wraith" || active === "luchifen" || active === "others") skin = "";
					// Ivory Wraith, Luchifen and "others" use numbered files without gender folders.
					const genderPath = (active === "ivory_wraith" || active === "luchifen" || active === "others") ? "" : "/" + gender;

					return `img/ui/nnpc/${active}${genderPath}${skin}/${V.options.nnpcDisplaySlot}.png`;
				}

				// =============================
				// GAMEPLAY: AUTO OFF = PERSISTENT MANUAL
				// =============================
				if (!autoEnabled) {
					if (!V.options.nnpcDisplay || V.options.nnpcDisplaySlot === 0) return;

					const active = norm(V.options.nnpcDisplay);
					if (!active) return;

					T.activeNNPC = active;

					const isBeast = (active === "black_wolf" || active === "great_hawk");

					let gender = V.options.nnpcDisplayGender || "male";
					let skinChoice = V.options.nnpcDisplaySkin || (isBeast ? "monster" : "pale");

					// Guard: monster only for beasts
					if (skinChoice === "monster" && !isBeast) skinChoice = "pale";

					let skin = "/" + skinChoice;

					if (active === "sydney") {
						skin += (C.npc.Sydney.purity >= 1) ? "/pure" : "/corrupt";
					}
					if (active === "ivory_wraith" || active === "luchifen" || active === "others") skin = "";
					// Ivory Wraith, Luchifen and "others" use numbered files without gender folders.
					const genderPath = (active === "ivory_wraith" || active === "luchifen" || active === "others") ? "" : "/" + gender;

					return `img/ui/nnpc/${active}${genderPath}${skin}/${V.options.nnpcDisplaySlot}.png`;
				}

				// =============================
				// GAMEPLAY: AUTO ON = CONTEXT DETECTION
				// =============================
				// Detect active NPC (robust)
				let rawName = null;
				let activeNpc = null;
				const selectedNpc = Number.isInteger(V.index) ? V.NPCList?.[V.index] : null;

				if (selectedNpc?.fullDescription && selectedNpc.description === "brown fox") {
					activeNpc = selectedNpc;
					rawName = selectedNpc.fullDescription;
				} else if (V.NPCList?.[0]?.fullDescription) {
					activeNpc = V.NPCList[0];
					rawName = V.NPCList[0].fullDescription;
				} else if (V.npc?.name) {
					rawName = V.npc.name;
				} else if (V.person1?.name) {
					rawName = V.person1.name;
				}

				// No NPC detected -> show nothing in auto mode
				if (!rawName) return;

				const active = norm(rawName);
				if (!active) return;

				T.activeNNPC = active;

				const isBeast = (active === "black_wolf" || active === "great_hawk");

				// Poppy's auto portrait follows the scene instead of the saved slot.
				const cfg = V.options.autoNNPCDisplay?.[active] || (active === "poppy" ? {} : null);
				if (!cfg || cfg.slot === 0) return;

				// Named-NPC record lookup. C.npc is keyed by proper-cased names ("Whitney", "Black Wolf"), never by the lowercased folder key in `active`.
				const properName = active.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
				const npcRecord = C?.npc?.[rawName] ?? C?.npc?.[properName];

				// Gender (respect override if enabled).
				// Shared with the vanilla display so both systems agree; see nnpcSpriteGender for why the slot pronoun
				// alone isn't enough (beasts in animal form report "i" regardless of who they are).
				let gender =
					(cfg.genderOverride === true && cfg.gender)
						? cfg.gender
						: (nnpcSpriteGender(activeNpc, npcRecord) === "m" ? "male" : "female");

				// Humans follow their real skin tone, not a stale saved display choice; above 50 uses the dark sprites.
				// The saved choice still decides beast art (human vs monster form) and is the fallback when the actual colour can't be resolved.
				const skincolour =
					activeNpc?.skincolour ??
					npcRecord?.skincolour;

				let skinChoice;
				if (isBeast) {
					skinChoice = cfg.skin || "monster";
				} else if ((activeNpc?.skinType ?? npcRecord?.skinType) === "ghost") {
					skinChoice = "pale";
				} else if (Number.isFinite(skincolour)) {
					skinChoice = skincolour > 50 ? "dark" : "pale";
				} else {
					skinChoice = cfg.skin || "pale";
				}

				// Guard: monster only for beasts
				if (skinChoice === "monster" && !isBeast) skinChoice = "pale";

				let skin = skinChoice ? ("/" + skinChoice) : "";

				// Special cases
				if (active === "sydney") {
					skin += (C.npc.Sydney.purity >= 1) ? "/pure" : "/corrupt";
				}
				if (active === "gwylan" && activeNpc?.description === "brown fox") skin += "/brownfox";
				if (active === "ivory_wraith" || active === "luchifen" || active === "others") skin = "";
				// Ivory Wraith, Luchifen and "others" use numbered files without gender folders.
				const genderPath = (active === "ivory_wraith" || active === "luchifen" || active === "others") ? "" : "/" + gender;

				let slot = cfg.slot;
				if (active === "poppy") {
					slot = 1;
					if (V.halloween) slot = 4;
					else if (V.christmas) slot = 3;
					else if (["school", "lake"].includes(V.location) || /soup\s*kitchen|soupkitchen|charity/i.test(V.passage || "")) slot = 2;
				}
				return `img/ui/nnpc/${active}${genderPath}${skin}/${slot}.png`;
			},

			showfn(options) {
				return options.show_nnpc === true;
			},

			zfn() {
				// Always return a number
				if (!T.activeNNPC) return ZIndices.deco_bg2 + 1;

				const layer = V.options.nnpcDisplayLayer;

				return layer === "front"
					? ZIndices.deco_fg1 + 1
					: ZIndices.deco_bg2 + 1;
			},

			animation: "idle"
		},

		/***
		 *    ██████  ██   ██ ███    ██ ███    ██ ██ ██
		 *    ██   ██ ██   ██ ████   ██ ████   ██ ██ ██
		 *    ██████  ██   ██ ██ ██  ██ ██ ██  ██  ███ 
		 *    ██   ██ ██   ██ ██  ██ ██ ██  ██ ██   █
		 *    ██████   █████  ██   ████ ██   ████   █
		 * 
		 * 
		 */
		"bunny_tail": {
			filters: ["bunny_tail"],
			srcfn(options) {
				return `img/transformations/bunny/tail/${options.bunny_tail_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.bunny_tail_type) && !kaijuHidesTail(options);
			},
			zfn(options) {
				if (options.bunny_tail_layer === "back") {
					return ZIndices.tail
				} else {
					return ZIndices.back_lower
				}
			},
			animation: "idle"
		},
		"bunny_ear_front": {
			filters: ["bunny_ears"],
			srcfn(options) {
				return `img/transformations/bunny/earfront/${options.bunny_ears_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.bunny_ears_type);
			},
			masksrcfn(options) {
				return options.head_mask_src;
			},
			z: ZIndices.horns,
			animation: "idle"
		},
		"bunny_ear_back": {
			filters: ["bunny_ears"],
			srcfn(options) {
				return `img/transformations/bunny/earback/${options.bunny_ears_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.bunny_ears_type);
			},
			masksrcfn(options) {
				return options.head_mask_src;
			},
			z: ZIndices.backhair,
			animation: "idle"
		},

		/*    
			░█████╗░██╗░░██╗░█████╗░███╗░░░███╗██╗
			██╔══██╗██║░██╔╝██╔══██╗████╗░████║██║
			██║░░██║█████═╝░███████║██╔████╔██║██║
			██║░░██║██╔═██╗░██╔══██║██║╚██╔╝██║██║
			╚█████╔╝██║░╚██╗██║░░██║██║░╚═╝░██║██║
			░╚════╝░╚═╝░░╚═╝╚═╝░░╚═╝╚═╝░░░░░╚═╝╚═╝
		 */
		"okami_ears": {
			srcfn(options) {
				return `img/transformations/okami/ears/${options.okami_ears_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.okami_ears_type) && !options.hide_all;
			},
			masksrcfn(options) {
				return options.head_mask_src;
			},
			zfn(options) {
				return tfEarsZ();
			},
			animation: "idle"
		},
		"okami_tail": {
			srcfn(options) {
				return `img/transformations/okami/tail/${options.okami_tail_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.okami_tail_type) && !options.hide_all && !kaijuHidesTail(options);
			},
			zfn(options) {
				if (options.okami_tail_layer === "back") {
					return ZIndices.tail
				} else {
					return ZIndices.back_lower
				}
			},
			animation: "idle"
		},
		"okami_wings": {
			z: ZIndices.backhair,
			animation: "idle",

			srcfn(options) {
				return `img/transformations/okami/wings/${options.okami_wings_type}.png`;
			},
			showfn(options) {
				return options.show_tf
					&& isPartEnabled(options.okami_wings_type)
					&& !options.hide_all;
			},
			zfn(options) {
				if (options.okami_wings_layer === "back") return ZIndices.head_back;
				if (options.okami_wings_layer === "cover") return ZIndices.tailPenisCover;
				return ZIndices.backhair
			},
		},
		"okami_misc": {
			z: ZIndices.lower,
			animation: "idle",
			srcfn(options) {
				return `img/transformations/okami/misc/${options.okami_misc_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.okami_misc_type) && !options.hide_all;
			},
		},

		/*
			░██████╗███████╗██████╗░░█████╗░██████╗░██╗░░██╗██╗███╗░░░███╗
			██╔════╝██╔════╝██╔══██╗██╔══██╗██╔══██╗██║░░██║██║████╗░████║
			╚█████╗░█████╗░░██████╔╝███████║██████╔╝███████║██║██╔████╔██║
			░╚═══██╗██╔══╝░░██╔══██╗██╔══██║██╔═══╝░██╔══██║██║██║╚██╔╝██║
			██████╔╝███████╗██║░░██║██║░░██║██║░░░░░██║░░██║██║██║░╚═╝░██║
			╚═════╝░╚══════╝╚═╝░░╚═╝╚═╝░░╚═╝╚═╝░░░░░╚═╝░░╚═╝╚═╝╚═╝░░░░░╚═╝
		*/
		"seraphim_wings": {
			z: ZIndices.backhair,
			animation: "idle",

			srcfn(options) {
				return `img/transformations/seraphim/wings/${options.seraphim_wings_type}.png`;
			},
			showfn(options) {
				return options.show_tf
					&& isPartEnabled(options.seraphim_wings_type)
					&& !options.hide_all;
			},
			zfn(options) {
				if (options.seraphim_wings_layer === "back") return ZIndices.head_back;
				if (options.seraphim_wings_layer === "cover") return ZIndices.tailPenisCover;
				return ZIndices.backhair
			},
		},
		"seraphim_plumage": {
			srcfn(options) {
				return `img/transformations/seraphim/plumage/${options.seraphim_plumage_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.seraphim_plumage_type) && !options.hide_all;
			},
			z: ZIndices.lower,
			animation: "idle"
		},
		"seraphim_eyes": {
			z: ZIndices.irisacc,
			animation: "idle",

			srcfn(options) {
				return `img/transformations/seraphim/eyes/${options.seraphim_eyes_type}.png`;
			},
			showfn(options) {
				return options.show_tf
					&& options.show_face
					&& isPartEnabled(options.seraphim_eyes_type)
					&& !options.hide_all;
			},
			masksrcfn(options) {
				return {
					path: `img/face/${options.facestyle}/${options.facevariant}/iris.png`,
					convert: true,
				};
			}
		},

		/*
			██╗░░██╗██╗████████╗░██████╗██╗░░░██╗███╗░░██╗███████╗
			██║░██╔╝██║╚══██╔══╝██╔════╝██║░░░██║████╗░██║██╔════╝
			█████═╝░██║░░░██║░░░╚█████╗░██║░░░██║██╔██╗██║█████╗░░
			██╔═██╗░██║░░░██║░░░░╚═══██╗██║░░░██║██║╚████║██╔══╝░░
			██║░╚██╗██║░░░██║░░░██████╔╝╚██████╔╝██║░╚███║███████╗
			╚═╝░░╚═╝╚═╝░░░╚═╝░░░╚═════╝░░╚═════╝░╚═╝░░╚══╝╚══════╝
		*/
		"kitsune_tail": {
			filters: ["hair"],
			animation: "idle",

			srcfn(options) {
				return `img/transformations/kitsune/tail/${options.kitsune_tail_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.kitsune_tail_type) && !options.hide_all && !kaijuHidesTail(options);
			},
			zfn(options) {
				return options.kitsune_tail_layer === "back" ? ZIndices.tail : ZIndices.back_lower;
			},
		},
		"kitsune_ears": {
			filters: ["hair"],
			// z: ZIndices.backhair,
			zfn(options) {
				return tfEarsZ();
			},
			animation: "idle",

			srcfn(options) {
				return `img/transformations/kitsune/ears/${options.kitsune_ears_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.kitsune_ears_type) && !options.hide_all;
			},
			masksrcfn(options) {
				return options.head_mask_src;
			},
		},
		"kitsune_cheeks": {
			filters: ["hair"],
			z: ZIndices.lower,
			animation: "idle",

			srcfn(options) {
				return `img/transformations/kitsune/cheeks/${options.kitsune_cheeks_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.kitsune_cheeks_type) && !options.hide_all;
			},
		},
		"kitsune_misc": {
			z: ZIndices.old_over_upper,
			animation: "idle",
			srcfn(options) {
				return `img/transformations/kitsune/misc/${options.kitsune_misc_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.kitsune_misc_type) && !options.hide_all;
			},
		},

		/*
			███╗   ███╗███████╗██╗     ██╗   ██╗███████╗██╗███╗   ██╗███████╗
			████╗ ████║██╔════╝██║     ██║   ██║██╔════╝██║████╗  ██║██╔════╝
			██╔████╔██║█████╗  ██║     ██║   ██║███████╗██║██╔██╗ ██║█████╗
			██║╚██╔╝██║██╔══╝  ██║     ██║   ██║╚════██║██║██║╚██╗██║██╔══╝
			██║ ╚═╝ ██║███████╗███████╗╚██████╔╝███████║██║██║ ╚████║███████╗
			╚═╝     ╚═╝╚══════╝╚══════╝ ╚═════╝ ╚══════╝╚═╝╚═╝  ╚═══╝╚══════╝
		*/
		/* Melusine art is hand-coloured per piece and ships in its own colourways ("default"/"purple"),
		so every layer here renders unfiltered; no hair or skin tinting, unlike the base sprites it replaces. */
		"melusine_ears": genlayer_ears("melusine", { filters: [], z: ZIndices.horns }),
		"melusine_horns": genlayer_horns("melusine", {
			filters: [],
			zfn(options) {
				return options.melusine_horns_layer === "front" ? ZIndices.over_head + 1 : ZIndices.horns + 1;
			},
		}),
		"melusine_tail": genlayer_tail("melusine", { filters: [] }),
		"melusine_wings_right": genlayer_wings("right", "melusine", false),
		"melusine_wings_left": genlayer_wings("left", "melusine", false),
		"melusine_halo": {
			z: ZIndices.over_head,
			animation: "idle",
			filters: [],
			srcfn(options) {
				return `img/transformations/melusine/halo/${options.melusine_halo_type}.png`;
			},
			showfn(options) {
				return options.show_tf && isPartEnabled(options.melusine_halo_type) && !options.hide_all;
			},
		},

		/***
		 *    ██     ██ ██████  ██ ████████ ██ ███    ██  ██████  ███████
		 *    ██     ██ ██   ██ ██    ██    ██ ████   ██ ██       ██
		 *    ██  █  ██ ██████  ██    ██    ██ ██ ██  ██ ██   ███ ███████
		 *    ██ ███ ██ ██   ██ ██    ██    ██ ██  ██ ██ ██    ██      ██
		 *     ███ ███  ██   ██ ██    ██    ██ ██   ████  ██████  ███████
		 *
		 *
		 */
		"writing_forehead": {
			z: ZIndices.skin,
			animation: "idle",

			srcfn(options) {
				if (V.tattoo_bodypart == "forehead" && V.passage == "Tattoo Choice") return getWritingImgPath('forehead', setup.bodywriting[V.tattoo_choice]);
				return getWritingImgPath('forehead', setup.bodywriting[options.writing_forehead]);
			},
			showfn(options) {
				return options.show_writings && !!options.writing_forehead || (V.tattoo_bodypart == "forehead" && V.passage == "Tattoo Choice");
			},
		},
		"writing_left_cheek": {
			z: ZIndices.skin,
			animation: "idle",

			srcfn(options) {
				if (V.tattoo_bodypart == "left_cheek" && V.passage == "Tattoo Choice") return getWritingImgPath('left_cheek', setup.bodywriting[V.tattoo_choice]);
				return getWritingImgPath('left_cheek', setup.bodywriting[options.writing_left_cheek]);
			},
			showfn(options) {
				return options.show_writings && !!options.writing_left_cheek || (V.tattoo_bodypart == "left_cheek" && V.passage == "Tattoo Choice");
			},
		},
		"writing_right_cheek": {
			z: ZIndices.skin,
			animation: "idle",

			srcfn(options) {
				// Use vanilla's helper. Restoring the tattoo_choice check that vanilla dropped
				// (forehead and left_cheek both have this check; right_cheek should too for consistency).
				// HEAD's inline version also had a `const writing = ... ; writing = ...` reassignment bug.
				// Fix is trivial: change `const writing` to `let writing` which I do
				if (V.tattoo_bodypart == "right_cheek" && V.passage == "Tattoo Choice") return getWritingImgPath('right_cheek', setup.bodywriting[V.tattoo_choice]);
				return getWritingImgPath('right_cheek', setup.bodywriting[options.writing_right_cheek]);
			},
			showfn(options) {
				return options.show_writings && !!options.writing_right_cheek || (V.tattoo_bodypart == "right_cheek" && V.passage == "Tattoo Choice");
			},
		},
		"writing_breasts": {
			z: ZIndices.skin,
			animation: "idle",

			srcfn(options) {
				const area_name = "breasts"
				let writing = setup.bodywriting[options.writing_breasts];
				if (V.tattoo_bodypart == "breasts" && V.passage == "Tattoo Choice") writing = setup.bodywriting[V.tattoo_choice];
				if (writing.type === "text") {
					if (writing.sprites && writing.sprites.length > 0 && writing.sprites.includes(area_name)) {
						return `img/bodywriting/text/${writing.key.replace(/_/g,"-")}/${area_name.replace(/_/g,"-")}.png`;
					}
					return `img/bodywriting/text/default/${area_name.replace(/_/g,"-")}-1.png`;
				}
				if (writing.type === "object") {
					return `img/bodywriting/${writing.writing}/${area_name.replace(/_/g,"-")}-${options.breast_size}.png`;
				}
				return '';
			},
			showfn(options) {
				return options.show_writings && !!options.writing_breasts || (V.tattoo_bodypart == "breasts" && V.passage == "Tattoo Choice");
			},
		},
		"writing_breasts_extra": {
			z: ZIndices.skin,
			animation: "idle",

			srcfn(options) {
				let writing = setup.bodywriting[options.writing_breasts];
				if ((!writing.sprites || writing.sprites.length == 0)
					&& writing.type === "text" && options.breast_size >= 2) {
					return `img/bodywriting/text/default/breasts-${options.breast_size}.png`;
				}
				return '';
			},
			showfn(options) {
				return options.show_writings && !!options.writing_breasts;
			},
		},
		"writing_left_shoulder": {
			animation: "idle",
			z: ZIndices.skin,

			srcfn(options) {
				if (V.tattoo_bodypart == "left_shoulder" && V.passage == "Tattoo Choice") return getWritingImgPath('left_shoulder', setup.bodywriting[V.tattoo_choice]);
				return getWritingImgPath('left_shoulder', setup.bodywriting[options.writing_left_shoulder]);
			},
			showfn(options) {
				return options.show_writings && !!options.writing_left_shoulder || (V.tattoo_bodypart == "left_shoulder" && V.passage == "Tattoo Choice");
			},
		},
		"writing_left_shoulder_arm": {
			animation: "idle",
			srcfn(options) {
				return Renderer.CanvasModels.main.layers.writing_left_shoulder.srcfn(options);
			},
			masksrcfn(options) {
				return options.mannequin ? "img/body/mannequin/left-arm-idle.png" : "img/body/left-arm-cover.png";
			},
			showfn(options) {
				return options.arm_left === "cover" && Renderer.CanvasModels.main.layers.writing_left_shoulder.showfn(options);
			},
			zfn(options) {
				return options.zreacharmleft + 0.01;
			},
		},
		"writing_right_shoulder": {
			animation: "idle",
			z: ZIndices.skin,

			srcfn(options) {
				if (V.tattoo_bodypart == "right_shoulder" && V.passage == "Tattoo Choice") return getWritingImgPath('right_shoulder', setup.bodywriting[V.tattoo_choice]);
				return getWritingImgPath('right_shoulder', setup.bodywriting[options.writing_right_shoulder]);
			},
			showfn(options) {
				return options.show_writings && !!options.writing_right_shoulder || (V.tattoo_bodypart == "right_shoulder" && V.passage == "Tattoo Choice");
			},
			dxfn(options) {
				if (["none", "cover"].includes(options.arm_right)) return 4;
				return 0;
			},
		},
		/* A raised (cover/hold) arm is drawn above the torso clothes. Only the part of the writing that lies on the arm may follow it
		there; unmasked, the whole shoulder showed through the shirt in front-facing image packs.
		The mask is its own file so each pack decides: core art ships a copy of the arm, front-facing packs (GooseFem, au) ship a blank
		one because their raised arm never covers the shoulder, which leaves only the under-clothes copy. */
		"writing_right_shoulder_arm": {
			animation: "idle",

			srcfn(options) {
				if (V.tattoo_bodypart == "right_shoulder" && V.passage == "Tattoo Choice") return getWritingImgPath('right_shoulder', setup.bodywriting[V.tattoo_choice]);
				return getWritingImgPath('right_shoulder', setup.bodywriting[options.writing_right_shoulder]);
			},
			masksrcfn(options) {
				if (options.mannequin) return `img/body/mannequin/right-arm-${options.arm_right}.png`;
				return `img/body/right-arm-${options.arm_right}-writing.png`;
			},
			showfn(options) {
				return ["cover", "hold"].includes(options.arm_right) &&(options.show_writings && !!options.writing_right_shoulder || (V.tattoo_bodypart == "right_shoulder" && V.passage == "Tattoo Choice"));
			},
			dxfn(options) {
				return options.arm_right === "cover" ? 4 : 0;
			},
			zfn(options) {
				return options.zreacharmright + 0.01;
			},
		},
		"writing_pubic": {
			z: ZIndices.skin,
			animation: "idle",

			srcfn(options) {
				if (V.tattoo_bodypart == "pubic" && V.passage == "Tattoo Choice") return getWritingImgPath('pubic', setup.bodywriting[V.tattoo_choice]);
				return getWritingImgPathArrow('pubic', setup.bodywriting[options.writing_pubic]);
			},
			/* The shift below follows the side-on core belly. Front-facing packs ship a blank copy of this mask and an opaque
			pubic-belly-front.png, so writing_pubic_front draws the writing unshifted instead. */
			masksrcfn(options) {
				return options.belly >= 8 ? "img/bodywriting/pubic-belly-shift.png" : null;
			},
			showfn(options) {
				return options.show_writings && !!options.writing_pubic || (V.tattoo_bodypart == "pubic" && V.passage == "Tattoo Choice");
			},
			dxfn(options) {
				if (options.belly >= 23) return 10;
				if (options.belly >= 22) return 8;
				if (options.belly >= 20) return 6;
				if (options.belly >= 17) return 4;
				if (options.belly >= 8) return 2;
				return 0;
			},
			dyfn(options) {
				if (options.belly >= 24) return 6;
				if (options.belly >= 22) return 4;
				if (options.belly >= 21) return 2;
				return 0;
			},
		},
		"writing_pubic_front": {
			z: ZIndices.skin,
			animation: "idle",

			srcfn(options) {
				if (V.tattoo_bodypart == "pubic" && V.passage == "Tattoo Choice") return getWritingImgPath('pubic', setup.bodywriting[V.tattoo_choice]);
				return getWritingImgPathArrow('pubic', setup.bodywriting[options.writing_pubic]);
			},
			masksrcfn() {
				return "img/bodywriting/pubic-belly-front.png";
			},
			showfn(options) {
				return options.belly >= 8 && (options.show_writings && !!options.writing_pubic || (V.tattoo_bodypart == "pubic" && V.passage == "Tattoo Choice"));
			},
		},
		"writing_left_thigh": {
			z: ZIndices.skin,
			animation: "idle",

			srcfn(options) {
				if (V.tattoo_bodypart == "left_thigh" && V.passage == "Tattoo Choice") return getWritingImgPath('left_thigh', setup.bodywriting[V.tattoo_choice]);
				return getWritingImgPathArrow('left_thigh', setup.bodywriting[options.writing_left_thigh]);
			},
			showfn(options) {
				return options.show_writings && !!options.writing_left_thigh || (V.tattoo_bodypart == "left_thigh" && V.passage == "Tattoo Choice");
			},
		},
		"writing_right_thigh": {
			z: ZIndices.skin,
			animation: "idle",

			srcfn(options) {
				if (V.tattoo_bodypart == "right_thigh" && V.passage == "Tattoo Choice") return getWritingImgPath('right_thigh', setup.bodywriting[V.tattoo_choice]);
				return getWritingImgPathArrow('right_thigh', setup.bodywriting[options.writing_right_thigh]);
			},
			showfn(options) {
				return !!options.writing_right_thigh || (V.tattoo_bodypart == "right_thigh" && V.passage == "Tattoo Choice");
			},
		},

		/*
				███████ ██████  ███████  ██████ ██   ██ ██      ███████ ███████
				██      ██   ██ ██      ██      ██  ██  ██      ██      ██
				█████   ██████  █████   ██      █████   ██      █████   ███████
				██      ██   ██ ██      ██      ██  ██  ██      ██           ██
				██      ██   ██ ███████  ██████ ██   ██ ███████ ███████ ███████
		*/
		"freckles_base": {
			filters: ["tan"],
			z: ZIndices.bodyFreckles,
			animation: "idle",

			srcfn(options) {
				return `img/body/freckles/base-${options.body_type}-freckles-${options.bodyFreckles}.png`;
			},
			showfn(options) {
				return options.bodyFreckles !== "none" && !options.mannequin;
			},
		},
		"freckles_pregnant_belly": {
			filters: ["tan"],
			z: ZIndices.bellyBase + 0.1,
			animation: "idle",

			srcfn(options) {
				return between(options.belly, 1, 24) ? `img/body/freckles/pregnant-belly/${options.belly}-freckles.png` : "";
			},
			showfn(options) {
				return options.bodyFreckles === "full" && !options.mannequin && !!options.belly;
			},
		},
		"freckles_left_arm": {
			filters: ["tan"],
			animation: "idle",

			srcfn(options) {
				if (options.arm_left === "cover") {
					return "img/body/freckles/left-arm-cover-freckles.png";
				} else if (options.arm_left === "idle") {
					return `img/body/freckles/left-arm-idle-${options.body_type}-freckles.png`;
				}
			},
			showfn(options) {
				return options.bodyFreckles !== "none" && !options.mannequin && options.arm_left !== "none";
			},
			zfn(options) {
				return options.arm_left === "cover" ? ZIndices.left_cover_arm : ZIndices.armsidle + 0.1;
			},
		},
		"freckles_right_arm": {
			filters: ["tan"],
			animation: "idle",

			srcfn(options) {
				if (options.arm_right === "cover") {
					return "img/body/freckles/right-arm-cover-freckles.png";
				} else if (options.arm_right === "hold") {
					return "img/body/freckles/right-arm-hold-freckles.png";
				} else if (options.arm_right === "idle") {
					return `img/body/freckles/right-arm-idle-${options.body_type}-freckles.png`;
				}
			},
			showfn(options) {
				return options.bodyFreckles !== "none" && !options.mannequin && options.arm_right !== "none";
			},
			zfn(options) {
				return ["cover", "hold"].includes(options.arm_right) ? ZIndices.right_cover_arm : ZIndices.armsidle + 0.1;
			},
		},

		/***
		 *    ██████  ██████  ██ ██████  ███████
		 *    ██   ██ ██   ██ ██ ██   ██ ██
		 *    ██   ██ ██████  ██ ██████  ███████
		 *    ██   ██ ██   ██ ██ ██           ██
		 *    ██████  ██   ██ ██ ██      ███████
		 *
		 *
		 */

		"drip_vaginal": {
			z: ZIndices.tears,
			srcfn(options) {
				const output = options.drip_vaginal;
				return `img/body/cum/vaginal-${output}.png`;
			},
			showfn(options) {
				return !!options.drip_vaginal;
			},
			animationfn(options) {
				let anim = options.drip_vaginal;
				if (anim.includes("-")) {
					anim = toTitleCase(anim.split("-")[0]) + toTitleCase(anim.split("-")[1]);
				} else {
					anim = toTitleCase(anim);
				}
				return `VaginalCumDrip${anim}`;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
			},
		},
		"drip_anal": {
			z: ZIndices.tears,
			srcfn(options) {
				const output = options.drip_anal;
				return `img/body/cum/anal-${output}.png`;
			},
			showfn(options) {
				return !!options.drip_anal;
			},
			animationfn(options) {
				let anim = options.drip_anal;
				if (anim.includes("-")) {
					anim = toTitleCase(anim.split("-")[0]) + toTitleCase(anim.split("-")[1]);
				} else {
					anim = toTitleCase(anim);
				}
				return `AnalCumDrip${anim}`;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
			},
		},
		"drip_mouth": {
			z: ZIndices.semen_cough,

			srcfn(options) {
				const output = options.drip_mouth;
				return `img/body/cum/mouth-${output}.png`;
			},
			showfn(options) {
				return options.show_face
					&& !!options.drip_mouth
					&& !options.worn.face.setup.type.includesAny("face_covering");
			},
			dxfn(options) {
				return options.facestyle === "small-eyes" ? 2 : 0;
			},
			animationfn(options) {
				let anim = options.drip_mouth;
				if (anim.includes("-")) {
					anim = toTitleCase(anim.split("-")[0]) + toTitleCase(anim.split("-")[1]);
				} else {
					anim = toTitleCase(anim);
				}
				return `MouthCumDrip${anim}`;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
			},
		},
		"cum_chest": {
			z: ZIndices.tears,
			animation: "idle",

			srcfn(options) {
				return `img/body/cum/chest-${options.cum_chest}.png`;
			},
			showfn(options) {
				return !!options.cum_chest;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
			},
		},
		"cum_face": {
			z: ZIndices.tears,
			animation: "idle",

			srcfn(options) {
				return `img/body/cum/face-${options.cum_face}.png`;
			},
			showfn(options) {
				return options.show_face && !!options.cum_face;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
			},
		},
		"cum_feet": {
			z: ZIndices.tears,
			animation: "idle",

			srcfn(options) {
				return `img/body/cum/feet-${options.cum_feet}.png`;
			},
			showfn(options) {
				return !!options.cum_feet;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
			},
		},
		"cum_leftarm": {
			animation: "idle",
			srcfn(options) {
				return `img/body/cum/left-arm-${options.cum_leftarm}.png`;
			},
			showfn(options) {
				return options.arm_left !== "none" && options.arm_left != "cover" && !!options.cum_leftarm;
			},
			zfn(options) {
				return (options.arm_right === "cover") ? ZIndices.arms_cover + 0.05 : options.zarms + 0.05;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
			},
		},
		"cum_rightarm": {
			animation: "idle",

			srcfn(options) {
				return `img/body/cum/right-arm-${options.cum_rightarm}.png`;
			},
			showfn(options) {
				return options.arm_right !== "none"
					&& options.arm_right != "cover"
					&& options.arm_right != "hold"
					&& !!options.cum_rightarm;
			},
			zfn(options) {
				if (V.rightArmPosition == "above") return ["cover", "hold"].includes(options.arm_right) ? ZIndices.arms_cover + 0.05 : ZIndices.under_upper_arm_right - 0.1;
				return (options.arm_right === "cover" || options.arm_right === "hold") ? ZIndices.arms_cover + 0.05 : options.zarms + 0.05;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
			},
		},
		"cum_neck": {
			z: ZIndices.tears,
			animation: "idle",

			srcfn(options) {
				return `img/body/cum/neck-${options.cum_neck}.png`;
			},
			showfn(options) {
				return !!options.cum_neck;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
			},
		},
		"cum_thigh": {
			z: ZIndices.tears,
			animation: "idle",

			srcfn(options) {
				return `img/body/cum/thighs-${options.cum_thigh}.png`;
			},
			showfn(options) {
				return !!options.cum_thigh;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
			},
		},
		"cum_tummy": {
			z: ZIndices.tears,
			animation: "idle",

			srcfn(options) {
				return `img/body/cum/tummy-${options.cum_tummy}.png`;
			},
			showfn(options) {
				return !!options.cum_tummy;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
			},
		},

		/***
		 *     ██████ ██       ██████  ████████ ██   ██ ███████ ███████
		 *    ██      ██      ██    ██    ██    ██   ██ ██      ██
		 *    ██      ██      ██    ██    ██    ███████ █████   ███████
		 *    ██      ██      ██    ██    ██    ██   ██ ██           ██
		 *     ██████ ███████  ██████     ██    ██   ██ ███████ ███████
		 *
		 *
		 */
		/***
		 *    ██    ██ ██████  ██████  ███████ ██████
		 *    ██    ██ ██   ██ ██   ██ ██      ██   ██
		 *    ██    ██ ██████  ██████  █████   ██████
		 *    ██    ██ ██      ██      ██      ██   ██
		 *     ██████  ██      ██      ███████ ██   ██
		 *
		 *
		 */
		"upper_main": genlayer_clothing_main('upper', {
			zfn(options) {
				return options.worn.upper.setup.name === "cocoon" ? ZIndices.old_over_upper : options.zupper;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				return options.upperMask;
			},
		}),
		"upper_detail": genlayer_clothing_detail('upper', {
			zfn(options) {
				return options.zupper;
			},
		}),
		"upper_fitted_left": genlayer_clothing_fitted_left("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				return options.upper_fitted_left_move_src;
			},
			dxfn(options) {
				return options.body_type === "soft" ? 2 : -2;
			},
		}),
		"upper_fitted_right": genlayer_clothing_fitted_right("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				return options.upper_fitted_right_move_src;
			},
			dxfn(options) {
				return options.body_type === "soft" ? -2 : 2;
			},
		}),
		"upper_belly_split_shadow": genlayer_clothing_belly_split("upper", {
			zfn(options) {
				return options.zupper - 1;
			},
			masksrcfn(options) {
				return options.shirt_mask_clip_src;
			},
			dyfn(options) {
				return options.shirt_move_left_src ? 2 : 0;
			},
			dxfn() {
				return 0;
			},
			brightnessfn(options) {
				return options.shirt_move_left_src && options.shirt_mask_clip_src ? -0.3 : 0;
			},
		}),
		"upper_belly_split_l": genlayer_clothing_belly_split("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				return options.shirt_move_left_src;
			},
			dxfn(options) {
				if (options.shirt_move_left_src)
					return options.belly >= 22 ? 12 : 8;
				return 0;
			},
			dyfn(options) {
				return options.shirt_move_left_src ? -2 : 0;
			},
		}),
		"upper_belly_split_l2": genlayer_clothing_belly_split("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				return options.shirt_move_left2_src;
			},
			dxfn(options) {
				if (options.shirt_move_left2_src)
					return options.belly >= 22 ? 14 : 10;
				return 0;
			},
			dyfn() {
				return 0;
			},
		}),
		"upper_belly_split_l_shadow": genlayer_clothing_belly_split("upper", {
			zfn(options) {
				return options.zupper - 1;
			},
			masksrcfn(options) {
				return options.shirt_move_left_src
			},
			dxfn(options) {
				if (options.shirt_move_left_src)
					return options.belly >= 22 ? 14 : 10;
				return 0;
			},
			dyfn(options) {
				return options.shirt_move_left_src ? -2 : 0;
			},
			brightnessfn(options) {
				return options.shirt_move_left_src ? -0.3 : 0;
			},
		}),
		"upper_belly_split_l2_shadow": genlayer_clothing_belly_split("upper", {
			zfn(options) {
				return options.zupper - 1;
			},
			masksrcfn(options) {
				return options.shirt_move_left2_src;
			},
			dxfn(options) {
				if (options.shirt_move_left2_src)
					return options.belly >= 22 ? 16 : 12;
				return 0;
			},
			dyfn() {
				return 0;
			},
			brightnessfn(options) {
				return options.shirt_move_left2_src ? -0.3 : 0;
			},
		}),
		"upper_belly_split_r": genlayer_clothing_belly_split("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				return options.shirt_move_right_src;
			},
		}),
		"upper_belly_split_r2": genlayer_clothing_belly_split("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				return options.shirt_move_right2_src;
			},
			dxfn(options) {
				if (options.shirt_move_right2_src) return -4;
			},
		}),
		"upper_belly_split_r3": genlayer_clothing_belly_split("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				return options.shirt_move_right3_src;
			},
			dxfn(options) {
				if (options.shirt_move_right3_src) return -6;
			},
		}),
		"upper_belly_2": genlayer_clothing_belly_2("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				return options.belly_mask_src;
			},
		}),
		"upper_belly": genlayer_clothing_belly("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				return options.belly_mask_src;
			},
		}),
		"upper_belly_acc": genlayer_clothing_belly_acc("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				return options.belly_mask_src;
			},
		}),
		"upper_belly_split_acc_shadow": genlayer_clothing_belly_split_acc("upper", {
			zfn(options) {
				return options.zupper - 1;
			},
			masksrcfn(options) {
				return options.shirt_mask_clip_src;
			},
			dyfn(options) {
				return options.shirt_move_left_src ? 2 : 0;
			},
			dxfn() {
				return 0;
			},
			brightnessfn(options) {
				return options.shirt_move_left_src && options.shirt_mask_clip_src ? -0.3 : 0;
			},
		}),
		"upper_belly_split_acc_l": genlayer_clothing_belly_split_acc("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				return options.shirt_move_left_src;
			},
			dxfn(options) {
				if (options.shirt_move_left_src) return options.belly >= 22 ? 12 : 10;
				return 0;
			},
			dyfn(options) {
				return options.shirt_move_left_src ? -4 : 0;
			},
		}),
		"upper_belly_split_acc_l2": genlayer_clothing_belly_split_acc("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				return options.shirt_move_left2_src;
			},
			dxfn(options) {
				if (options.shirt_move_left2_src) return options.belly >= 22 ? 14 : 12;
				return 0;
			},
			dyfn(options) {
				return options.shirt_move_left2_src ? -2 : 0;
			},
		}),
		"upper_belly_split_acc_r": genlayer_clothing_belly_split_acc("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				return options.shirt_move_right_src;
			},
		}),
		"upper_belly_split_acc_r2": genlayer_clothing_belly_split_acc("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				return options.shirt_move_right2_src;
			},
			dxfn(options) {
				if (options.shirt_move_right2_src) return -4;
			},
		}),
		"upper_belly_split_acc_r3": genlayer_clothing_belly_split_acc("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				return options.shirt_move_right3_src;
			},
			dxfn(options) {
				if (options.shirt_move_right3_src) return -6;
			},
		}),
		"upper_fitted_left_acc": genlayer_clothing_fitted_left_acc("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				return options.upper_fitted_left_move_src;
			},
			dxfn(options) {
				return options.body_type === "soft" ? 2 : -2;
			},
		}),
		"upper_fitted_right_acc": genlayer_clothing_fitted_right_acc("upper", {
			zfn(options) {
				return options.zupper;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				return options.upper_fitted_right_move_src;
			},
			dxfn(options) {
				return options.body_type === "soft" ? -2 : 2;
			},
		}),
		"upper_breasts": genlayer_clothing_breasts("upper", {
			zfn(options) {
				return options.acc_layer_under ? ZIndices.upper + 1 : options.zupper;
			},
		}),
		"upper_acc": genlayer_clothing_accessory("upper", {
			zfn(options) {
				return options.arm_right === "hold" && options.sleeve_over_hold ? ZIndices.lower_high : options.zupper;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				return options.upperMask;
			},
		}),
		"upper_breasts_acc": genlayer_clothing_breasts_acc("upper", {
			zfn(options) {
				return options.zupper;
			},
		}),
		"upper_breasts_detail": genlayer_clothing_breasts_detail("upper", {
			zfn(options) {
				return options.zupper;
			},
		}),
		"upper_rightarm": genlayer_clothing_arm("right", "upper", {
			zfn(options) {
				return options.zupperright;
			},
		}),
		"upper_leftarm": genlayer_clothing_arm("left", "upper", {
			zfn(options) {
				return options.zupperleft;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				return options.belly_hides_lower ? options.belly_mask_clip_src : null;
			},
		}),
		"upper_leftarm_fitted": genlayer_clothing_arm_fitted("left", "upper", {
			zfn(options) {
				return options.zupperleft - 1;
			},
		}),
		"upper_leftarm_fitted_acc": genlayer_clothing_arm_acc_fitted("left", "upper", {
			zfn(options) {
				return options.zupperleft - 1;
			},
		}),
		"upper_rightarm_acc": genlayer_clothing_arm_acc("right", "upper", {
			zfn(options) {
				return options.zupperright;
			},
		}),
		"upper_leftarm_acc": genlayer_clothing_arm_acc("left", "upper", {
			zfn(options) {
				return options.zupperleft;
			},
		}),
		"upper_back": genlayer_clothing_back_img('upper', {
			z: ZIndices.back_lower
		}),

		/***
		 *     ██████  ██    ██ ███████ ██████  ██    ██ ██████  ██████  ███████ ██████
		 *    ██    ██ ██    ██ ██      ██   ██ ██    ██ ██   ██ ██   ██ ██      ██   ██
		 *    ██    ██ ██    ██ █████   ██████  ██    ██ ██████  ██████  █████   ██████
		 *    ██    ██  ██  ██  ██      ██   ██ ██    ██ ██      ██      ██      ██   ██
		 *     ██████    ████   ███████ ██   ██  ██████  ██      ██      ███████ ██   ██
		 *
		 *
		 */
		"over_upper_main": genlayer_clothing_main('over_upper', {
			zfn(options) {
				return ZIndices.over_upper + options.zoverwear;
			},
		}),
		"over_upper_breasts": genlayer_clothing_breasts("over_upper"),
		"over_upper_acc": genlayer_clothing_accessory('over_upper'),
		"over_upper_detail": genlayer_clothing_detail('over_upper'),
		"over_upper_rightarm": genlayer_clothing_arm("right", "over_upper", {
			zfn(options) {
				return ((options.arm_right === "cover" || options.arm_right === "hold") ?
					ZIndices.over_upper_arms + 0.9 : ZIndices.over_upper_arms) + options.zoverwear;
			},
		}),
		"over_upper_leftarm": genlayer_clothing_arm("left", "over_upper", {
			zfn(options) {
				return (options.arm_left === "cover" ?
					ZIndices.over_upper_arms + 0.9 : ZIndices.over_upper_arms) + options.zoverwear;
			},
		}),
		"over_upper_back": genlayer_clothing_back_img('over_upper', {
			z: ZIndices.back_lower - 10
		}),
		/***
		 *     ██████  ███████ ███    ██ ██ ████████  █████  ██      ███████
		 *    ██       ██      ████   ██ ██    ██    ██   ██ ██      ██
		 *    ██   ███ █████   ██ ██  ██ ██    ██    ███████ ██      ███████
		 *    ██    ██ ██      ██  ██ ██ ██    ██    ██   ██ ██           ██
		 *     ██████  ███████ ██   ████ ██    ██    ██   ██ ███████ ███████
		 *
		 *
		 */

		"genitals": genlayer_clothing_main('genitals', {
			zfn(options) {
				return options.crotch_exposed ? ZIndices.penis_chastity + 0.1 : ZIndices.penisunderclothes + 0.1;
			},
			showfn(options) {
				return options.worn.genitals.index > 0
					&& options.worn.genitals.setup.mainImage !== 0
					&& !options.worn.genitals.setup.hideUnderLower.includes(options.worn.under_lower.setup.name)
					&& !options.belly_hides_under_lower;
			},
			srcfn(options) {
				if (options.worn.genitals.setup.name === "chastity parasite") {
					// ear_slime_size is only set while an ear-slime parasite is on the penis or clit; the worn item can outlive it
					return `img/body/ear-slime-chastity-${options.ear_slime_size ?? 0}.png`;
				}

				const setupVar = setup.xchangeChastitySprite(
					{ type: options.worn.genitals.type, name: options.worn.genitals.setup.name },
					options.worn.genitals.setup.combat?.reference || options.worn.genitals.setup.variable
				);
				const integrity = options.worn.genitals.integrity;
				return `img/clothes/genitals/${setupVar}/${integrity}.png`;
			},
			masksrcfn(options) {
				return options.underLowerMask;
			}
		}),
		"buttplug": {
			z: ZIndices.backhair,
			animation: "idle",
			showfn(options) {
				return playerHasButtPlug() && V.worn.butt_plug.name.includes("tail") && !options.mannequin;
			},
			srcfn() {
				return `img/clothes/back/${V.worn.butt_plug.name}/back.png`;
			},
		},
		/***
		 *    ██       ██████  ██     ██ ███████ ██████
		 *    ██      ██    ██ ██     ██ ██      ██   ██
		 *    ██      ██    ██ ██  █  ██ █████   ██████
		 *    ██      ██    ██ ██ ███ ██ ██      ██   ██
		 *    ███████  ██████   ███ ███  ███████ ██   ██
		 *
		 *
		 */
		"lower": genlayer_clothing_main('lower', {
			zfn(options) {
				const setup = options.worn.lower.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				const secondary = options.worn.lower.setup.type.includes("overalls") ? ZIndices.lower_cover : ZIndices.lower;
				return options.worn.lower.setup.high_img ? ZIndices.lower_high : secondary;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				return options.lowerMask;
			},
		}),
		"lower_belly_2": genlayer_clothing_belly_2("lower", {
			masksrcfn(options) {
				return options.lowerBellyMask;
			},
			zfn(options) {
				const setup = options.worn.lower.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				return options.worn.lower.setup.high_img ? ZIndices.lower_high : ZIndices.lower_belly;
			},
		}),
		"lower_belly": genlayer_clothing_belly("lower", {
			masksrcfn(options) {
				return options.lowerBellyMask;
			},
			zfn(options) {
				const setup = options.worn.lower.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				return options.worn.lower.setup.high_img ? ZIndices.lower_high : ZIndices.lower_belly;
			},
		}),
		"lower_belly_shadow": genlayer_clothing_belly_shadow("lower", {
			zfn(options) {
				const setup = options.worn.lower.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				return options.worn.lower.setup.high_img ? ZIndices.lower_high : ZIndices.lower_belly;
			},
		}),
		"lower_belly_acc": genlayer_clothing_belly_acc("lower", {
			masksrcfn(options) {
				return options.lowerBellyMask;
			},
			zfn(options) {
				const setup = options.worn.lower.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				return options.worn.lower.setup.high_img ? ZIndices.lower_high : ZIndices.lower_belly;
			},
		}),
		"lower_breasts": genlayer_clothing_breasts("lower", {
			zfn(options) {
				return options.acc_layer_under ? ZIndices.lower_high + 1 : ZIndices.lower_high;
			},
		}),
		"lower_fitted_left": genlayer_clothing_fitted_left("lower", {
			zfn(options) {
				const setup = options.worn.lower.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				const secondary = options.worn.lower.setup.type.includes("overalls") ? ZIndices.lower_cover : ZIndices.lower;
				return options.worn.lower.setup.high_img ? ZIndices.lower_high : secondary;
			},
			masksrcfn(options) {
				return options.upper_fitted_left_move_src;
			},
			dxfn(options) {
				return options.body_type === "soft" ? 2 : -2;
			},
		}),
		"lower_fitted_right": genlayer_clothing_fitted_right("lower", {
			zfn(options) {
				const setup = options.worn.lower.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				const secondary = options.worn.lower.setup.type.includes("overalls") ? ZIndices.lower_cover : ZIndices.lower;
				return options.worn.lower.setup.high_img ? ZIndices.lower_high : secondary;
			},
			masksrcfn(options) {
				return options.upper_fitted_right_move_src;
			},
			dxfn(options) {
				return options.body_type === "soft" ? -2 : 2;
			},
		}),
		"lower_fitted_acc_left": genlayer_clothing_fitted_left_acc("lower", {
			zfn(options) {
				const setup = options.worn.lower.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				const secondary = options.worn.lower.setup.type.includes("overalls") ? ZIndices.lower_cover : ZIndices.lower;
				return options.worn.lower.setup.high_img ? ZIndices.lower_high : secondary;
			},
			masksrcfn(options) {
				return options.upper_fitted_left_move_src;
			},
			dxfn(options) {
				return options.body_type === "soft" ? 2 : -2;
			},
		}),
		"lower_fitted_acc_right": genlayer_clothing_fitted_right_acc("lower", {
			zfn(options) {
				const setup = options.worn.lower.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				const secondary = options.worn.lower.setup.type.includes("overalls") ? ZIndices.lower_cover : ZIndices.lower;
				return options.worn.lower.setup.high_img ? ZIndices.lower_high : secondary;
			},
			masksrcfn(options) {
				return options.upper_fitted_right_move_src;
			},
			dxfn(options) {
				return options.body_type === "soft" ? -2 : 2;
			},
		}),
		"lower_acc": genlayer_clothing_accessory("lower", {
			srcfn(options) {
				const secondary = options.worn.upper.setup.name === "school blouse" && options.worn.lower.setup.name.includes("pinafore") ? '-under' : '';
				const suffix = options.worn.lower.setup.accessory_integrity_img ? `-${options.worn.lower.integrity}` : secondary;
				const pattern = options.worn.lower.pattern && options.worn.lower.setup.pattern_layer === "secondary" ? "-" + options.worn.lower.pattern?.replace(/ /g,"-") : '';
				return `img/clothes/lower/${options.worn.lower.setup.variable}/acc${suffix}${pattern}.png`;
			},
			zfn(options) {
				const setup = options.worn.lower.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				if (options.worn.lower.setup.name.includes("ballgown") || options.worn.lower.setup.name.includes("pinafore"))
					return ZIndices.upper_top;
				if (options.worn.lower.setup.type.includes("overalls")) return ZIndices.lower_cover;
				return ZIndices.lower;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				return options.lowerMask;
			},
		}),
		"lower_detail": genlayer_clothing_detail("lower", {
			zfn(options) {
				const setup = options.worn.lower.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				if (options.worn.lower.setup.type.includes("overalls"))
					return ZIndices.lower_high;
				return ZIndices.lower;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				return options.lowerMask;
			},
		}),
		"lower_breasts_acc": genlayer_clothing_breasts_acc("lower", {
			zfn(options) {
				return options.acc_layer_under ? ZIndices.lower_high + 1 : ZIndices.lower_high;
			},
		}),
		"lower_penis": {
			z: ZIndices.lower_top,
			filters: ["worn_lower"],
			animation: "idle",

			// ToDo: add images for lower penis bulges. check against pregnancy belly
			srcfn(options) {
				return `img/clothes/lower/${options.worn.lower.setup.variable}/penis.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& !options.belly_hides_lower
					&& options.worn.lower.index > 0
					&& options.worn.lower.setup.penis_img === 1
					&& calculatePenisBulge() - 6 > 0;
			},
		},
		"lower_penis_acc": {
			z: ZIndices.lower_top,
			filters: ["worn_lower_acc"],
			animation: "idle",

			// ToDo: add images for lower penis bulges. check against pregnancy belly
			srcfn(options) {
				return `img/clothes/lower/${options.worn.lower.setup.variable}/acc-penis.png`
			},
			showfn(options) {
				return options.show_clothes
					&& !options.belly_hides_lower
					&& options.worn.lower.index > 0
					&& options.worn.lower.setup.penis_acc_img === 1
					&& options.worn.lower.setup.accessory === 1
					&& calculatePenisBulge() - 6 > 0;
			},
		},
		"lower_back": genlayer_clothing_back_img('lower', {
			z: ZIndices.back_lower
		}),
		"lower_back_acc": genlayer_clothing_back_img_acc('lower', {
			z: ZIndices.back_lower
		}),
		/***
		 *     ██████  ██    ██ ███████ ██████  ██       ██████  ██     ██ ███████ ██████
		 *    ██    ██ ██    ██ ██      ██   ██ ██      ██    ██ ██     ██ ██      ██   ██
		 *    ██    ██ ██    ██ █████   ██████  ██      ██    ██ ██  █  ██ █████   ██████
		 *    ██    ██  ██  ██  ██      ██   ██ ██      ██    ██ ██ ███ ██ ██      ██   ██
		 *     ██████    ████   ███████ ██   ██ ███████  ██████   ███ ███  ███████ ██   ██
		 *
		 *
		 */
		"over_lower": genlayer_clothing_main('over_lower', {
			zfn(options) {
				return ZIndices.over_lower + options.zoverwear;
			},
		}),
		"over_lower_acc": genlayer_clothing_accessory('over_lower'),
		"over_lower_detail": genlayer_clothing_detail('over_lower'),
		"over_lower_back": genlayer_clothing_back_img('over_lower'),
		/***
		 *    ██    ██ ███    ██ ██████  ███████ ██████  ██       ██████  ██     ██ ███████ ██████
		 *    ██    ██ ████   ██ ██   ██ ██      ██   ██ ██      ██    ██ ██     ██ ██      ██   ██
		 *    ██    ██ ██ ██  ██ ██   ██ █████   ██████  ██      ██    ██ ██  █  ██ █████   ██████
		 *    ██    ██ ██  ██ ██ ██   ██ ██      ██   ██ ██      ██    ██ ██ ███ ██ ██      ██   ██
		 *     ██████  ██   ████ ██████  ███████ ██   ██ ███████  ██████   ███ ███  ███████ ██   ██
		 *
		 *
		 */
		"under_lower": genlayer_clothing_main('under_lower', {
			zfn(options) {
				return options.worn.lower.setup.high_img ?
					ZIndices.under_lower_high : ZIndices.under_lower;
			},
			masksrcfn(options) {
				return options.underLowerMask;
			},
		}),
		"under_lower_belly_2": genlayer_clothing_belly_2("under_lower", {
			masksrcfn(options) {
				return options.belly_mask_src;
			},
			zfn(options) {
				return options.worn.lower.setup.high_img ?
					ZIndices.under_lower_high : ZIndices.under_lower;
			},
			showfn(options) {
				return !!options.belly_mask_src
					&& options.show_clothes
					&& !options.belly_hides_under_lower
					&& options.worn.under_lower.index > 0
					&& options.worn.under_lower.setup.mainImage !== 0;
			},
		}),
		"under_lower_belly": genlayer_clothing_belly("under_lower", {
			masksrcfn(options) {
				return options.belly_mask_src;
			},
			zfn(options) {
				return options.worn.lower.setup.high_img ?
					ZIndices.under_lower_high : ZIndices.under_lower;
			},
			showfn(options) {
				return !!options.belly_mask_src
					&& options.show_clothes
					&& !options.belly_hides_under_lower
					&& options.worn.under_lower.index > 0
					&& options.worn.under_lower.setup.mainImage !== 0;
			},
		}),
		"under_lower_belly_shadow": genlayer_clothing_belly_shadow("under_lower", {
			zfn() {
				return ZIndices.under_lower_top_high;
			},
			showfn(options) {
				return (options.belly > 7 || (options.body_type === "soft" && !options.worn.under_upper.setup.outfitPrimary))
					&& options.show_clothes
					&& !options.belly_hides_under_lower
					&& options.worn.under_lower.index > 0
					&& options.worn.under_lower.setup.mainImage !== 0;
			},
		}),
		"under_lower_belly_acc": genlayer_clothing_belly_acc("under_lower", {
			masksrcfn(options) {
				return options.belly_mask_src;
			},
			zfn(options) {
				return options.worn.lower.setup.high_img ?
					ZIndices.under_lower_high : ZIndices.under_lower;
			},
			showfn(options) {
				return !!options.belly_mask_src
					&& options.show_clothes
					&& !options.belly_hides_under_lower
					&& options.worn.under_lower.index > 0
					&& options.worn.under_lower.setup.accessory === 1;
			},
		}),
		"under_lower_acc": genlayer_clothing_accessory("under_lower", {
			masksrcfn(options) {
				return options.underLowerMask;
			},
		}),
		"under_lower_detail": genlayer_clothing_detail("under_lower", {
			masksrcfn(options) {
				return options.underLowerMask;
			},
		}),
		"under_lower_penis": {
			z: ZIndices.under_lower_top,
			filters: ["worn_under_lower"],
			animation: "idle",

			// ToDo: expand the existing bulk images by providing a small bulge when `calculatePenisBulge()` is less than 8 (max is 15). check against pregnancy belly
			srcfn(options) {
				return `img/clothes/under-lower/${options.worn.under_lower.setup.variable}/penis.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& !options.belly_hides_under_lower
					&& options.worn.under_lower.index > 0
					&& options.worn.under_lower.setup.penis_img === 1
					&& calculatePenisBulge() > 0;
			},
			masksrcfn(options) {
				return options.underLowerMask;
			},
		},
		"under_lower_penis_acc": {
			z: ZIndices.under_lower_top,
			filters: ["worn_under_lower_acc"],
			animation: "idle",

			// ToDo: expand the existing bulk images by providing a small bulge when `calculatePenisBulge()` is less than 8 (max is 15). check against pregnancy belly
			srcfn(options) {
				return `img/clothes/under-lower/${options.worn.under_lower.setup.variable}/acc-penis.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& !options.belly_hides_under_lower
					&& options.worn.under_lower.index > 0
					&& options.worn.under_lower.setup.penis_acc_img === 1
					&& options.worn.under_lower.setup.accessory === 1
					&& calculatePenisBulge() > 0;
			},
			masksrcfn(options) {
				return options.underLowerMask;
			},
		},
		/***
		 *    ██    ██ ███    ██ ██████  ███████ ██████  ██    ██ ██████  ██████  ███████ ██████
		 *    ██    ██ ████   ██ ██   ██ ██      ██   ██ ██    ██ ██   ██ ██   ██ ██      ██   ██
		 *    ██    ██ ██ ██  ██ ██   ██ █████   ██████  ██    ██ ██████  ██████  █████   ██████
		 *    ██    ██ ██  ██ ██ ██   ██ ██      ██   ██ ██    ██ ██      ██      ██      ██   ██
		 *     ██████  ██   ████ ██████  ███████ ██   ██  ██████  ██      ██      ███████ ██   ██
		 *
		 *
		 */
		"under_upper": genlayer_clothing_main('under_upper', {
			masksrcfn(options) {
				if (options.belly >= 19 && options.worn.upper.setup.pregType == "split")
					return options.worn.under_upper.setup.pregType === "split"
						&& options.shirt_mask_clip_src;

				return options.underUpperMask;
			}
		}),
		"under_upper_fitted_left": genlayer_clothing_fitted_left("under_upper", {
			masksrcfn(options) {
				return options.under_upper_fitted_left_move_src;
			},
			dxfn(options) {
				return options.body_type === "soft" ? 2 : -2;
			},
		}),
		"under_upper_fitted_right": genlayer_clothing_fitted_right("under_upper", {
			masksrcfn(options) {
				return options.under_upper_fitted_right_move_src;
			},
			dxfn(options) {
				return options.body_type === "soft" ? -2 : 2;
			},
		}),
		"under_upper_fitted_left_acc": genlayer_clothing_fitted_left_acc("under_upper", {
			masksrcfn(options) {
				return options.under_upper_fitted_left_move_src;
			},
			dxfn(options) {
				return options.body_type === "soft" ? 2 : -2;
			},
		}),
		"under_upper_fitted_right_acc": genlayer_clothing_fitted_right_acc("under_upper", {
			masksrcfn(options) {
				return options.under_upper_fitted_right_move_src;
			},
			dxfn(options) {
				return options.body_type === "soft" ? -2 : 2;
			},
		}),
		"under_upper_belly_2": genlayer_clothing_belly_2("under_upper", {
			masksrcfn(options) {
				return options.belly_mask_src;
			},
			zfn() {
				return ZIndices.under_upper_top;
			},
		}),
		"under_upper_belly": genlayer_clothing_belly("under_upper", {
			masksrcfn(options) {
				return options.belly_mask_src;
			},
			zfn() {
				return ZIndices.under_upper_top;
			},
		}),
		"under_upper_belly_acc": genlayer_clothing_belly_acc("under_upper", {
			masksrcfn(options) {
				return options.belly_mask_src;
			},
			zfn(options) {
				return options.worn.lower.setup.high_img ?
					ZIndices.under_upper_top_acc : ZIndices.under_upper_top_acc;
			},
		}),
		"under_upper_breasts": genlayer_clothing_breasts("under_upper"),
		"under_upper_acc": genlayer_clothing_accessory('under_upper', {
			masksrcfn(options) {
				if (options.belly >= 19 && options.worn.upper.setup.pregType == "split")
					return options.worn.under_upper.setup.pregType === "split"
						&& options.shirt_mask_clip_src;

				if (!(options.worn.under_upper.setup.formfittingDisabled ?? []).includes("acc"))
				return options.underUpperMask;
			}
		}),
		"under_upper_breasts_acc": genlayer_clothing_breasts_acc('under_upper'),
		"under_upper_breasts_detail": genlayer_clothing_breasts_detail("under_upper"),
		"under_upper_back": genlayer_clothing_back_img('under_upper'),
		"under_upper_rightarm": genlayer_clothing_arm("right", "under_upper", {
			zfn(options) {
				return options.arm_right === "cover" || options.arm_right === "hold" ?
					options.zupperright - 1 : (V.rightArmPosition == "above" ? ZIndices.under_upper_arm_right : ZIndices.under_upper_arms);
			},
		}),
		"under_upper_leftarm": genlayer_clothing_arm("left", "under_upper", {
			zfn(options) {
				return options.arm_left === "cover" ? options.zupperleft - 1 : ZIndices.under_upper_arms;
			},
		}),
		"under_upper_leftarm_fitted": genlayer_clothing_arm_fitted("left", "under_upper", {
			zfn() {
				return ZIndices.under_upper_arms - 0.1;
			},
		}),
		"under_upper_leftarm_fitted_acc": genlayer_clothing_arm_acc_fitted("left", "under_upper", {
			zfn() {
				return ZIndices.under_upper_arms - 0.1;
			},
		}),
		"under_upper_rightarm_acc": genlayer_clothing_arm_acc("right", "under_upper", {
			zfn(options) {
				return options.arm_right === "cover" || options.arm_right === "hold" ?
					options.zupperright - 1 : ZIndices.under_upper_arms;
			},
		}),
		"under_upper_leftarm_acc": genlayer_clothing_arm_acc("left", "under_upper", {
			zfn(options) {
				return options.arm_left === "cover" ? options.zupperleft - 1 : ZIndices.under_upper_arms;
			},
		}),
		/***
		 *    ██   ██  █████  ███    ██ ██████  ███████
		 *    ██   ██ ██   ██ ████   ██ ██   ██ ██
		 *    ███████ ███████ ██ ██  ██ ██   ██ ███████
		 *    ██   ██ ██   ██ ██  ██ ██ ██   ██      ██
		 *    ██   ██ ██   ██ ██   ████ ██████  ███████
		 *
		 *
		 */
		"hands": genlayer_clothing_main('hands'),
		"hands_left": {
			filters: ["worn_hands"],
			animation: "idle",

			srcfn(options) {
				const pattern = options.worn.hands.pattern && !["tertiary", "secondary"].includes(options.worn.hands.setup.pattern_layer) ? "-" + options.worn.hands.pattern?.replace(/ /g,"-") : '';
				return `img/clothes/hands/${options.worn.hands.setup.variable}/left-${options.arm_left}${pattern}.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& options.worn.hands.index > 0
					&& options.worn.hands.setup.leftImage === 1
					&& options.arm_left !== "none";
			},
			zfn(options) {
				return options.arm_left === "cover" ? options.zreachgloveleft : options.zarms + 0.2;
			},
		},
		"hands_left_acc": {
			filters: ["worn_hands_acc"],
			animation: "idle",

			srcfn(options) {
				const pattern = options.worn.hands.pattern && options.worn.hands.setup.pattern_layer === "secondary" ? "-" + options.worn.hands.pattern?.replace(/ /g,"-") : '';
				return `img/clothes/hands/${options.worn.hands.setup.variable}/left-${options.arm_left}${pattern}-acc.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& options.worn.hands.index > 0
					&& options.worn.hands.setup.leftImage === 1
					&& options.worn.hands.setup.accessory === 1
					&& options.arm_left !== "none";
			},
			zfn(options) {
				return options.arm_left === "cover" ? options.zreachgloveleft : options.zarms + 0.2;
			},
		},
		"hands_left_fitted": {
			filters: ["worn_hands"],
			animation: "idle",

			srcfn(options) {
				const pattern = options.worn.hands.pattern && !["tertiary", "secondary"].includes(options.worn.hands.setup.pattern_layer) ? "-" + options.worn.hands.pattern?.replace(/ /g,"-") : '';
				return `img/clothes/hands/${options.worn.hands.setup.variable}/left-${options.arm_left}${pattern}.png`;
			},
			showfn(options) {
				// return options.show_clothes
				// 	&& options.worn.hands.index > 0
				// 	&& options.worn.hands.setup.leftImage === 1
				// 	&& ["curvy", "slender", "andro"].includes(options.body_type)
				// 	&& options.arm_left === "idle"
				// 	&& !(options.belly > 7)
				return false;
			},
			masksrcfn(options) {
				return options.upper_fitted_left_move_src || options.under_upper_fitted_left_move_src ;
			},
			dxfn() {
				return -2;
			},
			zfn(options) {
				return options.zarms + 0.1;
			},
		},
		"hands_left_fitted_acc": {
			filters: ["worn_hands_acc"],
			animation: "idle",

			srcfn(options) {
				const pattern = options.worn.hands.pattern && options.worn.hands.setup.pattern_layer === "secondary" ? "-" + options.worn.hands.pattern?.replace(/ /g,"-") : '';
				return `img/clothes/hands/${options.worn.hands.setup.variable}/left-${options.arm_left}${pattern}-acc.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& options.worn.hands.index > 0
					&& options.worn.hands.setup.leftImage === 1
					&& options.worn.hands.setup.accessory === 1
					&& ["curvy", "slender", "andro"].includes(options.body_type)
					&& options.arm_left === "idle"
					&& !(options.belly > 7);
			},
			masksrcfn(options) {
				return options.upper_fitted_left_move_src || options.under_upper_fitted_left_move_src;
			},
			dxfn() {
				return -2;
			},
			zfn(options) {
				return options.zarms + 0.1;
			},
		},
		"hands_left_detail": {
			animation: "idle",

			srcfn(options) {
				return `img/clothes/hands/${options.worn.hands.setup.variable}/left-${options.arm_left}-${options.worn.hands.pattern}.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& options.worn.hands.index > 0
					&& options.worn.hands.setup.leftImage === 1
					&& options.worn.hands.setup.pattern_layer === "tertiary"
					&& !!options.worn.hands.setup.pattern
					&& options.arm_right !== "none";
			},
			zfn(options) {
				return (options.arm_right === "cover" || options.arm_right === "hold") ?
					ZIndices.hands : options.zarms + 0.2;
			},
		},
		"hands_right": {
			filters: ["worn_hands"],
			animation: "idle",

			srcfn(options) {
				const pattern = options.worn.hands.pattern && !["tertiary", "secondary"].includes(options.worn.hands.setup.pattern_layer) ? "-" + options.worn.hands.pattern?.replace(/ /g,"-") : '';
				return `img/clothes/hands/${options.worn.hands.setup.variable}/right-${options.arm_right}${pattern}.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& options.worn.hands.index > 0
					&& options.worn.hands.setup.rightImage === 1
					&& options.arm_right !== "none";
			},
			zfn(options) {
				return ["cover", "hold"].includes(options.arm_right) ? options.zreachgloveright : ((V.rightArmPosition == "above") ? ZIndices.under_upper_arm_right + 0.2 : options.zarms + 0.2);
			},
		},
		"hands_right_acc": {
			filters: ["worn_hands_acc"],
			animation: "idle",

			srcfn(options) {
				const pattern = options.worn.hands.pattern && options.worn.hands.setup.pattern_layer === "secondary" ? "-" + options.worn.hands.pattern?.replace(/ /g,"-") : '';
				return `img/clothes/hands/${options.worn.hands.setup.variable}/right-${options.arm_right}${pattern}-acc.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& options.worn.hands.index > 0
					&& options.worn.hands.setup.rightImage === 1
					&& options.worn.hands.setup.accessory === 1
					&& options.arm_right !== "none";
			},
			zfn(options) {
				return ["cover", "hold"].includes(options.arm_right) ? options.zreachgloveright : ((V.rightArmPosition == "above") ? ZIndices.under_upper_arm_right + 0.2 : options.zarms + 0.2);
			},
		},
		"hands_right_detail": {
			animation: "idle",

			srcfn(options) {
				return `img/clothes/hands/${options.worn.hands.setup.variable}/right-${options.arm_right}-${options.worn.hands.pattern}.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& options.worn.hands.index > 0
					&& options.worn.hands.setup.rightImage === 1
					&& options.worn.hands.setup.pattern_layer === "tertiary"
					&& !!options.worn.hands.setup.pattern
					&& options.arm_right !== "none";
			},
			zfn(options) {
				return (options.arm_right === "cover" || options.arm_right === "hold") ?
					ZIndices.hands : options.zarms + 0.2;
			},
		},
		/***
		 *    ██   ██  █████  ███    ██ ██████  ██   ██ ██████ ██     ██████
		 *    ██   ██ ██   ██ ████   ██ ██   ██ ██   ██ ██     ██     ██   ██
		 *    ███████ ███████ ██ ██  ██ ██   ██ ███████ ██████ ██     ██   ██
		 *    ██   ██ ██   ██ ██  ██ ██ ██   ██ ██   ██ ██     ██     ██   ██
		 *    ██   ██ ██   ██ ██   ████ ██████  ██   ██ ██████ ██████ ██████
		 *
		 *
		 */
		...genlayers_carried("handheld"),
		...genlayers_carried("bag"),
		/***
		 *    ██   ██ ███████  █████  ██████
		 *    ██   ██ ██      ██   ██ ██   ██
		 *    ███████ █████   ███████ ██   ██
		 *    ██   ██ ██      ██   ██ ██   ██
		 *    ██   ██ ███████ ██   ██ ██████
		 *
		 *
		 */
		"head": genlayer_clothing_main('head', {
			srcfn(options) {
				const dmg = options.worn.head.setup.accessory_integrity_img ? options.worn.upper.integrity : options.worn.head.integrity;
				const pattern = options.worn.head.pattern && !["tertiary", "secondary"].includes(options.worn.head.setup.pattern_layer) ? "-" + options.worn.head.pattern?.replace(/ /g,"-") : '';
				const isAltPosition = !options.alt_override && options.worn.head.setup.altposition !== undefined
					&& options.worn.head.alt === "alt"
					&& !options.worn.head.setup.altdisabled.includes("full");
				const end = isAltPosition ? '-alt' : '';

				return `img/clothes/head/${options.worn.head.setup.variable}/${dmg}${pattern}${end}.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& options.worn.head.index > 0
					&& options.worn.head.setup.mainImage !== 0
					&& !options.hide_all;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				if (options.worn.handheld.setup.mask_img === 1) {
					return `img/clothes/handheld/${options.worn.handheld.setup.variable}/mask.png`;
				};
			}
		}),
		"head_acc": genlayer_clothing_accessory('head', {
			srcfn(options) {
				const dmg = options.worn.head.setup.accessory_integrity_img ? `-${options.worn.upper.integrity}` : '';
				const pattern = options.worn.head.pattern && options.worn.head.setup.pattern_layer === "secondary" ? "-" + options.worn.head.pattern?.replace(/ /g,"-") : '';
				const isAltPosition = !options.alt_override && options.worn.head.setup.altposition !== undefined
					&& options.worn.head.alt === "alt"
					&& !options.worn.head.setup.altdisabled.includes("acc");
				const end = isAltPosition ? '-alt' : '';
				return `img/clothes/head/${options.worn.head.setup.variable}/acc${dmg}${pattern}${end}.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& options.worn.head.index > 0
					&& options.worn.head.setup.accImage !== 0
					&& options.worn.head.setup.accessory === 1
					&& !options.hideHeadAcc
					&& !options.hide_all;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				if (options.worn.handheld.setup.mask_img === 1) {
					return `img/clothes/handheld/${options.worn.handheld.setup.variable}/mask.png`;
				};
			}
		}),
		"head_detail": genlayer_clothing_detail('head', {
			showfn(options) {
				return options.show_clothes
					&& options.worn.head.index > 0
					&& options.worn.head.setup.mainImage !== 0
					&& options.worn.head.setup.pattern_layer === "tertiary"
					&& !!options.worn.head.pattern
					&& !options.hide_all;
			},
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				if (options.worn.handheld.setup.mask_img === 1) {
					return `img/clothes/handheld/${options.worn.handheld.setup.variable}/mask.png`;
				};
			}
		}),
		"head_back_acc": genlayer_clothing_back_img_acc('head', {
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				if (options.worn.handheld.setup.mask_img === 1) {
					return `img/clothes/handheld/${options.worn.handheld.setup.variable}/mask.png`;
				}
				return options.headMask;
			}
		}),
		"head_back": genlayer_clothing_back_img('head', {
			masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
				if (options.worn.handheld.setup.mask_img === 1) {
					return `img/clothes/handheld/${options.worn.handheld.setup.variable}/mask.png`;
				}
				return options.headMask;
			}
		}),
		/***
		 *     ██████  ██    ██ ███████ ██████          ██   ██ ███████  █████  ██████
		 *    ██    ██ ██    ██ ██      ██   ██         ██   ██ ██      ██   ██ ██   ██
		 *    ██    ██ ██    ██ █████   ██████          ███████ █████   ███████ ██   ██
		 *    ██    ██  ██  ██  ██      ██   ██         ██   ██ ██      ██   ██ ██   ██
		 *     ██████    ████   ███████ ██   ██ ███████ ██   ██ ███████ ██   ██ ██████
		 *
		 *
		 */
		"over_head": genlayer_clothing_main('over_head'),
		"over_head_acc": genlayer_clothing_accessory('over_head'),
		"over_head_back_acc": genlayer_clothing_back_img_acc('over_head'),
		"over_head_back": genlayer_clothing_back_img('over_head'),
		/***
		 *    ███████  █████   ██████ ███████
		 *    ██      ██   ██ ██      ██
		 *    █████   ███████ ██      █████
		 *    ██      ██   ██ ██      ██
		 *    ██      ██   ██  ██████ ███████
		 *
		 *
		 */

		"face": genlayer_clothing_main('face', {
			zfn(options) {
				const isAltPosition = !options.alt_override
					&& options.worn.face.setup.altposition !== undefined
					&& options.worn.face.alt === "alt";
				const check = isAltPosition
					&& (options.worn.face.setup.type.includes("cool")
						|| options.worn.face.setup.type.includes("glasses"));

				if (check) return ZIndices.over_head;
				return options.facewear_layer === "front" ? ZIndices.facewear - 12.5 : ZIndices.facewear;
			},
		}),
		"face_acc": genlayer_clothing_accessory('face', {
			zfn(options) {
				const isAltPosition = !options.alt_override
					&& options.worn.face.setup.altposition !== undefined
					&& options.worn.face.alt === "alt";
				const check = isAltPosition
					&& (options.worn.face.setup.type.includes("cool")
						|| options.worn.face.setup.type.includes("glasses"));

				if (check) return ZIndices.over_head;
				return options.facewear_layer === "front" ? ZIndices.facewear - 12.5 : ZIndices.facewear;
			},
		}),
		"face_back_acc": genlayer_clothing_back_img_acc('face'),
		"face_back": genlayer_clothing_back_img('face'),

		/***
		 *    ███    ██ ███████  ██████ ██   ██
		 *    ████   ██ ██      ██      ██  ██
		 *    ██ ██  ██ █████   ██      █████
		 *    ██  ██ ██ ██      ██      ██  ██
		 *    ██   ████ ███████  ██████ ██   ██
		 *
		 *
		 */
		"neck": genlayer_clothing_main('neck', {
			srcfn(options) {
				const isAltPosition = !options.alt_override
					&& options.worn.neck.setup.altposition !== undefined
					&& options.worn.neck.alt === "alt";

				let collar = "";
				if (((options.worn.neck.setup.has_collar === 1 && options.worn.upper.setup.has_collar === 1) || (options.worn.neck.setup.has_collar === 1 && options.worn.upper.setup.has_collar === 2))
						&& !(options.worn.upper.setup.name === "dress shirt" && options.worn.upper.alt === "alt")
						&& !(options.worn.upper.setup.name === "button-down" && options.worn.upper.alt === "alt")
						&& !(options.worn.upper.setup.name === "oversized button-down" && options.worn.upper.alt === "alt")) {
					collar = '-nocollar';
				} else if (options.worn.neck.setup.name === "sailor ribbon" && options.worn.upper.setup.name === "serafuku") {
					collar = "-serafuku";
				}
				const pattern = options.worn.neck.pattern && !["tertiary", "secondary"].includes(options.worn.neck.pattern_layer) ? "-" + options.worn.neck.pattern?.replace(/ /g,"-") : '';
				const alt = isAltPosition ? '-alt' : '';

				const setupVar = options.worn.neck.setup.variable;
				const integrity = options.worn.neck.integrity;
				return `img/clothes/neck/${setupVar}/${integrity}${collar}${pattern}${alt}.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& options.worn.neck.index > 0
					&& options.worn.neck.setup.mainImage !== 0
					&& !options.hide_all;
			},
			masksrcfn(options) {
				return options.high_waist_suspenders ? "img/clothes/neck/suspenders/mask.png" : null;
			},
			zfn(options) {
				const setup = options.worn.neck.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				return options.hood_mask ? ZIndices.collar : options.zneck;
			},
			dyfn(options) {
				return (options.worn.upper.setup.has_collar === 2 && (options.worn.neck.name === "ribbon tie" || options.worn.neck.name === "large ribbon tie")) ? -5 : options.worn.upper.setup.has_collar === 2 && options.worn.neck.setup.has_collar === 1 ? -3 : 0;
			},
			dxfn(options) {
				return (options.worn.upper.setup.has_collar === 2 && (options.worn.neck.name === "ribbon tie" || options.worn.neck.name === "large ribbon tie")) ? -2 : options.worn.upper.setup.has_collar === 2 && options.worn.neck.setup.has_collar === 1 ? -1 : 0;
			},

		}),
		"neck_acc": genlayer_clothing_accessory('neck', {
			srcfn(options) {
				const isAltPosition = !options.alt_override
					&& options.worn.neck.setup.altposition !== undefined
					&& options.worn.neck.alt === "alt";
				const integrity = options.worn.neck.setup.accessory_integrity_img ? `-${options.worn.neck.integrity}` : '';
				const alt = isAltPosition ? '-alt' : '';
				const pattern = options.worn.neck?.pattern && options.worn.neck?.pattern_layer === "secondary" ? "-" + options.worn.neck.pattern?.replace(/ /g,"-") : '';

				const setupVar = options.worn.neck.setup.variable;
				return `img/clothes/neck/${setupVar}/acc${integrity}${pattern}${alt}.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& options.worn.neck.index > 0
					&& options.worn.neck.setup.accImage !== 0
					&& options.worn.neck.setup.accessory === 1
					&& !options.hideLeash;
			},
			zfn(options) {
				const setup = options.worn.neck.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				const check = options.worn.head.setup.mask_img === 1
					&& !(options.hood_down
						&& options.worn.head.setup.hood
						&& options.worn.head.setup.outfitSecondary !== undefined);
				return check ? ZIndices.collar : options.zneck;
			},
			dyfn(options) {
				return options.high_waist_suspenders ? -8 : (options.worn.upper.setup.has_collar === 2 && (options.worn.neck.name === "ribbon tie" || options.worn.neck.name === "large ribbon tie")) ? -5 : options.worn.upper.setup.has_collar === 2 ? -3 : 0;
			},
			dxfn(options) {
				return (options.worn.upper.setup.has_collar === 2 && (options.worn.neck.name === "ribbon tie" || options.worn.neck.name === "large ribbon tie")) ? -2 : options.worn.upper.setup.has_collar === 2 ? -1 : 0;
			},
		}),
		"scarf": genlayer_clothing_main('scarf', {
			srcfn(options) {
				if (options.worn.scarf.setup.sharedImage) return options.worn.scarf.setup.sharedImage;
				const isAltPosition = !options.alt_override
					&& options.worn.scarf.setup.altposition !== undefined
					&& options.worn.scarf.alt === "alt";
				const pattern = options.worn.scarf.pattern && !["tertiary", "secondary"].includes(options.worn.scarf.pattern_layer) ? "-" + options.worn.scarf.pattern?.replace(/ /g,"-") : '';
				const alt = isAltPosition ? '-alt' : '';

				const setupVar = options.worn.scarf.setup.variable;
				const integrity = options.worn.scarf.integrity;
				return `img/clothes/${clothesImgFolder('scarf', options.worn.scarf.setup)}/${setupVar}/${integrity}${pattern}${alt}.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& options.worn.scarf.index > 0
					&& options.worn.scarf.setup.mainImage !== 0
					&& !options.hide_all;
			},
			zfn(options) {
				const setup = options.worn.scarf.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				return options.hood_mask ? ZIndices.collar : options.zscarf;
			},
		}),
		"scarf_acc": genlayer_clothing_accessory('scarf', {
			srcfn(options) {
				const isAltPosition = !options.alt_override
					&& options.worn.scarf.setup.altposition !== undefined
					&& options.worn.scarf.alt === "alt";
				const integrity = options.worn.scarf.setup.accessory_integrity_img ? `-${options.worn.scarf.integrity}` : '';
				const alt = isAltPosition ? '-alt' : '';
				const pattern = options.worn.scarf?.pattern && options.worn.scarf?.pattern_layer === "secondary" ? "-" + options.worn.scarf.pattern?.replace(/ /g,"-") : '';

				const setupVar = options.worn.scarf.setup.variable;
				return `img/clothes/${clothesImgFolder('scarf', options.worn.scarf.setup)}/${setupVar}/acc${integrity}${pattern}${alt}.png`;
			},
			showfn(options) {
				return options.show_clothes
					&& options.worn.scarf.index > 0
					&& options.worn.scarf.setup.accImage !== 0
					&& options.worn.scarf.setup.accessory === 1
					&& !options.hide_all;
			},
			zfn(options) {
				const setup = options.worn.scarf.setup;
				if (setup.zIndex) return ZIndices[setup.zIndex];
				const check = options.worn.head.setup.mask_img === 1
					&& !(options.hood_down
						&& options.worn.head.setup.hood
						&& options.worn.head.setup.outfitSecondary !== undefined);
				return check ? ZIndices.collar : options.zscarf;
			},
		}),
		/***
		 *█████  ███  ████  ████  █████ █   █  ████ █████ 
		 *█     █   █ █   █ █   █   █   ██  █ █     █     
		 *████  █████ ████  ████    █   █ █ █ █  ██ █████ 
		 *█     █   █ █   █ █   █   █   █  ██ █   █     █ 
		 *█████ █   █ █   █ █   █ █████ █   █  ███  █████
		 */
		 
		"earrings": genlayer_clothing_main('earrings', {
			srcfn(options) {
				const worn = options.worn.earrings;
				const setupItem = worn.setup;
				const isAltPosition = !options.alt_override && setupItem.altposition !== undefined && worn.alt === "alt";
				const alt = isAltPosition ? "-alt" : "";
				const pattern = worn.pattern && !["tertiary", "secondary"].includes(setupItem.pattern_layer)
					? "-" + worn.pattern?.replace(/ /g, "-")
					: "";
				return `img/clothes/earrings/${setupItem.variable}/${worn.integrity}${pattern}${alt}.png`;
			},
			showfn(options) {
				const worn = options.worn.earrings;
				const setupItem = worn.setup;

				return options.show_clothes
					&& worn.index > 0
					&& setupItem.mainImage !== 0
					&& !options.hide_all;
			},
			zfn() {
				if (V.earringsposition === "back") {
					return Math.min(ZIndices.front_hair, ZIndices.hair_forward) - 0.1;
				}
				if (V.earringsposition === "fringe") {
					return ZIndices.front_hair - 0.1;
				}
				return Math.max(ZIndices.ears + 1, ZIndices.basehead + 0.1);
			},
		}),
		"earrings_acc": genlayer_clothing_accessory('earrings', {
			srcfn(options) {
				const worn = options.worn.earrings;
				const setupItem = worn.setup;
				const isAltPosition = !options.alt_override && setupItem.altposition !== undefined && worn.alt === "alt";
				const integrity = setupItem.accessory_integrity_img ? `-${worn.integrity}` : "";
				const alt = isAltPosition ? "-alt" : "";
				const pattern = worn.pattern && setupItem.pattern_layer === "secondary"
					? "-" + worn.pattern?.replace(/ /g, "-")
					: "";
				return `img/clothes/earrings/${setupItem.variable}/acc${integrity}${pattern}${alt}.png`;
			},
			showfn(options) {
				const worn = options.worn.earrings;
				const setupItem = worn.setup;

				return options.show_clothes
					&& worn.index > 0
					&& setupItem.accImage !== 0
					&& setupItem.accessory === 1;
			},
			zfn() {
				if (V.earringsposition === "back") {
					return Math.min(ZIndices.front_hair, ZIndices.hair_forward) - 0.1;
				}
				if (V.earringsposition === "fringe") {
					return ZIndices.front_hair - 0.1;
				}
				return Math.max(ZIndices.ears + 1, ZIndices.basehead + 0.1);
			},
		}),
		/***
		 *    ██      ███████  ██████  ███████
		 *    ██      ██      ██       ██
		 *    ██      █████   ██   ███ ███████
		 *    ██      ██      ██    ██      ██
		 *    ███████ ███████  ██████  ███████
		 *
		 *
		 */
		"legs": genlayer_clothing_main('legs', {
			zfn(options) {
				const check = (options.worn.under_lower.setup.set === options.worn.under_upper.setup.set
					|| options.worn.under_lower.setup.high_img === 1) && options.worn.legs.setup.high_img !== 1;

				if (check) return ZIndices.legs;
				return ZIndices.legs_high;
			},
			masksrcfn(options) {
				return options.legsMask;
			},
		}),
		"legs_acc": genlayer_clothing_accessory('legs', {
			zfn(options) {
				const check = options.worn.under_lower.setup.set === options.worn.under_upper.setup.set
					|| options.worn.under_lower.setup.high_img === 1;

				if (check) return ZIndices.legs;
				return ZIndices.legs_high;
			},
			masksrcfn(options) {
				return options.legsMask;
			},
		}),
		"legs_detail": genlayer_clothing_detail('legs', {
			showfn(options) {
				return options.show_clothes
					&& options.worn.legs.index > 0
					&& options.worn.legs.setup.mainImage !== 0
					&& options.worn.legs.setup.pattern_layer === "tertiary"
					&& !!options.worn.legs.pattern
					&& !options.hide_all;
			},
		}),
		"legs_back_acc": genlayer_clothing_back_img_acc('legs'),
		"legs_back": genlayer_clothing_back_img('legs'),
		/***
		 *    ███████ ███████ ███████ ████████
		 *    ██      ██      ██         ██
		 *    █████   █████   █████      ██
		 *    ██      ██      ██         ██
		 *    ██      ███████ ███████    ██
		 *
		 *
		 */
		"feet": genlayer_clothing_main('feet', {
			zfn(options) {
				const check = options.lower_tucked
					&& !options.worn.lower.setup.notuck
					&& !options.worn.feet.setup.notuck;

				if (check) return ZIndices.lower_tucked_feet;
				return ZIndices.feet;
			},
		}),
		"feet_acc": genlayer_clothing_accessory('feet', {
			zfn(options) {
				const check = options.lower_tucked
					&& !options.worn.lower.setup.notuck
					&& !options.worn.feet.setup.notuck;

				if (check) return ZIndices.lower_tucked_feet;
				return ZIndices.feet;
			},
		}),
		"feet_details": genlayer_clothing_detail('feet'),
		"feet_back_acc": genlayer_clothing_back_img_acc('feet'),
		"feet_back": genlayer_clothing_back_img('feet'),
		/***
		 *    ███████  ██████  ██      ██       ██████  ██     ██ ███████ ██████
		 *    ██      ██    ██ ██      ██      ██    ██ ██     ██ ██      ██   ██
		 *    █████   ██    ██ ██      ██      ██    ██ ██  █  ██ █████   ██████
		 *    ██      ██    ██ ██      ██      ██    ██ ██ ███ ██ ██      ██   ██
		 *    ██       ██████  ███████ ███████  ██████   ███ ███  ███████ ██   ██
		 */
		"follower_base": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.base}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.base;
			},
			z: ZIndices.head,
		},
		"follower_left_arm": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.left_arm}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.left_arm;
			},
			z: ZIndices.head + 1,
		},
		"follower_clothes_left_arm": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.clothes_left_arm}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.clothes_left_arm;
			},
			z: ZIndices.head + 4,
		},
		"follower_hair": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.hair}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.hair;
			},
			z: ZIndices.head + 6,
		},
		"follower_under_clothes": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.under_clothes}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.under_clothes;
			},
			z: ZIndices.head + 3,
		},
		"follower_clothes": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.clothes}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.clothes;
			},
			z: ZIndices.head + 5,
		},
		"follower_writing_right_cheek": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.writing_right_cheek}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.writing_right_cheek;
			},
			z: ZIndices.head + 2,
		},
		"follower_writing_chest": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.writing_chest}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.writing_chest;
			},
			z: ZIndices.head + 2,
		},
		"follower_writing_left_arm": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.writing_left_arm}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.writing_left_arm;
			},
			z: ZIndices.head + 2,
		},
		"follower_writing_right_arm": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.writing_right_arm}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.writing_right_arm;
			},
			z: ZIndices.head + 2,
		},
		"follower_writing_left_shoulder": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.writing_left_shoulder}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.writing_left_shoulder;
			},
			z: ZIndices.head + 2,
		},
		"follower_writing_right_shoulder": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.writing_right_shoulder}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.writing_right_shoulder;
			},
			z: ZIndices.head + 2,
		},
		"follower_writing_left_thigh": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.writing_left_thigh}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.writing_left_thigh;
			},
			z: ZIndices.head + 2,
		},
		"follower_writing_right_thigh": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.writing_right_thigh}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.writing_right_thigh;
			},
			z: ZIndices.head + 2,
		},
		"follower_writing_left_leg": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.writing_left_leg}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.writing_left_leg;
			},
			z: ZIndices.head + 2,
		},
		"follower_writing_right_leg": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.writing_right_leg}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.writing_right_leg;
			},
			z: ZIndices.head + 2,
		},
		"follower_writing_left_foot": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.writing_left_foot}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.writing_left_foot;
			},
			z: ZIndices.head + 2,
		},
		"follower_writing_right_foot": {
			animation: "idle",
			srcfn(options) {
				return `img/clothes/props/npc/${options.follower.name}/${options.follower.writing_right_foot}.png`;
			},
			showfn(options) {
				return !!options.follower && !!options.follower.writing_right_foot;
			},
			z: ZIndices.head + 2,
		},
		/**
		 *     ██████  █████  ███    ██ ██    ██  █████  ███████
		 *    ██      ██   ██ ████   ██ ██    ██ ██   ██ ██
		 *    ██      ███████ ██ ██  ██ ██    ██ ███████ ███████
		 *    ██      ██   ██ ██  ██ ██  ██  ██  ██   ██      ██
		 *     ██████ ██   ██ ██   ████   ████   ██   ██ ███████
		 *
		 *    ███████ ███████ ███████ ███████  ██████ ████████ ███████
		 *    ██      ██      ██      ██      ██         ██    ██
		 *    █████   █████   █████   █████   ██         ██    ███████
		 *    ██      ██      ██      ██      ██         ██         ██
		 *    ███████ ██      ██      ███████  ██████    ██    ███████
		 */

		"precipitation_back": {
			animationfn() {
				return Weather.precipitation === "snow" ? "snowBack" : "rain";
			},
			srcfn() {
				const type = Weather.precipitation;
				const intensity = normaliseFileName(Weather.name);
				return `img/misc/ambient/precipitation/${type}/${intensity}-back.png`;
			},
			showfn(options) {
				return !T.hideSidebarEffects && !!options.precipitation;
			},
			z: ZIndices.background,
		},
		"precipitation_front": {
			animationfn() {
				return Weather.precipitation === "snow" ? "snowFront" : "rain";
			},
			srcfn() {
				const type = Weather.precipitation;
				const intensity = normaliseFileName(Weather.name);
				return `img/misc/ambient/precipitation/${type}/${intensity}-front.png`;
			},
			showfn(options) {
				return !T.hideSidebarEffects && !!options.precipitation;
			},
			z: ZIndices.foreground,
		},
		"cold_breath": {
			animationfn() {
				return (V.arousal >= 6000 || V.pain >= 40) ? "playerBreathFast" : "playerBreath";
			},
			src: `img/misc/ambient/player-breath.png`,
			showfn(options) {
				return !T.hideSidebarEffects && !!options.temperature;
			},
			z: ZIndices.foreground,
		},
		"water_breath": {
			animationfn() {
				return (V.arousal >= 6000 || V.pain >= 40) ? "waterBreathFast" : "waterBreath";
			},
			src: `img/misc/ambient/water/breath.png`,
			showfn(options) {
				return !T.hideSidebarEffects && !!options.water;
			},
			z: ZIndices.foreground,
		},
		"water_back": {
			animation: "waterBack",
			src: `img/misc/ambient/water/back.png`,
			showfn(options) {
				return !T.hideSidebarEffects && !!options.water;
			},
			z: ZIndices.background,
		},
		"water_front": {
			animation: "waterFront",
			src: `img/misc/ambient/water/front.png`,
			showfn(options) {
				return !T.hideSidebarEffects && !!options.water;
			},
			z: ZIndices.foreground,
		},
		"fire_back": {
			animationfn() {
				const intensity = V.alexFarm.assault.fight ? 2 : T.tempEffects?.fire || V.fire;
				return `fireBack${intensity}`;
			},
			srcfn() {
				const intensity = V.alexFarm.assault.fight ? 2 : T.tempEffects?.fire || V.fire;
				return `img/misc/ambient/fire/back-${intensity}.png`;
			},
			showfn(options) {
				return !T.hideSidebarEffects && !!options.fire;
			},
			z: ZIndices.background,
		},
		"fire_front": {
			animation: "fireFront",
			src: `img/misc/ambient/fire/front.png`,
			showfn(options) {
				return !T.hideSidebarEffects && (!!options.fire || !!options.fireFront);
			},
			z: ZIndices.foreground,
		},
		"petals_back": {
			animationfn() {
				const direction = T.tempEffects?.petals === "reverse" ? "Floating" : "Falling";
				return `petals${direction}`;
			},
			srcfn(options) {
				return `img/misc/ambient/petals/back-${options.petalColour}.png`;
			},
			showfn(options) {
				return !T.hideSidebarEffects && !!options.petals;
			},
			z: ZIndices.background,
		},
		"petals_front": {
			animationfn() {
				const direction = T.tempEffects?.petals === "reverse" ? "Floating" : "Falling";
				return `petals${direction}`;
			},
			srcfn(options) {
				return `img/misc/ambient/petals/front-${options.petalColour}.png`;
			},
			showfn(options) {
				return !T.hideSidebarEffects && !!options.petals;
			},
			z: ZIndices.foreground,
		},
		"vines": {
			animation: "idle",
			z: ZIndices.upper,
			showfn(options) {
				return !!options.vines;
			},
			src: `img/clothes/feet/vines/full-body.png`,
		},
		"prop": genlayer_prop(),
		"prop_acc": genlayer_prop_acc(),
		"prop_underarm": genlayer_prop({
			showfn(options) {
				return !!options.prop.show && !!options.prop.overUnderSplit;
			},
			srcfn(options) {
				return `img/clothes/props/${options.prop.folder}/${options.prop.name}-underarm.png`
			},
			zfn(options) {
				return options.zupperright - 1;
			},
		}),
		"prop_underarm_acc": genlayer_prop_acc({
			showfn(options) {
				return !!options.prop.show && !!options.prop.overUnderAccSplit;
			},
			srcfn(options) {
				return `img/clothes/props/${options.prop.folder}/${options.prop.name}-underarm-acc.png`
			},
			zfn(options) {
				return options.zupperright - 1;
			},
		}),
		"wraithFlash": {
			animation: "wraithFlash",
			showfn(options) {
				if (!options.wraithFlash || !Time.isBloodMoon() || V.combat || V.statFreeze) return false;
				// V.daily.ivoryWraith.flashedOnSidebar is reused by the accent animation to make sure they always run together.
				if (V.daily.ivoryWraith.flashedOnSidebar) return false;
				if (random(1, 70) === 1) {
					V.daily.ivoryWraith.flashedOnSidebar = true;
					return true;
				}
				return false;
			},
			srcfn() {
				const hasBlueEyes = !["haunt", "despair"].includes(V.ivoryWraith.state);
				return hasBlueEyes ? "img/misc/ambient/wraith/wraith-flash-blue.png" : "img/misc/ambient/wraith/wraith-flash-red.png";
			},
			scale: false,
			width: 256,
			height: 256,
			dy: 0,
			z: ZIndices.background,
		},
		"wraithFlashAccent": {
			animation: "wraithFlashAccent",
			showfn(options) {
				if (!options.wraithFlash || !Time.isBloodMoon() || V.combat|| V.statFreeze) return false;
				const hasBlueEyes = !["haunt", "despair"].includes(V.ivoryWraith.state);
				return !hasBlueEyes && V.daily.ivoryWraith.flashedOnSidebar;
			},
			srcfn() {
				const hasBlueEyes = !["haunt", "despair"].includes(V.ivoryWraith.state);
				return hasBlueEyes ? "img/misc/ambient/wraith/wraith-flash-blue.png" : "img/misc/ambient/wraith/wraith-flash-red.png";
			},
			scale: false,
			width: 256,
			height: 256,
			dy: 0,
			z: ZIndices.background,
		},
		"wraithMirror": {
			animation: "wraithMirrorFade",
			showfn() {
				return !!T.wraithMirror;
			},
			srcfn() {
				const hasBlueEyes = !["haunt", "despair"].includes(V.ivoryWraith.state);
				return hasBlueEyes ? "img/misc/ambient/wraith/wraith-flash-blue.png" : "img/misc/ambient/wraith/wraith-flash-red.png";
			},
			scale: false,
			width: 256,
			height: 256,
			dy: 0,
			z: ZIndices.background,
		},

		// new layer template
		/*
		"": {
			srcfn(options) {
				return ""
			},
			z: ZIndices.,
			animation: "idle"
		},
		*/
	}
}

// Utility functions
// Generate filters for colour-by-name properties
/**
 * For colour name, lookup its canvas filter and merge with sprite prefilter.
 *
 * @param {object} options
 * @param {object} dict map in setup.colours to lookup in
 * @param {string} key colour name
 * @param {string} debugName used when reporting errors
 * @param {string} customFilterName key in options.filters
 * @param {string} prefilterName name of prefilter to apply
 * @returns {CompositeLayerParams}
 */
function lookupColour(options, dict, key, debugName, customFilterName, prefilterName) {
	let filter;
	if (key === "custom") {
		filter = clone(options.filters[customFilterName]);
		if (!filter) {
			console.error(`custom ${debugName} 색상이 설정되지 않았습니다`);
			return {};
		}
	} else {
		const record = dict[key];
		if (!record) {
			console.error(`알 수 없는 ${debugName} 색상: ${key}`);
			return {};
		}
		filter = clone(record.canvasfilter);
	}

	if (prefilterName && !options[`${debugName}_custom`]) {
		Renderer.mergeLayerData(
			filter,
			setup.colours.sprite_prefilters[prefilterName],
			true
		);
	}
	return filter;
}

/**
 * Clamp a two-tone hair style to one that actually has a gradient prototype.
 *
 * The normal two-tone dye keeps its style in $twoToneStyle and renders through createHairColourGradient().
 * The "special vanilla two-tone" (highlights) dye is a completely separate overlay-art path and deliberately has NO entry in setup.colours.hairgradients_prototypes.
 * $twoToneStyle is a single variable shared by both hair parts, and the sides and fringe prototype sets offer the same styles, so validating against either one is enough.
 *
 * @param {string} style Candidate style.
 * @returns {string} style when it is a real gradient style, otherwise a safe fallback.
 */
function vanillaTwoToneStyle(style) {
	const prototypes = setup.colours.hairgradients_prototypes?.sides;
	if (!prototypes) return style;
	if (prototypes[style]) return style;
	/* Keep the player's last valid pick rather than silently jumping them to a different look. */
	if (prototypes[V.twoToneStyle]) return V.twoToneStyle;
	return "low-ombre";
}
window.vanillaTwoToneStyle = vanillaTwoToneStyle;

function moddedTwoToneStyle(style) {
	return Object.values(setup.dhmod.moddedGradients).includes(style) ? style : "modded-split";
}
window.moddedTwoToneStyle = moddedTwoToneStyle;

function createHairColourGradient(hairPart, gradient, hairType, hairLength, prefilterName) {
	const moddedPattern = Renderer.createModdedHairPatternFilter(gradient.style, gradient.colours, prefilterName);
	if (moddedPattern) return moddedPattern;

	const filterPrototypeLibrary = setup.colours.hairgradients_prototypes[hairPart][gradient.style];
	const filterPrototype = filterPrototypeLibrary[hairType] || filterPrototypeLibrary.all;
	const filter = {
		blend: clone(filterPrototype),
		brightness: {
			gradient: filterPrototype.gradient,
			values: filterPrototype.values,
			adjustments: [[], []]
		},
		blendMode: "hard-light"
	};

	for (const colorIndex in filter.blend.colors) {
		const colourRecord = setup.colours.hair_map[gradient.colours[colorIndex]];
		if (!colourRecord) {
			console.error("unknown hair gradient colour:", gradient.colours[colorIndex], "part:", hairPart);
		}
		filter.brightness.adjustments[colorIndex][0] = filter.blend.lengthFunctions[0](hairLength, filter.blend.colors[colorIndex][0]);
		filter.brightness.adjustments[colorIndex][1] = (colourRecord && colourRecord.canvasfilter.brightness) || 0;

		filter.blend.colors[colorIndex][0] = filter.blend.lengthFunctions[0](hairLength, filter.blend.colors[colorIndex][0]);
		if (colourRecord) {
			filter.blend.colors[colorIndex][1] = colourRecord.canvasfilter.blend;
		}
	}

	Renderer.mergeLayerData(filter, setup.colours.sprite_prefilters[prefilterName], true);
	return filter;
}

/**
 * Z-index for a held item. While a raised hood or headwear with coversHandheld is worn, the item is drawn above it so it isn't hidden.
 *
 * @param options
 * @param zIndex
 */
function handheldZIndex(options, zIndex) {
	const z = ZIndices[zIndex || "handheld"];
	const head = options.worn.head.setup;
	const hoodUp = head.hood && !(options.hood_down && head.outfitSecondary !== undefined);
	return hoodUp || head.coversHandheld ? Math.max(z, ZIndices.handheld_over_headwear) : z;
}

function isPartEnabled(type) {
	/* TODO: Enable this check and fix cases that have fallen prey to this design flaw of returning true for undefined.
		It is better to catch potential errors and ensure a standard is kept. */
	/* Check for undefined in case the object given was a typo. 06/10/22 Sneaky incident :trolldispair: */
	if (typeof type !== "string") {
		if (V.debug || V.options.debugdisable === "f") {
			Errors.report("isPartEnabled에 예상하지 못한 값이 전달되었습니다.", type);
		}
		// return false;
	};
	return type !== "disabled" && type !== "hidden";
}
window.isPartEnabled = isPartEnabled;

/**
 *
 * @param {TransformationKeys} type
 * @param {TransformationParts} part
 * @returns {boolean}
 */
function isTransformationPartEnabled(type, part) {
	const transformations = V.transformationParts;
	if (transformations == null) {
		return false;
	}
	/** @type {AngelTransformationParts=} */
	const transformation = transformations[type];
	if (transformation == null) {
		return false;
	}
	/** @type {string=} */
	const item = transformation[part];
	if (typeof item !== "string") {
		return false;
	};
	return item !== "disabled" && item !== "hidden";
}
window.isTransformationPartEnabled = isTransformationPartEnabled;

function isChimeraEnabled(type, part) {
	if (typeof V.chimera !== 'object') {
		/* No need to post errors for $chimera, only user inputs (type&part) */
		return false;
	}
	if (typeof V.chimera[type] !== 'object') {
		return false;
	}
	if (V.chimera[type][part] == null) {
		return false;
	}
	return !!V.chimera[type][part];
}
window.isChimeraEnabled = isChimeraEnabled;

function getWritingImgPath(area_name, writing) {
	if (writing.type === "text") {
		if (writing.sprites && writing.sprites.length > 0 && writing.sprites.includes(area_name)) {
			return `img/bodywriting/text/${writing.key.replace(/_/g,"-")}/${area_name.replace(/_/g,"-")}.png`;
		}
		return `img/bodywriting/text/default/${area_name.replace(/_/g,"-")}.png`;
	}
	if (writing.type === "object") return `img/bodywriting/${writing.writing.replace(/_/g,"-")}/${area_name.replace(/_/g,"-")}.png`;
	return '';
}

function getWritingImgPathArrow(area_name, writing) {
	if (writing.type === "text") {
		if (writing.sprites && writing.sprites.length > 0 && writing.sprites.includes(area_name)) {
			return `img/bodywriting/text/${writing.key.replace(/_/g,"-")}/${area_name.replace(/_/g,"-")}.png`;
		}
		return `img/bodywriting/text/default/${area_name.replace(/_/g,"-")}${writing.arrow ? "-arrow" : ""}.png`;
	}
	if (writing.type === "object") return `img/bodywriting/${writing.writing.replace(/_/g,"-")}/${area_name.replace(/_/g,"-")}.png`;
	return '';
}

function generateClothingFilter(options, slot, item) {
	const filter = (item.setup.colour_sidebar) ? lookupColour(
		options,
		setup.colours.clothes_map,
		item.colour,
		slot + " clothing",
		`worn_${slot}_custom`,
		item.setup.prefilter
	) : Renderer.emptyLayerFilter();

	return filter;
}
window.generateClothingFilter = generateClothingFilter;

function generateClothingAccFilter(options, slot, item) {
	const filter = (item.setup.accessory_colour_sidebar) ? lookupColour(
		options,
		setup.colours.clothes_map,
		item.accColour,
		slot + " accessory",
		`worn_${slot}_acc_custom`,
		item.setup.prefilter
	) : Renderer.emptyLayerFilter();

	return filter;
}
window.generateClothingAccFilter = generateClothingAccFilter;

// Layer generating functions.
function filterFnArm(state, slot, options) {
	const altFilterSwap = !options.alt_override
	&& options.worn[slot].setup.altposition !== undefined
	&& options.worn[slot].alt === 'alt'
	&& options.worn[slot].setup.altdisabled.includes('filter');
	switch (state) {
		case undefined:
		case "":
		case "primary":
			return altFilterSwap ? [`worn_${slot}_acc`] : [`worn_${slot}`];
		case 1:
		case "secondary":
			return altFilterSwap ? [`worn_${slot}`] : [`worn_${slot}_acc`];
		case "pattern":
			switch (options.worn[slot].setup.pattern_layer) {
				case "tertiary":
					return [];
				case "secondary":
					return [`worn_${slot}_acc`]
				default:
					return [`worn_${slot}`]
			}
		default:
			return [];
	}
}

function genlayer_prop(overrideOptions) {
	return Object.assign({
		animationfn(options) {
			return options.prop.animation;
		},
		filtersfn(options) {
			if (options.prop.colour === "hair") return ["hair"];
			return ["prop"];
		},
		showfn(options) {
			return !!options.prop.show;
		},
		srcfn(options) {
			return `img/clothes/props/${options.prop.folder}/${options.prop.name}.png`
		},
		zfn(options) {
			return ZIndices[options.prop.zIndex];
		},
	}, overrideOptions);
}

function genlayer_prop_acc(overrideOptions) {
	return genlayer_prop(Object.assign({
		filtersfn(options) {
			if (options.prop.accColour === "hair") return ["hair"];
			return ["prop_acc"];
		},
		showfn(options) {
			return !!options.prop.show && !!options.prop.hasAccessory;
		},
		srcfn(options) {
			return `img/clothes/props/${options.prop.folder}/${options.prop.name}-acc.png`
		},
	}, overrideOptions));
}


function genlayer_clothing_basic(slot, overrideOptions) {
	return Object.assign({
		animation: "idle",
		alphafn(options) {
			return options.worn[slot].alpha;
		},
		wornfn(options) {
			return {
				slot,
				integrity: options.worn[slot].integrity,
				alt: options.worn[slot].alt,
				index: options.worn[slot].setup.index
			}
		},
	}, overrideOptions);
}

function genlayer_clothing_main(slot, overrideOptions) {
	return genlayer_clothing_basic(slot, Object.assign({
		z: ZIndices[slot],
		filtersfn(options) {
			const altFilterSwap = !options.alt_override
				&& options.worn[slot].setup.altposition !== undefined
				&& options.worn[slot].alt === 'alt'
				&& options.worn[slot].setup.altdisabled.includes('filter');
			return altFilterSwap ? [`worn_${slot}_acc`] : [`worn_${slot}`];
		},

		showfn(options) {
			return options.show_clothes
				&& options.worn[slot].index > 0
				&& options.worn[slot].setup.mainImage !== 0;
		},
		srcfn(options) {
			const setup = options.worn[slot].setup;
			if (setup.sharedImage) return setup.sharedImage;
			const folder = clothesImgFolder(slot, options.worn[slot].setup);

			const isHoodDown = options.hood_down
				&& setup.hoodposition !== undefined
				&& setup.outfitPrimary.head !== undefined;
			const isAltPosition = !options.alt_override && setup.altposition !== undefined
				&& options.worn[slot].alt === "alt"
				&& !setup.altdisabled.includes("full");

			const pattern = options.worn[slot].pattern && !["secondary", "tertiary"].includes(options.worn[slot].setup.pattern_layer) ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';

			let end = isAltPosition ? '-alt' : '';

			end = isHoodDown ? `${end}-down` : end;

			return `img/clothes/${folder}/${setup.variable}/${options.worn[slot].integrity}${pattern}${end}.png`;
		},
		masksrcfn(options) {
			if (options.worn.over_upper.setup.name === "kaiju costume" && !slot.startsWith("over_"))
				return `img/clothes/over-upper/kaiju/mask.png`;
		},
	}, overrideOptions));
}

function genlayer_clothing_fitted_left(slot, overrideOptions) {
	return genlayer_clothing_main(slot, Object.assign({
		showfn(options) {
			const checks = options.show_clothes
				&& options.worn[slot].index > 0
				&& options.worn[slot].setup.mainImage !== 0
				&& ((options.worn[slot].setup.formfitting === 1 && ["curvy", "slender", "andro"].includes(options.body_type)) || (options.body_type === "soft" && ((V.bellyTucked && ["under_lower", "lower"].includes(slot)) || V.worn[slot].setup.one_piece)))
				&& !between(options.belly, 8, 24);
			return checks;
		},
	}, overrideOptions));
}

function genlayer_clothing_fitted_right(slot, overrideOptions) {
	return genlayer_clothing_main(slot, Object.assign({
		showfn(options) {
			const checks = options.show_clothes
				&& options.worn[slot].index > 0
				&& options.worn[slot].setup.mainImage !== 0
				&& ((options.worn[slot].setup.formfitting === 1 && options.body_type == "curvy") || (options.body_type === "soft" && ((V.bellyTucked && ["under_lower", "lower"].includes(slot)) || V.worn[slot].setup.one_piece)))
				&& !between(options.belly, 8, 24);
			return checks;
		},
	}, overrideOptions));
}

function genlayer_clothing_fitted_left_acc(slot, overrideOptions) {
	return genlayer_clothing_accessory(slot, Object.assign({
		showfn(options) {
			const checks = options.worn[slot].index > 0
				&& options.worn[slot].setup.accImage !== 0
				&& options.worn[slot].setup.accessory === 1
				&& ((options.worn[slot].setup.formfitting === 1 && ["curvy", "slender", "andro"].includes(options.body_type)) || (options.body_type === "soft" && (V.bellyTucked || V.worn[slot].setup.one_piece)))
				&& !(options.worn[slot].setup.formfittingDisabled ?? []).includes("acc")
				&& !between(options.belly, 8, 24);
			return checks;
		},

		srcfn(options) {
			const setup = options.worn[slot].setup;

			const isHoodDown = options.hood_down
				&& setup.hoodposition !== undefined
				&& setup.outfitPrimary.head !== undefined;
			const isAltPosition = !options.alt_override
				&& setup.altposition !== undefined
				&& options.worn[slot].alt === "alt"
				&& !setup.altdisabled.includes("acc");

			const integrity = setup.accessory_integrity_img ? `-${options.worn[slot].integrity}` : '';
			const pattern = options.worn[slot].pattern && options.worn[slot].setup.pattern_layer === "secondary" ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';

			let end = isAltPosition ? '-alt' : '';

			end = isHoodDown ? `${end}-down` : end;

			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			return `img/clothes/${folder}/${setup.variable}/acc${integrity}${pattern}${end}.png`;
		},
	}, overrideOptions));
}

function genlayer_clothing_fitted_right_acc(slot, overrideOptions) {
	return genlayer_clothing_accessory(slot, Object.assign({
		showfn(options) {
			const checks = options.worn[slot].index > 0
				&& options.worn[slot].setup.accImage !== 0
				&& options.worn[slot].setup.accessory === 1
				&& ((options.worn[slot].setup.formfitting === 1 && options.body_type == "curvy") || (options.body_type === "soft" && (V.bellyTucked || V.worn[slot].setup.one_piece)))
				&& !(options.worn[slot].setup.formfittingDisabled ?? []).includes("acc")
				&& !between(options.belly, 8, 24);
			return checks;
		},

		srcfn(options) {
			const setup = options.worn[slot].setup;

			const isHoodDown = options.hood_down
				&& setup.hoodposition !== undefined
				&& setup.outfitPrimary.head !== undefined;
			const isAltPosition = !options.alt_override
				&& setup.altposition !== undefined
				&& options.worn[slot].alt === "alt"
				&& !setup.altdisabled.includes("acc");

			const integrity = setup.accessory_integrity_img ? `-${options.worn[slot].integrity}` : '';
			const pattern = options.worn[slot].pattern && options.worn[slot].setup.pattern_layer === "secondary" ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';

			let end = isAltPosition ? '-alt' : '';

			end = isHoodDown ? `${end}-down` : end;

			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			return `img/clothes/${folder}/${setup.variable}/acc${integrity}${pattern}${end}.png`;
		},
	}, overrideOptions));
}

function genlayer_clothing_accessory(slot, overrideOptions) {
	return genlayer_clothing_main(slot, Object.assign({
		filtersfn(options) {
			const altFilterSwap = !options.alt_override
				&& options.worn[slot].setup.altposition !== undefined
				&& options.worn[slot].alt === 'alt'
				&& options.worn[slot].setup.altdisabled.includes('filter');
			return altFilterSwap ? [`worn_${slot}`] : [`worn_${slot}_acc`];
		},
		showfn(options) {
			return options.show_clothes
				&& options.worn[slot].index > 0
				&& options.worn[slot].setup.accImage !== 0
				&& options.worn[slot].setup.accessory === 1;
		},
		srcfn(options) {
			const setup = options.worn[slot].setup;

			const isHoodDown = options.hood_down
				&& setup.hoodposition !== undefined
				&& setup.outfitPrimary.head !== undefined;
			const isAltPosition = !options.alt_override
				&& setup.altposition !== undefined
				&& options.worn[slot].alt === "alt"
				&& !setup.altdisabled.includes("acc");

			const integrity = setup.accessory_integrity_img ? `-${options.worn[slot].integrity}` : '';
			const pattern = options.worn[slot].pattern && options.worn[slot].setup.pattern_layer === "secondary" ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';

			let end = isAltPosition ? '-alt' : '';

			end = isHoodDown ? `${end}-down` : end;

			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			return `img/clothes/${folder}/${setup.variable}/acc${integrity}${pattern}${end}.png`;
		},
		masksrcfn(options) {
				if (options.worn.over_upper.setup.name === "kaiju costume")
					return `img/clothes/over-upper/kaiju/mask.png`;
		},
	}, overrideOptions));
}

function genlayer_clothing_detail(slot, overrideOptions) {
	return genlayer_clothing_basic(slot, Object.assign({
		z: ZIndices[slot],

		showfn(options) {
			return options.show_clothes
				&& options.worn[slot].index > 0
				&& !!options.worn[slot].pattern
				&& options.worn[slot].setup.pattern_layer === "tertiary"
				&& options.worn[slot].setup.mainImage !== 0;
		},
		srcfn(options) {
			const setup = options.worn[slot].setup;
			const isAltPosition = !options.alt_override && setup.altposition !== undefined
				&& options.worn[slot].alt === "alt"
				&& !setup.altdisabled.includes("full");

			const integrity = options.worn[slot].integrity;
			const pattern = options.worn[slot].pattern && setup.pattern_integrity===1 ? options.worn[slot].pattern?.replace(/ /g,"-") + '-' + integrity : (options.worn[slot].pattern ? options.worn[slot].pattern?.replace(/ /g,"-") : '');
			const end = isAltPosition ? '-alt' : '';
			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			return `img/clothes/${folder}/${setup.variable}/${pattern}${end}.png`;
		},
		masksrcfn(options) {
			if (options.worn.over_upper.setup.name === "kaiju costume" && !slot.startsWith("over_"))
				return `img/clothes/over-upper/kaiju/mask.png`;
		},
	}, overrideOptions));
}

function genlayer_clothing_breasts_detail(slot, overrideOptions) {
	return genlayer_clothing_detail(slot, Object.assign({
		showfn(options) {
				let breastImg = options.worn[slot].setup.breast_acc_img;
				if (typeof breastImg === 'object' && breastImg[options.breast_size] != null) breastImg = 1;
				return options.show_clothes && options.worn[slot].index > 0 && breastImg === 1 && !!options.worn[slot].pattern && !!options.worn[slot].setup.breast_pattern;
			},
		srcfn(options) {
			const breastImg = options.worn[slot].setup.breast_img;
			const breastAccImg = options.worn[slot].setup.breast_acc_img;
			let breastSize;
			if (typeof breastAccImg === 'object') breastSize = breastAccImg[options.breast_size];
			else if (breastAccImg === 1) breastSize = Math.min(options.breast_size, 6);
			else if (typeof breastImg === 'object') breastSize = breastImg[options.breast_size];
			else breastSize = Math.min(options.breast_size, 6);
			if (breastSize == null) return null;

			const pattern = options.worn[slot].pattern ? options.worn[slot].pattern?.replace(/ /g,"-") : '';
			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			return`img/clothes/${folder}/${options.worn[slot].setup.variable}/${breastSize}-${pattern}.png`;
		},
		masksrcfn(options) {
			if (options.worn.over_upper.setup.name === "kaiju costume" && !slot.startsWith("over_"))
				return `img/clothes/over-upper/kaiju/mask.png`;
		},
	}, overrideOptions));
}

function genlayer_clothing_breasts(slot, overrideOptions) {
	return genlayer_clothing_main(slot, Object.assign({
		masksrcfn(options) {
			if (slot === "upper" && options.shirt_mask_breasts_src) return options.shirt_mask_breasts_src;

			const variable = options.worn[slot].setup.variable;
			const integrity = options.worn[slot].integrity;
			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			if (options.worn[slot].setup.mask_img === 1 && options.worn[slot].setup.breast_mask_img !== 0) return `img/clothes/${folder}/${variable}/mask-${integrity}.png`;
			return null;
		},
		showfn(options) {
			let breastImg = options.worn[slot].setup.breast_img;
			if (typeof breastImg === 'object' && breastImg[options.breast_size] != null) breastImg = 1;
			// Ray supplies a torso sprite for every size, including the flat-chest slots omitted by stock art.
			if (typeof breastImg === 'object' && window.modUtils?.getAnyModByNameNoAlias("Ray Art Mod(for DoLP)")) breastImg = 1;
			return options.show_clothes && options.worn[slot].index > 0 && breastImg === 1;
		},

		srcfn(options) {
			const setup = options.worn[slot].setup;
			const breastImg = setup.breast_img;

			const isAltPosition = !options.alt_override
				&& setup.altposition !== undefined
				&& options.worn[slot].alt === "alt"
				&& !setup.altdisabled.includes("breasts");

			const breastSize = typeof breastImg === 'object' ? breastImg[options.breast_size] : Math.min(options.breast_size, 6);
			const pattern = options.worn[slot].pattern && !["tertiary", "secondary"].includes(options.worn[slot].setup.pattern_layer) ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';
			const end = isAltPosition ? '-alt' : '';
			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			return `img/clothes/${folder}/${setup.variable}/${breastSize}${pattern}${end}.png`;
		},
	}, overrideOptions));
}

function genlayer_clothing_belly(slot, overrideOptions) {
	return genlayer_clothing_main(slot, Object.assign({
		z: ZIndices.bellyClothes,
		showfn(options) {
			const commonChecks = !!options.belly_mask_src
				&& options.show_clothes
				&& options.worn[slot].index > 0
				&& options.worn[slot].setup.mainImage !== 0;

			if (slot.includes("lower")) return commonChecks && !options.belly_hides_lower;
			if (slot == "under_upper") return commonChecks;
			return commonChecks && !options.shirt_mask_clip_src;
		},
		dxfn(options) {
			if (options.belly >= 24) return 10;
			if (options.belly >= 23) return 8;
			if (options.belly >= 22) return 6;
			if (options.belly >= 19) return 4;
			if (options.belly >= 15) return 2;
			return 0;
		},

		srcfn(options) {
			const setup = options.worn[slot].setup;

			const isAltPosition = !options.alt_override
				&& setup.altposition !== undefined
				&& options.worn[slot].alt === "alt"
				&& !setup.altdisabled.includes("full");

			const integrity = options.worn[slot].integrity;
			const end = isAltPosition ? '-alt' : '';
			const pattern = options.worn[slot].pattern && !["tertiary", "secondary"].includes(options.worn[slot].setup.pattern_layer) ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';
			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			return `img/clothes/${folder}/${setup.variable}/${integrity}${pattern}${end}.png`;
		},
	}, overrideOptions));
}

function genlayer_clothing_belly_2(slot, overrideOptions) {
	return genlayer_clothing_belly(slot, Object.assign({
		dxfn(options) {
			if (options.belly >= 22) return 6;
			if (options.belly >= 19) return 4;
			if (options.belly >= 15) return 2;
			return 0;
		},
	}, overrideOptions));
}

function genlayer_clothing_belly_split(slot, overrideOptions) {
	return genlayer_clothing_belly(slot, Object.assign({
		showfn(options) {
			return !!options.shirt_mask_clip_src
				&& options.show_clothes
				&& options.worn[slot].index > 0
				&& options.worn[slot].setup.mainImage !== 0;
		},
		dxfn(options) {
			if (options.shirt_move_right_src) return -2;
		},
	}, overrideOptions));
}

function genlayer_clothing_belly_split_acc(slot, overrideOptions) {

	return genlayer_clothing_belly(slot, Object.assign({
		filters: [`worn_${slot}_acc`],

		showfn(options) {
			return !!options.shirt_mask_clip_src
				&& options.show_clothes
				&& options.worn[slot].index > 0
				&& options.worn[slot].setup.accessory === 1
				&& options.worn[slot].setup.mainImage !== 0;
		},
		dxfn(options) {
			if (options.shirt_move_right_src) return -2;
		},

		srcfn(options) {
			const setup = options.worn[slot].setup;

			const isHoodDown = options.hood_down
				&& setup.hoodposition !== undefined
				&& setup.outfitPrimary.head !== undefined;
			const isAltPosition = !options.alt_override
				&& setup.altposition !== undefined
				&& options.worn[slot].alt === "alt"
				&& !setup.altdisabled.includes("acc");

			const integrity = setup.accessory_integrity_img ? `-${options.worn[slot].integrity}` : '';
			const pattern = options.worn[slot].pattern && options.worn[slot].setup.pattern_layer === "secondary" ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';
			let end = isAltPosition ? '-alt' : '';

			end = isHoodDown ? `${end}-down` : end;

			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			return `img/clothes/${folder}/${setup.variable}/acc${integrity}${pattern}${end}.png`;
		},
	}, overrideOptions));
}

function genlayer_clothing_belly_shadow(slot, overrideOptions) {
	return genlayer_clothing_main(slot, Object.assign({
		z: ZIndices.bellyClothesShadow,
		srcfn(options) {
			const pattern = options.worn[slot].pattern && !["tertiary", "secondary"].includes(options.worn[slot].setup.pattern_layer) ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';
			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			return `img/clothes/${folder}/${options.worn[slot].setup.variable}/${options.worn[slot].integrity}${pattern}.png`
		},
		showfn(options) {
			return (options.belly > 7 || (options.body_type === "soft" && !options.worn[slot].setup.outfitSecondary))
				&& options.show_clothes
				&& options.worn[slot].index > 0
				&& options.worn[slot].setup.mainImage !== 0;
		},
		brightnessfn(options) {
			const maskArr = slot === "lower" ? options.lowerShadowMask
				: slot === "under_lower" && !playerHasStrapon() ? options.underLowerShadowMask
				: null;
			const hasMask = Array.isArray(maskArr) && maskArr.some(Boolean);
			if (!hasMask) return 0;
			return between(options.belly, 8, 24) ? -0.25 : options.body_type === "soft" ? -0.4 : 0;
		},
		masksrcfn(options) {
			const maskArr = slot === "lower" ? options.lowerShadowMask
				: slot === "under_lower" && !playerHasStrapon() ? options.underLowerShadowMask
				: [];
			return (maskArr || []).filter(Boolean);
		}
	}, overrideOptions));
}

function genlayer_clothing_belly_acc(slot, overrideOptions) {
	return genlayer_clothing_accessory(slot, Object.assign({
		z: ZIndices[slot],

		showfn(options) {
			const commonChecks = !!options.belly_mask_src
				&& options.worn[slot].index > 0
				&& options.worn[slot].setup.accessory === 1
				&& options.worn[slot].setup.mainImage !== 0
				&& options.show_clothes;

			if (slot.includes("lower")) return commonChecks && !options.belly_hides_lower;
			if (slot.includes("upper")) return commonChecks
				&& options.worn.upper.setup.pregType != "min"
				&& !options.shirt_mask_clip_src;
			return commonChecks;
		},
		srcfn(options) {
			const setup = options.worn[slot].setup;

			const isHoodDown = options.hood_down
				&& setup.hoodposition !== undefined
				&& setup.outfitPrimary.head !== undefined;
			const isAltPosition = !options.alt_override
				&& setup.altposition !== undefined
				&& options.worn[slot].alt === "alt"
				&& !setup.altdisabled.includes("acc");

			const integrity = setup.accessory_integrity_img ? `-${options.worn[slot].integrity}` : '';
			const pattern = options.worn[slot].pattern && options.worn[slot].setup.pattern_layer === "secondary" ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';
			let end = isAltPosition ? '-alt' : '';

			end = isHoodDown ? `${end}-down` : end;

			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			return `img/clothes/${folder}/${setup.variable}/acc${integrity}${pattern}${end}.png`;
		},
		dxfn(options) {
			if (options.belly >= 24) return 10;
			if (options.belly >= 23) return 8;
			if (options.belly >= 22) return 6;
			if (options.belly >= 19) return 4;
			if (options.belly >= 15) return 2;
			return 0;
		},
	}, overrideOptions));
}

function genlayer_clothing_breasts_acc(slot, overrideOptions) {
	return genlayer_clothing_accessory(slot, Object.assign({
		filters: [`worn_${slot}_acc`],

		srcfn(options) {
			const setup = options.worn[slot].setup;
			const breastImg = setup.breast_img;

			const isAltPosition = !options.alt_override
				&& setup.altposition !== undefined
				&& options.worn[slot].alt === "alt"
				&& !setup.altdisabled.includes("breasts")
				&& !setup.altdisabled.includes("breasts_acc")
				&& setup.breast_acc_alt === 1;

			const breastAccImg = options.worn[slot].setup.breast_acc_img;
			const breastSize = typeof breastAccImg === 'object' ? breastAccImg[options.breast_size] : typeof breastImg === 'object' ? breastImg[options.breast_size] : Math.min(options.breast_size, 6);

			const pattern = options.worn[slot].pattern && !["tertiary", "secondary"].includes(options.worn[slot].setup.pattern_layer) ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';
			const pattern_name = options.worn[slot].pattern && !["tertiary", "primary"].includes(options.worn[slot].setup.pattern_layer) ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';
			const end = isAltPosition ? '-alt' : '';
			const folder = normaliseFileName(slot);
			
			return `img/clothes/${folder}/${setup.variable}/${breastSize}${pattern}-acc${pattern_name}${end}.png`;
		},
		showfn(options) {
			const breastAccImg = options.worn[slot].setup.breast_acc_img;
			const breastImg = options.worn[slot].setup.breast_img;
			let breastAcc = 0;

			if (breastAccImg === 1 && typeof breastImg === 'object' && breastImg[options.breast_size] != null)
				breastAcc = 1;
			else if (typeof breastAccImg === 'object' && options.worn[slot].setup.breast_acc_img[options.breast_size] != null)
				breastAcc = 1;
			if ((breastAccImg === 1 || typeof breastAccImg === 'object') && window.modUtils?.getAnyModByNameNoAlias("Ray Art Mod(for DoLP)"))
				breastAcc = 1;

			return options.show_clothes
				&& options.worn[slot].index > 0
				&& breastAcc === 1
		},
	}, overrideOptions));
}

/**
 * Builds the eight carry layers for handheld items or bags.
 *
 * @param {string} slot "handheld" or "bag"
 */
function genlayers_carried(slot) {
	// A held item passes in front of a bag hanging from the shoulder.
	const zBase = slot === "handheld" ? ZIndices.handheld : ZIndices.handheld - 0.05;
	const carriedZIndex = (options, zIndex) => (slot === "handheld" ? handheldZIndex(options, zIndex) : zIndex ? ZIndices[zIndex] : zBase);
	return {
	[`${slot}_right`]: genlayer_clothing_main(slot, {
		srcfn(options) {
			if (options.worn[slot].setup.sharedImage) return options.worn[slot].setup.sharedImage;

			const pattern = options.worn[slot].pattern && !["tertiary", "secondary"].includes(options.worn[slot].setup.pattern_layer) ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';

			const arm = slot === "bag" ? (options.worn[slot].setup.holdPosition === "right_cover" || options.arm_right === "cover" ? "cover" : "hold") : options.arm_right;
			return `img/clothes/${clothesImgFolder(slot, options.worn[slot].setup)}/${options.worn[slot].setup.variable}/right-${arm}${pattern}.png`;
		},
		showfn(options) {
			if (options.worn[slot].index <= 0 || !options.show_clothes || options.hide_all || options.arm_right === "none" || (options.prop && options.prop.armPosition !== "handsfree")) return false;

			if (options.arm_right === "cover") return options.worn[slot].setup.coverImage !== 0;
			return true;
		},
		zfn(options) {
			const setup = options.worn[slot].setup;
			if (setup.zIndex) return carriedZIndex(options, setup.zIndex);
			if (options.arm_right === "cover") return ZIndices.arms_cover;
			return carriedZIndex(options, options.worn[slot].setup.zIndex);
		},
		animationfn(options) {
			return slot === "handheld" ? options.handheld_animation : "idle"
		},
		filtersfn(options) {
			if (["feather"].includes(options.worn[slot].setup.variable) && options.worn[slot].colour === "grey") {
				return ["hair"];
			}
			return [`worn_${slot}`];
		},
	}),
	[`${slot}_right_acc`]: genlayer_clothing_accessory(slot, {
		srcfn(options) {
			const pattern = options.worn[slot].pattern && !["tertiary", "primary"].includes(options.worn[slot].setup.pattern_layer) ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';

			const arm = slot === "bag" ? (options.worn[slot].setup.holdPosition === "right_cover" || options.arm_right === "cover" ? "cover" : "hold") : options.arm_right;
			return `img/clothes/${clothesImgFolder(slot, options.worn[slot].setup)}/${options.worn[slot].setup.variable}/right-${arm}${pattern}-acc.png`;
		},
		showfn(options) {
			if (options.worn[slot].index <= 0 || !options.show_clothes || options.hide_all || options.arm_right === "none" || (options.prop && options.prop?.armPosition !== "handsfree")) return false;

			if (options.arm_right === "cover") return options.worn[slot].setup.accessory === 1 && options.worn[slot].setup.coverImage !== 0;
			return options.worn[slot].setup.accessory === 1;
		},
		zfn(options) {
			const setup = options.worn[slot].setup;
			if (setup.zIndex) return carriedZIndex(options, setup.zIndex);
			if (options.arm_right === "cover") return ZIndices.arms_cover;
			return carriedZIndex(options, options.worn[slot].setup.zIndex);
		},
	}),
	[`${slot}_right_detail`]: genlayer_clothing_detail(slot, {
		srcfn(options) {
			const pattern = options.worn[slot].pattern ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : "";
			const arm = slot === "bag" ? (options.worn[slot].setup.holdPosition === "right_cover" || options.arm_right === "cover" ? "cover" : "hold") : options.arm_right;
			return `img/clothes/${clothesImgFolder(slot, options.worn[slot].setup)}/${options.worn[slot].setup.variable}/right-${arm}${pattern}.png`;
		},
		showfn(options) {
			if (options.worn[slot].index <= 0 || !options.show_clothes || options.hide_all || options.arm_right === "none" || (options.prop && options.prop?.armPosition !== "handsfree")) return false;

			const hasRightDetail = options.worn[slot].setup.pattern_layer === "tertiary" && !!options.worn[slot].pattern;

			if (options.arm_right === "cover") return hasRightDetail && options.worn[slot].setup.coverImage !== 0;
			return hasRightDetail;
		},
		zfn(options) {
			const setup = options.worn[slot].setup;
			if (options.arm_right === "cover" && V.worn[slot].holdPosition === "right_cover" && setup.zIndex) return carriedZIndex(options, setup.zIndex);
			if (options.arm_right === "cover") return ZIndices.arms_cover;
			return carriedZIndex(options, options.worn[slot].setup.zIndex);
		},
	}),
	[`${slot}_left`]: {
		srcfn(options) {
			return `img/clothes/${clothesImgFolder(slot, options.worn[slot].setup)}/${options.worn[slot].setup.variable}/left-${options.arm_left}.png`;
		},
		showfn(options) {
			if (options.worn[slot].index <= 0 || !options.show_clothes || options.hide_all || options.arm_left === "none" || (options.prop && options.prop.armPosition !== "handsfree")) return false;

			if (options.arm_left === "cover") return options.worn[slot].setup.leftImage === 1 && options.worn[slot].setup.coverImage;
			return options.worn[slot].setup.leftImage === 1;
		},
		zfn(options) {
			if (options.arm_left === "cover") return ZIndices.old_over_upper;
			return carriedZIndex(options, options.worn[slot].setup.zIndex);
		},
		filtersfn() {
			return [`worn_${slot}`];
		},
	},
	[`${slot}_left_acc`]: {
		srcfn(options) {
			return `img/clothes/${clothesImgFolder(slot, options.worn[slot].setup)}/${options.worn[slot].setup.variable}/left-${options.arm_left}-acc.png`;
		},
		showfn(options) {
			if (options.worn[slot].index <= 0 || !options.show_clothes || options.hide_all || options.arm_left === "none" || (options.prop && options.prop.armPosition !== "handsfree")) return false;

			const hasLeftAcc = options.worn[slot].setup.leftImage === 1 && options.worn[slot].setup.accessory === 1

			if (options.arm_left === "cover") return hasLeftAcc && options.worn[slot].setup.coverImage;
			return hasLeftAcc;
		},
		zfn(options) {
			if (options.arm_left === "cover") return ZIndices.old_over_upper;
			return carriedZIndex(options, options.worn[slot].setup.zIndex);
		},
		filtersfn() {
			return [`worn_${slot}_acc`];
		},
	},
	[`${slot}_left_detail`]: genlayer_clothing_detail(slot, {
		srcfn(options) {
			const pattern = options.worn[slot].pattern ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : "";
			return `img/clothes/${clothesImgFolder(slot, options.worn[slot].setup)}/${options.worn[slot].setup.variable}/left-${options.arm_left}${pattern}.png`;
		},
		showfn(options) {
			if (options.worn[slot].index <= 0 || !options.show_clothes || options.hide_all || options.arm_left === "none" || (options.prop && options.prop.armPosition !== "handsfree"))
			return false;

			const hasLeftDetail = options.worn[slot].setup.leftImage === 1 && !!options.worn[slot].pattern && options.worn[slot].setup.pattern_layer === "tertiary";

			if (options.arm_left === "cover") return hasLeftDetail && options.worn[slot].setup.coverImage;
			return hasLeftDetail;
		},
		zfn(options) {
			if (options.arm_left === "cover") return ZIndices.old_over_upper;
			return carriedZIndex(options, options.worn[slot].setup.zIndex);
		},
	}),
	[`${slot}_back`]: genlayer_clothing_back_img(slot, {
		showfn(options) {
			if (options.worn[slot].index <= 0 || !options.show_clothes || options.hide_all || ["none", "cover"].includes(options.arm_right) || (options.prop && options.prop.armPosition !== "handsfree")) return false;

			return options.worn[slot].setup.back_img === 1;
		},
		z: ZIndices.over_head_back
	}),
	[`${slot}_back_acc`]: genlayer_clothing_back_img_acc(slot, {
		showfn(options) {
			if (options.worn[slot].index <= 0 || !options.show_clothes || options.hide_all || ["none", "cover"].includes(options.arm_right) || (options.prop && options.prop.armPosition !== "handsfree")) return false;

			return options.worn[slot].setup.back_img_acc === 1;
		},
		z: ZIndices.over_head_back
	}),
	};
}

function genlayer_clothing_back_img(slot, overrideOptions) {
	return genlayer_clothing_basic(slot, Object.assign({
		z: ZIndices.over_head_back,

		filtersfn(options) {
			switch (options.worn[slot].setup.back_img_colour) {
				case "none":
					return [];
				case "":
				case undefined:
				case "primary":
					return [`worn_${slot}`];
				case "secondary":
					return [`worn_${slot}_acc`];
			}
		},
		showfn(options) {
			if (!options.show_clothes) return false;

			const isHoodDown = options.hood_down
				&& options.worn[slot].setup.hood
				&& options.worn[slot].setup.outfitSecondary !== undefined;
			return options.worn[slot].index > 0 && options.worn[slot].setup.back_img === 1 && !isHoodDown;
		},
		srcfn(options) {
			const isAltPosition = !options.alt_override
				&& options.worn[slot].setup.altposition !== undefined
				&& options.worn[slot].alt === "alt"
				&& !options.worn[slot].setup.altdisabled.includes("back");

			const prefix = isAltPosition ? 'back-alt' : 'back';
			const suffix = options.worn[slot].setup.back_integrity_img ? `-${options.worn[slot].integrity}` : '';
			const pattern = options.worn[slot].pattern && !["tertiary", "secondary"].includes(options.worn[slot].setup.pattern_layer) ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';

			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			return `img/clothes/${folder}/${options.worn[slot].setup.variable}/${prefix}${suffix}${pattern}.png`;
		},
		masksrcfn(options) {
			if (options.worn.over_upper.setup.name === "kaiju costume" && !slot.startsWith("over_"))
				return `img/clothes/over-upper/kaiju/mask.png`;
		},
	}, overrideOptions));
}

function genlayer_clothing_back_img_acc(slot, overrideOptions) {
	return genlayer_clothing_basic(slot, Object.assign({
		z: ZIndices.head_back,

		filtersfn(options) {
			switch (options.worn[slot].setup.back_img_acc_colour) {
				case "none":
					return [];
				case "":
				case undefined:
				case "primary":
					return [`worn_${slot}`];
				case "secondary":
					return [`worn_${slot}_acc`]
			}
		},
		showfn(options) {
			if (!options.show_clothes) return false;

			const isHoodDown = options.hood_down
				&& options.worn[slot].setup.hood
				&& options.worn[slot].setup.outfitSecondary !== undefined;
			return options.worn[slot].index > 0 && options.worn[slot].setup.back_img_acc === 1 && !isHoodDown;
		},
		srcfn(options) {
			const isAltPosition = !options.alt_override
				&& options.worn[slot].setup.altposition !== undefined
				&& options.worn[slot].alt === "alt"
				&& !options.worn[slot].setup.altdisabled.includes("back");

			const prefix = isAltPosition ? 'back-alt' : 'back';
			const suffix = options.worn[slot].setup.back_integrity_img ? `-${options.worn[slot].integrity}` : '';
			const pattern = options.worn[slot].pattern && options.worn[slot].setup.pattern_layer === "secondary" ? "-" + options.worn[slot].pattern?.replace(/ /g,"-") : '';

			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			return `img/clothes/${folder}/${options.worn[slot].setup.variable}/${prefix}${suffix}${pattern}-acc.png`;
		},
		masksrcfn(options) {
			if (options.worn.over_upper.setup.name === "kaiju costume" && !slot.startsWith("over_"))
				return `img/clothes/over-upper/kaiju/mask.png`;
		},
	}, overrideOptions));
}

/**
 * Does not setup z-index, it should be in overrideOptions
 *
 * @param {"left"|"right"} arm
 * @param {string} slot
 * @param {object?} overrideOptions
 */
function genlayer_clothing_arm(arm, slot, overrideOptions) {
	return genlayer_clothing_basic(slot, Object.assign({
		filtersfn(options) {
			return filterFnArm(options.worn[slot].setup.sleeve_colour, slot, options);
		},
		showfn(options) {
			return options.show_clothes
				&& options.worn[slot].index > 0
				&& options.worn[slot].setup.sleeve_img === 1
				&& options[`arm_${arm}`] !== "none";
		},
		srcfn(options) {
			const setup = options.worn[slot].setup;

			const isAltPosition = !options.alt_override
				&& setup.altposition !== undefined
				&& options.worn[slot].alt === 'alt'
				&& !setup.altdisabled.includes('sleeves');
			const isAltSleeve = !options.alt_override
				&& options.worn[slot].altsleeve === "alt"
				&& canRollSleeves(setup, options.worn[slot].alt);

			const alt = isAltPosition ? "-alt" : '';
			const rolled = isAltSleeve ? '-rolled' : '';
			const pattern = setup.sleeve_colour === "pattern" && options.worn[slot].pattern ? `-${options.worn[slot].pattern?.replace(/ /g,"-")}` : '';
			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			return `img/clothes/${folder}/${setup.variable}/${arm}-${options[`arm_${arm}`]}${alt}${pattern}${rolled}.png`;
		},
	}, overrideOptions));
}

/**
 * Does not setup z-index, it should be in overrideOptions
 *
 * @param {"left"|"right"} arm
 * @param {string} slot
 * @param {object?} overrideOptions
 */
function genlayer_clothing_arm_fitted(arm, slot, overrideOptions) {
	return genlayer_clothing_arm(arm, slot, Object.assign({
		showfn(options) {
			// return options.show_clothes
			// 	&& options.worn[slot].index > 0
			// 	&& options.worn[slot].setup.sleeve_img === 1
			// 	&& ["curvy", "slender", "andro"].includes(options.body_type)
			// 	&& options.arm_left === "idle"
			// 	&& !(options.belly > 7)
			// 	&& options["arm_" + arm] !== "none";
			return false;
		},
		masksrcfn(options) {
			return options[`${slot}_fitted_left_move_src`];
		},
		dxfn() {
			return -2;
		},
	}, overrideOptions));
}

/**
 * Does not setup z-index, it should be in overrideOptions
 *
 * @param {"left"|"right"} arm
 * @param {string} slot
 * @param {object?} overrideOptions
 */
function genlayer_clothing_arm_acc(arm, slot, overrideOptions) {
	return genlayer_clothing_basic(slot, Object.assign({
		filtersfn(options) {
			return filterFnArm(options.worn[slot].setup.sleeve_acc_colour === 0 || options.worn[slot].setup.sleeve_acc_colour === "tertiary" || options.worn[slot].setup.sleeve_acc_colour === "pattern" ? options.worn[slot].setup.sleeve_acc_colour : options.worn[slot].setup.accessory_colour_sidebar, slot, options);
		},
		showfn(options) {
			return options.worn[slot].index > 0
				&& options.worn[slot].setup.sleeve_acc_img === 1
				&& options[`arm_${arm}`] !== "none";
		},
		srcfn(options) {
			const setup = options.worn[slot].setup;

			const isAltSleeve = !options.alt_override
				&& options.worn[slot].altsleeve === "alt"
				&& canRollSleeves(setup, options.worn[slot].alt)
				&& options.altAccRolled != 0;
			const rolled = isAltSleeve ? '-rolled' : '';

			const isAltPosition = !options.alt_override
				&& setup.altposition !== undefined
				&& options.worn[slot].alt === "alt"
				&& !setup.altdisabled.includes("sleeves")
				&& !setup.altdisabled.includes("sleeve_acc")
				&& (options.worn[slot].setup.sleeve_acc_colour != "pattern")
				&& options.altAccRolled != 1;

			let filename = `${arm}-${options[`arm_${arm}`]}`;
			filename += (isAltPosition) ? '-alt-acc' : '-acc';

			const pattern = options.worn[slot].setup.sleeve_acc_colour === "pattern" ? '-' + options.worn[slot].pattern?.replace(/ /g,"-") : '';

			const folder = clothesImgFolder(slot, options.worn[slot].setup);
			
			return `img/clothes/${folder}/${setup.variable}/${filename}${pattern}${rolled}.png`;
		},
	}, overrideOptions));
}

/**
 * Does not setup z-index, it should be in overrideOptions
 *
 * @param {"left"|"right"} arm
 * @param {string} slot
 * @param {object?} overrideOptions
 */
function genlayer_clothing_arm_acc_fitted(arm, slot, overrideOptions) {
	return genlayer_clothing_arm_acc(arm, slot, Object.assign({
		showfn(options) {
			return options.show_clothes
				&& options.worn[slot].index > 0
				&& options.worn[slot].setup.sleeve_img === 1
				&& options.worn[slot].setup.sleeve_acc_img === 1
				&& ["curvy", "slender", "andro"].includes(options.body_type)
				&& options.arm_left === "idle"
				&& !(options.belly > 7)
				&& !(options.worn.under_upper.setup.formfittingDisabled ?? []).includes("sleeve_acc")
				&& options[`arm_${arm}`] !== "none";
		},
		masksrcfn(options) {
			return options[`${slot}_fitted_left_move_src`];
		},
		dxfn() {
			return -2;
		},
	}, overrideOptions))
}

function genlayer_tanning(slot, index, tanningLayer, value, animation = "idle") {
	return {
		alphafn() {
			return value / 100;
		},
		animation,
		blendMode: "multiply",
		filters: ["body"],
		showfn(options) {
			return V.options.tanLines
				&& options.tanningEnabled
				&& !options.mannequin
				&& options.skin_type !== "custom"
				&& this.model.layers[slot].show;
		},
		masksrcfn() {
			return tanningLayer;
		},
		srcfn(options) {
			// Clear from cache and reload if src has been changed
			if (this.model.layers[slot].src !== options.generatedLayers[`tan_${slot}${index}`].src) {
				delete Renderer.ImageCaches[this.model.layers[slot].src];
			}
			return this.model.layers[slot].src;
		},
		zfn() {
			return this.model.layers[slot].z;
		},
	};
}

/* Kaiju is a full-body costume, so transformation tails are hidden. Wings stay visible because the costume has wings. */
function kaijuHidesTail(options) {
	return options.worn?.over_upper?.setup?.name === "kaiju costume";
}

function genlayer_tf(tf, folder, part, overrideOptions) {
	return Object.assign({
		filters: [`${tf}_${part}`],
		z: ZIndices.lower,
		animation: "idle",

		srcfn(options) {
			if (folder !== part) return `img/transformations/${tf}/${folder}/${part}-${options[`${tf}_${part}_type`]}.png`;
			return `img/transformations/${tf}/${folder}/${options[`${tf}_${part}_type`]}.png`;
		},
		showfn(options) {
			return options.show_tf
			&& isPartEnabled(options[`${tf}_${part}_type`])
			&& !options.hide_all;
		},
	}, overrideOptions);
}

/**
 * Bird wings take priority over divine wings
 *
 * @param {*} options
 * @param {string} tf
 */
function showDivineWing(options, tf) {
	return options.show_tf
		&& isPartEnabled(options[`${tf}_wings_type`])
		&& !isPartEnabled(options.bird_wings_type)
		&& !options.hide_all;
}

function genlayer_wings(side, tf, hair, overrideOptions) {
	return Object.assign({
		animation: "idle",
		filters: hair ? [`${tf}_wings`] : [],
		srcfn(options) {
			const state = `${options[`${tf}_wing_${side}`]}`;
			const cover = state === "cover" ? `-${side}` : "";
			return `img/transformations/${tf}/wings-${state}/${options[`${tf}_wings_type`]}${cover}.png`;
		},
		showfn(options) {
			return options.show_tf
				&& isPartEnabled(`${options[`${tf}_wings_type`]}`)
				&& !options.hide_all;
		},
		zfn(options) {
			if (`${options[`${tf}_wing_${side}`]}` === "cover") return ZIndices.tailPenisCover;
			if (`${options[`${tf}_wings_layer`]}` === "back") return ZIndices.over_head_back;
			return ZIndices.backhair;
		},
		masksrcfn(options) {
			if (options.worn.over_upper.setup.name === "kaiju costume")
				return `img/clothes/over-upper/kaiju/mask.png`;
			const state = `${options[`${tf}_wing_${side}`]}`;
			if (state !== "cover") return `img/face/masks/${side}.png`;
		},
	}, overrideOptions);
}

/**
 * Adds a back layer to certain wing types (celestial seraph for angel and fallen angel, feathered celestial seraph for fallen angel)
 * Only applies to idle sprites
 *
 * @param {string} side 
 * @param {string} tf 
 * @param {string} hair 
 * @param {*} overrideOptions 
 */
function genlayer_wings_back(side, tf, hair, overrideOptions) {
	return Object.assign({
		animation: "idle",
		filters: hair ? ["hair"] : [],
		srcfn(options) {
			const state = `${options[`${tf}_wing_${side}`]}`;
			const cover = state === "cover" ? `-${side}` : "";
			if((`${options[`${tf}_wings_type`]}` === "celestial-seraph" || `${options[`${tf}_wings_type`]}` === "celestial-seraph-fallenplus") && `${options[`${tf}_wing_${side}`]}` != "cover") return `img/transformations/${tf}/wings-${state}/${options[`${tf}_wings_type`]}-back${cover}.png`;
		},
		showfn(options) {
			return options.show_tf
				&& isPartEnabled(`${options[`${tf}_wings_type`]}`)
				&& !options.hide_all;
		},
		zfn(options) {
			if (`${options[`${tf}_wing_${side}`]}` === "cover") return ZIndices.tailPenisCover;
			if (`${options[`${tf}_wings_layer`]}` === "back") return ZIndices.over_head_back;
			return ZIndices.backhair - 9;
		},
		masksrcfn(options) {
			if (options.worn.over_upper.setup.name === "kaiju costume")
				return `img/clothes/over-upper/kaiju/mask.png`;
			const state = `${options[`${tf}_wing_${side}`]}`;
			if (state !== "cover") return `img/face/masks/${side}.png`;
		},
	}, overrideOptions);
}

function genlayer_halo(side, tf, overrideOptions) {
	return Object.assign({
		animation: "idle",
		srcfn(options) {
			return `img/transformations/${tf}/halo/${options[`${tf}_halo_type`]}-${side}.png`;
		},
		showfn(options) {
			const haloType = options[`${tf}_halo_type`];
			const frontOnlyHalo = tf === "angel" && ["wdDefault", "wdPurple"].includes(haloType);
			return options.show_tf
				&& isPartEnabled(haloType)
				&& !(side === "back" && frontOnlyHalo)
				&& !options.hide_all;
		},
		dyfn(options) {
			return options.angel_halo_lower && isPartEnabled(options.angel_halo_type) ? 15 : 0;
		},
		zfn(options) {
			if (side === "back") {
				return options.angel_halo_lower && isPartEnabled(options.angel_halo_type) ? ZIndices.head_back : ZIndices.over_head_back;
			};
			return options.angel_halo_lower && isPartEnabled(options.angel_halo_type) ? ZIndices.over_head : ZIndices.old_over_upper;
		},
	}, overrideOptions);
}

function genlayer_tail(tf, overrideOptions) {
	// Each TF whose tail can become a demon-chimera tail -> its chimera key.
	// TFs not listed here (waterdragon, bird, ...) never use demon cover/flaunt.
	const demonChimera = { cow: "demoncow", cat: "demoncat", wolf: "demonwolf", fox: "demonfox" };
	// True for the demon tail, or this TF's own demon-chimera tail when it's active.
	const isDemonTail = () => tf === "demon" || (!!demonChimera[tf] && isChimeraEnabled(demonChimera[tf], "tail"));

	// The cat sith tail ships cover/flaunt poses of its own.
	const isCatSithTail = () => tf === "catsith";

	return genlayer_tf(tf, "tail", "tail", Object.assign({
		z: ZIndices.tailPenisCover,
		filters: [`${tf}_tail`],

		showfn(options) {
			return options.show_tf && isPartEnabled(options[`${tf}_tail_type`]) && !options.hide_all && !kaijuHidesTail(options);
		},

		srcfn(options) {
			let tail = "tail-idle";
			if (isCatSithTail()) tail = `tail-${options.cat_tail_state}`;
			else if (isDemonTail()) tail = `tail-${options.demon_tail_state}`;

			return `img/transformations/${tf}/${tail}/${options[`${tf}_tail_type`]}.png`;
		},
		zfn(options) {
			if (isCatSithTail() && ["cover", "flaunt"].includes(options.cat_tail_state)) return ZIndices.tailPenisCover;
			if (isDemonTail() && ["cover", "flaunt"].includes(options.demon_tail_state)) return ZIndices.tailPenisCover;
			if (options[`${tf}_tail_layer`] === "back") return ZIndices.tail;
			return ZIndices.back_lower;
		},
		masksrcfn(options) {
			if (options.worn.over_upper.setup.name === "kaiju costume")
				return `img/clothes/over-upper/kaiju/mask.png`;
		},
	}, overrideOptions))
}

function genlayer_cheeks(tf, overrideOptions) {
	return genlayer_tf(tf, "cheeks", "cheeks", Object.assign({
		filters: [`${tf}_cheeks`],
		z: ZIndices.lower,
	}, overrideOptions))
}

function genlayer_tf_pubes(tf, folder, overrideOptions) {
	return genlayer_tf(tf, folder, "pubes", Object.assign({
		filters: [`${tf}_pubes`],
		z: ZIndices.hirsute,
		showfn(options) {
			return options.show_tf
			&& isPartEnabled(options[`${tf}_pubes_type`])
			&& !options.belly_hides_under_lower
			&& !options.hide_all;
		},
		masksrcfn(options) {
			return options.body_type === "soft" ? "img/clothes/masks/soft-lower-clip.png" : null;
		},
	}, overrideOptions))
}

function genlayer_tf_pits(tf, folder, overrideOptions) {
	return genlayer_tf(tf, folder, "pits", Object.assign({
		filters: [`${tf}_pits`],
		z: ZIndices.hirsute,
		showfn(options) {
			return options.show_tf
			&& isPartEnabled(options[`${tf}_pits_type`])
			&& !options.hide_all;
		},
	}, overrideOptions))
}

/**
 * Resolve the z-index for a TF ear layer from $tfearsposition.
 * Ordered front -> back. Legacy values "front"/"back" are preserved so existing
 * saves do not shift; "middle" is the new intermediate slot.
 *   "front"  - in front of ALL hair            (= ZIndices.brow,     legacy)
 *   "middle" - behind the fringe, in front of the back hair (= ZIndices.basehead, NEW)
 *   "back"   - behind ALL hair                 (= ZIndices.backhair, legacy)
 * Unknown/undefined falls through to "front" (matches the old `else` branch).
 * @returns {number}
 */
function tfEarsZ() {
	switch (V.tfearsposition) {
		case "back":   return ZIndices.backhair;
		case "middle": return ZIndices.basehead;
		case "front":
		default:       return ZIndices.brow;
	}
}

function genlayer_ears(tf, overrideOptions) {
	return genlayer_tf(tf, "ears", "ears", Object.assign({
		filters: [`${tf}_ears`],

		masksrcfn(options) {
			if (options.worn.over_upper.setup.name === "kaiju costume")
				return `img/clothes/over-upper/kaiju/mask.png`;
			if (!options.hideHeadAcc) return options.headMask;
		},

		zfn(options) {
			if (options.hideHeadAcc) {
				return ZIndices.over_head;
			}
			return tfEarsZ();
		}
	}, overrideOptions))
}

function genlayer_horns(tf, overrideOptions) {
	return genlayer_tf(tf, "horns", "horns", Object.assign({
		filters: [`${tf}_horns`],
		animation: "idle",
		zfn(options) {
			return options[`${tf}_horns_layer`] === "front" ? ZIndices.over_head : ZIndices.horns;
		},
		masksrcfn(options) {
			if (options.worn.over_upper.setup.name === "kaiju costume")
				return `img/clothes/over-upper/kaiju/mask.png`;
			return options[`${tf}_horns_layer`] !== "front" ? options.headMask : null;
		},
	}, overrideOptions))
}


function setClothingFilter(options, slot, clothingObject, setupObj, filterSuffix, colourProp, customProp) {
	const filterType = `worn_${slot}${filterSuffix}`;
	const colour = clothingObject[customProp];

	options.filters[filterType] = (setupObj?.[colourProp])
		? lookupColour(
			options,
			setup.colours.clothes_map,
			colour,
			`${slot} ${filterSuffix.includes('_acc') ? 'accessory' : 'clothing'}`,
			`${filterType}_custom`,
			setupObj.prefilter
		)
		: Renderer.emptyLayerFilter();
}

function makeupAdjustment(options) {
	let limit = [0, -0.1];
	switch (options.skin_type) {
		case "medium":
		case "rmedium":
		case "ymedium":
		case "gmedium":
		case "bmedium":
			limit = [-0.1, -0.3];
			break;
		case "dark":
		case "rdark":
		case "ydark":
		case "gdark":
		case "bdark":
			limit = [-0.3, -0.4];
			break;
		case "gyaru":
		case "rgyaru":
		case "ygyaru":
		case "ggyaru":
		case "bgyaru":
			limit = [0, -0.2];
			break;
		default:
	}
	const [min, max] = limit;
	const ratio = options.skin_tone / 100;
	options.makeup_adjustment = min + (max - min) * ratio;
}
