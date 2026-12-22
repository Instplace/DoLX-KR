const BAILEY_EXPANSION_VERSION = "0.7.0";

function baileyRevealed() {
	return V.bailey.syndrome.active === true;
}

function baileyLog(message, vars = V) {
	if (vars.debug === 1) console.log("[BaileyExpansion] " + message);
}

const BAILEY_STOCKHOLM_SCENES = ["temple", "kylar", "cafe", "whitney", "gwylan", "kick", "avery", "halloween", "eden"];

window.baileyStockholmFloor = function () {
	const pts = V.bailey.syndrome.sources;
	let floor = pts.offerDefeat === true ? 3 : pts.offer === true ? 1 : 0;
	BAILEY_STOCKHOLM_SCENES.forEach(function (k) {
		if (pts[k] === true) floor += 1;
	});
	return floor;
};

window.baileyStockholmFloorMax = function () {
	return 3 + BAILEY_STOCKHOLM_SCENES.length;
};

window.baileyMaxRent = function () {
	const modifier = V.settings.rentCostModifier || 1;
	return Math.floor(200000 * modifier);
};

const BAILEY_PRICE_RATES = { spank: 0.25, short: 0.5, medium: 1, allNight: 2.5, catEars: 1 };
window.baileyPrice = function (kind) {
	return Math.floor(window.baileyMaxRent() * BAILEY_PRICE_RATES[kind]);
};

window.baileyFlatState = function () {
	const t = Time.hour * 60 + Time.minute;
	if (t >= 330 && t < 390) return "leaving"; // 05:30 to 06:30
	if (t >= 390 && t < 1140) return "away"; // 06:30 to 19:00
	if (t >= 120 && t < 330) return "asleep"; // 02:00 to 05:30
	return "home"; // 19:00 to 02:00
};

function baileyDayToDate(day) {
	return new DateTime(Time.startDate.timeStamp + day * TimeConstants.secondsPerDay);
}
function baileyDateToDay(date) {
	return Math.floor((date.timeStamp - Time.startDate.timeStamp) / TimeConstants.secondsPerDay);
}
window.baileyWeekendClose = function (day) {
	const date = baileyDayToDate(day);
	if (date.weekDay === 7) return day + 1;
	if (date.weekDay === 1) return day;
	return baileyDateToDay(date.getPreviousWeekdayDate(1));
};

window.baileyWeeksMissed = function () {
	if (!V.bailey.mod.monogamous || V.bailey.mod.flat.weekendClosed === undefined) return 0;
	return Math.max(0, (baileyDateToDay(Time.getPreviousWeekdayDate(1)) - V.bailey.mod.flat.weekendClosed) / 7);
};

window.baileyStraying = function () {
	return window.baileyWeeksMissed() >= 2;
};

window.baileyHandsHeld = function () {
	return V.player.heldHandsWith?.some(entry => entry[0] === "Bailey") === true;
};

window.baileySafeWordIsName = function (word) {
	return V.NPCNameList.some(name => name.toLowerCase() === word.toLowerCase());
};

window.baileyCollarRegistry = [
	{ key: "reiyu_goose", pack: "Goose", label: "Goose (Reiyu 제작)" },
	{ key: "en_goose_colored", pack: "Goose", label: "Goose - 컬러 연꽃 (En 제작)" },
	{ key: "en_goose_fullcolor", pack: "Goose", label: "Goose - 풀컬러 연꽃 (En 제작)" },
	{ key: "en_goose_gold", pack: "Goose", label: "Goose - 금빛 연꽃 (En 제작)" },
	{ key: "en_goose_steel", pack: "Goose", label: "Goose - 강철빛 연꽃 (En 제작)" },
	{ key: "mj_goose", pack: "Goose", label: "Goose (MJ 제작)" },
	{ key: "snowy_vanilla", pack: "Vanilla", label: "Vanilla (Snowy 제작)" },
	{ key: "mj_vanilla", pack: "Vanilla", label: "Vanilla (MJ 제작)" },
	{ key: "rasu_mikili", pack: "Mikili", label: "Mikili (Rasu 제작)" },
	{ key: "weremane_mikili", pack: "Mikili", label: "Mikili (Weremane 제작)" },
	{ key: "anamink_au_masc", pack: "AU", label: "AU 남성형 (Anamink 제작)" },
	{ key: "anamink_au_fem", pack: "AU", label: "AU 여성형 (Anamink 제작)" },
	{ key: "anamink_au_andro", pack: "AU", label: "AU 중성형 (Anamink 제작)" },
	{ key: "mj_au_masc", pack: "AU", label: "AU 남성형 (MJ 제작)" },
	{ key: "mj_au_fem", pack: "AU", label: "AU 여성형 (MJ 제작)" },
	{ key: "mj_au_andro", pack: "AU", label: "AU 중성형 (MJ 제작)" },
	{ key: "reiyu_dmmm", pack: "DMMM", label: "DMMM (Reiyu 제작)" },
	{ key: "mj_dmmm", pack: "DMMM", label: "DMMM (MJ 제작)" },
	{ key: "mj_hikari", pack: "Hikari", label: "Hikari (MJ 제작)" },
	{ key: "mj_rayne", pack: "Rayne", label: "Rayne (MJ 제작)" },
	{ key: "dove_rayne", pack: "Rayne", label: "Rayne (Dove 제작)" },
	{ key: "mj_beeesss", pack: "Beeesss", label: "Beeesss (MJ 제작)" },
	{ key: "mj_rgraphics", pack: "R-Graphics", label: "R-Graphics (MJ 제작)" },
	{ key: "mj_goose_fem_pink", pack: "Goose", label: "Goose 여성형 핑크 (MJ 제작)" },
	{ key: "mj_goose_fem_pink_alt", pack: "Goose", label: "Goose 여성형 핑크 대체판 (MJ 제작)" },
	{ key: "mj_goose_fem_pink_lite", pack: "Goose", label: "Goose 여성형 핑크 라이트 (MJ 제작)" },
	{ key: "mj_goose_fem_silver", pack: "Goose", label: "Goose 여성형 실버 (MJ 제작)" },
	{ key: "mj_goose_masc_pink", pack: "Goose", label: "Goose 남성형 핑크 (MJ 제작)" },
	{ key: "mj_goose_masc_pink_alt", pack: "Goose", label: "Goose 남성형 핑크 대체판 (MJ 제작)" },
	{ key: "mj_goose_masc_pink_lite", pack: "Goose", label: "Goose 남성형 핑크 라이트 (MJ 제작)" },
	{ key: "mj_goose_masc_silver", pack: "Goose", label: "Goose 남성형 실버 (MJ 제작)" },
	{ key: "mj_vanilla_pink", pack: "Vanilla", label: "Vanilla 핑크 (MJ 제작)" },
	{ key: "mj_vanilla_silver", pack: "Vanilla", label: "Vanilla 실버 (MJ 제작)" },
	{ key: "mj_mikili_pink", pack: "Mikili", label: "Mikili 핑크 (MJ 제작)" },
	{ key: "mj_mikili_pink_alt", pack: "Mikili", label: "Mikili 핑크 대체판 (MJ 제작)" },
	{ key: "mj_mikili_pink_lite", pack: "Mikili", label: "Mikili 핑크 라이트 (MJ 제작)" },
	{ key: "mj_mikili_silver", pack: "Mikili", label: "Mikili 실버 (MJ 제작)" },
	{ key: "mj_au_andro_pink", pack: "AU", label: "AU 중성형 핑크 (MJ 제작)" },
	{ key: "mj_au_andro_pink_alt", pack: "AU", label: "AU 중성형 핑크 대체판 (MJ 제작)" },
	{ key: "mj_au_andro_pink_lite", pack: "AU", label: "AU 중성형 핑크 라이트 (MJ 제작)" },
	{ key: "mj_au_andro_silver", pack: "AU", label: "AU 중성형 실버 (MJ 제작)" },
	{ key: "mj_au_fem_pink", pack: "AU", label: "AU 여성형 핑크 (MJ 제작)" },
	{ key: "mj_au_fem_pink_alt", pack: "AU", label: "AU 여성형 핑크 대체판 (MJ 제작)" },
	{ key: "mj_au_fem_pink_lite", pack: "AU", label: "AU 여성형 핑크 라이트 (MJ 제작)" },
	{ key: "mj_au_fem_silver", pack: "AU", label: "AU 여성형 실버 (MJ 제작)" },
	{ key: "mj_au_masc_pink", pack: "AU", label: "AU 남성형 핑크 (MJ 제작)" },
	{ key: "mj_au_masc_pink_alt", pack: "AU", label: "AU 남성형 핑크 대체판 (MJ 제작)" },
	{ key: "mj_au_masc_pink_lite", pack: "AU", label: "AU 남성형 핑크 라이트 (MJ 제작)" },
	{ key: "mj_au_masc_silver", pack: "AU", label: "AU 남성형 실버 (MJ 제작)" },
	{ key: "mj_dmmm_pink", pack: "DMMM", label: "DMMM 핑크 (MJ 제작)" },
	{ key: "mj_dmmm_pink_alt", pack: "DMMM", label: "DMMM 핑크 대체판 (MJ 제작)" },
	{ key: "mj_dmmm_pink_lite", pack: "DMMM", label: "DMMM 핑크 라이트 (MJ 제작)" },
	{ key: "mj_dmmm_silver", pack: "DMMM", label: "DMMM 실버 (MJ 제작)" },
	{ key: "mj_rgraphics_pink", pack: "R-Graphics", label: "R-Graphics 핑크 (MJ 제작)" },
	{ key: "mj_rgraphics_pink_alt", pack: "R-Graphics", label: "R-Graphics 핑크 대체판 (MJ 제작)" },
	{ key: "mj_rgraphics_pink_lite", pack: "R-Graphics", label: "R-Graphics 핑크 라이트 (MJ 제작)" },
	{ key: "mj_rgraphics_silver", pack: "R-Graphics", label: "R-Graphics 실버 (MJ 제작)" },
	{ key: "mj_rayne_pink", pack: "Rayne", label: "Rayne 핑크 (MJ 제작)" },
	{ key: "mj_rayne_pink_alt", pack: "Rayne", label: "Rayne 핑크 대체판 (MJ 제작)" },
	{ key: "mj_rayne_pink_lite", pack: "Rayne", label: "Rayne 핑크 라이트 (MJ 제작)" },
	{ key: "mj_rayne_silver", pack: "Rayne", label: "Rayne 실버 (MJ 제작)" },
	{ key: "mj_beeesss_pink", pack: "Beeesss", label: "Beeesss 핑크 (MJ 제작)" },
	{ key: "mj_beeesss_silver", pack: "Beeesss", label: "Beeesss 실버 (MJ 제작)" },
];

function syncBaileyDom() {
	const bailey = C.npc.Bailey;

	["dom", "love"].forEach(function (stat) {
		const old = V["bailey_" + stat];
		if (old === undefined) return;
		if (Number.isFinite(old) && bailey[stat] !== old) {
			baileyLog("Migrated $bailey_" + stat + " " + old + " -> C.npc.Bailey." + stat);
			bailey[stat] = old;
		}
		delete V["bailey_" + stat];
	});

	if (!Number.isFinite(bailey.dom)) bailey.dom = baileyRevealed() ? 100 : 50;
	if (!Number.isFinite(bailey.love)) bailey.love = 0;
	if (!Number.isFinite(V.bailey.syndrome.build)) V.bailey.syndrome.build = 0;

	if (V.bailey.mod.initialised !== true) {
		if (bailey.dom === 0) {
			bailey.dom = baileyRevealed() ? 100 : 50;
			baileyLog("Initialized C.npc.Bailey.dom -> " + bailey.dom);
		}
		V.bailey.mod.initialised = true;
	}
	if (bailey.outfits) {
		const retired = ["business", "maleFormal1", "femaleFormal1", "townBlazer", "townCoat"];
		if (bailey.outfits.some(name => retired.includes(name)) || !bailey.outfits.includes("baileyJacket")) {
			bailey.outfits = bailey.outfits.filter(name => !retired.includes(name));
			bailey.outfits.pushUnique("townTurtleneck", "baileyJacket");
			baileyLog("Reset Bailey's outfits to vanilla's");
		}
	}

	const floor = window.baileyStockholmFloor();
	if (V.bailey.syndrome.build < floor) {
		baileyLog("Raised $bailey.syndrome.build " + V.bailey.syndrome.build + " -> " + floor);
		V.bailey.syndrome.build = floor;
	}

	enforceBaileyState();
}

function enforceBaileyState() {
	const bailey = C.npc.Bailey;
	if (baileyRevealed() && bailey.dom !== 100) bailey.dom = 100;
	if (V.bailey.mod.monogamous === true && bailey.pregnancyAvoidance !== 0) {
		baileyLog("Monogamous Bailey pregnancyAvoidance " + bailey.pregnancyAvoidance + " -> 0");
		bailey.pregnancyAvoidance = 0;
	}
}

function markStoodUp() {
	V.bailey.mod.dates.pcStoodUp = true;
	V.bailey.mod.brat.points = Math.clamp(V.bailey.mod.brat.points + 2, 0, 20);
	if (!V.bailey.mod.brat.reasons.includes("stoodup")) V.bailey.mod.brat.reasons.push("stoodup");
}

function checkStoodUp() {
	if (V.bailey.mod.dates.scheduled) {
		if (!V.bailey.mod.dates.attended) markStoodUp();
		V.bailey.mod.dates.scheduled = false;
		V.bailey.mod.dates.attended = false;
	}
	if (V.bailey.mod.dates.allNightScheduled) {
		if (!V.bailey.mod.dates.attended) markStoodUp();
		V.bailey.mod.dates.allNightScheduled = false;
		V.bailey.mod.dates.attended = false;
	}
}

window.baileyDailyEffects = function () {
	checkStoodUp();
	if (V.bailey.syndrome.active === true) C.npc.Bailey.lust += V.bailey.mod.monogamous ? 2 : 1;
};

window.baileyCollarImages = {};
window.baileyCollarImages.custom = (function () {
	try {
		return localStorage.getItem("baileyCollarCustom") || null;
	} catch (e) {
		return null;
	}
})();

const customCollarSrcs = ["full", "frayed", "torn", "tattered"].flatMap(function (n) {
	return ["img/clothes/neck/baileys_collar_custom/" + n + ".png", "img2/clothes/neck/baileys_collar_custom/" + n + ".png"];
});
let customCollarCanvas = null;

function sidebarModel() {
	const cache = Renderer.CanvasModelCaches.main;
	return cache && cache.sidebar ? cache.sidebar : null;
}

function redrawCollar() {
	const model = sidebarModel();
	if (model && model.canvas) Renderer.refreshLayer(model, "neck");
}

function seedCustomCollar() {
	if (!customCollarCanvas) return;
	customCollarSrcs.forEach(function (src) {
		Renderer.ImageCaches[src] = customCollarCanvas;
		delete Renderer.ImageErrors[src];
	});
}

function customCollarSeeded() {
	if (!customCollarCanvas) return true;
	return customCollarSrcs.every(function (src) {
		return Renderer.ImageCaches[src] === customCollarCanvas && !Renderer.ImageErrors[src];
	});
}

function decodeCustomCollar(dataUri, done) {
	const img = new Image();
	img.onload = function () {
		const height = Renderer.CanvasModels.main.height;
		const c = document.createElement("canvas");
		c.width = height * (img.width / img.height);
		c.height = height;
		const ctx = c.getContext("2d");
		ctx.imageSmoothingEnabled = false;
		ctx.drawImage(img, 0, 0, c.width, c.height);
		customCollarCanvas = c;
		seedCustomCollar();
		redrawCollar();
		if (done) done();
	};
	img.onerror = function () {
		console.log("[BaileyExpansion] Custom collar image failed to decode");
	};
	img.src = dataUri;
}

if (window.baileyCollarImages.custom) decodeCustomCollar(window.baileyCollarImages.custom);

function clearCustomCollar() {
	customCollarCanvas = null;
	customCollarSrcs.forEach(function (src) {
		delete Renderer.ImageCaches[src];
		delete Renderer.ImageErrors[src];
	});
}

function collarArtKey() {
	let key = V.bailey.mod.collar.art || "reiyu_goose";
	if (key === "custom" && !window.baileyCollarImages.custom) key = "reiyu_goose";
	if (
		key !== "custom" &&
		!window.baileyCollarRegistry.some(function (e) {
			return e.key === key;
		})
	)
		key = "reiyu_goose";
	return key;
}

function applyCollarArt(key) {
	const target = "baileys_collar_" + key;
	let changed = false;
	setup.clothes.neck.forEach(function (c) {
		if (c.name === "Bailey's collar" && c.variable !== target) {
			c.variable = target;
			changed = true;
		}
	});
	if (V.worn.neck.name === "Bailey's collar" && V.worn.neck.variable !== target) {
		V.worn.neck.variable = target;
		changed = true;
	}
	const model = sidebarModel();
	const snap = model && model.options.worn ? model.options.worn.neck.setup : null;
	if (snap && snap.name === "Bailey's collar" && snap.variable !== target) {
		snap.variable = target;
		changed = true;
	}
	if (key === "custom" && !customCollarSeeded()) {
		seedCustomCollar();
		changed = true;
	}
	if (changed) redrawCollar();
}

function selectCollarArt(key) {
	V.bailey.mod.collar.art = key;
	applyCollarArt(collarArtKey());
}

window.baileyCollarUpload = function () {
	const input = document.createElement("input");
	input.type = "file";
	input.accept = "image/png,image/webp,image/jpeg,image/gif";
	input.style.display = "none";
	input.addEventListener("change", function (ev) {
		const file = ev.target.files[0];
		if (!file) return;
		if (file.size > 2 * 1024 * 1024) {
			alert("이미지가 너무 큽니다(최대 2MB). 더 작은 파일을 골라 주십시오.");
			return;
		}
		const reader = new FileReader();
		reader.onload = function (e) {
			const dataUri = e.target.result;
			try {
				localStorage.setItem("baileyCollarCustom", dataUri);
			} catch (err) {
				alert("사용자 지정 목줄을 저장하지 못했습니다. localStorage가 가득 찼거나 꺼져 있습니다.");
				return;
			}
			window.baileyCollarImages.custom = dataUri;
			decodeCustomCollar(dataUri, function () {
				selectCollarArt("custom");
				refreshCollarListbox();
			});
		};
		reader.onerror = function () {
			alert("파일을 읽지 못했습니다. 다른 이미지를 시도해 주십시오.");
		};
		reader.readAsDataURL(file);
	});
	document.body.appendChild(input);
	input.click();
	setTimeout(function () {
		input.remove();
	}, 1000);
};

window.baileyCollarRemoveCustom = function () {
	try {
		localStorage.removeItem("baileyCollarCustom");
	} catch (e) {}
	window.baileyCollarImages.custom = null;
	clearCustomCollar();
	if (V.bailey.mod.collar.art === "custom") selectCollarArt("reiyu_goose");
	refreshCollarListbox();
};

function refreshCollarListbox() {
	const box = document.querySelector("#collar-listbox");
	if (!box) return;
	$(box).empty();
	// eslint-disable-next-line no-new
	new Wikifier(box, "<<lotus_listbox>>");
}

$(document).on("change", "#collar-listbox select", function () {
	selectCollarArt(this.value);
});

let synced = false;
$(document).on(":onloadsave", function (event, { save }) {
	save.state.history.forEach(function (moment, index) {
		const moved = prepareBaileyVars(moment.variables);
		if (moved && index === save.state.index) baileyLog("Migrated " + moved + " old variables", moment.variables);
	});
	synced = false;
});

function baileyInGame() {
	return V.NPCName !== undefined && C.npc.Bailey.init === 1 && V.bailey?.mod !== undefined;
}

$(document).on(":passagestart", function () {
	if (V.NPCName === undefined) return;
	if (V.bailey && !V.bailey.mod) prepareBaileyVars(V);
	if (!baileyInGame()) return;
	if (!synced) {
		synced = true;
		syncBaileyDom();
		const key = collarArtKey();
		if (key !== V.bailey.mod.collar.art && V.bailey.mod.collar.art !== undefined) V.bailey.mod.collar.art = key;
		applyCollarArt(key);
	} else if (V.bailey.mod.collar.art === "custom" && !customCollarSeeded()) {
		seedCustomCollar();
		redrawCollar();
	}
});

$(document).one(":storyready", function () {
	statDisplay.create("gbaileystock", () => statDisplay.statChange(baileyRevealed() ? "스톡홀름 증후군" : "???", 1, "bailey-stockholm"));
	statDisplay.create("gbrattax", pennies => (pennies > 0 ? statDisplay.statChange(window.formatMoney(pennies) + " 말썽 세금", 1, "pink") : ""));
	statDisplay.create("gbaileyMood", amount => statDisplay.statChange("기분", amount, amount > 0 ? "green" : "red"));

	const passage = document.querySelector(".passage");
	if (passage && State.passage === "Start") {
		const el = document.createElement("div");
		el.id = "bailey-mod-indicator";
		el.className = "bailey-stockholm";
		el.style.textAlign = "center";
		el.style.marginTop = "1em";
		el.style.marginBottom = "1em";
		el.textContent = "Reiyu의 베일리 확장 모드 v" + BAILEY_EXPANSION_VERSION + " (X-체인지용) — 적용 중";
		passage.insertBefore(el, passage.firstChild);
	}

	if (!setup.loveInterestNpc.includes("Bailey")) {
		setup.loveInterestNpc.unshift("Bailey");
		baileyLog("Bailey added to start of loveInterestNpc list");
	}
});

const BAILEY_RENAMED_VARS = {
	syndromebailey: "syndromeBailey",
	syndromebaileybuild: "syndromeBaileyBuild",
	bailey_ambush_advantage: "baileyAmbushAdvantage",
	bailey_avery_rescue_active: "baileyAveryRescueActive",
	bailey_avery_resume_combat: "baileyAveryResumeCombat",
	bailey_brat: "baileyBrat",
	bailey_catears: "baileyCatEars",
	bailey_collar_art: "baileyCollarArt",
	bailey_collar_taken: "baileyCollarTaken",
	bailey_date_allnight: "baileyDateAllNight",
	bailey_date_allnight_scheduled: "baileyDateAllNightScheduled",
	bailey_date_attended: "baileyDateAttended",
	bailey_date_bill: "baileyDateBill",
	bailey_date_medium: "baileyDateMedium",
	bailey_date_missed: "baileyDateMissed",
	bailey_date_pc_paid: "baileyDatePcPaid",
	bailey_date_scheduled: "baileyDateScheduled",
	bailey_date_short: "baileyDateShort",
	bailey_desk_offered: "baileyDeskOffered",
	bailey_fight_sex: "baileyFightSex",
	bailey_flat_dragged: "baileyFlatDragged",
	bailey_gala: "baileyGala",
	bailey_gift_toy: "baileyGiftToy",
	bailey_halloween_asked: "baileyHalloweenAsked",
	bailey_halloween_attended: "baileyHalloweenAttended",
	bailey_halloween_scheduled: "baileyHalloweenScheduled",
	bailey_kick_returning: "baileyKickReturning",
	bailey_mathsphoto: "baileyMathsPhoto",
	bailey_monogamous: "baileyMonogamous",
	bailey_nightmare_restless: "baileyNightmareRestless",
	bailey_offered: "baileyOffered",
	bailey_office_gift: "baileyOfficeGift",
	bailey_office_mast_catch: "baileyOfficeMastCatch",
	bailey_office_mast_catcher: "baileyOfficeMastCatcher",
	bailey_office_seduced_this_cycle: "baileyOfficeSeducedThisCycle",
	bailey_rbe_init: "baileyRbeInit",
	bailey_sleep_config: "baileySleepConfig",
	bailey_spank_choice: "baileySpankChoice",
	bailey_spank_clean: "baileySpankClean",
	bailey_spank_count: "baileySpankCount",
	bailey_title: "baileyTitle",
	bailey_title_from: "baileyTitleFrom",
	bailey_vent_fight: "baileyVentFight",
	bailey_vent_seen: "baileyVentSeen",
	bailey_weekend_closed: "baileyWeekendClosed",
	bailey_weekend_round: "baileyWeekendRound",
	bailey_weekend_visits: "baileyWeekendVisits",
	bailey_whitney_dom_entry: "baileyWhitneyDomEntry",
	bailey_wraith_seen: "baileyWraithSeen",
	baileywhitneyoutcome: "baileyWhitneyOutcome",
	christmas_bailey_lotus_day: "christmasBaileyLotusDay",
	christmas_gift_bailey: "christmasGiftBailey",
	christmas_gift_bailey_given: "christmasGiftBaileyGiven",
	christmas_gift_bailey_wrapped: "christmasGiftBaileyWrapped",
	date_short_intimidated: "baileyDateShortIntimidated",
	date_short_leaned: "baileyDateShortLeaned",
	date_short_listened: "baileyDateShortListened",
	date_short_stole: "baileyDateShortStole",
	stockholm_points: "baileyStockholmPoints",
	bratTax: "baileyBratTax",
	safeWordEncounter: "baileySafeWordEncounter",
	wraithPool: "baileyWraithPool",
	wraithResisted: "baileyWraithResisted",
};
const BAILEY_RETIRED_VARS = [
	"bailey_handhold_weapon",
	"baileyHandholdWeapon",
	"date_short_npc",
	"date_medium_goon1",
	"date_medium_goon2",
	"date_medium_waiter",
	"baileywhitneyround",
	"bailey_catears_price",
	"bailey_spank_price",
	"bailey_date_medium_price",
	"bailey_date_allnight_price",
	"bailey_kick_return",
	"bailey_monogamy_unlocked",
	"bailey_title_unlocked",
	"date_short_position",
	"baileyQuestStage",
	"baileyFirstSeen",
	"baileywhitneysex",
	"bailey_allnight_early_sex",
	"bailey_allnight_masturbation_caught",
	"bailey_flat_known",
	"bailey_kept_photo",
	"bailey_photo_seen",
	"bailey_halloween_score",
	"bailey_halloween_topics",
	"bailey_halloween_cycle",
	"bailey_halloween_guests_met",
	"bailey_halloween_steal_caught",
	"bailey_lust_lastday",
	"baileyLustLastDay",
	"bailey_date_sched_day",
	"baileyDateSchedDay",
];
const BAILEY_SEEN_FLAGS = {
	bailey_wolfsuit_seen: "wolfsuit",
	bailey_lure_received: "lure",
	baileycollar: "collar",
	bailey_lotus_seen: "lotus",
	bailey_papers_caught: "papersCaught",
};
const BAILEY_SEEN_OBJECTS = {
	bailey_rent_seen: "rent",
	bailey_town: "town",
	bailey_gossip_seen: "gossip",
	bailey_offered_seen: "offer",
};
const BAILEY_MOVED_VARS = {
	baileyAmbushAdvantage: "bailey.mod.ambushAdvantage",
	baileyAveryRescueActive: "bailey.mod.avery.rescueActive",
	baileyAveryResumeCombat: "bailey.mod.avery.resumeCombat",
	baileyBrat: "bailey.mod.brat",
	baileyBratTax: "bailey.mod.brat.tax",
	baileyCardWins: "bailey.mod.avery.cardWins",
	baileyCatEars: "bailey.mod.catEars",
	baileyCatchCounter: "bailey.mod.catchCounter",
	baileyCoffee: "bailey.mod.coffee",
	baileyCollarArt: "bailey.mod.collar.art",
	baileyCollarTaken: "bailey.mod.collar.taken",
	baileyDateAllNight: "bailey.mod.dates.timesAllNight",
	baileyDateAllNightScheduled: "bailey.mod.dates.allNightScheduled",
	baileyDateAttended: "bailey.mod.dates.attended",
	baileyDateBill: "bailey.mod.dates.bill",
	baileyDateMedium: "bailey.mod.dates.timesMedium",
	baileyDateMissed: "bailey.mod.dates.pcStoodUp",
	baileyDatePcPaid: "bailey.mod.dates.pcPaid",
	baileyDateScheduled: "bailey.mod.dates.scheduled",
	baileyDateShort: "bailey.mod.dates.timesShort",
	baileyDateShortIntimidated: "bailey.mod.dates.short.intimidated",
	baileyDateShortLeaned: "bailey.mod.dates.short.leaned",
	baileyDateShortListened: "bailey.mod.dates.short.listened",
	baileyDateShortStole: "bailey.mod.dates.short.stole",
	baileyDeskOffered: "bailey.mod.office.pcOfferedUnderDesk",
	baileyFightSex: "bailey.mod.flat.fightSex",
	baileyFlatDragged: "bailey.mod.flat.pcDraggedHome",
	baileyGala: "bailey.mod.halloween.gala",
	baileyGiftToy: "bailey.mod.giftToy",
	baileyHalloweenAsked: "bailey.mod.halloween.asked",
	baileyHalloweenAttended: "bailey.mod.halloween.attended",
	baileyHalloweenScheduled: "bailey.mod.halloween.scheduled",
	baileyKickReturning: "bailey.mod.kickReturning",
	baileyMathsPhoto: "bailey.mod.mathsPhoto",
	baileyMonogamous: "bailey.mod.monogamous",
	baileyNightmareRestless: "bailey.mod.nightmareRestless",
	baileyOffered: "bailey.mod.timesPcOfferedSelf",
	baileyOfficeGift: "bailey.mod.office.giftOnDesk",
	baileyOfficeMastCatch: "bailey.mod.office.mastCatch",
	baileyOfficeMastCatcher: "bailey.mod.office.mastCatcher",
	baileyOfficeSeduced: "bailey.mod.office.seduced",
	baileyOfficeSeducedThisCycle: "bailey.mod.office.seducedThisCycle",
	baileyRbeInit: "bailey.mod.initialised",
	baileySafeWord: "bailey.mod.safeWord.word",
	baileySafeWordEncounter: "bailey.mod.safeWord.encounter",
	baileySafeWordEntry: "bailey.mod.safeWord.entry",
	baileySeen: "bailey.mod.seen",
	baileySleepConfig: "bailey.mod.flat.sleepArrangement",
	baileySpankChoice: "bailey.mod.office.spank.choice",
	baileySpankClean: "bailey.mod.office.spank.clean",
	baileySpankCount: "bailey.mod.office.spank.count",
	baileyStockholmPoints: "bailey.syndrome.sources",
	baileyTitle: "bailey.mod.title",
	baileyTitleFrom: "bailey.mod.titleChosenFrom",
	baileyUniqueComments: "bailey.mod.sex.encounterLinesSaid",
	baileyVentFight: "bailey.mod.flat.ventFight",
	baileyVentSeen: "bailey.mod.flat.ventSeen",
	baileyWarming: "bailey.mod.office.warming",
	baileyWatchingMasturbation: "bailey.mod.sex.watchingPcMasturbate",
	baileyWeekendClosed: "bailey.mod.flat.weekendClosed",
	baileyWeekendRound: "bailey.mod.flat.weekendRound",
	baileyWeekendVisits: "bailey.mod.flat.weekendVisits",
	baileyWhitneyDomEntry: "bailey.mod.whitney.domEntry",
	baileyWhitneyOutcome: "bailey.mod.whitney.outcome",
	baileyWraithPool: "bailey.mod.wraith.linePool",
	baileyWraithResisted: "bailey.mod.wraith.resisted",
	baileyWraithSeen: "bailey.mod.wraith.timesSeen",
	christmasBaileyLotusDay: "bailey.mod.christmas.lotusDay",
	christmasGiftBailey: "bailey.mod.christmas.gift",
	christmasGiftBaileyGiven: "bailey.mod.christmas.given",
	christmasGiftBaileyWrapped: "bailey.mod.christmas.wrapped",
	syndromeBailey: "bailey.syndrome.active",
	syndromeBaileyBuild: "bailey.syndrome.build",
};
const BAILEY_MOVED_DAILY = {
	baileyDate: "date",
	baileyFlatKnocked: "flatKnocked",
	baileyFlatVent: "flatVent",
	baileyFlirt: "flirt",
	baileyOfficeMast: "officeMast",
	baileyOfficeSex: "officeSex",
	baileySpankingProper: "spankingProper",
	baileyStripClub: "stripClub",
};
const BAILEY_MOVED_WEEKLY = {
	baileyDanceSeen: "danceSeen",
	baileyEdenLake: "edenLake",
	baileyMonogamyWarning: "monogamyWarning",
	baileyOfficeMastCaught: "officeMastCaught",
	baileyOrphanGossip: "orphanGossip",
	baileyTfSeen: "tfSeen",
	gardenBaileyLotus: "lotusGarden",
	streetBailey: "street",
};
const BAILEY_BOOLEAN_VARS = [
	"bailey.mod.avery.rescueActive",
	"bailey.mod.avery.resumeCombat",
	"bailey.mod.dates.scheduled",
	"bailey.mod.dates.allNightScheduled",
	"bailey.mod.dates.attended",
	"bailey.mod.dates.pcStoodUp",
	"bailey.mod.sex.watchingPcMasturbate",
	"bailey.mod.christmas.given",
	"bailey.mod.christmas.wrapped",
];
const BAILEY_DEFAULTS = {
	syndrome: { active: false, build: 0, sources: {} },
	mod: {
		title: "Bailey",
		monogamous: false,
		seen: [],
		timesPcOfferedSelf: 0,
		catEars: 0,
		catchCounter: 0,
		sex: {},
		brat: { points: 0, reasons: [], tax: 0 },
		dates: { timesShort: 0, timesMedium: 0, timesAllNight: 0, short: {} },
		office: { pcOfferedUnderDesk: 0, spank: {} },
		flat: { ventSeen: 0, weekendVisits: 0 },
		safeWord: {},
		wraith: { timesSeen: 0 },
		christmas: {},
		halloween: {},
		collar: {},
		avery: {},
		whitney: {},
	},
};

function migrateRenamedVars(vars) {
	let moved = 0;
	Object.entries(BAILEY_SEEN_FLAGS).forEach(function ([from, entry]) {
		if (vars[from] === undefined) return;
		if (vars[from]) (vars.baileySeen ??= []).pushUnique(entry);
		delete vars[from];
		moved++;
	});
	Object.entries(BAILEY_SEEN_OBJECTS).forEach(function ([from, prefix]) {
		if (vars[from] === undefined) return;
		Object.keys(vars[from]).forEach(function (key) {
			if (vars[from][key]) (vars.baileySeen ??= []).pushUnique(prefix + key.toUpperFirst());
		});
		delete vars[from];
		moved++;
	});
	Object.entries(BAILEY_RENAMED_VARS).forEach(function ([from, to]) {
		if (vars[from] === undefined) return;
		vars[to] = vars[from];
		delete vars[from];
		moved++;
	});
	BAILEY_RETIRED_VARS.forEach(function (name) {
		if (vars[name] === undefined) return;
		delete vars[name];
		moved++;
	});
	if (vars.baileyStockholmPoints?.offer_defeat !== undefined) {
		vars.baileyStockholmPoints.offerDefeat = vars.baileyStockholmPoints.offer_defeat;
		delete vars.baileyStockholmPoints.offer_defeat;
	}
	if (vars.weekly?.baileyTFseen !== undefined) {
		vars.weekly.baileyTfSeen = vars.weekly.baileyTFseen;
		delete vars.weekly.baileyTFseen;
	}
	if (vars.bailey_weekend_lastvisit !== undefined) {
		vars.baileyWeekendClosed ??= window.baileyWeekendClose(vars.bailey_weekend_lastvisit);
		delete vars.bailey_weekend_lastvisit;
	}
	return moved;
}

function migrateLegacyStockholm(vars) {
	let moved = 0;
	if (vars.stockholm_active !== undefined) {
		vars.syndromeBailey = vars.stockholm_active === true;
		delete vars.stockholm_active;
		moved++;
	}
	if (vars.stockholm_bailey !== undefined) {
		const build = Number(vars.stockholm_bailey);
		vars.syndromeBaileyBuild = Number.isFinite(build) ? build : 0;
		delete vars.stockholm_bailey;
		moved++;
	}
	return moved;
}

function setPath(root, path, value) {
	const keys = path.split(".");
	const last = keys.pop();
	let obj = root;
	keys.forEach(function (key) {
		obj = obj[key] ??= {};
	});
	if (Array.isArray(obj[last]) && Array.isArray(value)) value.forEach(item => obj[last].pushUnique(item));
	else obj[last] = value;
}

function getPath(root, path) {
	return path.split(".").reduce((obj, key) => obj?.[key], root);
}

function moveVars(from, to, table) {
	let moved = 0;
	Object.entries(table).forEach(function ([name, path]) {
		if (from[name] === undefined) return;
		setPath(to, path, from[name]);
		delete from[name];
		moved++;
	});
	return moved;
}

function fillDefaults(target, defaults) {
	Object.entries(defaults).forEach(function ([key, value]) {
		if (target[key] === undefined) target[key] = clone(value);
		else if (value !== null && typeof value === "object" && !Array.isArray(value)) fillDefaults(target[key], value);
	});
}

window.baileyPrepareVars = function () {
	return prepareBaileyVars(V);
};

function prepareBaileyVars(vars) {
	if (!vars.bailey) return 0;
	let moved = migrateRenamedVars(vars) + migrateLegacyStockholm(vars) + moveVars(vars, vars, BAILEY_MOVED_VARS);
	vars.daily.bailey ??= {};
	vars.daily.bailey.mod ??= {};
	vars.weekly.bailey ??= {};
	vars.weekly.bailey.mod ??= {};
	moved += moveVars(vars.daily, vars.daily.bailey.mod, BAILEY_MOVED_DAILY) + moveVars(vars.weekly, vars.weekly.bailey.mod, BAILEY_MOVED_WEEKLY);
	fillDefaults(vars.bailey, BAILEY_DEFAULTS);
	BAILEY_BOOLEAN_VARS.forEach(function (path) {
		const value = getPath(vars, path);
		if (typeof value === "number") setPath(vars, path, value === 1);
	});
	vars.bailey.mod.title = String(vars.bailey.mod.title).replace(/[<>]/g, "").trim().slice(0, 15) || "Bailey";
	return moved;
}
