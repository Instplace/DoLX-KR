/** Where the Ivory Wraith walks next from each place, on its way to the orphanage. */
const quietusWalkRoute = {
	"Lake Depths": "Lake Shallows",
	"Lake Depths Ice": "Lake Shallows Ice",
	"Lake Shallows": "Lake Shore",
	"Lake Shallows Ice": "Lake Shore",
	"Lake Campsite": "Lake Shore",
	"Lake Fishing Rock": "Lake Shore",
	"Lake Firepit": "Lake Shore",
	"Lake Waterfall": "Lake Shore",
	"Lake Shore": "Forest",
	"Nightingale Street": "Park",
	Park: "High Street",
	"Elk Street": "High Street",
	"High Street": "Commercial Alleyways",
	"Oxford Street": "Commercial Alleyways",
	"Starfish Street": "Commercial Alleyways",
	"Commercial Alleyways": "Connudatus Street",
	"Connudatus Street": "Residential Alleyways",
	"Cliff Street": "Residential Alleyways",
	"Wolf Street": "Residential Alleyways",
	"Danube Street": "Residential Alleyways",
	"Barb Street": "Residential Alleyways",
	"Residential Alleyways": "Domus Street",
	"Domus Street": "Quietus Arrival",
	"Mansion Garden": "Wraith Snatched Mansion Leave",
};

/**
 * Whether the wraith walks the possessed PC to the orphanage for Quietus, on a blood moon night.
 * False for the rest of a possession once the player chose "Lake.", until <<clearWraith>> resets it.
 *
 * @returns {boolean}
 */
function canStartQuietus() {
	return (
		!V.quietusSeen &&
		!V.ivoryWraith.possession.pcChoseLake &&
		V.saved_orphanage_picture >= 1 &&
		!!V.avery_fate &&
		V.loft_known === 1 &&
		Memories.IvoryWraith.has("pcFinishedSchismVision") &&
		["evening", "morning"].includes(V.moonstate)
	);
}
window.canStartQuietus = canStartQuietus;

/**
 * The next place on the Ivory Wraith's walk to the orphanage, or null to keep its usual route.
 *
 * @param {string} passage
 * @returns {string | null}
 */
function getQuietusWalkNext(passage) {
	if (passage === "Orphanage Loft") return V.quietusLoft ? "Quietus Intro Loft 2" : null;
	if (!canStartQuietus()) return null;
	switch (passage) {
		case "Bedroom":
			return V.nextPassageCheck ? "Quietus Intro" : null;
		case "Forest":
			return V.forest > 15 ? "Forest" : "Nightingale Street";
	}
	return quietusWalkRoute[passage] ?? null;
}
window.getQuietusWalkNext = getQuietusWalkNext;

const quietusDays = {
	start: [2004, 11, 5],
	firstSale: [2004, 11, 6],
	consoleSunday: [2004, 11, 7],
	averyRemyFirst: [2004, 11, 8],
	secondSale: [2004, 11, 13],
	edenReturn: [2004, 11, 14],
	averyRemyLast: [2004, 11, 19],
	thirdSale: [2004, 11, 20],
	flintyInjuredBy: [2004, 11, 25],
	fourthSale: [2004, 11, 27],
	homecoming: [2004, 12, 1],
	afterHomecoming: [2004, 12, 2],
	fifthSale: [2004, 12, 4],
	films: [2004, 12, 7],
	apology: [2004, 12, 11],
	friendsSunday: [2004, 12, 12],
	shoppingAsk: [2004, 12, 13],
	decoratingStart: [2004, 12, 14],
	decorating: [2004, 12, 15],
	preparation1: [2004, 12, 16],
	preparation2: [2004, 12, 17],
	shoppingDay: [2004, 12, 18],
	pudding: [2004, 12, 19],
	weekOff: [2004, 12, 20],
	snowballFight: [2004, 12, 22],
	christmasEve: [2004, 12, 24],
	christmas: [2004, 12, 25],
	teardown: [2004, 12, 26],
	festivalTalk: [2004, 12, 27],
	crossbow: [2004, 12, 28],
	gardenThanks: [2004, 12, 29],
	loftTalk: [2004, 12, 30],
	newYearsEve: [2004, 12, 31],
	newYear: [2005, 1, 1],
	lastSunday: [2005, 1, 2],
	lastNight: [2005, 1, 7],
	lastSale: [2005, 1, 8],

	afterFirstSale: [2004, 11, 7],
	afterSecondSale: [2004, 11, 14],
	afterThirdSale: [2004, 11, 21],
	afterFourthSale: [2004, 11, 28],
	afterFifthSale: [2004, 12, 5],
	afterApology: [2004, 12, 11],
	beforeLastSale: [2005, 1, 3],
};

/**
 * The date of a named day in quietusDays, at 07:00.
 *
 * @param {string} name The name of a day in quietusDays.
 * @returns {DateTime}
 */
function getQuietusDay(name) {
	const day = quietusDays[name];
	if (!day) throw new Error(`getQuietusDay: there is no day named "${name}". Please come to the Discord and share your save file in the #bug-reports channel.`);
	return new DateTime(day[0], day[1], day[2], 7, 0);
}
window.getQuietusDay = getQuietusDay;

/**
 * Whether a date falls on a named day.
 *
 * @param {string} name The name of a day in quietusDays.
 * @param {DateTime} date
 * @returns {boolean}
 */
function isQuietusDay(name, date) {
	return date.midnight.timeStamp === getQuietusDay(name).midnight.timeStamp;
}
window.isQuietusDay = isQuietusDay;

const quietusExpectedSales = ["firstSale", "secondSale", "thirdSale", "fourthSale", "fifthSale", "apology", "lastSale"];

/**
 * The next day Bcrush expects to be sold, or null.
 *
 * @param {DateTime} date
 * @returns {DateTime | null}
 */
function getQuietusNextExpectedSaleDate(date) {
	for (const name of quietusExpectedSales) {
		if (name === "apology" && V.quietus.apologyRead) continue;
		const saleDate = getQuietusDay(name);
		if (isQuietusDay(name, date) ? date.hour < 9 : saleDate.timeStamp > date.timeStamp) return saleDate;
	}
	return null;
}
window.getQuietusNextExpectedSaleDate = getQuietusNextExpectedSaleDate;

/**
 * Whether Bcrush sleeps in on a date.
 *
 * @param {DateTime} date
 * @returns {boolean}
 */
function isQuietusLateWakeDay(date) {
	return !Time.isSchoolDay(date) && date.weekDay !== 7 && !isQuietusDay("christmas", date);
}
window.isQuietusLateWakeDay = isQuietusLateWakeDay;

/**
 * Outings Bcrush can go on on a date: one on a school day, two otherwise.
 *
 * @param {DateTime} date
 * @returns {number}
 */
function getQuietusOutingSlots(date) {
	return Time.isSchoolDay(date) ? 1 : 2;
}
window.getQuietusOutingSlots = getQuietusOutingSlots;

/**
 * Home activities Bcrush can do in a day.
 *
 * @param {DateTime} date
 * @returns {number}
 */
function getQuietusHomeActivitySlots(date) {
	return Time.isSchoolDay(date) || isQuietusLateWakeDay(date) ? 1 : 2;
}
window.getQuietusHomeActivitySlots = getQuietusHomeActivitySlots;

/**
 * Whether Bcrush can do another home activity today.
 * An unused outing can be spent at home.
 *
 * @returns {boolean}
 */
function hasQuietusHomeActivityLeft() {
	return V.quietus.daily.homeActivities < getQuietusHomeActivitySlots(Time.date) || V.quietus.slotsLeft >= 1;
}
window.hasQuietusHomeActivityLeft = hasQuietusHomeActivityLeft;

/** Counts a home activity, using up an outing once the day's home activities are spent. */
function addQuietusHomeActivity() {
	if (V.quietus.daily.homeActivities >= getQuietusHomeActivitySlots(Time.date) && V.quietus.slotsLeft >= 1) V.quietus.slotsLeft -= 1;
	V.quietus.daily.homeActivities += 1;
}
window.addQuietusHomeActivity = addQuietusHomeActivity;

/**
 * <<shiftingText "line one" "line two" ...>>
 * Text that stays blurred until hovered or tapped, and shows a different line each time it blurs again.
 */
Macro.add("shiftingText", {
	handler() {
		const lines = this.args;

		if (lines.length === 0) {
			return this.error("<<shiftingText>> needs at least one line. Please come to the Discord and share your save file in the #bug-reports channel.");
		}

		/**
		 * Every line number from 0 to lineCount - 1 in a random order.
		 *
		 * @param {number} lineCount
		 * @returns {number[]}
		 */
		function getShuffledLineNumbers(lineCount) {
			const lineNumbers = [];
			for (let lineNumber = 0; lineNumber < lineCount; lineNumber++) {
				lineNumbers.push(lineNumber);
			}
			for (let place = lineNumbers.length - 1; place > 0; place--) {
				const otherPlace = Math.floor(Math.random() * (place + 1));
				[lineNumbers[place], lineNumbers[otherPlace]] = [lineNumbers[otherPlace], lineNumbers[place]];
			}
			return lineNumbers;
		}

		const $span = jQuery(document.createElement("span")).addClass("quietus-shifting wraith");
		let lineNumbersNotYetShown = getShuffledLineNumbers(lines.length);
		let shownLineNumber = lineNumbersNotYetShown.pop();
		let isRevealed = false;
		let showNextLineTimer = null;

		function showLine() {
			$span.empty().wiki(lines[shownLineNumber]);
		}

		function showNextLine() {
			if (lines.length < 2) return;
			if (lineNumbersNotYetShown.length === 0) {
				lineNumbersNotYetShown = getShuffledLineNumbers(lines.length);
				const lastPlace = lineNumbersNotYetShown.length - 1;
				if (lineNumbersNotYetShown[lastPlace] === shownLineNumber) {
					[lineNumbersNotYetShown[0], lineNumbersNotYetShown[lastPlace]] = [lineNumbersNotYetShown[lastPlace], lineNumbersNotYetShown[0]];
				}
			}
			shownLineNumber = lineNumbersNotYetShown.pop();
			showLine();
		}

		function revealLine() {
			clearTimeout(showNextLineTimer);
			isRevealed = true;
			$span.addClass("quietus-revealed");
		}
		function blurLine() {
			isRevealed = false;
			$span.removeClass("quietus-revealed");
			showNextLineTimer = setTimeout(() => {
				if (!isRevealed) showNextLine();
			}, 250);
		}

		showLine();

		const span = $span[0];
		span.addEventListener("pointerenter", event => {
			if (event.pointerType === "mouse") revealLine();
		});
		span.addEventListener("pointerleave", event => {
			if (event.pointerType === "mouse") blurLine();
		});
		span.addEventListener("pointerdown", event => {
			if (event.pointerType === "mouse") return;
			if (isRevealed) {
				blurLine();
			} else {
				revealLine();
			}
		});

		$span.appendTo(this.output);
	},
});

/**
 * Whether a time is from Quietus
 *
 * @param {number|DateTime} time A timestamp or a DateTime.
 * @returns {boolean}
 */
function isQuietusTime(time) {
	if (!V.quietusRunning || time === undefined || time === null) return false;
	const stamp = new DateTime(time).timeStamp;
	return stamp >= getQuietusDay("start").timeStamp && stamp <= Time.date.timeStamp;
}
window.isQuietusTime = isQuietusTime;

const quietusTimetable = { 9: "science", 10: "maths", 11: "english", 13: "history" };

/**
 * Where the school day is now, and the lesson running or due next ("" and 0 when none is left).
 * Used to send Bcrush to the next lesson, to lunch, or home.
 *
 * @returns {{ state: "early" | "morning" | "lesson" | "lunch" | "afterSchool" | "over", subject: string, hour: number, started: boolean }}
 */
function getQuietusPeriod() {
	/**
	 * The lesson at an hour on a weekday.
	 * Housekeeping swaps with maths on Tuesdays and Thursdays.
	 *
	 * @param {number} hour
	 * @param {number} weekDay 1 (Sunday) to 7 (Saturday).
	 * @returns {string | undefined}
	 */
	function getQuietusSubject(hour, weekDay) {
		if (hour === 10 && (weekDay === 3 || weekDay === 5)) return "housekeeping";
		return quietusTimetable[hour];
	}

	let state;
	if (Time.hour >= 15) {
		return { state: "over", subject: "", hour: 0, started: false };
	} else if (Time.hour <= 6) {
		state = "early";
	} else if (Time.hour <= 8) {
		state = "morning";
	} else if (Time.hour === 12) {
		state = "lunch";
	} else if (quietusTimetable[Time.hour]) {
		state = "lesson";
	} else {
		state = "afterSchool";
	}
	if (quietusTimetable[Time.hour] && Time.minute <= 58) {
		return { state, subject: getQuietusSubject(Time.hour, Time.weekDay), hour: Time.hour, started: true };
	}
	const nextHour = Object.keys(quietusTimetable)
		.map(Number)
		.find(lessonHour => lessonHour > Time.hour);
	if (nextHour === undefined) return { state: "afterSchool", subject: "", hour: 0, started: false };
	return { state, subject: getQuietusSubject(nextHour, Time.weekDay), hour: nextHour, started: false };
}
window.getQuietusPeriod = getQuietusPeriod;

/**
 * Whether lunch is next.
 *
 * @returns {boolean}
 */
function isQuietusLunchNext() {
	return Time.hour < 12 && getQuietusPeriod().hour === 13;
}
window.isQuietusLunchNext = isQuietusLunchNext;

/**
 * The event chance at school locations.
 * No events once lessons are over.
 *
 * @param {number} chance Percent chance of an event during the school day.
 * @returns {number}
 */
function getQuietusSchoolEventChance(chance) {
	const state = getQuietusPeriod().state;
	return state === "afterSchool" || state === "over" ? 0 : chance;
}
window.getQuietusSchoolEventChance = getQuietusSchoolEventChance;

/**
 * Gets the <<scream>> lines.
 *
 * @param {string} contents The widget's contents.
 * @returns {string[]}
 */
function getScreamLines(contents) {
	return contents
		.split("\n")
		.map(line => line.trim())
		.filter(line => line !== "");
}
window.getScreamLines = getScreamLines;

/** Moves <<scream>> to its next line. */
$(document).on("animationiteration", ".quietus-scream[data-lines]", event => {
	if (event.originalEvent.animationName !== "quietus-scream-pulse") return;
	const span = event.currentTarget;
	const lines = JSON.parse(span.dataset.lines);
	const nextLineNumber = (Number(span.dataset.shownLineNumber ?? 0) + 1) % lines.length;
	span.dataset.shownLineNumber = nextLineNumber;
	$(span).empty().wiki(lines[nextLineNumber]);
});

const quietusStages = ["afterFirstSale", "afterSecondSale", "afterThirdSale", "afterFourthSale", "afterFifthSale", "afterApology", "beforeLastSale"];

/**
 * Which stage a date falls in.
 *
 * @param {DateTime} date
 * @returns {"beforeFirstSale" | "afterFirstSale" | "afterSecondSale" | "afterThirdSale" | "afterFourthSale" | "afterFifthSale" | "afterApology" | "beforeLastSale"}
 */
function getQuietusStage(date) {
	let stage = "beforeFirstSale";
	for (const name of quietusStages) {
		if (date.midnight.timeStamp >= getQuietusDay(name).midnight.timeStamp) stage = name;
	}
	return stage;
}
window.getQuietusStage = getQuietusStage;

/**
 * Who goes to school with Bcrush.
 *
 * @param {DateTime} date
 * @returns {{ bailey: boolean, eden: boolean }}
 */
function getQuietusSchoolCompany(date) {
	switch (getQuietusStage(date)) {
		case "afterThirdSale":
			return { bailey: false, eden: true };
		case "afterFourthSale":
		case "beforeLastSale":
			return { bailey: false, eden: false };
		default:
			return { bailey: true, eden: true };
	}
}
window.getQuietusSchoolCompany = getQuietusSchoolCompany;

/**
 * Who is with Bcrush after school, or all day when there is no school.
 *
 * @param {DateTime} date
 * @param {number} baileyRoll 1 to 100, from <<rng>>.
 * @returns {{ bailey: boolean, eden: boolean }}
 */
function getQuietusOutCompany(date, baileyRoll) {
	switch (getQuietusStage(date)) {
		case "afterSecondSale":
			return { bailey: baileyRoll > 50, eden: true };
		case "afterThirdSale":
			return { bailey: false, eden: true };
		case "afterFourthSale":
			return { bailey: false, eden: false };
		case "afterFifthSale":
			if (date.midnight.timeStamp > getQuietusDay("films").midnight.timeStamp) return { bailey: false, eden: false };
			return { bailey: true, eden: true };
		case "afterApology": {
			if (isQuietusDay("newYear", date) || isQuietusDay("lastSunday", date)) return { bailey: false, eden: false };
			const beforeShopping =
				date.midnight.timeStamp >= getQuietusDay("shoppingAsk").midnight.timeStamp && date.midnight.timeStamp < getQuietusDay("shoppingDay").midnight.timeStamp;
			const afterChristmas =
				date.midnight.timeStamp >= getQuietusDay("festivalTalk").midnight.timeStamp &&
				date.midnight.timeStamp < getQuietusDay("newYearsEve").midnight.timeStamp;
			return { bailey: !beforeShopping && !afterChristmas, eden: !isQuietusDay("shoppingDay", date) };
		}
		case "beforeLastSale":
			return { bailey: false, eden: false };
		default:
			return { bailey: true, eden: true };
	}
}
window.getQuietusOutCompany = getQuietusOutCompany;

/**
 * Whether today is the day Btrio meets Avery and Remy on the walk home.
 *
 * @param {DateTime} date
 * @param {number} roll 1 to 100, from <<rng>>.
 * @returns {boolean}
 */
function isQuietusAveryRemyDay(date, roll) {
	const lastDay = getQuietusDay("averyRemyLast").midnight.timeStamp;
	if (date.midnight.timeStamp < getQuietusDay("averyRemyFirst").midnight.timeStamp || date.midnight.timeStamp > lastDay) return false;

	let schoolDaysLeft = 0;
	for (const day = new DateTime(date); day.midnight.timeStamp <= lastDay; day.addDays(1)) {
		if (Time.isSchoolDay(day)) schoolDaysLeft++;
	}
	return roll <= 100 / schoolDaysLeft;
}
window.isQuietusAveryRemyDay = isQuietusAveryRemyDay;

/**
 * Whether Eden is dissociating.
 *
 * @param {DateTime} date
 * @param {number} edenRoll 1 to 100, from <<rng>>.
 * @returns {boolean}
 */
function isQuietusEdenDissociating(date, edenRoll) {
	switch (getQuietusStage(date)) {
		case "beforeFirstSale":
		case "afterFirstSale":
			return false;
		case "afterSecondSale":
			return edenRoll <= 40;
		case "afterApology":
			return date.midnight.timeStamp <= getQuietusDay("pudding").midnight.timeStamp;
		default:
			return true;
	}
}
window.isQuietusEdenDissociating = isQuietusEdenDissociating;

/**
 * Who is with Bcrush right now.
 *
 * @returns {"both" | "bothEdenDissociating" | "eden" | "edenDissociating" | "bailey" | "alone"}
 */
function getQuietusCompanyState() {
	const { bailey, eden } = V.quietus.company;
	if (bailey && eden) return V.quietus.edenDissociating ? "bothEdenDissociating" : "both";
	if (eden) return V.quietus.edenDissociating ? "edenDissociating" : "eden";
	return bailey ? "bailey" : "alone";
}
window.getQuietusCompanyState = getQuietusCompanyState;

/**
 * Whether Bailey and Eden are away after the fourth sale.
 *
 * @param {DateTime} date
 * @returns {boolean}
 */
function isQuietusFriendsAway(date) {
	return getQuietusStage(date) === "afterFourthSale" && date.midnight.timeStamp <= getQuietusDay("homecoming").midnight.timeStamp;
}
window.isQuietusFriendsAway = isQuietusFriendsAway;

/**
 * Whether Bcrush is alone and Eden locked themselves in their room.
 *
 * @param {DateTime} date
 * @returns {boolean}
 */
function isQuietusEdenLockedIn(date) {
	if (V.quietus.company.bailey || V.quietus.company.eden) return false;
	return !isQuietusFriendsAway(date) && !isQuietusDay("edenReturn", date) && !isQuietusDay("newYear", date);
}
window.isQuietusEdenLockedIn = isQuietusEdenLockedIn;

/**
 * Whether going to bed now is the night of a named day.
 * Bedtime after midnight counts as the night before.
 *
 * @param {string} name The name of a day in quietusDays.
 * @param {DateTime} date When Bcrush goes to bed.
 * @returns {boolean}
 */
function isQuietusNight(name, date) {
	return getQuietusDay(name).dayDifference(getQuietusTomorrow(date)) === 1;
}
window.isQuietusNight = isQuietusNight;

/**
 * Whether it's the trauma week, when Bcrush is too distracted to notice much.
 *
 * @param {DateTime} date
 * @returns {boolean}
 */
function isQuietusDistracted(date) {
	return getQuietusStage(date) === "afterFourthSale";
}
window.isQuietusDistracted = isQuietusDistracted;

const quietusTraumaPlaces = ["gates", "science", "maths", "housekeeping", "hallway", "canteen", "english", "history", "exit"];

/**
 * Whether a place plays from the trauma pool.
 *
 * @param {string} place
 * @param {DateTime} date
 * @returns {boolean}
 */
function isQuietusTraumaPlace(place, date) {
	return isQuietusDistracted(date) && quietusTraumaPlaces.includes(place);
}
window.isQuietusTraumaPlace = isQuietusTraumaPlace;

/**
 * The chance of an event at a place. In the trauma week, trauma events play more often.
 *
 * @param {string} place
 * @param {number} chance The place's usual percent chance.
 * @param {DateTime} date
 * @returns {number}
 */
function getQuietusPlaceChance(place, chance, date) {
	if (!isQuietusDistracted(date)) return chance;
	if (isQuietusTraumaPlace(place, date) && chance > 0) return 100;
	return chance / 2;
}
window.getQuietusPlaceChance = getQuietusPlaceChance;

/**
 * Records that an event played, and when.
 *
 * @param {string} passage The event's first passage.
 */
function recordQuietusEventSeen(passage) {
	V.quietus.seen.pushUnique(passage);
	V.quietus.seenOn[passage] = Time.date.timeStamp;
}
window.recordQuietusEventSeen = recordQuietusEventSeen;

/**
 * Picks an event from the pool by weight, preferring ones not seen yet, and records it. V.eventPoolOverride forces one.
 *
 * @param {{ name: string, weight: number, content: string }[]} pool
 * @returns {{ name: string, weight: number, content: string } | null}
 */
function pickQuietusEvent(pool) {
	let pick = pool.find(event => event.name === V.eventPoolOverride);
	if (pick) {
		delete V.eventPoolOverride;
	} else {
		const unseen = pool.filter(event => !V.quietus.seen.includes(event.name));
		pick = rollWeightedRandomFromArray(unseen.length ? unseen : pool);
	}
	if (!pick) return null;
	recordQuietusEventSeen(pick.name);
	return pick;
}
window.pickQuietusEvent = pickQuietusEvent;

/**
 * The event to play on arriving at a place, or null.
 *
 * @param {{ name: string, weight: number, content: string }[]} pool The place's events.
 * @param {number} roll 1 to 100, from <<rng>>.
 * @param {number} chance Percent chance of an event.
 * @returns {{ name: string, weight: number, content: string } | null}
 */
function pickQuietusPlaceEvent(pool, roll, chance) {
	let pick = null;
	if (pool.some(event => event.name === V.eventPoolOverride)) {
		pick = pickQuietusEvent(pool);
	} else if (!V.quietus.skipNextEvent && roll <= chance) {
		pick = pickQuietusEvent(pool);
	}
	V.quietus.skipNextEvent = !!pick;
	return pick;
}
window.pickQuietusPlaceEvent = pickQuietusPlaceEvent;

/**
 * Whether the second part of an event can play yet, based on how many days ago the first part played.
 *
 * @param {string} passage Part 1's first passage.
 * @param {number} days 0 allows the same day.
 * @returns {boolean}
 */
function isQuietusFollowUpReady(passage, days) {
	if (!V.quietus.seen.includes(passage)) return false;
	return new DateTime(V.quietus.seenOn[passage]).dayDifference(Time.date) >= days;
}
window.isQuietusFollowUpReady = isQuietusFollowUpReady;

const quietusGardenPlots = 3;
const quietusGardenProgressPerPlot = 40;

/**
 * How many of the three plots Bcrush has finished.
 *
 * @param {number} progress $quietus.garden.
 * @returns {number}
 */
function getQuietusPlotsDone(progress) {
	return Math.min(quietusGardenPlots, Math.floor(progress / quietusGardenProgressPerPlot));
}
window.getQuietusPlotsDone = getQuietusPlotsDone;

/**
 * Whether Bcrush has finished all three plots.
 *
 * @param {number} progress $quietus.garden.
 * @returns {boolean}
 */
function isQuietusGardenDone(progress) {
	return getQuietusPlotsDone(progress) === quietusGardenPlots;
}
window.isQuietusGardenDone = isQuietusGardenDone;

/**
 * How far along the current plot is after a session.
 *
 * @param {number} before $quietus.garden before the session.
 * @param {number} after $quietus.garden after it.
 * @returns {"clearEarly" | "clearLate" | "digEarly" | "digLate" | "digAlmost" | "done"}
 */
function getQuietusPlotStage(before, after) {
	if (getQuietusPlotsDone(after) > getQuietusPlotsDone(before)) return "done";
	const part = (after % quietusGardenProgressPerPlot) / quietusGardenProgressPerPlot;
	if (part < 0.25) return "clearEarly";
	if (part < 0.5) return "clearLate";
	if (part < 0.75) return "digEarly";
	if (part < 0.9) return "digLate";
	return "digAlmost";
}
window.getQuietusPlotStage = getQuietusPlotStage;

/**
 * Whether it's past Bcrush's 21:00 bedtime.
 *
 * @param {DateTime} date
 * @returns {boolean}
 */
function isQuietusBedtime(date) {
	return date.hour >= 21 || date.hour < 5;
}
window.isQuietusBedtime = isQuietusBedtime;

/**
 * The hour Bcrush wakes.
 *
 * @param {DateTime} date When Bcrush goes to sleep.
 * @returns {number}
 */
function getQuietusWakeHour(date) {
	const wakeDay = getQuietusTomorrow(date);
	if (isQuietusDay("newYearsEve", wakeDay)) return 11;
	return isQuietusLateWakeDay(wakeDay) ? 9 : 7;
}
window.getQuietusWakeHour = getQuietusWakeHour;

const quietusClassmates = {
	science: { bailey: true, eden: true },
	maths: { bailey: true, eden: false },
	english: { bailey: true, eden: true },
	history: { bailey: true, eden: false },
	housekeeping: { bailey: false, eden: true },
};

/**
 * Who is with Bcrush in a lesson.
 *
 * @param {string} subject
 * @param {{ bailey: boolean, eden: boolean }} schoolCompany Who came to school, from $quietus.schoolCompany.
 * @returns {{ bailey: boolean, eden: boolean }}
 */
function getQuietusClassCompany(subject, schoolCompany) {
	const classmates = quietusClassmates[subject];
	if (!classmates) {
		Errors.report(
			`getQuietusClassCompany doesn't know the subject "${subject}". Please come to the Discord and share your save file in the #bug-reports channel.`
		);
		return { bailey: false, eden: false };
	}
	return {
		bailey: schoolCompany.bailey && classmates.bailey,
		eden: schoolCompany.eden && classmates.eden,
	};
}
window.getQuietusClassCompany = getQuietusClassCompany;

const quietusTeacherIntros = {
	science: ["Quietus Science Intro"],
	maths: ["Quietus Maths River Intro", "Quietus Housekeeping River Intro"],
	housekeeping: ["Quietus Maths River Intro", "Quietus Housekeeping River Intro"],
	english: ["Quietus English Leighton Intro"],
	history: ["Quietus History Winter Intro"],
};

/**
 * Whether Bcrush has met a subject's teacher.
 *
 * @param {string} subject
 * @returns {boolean}
 */
function isQuietusTeacherMet(subject) {
	const intros = quietusTeacherIntros[subject];
	if (!intros) {
		Errors.report(
			`isQuietusTeacherMet doesn't know the subject "${subject}". Please come to the Discord and share your save file in the #bug-reports channel.`
		);
		return false;
	}
	return intros.some(intro => V.quietus.seen.includes(intro));
}
window.isQuietusTeacherMet = isQuietusTeacherMet;

const quietusDamageableSlots = ["over_upper", "over_lower", "upper", "lower", "under_upper", "under_lower"];

/** Tatters Bcrush's clothes. */
function setQuietusOutfitTattered() {
	quietusDamageableSlots.forEach(slot => {
		if (V.worn[slot].name === "naked") return;
		V.worn[slot].integrity = Math.floor(clothingData(slot, V.worn[slot], "integrity_max") * 0.1);
	});
}
window.setQuietusOutfitTattered = setQuietusOutfitTattered;

/**
 * Whether Bcrush expects to be sold that day.
 *
 * @param {DateTime} date
 * @returns {boolean}
 */
function isQuietusSaleExpected(date) {
	return quietusExpectedSales.some(name => isQuietusDay(name, date));
}
window.isQuietusSaleExpected = isQuietusSaleExpected;

/**
 * Gets the day Bcrush wakes on.
 *
 * @param {DateTime} date When Bcrush goes to sleep.
 * @returns {DateTime}
 */
function getQuietusTomorrow(date) {
	return new DateTime(date).addDays(date.hour < 7 ? 0 : 1);
}
window.getQuietusTomorrow = getQuietusTomorrow;
