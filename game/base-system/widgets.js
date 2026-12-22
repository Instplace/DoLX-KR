/* eslint-disable no-new */
/* eslint-disable jsdoc/require-description-complete-sentence */
/* globals wornSetupClothes, playerHasXChangeBody, Transformations, playerGenitalFluidLeakBlocked, playerBeltSealsFluid, wearingTidebloomRing, effectiveDrunk, ccmUtils */
/* global isBaileyLookingForPlayer */
function setfemininitymultiplierfromgender(gender) {
	if (gender === "f") {
		T.femininity_multiplier = 1;
	} else if (gender === "m") {
		T.femininity_multiplier = -1;
	} else {
		T.femininity_multiplier = 0;
	}
}
DefineMacro("setfemininitymultiplierfromgender", setfemininitymultiplierfromgender);

function addfemininityfromfactor(femininityBoost, factorDescription, noOverwearCheck) {
	if (noOverwearCheck) {
		T.gender_appearance_factors_noow.push({
			femininity: femininityBoost,
			factor: factorDescription,
		});
		T.apparent_femininity_noow += femininityBoost;
	} else {
		T.apparent_femininity += femininityBoost;
		T.gender_appearance_factors.push({
			femininity: femininityBoost,
			factor: factorDescription,
		});
	}
}
DefineMacro("addfemininityfromfactor", addfemininityfromfactor);

function addfemininityofclothingarticle(slot, clothingArticle, noOverwearCheck) {
	if (setup.clothes[slot][clothesIndex(slot, clothingArticle)].femininity) {
		addfemininityfromfactor(
			setup.clothes[slot][clothesIndex(slot, clothingArticle)].femininity,
			setup.clothes[slot][clothesIndex(slot, clothingArticle)].name_cap,
			noOverwearCheck
		);
	}
}
DefineMacro("addfemininityofclothingarticle", addfemininityofclothingarticle);

const hairStyleCap = {
	hairtype: {
		"flat ponytail": 300,
		messy: 200,
		pigtails: 300,
		ponytail: 300,
		short: 100,
		shaved: 100,
	},
	fringetype: {
		default: 100,
		"thin flaps": 300,
		"wide flaps": 300,
		hime: 300,
		loose: 300,
		messy: 200,
		overgrown: 200,
		ringlets: 300,
		split: 300,
		straight: 300,
		"swept right": 200,
		back: 100,
		parted: 100,
		flat: 100,
		quiff: 100,
		"straight curl": 200,
		"ringlet curl": 300,
		curtain: 200,
		trident: 200,
		buzzcut: 100,
		mohawk: 100,
	},
};

function calculatePenisBulge() {
	if (V.worn.under_lower.type.includes("strap-on")) return (V.worn.under_lower.size || 0) * 3;
	const compressed = V.player.penisExist && V.worn.genitals.type.includes("hidden");
	if (!V.player.penisExist || compressed) return 0;

	if (V.worn.genitals.type.includes("cage")) {
		return Math.max(V.player.penissize, 0);
	}
	// Mentioned in combat about npcs `trying to force an erection`, when below the specific arousal checks
	if ((V.arousal > 9000 && V.player.penissize === 1) || (V.arousal > 9500 && V.player.penissize === 0)) return 1;

	let erectionState = 1;
	if (V.arousal >= 8000) {
		erectionState = 3;
	} else if (V.arousal >= 6000) {
		erectionState = 2;
	}
	return Math.max((V.player.penissize - 1) * erectionState, 0);
}
window.calculatePenisBulge = calculatePenisBulge;

/**
 * How close to a perfectly balanced femininity score (0) still reads as genuinely androgynous to onlookers, rather than a slight lean one way.
 * Tunable: raise to make an androgynous read easier to achieve, lower to make it require near-perfect balance.
 */
const ANDROGYNOUS_FEMININITY_DEADZONE = 100;
window.ANDROGYNOUS_FEMININITY_DEADZONE = ANDROGYNOUS_FEMININITY_DEADZONE;

/**
 * Whether a vanilla or custom cosmetic is visibly equipped in one of the four appearance-changing makeup slots.
 *
 * @param {string} part Makeup slot name.
 * @returns {boolean} Whether that part is equipped.
 */
function makeupPartEquipped(part) {
	const custom = V.ccmod?.equipped?.[part];
	return !!(V.makeup?.[part] || (custom && typeof ccmUtils !== "undefined" && ccmUtils.itemIsValid(custom)));
}
window.makeupPartEquipped = makeupPartEquipped;

/* Whether the player has both sets of genitals, so their exposed body reads as neither sex on genitals alone. */
function playerGenitalsAmbiguous() {
	return !!(V.player?.penisExist && V.player?.vaginaExist);
}
window.playerGenitalsAmbiguous = playerGenitalsAmbiguous;

/* Calculate the player's gender appearance if their genitals and chest are exposed */
function nudeGenderAppearance() {
	if (V.settings.nudeGenderPerception === 2 && !playerChastity("hidden") && !playerGenitalsAmbiguous()) return V.player.sex;

	genderappearancecheck();
	T.apparent_femininity_nude += (V.player.breastsize - 0.5) * 100;
	T.apparent_femininity_nude += Math.trunc(V.player.bottomsize * 50);
	if (playerChastity("hidden")) {
		/* X-Change can reshape a cage into a belt without changing its original item ID.
		This can leave femininity undefined, so use 300 as the fallback value. */
		const _hiddenFemininity = setup.clothes.genitals[clothesIndex("genitals", V.worn.genitals)].femininity;
		T.apparent_femininity_nude += _hiddenFemininity !== undefined ? _hiddenFemininity : 300;
	} else if (V.settings.nudeGenderPerception === 1 && !playerGenitalsAmbiguous()) {
		/* A hermaphrodite body carries both, so the genitals settle nothing and the rest of the body decides the read.
		Scoring them anyway let one side outweigh the other, which flipped an androgynous player to "boy" the moment they undressed. */
		if (V.player.penisExist) T.apparent_femininity_nude += (-V.player.penissize - 0.5) * 150;
		if (V.player.vaginaExist) T.apparent_femininity_nude += 450;
	}
	if (!(V.sexStats === undefined || !playerBellyVisible() || V.settings.nudeGenderPerception === 0)) {
		if (V.settings.nudeGenderPerception === 1)
			T.apparent_femininity_nude += Math.max((playerBellySize() - 7) * (V.settings.nudeGenderPerception === 1 ? 90 : 70), 0);
		else if (playerBellySize() >= 18) T.apparent_femininity_nude += 10000;
		else if (playerBellySize() >= 8) T.apparent_femininity_nude += Math.max((playerBellySize() - 7) * 250, 0);
	}
	Object.keys(V.skin).forEach(label => {
		if (["m", "f"].includes(V.skin[label].gender)) {
			const multiplier = V.skin[label].gender === "m" ? -1 : 1;
			T.apparent_femininity_nude += 50 * (V.skin[label].pen !== "pen" ? 2 : 1) * multiplier;
		}
	});
	if (Math.abs(T.apparent_femininity_nude) <= ANDROGYNOUS_FEMININITY_DEADZONE) return "n";
	return T.apparent_femininity_nude > 0 ? "f" : "m";
}
window.nudeGenderAppearance = nudeGenderAppearance;

/**
 * Returns the player's currently perceived gender ("m", "f", or "n" for a genuinely androgynous read),
 * considering both appearance AND visible genitals (when the setting allows).
 * - Setting 0 ("ignore"): always returns clothed gender_appearance, or "n" if the clothed femininity score is close enough to balanced.
 * - Setting 1 ("consider"): if genitals are visibly exposed, recomputes via nudeGenderAppearance() (also "n"-aware); otherwise uses gender_appearance/"n" as above.
 * - Setting 2 ("judge") stays strictly binary once genitals are on display; judging purely by genitals leaves no room for an ambiguous read.
 *
 * "Visibly exposed" = lower clothing fully open AND underwear fully open AND not in a chastity device that hides the area
 */
function perceivedGender() {
	const setting = V.settings.nudeGenderPerception;

	// Setting 0: NPCs ignore genitals entirely.
	if (setting === 0 || setting === undefined) {
		return Math.abs(V.player.femininity) <= ANDROGYNOUS_FEMININITY_DEADZONE ? "n" : V.player.gender_appearance;
	}

	// Are the genitals actually on display?
	const lowerOpen = V.worn.over_lower.exposed >= 2 && V.worn.lower.exposed >= 2;
	const underOpen = V.worn.under_lower.exposed >= 1;
	const hidden = typeof playerChastity === "function" && playerChastity("hidden");
	const genitalsExposed = lowerOpen && underOpen && !hidden;

	if (!genitalsExposed) {
		return Math.abs(V.player.femininity) <= ANDROGYNOUS_FEMININITY_DEADZONE ? "n" : V.player.gender_appearance;
	}

	// Genitals visible then reconsider.
	if (setting === 2) {
		// "Judge": genitals decide, full stop. A hermaphrodite settles nothing that way, so they're read the same as when clothed.
		if (playerGenitalsAmbiguous()) {
			return Math.abs(V.player.femininity) <= ANDROGYNOUS_FEMININITY_DEADZONE ? "n" : V.player.gender_appearance;
		}
		return V.player.sex;
	}

	// Setting 1: re-run the nude calculation, which weights the whole body
	// including genitals, breasts, build, markings, etc.
	return nudeGenderAppearance();
}
window.perceivedGender = perceivedGender;

/** Calculate the player's gender appearance */
function genderappearancecheck() {
	/* Calculate bulge size */
	T.bulge_size = calculatePenisBulge();
	/* T.penis_compressed = V.player.penisExist && V.worn.genitals.type.includes("hidden");
	if (V.worn.genitals.type.includes("cage")) {
		T.bulge_size = Math.clamp(V.player.penissize, 0, Infinity);
	} else {
		if (!V.player.penisExist) {
			T.erection_state = 0;
		} else if (T.penis_compressed) {
			T.erection_state = 0;
		} else if (V.arousal < 6000) {
			T.erection_state = 0;
		} else if (V.arousal < 8000) {
			T.erection_state = 1;
		} else {
			T.erection_state = 2;
		}
		T.bulge_size = Math.clamp(V.player.penissize * T.erection_state, 0, Infinity);
	} */
	/* Determine how visible the player's bottom is */
	if (
		(wornSetupClothes("lower").skirt === 1 && V.worn.lower.skirt_down === 1 && V.worn.lower.state === "waist") ||
		(wornSetupClothes("over_lower").skirt === 1 && V.worn.over_lower.skirt_down === 1 && V.worn.over_lower.state === "waist")
	) {
		T.bottom_visibility = 0;
	} else {
		T.bottom_visibility = 1;
	}
	/* Gender appearance factors */
	T.gender_appearance_factors = [];
	T.apparent_femininity = 0;
	T.breast_indicator = 0;
	/* Head clothing */
	addfemininityofclothingarticle("over_head", V.worn.over_head);
	addfemininityofclothingarticle("head", V.worn.head);
	/* Always visible clothing */
	addfemininityofclothingarticle("face", V.worn.face);
	addfemininityofclothingarticle("neck", V.worn.neck);
	addfemininityofclothingarticle("legs", V.worn.legs);
	addfemininityofclothingarticle("handheld", V.worn.handheld);
	addfemininityofclothingarticle("earrings", V.worn.earrings);
	addfemininityofclothingarticle("rings", V.worn.rings);
	addfemininityofclothingarticle("feet", V.worn.feet);
	/* Hair length */
	if (V.worn.over_head.hood !== 1 && V.worn.head.hood !== 1) {
		let lengthCap;
		/* Set Hair Style cap */
		if (hairStyleCap.hairtype[V.hairtype] && hairStyleCap.fringetype[V.fringetype]) {
			lengthCap = Math.max(hairStyleCap.hairtype[V.hairtype], hairStyleCap.fringetype[V.fringetype]);
		}
		const femininityfactor = Math.trunc((V.hairlength - 200) / 2);
		if (lengthCap && femininityfactor >= lengthCap) {
			addfemininityfromfactor(lengthCap, "머리 길이 (헤어스타일로 인한 상한 적용)");
		} else {
			addfemininityfromfactor(femininityfactor, "머리 길이");
		}
	}
	/* Makeup */
	addfemininityfromfactor(makeupPartEquipped("lipstick") ? 50 : 0, "립스틱");
	addfemininityfromfactor(makeupPartEquipped("eyeshadow") ? 50 : 0, "아이쉐도");
	addfemininityfromfactor(makeupPartEquipped("mascara") ? 50 : 0, "마스카라");
	addfemininityfromfactor(makeupPartEquipped("blusher") ? 50 : 0, "블러셔");
	/* Body structure */
	setfemininitymultiplierfromgender(V.player.gender_body);
	addfemininityfromfactor(T.femininity_multiplier * 200, "체형");
	addfemininityfromfactor(Math.trunc(((V.physique + V.physiquesize / 2) / V.physiquesize) * -100), "탄탄한 근육");
	/* Behaviour */
	setfemininitymultiplierfromgender(V.player.gender_posture);
	const actingMultiplier = V.englishtrait + 1;
	addfemininityfromfactor(T.femininity_multiplier * 100 * actingMultiplier, "자세 (영어 스킬 " + actingMultiplier + " 배 효과)");
	/* Sexswap fame */
	if (!V.statFreeze && playerHasXChangeBody() && V.xchange_fame >= 2) {
		if (V.player.sex === "m") {
			addfemininityfromfactor(V.xchange_fame / 2, "성별 반전");
		} else {
			addfemininityfromfactor(0 - V.xchange_fame / 2, "성별 반전");
		}
	}
	/* Special handling for calculating topless gender */
	T.over_lower_protected = V.worn.over_lower.exposed < 2;
	T.lower_protected = V.worn.lower.exposed < 2;
	T.under_lower_protected = !V.worn.under_lower.exposed;
	T.apparent_femininity_noow = T.apparent_femininity;
	T.gender_appearance_factors_noow = clone(T.gender_appearance_factors);
	/* Calculate gender appearance with no clothes on */
	T.apparent_femininity_nude = T.apparent_femininity;

	T.over_lower_femininity = wornSetupClothes("over_lower").femininity ? wornSetupClothes("over_lower").femininity : 0;
	T.lower_femininity = wornSetupClothes("lower").femininity ? wornSetupClothes("lower").femininity : 0;
	T.under_lower_femininity = wornSetupClothes("under_lower").femininity ? wornSetupClothes("under_lower").femininity : 0;
	/* find maximum possible femininity of the last lower piece you can strip down to, and add it to the counter */
	addfemininityfromfactor(Math.max(T.over_lower_femininity, T.lower_femininity, T.under_lower_femininity), "하의", "noow");
	/* bulge and genitals checks for topless gender */
	if (T.under_lower_protected && V.settings.nudeGenderPerception > 0) {
		addfemininityfromfactor(T.bulge_size * -60, "속옷 사이로 보이는 볼록함", "noow");
	} else if ((T.over_lower_protected || T.lower_protected) && V.settings.nudeGenderPerception > 0) {
		addfemininityfromfactor(-Math.max((T.bulge_size - 6) * 60, 0), "옷 위로 보이는 볼록함", "noow");
	} else if (V.worn.genitals.exposed && V.settings.nudeGenderPerception === 1) {
		if (V.player.penisExist) {
			addfemininityfromfactor((V.player.penissize + 0.5) * -150, "드러난 자지", "noow");
		}
		if (V.player.vaginaExist) {
			addfemininityfromfactor(450, "드러난 질", "noow");
		}
	} else if (V.worn.genitals.exposed && V.settings.nudeGenderPerception === 2) {
		addfemininityfromfactor(V.player.vaginaExist * 100000 - V.player.penisExist * 100000, "드러난 성기", "noow");
	}
	/* plain breasts factor */
	addfemininityfromfactor((V.player.perceived_breastsize - 0.5) * 100, "드러난 가슴", "noow");
	/* Lower clothing, bulge, and genitals */
	addfemininityofclothingarticle("over_lower", V.worn.over_lower);
	if (!T.over_lower_protected) {
		addfemininityofclothingarticle("lower", V.worn.lower);
	}
	if (!T.over_lower_protected && !T.lower_protected) {
		/* Lower underwear is visible */
		addfemininityofclothingarticle("under_lower", V.worn.under_lower);
		if (!T.under_lower_protected) {
			/* Genitals slot is visible */
			addfemininityofclothingarticle("genitals", V.worn.genitals);
			if (V.worn.genitals.exposed) {
				/* Bare genitals are visible */
				if (V.settings.nudeGenderPerception === 1) {
					if (V.player.penisExist) {
						addfemininityfromfactor((-V.player.penissize - 0.5) * 150, "자지가 보임");
					}
					if (V.player.vaginaExist) {
						addfemininityfromfactor(450, "보지가 보임");
					}
				} else if (V.settings.nudeGenderPerception === 2) {
					if (V.player.penisExist) {
						addfemininityfromfactor(-100000, "자지가 보임");
					}
					if (V.player.vaginaExist) {
						addfemininityfromfactor(100000, "보지가 보임");
					}
				}
			}
		} else {
			/* Bottom visible through underwear */
			T.bottom_visibility *= 0.75;
			/* Bulge visible through underwear */
			if (V.settings.nudeGenderPerception > 0) {
				addfemininityfromfactor(T.bulge_size * -60, "속옷 사이로 보이는 볼록함");
			}
		}
	} else {
		/* Bottom covered by lower clothes */
		T.bottom_visibility *= 0.75;
		/* Bulge covered by lower clothes */
		if (V.settings.nudeGenderPerception > 0) {
			addfemininityfromfactor(-Math.max((T.bulge_size - 6) * 60, 0), "옷 위로 보이는 볼록함");
		}
	}
	/* Upper clothing and breasts */
	addfemininityofclothingarticle("over_upper", V.worn.over_upper);
	if (V.worn.over_upper.exposed >= 2) {
		addfemininityofclothingarticle("upper", V.worn.upper);
	}
	if (
		V.worn.over_upper.exposed >= 2 &&
		V.worn.upper.exposed >= 2 &&
		(!V.worn.lower.type.includes("overalls") || V.worn.lower.exposed >= 2 || V.lowerwetstage >= 3)
	) {
		/* Upper underwear is visible */
		addfemininityofclothingarticle("under_upper", V.worn.under_upper);
		if (V.worn.under_upper.exposed >= 1) {
			/* Exposed breasts */
			T.breast_indicator = 1;
			addfemininityfromfactor((V.player.perceived_breastsize - 0.5) * 100, V.player.perceived_breastsize > 0 ? "노출된 가슴" : "노출된 납작한 가슴");
		} else {
			/* Breasts covered by only underwear */
			addfemininityfromfactor(Math.max((V.player.perceived_breastsize - 2) * 100, 0), "속옷 너머 보이는 가슴 크기");
		}
	} else {
		/* Breast fully covered */
		addfemininityfromfactor(Math.max((V.player.perceived_breastsize - 4) * 100, 0), "옷 위로 보이는 가슴 크기");
	}
	/* Bottom */
	addfemininityfromfactor(Math.trunc(V.player.bottomsize * T.bottom_visibility * 50), "엉덩이 크기 (" + Math.trunc(T.bottom_visibility * 100) + "% 노출)");
	/* Pregnant Belly */
	if (V.sexStats === undefined || !playerBellyVisible() || V.settings.nudeGenderPerception === 0) {
		// do glorious nothing
	} else if (V.settings.nudeGenderPerception === 1) {
		addfemininityfromfactor(
			Math.max((playerBellySize() - 7) * (V.settings.nudeGenderPerception === 1 ? 90 : 70), 0),
			playerAwareTheyArePregnant() ? "임신한 배" : "임신한 것처럼 보이는 배"
		);
	} else if (playerBellySize() >= 18) {
		addfemininityfromfactor(10000, playerAwareTheyArePregnant() ? "임신한 배" : "임신처럼 보이는 배");
	} else if (playerBellySize() >= 8) {
		addfemininityfromfactor(Math.max((playerBellySize() - 7) * 250, 0), playerAwareTheyArePregnant() ? "임신한 배" : "임신처럼 보이는 배");
	}
	/* Body writing */
	bodywritingExposureCheck(true);
	T.skinValue = 0;
	T.skinValue_noow = 0;
	Object.keys(V.skin).forEach(label => {
		const value = V.skin[label];
		if (T.skin_array.includes(label)) {
			if (value.gender === "m") {
				T.skinValue -= 50 * (value.pen !== "pen" ? 2 : 1);
			} else if (value.gender === "f") {
				T.skinValue += 50 * (value.pen !== "pen" ? 2 : 1);
			}
		} else {
			if (value.gender === "m") {
				T.skinValue_noow -= 50 * (value.pen !== "pen" ? 2 : 1);
			} else if (V.skin.breasts.gender === "f") {
				T.skinValue_noow += 50 * (value.pen !== "pen" ? 2 : 1);
			}
		}
	});
	addfemininityfromfactor(T.skinValue, "눈에 띄는 피부 낙서/문신");
	addfemininityfromfactor(T.skinValue + T.skinValue_noow, "눈에 띄는 피부 낙서/문신", "noow");
	if (T.apparent_femininity > 0) {
		T.gender_appearance = "f";
	} else if (T.apparent_femininity < 0) {
		T.gender_appearance = "m";
	} else if (V.player.penisExist && V.player.vaginaExist) {
		// if herm pc and perfect 0 apparent_femininity
		T.gender_appearance = genderAppearanceHermTiebreak();
	} else {
		T.gender_appearance = V.player.sex;
	}
	if (T.apparent_femininity_noow > 0) {
		T.gender_appearance_noow = "f";
	} else if (T.apparent_femininity_noow < 0) {
		T.gender_appearance_noow = "m";
	} else if (V.player.penisExist && V.player.vaginaExist) {
		T.gender_appearance_noow = genderAppearanceHermTiebreak();
	} else {
		T.gender_appearance_noow = V.player.sex;
	}
}

function genderAppearanceHermTiebreak() {
	// Reminder: this is only if the player has an *exactly* 0 femininity score. This should be nearly impossible to reach, but we still need to handle it.

	// The general principle here is that these factors are things that indicate which gender is the player's preference for this character.
	// We rely on as many manually-chosen details as possible to break the tie in a way that favours the player's preference.

	if (["m", "f"].includes(V.player.gender_body)) {
		return V.player.gender_body; // break the tie with body type, if player has masculine or feminine features.
	} else if (["m", "f"].includes(V.player.gender_posture)) {
		return V.player.gender_posture; // break the tie with gender posture, if gender posture is "m" or "f"
	} else {
		return "f"; // you've done it. you've broken me. default to "f".
	}
}

function apparentbreastsizecheck() {
	T.tempbreast = V.player.breastsize;
	/* Bust shaping only works while the garment is intact and covering the chest. */
	if (V.worn.upper.integrity > 0 && V.worn.upper.exposed < 2 && clothingData("upper", V.worn.upper, "bustresize") != null) {
		T.tempbreast += clothingData("upper", V.worn.upper, "bustresize");
	}
	if (
		V.worn.under_upper.integrity > 0 &&
		V.worn.under_upper.exposed <= V.worn.under_upper.exposed_base &&
		clothingData("under_upper", V.worn.under_upper, "bustresize") != null
	) {
		T.tempbreast += clothingData("under_upper", V.worn.under_upper, "bustresize");
	}
	if (V.worn.over_upper.integrity > 0 && V.worn.over_upper.exposed < 2 && clothingData("over_upper", V.worn.over_upper, "bustresize") != null) {
		T.tempbreast += clothingData("over_upper", V.worn.over_upper, "bustresize");
	}
	// using the default values of $breastsizemin and $breastsizemax, to avoid issues with the values changing during the game
	V.player.perceived_breastsize = Math.clamp(T.tempbreast, 0, setup.breastSizes.length - 1);
}
window.apparentbreastsizecheck = apparentbreastsizecheck;

function apparentbottomsizecheck() {
	T.tempbutt = V.player.bottomsize;
	if (V.worn.lower.rearresize != null) {
		T.tempbutt += V.worn.lower.rearresize;
	}
	if (V.worn.under_lower.rearresize != null) {
		T.tempbutt += V.worn.under_lower.rearresize;
	}
	if (V.worn.over_lower.rearresize != null) {
		T.tempbutt += V.worn.over_lower.rearresize;
	}
	// using the default values of $bottomsizemin and $bottomsizemax, to avoid issues with the values changing during the game
	V.player.perceived_bottomsize = Math.clamp(T.tempbutt, 0, 8);
}

function exposedcheck(alwaysRun) {
	if (!V.combat || alwaysRun) {
		apparentbreastsizecheck();
		apparentbottomsizecheck();
		genderappearancecheck();

		V.player.gender_appearance = T.gender_appearance;
		T.gender_appearance_factors.sort((a, b) => a.femininity > b.femininity);
		V.player.gender_appearance_factors = T.gender_appearance_factors;
		V.player.femininity = T.apparent_femininity;

		V.player.gender_appearance_without_overwear = T.gender_appearance_noow;
		T.gender_appearance_factors_noow.sort((a, b) => a.femininity > b.femininity);
		V.player.gender_appearance_without_overwear_factors = T.gender_appearance_factors_noow;
		V.player.femininity_without_overwear = T.apparent_femininity_noow;

		V.breastindicator = T.breast_indicator;
	}
}
DefineMacro("exposedcheck", exposedcheck);

/* Checks if bodywriting or tattoos are visible to NPCs. */
function bodywritingExposureCheck(overwrite, skipRng) {
	window.outfitChecks();
	if (!T.skin_array || overwrite) {
		T.visible_areas = ["forehead"];
		T.bodywriting_exposed = 0;

		if (!V.worn.face.type.includes("mask")) T.visible_areas.push("left_cheek", "right_cheek");
		if (
			(V.worn.over_upper.exposed >= 1 || V.worn.over_upper.open === 1) &&
			(V.worn.upper.exposed >= 1 || V.worn.upper.open === 1) &&
			(V.worn.under_upper.exposed >= 1 || V.worn.under_upper.open === 1)
		) {
			T.visible_areas.push("left_shoulder", "right_shoulder");
		}
		if (V.worn.over_upper.exposed >= 1 && V.worn.upper.exposed >= 1 && V.worn.under_upper.exposed >= 1) {
			T.visible_areas.push("breasts");
		}
		if (
			(V.worn.over_upper.exposed >= 1 || V.worn.over_upper.state !== "waist") &&
			(V.worn.upper.exposed >= 1 || V.worn.upper.state !== "waist") &&
			(V.worn.under_upper.exposed >= 1 || V.worn.under_upper.state !== "waist")
		) {
			T.visible_areas.push("back");
		}
		if (
			(V.worn.over_lower.exposed >= 1 || V.worn.over_lower.anus_exposed >= 1) &&
			(V.worn.lower.exposed >= 1 || V.worn.lower.anus_exposed >= 1) &&
			(V.worn.under_lower.exposed >= 1 || !V.worn.under_lower.type.includes("lower_covering"))
		) {
			T.visible_areas.push("left_bottom", "right_bottom");
		}
		if (
			V.worn.over_lower.exposed >= 1 &&
			V.worn.lower.exposed >= 1 &&
			!T.underOutfit &&
			(V.worn.under_lower.exposed >= 1 || !V.worn.under_lower.type.includes("lower_covering"))
		) {
			T.visible_areas.push("pubic");
		}
		if (V.worn.over_lower.vagina_exposed >= 1 && V.worn.lower.vagina_exposed >= 1 && !V.worn.under_lower.type.includes("lower_covering")) {
			T.visible_areas.push("left_thigh", "right_thigh");
		}

		// second: filter out every area where there is no writing and store it in _skin_array
		T.skin_array = T.visible_areas.filter(loc => V.skin[loc].writing);

		// third: make an array of all the special properties of the visible bodywriting
		T.skin_array_special = T.skin_array.map(loc => V.skin[loc].special);

		if (T.skin_array.length >= 1) T.bodywriting_exposed = 1;
	}
	if (!skipRng) T.bodypart = T.skin_array.random();
}
DefineMacro("bodywritingExposureCheck", bodywritingExposureCheck);

/* Checks if PC has bodywriting or tattoos that are not visible to NPCs. */
function bodywritingHiddenCheck(overwrite, skipRng) {
	if (!T.hidden || overwrite) {
		bodywritingExposureCheck(true);
		T.bodywriting_hidden = 0;

		T.hidden_writing = Object.keys(V.skin).filter(loc => V.skin[loc].writing && !T.skin_array.includes(loc));

		if (T.hidden_writing.length >= 1) T.bodywriting_hidden = 1;
	}
	if (!skipRng) T.bodypart = T.hidden_writing.random();
}
DefineMacro("bodywritingHiddenCheck", bodywritingHiddenCheck);

/**
 * Turns an array into a formatted list for printing.
 *
 * @param {any[]} arr An Array, ie ["a","b","c","d"]
 * @param {string} conjunction ("and") - A conjunction for the formatted list
 * @param {boolean} useOxfordComma (false) - A boolean deciding whether to prepend a separator before conjunction
 * @param {string} separator (", ") - A separator between elements of the formatted list
 * @returns {string} A formatted list, ie "a, b, c and d"
 */
function formatList(arr, conjunction = "【와과】", useOxfordComma = false, separator = ", ") {
	if (!(Array.isArray(arr) && arr.length > 0)) {
		Errors.report("formatList 오류: 배열 인자가 누락되었거나 올바르지 않습니다", { Stacktrace: Utils.GetStack(), arguments });
		return "";
	}
	/*
	conjunction += " ";
	if (arr.length <= 2) return arr.join(" " + conjunction);
	const oxConj = (useOxfordComma ? separator : " ") + conjunction;
	return arr.slice(0,-1).join(separator) + oxConj + arr.at(-1);
	*/
	return arr.formatList({ conjunction, useOxfordComma, separator });
}
window.formatList = formatList;
DefineMacroS("formatList", formatList);

/* 로빈이 속상해하는 이유($robin.hurt.reasons)에는 영문 키가 그대로 저장되므로(원문과 동일한 내부 식별자),
   화면에 표시할 때는 이 함수로 한글 문구로 바꿔 "A와 B" 꼴로 출력한다. */
(function () {
	const reasonKr = {
		"you kissing Gwylan": "당신이 그윌란과 키스한 것",
		"you kissing Kylar": "당신이 카일라와 키스한 것",
		"you having Eden in your love locket": "당신이 하트 로켓에 에덴을 넣어둔 것",
		"you saying that you two aren't a couple": "당신이 둘은 사귀는 사이가 아니라고 말한 것",
		"you leaving Robin at the docks": "당신이 부두에 로빈을 두고 떠난 것",
		"the balloon stand situation": "풍선 가판대 일",
		"the thing that happened in the infirmary": "양호실에서 있었던 일",
		"what you did while studying": "공부하는 동안 당신이 한 일",
	};
	if (!window.robinHurtReasonsKr) {
		window.robinHurtReasonsKr = function robinHurtReasonsKr() {
			const reasons = (V.robin?.hurt?.reasons ?? []).map(reason => reasonKr[reason] ?? reason);
			return reasons.length ? formatList(reasons) : "무언가";
		};
	}
})();

/* 엘크 단지(Elk Compound) 카메라 설치 위치 - $pubfame.compound.cameras 배열엔 영문 키가 그대로
   저장되므로(원문과 동일한 내부 식별자), 화면에 표시할 때는 이 함수로 한글 명칭으로 바꿔서 출력한다. */
function getCompoundCameraLocationKr(key) {
	switch (key) {
		case "the courtyard":
			return "안뜰";
		case "the building with storage tanks":
			return "저장 탱크가 있는 건물";
		case "the building with smokestacks":
		case "the building with smoke stacks":
			return "굴뚝이 있는 건물";
		case "the central building":
			return "중앙 건물";
		default:
			return key;
	}
}
window.getCompoundCameraLocationKr = getCompoundCameraLocationKr;

function liquidcount(liquid, parts) {
	if (!setup.bodyliquid.liquidtype.includes(liquid)) return Errors.report("liquidcount 오류: 잘못된 유형", liquid);
	let count = 0;
	for (const part of parts) {
		count += V.player.bodyliquid[part][liquid];
	}
	return count;
}

function liquidclamp() {
	for (const bodypart of setup.bodyliquid.bodyparts) {
		for (const liquid of ["goo", "semen", "nectar"]) {
			V.player.bodyliquid[bodypart][liquid] = Math.clamp(V.player.bodyliquid[bodypart][liquid], 0, 5);
		}
	}
}

/* Fluid sealed in by a chastity belt, in goocount()'s units. goocount() leaves it out, so add it back where it should still count. */
function beltSealedLiquidCount(liquids = setup.bodyliquid.liquidtype) {
	const sealed = setup.bodyliquid.innerbodyparts.filter(playerBeltSealsFluid);
	return liquids.reduce((sum, liquid) => sum + liquidcount(liquid, sealed) * 3, 0);
}
window.beltSealedLiquidCount = beltSealedLiquidCount;

function goocount() {
	liquidclamp();
	const outer = setup.bodyliquid.outerbodyparts;
	const goooutsidecount = liquidcount("goo", outer);
	const semenoutsidecount = liquidcount("semen", outer);
	const nectaroutsidecount = liquidcount("nectar", outer);
	const liquidoutsidecount = goooutsidecount + semenoutsidecount + nectaroutsidecount;

	const inner = setup.bodyliquid.innerbodyparts.filter(part => !playerBeltSealsFluid(part));
	const gooinsidecount = liquidcount("goo", inner) * 3;
	const semeninsidecount = liquidcount("semen", inner) * 3;
	const nectarinsidecount = liquidcount("nectar", inner) * 3;
	const liquidinsidecount = gooinsidecount + semeninsidecount + nectarinsidecount;

	V.goooutsidecount = goooutsidecount;
	V.semenoutsidecount = semenoutsidecount;
	V.nectaroutsidecount = nectaroutsidecount;
	V.liquidoutsidecount = liquidoutsidecount;
	V.goocount = gooinsidecount + goooutsidecount;
	V.semencount = semeninsidecount + semenoutsidecount;
	V.nectarcount = nectarinsidecount + nectaroutsidecount;
	V.liquidcount = liquidinsidecount + liquidoutsidecount;
}
DefineMacro("goocount", goocount);

/**
 * Sets $allure to the calculated allure, and $attractiveness to the calculated attractiveness
 */
function calculateallure() {
	// Attractiveness Calculations
	let attractiveness;
	// Increase attractiveness by 1/3 of $beauty and 1/4 of $hairlength
	let baseattractiveness = V.beauty / 3 + V.hairlength / 4;

	if (!V.worn.over_upper.type.includes("naked")) {
		// Increase attractiveness by the reveal of the PC's upper overclothes, if the clothing slot isn't naked.
		baseattractiveness += V.worn.over_upper.reveal;
	} else {
		// Otherwise, increase attractiveness by the reveal of the PC's upper clothes.
		// If the PC is wearing overalls, halve the reveal from their upper clothing slot being naked.
		const topmult = V.worn.lower.type.includes("overalls") ? 0.5 : 1;
		baseattractiveness += V.worn.upper.reveal * topmult;

		// If the PC's upper clothing slot has the "Naked" trait, add the reveal of their under upperclothes.
		// If the PC is wearing overalls, halve the reveal from their upper underclothes.
		if (V.worn.upper.type.includes("naked")) baseattractiveness += V.worn.under_upper.reveal * topmult;
	}
	if (!V.worn.over_lower.type.includes("naked")) {
		// Increase attractiveness by the reveal of the PC's lower overclothes, if the clothing slot isn't naked.
		baseattractiveness += V.worn.over_lower.reveal;
	} else {
		// Otherwise, increase Attractiveness by the reveal of the PC's lower clothes.
		baseattractiveness += V.worn.lower.reveal;
		// If the PC's lower clothing slot has the "Naked" trait, add the reveal of their lower underclothes.
		if (V.worn.lower.type.includes("naked")) baseattractiveness += V.worn.under_lower.reveal;
	}
	attractiveness = baseattractiveness;
	/* extra attractiveness from accessories */
	for (const slot of ["head", "face", "neck", "scarf", "legs", "feet", "handheld", "earrings", "rings", "hands"]) attractiveness += V.worn[slot].reveal || 0;
	/* tf bonuses */
	const partEnabled = (tf, part) => {
		const value = V.transformationParts?.[tf]?.[part];
		return value !== undefined && value !== "disabled";
	};
	const partsDisabled = (tf, parts) => parts.filter(part => !partEnabled(tf, part)).length;
	if (partsDisabled("demon", ["horns", "tail", "wings"]) < 3) attractiveness += 500 - 100 * partsDisabled("demon", ["horns", "tail", "wings"]);
	if (partsDisabled("angel", ["halo", "wings"]) < 2) attractiveness += 500 - 150 * partsDisabled("angel", ["halo", "wings"]);
	if (partsDisabled("fallenAngel", ["halo", "wings"]) < 2) attractiveness += 500 - 150 * partsDisabled("fallenAngel", ["halo", "wings"]);
	if (partsDisabled("wolf", ["tail", "ears"]) < 2) attractiveness += 500 - 150 * partsDisabled("wolf", ["tail", "ears"]);
	if (partsDisabled("cat", ["tail", "ears"]) < 2) attractiveness += 500 - 150 * partsDisabled("cat", ["tail", "ears"]);
	if (partsDisabled("cow", ["ears", "horns", "tail"]) < 3) attractiveness += 500 - 100 * partsDisabled("cow", ["ears", "horns", "tail"]);
	if (partsDisabled("bird", ["tail", "eyes", "wings", "malar", "plumage"]) < 5)
		attractiveness += 500 - 60 * partsDisabled("bird", ["tail", "eyes", "wings", "malar", "plumage"]);
	if (partsDisabled("fox", ["ears", "tail"]) < 2) attractiveness += 750 - 225 * partsDisabled("fox", ["ears", "tail"]);
	if (partsDisabled("bunny", ["ears", "tail"]) < 2) attractiveness += 500 - 225 * partsDisabled("bunny", ["ears", "tail"]);
	if (partsDisabled("okami", ["ears", "tail", "wings"]) < 3) attractiveness += 1000 - 225 * partsDisabled("okami", ["ears", "tail", "wings"]);
	if (partsDisabled("seraphim", ["wings", "plumage"]) < 2) attractiveness += 1000 - 400 * partsDisabled("seraphim", ["wings", "plumage"]);
	if (partsDisabled("kitsune", ["ears", "tail", "cheeks"]) < 3) attractiveness += 1000 - 225 * partsDisabled("kitsune", ["ears", "tail", "cheeks"]);
	const demonPresent = ["horns", "tail", "wings"].some(part => partEnabled("demon", part));
	const angelPresent = ["halo", "wings"].some(part => partEnabled("angel", part));
	const waterDragonPresent = ["horns", "ears", "tail"].some(part => partEnabled("waterdragon", part));
	const birdPresent = partEnabled("bird", "wings");
	const bakunawaParts = [
		V.chimera?.bakunawa?.tail && partEnabled("waterdragon", "tail") && partEnabled("demon", "tail"),
		V.chimera?.bakunawa?.horns && partEnabled("waterdragon", "horns") && partEnabled("demon", "horns"),
		V.chimera?.bakunawa?.ears && partEnabled("waterdragon", "ears") && demonPresent,
	].filter(Boolean).length;
	const ryuujinParts = [
		V.chimera?.ryuujin?.tail && partEnabled("waterdragon", "tail") && angelPresent,
		V.chimera?.ryuujin?.horns && partEnabled("waterdragon", "horns") && angelPresent,
		V.chimera?.ryuujin?.halo && partEnabled("angel", "halo") && waterDragonPresent,
	].filter(Boolean).length;
	const melusineParts = [
		V.chimera?.melusine?.ears && partEnabled("waterdragon", "ears") && angelPresent && birdPresent,
		V.chimera?.melusine?.horns && partEnabled("waterdragon", "horns") && angelPresent && birdPresent,
		V.chimera?.melusine?.tail && partEnabled("waterdragon", "tail") && angelPresent && birdPresent,
		V.chimera?.melusine?.halo && partEnabled("angel", "halo") && waterDragonPresent && birdPresent,
		V.chimera?.melusine?.wings && birdPresent && angelPresent && waterDragonPresent,
	].filter(Boolean).length;
	if (bakunawaParts) attractiveness += 325 + 225 * bakunawaParts;
	if (ryuujinParts) attractiveness += 325 + 225 * ryuujinParts;
	if (melusineParts) attractiveness += 325 + 225 * melusineParts;
	/* makeup */
	for (const makeup of ["lipstick", "mascara", "eyeshadow", "blusher"]) {
		if (V.makeup[makeup]) attractiveness += 100;
	}
	/* long nails; a "groomed" signal, modest boost.
	   Cat-TF exemption: cat players' claws are retractable and sheathed during normal social contact, so the long-nail visual signal isn't on display.
	   The cat TF gets its own attractiveness from cat ears/tail above. */
	const playerHasCatClaws = Transformations.effectiveLevel("cat") >= 6;
	if (!playerHasCatClaws && V.nailslevel >= 2) {
		attractiveness += V.nailslevel >= 3 ? 150 : 75;
	}
	V.attractiveness = Math.floor(attractiveness);

	// Allure calculations
	let allure = attractiveness;

	// Allure changes from Bailey's thugs hunting the PC
	if (["town"].includes(V.location) && V.bailey.thugs && isBaileyLookingForPlayer()) allure += V.bailey.thugs.anger * 500;

	// Allure changes from the time of day and the PC's exposure. Max increase of 2.1x.
	/* night mod to base attractiveness. minus one, because it's already included into attractiveness above */
	const nightMod = Weather.dayState === "night" ? 1.5 : 1;
	allure += baseattractiveness * (nightMod - 1);
	/* bodyliquid danger */
	goocount();
	allure += (V.liquidcount + beltSealedLiquidCount()) * 50;

	// Allure changes from ear slimes
	if (V.earSlime.growth > 50) allure += (V.earSlime.growth - 50) * 10;
	/* fame mods */
	let reputationMod = 1;
	if (!["island"].includes(V.location) && !V.settings.allureIgnoresFame) {
		reputationMod = 0;
		reputationMod = Math.max(reputationMod, (V.fame.sex * 1.5) / 1000);
		reputationMod = Math.max(reputationMod, (V.fame.prostitution * 3) / 1000);
		reputationMod = Math.max(reputationMod, (V.fame.rape * 2) / 1000);
		reputationMod = Math.max(reputationMod, (V.fame.bestiality * 2) / 1000);
		reputationMod = Math.max(reputationMod, V.fame.exhibitionism / 1000);
		reputationMod = Math.max(reputationMod, V.fame.pregnancy / 1000);
		reputationMod = Math.max(reputationMod, V.fame.impreg / 1000);

		let mitigatorMod = 1;
		mitigatorMod *= 1 - V.fame.scrap / 4000;
		mitigatorMod *= 1 - V.fame.good / 4000;
		mitigatorMod *= 1 - V.fame.business / 4000;
		mitigatorMod *= 1 - V.fame.social / 4000;
		mitigatorMod *= 1 - V.fame.model / 4000;

		reputationMod *= mitigatorMod;
		// for (const badfame of ["sex", "prostitution", "rape", "bestiality", "exhibitionism", "pregnancy", "impreg"]) allure += V.fame[badfame] / 10;
		// for (const goodfame of ["good", "scrap", "business", "social", "model"]) allure -= V.fame[goodfame] / 2;
	}

	// Allure changes from the bloodmoon
	if (Time.isBloodMoon()) allure += 2000;

	// Allure changes from the "Elk-scarred" trait
	if (V.auriga_scar) allure += V.auriga_scar * 500;
	/* Tidebloom ring: the flower on it keeps giving off scent */
	if (wearingTidebloomRing()) allure += 300;
	/* DoLX: the Alpha/Beta/Omega pills give off a scent of their own. */
	allure += xchangePheromoneAllure();
	allure = Math.clamp(allure, 0, 8000);
	const baseAllure = Math.floor(allure);
	V.baseAllure = baseAllure;

	/* weighted distribution */
	allure = baseAllure * 0.05;
	allure += baseAllure * reputationMod * 0.95;
	allure += V.arousal / 5;
	/* Public exposure adds danger regardless of reputation: partial exposure +500, genital exposure +1000. */
	allure += V.exposed * 500;

	if (V.hallucinogen >= 1 && V.substanceRebalance === 1) allure *= 1 + 0.25 * (V.hallucinogen / 250);
	/* Location/Time specific modifiers */
	if (V.asylum_tunnels >= 6 && Time.dayState === "night" && V.location === "forest") allure -= 150;
	allure *= V.settings.allureModifier;
	/* Cat stance */
	if (Transformations.effectiveLevel("cat") >= 6) {
		if (V.catStance === "slink") allure *= 0.8;
		else if (V.catStance === "preen") allure *= 1.2;
	}
	if (V.moorLuck > 0) allure *= 1 - V.moorLuck / 100;
	if (V.alluretest === 1) allure = 8000 * V.settings.allureModifier;
	else if (V.alluretest === 2) allure = 0;

	/* Vanilla 0.5.12.0 added this final ceiling; without it the multipliers above could run away. */
	allure = Math.clamp(allure, 0, 16000);
	V.allure = Math.floor(allure);
}
DefineMacro("calculateallure", calculateallure);

// check exposure, tags, and wetness
function itemExposure(slot) {
	const item = V.worn[slot];
	// if you're looking to delete $overupperwetstage, $upperwetstage, $underupperwetstage, $overlowerwetstage, $lowerwetstage, or $underlowerwetstage - look here, too
	if (item.type.includes("naked") || V[slot.replace("_", "") + "wetstage"] >= 3) return 2;
	return item.exposed;
}

function exposure() {
	exposedcheck();

	V.exposed = 0;
	V.exposedRaw = 0;
	T.exposedUpper = false;
	T.exposedLower = false;

	// wraith cares not of your exposure
	if (V.possessed) {
		return;
	}

	// calculate libertine factors.
	const safeLocations = ["Bedroom", "Sleep", "Bird Tower", "Bird Hunt", "Spa Tan Underwear", "Spa Tan Curtains", "Spa Tan Naked", "Mirror"];
	if (
		// the check for safe locations might be too generous with included passage names, but seems to be working as of 0.5.4.9
		// wardrobes should not be safe locations though, as they must show what clothes are appropriate outside. if you wanna stop pc from covering themselves - use "don't cover yourself" link in the wardrobes instead of altering the libertine score.
		safeLocations.some(location => V.passage.includes(location)) &&
		V.NPCList.every(npc => !npc.fullDescription || Object.values(V.loveInterest).includes(npc.fullDescription)) &&
		!V.audiencepresent
	) {
		// alone (or with a li) in safe locations - anything goes
		V.libertine = 2;
	} else if (
		["beach", "pool", "sea", "lake", "lake_ruin"].includes(V.location) ||
		(V.location === "dance_studio" && V.worn.under_lower.type.includes("dance") && V.worn.under_upper.type.includes("dance"))
	) {
		// some places don't care about pc sporting underwear
		V.libertine = 1;
	} else {
		V.libertine = 0;
	}

	/*
		is bra or breasts visible?
	*/
	// "covered" is a strange beast and might need splitting into separate tags
	// when applied to lower - it covers under_upper. when applied to under_upper - it makes it okay to be seen. when applied to face - it doesn't cover under_upper and doesn't make face okay to be seen...
	// If under_upper is not covering or exposing/displaced exposed should be 1 because either it's underwear or PCs breasts are visible
	if (
		["over_upper", "upper"].every(slot => itemExposure(slot) >= 1) &&
		(!V.worn.lower.type.includes("overalls") || itemExposure("lower") >= 2) &&
		(!V.worn.under_upper.type.includes("torso_covering") || itemExposure("under_upper") >= 1)
	) {
		// the answer is yes
		// Only non-male appearing PCs should be exposed from underwear/breasts
		if (V.player.gender_appearance !== "m" || V.player.perceived_breastsize > 2) {
			V.exposed = 1;
			T.exposedUpper = itemExposure("under_upper") >= 1 ? 2 : 1;
		}
	}

	/*
		panties
	*/
	if (
		["over_lower", "lower"].every(slot => itemExposure(slot) >= 1) &&
		(!V.worn.under_lower.type.includes("lower_covering") || itemExposure("under_lower") >= 1)
	) {
		V.exposed = 1;
		T.exposedLower = 1;
	}

	/*
		genitals
	*/
	if (["over_lower", "lower"].every(slot => itemExposure(slot) >= 2) && itemExposure("under_lower") >= 1) {
		V.exposed = 2;
		T.exposedLower = 2;
	}

	V.exposedRaw = V.exposed;
	if (V.libertine >= V.exposed) V.exposed = 0;
	if (V.libertine >= T.exposedUpper) T.exposedUpper = 0;
	if (V.libertine >= T.exposedLower) T.exposedLower = 0;
}
DefineMacro("exposure", exposure);

/**
 * Primarily for checks in events involving children
 *
 * @param {Array <"clothes" | "bodywriting" | "fluids" | "drugs" | "all">} check / Which types to check, defaults to "all"
 * @returns {true | false} / If player's current state is inappropriate
 */
function inappropriatePlayerState(check = ["all"]) {
	if (["all", "clothes"].includesAny(check)) {
		if (V.exposed > 0 || V.exposedRaw > 0) return true;
		if (!V.worn.lower.type.includes("overalls")) {
			if (["slut shirt", "prison shirt", "prison jumpsuit", "unbound straightjacket"].includes(V.worn.upper.name)) {
				return true;
			} else if (
				!V.worn.under_upper.type.includes("torso_covering") ||
				V.worn.under_upper.reveal >= 700 ||
				integrityKeyword(V.worn.under_upper, "under_upper") === "tattered" ||
				["leotard", "unitard", "skimpy leotard", "turtleneck leotard"].includes(V.worn.under_upper.name)
			) {
				if (
					["naked", "fetish"].includes(V.worn.upper.type) ||
					V.worn.upper.reveal >= 700 ||
					integrityKeyword(V.worn.upper, "upper") === "tattered" ||
					["large towel", "towel top", "catsuit"].includes(V.worn.upper.name)
				)
					return true;
			}
		}
		if (["prison trousers", "prison jumpsuit trousers", "unbound straightjacket bottom"].includes(V.worn.lower.name)) return true;
		if (
			!V.worn.under_lower.type.includes("lower_covering") ||
			V.worn.under_lower.reveal >= 700 ||
			integrityKeyword(V.worn.under_lower, "under_lower") === "tattered" ||
			["leotard bottom", "unitard bottom", "skimpy leotard bottom", "turtleneck leotard bottom"].includes(V.worn.under_lower.name)
		) {
			if (
				["naked", "fetish"].includes(V.worn.lower.type) ||
				V.worn.lower.reveal >= 700 ||
				integrityKeyword(V.worn.lower, "lower") === "tattered" ||
				["large towel bottom", "towel skirt", "bathrobe bottom", "catsuit bottoms", "oversized button-down bottom", "oversized sweater bottom"].includes(
					V.worn.lower.name
				)
			)
				return true;
		}
		if (V.worn.face.type.includes("gag")) return true;
	}
	if (["all", "bodywriting"].includesAny(check)) {
		// May not catch every single instance of inappropriate writing, but it should catch most
		T.lewd_bodywriting_visible = false;
		bodywritingExposureCheck(true);
		Object.keys(V.skin).forEach(label => {
			if (T.skin_array.includes(label)) {
				if (
					(!["none", "Robin", "Whitney", "Kylar", "Sydney", "Avery", "Eden", "Gwylan", "Black Wolf", "Alex", "Great Hawk"].includes(V.skin[label].special) &&
						V.skin[label].lewd === 1) ||
					["slut", "bitch", "whore", "sex", "fuck", "rape", "cock", "cum", "size queen"].some(text => V.skin[label].writing.toLowerCase().includes(text))
				)
					T.lewd_bodywriting_visible = true;
			}
		});
		return T.lewd_bodywriting_visible;
	}
	if (["all", "fluids"].includesAny(check)) {
		/* Only visible fluid counts; fluid sealed behind a plug or inserted dildo can't be seen or leak */
		let liquid = setup.bodyliquid.outerbodyparts.reduce((sum, part) => sum + setup.bodyliquid.combined(part), 0);
		for (const part of setup.bodyliquid.innerbodyparts) {
			if (["vagina", "anus"].includes(part) && playerGenitalFluidLeakBlocked(part)) continue;
			liquid += setup.bodyliquid.combined(part);
		}
		if (liquid >= 1) return true;
	}
	if (["all", "drugs"].includesAny(check)) {
		if (effectiveDrunk() >= 240 || V.drugged >= 200) return true;
	}
	return false;
}
window.inappropriatePlayerState = inappropriatePlayerState;

/**
 * Fetches some or all of the PC's visible transformation parts into an array, depending on input
 *
 * @param {Array <"ears" | "wings" | "tail" | "halo" | "horns" | "plumage" | "malar" | "cheeks" | "eyes" | "heterochromia" | "pubes" | "pits">} parts / Which types to check, defaults to all
 * @returns {Array | false} / Parts that match the criteria
 */
function getTransformParts(parts = []) {
	const tfs = ["wolf", "cat", "fox", "bird", "cow", "demon", "fallenAngel", "angel"];
	const tfPartsToCheck = ["ears", "wings", "tail", "halo", "horns", "plumage", "malar", "cheeks", "eyes", "heterochromia", "pubes", "pits"];
	const tfParts = [];
	for (let i = 0; i < tfs.length; i++) {
		for (let i2 = 0; i2 < tfPartsToCheck.length; i2++) {
			if (
				(parts.includesAny(tfPartsToCheck[i2]) || !parts[0]) &&
				![undefined, "hidden", "disabled"].includes(V.transformationParts[tfs[i]][tfPartsToCheck[i2]])
			)
				tfParts.pushUnique(tfPartsToCheck[i2]);
		}
	}
	if (tfParts.length) return tfParts;
	else return false;
}
window.getTransformParts = getTransformParts;

function wetStage(amount) {
	if (amount >= 100) return 3;
	if (amount >= 80) return 2;
	if (amount >= 50) return 1;
	return 0;
}

function wetUpper(amount = 200) {
	const stage = wetStage(amount);
	// if the clothing is waterproof, protect it and layers below from getting wet
	if (waterproofCheck(V.worn.over_upper)) return;
	if (!V.worn.over_upper.type.includes("naked")) {
		V.overupperwet = Math.max(V.overupperwet, amount);
		V.overupperwetstage = Math.max(V.overupperwetstage, stage);
	}
	if (waterproofCheck(V.worn.upper)) return;
	if (!V.worn.upper.type.includes("naked")) {
		// skin wetness system is not implemented... yet?
		V.upperwet = Math.max(V.upperwet, amount);
		V.upperwetstage = Math.max(V.upperwetstage, stage);
	}
	if (waterproofCheck(V.worn.under_upper)) return;
	if (!V.worn.under_upper.type.includes("naked")) {
		V.underupperwet = Math.max(V.underupperwet, amount);
		V.underupperwetstage = Math.max(V.underupperwetstage, stage);
	}
}
DefineMacro("wetUpper", wetUpper);

function wetLower(amount = 200) {
	const stage = wetStage(amount);
	if (waterproofCheck(V.worn.over_lower)) return;
	if (!V.worn.over_lower.type.includes("naked")) {
		V.overlowerwet = Math.max(V.overlowerwet, amount);
		V.overlowerwetstage = Math.max(V.overlowerwetstage, stage);
	}
	if (waterproofCheck(V.worn.lower)) return;
	if (!V.worn.lower.type.includes("naked")) {
		V.lowerwet = Math.max(V.lowerwet, amount);
		V.lowerwetstage = Math.max(V.lowerwetstage, stage);
	}
	if (waterproofCheck(V.worn.under_lower)) return;
	if (!V.worn.under_lower.type.includes("naked")) {
		V.underlowerwet = Math.max(V.underlowerwet, amount);
		V.underlowerwetstage = Math.max(V.underlowerwetstage, stage);
	}
}
DefineMacro("wetLower", wetLower);

function wetAll(amount = 200) {
	wetUpper(amount);
	wetLower(amount);
}
DefineMacro("wetAll", wetAll);
