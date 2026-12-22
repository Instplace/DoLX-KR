/* globals beltSealedLiquidCount orphanagePlotsPlanted orphanagePlotsWatered schoolDisciplineDayPassed ensureRobinStand robinStandWeeklyTick robinCafeWeeklyTick robinCafeDayPassed robinStandSelfSufficiencyReady ensureBrothelVendingState xchangeWeeklyCheck speechDailyCheck xchangeDailyCheck xchangeHourlyCheck hourlyClothingFemininityCheck rainWashFluids waterPlotsFromRain earnFeat playerPregnancyRisk playerIsXChanged playerOriginalSex activeInsanityTrait getSensitivity getBreastSensitiveRubSlot getGenitalSensitiveRubSlot pleasure xchangeTimePassedCheck getEffectiveBeauty effectiveTransformationLevel effectiveTransformationBuild playerVibratorOn chastityConsensual chastityFrustrationImmune wearingTidebloomRing medicationDayPassed pocketDayPassed pocketHourPassed whiteSoPaleHeld canBeMPregnant advancePregnancy hourlyPregnancyUpdate checkLabour rollAndRecordConception autismMaskingUpdate playerClearClimax */
/* Time namespace
	Use Time prefix when accessing any getters or functions (e.g. Time.second, Time.schoolDay, or Time.getLastDayOfMonth(), etc.)
	Getters: (Most of these are being used in one way or another)

	Time.date - Returns Date object of current date.

	Time.holidayMonths - Returns array of all months that are considered holidays.

	Time.second - Returns current number of seconds since last whole minute.

	Time.minute - Returns current number of minutes since last whole hour.

	Time.hour - Returns current hour of the day.

	Time.weekDay - previously $weekday - Returns day of the week (1 being sunday, 7 being saturday)

	Time.weekDayName - Returns the day of the week, with first letter in uppercase. (e.g. Monday)

	Time.monthDay - Returns current date - (e.g. 12 if its the 12th)

	Time.month - previously $month - Returns current month of the year (1 being january, 12 being december)

	Time.monthName - Returns name of the current month, with first letter in uppercase. (e.g. January)

	Time.year - Returns current year

	Time.days - Returns total number of days since game start. (starts at 0)

	Time.season - Previously $season - Returns string of current season (e.g. "winter")

	Time.startDate - Returns Date object of start date

	Time.tomorrow - Returns Date object of day after today

	Time.yesterday - Returns Date object of day before today

	Time.schoolTerm - Returns true if current day is during a school term and false if a holiday.

	Time.schoolDay - Returns true if current day is a school day and false otherwise

	Time.schoolTime - Returns true if current time is between 8-15 and is a school day

	Time.dayState - previously $daystate - Returns string of day state (e.g. "dawn", or "day")

	Time.nextSchoolTermStartDate - Returns date object of the day when the next school term starts

	Time.nextSchoolTermEndDate - Returns date object of the day when the current school term ends

*/

const Time = (() => {
	const moonPhases = {
		new: {
			start: 0,
			end: 0.03,
			endAlt: 1,
			description: "신월",
		},
		waxingCrescent: {
			start: 0.03,
			end: 0.22,
			description: "초승달",
		},
		firstQuarter: {
			start: 0.22,
			end: 0.28,
			description: "상현달",
		},
		waxingGibbous: {
			start: 0.28,
			end: 0.47,
			description: "상현망",
		},
		full: {
			start: 0.47,
			end: 0.53,
			description: "보름달",
		},
		waningGibbous: {
			start: 0.53,
			end: 0.72,
			description: "하현망",
		},
		lastQuarter: {
			start: 0.72,
			end: 0.78,
			description: "하현달",
		},
		waningCrescent: {
			start: 0.78,
			end: 0.97,
			description: "그믐달",
		},
	};
	const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
	const daysOfWeek = ["일", "월", "화", "수", "목", "금", "토"];

	const holidayMonths = [4, 7, 8, 12];

	/* Oxygen recovery duration in seconds. TODO: Move this constant when player stats are refactored */
	const oxygenResaturationDuration = 480;

	let currentDate = {};

	/* PERF PATCH START for isSchoolTerm cache
	   isSchoolTerm() creates 2–4 DateTime objects per call and is reached transitively by Time.schoolTerm / Time.schoolDay / Time.schoolTime,
	   which fire from the sidebar and many widgets per passage. 
	   The result is stable for a calendar day, so a single-entry cache keyed on year*10000 + month*100 + day is correct.
	   Returns a primitive bool, so there is no aliasing risk. Re-apply on upstream merges. */
	const _schoolTermCache = { key: -1, value: false };
	/* PERF PATCH END */

	function set(time = V.timeStamp) {
		V.startDate ??= new DateTime(2022, 9, 4, 7).timeStamp;

		if (time instanceof DateTime) {
			currentDate = time;
			V.timeStamp = time.timeStamp - V.startDate;
		} else {
			currentDate = new DateTime(V.startDate + time);
			V.timeStamp = time;
		}
	}
	/*
	 * Changes date without "passing time"
	 *
	 * Consider using the timeTravel() function instead if you are making a large (1 month+) change to the date to prevent
	 * too many weather / fog keypoints from generating due to the large gap in time.
	 */
	function setDate(date) {
		set(date.timeStamp - V.startDate);
	}

	function setTime(hour, minute) {
		setDate(new DateTime(currentDate.year, currentDate.month, currentDate.day, hour || 0, minute || 0));
	}

	function setTimeRelative(hour, minute) {
		setDate(new DateTime(currentDate.year, currentDate.month, currentDate.day, currentDate.hour + (hour || 0), currentDate.minute + (minute || 0)));
	}

	/**
	 *
	 * Pass X amount of seconds, executing code after reaching certain thresholds.
	 * Checks for: year, week, day, hour, minute, dawn, noon.
	 *
	 * @param {number} seconds
	 */
	function pass(seconds) {
		if (seconds < 0) return;

		V.timeMessages ||= [];
		reportedTickFailures.clear();

		const prevDate = new DateTime(currentDate);
		const minutes = Math.floor((prevDate.second + seconds) / 60);
		const hours = Math.floor((prevDate.minute + minutes) / 60);
		const days = Math.floor((prevDate.hour + hours) / 24);

		try {
			// it is safe to let secondPassed handle all seconds at once
			runTickStage("secondPassed", () => secondPassed(seconds));

			// the pyramid. pass minutes until next hour, then next hour might affect some stats affecting things in minutePassed, so pass hours until next day, then pass the day, then pass the rest of the hours, then minutes
			const minsToNextHour = 60 - prevDate.minute;
			if (minutes < minsToNextHour) {
				runTickStage("minutePassed", () => minutePassed(minutes));
			} else {
				const hoursToNextDay = 24 - prevDate.hour;
				if (hours < hoursToNextDay) {
					runTickStage("hourPassed", () => passHours(hours, minsToNextHour));
				} else {
					runTickStage("hourPassed", () => passHours(hoursToNextDay, minsToNextHour));
					const startDate = Time.startDate;
					// todo: maybe do it in a better order than week -> day -> year
					for (let day = 0; day < days; ++day) {
						if (day !== 0) {
							// we're here for a long haul, give pc some rest
							statChange.tiredness(-120);
							runTickStage("hourPassed", () => passHours(24));
							statChange.tiredness(-120);
						}
						if (currentDate.weekDay === 1) weekPassed();
						dayPassed(1);
						if (currentDate.day === 1) monthPassed();
						const isAnniversary = currentDate.month === startDate.month && currentDate.day === startDate.day;
						// Keep the March 1 reset for legacy starts on February 29 in non-leap years.
						const isLeapDayRollover =
							startDate.month === 2 && startDate.day === 29 && currentDate.month === 3 && currentDate.day === 1 && !DateTime.isLeapYear(currentDate.year);
						if (isAnniversary || isLeapDayRollover) yearPassed();
					}
					// pass the remaining hours
					runTickStage("hourPassed", () => passHours((hours - hoursToNextDay) % 24));
					// reset BodyTemperature effects
					delete T.bodyActivity;
				}
				// pass the remaining minutes
				runTickStage("minutePassed", () => minutePassed((minutes - minsToNextHour) % 60));
			}
		} finally {
			// finally, set the time where it should be
			setDate(new DateTime(prevDate.timeStamp + seconds));
			if (V.xchange?.colosseum?.drugUntil !== undefined) window.colosseumDrugTick();
			if (typeof autismTrainingTimePassed === "function") autismTrainingTimePassed(minutes);
		}

		// Weather changes continuously between generated keypoints, not only when the daily weather update fires
		waterPlotsFromRain();

		if (V.godClothes === 1) {
			for (const slot of ["upper", "over_upper", "over_lower", "lower", "under_lower", "under_upper"]) {
				if (V.worn[slot].name !== "naked") {
					V.worn[slot].integrity = 2000;
				}
			}
		}
	}

	/**
	 * Advances time in hourly steps starting by reaching the first new hour.
	 *
	 * @param {number} hours number of hourly ticks to run
	 * @param {number} [minutesToFirstHour=60] minutes until the first hour boundary
	 */
	function passHours(hours, minutesToFirstHour = 60) {
		if (!hours) return;
		minutePassed(minutesToFirstHour);
		set(V.timeStamp + minutesToFirstHour * 60 - currentDate.second);
		hourPassed(hours);
	}

	function getNextSchoolTermStartDate(date) {
		const newDate = new DateTime(date);
		while (newDate.weekEnd) {
			newDate.addDays(1);
		}
		while (holidayMonths.includes(newDate.month)) {
			newDate.addMonths(1);
		}

		return newDate.getFirstWeekdayOfMonth(2);
	}

	function getNextSchoolTermEndDate(date) {
		const newDate = new DateTime(date);
		newDate.addMonths(holidayMonths.find(e => e >= newDate.month) - newDate.month);
		return newDate.getFirstWeekdayOfMonth(2).addDays(-3).addHours(15);
	}

	function isSchoolTerm(date) {
		/* PERF PATCH START for read cache for matching calendar day */
		const _k = date.year * 10000 + date.month * 100 + date.day;
		if (_schoolTermCache.key === _k) return _schoolTermCache.value;
		/* PERF PATCH END */

		let termEndDate = getNextSchoolTermEndDate(date);
		termEndDate = new DateTime(termEndDate.year, termEndDate.month, termEndDate.day);
		termEndDate.addDays(1);
		const firstMonday = date.getFirstWeekdayOfMonth(2);
		const prevMonth = ((date.month - 2 + 12) % 12) + 1;

		const _result = !(
			date.timeStamp >= termEndDate.timeStamp ||
			(holidayMonths.includes(date.month) && date.day >= firstMonday.day) ||
			(holidayMonths.includes(prevMonth) && date.day < firstMonday.day)
		);

		/* PERF PATCH START for store under day-key */
		_schoolTermCache.key = _k;
		_schoolTermCache.value = _result;
		/* PERF PATCH END */
		return _result;
	}

	function isSchoolDay(date) {
		return isSchoolTerm(date) && date.weekDay > 1 && date.weekDay < 7;
	}

	function isSchoolTime(date) {
		return isSchoolDay(date) && date.hour > 8 && date.hour < 15;
	}

	function getDayOfYear(date) {
		const start = new DateTime(date.year, 1, 1);
		const diff = date.timeStamp - start.timeStamp;
		return Math.floor(diff / TimeConstants.secondsPerDay);
	}

	function hasDatePassed(month, day) {
		let eventDate = new DateTime(Time.startDate.year, month, day);
		if (eventDate.timeStamp < Time.startDate.timeStamp) eventDate = new DateTime(Time.startDate.year + 1, month, day);
		return eventDate.timeStamp <= Time.date.timeStamp;
	}

	function getSecondsSinceMidnight(date) {
		return date.hour * TimeConstants.secondsPerHour + date.minute * TimeConstants.secondsPerMinute;
	}

	// Current moon phase
	function currentMoonPhase(date) {
		const phaseFraction = date.moonPhaseFraction;
		for (const phase in moonPhases) {
			const range = moonPhases[phase];
			if ((phaseFraction >= range.start && phaseFraction < range.end) || (range.endAlt && phaseFraction >= 0.97)) {
				return phase;
			}
		}
	}
	// Date of previous occurrence of a specific moon phase
	// Example: Time.previousMoonPhase("full")
	function previousMoonPhase(targetPhase) {
		if (!(targetPhase in moonPhases)) {
			throw new Error(`Invalid moon phase: ${targetPhase}`);
		}

		const date = new DateTime(currentDate.year, currentDate.month, currentDate.day, 0, 0);
		do {
			date.addDays(-1);
			const currentPhase = currentMoonPhase(date);
			if (currentPhase === targetPhase) {
				return date;
			}
		} while (true);
	}

	// Date of next occurrence of a specific moon phase
	// Example: Time.nextMoonPhase("full")
	function nextMoonPhase(targetPhase) {
		if (!(targetPhase in moonPhases)) {
			throw new Error(`Invalid moon phase: ${targetPhase}`);
		}

		const date = new DateTime(currentDate.year, currentDate.month, currentDate.day, 0, 0);
		do {
			date.addDays(1);
			const currentPhase = currentMoonPhase(date);
			if (currentPhase === targetPhase) {
				return date;
			}
		} while (true);
	}

	function isBloodMoon(date) {
		date ??= currentDate;
		return (date.day === date.lastDayOfMonth && date.hour >= 21) || (date.day === 1 && date.hour < 6);
	}

	function getSeason(date) {
		return date.month > 11 || date.month < 3 ? "winter" : date.month > 8 ? "autumn" : date.month > 5 ? "summer" : "spring";
	}

	/**
	 *
	 * @param {number} from starting hour
	 * @param {number} to ending hour, inclusive, so Time.betweenHours(5,5) won't be always false. keep in mind when thinking about opening hours advertised as 8:00 to 21:00 - they are not actually open at 21:00, it's a lie! at best it's 8:00 to 20:59, so use (8, 20) when you see those
	 * @param {?number} pass minutes to pass before checking
	 * @returns {boolean} whether current time after passing `pass` minutes will be between specified hours
	 */
	function betweenHours(from, to, pass) {
		const targetHour = pass ? new DateTime(currentDate.timeStamp + pass * 60).hour : currentDate.hour;
		if (to >= from) return targetHour >= from && targetHour <= to;
		else return targetHour >= from || targetHour <= to;
	}

	return Object.create({
		get date() {
			return currentDate;
		},
		get holidayMonths() {
			return holidayMonths;
		},
		get second() {
			return currentDate.second;
		},
		get minute() {
			return currentDate.minute;
		},
		get hour() {
			return currentDate.hour;
		},
		get weekDay() {
			return currentDate.weekDay;
		},
		get weekDayName() {
			return currentDate.weekDayName;
		},
		get monthDay() {
			return currentDate.day;
		},
		get month() {
			return currentDate.month;
		},
		get monthName() {
			return currentDate.monthName;
		},
		get year() {
			return currentDate.year;
		},
		get days() {
			return Math.floor((currentDate.timeStamp - Time.startDate.timeStamp) / TimeConstants.secondsPerDay);
		},
		get season() {
			return getSeason(currentDate);
		},
		set startDate(value) {
			V.startDate = value.timeStamp;
		},
		get startDate() {
			return new DateTime(V.startDate);
		},
		get tomorrow() {
			const date = new DateTime(currentDate);
			return date.addDays(1);
		},
		get yesterday() {
			const date = new DateTime(currentDate);
			return date.addDays(-1);
		},
		get schoolTerm() {
			return isSchoolTerm(currentDate);
		},
		get schoolDay() {
			return isSchoolDay(currentDate);
		},
		get schoolTime() {
			return isSchoolTime(currentDate);
		},
		get dayState() {
			return currentDate.dayState;
		},
		get nextSchoolTermStartDate() {
			return getNextSchoolTermStartDate(currentDate);
		},
		get nextSchoolTermEndDate() {
			return getNextSchoolTermEndDate(currentDate);
		},
		get lastDayOfMonth() {
			return currentDate.lastDayOfMonth;
		},
		get dayOfYear() {
			return getDayOfYear(currentDate);
		},
		get secondsSinceMidnight() {
			return getSecondsSinceMidnight(currentDate);
		},
		// Whole minutes since 00:00 of the current in-game day. Referenced by poppySchedule()
		get minutesSinceMidnight() {
			return currentDate.hour * 60 + currentDate.minute;
		},
		get currentMoonPhase() {
			return currentMoonPhase(currentDate);
		},
		set,
		setDate,
		setTime,
		setTimeRelative,
		pass,
		isSchoolTerm,
		isSchoolDay,
		isSchoolTime,
		getDayOfYear,
		getSecondsSinceMidnight,
		nextMoonPhase,
		previousMoonPhase,
		isBloodMoon,
		getSeason,
		getNextSchoolTermStartDate,
		getNextSchoolTermEndDate,
		moonPhases,
		monthNames,
		daysOfWeek,
		getNextWeekdayDate: weekDay => currentDate.getNextWeekdayDate(weekDay),
		getPreviousWeekdayDate: weekDay => currentDate.getPreviousWeekdayDate(weekDay),
		isWeekEnd: () => currentDate.weekEnd,
		hasDatePassed,
		betweenHours,
		openingHours: minutes => betweenHours(7, 20, minutes),
		oxygenResaturationDuration,
		timeTravel,
	});

	/*
	 * Use this instead of Time.setDate() when jumping to a date far away from the current time. Without it, thousands of weather/fog keypoints
	 * could be generated to attempt to fill the gap between the time travel date and the current date, which can freeze the browser.
	 *
	 * When used as part of a flashback with freezePlayerStats/unfreezePlayerStats, freezePlayerStats must be called before timeTravel() so
	 * that V.weatherObj and V.timeStamp are captured into V.frozenValues, then unfreezePlayerStats restores them at the end of the event.
	 *
	 * This will always randomize the current weather, so if you want to use this to change the time while in a flashback scene, make sure
	 * to follow it up with calls to Weather.set and Weather.Temperature.set().
	 */
	function timeTravel(date) {
		V.weatherObj.keypointsArr = [];
		V.weatherObj.fogKeypoints = [];
		Time.setDate(date);
		Weather.WeatherGeneration.generate(date);
		Weather.FogGeneration.generateFogKeypoints(V.weatherObj.keypointsArr);
	}
})();
window.Time = Time;

$(document).on(":passageinit", () => {
	/* Set current time */
	Time.set();
});

/* Local functions */

/* Failures already reported during the current Time.pass(), so a subsystem that breaks every hour is reported
   once rather than twenty-four times over a night's sleep. Cleared at the top of pass(). */
const reportedTickFailures = new Set();

/**
 * Report a tick stage that threw, instead of letting it cancel the bookkeeping that follows it.
 *
 * Errors here are otherwise silent: Time.pass() rethrows into the caller, and when the <<pass>> ran inside a
 * <<link>> payload SugarCube renders the error into a fragment that is then discarded. The clock still advances,
 * so the only symptom is periodic flags ($daily, $weekly...) that never reset again.
 *
 * @param {string} label Which tick stage failed.
 * @param {Error} ex The error thrown by that stage.
 */
function reportTickFailure(label, ex) {
	const key = `${label}: ${ex.message}`;
	if (reportedTickFailures.has(key)) return;
	reportedTickFailures.add(key);
	console.error(`${label} failed`, ex);
	Errors.report(`${label} failed and was skipped: ${ex.message}`, Utils.GetStack());
}

/**
 * Run one stage of the time pyramid.
 *
 * @param {string} label Name of the stage, used in the error report.
 * @param {Function} fn The stage to run.
 */
function runTickStage(label, fn) {
	try {
		fn();
	} catch (ex) {
		reportTickFailure(label, ex);
	}
}

function yearPassed() {
	try {
		V.scienceproject = "none";
		V.mathsproject = "none";
		V.englishPlay = "none";
	} catch (ex) {
		reportTickFailure("yearPassed", ex);
	}
	V.yearly.clearProperties();
}

// eslint-disable-next-line no-unused-vars
function monthPassed() {
	try {
		if (setup.hbsc?.ensureState) {
			setup.hbsc.ensureState();
		}
		if (setup.hbsc?.processSavingsMonth) {
			setup.hbsc.processSavingsMonth();
		}
	} catch (ex) {
		reportTickFailure("monthPassed", ex);
	}
	if (V.monthly !== undefined) V.monthly.clearProperties();
}

function weekPassed() {
	try {
		if (V.danceSkillDecay === 1 && V.danceStudio?.training && V.danceskill >= 200) {
			const requiredPractices = Math.clamp(Math.ceil(V.danceskill / 400), 1, 5);
			const completedPractices = V.weekly.dancePractices || 0;
			const missedPractices = Math.max(requiredPractices - completedPractices, 0);
			if (missedPractices > 0) {
				const decay = random(5, 10) * missedPractices;
				V.danceskill = Math.max(V.danceskill - decay, 0);
				V.danceStudio.training.lastDecay = decay;
			} else {
				V.danceStudio.training.lastDecay = 0;
			}
		}
		// if (V.science_exam >= 200 && V.sciencetrait < 4 * V.AMCTraits.science) {
		// 	V.effectsmessage = 1;
		// 	V.science_up_message = 1;
		// 	wikifier("school_skill_up", "science"));
		// } else if (V.science_exam <= -100 && V.sciencetrait >= 0) {
		// 	V.effectsmessage = 1;
		// 	V.science_down_message = 1;
		// 	wikifier("school_skill_down", "science"));
		// }
		// if (V.maths_exam >= 200 && V.mathstrait < 4 * V.AMCTraits.maths) {
		// 	V.effectsmessage = 1;
		// 	V.maths_up_message = 1;
		// 	wikifier("school_skill_up", "maths"));
		// } else if (V.maths_exam <= -100 && V.mathstrait >= 0) {
		// 	V.effectsmessage = 1;
		// 	V.maths_down_message = 1;
		// 	wikifier("school_skill_down", "maths"));
		// }
		// if (V.english_exam >= 200 && V.englishtrait < 4 * V.AMCTraits.english) {
		// 	V.effectsmessage = 1;
		// 	V.english_up_message = 1;
		// 	wikifier("school_skill_up", "english"));
		// } else if (V.english_exam <= -100 && V.englishtrait >= 0) {
		// 	V.effectsmessage = 1;
		// 	V.english_down_message = 1;
		// 	wikifier("school_skill_down", "english"));
		// }
		// if (V.history_exam >= 200 && V.historytrait < 4 * V.AMCTraits.history) {
		// 	V.effectsmessage = 1;
		// 	V.history_up_message = 1;
		// 	wikifier("school_skill_up", "history"));
		// } else if (V.history_exam <= -100 && V.historytrait >= 0) {
		// 	V.effectsmessage = 1;
		// 	V.history_down_message = 1;
		// 	wikifier("school_skill_down", "history"));
		// }
		if (Time.schoolTerm && !(V.hypnosis_traits.devotion >= 3)) {
			V.science_exam = Math.clamp(V.science_exam - (7 - Math.max(V.sciencetrait - 2, 0)), -107, 200);
			V.maths_exam = Math.clamp(V.maths_exam - (7 - Math.max(V.mathstrait - 2, 0)), -107, 200);
			V.english_exam = Math.clamp(V.english_exam - (7 - Math.max(V.englishtrait - 2, 0)), -107, 200);
			V.history_exam = Math.clamp(V.history_exam - (7 - Math.max(V.historytrait - 2, 0)), -107, 200);
			wikifier("exam_difficulty");
		}
		if (V.robin.rent.pcPaysForRobin) {
			if (V.robin.rent.weeksPcPaidForRobin) {
				V.robin.rent.weeksPcPaidForRobin++;
			} else {
				V.robin.rent.weeksPcPaidForRobin = 1;
			}
			if (ensureRobinStand().selfSufficient === 1) {
				/* Robin took their rent back from the player and pays Bailey directly. */
				robinStandPayOwnRent();
			}
		} else {
			V.robin.money.savings -= robinStandRent();
			if (V.robin.money.savings <= 0 && V.robin.rent.missedPayments >= 0) {
				V.robin.money.savings = 0;
				V.robin.rent.missedPayments++;
			}
		}
		if (
			!V.robin.rent.pcPaysForRobin &&
			V.robin.rent.missedPayments >= V.robin.rent.missedPaymentLimit &&
			V.robin.punishment.daysLeft <= 0 &&
			V.robin.punishment.current !== "underground"
		) {
			wikifier("robinPunishment", "docks");
			V.robin.rent.pcThinksOfPayingBaileyForRobin = true;
			V.robin.rent.missedPayments = 0;
		}
		/* Stand income from tier, upgrades, skill and weather; also handles Robin's own weekly stand purchases.
		See robin-stand.js. */
		V.robin.money.savings += robinStandWeeklyTick();
		/* Weekday cafe wages, if Robin took the second job. Must stay below the stand payout above:
		robinCafeStandModifier() reads weekShifts, which this call clears. See special-robin/kozmods/robin-cafe.js. */
		if (typeof robinCafeWeeklyTick === "function") V.robin.money.savings += robinCafeWeeklyTick();
		// if (V.robin.money.savings > 4000) V.robin.money.savings = 4000;
		if (V.edenfreedom >= 1 && V.edenshopping === 2) V.edenshopping = 0;
		if (V.loft_kylar || V.loft_independentLab) V.loft_spray = 0;
		if (V.alexFarm.towerGuard.name) V.alexFarm.towerGuard.weeksUnpaid++;
		if (V.sydney) {
			if (V.sydney.glasses === "broken" || V.sydney.glasses === "playerbroken") {
				V.sydney.glasses = "glasses";
				V.sydneyGlassesNotice = 1;
			}
		}
		if (V.photo) {
			if (V.photo.silly === "paid") V.photo.silly = 0;
			V.photo.job = 0;
			V.photo.shoot = 0;
		}
		if (V.nightmareTimer && V.nightmareTimer > 0) {
			V.nightmareTimer--;
			if (V.nightmareTimer <= 0) delete V.nightmareTimer;
		}
		if (ensureBrothelVendingState() && V.brothelVending.products >= 1) {
			if (V.brothelVending.condoms === 0 && V.brothelVending.lube === 0) V.brothelVending.weeksEmpty += 1;
			V.brothelVending.weeksRent++;
			if (V.brothelVending.weeksEmpty >= 4) V.brothelVending.status = "sold";
		}
		if (V.averySpaBanWeeks > 0) V.averySpaBanWeeks--;
		if (V.spaBanWeeks > 0) V.spaBanWeeks--;

		if (V.avery_mansion) {
			V.avery_mansion.date_seen = false;
			V.avery_tower.progress += 5;
			if (V.avery_tower.effects.includes("theft")) {
				V.avery_tower.progress -= 5;
			}
			if (V.avery_tower.effects.includes("temple")) {
				V.avery_tower.progress -= 5;
			}
			if (V.avery_tower.effects.includes("mayor")) {
				V.avery_tower.progress += 5;
			}
			if (V.avery_tower.effects.includes("Remy")) {
				V.avery_tower.progress += 5;
			}
			if (V.avery_tower.effects.includes("Harper")) {
				V.avery_tower.progress += 5;
			}
			V.avery_tower.progress = Math.clamp(V.avery_tower.progress, 0, 100);

			// Avery forgiving one missed meal per perfect week
			if (V.avery_mansion.rage.dinner_missed) {
				if (V.avery_mansion.rage.dinner_missed_lastWeek && V.avery_mansion.rage.dinner_missed_lastWeek === V.avery_mansion.rage.dinner_missed) {
					V.avery_mansion.rage.dinner_missed--;
				}
				V.avery_mansion.rage.dinner_missed_lastWeek = V.avery_mansion.rage.dinner_missed;
			}
		}

		supermarketWeekly();

		// HBSC standing orders:
		// settle farm-guard wages and gambling-ring upkeep from savings before the unpaid-gambling penalty fires in xchangeWeeklyCheck().
		if (setup.hbsc && typeof setup.hbsc.runStandingOrders === "function") {
			setup.hbsc.runStandingOrders();
		}

		xchangeWeeklyCheck();

		statChange.worldCorruption("soft", V.world_corruption_hard);

		V.stray_happiness -= Math.floor(V.world_corruption_soft / 10);
		V.stray_happiness = Math.clamp(V.stray_happiness, 0, 100);
	} catch (ex) {
		reportTickFailure("weekPassed", ex);
	}
	V.weekly.clearProperties();
}

function dayPassed(days) {
	runTickStage("dayPassed (weather)", () => {
		Weather.sidebar.initSun();
		Weather.WeatherGeneration.updateWeather();
		Weather.Temperature.updateTemperature();
		Weather.FogGeneration.generateFogKeypoints(V.weatherObj.keypointsArr);
	});

	if (V.statFreeze) return;

	for (let i = 0; i < days; i++) {
		try {
			if (window.poppyDailyPatienceDecay) {
				window.poppyDailyPatienceDecay(1);
			}

			// Lose one day of tanning
			Skin.applyTanningLoss(1440);

			wikifier("seenPassageChecks");
			wikifier("prison_day");
			wikifier("clearNPC", "pharmNurse");
			ensureBrothelVendingState();
			if (setup.hbsc?.ensureState) setup.hbsc.ensureState();
			if (setup.hbsc?.processDay) setup.hbsc.processDay();

			V.home_event_timer--;
			V.park_fame = Math.clamp(V.park_fame - 7, 0, 100);
			V.museum.publicInterest = Math.clamp(V.museum.publicInterest - (V.museum.publicInterest >= 60 ? 5 : 2), 0, 100);

			if (V.gamemode !== "hard" && V.uncomfortable.lewd) {
				V.exhibitionism = Math.max(V.exhibitionism - 1, 0);
				V.promiscuity = Math.max(V.promiscuity - 1, 0);
				V.deviancy = Math.max(V.deviancy - 1, 0);
			}
			if (V.locker_suspicion > 0) statChange.lockerSuspicion(-1);
			if (V.whitneyromance || C.npc.Whitney.dom >= 20) {
				V.bullytimer += 20;
				V.bullytimeroutside += 10;
				V.whitney_home_timer += 1;
			} else {
				V.bullytimer += 10;
				V.bullytimeroutside += 5;
			}
			if (Time.weekDay === 7) {
				if (V.brothelshowdata.type !== "none" && !V.brothelshowdata.done && V.brothelshowdata.intro) {
					V.brothelshowdata.missed = true;
					V.brothelshowdata.type = "none";
				}
				V.brothelshowdata.done = false;
			}

			if (V.brothel_escortjob !== undefined && Time.date.timeStamp > V.brothel_escortjob.date) {
				V.brothel_escortjob.missed = true;
			}

			if (Time.weekDay === 2) {
				delete V.museum.demonstrations.horseDoneThisWeek;
				delete V.museum.demonstrations.duckingStoolDoneThisWeek;
			}

			if (V.medicated) V.medicated = Math.max(Math.trunc((V.medicated - 1) * 0.5), 0);
			if (typeof medicationDayPassed === "function") medicationDayPassed();
			if (V.asylummedicated) V.asylummedicated = Math.max(Math.trunc((V.asylummedicated - 1) * 0.5), 0);
			if (V.briar.daysUntilGoonAtStripClub !== undefined) V.briar.daysUntilGoonAtStripClub--;
			if (V.orphanageWardIntro) V.home_event_ward_timer--;
			if (V.location === "asylum") V.asylumbound--;

			const rng = random(1, 100);
			if (rng >= 95) V.brothel_basement_price = 3000;
			else if (rng >= 85) V.brothel_basement_price = 2000;
			else if (rng >= 45) V.brothel_basement_price = 1000;
			else V.brothel_basement_price = 500;

			if (V.chef_rework > 0) V.chef_rework--;
			if (V.chef_sus > 0) V.chef_sus--;
			if (V.stall_rejected >= 1) V.stall_rejected = Math.clamp(V.stall_rejected - 1, 0, 100);
			if (V.temple_garden >= 1) {
				if (V.gwylan?.ritual >= Time.date.timeStamp) {
					V.temple_garden = Math.clamp(V.temple_garden - 2, 0, 100);
				} else {
					V.temple_garden = Math.clamp(V.temple_garden - 10, 0, 100);
				}
			}
			if (V.temple_quarters >= 1) V.temple_quarters = Math.clamp(V.temple_quarters - 10, 0, 100);
			if (V.temple_rank !== undefined && V.temple_rank !== "prospective" && !V.weekly.templeBigClean) {
				if (Time.weekDay === 7 || random(1, 100) <= 5) {
					V.weekly.templeBigClean = true;
					V.temple_garden = Math.max(V.temple_garden || 0, 90);
					V.temple_quarters = Math.max(V.temple_quarters || 0, 90);
					V.temple_bigCleanFlavor = 1;
				}
			}
			if (V.temple_chastity_timer > 0) V.temple_chastity_timer--;
			if (V.temple_rank !== "prospective" && V.temple_rank !== "initiate") {
				if (V.grace >= 1 && !V.daily.graceUp) statChange.grace(-2);
			}
			if (V.temple_evaluation) {
				V.temple_evaluation--;
				if (V.temple_evaluation <= 0) delete V.temple_evaluation;
			}
			if (V.temple_event !== undefined) V.temple_event = 1;
			if (V.school_crossdress_message >= 1 || V.school_herm_message >= 1) V.effectsmessage = 1;
			if (V.estatePersistent) {
				if (V.estatePersistent.suspicion && V.estatePersistent.suspicion >= 1) wikifier("blackjackSuspicion", -5 - C.npc.Wren.love / 5);
				if (V.estatePersistent.newDeckTimer > 0 && V.estatePersistent.markedCards && V.estatePersistent.markedCards.size > 0) {
					/*  we don't re-set this to 3 here - we only do that in the same
						passage where we actually reset the deck.
						we don't do that here because we acknowledge the timer and actually reset it
						when the player enters the cottage, to not confuse things mid-game
					*/
					V.estatePersistent.newDeckTimer--;
				}
			}
			if (V.balloonStand.robin.status === "closed") V.balloonStand.robin.status = "sabotaged";
			if (V.robin.money.balloonStandDaysUntilTalk >= 1) V.robin.money.balloonStandDaysUntilTalk--;
			if (V.robin.hurt.daysLeft >= 1) V.robin.hurt.daysLeft--;

			if (V.robin.stayedUp === "tonight") V.robin.stayedUp = "lastNight";
			else delete V.robin.stayedUp;

			if (numberOfEarSlime()) {
				// Daily Corruption
				if (V.earSlime.growth < 50) statChange.corruption(-1);
				statChange.corruption(numberOfEarSlime(), true);
				earSlimeDaily();
			}

			if (V.bell_timer) V.bell_timer--;
			if (V.lake_ice_broken >= 1) V.lake_ice_broken--;
			if (V.lake_ice_broken < 1) delete V.lake_ice_broken;
			if (V.community_service >= 1) {
				if (V.community_service_done !== 1 && !["asylum", "prison"].includes(V.location) && !V.daily?.asylumPrison) {
					wikifier("crimeUp", 200, "obstruction");
					V.effectsmessage = 1;
					V.community_message = "missed";
				}
				delete V.community_service_done;
			}

			if (V.awareness >= 1000) V.awarelevel = 6;
			else if (V.awareness >= 800) V.awarelevel = 5;
			else if (V.awareness >= 600) V.awarelevel = 4;
			else if (V.awareness >= 400) V.awarelevel = 3;
			else if (V.awareness >= 300) V.awarelevel = 2;
			else if (V.awareness >= 200) V.awarelevel = 1;
			else if (V.awareness <= -1) V.awarelevel = -1;
			else V.awarelevel = 0;

			if (V.awarelevel <= 1 && V.loveInterest.secondary !== "None") {
				V.loveInterest_message = 1;
				V.loveInterest.secondary = "None";
				V.effectsmessage = 1;
			} else if (V.awarelevel >= 2 && V.loveInterest.primary !== "None" && V.loveInterest.secondary === "None" && !V.loveInterestAwareMessage) {
				V.loveInterest_message = 2;
				V.effectsmessage = 1;
			} else if (
				V.awarelevel >= 3 &&
				V.loveInterest.primary !== "None" &&
				V.loveInterest.secondary !== "None" &&
				V.loveInterest.tertiary === "None" &&
				V.loveInterestAwareMessage === 1
			) {
				V.loveInterest_message = 3;
				V.effectsmessage = 1;
			} else if (
				V.awarelevel >= 4 &&
				V.loveInterest.primary !== "None" &&
				V.loveInterest.secondary !== "None" &&
				V.loveInterest.tertiary !== "None" &&
				V.loveInterest.quarternary === "None" &&
				V.loveInterestAwareMessage === 2
			) {
				V.loveInterest_message = 4;
				V.effectsmessage = 1;
			} else if (
				V.awarelevel >= 5 &&
				V.loveInterest.primary !== "None" &&
				V.loveInterest.secondary !== "None" &&
				V.loveInterest.tertiary === "None" &&
				V.loveInterest.quarternary !== "None" &&
				V.loveInterest.quinary === "None" &&
				V.loveInterestAwareMessage === 3
			) {
				V.loveInterest_message = 5;
				V.effectsmessage = 1;
			} else if (
				V.awarelevel >= 6 &&
				V.loveInterest.primary !== "None" &&
				V.loveInterest.secondary !== "None" &&
				V.loveInterest.tertiary !== "None" &&
				V.loveInterest.quarternary !== "None" &&
				V.loveInterest.quinary !== "None" &&
				V.loveInterest.senary === "None" &&
				V.loveInterestAwareMessage === 4
			) {
				V.loveInterest_message = 6;
				V.effectsmessage = 1;
			}
			if (V.pound) {
				V.pound.compete = 0;
				wikifier("stray_happiness", -1);
				V.pound.tasks = [];
			}

			V.bailey.rent.amount = [10000, 30000, 50000, 70000, 100000, 150000, 200000][Math.min(Math.max(V.bailey.rent.timesRaised - 1, 0), 6)];
			wikifier("rentmod");

			if (V.valentines && Time.monthDay === 13) V.timeMessages.pushUnique("valentinesTomorrow");
			if (V.valentines && Time.monthDay === 14) V.timeMessages.pushUnique("valentinesToday");

			// Vanilla 0.5.12.0: while the PC is stuck in a bad end Bailey knows about, the rent clock
			// freezes entirely -- Bailey stops expecting payment and Avery stops covering it, so
			// Avery's rage can't climb over a stay the PC couldn't walk out of.
			const rentPaused = inRentPausedBadEnd();
			const hasMansion = V.avery_mansion && V.avery_fate !== "fallen" && V.avery_fate !== "kicked";
			if (rentPaused) {
				// nothing ticks: no absence, no rent, no missed-rent debt
			} else if (hasMansion) {
				// Avery takes on the PC's debt, but stops if unsatisfied
				if (Time.weekDay !== 1) {
					V.avery_mansion.days_absent++;
				}
				if (V.avery_mansion.rage.assess >= 9 || V.avery_mansion.days_absent >= 2) {
					V.bailey.rent.daysUntilDue--;
					wikifier("thuganger", "passive");
					if (V.baileyDeposit >= V.bailey.rent.amount + (V.bailey.rent.extraForChildren || 0)) {
						if (V.bailey.rent.daysUntilDue <= 0) {
							V.bailey.rent.daysUntilDue = 7;
							V.baileyDeposit -= V.bailey.rent.amount + (V.bailey.rent.extraForChildren || 0);
							V.bailey.rent.timesRaised += 1;
						}
					} else {
						// Not seen bailey for more than 2 weeks, tracks missed rent
						if (V.bailey.rent.daysUntilDue < 0 && V.bailey.rent.daysUntilDue % 7 === 0) {
							V.bailey.rent.unpaidRentMoney += V.bailey.rent.amount + (V.bailey.rent.extraForChildren || 0);
							V.bailey.rent.unpaidRentMoneyLifetime += V.bailey.rent.amount + (V.bailey.rent.extraForChildren || 0);
						}
					}
				} else {
					// Avery covers the full amount, including any rent already missed before taking over.
					if (V.bailey.rent.daysUntilDue <= 0) V.bailey.rent.daysUntilDue = 7;
					V.bailey.rent.unpaidRentMoney = 0;
				}
			} else {
				V.bailey.rent.daysUntilDue--;
				wikifier("thuganger", "passive");
				/* Let Robin's earned-independence scene happen before an old Bailey deposit silently pays the doubled demand. */
				if (V.baileyDeposit >= V.bailey.rent.amount + (V.bailey.rent.extraForChildren || 0) && !robinStandSelfSufficiencyReady()) {
					if (V.bailey.rent.daysUntilDue <= 0) {
						V.bailey.rent.daysUntilDue = 7;
						V.baileyDeposit -= V.bailey.rent.amount + (V.bailey.rent.extraForChildren || 0);
						V.bailey.rent.timesRaised += 1;
					}
				} else {
					// Not seen bailey for more than 2 weeks, tracks missed rent
					if (V.bailey.rent.daysUntilDue < 0 && V.bailey.rent.daysUntilDue % 7 === 0) {
						V.bailey.rent.unpaidRentMoney += V.bailey.rent.amount + (V.bailey.rent.extraForChildren || 0);
						V.bailey.rent.unpaidRentMoneyLifetime += V.bailey.rent.amount + (V.bailey.rent.extraForChildren || 0);
					}
				}
			}
			if (hasMansion) V.avery_mansion.study_unlocked = 0;
			if (V.avery_helicopter?.timer > 0) V.avery_helicopter.timer--;

			if (V.flashbacktown > 0) V.flashbacktown--;
			if (V.flashbackhome > 0) V.flashbackhome--;
			if (V.flashbackbeach > 0) V.flashbackbeach--;
			if (V.flashbackunderground > 0) V.flashbackunderground--;
			if (V.flashbackschool > 0) V.flashbackschool--;

			if (V.flashbacktown === 1) V.flashbacktownready = 1;
			if (V.flashbackhome === 1) V.flashbackhomeready = 1;
			if (V.flashbackbeach === 1) V.flashbackbeachready = 1;
			if (V.flashbackunderground === 1) V.flashbackundergroundready = 1;
			if (V.flashbackschool === 1) V.flashbackschoolready = 1;

			V.smuggler_timer--;
			if (V.smuggler_timer < 0) {
				V.smuggler_timer = random(4, 7);
				const rng = random(1, 100);
				if (rng >= 76) V.smuggler_location = "forest";
				else if (rng >= 51) V.smuggler_location = "sewer";
				else if (rng >= 26) V.smuggler_location = "beach";
				else V.smuggler_location = "bus";
				delete V.smuggler_known;
			}

			if (V.tailorMonthlyService > 0) V.tailorMonthlyService--;
			else if (V.tailorMonthlyService === 0) delete V.tailorMonthlyService;

			if (V.wardrobeRepair && V.wardrobeRepair.timeLeft === 1) V.wardrobeRepair.timeLeft = 0;
			if (V.clothingShop.ban > 0) V.clothingShop.ban--;
			else V.clothingShop.banExtension = false;

			if (V.adultShop !== undefined) {
				if (V.adultShop.ban > 0) V.adultShop.ban--;
				else V.adultShop.banExtension = false;
			} else {
				V.adultShop = { ban: 0, banExtension: false, spotted: false, stolenClothes: 0, totalStolenClothes: 0, banCount: 0, rng: random(0, 1000) };
			}

			if (V.alexFarm.stage >= 2) {
				if (V.alexFarm.milking.catchChance > random(10, 1000) / 10) V.alexFarm.milking.alexWillCatchPc = true;
				if (V.alexFarm.milking.catchChance >= 25) V.alexFarm.milking.catchChance = Number(Math.clamp(V.alexFarm.milking.catchChance * 0.95, 0, 100).toFixed(3));
				else V.alexFarm.milking.catchChance = Number(Math.clamp(V.alexFarm.milking.catchChance * 0.98, 0, 100).toFixed(3));
			}

			if (V.livestock?.winter) {
				if (V.livestock.winter.active === false) {
					if (Time.month.between(9, 10)) {
						if (Weather.temperature <= 0) V.livestock.winter.trigger++;
						else V.livestock.winter.trigger = Math.clamp(V.livestock.winter.trigger - 1, 0, 4);
					} else if (Time.month >= 11 || Time.month === 1) {
						if (V.bus === "livestock") V.livestock.winter.trigger = 4;
						else V.livestock.winter.active = true;
						V.livestock.winter.exam = false;
					} else V.livestock.winter.trigger = 0;
				} else {
					if (Time.month.between(2, 3)) {
						if (Weather.temperature > 0) V.livestock.winter.trigger++;
						else V.livestock.winter.trigger = Math.clamp(V.livestock.winter.trigger - 1, 0, 4);
					} else if (Time.month >= 3 && Time.month <= 8) {
						if (V.bus === "livestock") V.livestock.winter.trigger = 4;
						else V.livestock.winter.active = false;
						V.livestock.winter.exam = false;
					} else V.livestock.winter.trigger = 0;
				}
			}

			if (Weather.precipitation === "rain" && V.bird.upgrades?.firepit && !V.bird.upgrades.shelter) {
				const burnTime = getBirdBurnTime() * 60; // seconds
				if (burnTime > 0) {
					Cooker.addBurnTime(V.bird.firepit, Math.floor(-burnTime / 2) + Time.minute * 30);
				}
			}

			if (V.moorLuck > 0) V.moorLuck--;
			if (V.officejobintro === 1) V.officelastcomplaintday++;

			delete V.glideScared;
			delete V.swimCrossdressPermission;
			delete V.masturbation_oralSkillMax;

			if (V.pubfame) {
				if (V.pubfame.timer >= 1) V.pubfame.timer--;
				if (V.pubfame.timer <= 0) {
					if (V.pubfame.status === "hiding") V.pubfame.detail = "hiding";
					if (V.pubfame.target) V.pubfame.status = "accepted";
					else V.pubfame.status = "ready";
					delete V.pubfame.timer;
				}
				for (const fameKeys of Object.keys(V.fameDecay)) {
					const isXChangeFame = fameKeys === "xchange";
					if (V.fameDecayTimer[fameKeys] >= 1) {
						V.fameDecayTimer[fameKeys]--;
						if (isXChangeFame) V.xchange_fame = Math.clamp((V.xchange_fame ?? 0) - V.fameDecay[fameKeys], 0, 1000);
						else Fame.exact(fameKeys, -V.fameDecay[fameKeys]);
					} else if (V.fameDecayTimer[fameKeys] <= 0) {
						delete V.fameDecayTimer[fameKeys];
						delete V.fameDecay[fameKeys];
						if (isXChangeFame) V.xchange_fame = Math.round(Math.clamp(V.xchange_fame ?? 0, 0, 1000));
						else V.fame[fameKeys] = Math.round(V.fame[fameKeys]);
					}
				}
			}

			if (V.randomNNPCStraponsToClear) {
				V.NPCName.forEach(npc => {
					if (npc.strapons && npc.strapons.length >= 1) {
						/* This removes all strapons that have the temp tag, and ignores any that lack this variable */
						npc.strapons = npc.strapons.filter(strapon => !strapon.temp);
						console.debug("Removed temp strap-ons");
					}
				});
			}

			if (V.adultshopprogress < 22 && Time.weekDay === 6) V.adultshopprogress++;
			else if (V.adultshopgrandopening) {
				T.disableUnlockAdultShopFeat = true;
				wikifier("unlockAdultShop");
			} else if (V.adultshopprogress >= 22 && !V.adultshopunlocked) V.adultshopgrandopening = true;
			else if (V.adultshopdegree < 15) V.adultshopdegree += 0.1;
			delete V.adultshopopeningsydney;
			delete V.adultshophelped;

			if (V.location !== "tentworld") {
				delete V.tentacle_forest_lurker;
			}

			if (ensureBrothelVendingState()) {
				const condomMin = Math.max(0, Math.floor(Math.min(1, V.brothelVending.condoms)));
				const condomMax = Math.max(condomMin, Math.floor(Math.min(10, V.brothelVending.condoms)));
				const condomSoldToday = random(condomMin, condomMax);

				V.brothelVending.condoms -= condomSoldToday;
				V.brothelVending.condomsSold += condomSoldToday;
				V.brothelVending.condomsToRefill = Math.max(0, 200 - V.brothelVending.condoms);
				V.brothelVending.total += condomSoldToday;

				const lubeMin = Math.max(0, Math.floor(Math.min(1, V.brothelVending.lube)));
				const lubeMax = Math.max(lubeMin, Math.floor(Math.min(10, V.brothelVending.lube)));
				const lubeSoldToday = random(lubeMin, lubeMax);

				V.brothelVending.lube -= lubeSoldToday;
				V.brothelVending.lubeSold += lubeSoldToday;
				V.brothelVending.lubeToRefill = Math.max(0, 200 - V.brothelVending.lube);
				V.brothelVending.total += lubeSoldToday;
			}

			wikifier("menstruationCycle", "daily");
			advancePregnancy("vagina");
			advancePregnancy("anus");
			wikifier("rutCycle");
			npcPregnancyCycle();
			randomPregnancyProgress();
			wikifier("physicalAdjustments");

			dailyPlayerEffects();
			dailyMasochismSadismEffects();
			dailySchoolEffects();
			dailyFarmEvents();
			dailyDockEffects();
			dailyLiquidEffects();
			dailyTransformationEffects();
			dailyNPCEffects();
			yearlyEventChecks();

			moonState();

			parasiteProgressDay();
			parasiteProgressDay("vagina");
			tendingDay();
			wikifier("creatureContainersProgressDay");

			if (Number.isInteger(V.challengetimer)) {
				V.challengetimer--;
				if (V.challengetimer < 0) delete V.challengetimer;
			}

			if (V.whitneyRescueStatus) {
				V.whitneyRescueTimer = (V.whitneyRescueTimer || 8) - 1;
				if (V.whitneyRescueTimer <= 0) {
					if (V.whitneyRescueStatus === "humiliated") {
						V.whitneyRescueStatus = "shaken";
						V.whitneyRescueTimer = 14;
					} else {
						delete V.whitneyRescueTimer;
						delete V.whitneyRescueStatus;
					}
				}
			}

			if (C.npc.Whitney.state === "dungeon") {
				V.whitney.daysSinceCapture++;
			}

			/* Pirate journey countdown is handled in the "Pirate Deck" passage, computed from Time.days since the journey started.
			Do NOT touch V.pirate_journey here. */
			if (V.pirate_attack) {
				delete V.pirate_attack;
			}
			if (V.moorLessDangerAll > 1) {
				V.moorLessDangerAll -= 1000;
			} else {
				delete V.moorLessDangerAll;
			}
			if (V.bird.clean >= 1) V.bird.clean = Math.clamp(V.bird.clean - (10 - V.bird.upgrades.shelter), 0, 100);

			if (V.whitney_roof) {
				delete V.whitney_roof;
			}

			// daysTillLaying only applies to unfertilised eggs
			// A harpy clutch grown before the PC became a full water dragon would otherwise be laid as harpy eggs instead of calling them to the nest
			if (V.harpyEggs && Transformations.isFullWaterDragon()) delete V.harpyEggs;
			if (V.harpyEggs) V.harpyEggs.daysTillLaying--;
			if (V.harpyEggsPrevent) {
				V.harpyEggsPrevent--;
				if (V.harpyEggsPrevent <= 0) delete V.harpyEggsPrevent;
			}
			/* Pause the egg cycle during bad ends or when the PC is in another body, since it could remove real eggs or trigger laying when the PC cannot respond. */
			const eggCycleBlocked = Transformations.waterDragonLayingBlocked();
			if (eggCycleBlocked) {
				// no egg progress today
			} else if (
				V.waterDragonEggs &&
				(!(V.player.vaginaExist || canBeMPregnant()) || !Transformations.isFullWaterDragon()) &&
				!(V.waterDragonLab && V.waterDragonLab.active)
			) {
				delete V.waterDragonEggs;
			} else if (V.waterDragonEggs && !playerIsPregnant()) {
				V.waterDragonEggs.daysTillLaying--;
			}
			if (
				!eggCycleBlocked &&
				!V.waterDragonEggs &&
				V.settings.playerPregnancyEggLayingEnabled === true &&
				(V.player.vaginaExist || canBeMPregnant()) &&
				!playerIsPregnant() &&
				Transformations.isFullWaterDragon()
			) {
				V.waterDragonEggs = Transformations.rollWaterDragonEggCycle();
			}

			// Activate the robin pillory
			if (V.robin.punishment.pillory && V.robin.punishment.pillory.danger !== undefined && (V.robin.punishment.daysLeft <= 1 || !V.bailey.rent.pcCurrentlySold))
				V.robin.punishment.pillory.active = true;

			// Save today's HC ending in local storage
			if (V.daily.museum.toldPaintingStory && V.hcEndings) {
				const storedHcEndings = localStorage.getItem("hopelessCycle");
				localStorage.setItem("hopelessCycle", (storedHcEndings ? storedHcEndings.split(",") : []).concatUnique(V.hcEndings));
			}
		} catch (ex) {
			reportTickFailure("dayPassed", ex);
		}

		/* Always runs, even if the block above fails, so daily flags still reset properly. */
		V.daily.clearProperties();
		if (V.kylar?.cafeVisitDay < Time.date.midnight.timeStamp) delete V.kylar.cafeVisitDay;
		try {
			if (typeof autismSpectrumDailyUpdate === "function") autismSpectrumDailyUpdate();
		} catch (ex) {
			reportTickFailure("dayPassed:autism", ex);
		}

		try {
			dailyInsanityEffects();
			speechDailyCheck();

			setup.hbsc.autoPayStall();
			if (V.stallDeposit >= 3000) {
				V.stallDeposit -= 3000;
				V.daily.stallRented = 1;
				V.daily.stall_lewdity = 0;
			}

			/* Set flag to determine Kylar's position at lunch */
			V.daily.kylar.stalkingPcInLibrary = rollKylarLibraryStalkFlag();

			/* Decide before dawn if Alex is hungover, so the 5:00 cottage and 6:00 farmyard events stay consistent.
			Skip if the player sleeps with Alex. The weekly flag is only used if the player actually sees the event. */
			if (
				V.alexFarm.stage >= 2 &&
				!V.weekly?.alexHungoverEvent &&
				!V.alex.night.inPcBed &&
				V.bus !== "farm_alex_room" &&
				!npcIsPregnant("Alex") &&
				random(1, 100) >= 76
			) {
				V.daily.alexHungover = true;
			}

			/* Avery's evening return from work. Raised here rather than at noon, else losing the whole evening. */
			if (V.avery_mansion) {
				if (Time.weekDay !== 7 && Time.weekDay !== 1) {
					V.avery_mansion.rage.work = true;
				}
				V.avery_mansion.sleep_interrupt = 0;
			}

			// DoLP Bike Theft and Break Cooldowns
			if (V.bicycle.stolenCoolDown > 0) {
				V.bicycle.stolenCoolDown--;
				if (V.bicycle.stolenCoolDown <= 0) delete V.bicycle.stolenCoolDown;
			}
			if (V.bicycle.breakCoolDown > 0) {
				V.bicycle.breakCoolDown--;
				if (V.bicycle.breakCoolDown <= 0) delete V.bicycle.breakCoolDown;
			}
		} catch (ex) {
			reportTickFailure("dayPassed (new day setup)", ex);
		}
	}

	/* Run after the final $daily reset so today's food-loss notice survives for the whole day. */
	if (typeof pocketDayPassed === "function") pocketDayPassed(days);

	try {
		xchangeDailyCheck(days);

		V.daily.robin.canHaveKitchenEvent = true;

		if (V.wolfPack.standing.stockholm && random(1, 3) === 1) V.daily.blackWolf.patrolTonight = true;

		if (V.avery_skyscraper_fire_time >= 1) {
			V.avery_skyscraper_fire_time--;
		}
		if (V.avery_mansion_fire_time >= 1) {
			V.avery_mansion_fire_time--;
		}
	} catch (ex) {
		reportTickFailure("dayPassed (end of day)", ex);
	}

	localStorage.removeItem("gwylanTalk");

	delete V.daily.asylumPrison;
	if (["asylum", "prison"].includes(V.location)) {
		V.daily.asylumPrison = 1;
	}

	if (V.mine?.setup.food > 0) V.mine.setup.food--;
	if (V.mine?.setup.dust > 0) V.mine.setup.dust--;
	if (V.mine?.distraction.night > 0) {
		V.mine.distraction.night--;
	} else if (V.mine?.distraction.night === 0) {
		delete V.mine.distraction.night;
	}
	if (V.mine?.distraction.mining > 0) {
		V.mine.distraction.mining--;
	} else if (V.mine?.distraction.mining === 0) {
		delete V.mine.distraction.mining;
	}
	if (V.mine?.distraction.minecarts > 0) {
		V.mine.distraction.minecarts--;
	} else if (V.mine?.distraction.minecarts === 0) {
		delete V.mine.distraction.minecarts;
	}
}

/**
 * @param {number} hours number of hours to process
 * @param {boolean} [advanceFirst] true when the clock sits on the last hour already processed rather than on the
 * first hour still to process; the case after a midnight crossing, where the previous call ended on the new day's hour 0.
 * Without it that hour is processed twice and the hour the clock lands on is never processed at all.
 */
function hourPassed(hours, advanceFirst) {
	if (V.statFreeze) {
		// minutes still need to pass
		if (hours > 1) {
			minutePassed((hours - 1) * 60);
			Time.set(V.timeStamp + (hours - 1) * 3600);
		}
		return;
	}

	// reset hourly vars
	V.hourly = {};

	/* code that needs to run every hour */
	for (let i = 0; i < hours; i++) {
		/* Advancing has to happen before the body: doing it at the end instead ran the first hour of the range twice
		   and never ran the hour the clock lands on, so an hour-of-day check (dawn, noon, Robin's watering) was
		   silently skipped whenever a multi-hour activity ended inside that hour. */
		if (i !== 0 || advanceFirst) {
			minutePassed(60);
			Time.set(V.timeStamp + 3600);
		}
		if (V.innocencestate === 1 && V.control <= 0) statChange.awareness(1);
		statChange.control(1);
		if (typeof pocketHourPassed === "function") pocketHourPassed();
		wikifier("orgasmHourlyRecovery");
		statChange.arousal(0, "time");
		wikifier("wetnessCalculate");
		// special clothes effects
		// currently, only these slots can have lustful traits, consider universalising
		["upper", "lower", "feet", "head"].forEach(slot => {
			["bimbo", "pimp"].forEach(type => {
				if (V.worn[slot].type.includes(type)) ++V.specialClothesEffects[type].progress;
			});
		});

		if (V.ejactrait >= 1 && V.tiredness < C.tiredness.max) V.stress -= (V.goocount + V.semencount + beltSealedLiquidCount(["goo", "semen"])) * 10;
		if (V.kylar.stalking.inProgress) V.kylar.stalking.hoursLeft--;
		if (V.parasite.nipples.name) statChange.milkVolume(1);
		if (V.worn.head.name === "hairpin" || V.sexStats.pills.pills["Hair Growth Formula"].doseTaken) {
			let count = 0 + (V.worn.head.name === "hairpin" && random(0, 100) >= 75 ? 1 : 0);
			count += V.sexStats.pills.pills["Hair Growth Formula"].doseTaken ? 1 : 0;
			V.hairlength += count;
			V.fringelength += count;
		}
		if (V.earSlime.defyCooldown && !V.hypnosis_traits.silence) {
			V.earSlime.defyCooldown--;
			if (numberOfEarSlime() > 1 && V.earSlime.growth < 100) V.earSlime.defyCooldown--;
			if (V.earSlime.defyCooldown <= 0) V.earSlime.defyCooldown = 0;
		}

		if (C.npc.Sydney.init === 1) {
			sydneySchedule();
			if (T.sydney_location === "temple" && V.temple_rank !== undefined && V.temple_rank !== "prospective") {
				if (V.sydney_templeWork === "garden") {
					V.temple_garden = Math.clamp((V.temple_garden || 0) + 1, 0, 100);
				} else if (V.sydney_templeWork === "quarters") {
					V.temple_quarters = Math.clamp((V.temple_quarters || 0) + 1, 0, 100);
				}
			}
		}

		if (V.avery_mansion) {
			if (V.avery_mansion.away_timer >= 1) {
				V.avery_mansion.away_timer--;
			}
		}
		if (!V.avery_mansion || ["fallen", "kicked"].includes(V.avery_fate)) {
			V.hoursGoneFromHome++;
		}

		// When you view a plot while it is raining, it automatically becomes watered, so we don't need to check frequently if it's raining to water plots. Hourly is good enough.
		waterPlotsFromRain();

		// Robin autowatering
		// Include "bath" as a location since bathing is from 17:00-17:29
		if (
			Time.hour === 17 &&
			V.robin.orphanage.watersGarden &&
			C.npc.Robin.trauma < 50 &&
			!isRobinTooHurtToSeePc() &&
			["orphanage", "garden", "bath"].includes(getRobinLocation()) &&
			Weather.precipitation !== "rain" &&
			(Weather.precipitation !== "snow" || V.alex_greenhouse >= 3) &&
			orphanagePlotsPlanted() &&
			!orphanagePlotsWatered()
		) {
			V.plots.garden?.forEach(plot => (plot.water = 1));
			V.daily.robin.whoWateredGarden = "alone";
		}
		// robin pillory
		if (V.robin.punishment.pillory && V.robin.punishment.pillory.danger !== undefined && V.robin.punishment.pillory.active) wikifier("robinPilloryHour");

		if (V.beautyBoost) {
			if (!V.sleepTimePassing) {
				if (V.beautyBoost.bath > 0) V.beautyBoost.bath = Math.max(V.beautyBoost.bath - 333, 0);
				if (V.beautyBoost.teeth > 0) V.beautyBoost.teeth = Math.max(V.beautyBoost.teeth - 340, 0);
				if (V.beautyBoost.face > 0) V.beautyBoost.face = Math.max(V.beautyBoost.face - 500, 0);
				if (V.beautyBoost.hands > 0) V.beautyBoost.hands = Math.max(V.beautyBoost.hands - 750, 0);
				if (V.beautyBoost.hygiene > 0) V.beautyBoost.hygiene = Math.max(V.beautyBoost.hygiene - 170, 0);
				if (V.beautyBoost.perfume > 0) V.beautyBoost.perfume = Math.max(V.beautyBoost.perfume - 170, 0);
			}
			if (V.beautyBoost.tan > 0) V.beautyBoost.tan = Math.max(V.beautyBoost.tan - 200, 0);
		}

		// DOLP Bike Theft
		if (V.bicycle.theftEnabled === true) {
			bikeSecurity();
		}
		// time checks
		if (Time.hour === 6) dawnCheck();
		if (Time.hour === 12) noonCheck();

		// Pregnancy reads the current time. DoLX advances the clock at the top of this loop rather
		// than the bottom, so by here the hour is already the one being processed.
		if (V.settings.pregnancyType !== "realistic") {
			// Fetish mode. Pending conceptions from realistic mode are thrown out.
			V.pendingPregnancies.vagina = null;
			V.pendingPregnancies.vagina2 = null;
			V.pendingPregnancies.anus = null;
		}
		hourlyPregnancyUpdate();
		checkLabour();
		if (V.settings.pregnancyType === "realistic") {
			rollAndRecordConception("vagina");
			rollAndRecordConception("anus");
		}

		if (V.fishing) {
			// Decrease fishing danger values by 0.5 per hour, and remove the event if the danger is 0.
			Object.values(V.fishing).forEach(location => {
				if (location?.eventDanger > 0) {
					location.eventDanger = Math.max(0, location.eventDanger - 0.5);
					if (location.eventDanger === 0) {
						location.event = "none";
					}
				}
			});
		}
	}
	/* changes that can be applied just once. consider if using V.hourly would make better sense before putting things here */
	calchairlengthstage();

	window.baileyConfiscationTick();

	xchangeHourlyCheck(hours); // check for pill expiration and permanence conditions.
	hourlyClothingFemininityCheck(hours); // take stock of clothing femininity on this hour for the purpose of gender identity shifts.
	rainWashFluids(hours); // standing outside in the rain gradually rinses lewd fluids off exposed skin.

	if (
		V.sexStats.vagina.menstruation.running &&
		(V.sexStats.vagina.menstruation.currentState === "pregnant" ||
			(V.sexStats.vagina.menstruation.currentState === "normal" &&
				(V.settings.playerPregnancyHumanEnabled === true || V.settings.playerPregnancyBeastEnabled === true)))
	) {
		V.pregnancyDailyEvent = true;
	}

	V.timeMessages.pushUnique("feats");

	V.wolfPack.eventDue = true;

	if (V.pillory.tenant.exists && V.pillory.tenant.endTime < V.timeStamp) wikifier("clear_pillory");

	if (V.robin.orphanage.whoseBedTonight === "yours" && !["sleep", "orphanage"].includes(getRobinLocation())) delete V.robin.orphanage.whoseBedTonight;

	// todo: why is it here? look for a better way to handle it
	if (V.per_npc.pubfame_receptionist) {
		wikifier("clearNPC", "pubfame_receptionist");
		V.pubfame.hospital = {};
		if (V.per_npc.pubfame_nurse) wikifier("clearNPC", "pubfame_nurse");
	}
}

function minutePassed(minutes) {
	setup.perfumery.tick(minutes);
	window.blindAdaptationTimePassed(minutes);
	// Stress
	// decay/rise and crossdresser trait
	const isCrossdresser = !V.statFreeze && V.backgroundTraits.includes("crossdresser");
	const isGenderAnxious = !V.statFreeze && V.backgroundTraits.includes("genderAnxious");
	// Don't use isCrossdressing() here, since NudeGenderDC should not affect stress.
	// Herm bodies can't crossdress.
	// These traits use original sex, so X-Change doesn't reverse their effects.
	const originalSex = playerOriginalSex();
	const isCrossdressing = originalSex !== V.player.gender_appearance && !(V.player.penisExist && V.player.vaginaExist);
	if (V.controlled === 0 && V.anxiety >= 2 && V.timeSkip === undefined) {
		V.stress += minutes * (((isCrossdresser && !isCrossdressing) || (isGenderAnxious && isCrossdressing)) + 1);
	} else if (V.stress < V.stressmax && (V.controlled === 1 || V.anxiety === 0)) {
		V.stress -= minutes * (((isCrossdresser && isCrossdressing) || (isGenderAnxious && !isCrossdressing)) + 1);
	}

	parasiteProgressTime(minutes);
	parasiteProgressTime(minutes, "vagina");

	// --- Tummy parasite latch timer ---
	// Tracks how long the tummy parasite has been attached, for the fertility bonus.
	// Auto-resets to 0 when the parasite detaches.
	if (V.parasite?.tummy?.name) {
		V.parasite.tummy.latchedMinutes = (V.parasite.tummy.latchedMinutes || 0) + minutes;
	} else if (V.parasite?.tummy) {
		V.parasite.tummy.latchedMinutes = 0;
	}

	if (isPregnancyEnding()) {
		// To prevent new events from occurring, allowing players to more easily go to the hospital or similar locations
		V.eventskip = 1;
		V.stress += Math.floor(minutes * 40);
	}

	// Thug traps
	for (let i = (V.bailey.thugs?.traps.length ?? 0) - 1; i >= 0; i--) {
		if (Time.date.timeStamp >= V.bailey.thugs.traps[i].endTime) V.bailey.thugs.traps.deleteAt([i]);
	}

	// Tanning
	// Turned off for visions
	if (!V.alternateCharacter) Skin.applyTanningGain(minutes);

	// Body temperature
	const temperature = V.outside ? Weather.apparentTemperature : Weather.insideTemperature;
	if (!V.possessed) Weather.BodyTemperature.update(temperature, minutes);
	if (V.timeSkip === undefined) {
		V.stress += Math.round(Weather.BodyTemperature.stressModifier * minutes);
		if (typeof autismSensoryUpdate === "function") autismSensoryUpdate(minutes);
		if (typeof autismMaskingUpdate === "function") autismMaskingUpdate(minutes);
		statChange.stressClamp();
	}

	// Snow & ice
	Weather.setAccumulatedSnow(minutes);
	Weather.setIceThickness(minutes);

	// Effects
	V.stress = Math.min(V.stress, V.stressmax);
	// substanceRebalance only affects metabolism rates, not tolerance logic.
	const alcoholRate = V.substanceRebalance === 1 ? 1000 / (22.5 * 60) : 1;
	const hallucinogenRate = V.substanceRebalance === 1 ? 1000 / (54 * 60) : 1;
	const druggedRate = V.substanceRebalance === 1 ? 1000 / (27 * 60) : 1;

	if (V.drunk > 0) {
		// use fancy math to ensure that `pass(60);` and `pass(30);pass(30);` apply the same amount of tiredness regardless of changed V.drunk value
		const sum = (from, to) => ((from - to) * (from + to + 1)) / 2;
		const drunkMod = sum(V.drunk, Math.max(V.drunk - minutes, 0));

		// Reset sobriety counter while alcohol is present.
		if (!V.statFreeze) V.timeSinceDrunk = 0;

		const prevTolerance = V.statFreeze ? 0 : V.alcoholTolerance || 0;
		// Tolerance builds while heavily drunk (>=360). Full tolerance after ~14 in-game days at V.drunk=1000.
		if (!V.statFreeze && V.drunk >= 360) {
			const buildRate = (minutes * (V.drunk / 1000) * 1000) / 20160;
			V.alcoholTolerance = Math.clamp(prevTolerance + buildRate, 0, 1000);
		}
		const newTolerance = V.statFreeze ? 0 : V.alcoholTolerance || 0;

		// Upward threshold notifications.
		if (prevTolerance < 100 && newTolerance >= 100) {
			V.effectsmessage = 1;
			V.alcoholToleranceMessage = "developing";
		} else if (prevTolerance < 300 && newTolerance >= 300) {
			V.effectsmessage = 1;
			V.alcoholToleranceMessage = "moderate";
			if (typeof earnFeat === "function") earnFeat("Hardened Liver");
		} else if (prevTolerance < 700 && newTolerance >= 700) {
			V.effectsmessage = 1;
			V.alcoholToleranceMessage = "high";
		} else if (prevTolerance < 1000 && newTolerance >= 1000) {
			V.effectsmessage = 1;
			V.alcoholToleranceMessage = "full";
		}

		// Functional tolerance: scales the tiredness multiplier down toward zero.
		const toleranceFactor = 1 - newTolerance / 1000;
		// Metabolic tolerance: up to 1.5x faster alcohol clearance at max tolerance.
		const clearanceMod = 1 + 0.5 * (newTolerance / 1000);
		// warning: assumes 1:1 negative alcohol changes, true as of yet
		statChange.drunk(-minutes * alcoholRate * clearanceMod);
		// V.drunk: 0–1000. Tiredness multiplier: 1.25x @200, 1.5x @400, 2x @800, 2.25x @1000. Pain reduction starts @360.
		if (minutes < 1200) statChange.tiredness((drunkMod / 12000) * toleranceFactor);
	} else if (!V.statFreeze && V.alcoholTolerance > 0) {
		// --- Sober: ~30 in-game days for full recovery ---
		V.timeSinceDrunk = (V.timeSinceDrunk || 0) + minutes;
		const prevTolerance = V.alcoholTolerance;
		V.alcoholTolerance = Math.max(0, V.alcoholTolerance - minutes * (1000 / 43200));

		// Acute withdrawal stress: first ~3 days sober, only with meaningful tolerance.
		if (prevTolerance > 300 && V.timeSinceDrunk < 4320 && minutes < 1200) {
			statChange.stress(minutes * (prevTolerance / 1000) * 0.5);
			// Only remind about withdrawal once per in-game hour rather than every passage.
			if (Math.floor((V.timeSinceDrunk - minutes) / 60) !== Math.floor(V.timeSinceDrunk / 60)) {
				V.effectsmessage = 1;
				V.alcoholToleranceMessage = "withdrawal";
			}
		}

		// Downward threshold notifications.
		if (prevTolerance >= 1000 && V.alcoholTolerance < 1000) {
			V.effectsmessage = 1;
			V.alcoholToleranceMessage = "fading";
		} else if (prevTolerance > 0 && V.alcoholTolerance <= 0) {
			V.effectsmessage = 1;
			V.alcoholToleranceMessage = "recovered";
		}
	}
	if (V.hallucinogen > 0) statChange.hallucinogen(-minutes * hallucinogenRate);
	if (V.drugged > 0) statChange.drugs(-minutes * druggedRate);
	// prevent fatigue from being an issue when passing days (actually 20+ hours) at a time
	if (minutes < 1200 && V.timeSkip === undefined) {
		statChange.tiredness(minutes / 15);
		// Slinking is held posture, not idling. It costs a quarter again as much fatigue as moving normally.
		if (V.catStance === "slink" && !V.sleepTimePassing && Transformations.effectiveLevel("cat") >= 6) statChange.tiredness(minutes / 60);
	}

	// Dependence builds with repeated smoking, not the first cigarette.
	// Before dependence, progress fades after 24h clean at ~1 cigarette per 3 days.
	const cigaretteAddictionProgress = Number(V.cigaretteAddictionProgress) || 0;
	if (!V.statFreeze && (V.cigaretteAddiction || cigaretteAddictionProgress > 0)) {
		const prevSince = V.timeSinceCigarette || 0;
		V.timeSinceCigarette = prevSince + minutes;
		if (!V.cigaretteAddiction && V.timeSinceCigarette > 1440) {
			const previousRecoveryMinutes = Math.max(prevSince - 1440, 0);
			const recoveryMinutes = Math.max(V.timeSinceCigarette - 1440, 0);
			V.cigaretteAddictionProgress = Math.max(0, cigaretteAddictionProgress - (recoveryMinutes - previousRecoveryMinutes) / 4320);
		} else if (V.cigaretteAddiction && V.timeSinceCigarette >= 1440 && V.timeSinceCigarette < 10080 && minutes < 1200) {
			statChange.stress(minutes * 0.2);
			// the craving marks genuine dependence; unlock the Smoker feat here, not on the first cigarette
			if (typeof earnFeat === "function") earnFeat("Smoker");
			// remind at most once per in-game hour
			if (Math.floor(prevSince / 60) !== Math.floor(V.timeSinceCigarette / 60)) {
				V.effectsmessage = 1;
				V.cigaretteCravingMessage = "craving";
			}
		}
		if (V.cigaretteAddiction && prevSince < 10080 && V.timeSinceCigarette >= 10080) {
			V.cigaretteAddiction = false;
			V.cigaretteAddictionProgress = 0;
			V.effectsmessage = 1;
			V.cigaretteCravingMessage = "quit";
		}
	}
	// Pain acclimation: decay increases with continuous pain duration.
	// Apply decay before updating/resetting V.painDuration.
	const painDecay = setup.painChangeByTime(V.pain);
	statChange.pain(minutes, painDecay);
	if (V.pain > statChange.minPain()) {
		V.painDuration = (V.painDuration || 0) + minutes;
	} else {
		V.painDuration = 0;
	}

	// Constant pain gradually conditions the PC toward masochism and submission; greater intensity and duration increase the chance of internalising it.
	if (V.pain >= 60 && V.masochism < 1000 && !V.statFreeze) {
		const painIntensity = Math.min(V.pain / 200, 1); // 0-1 scale of how bad it hurts
		const enduranceBonus = Math.min((V.painDuration || 0) / 240, 1); // ramps up over ~4h of continuous pain
		const masoChance = (0.15 + 0.35 * painIntensity) * (0.5 + 0.5 * enduranceBonus) * (minutes / 30);
		if (random(1, 1000) / 1000 < masoChance) {
			const masoGain = painIntensity >= 0.75 ? 2 : 1;
			V.masochism = Math.clamp(V.masochism + masoGain, 0, 1000);
			statChange.submissive(0.25 * painIntensity); // enduring the hurt wears down defiance a little
		}
	}

	// Arousal
	const risk = playerPregnancyRisk();
	const underBreedingEffect =
		!V.statFreeze &&
		playerIsXChanged() &&
		(!!V.xchange.pill?.breederEffect || !!V.xchange.pill?.bullEffect || !!V.xchange.pill?.omegaEffect || !!V.xchange.pill?.alphaEffect);
	// The PC gradually gets used to being locked up. Chastity can keep them needy, but passive pressure alone cannot leave them overwhelmed.
	// Paused during the hopeless cycle too, so the acclimation traits neither build up nor get earned there.
	if (!V.statFreeze && !V.hc) {
		V.chastityAcclimation = Number.isFinite(V.chastityAcclimation) ? V.chastityAcclimation : 0;
		const chastityAcclimatedEnabled = !!V.xchange?.chastityAcclimatedTraitEnabled;
		V.chastityAcclimatedTrait = Number.isFinite(V.chastityAcclimatedTrait)
			? V.chastityAcclimatedTrait
			: chastityAcclimatedEnabled && V.chastityAcclimation >= 14400
			? 1
			: 0;
		if (chastityAcclimatedEnabled && V.chastityAcclimatedTrait === -1) {
			V.chastityAcclimatedTrait = 1;
		} else if (!chastityAcclimatedEnabled && V.chastityAcclimatedTrait === 1) {
			// -1 means the trait was earned but disabled by the setting, so it has no gameplay effect.
			V.chastityAcclimatedTrait = -1;
		}
		// Time away dulls the habit but never erases it, preserving the trait's promised reduction.
		// This also applies to -1: suppressed progress must persist if the setting is re-enabled.
		const chastityAcclimationFloor = V.chastityAcclimatedTrait !== 0 ? 7200 : 0;
		if (playerChastity()) {
			V.chastityAcclimation = Math.clamp(V.chastityAcclimation + minutes, chastityAcclimationFloor, 14400);
		} else {
			V.chastityAcclimation = Math.clamp(V.chastityAcclimation - minutes / 2, chastityAcclimationFloor, 14400);
		}
		if (chastityAcclimatedEnabled && V.chastityAcclimation >= 14400 && V.chastityAcclimatedTrait === 0) {
			V.effectsmessage = 1;
			V.chastityAcclimatedTraitMessage = 1;
			V.chastityAcclimatedTrait = 1;
		}
		// Suppressing the trait makes chastity frustration build as if unaccustomed.
		// Lustful or prolonged chastity also reduces general arousal.
		V.lustfulAcclimation = Number.isFinite(V.lustfulAcclimation) ? V.lustfulAcclimation : 0;
		if (V.backgroundTraits.includes("lustful")) {
			V.lustfulAcclimation = Math.clamp(V.lustfulAcclimation + minutes, 0, 20160);
		} else {
			V.lustfulAcclimation = Math.clamp(V.lustfulAcclimation - minutes / 2, 0, 20160);
		}
		const arousalAcclimatedEnabled = !!V.xchange?.arousalAcclimatedTraitEnabled;
		const arousalAcclimatedEarned = V.lustfulAcclimation >= 20160 || V.chastityAcclimatedTrait === 1;
		V.arousalDesensitizedTrait = Number.isFinite(V.arousalDesensitizedTrait)
			? V.arousalDesensitizedTrait
			: arousalAcclimatedEnabled && arousalAcclimatedEarned
			? 1
			: 0;
		if (arousalAcclimatedEnabled && V.arousalDesensitizedTrait === -1) {
			V.arousalDesensitizedTrait = 1;
		} else if (arousalAcclimatedEnabled && arousalAcclimatedEarned && V.arousalDesensitizedTrait === 0) {
			V.effectsmessage = 1;
			V.arousalDesensitizedTraitMessage = 1;
			V.arousalDesensitizedTrait = 1;
		} else if (!arousalAcclimatedEnabled && V.arousalDesensitizedTrait === 1) {
			// -1 means the trait was earned but disabled by the setting, so it has no gameplay effect.
			V.arousalDesensitizedTrait = -1;
		}
	}
	const chastityAcclimationEffect = !V.statFreeze && !V.hc && V.xchange?.chastityAcclimatedTraitEnabled ? V.chastityAcclimation : 0;
	const chastityArousalCap = V.arousalmax * (0.5 - 0.45 * (chastityAcclimationEffect / 14400));
	// The belt only causes frustration when the PC was locked against their will. Voluntary locks, including temple vows, do not gain extra frustration from the Lustful trait.
	const chastityFrustrationImmunity = chastityFrustrationImmune();
	const chastityFrustrationApplies = playerChastity() && !chastityConsensual() && !chastityFrustrationImmunity;
	// Say this once when purity or innocence prevents arousal, and again if the effect returns after being lost.
	if (playerChastity() && !chastityConsensual() && chastityFrustrationImmunity) {
		if (!V.chastityPurityCalmShown) {
			V.effectsmessage = 1;
			V.chastityPurityCalmMessage = V.innocencestate === 1 ? "innocence" : "purity";
			V.chastityPurityCalmShown = true;
		}
	} else if (!chastityFrustrationImmunity) {
		V.chastityPurityCalmShown = false;
	}
	// Below the passive cap, casual arousal fades slowly. Above it, arousal gained from active stimulation fades normally.
	const chastityFadeGuard = chastityFrustrationApplies && V.arousal < chastityArousalCap ? 0.25 : 1;
	// The fertility meter ascends from very safe to dangerous; its final two entries are the fertile risk bands.
	const arousalMultiplier =
		(!V.statFreeze && V.backgroundTraits.includes("lustful")) || risk >= PregnancyConstants.riskMeterLabels.length - 2 || underBreedingEffect
			? 0.2 * (12 - Math.floor(V.purity / 80)) + 1 + (V.purity <= 50 ? 1 : 0)
			: -10 * chastityFadeGuard;
	statChange.arousal(minutes * arousalMultiplier + getArousal(minutes, chastityArousalCap, chastityFrustrationApplies));
	V.timeSinceArousal = V.arousal < V.arousalmax / 4 ? V.timeSinceArousal + minutes : 1;

	// An insane mind is too preoccupied to notice how sensitive the body is; passive fabric-rub arousal never registers.
	const tooInsaneToNoticeRubbing = typeof activeInsanityTrait === "function" && activeInsanityTrait();

	// Nipple Sensitive Rubbing
	const nipplesAreSensitive = !tooInsaneToNoticeRubbing && getSensitivity("breasts") >= 4;
	const breastRubSlot = getBreastSensitiveRubSlot();

	if (nipplesAreSensitive && breastRubSlot) {
		statChange.arousal(10 * minutes, "nipples");
		V.breastSensitiveRubMessage = breastRubSlot;
		V.effectsmessage = 1;
	}

	// Genital Sensitive Rubbing
	const genitalsAreSensitive = !tooInsaneToNoticeRubbing && !playerChastity() && getSensitivity("genitals") >= 4;
	const genitalRubSlot = genitalsAreSensitive ? getGenitalSensitiveRubSlot() : null;

	if (genitalsAreSensitive && genitalRubSlot) {
		statChange.arousal(10 * minutes, "genitals");
		V.genitalSensitiveRubMessage = genitalRubSlot;
		V.effectsmessage = 1;
	}

	pleasure(minutes * -25);

	if (V.player.vaginaExist) passArousalWetness(minutes);

	xchangeTimePassedCheck(minutes);

	passWater(minutes);

	if (V.objectVersion.test || V.cheatsEnabled !== false || V.debug) {
		V.feats.locked = true;
		V.objectVersion.test = true;
	}
}

function secondPassed(seconds) {
	// Oxygen
	if (V.oxygenRecovery && !T.oxygenRecoveryBlocked && V.underwater === 0 && V.combat === 0) {
		const recoveryRate = V.oxygenmax / Time.oxygenResaturationDuration;
		V.oxygen += recoveryRate * seconds;
		if (V.oxygen >= V.oxygenmax) {
			V.oxygen = V.oxygenmax;
			delete V.oxygenRecovery;
		}
	}
}

function noonCheck() {
	Weather.sidebar.initMoon();
	Weather.sidebar.setMoonPhase();

	if (V.statFreeze) return;

	V.robin.orphanage.climbedIntoPcBed = false;
	delete V.bartend_info;
	delete V.bartend_info_other;
	if (V.per_npc.bartend) wikifier("clearNPC", "bartend");
	V.clothingShop.spotted = false;
	V.adultShop.spotted = false;
	wikifier("dailySellProduce");
	if (V.lake_ice_broken >= 1) V.lake_ice_broken--;
	if (V.lake_ice_broken <= 0) delete V.lake_ice_broken;
	if (V.edenNightmareWake) delete V.edenNightmareWake;

	wikifier("menstruationCycle");
	advancePregnancy("vagina");
	advancePregnancy("anus");

	if (V.weekly.schoolNightPoolParty && V.weekly.schoolNightPoolParty !== "intro") V.weekly.schoolNightPoolParty = false;
	delete V.birdSleep;
	delete V.edenbed;
	delete V.glideScared;
	if (V.pound) V.pound.sneak = 0;

	if (V.loftIngredients && Object.keys(V.loftIngredients).length >= 1) {
		Object.keys(V.loftIngredients).forEach(x => {
			V.loftIngredients[x]--;
			if (V.loftIngredients[x] <= 0) delete V.loftIngredients[x];
		});
	}
}

function dawnCheck() {
	if (V.statFreeze) return;

	V.wolfPack.sleep.wokenByPackTonight = false;
	V.edenwake = 0;
	delete V.skul_dock_init;
	delete V.skul_dock;
	delete V.dock_security;
	V.alex.night = {};
	delete V.connudatus_stripped;
	delete V.gwylan?.wake;
	delete V.gwylan?.cafeWake;
	delete V.whitney_night_knock;

	if (V.schoolBlocked) delete V.schoolBlocked;

	delete V.foxCrimeProgress;
	delete V.foxCrimeLimit;
	for (const crimeKeys of Object.keys(setup.crimeNames)) {
		if (V.crime[crimeKeys].daily >= C.crime.spree) {
			// If the player commits too much of the same type of crime in one day, they leave behind more evidence.
			V.crime[crimeKeys].current += Math.floor(V.crime[crimeKeys].daily * 0.1);
		}
		// Reset daily crime of all types to 0
		V.crime[crimeKeys].daily = 0;
	}
}

function dailyNPCEffects() {
	delete V.robin.locationOverride;

	// Winter
	if (Time.weekDay === 7) delete V.museum.antiqueHint;

	// Whitney
	if (C.npc.Whitney.lust >= 1) {
		V.bullytimer += C.npc.Whitney.lust / 5;
		V.bullytimeroutside += C.npc.Whitney.lust / 10;
	}

	// Robin
	/* Records the shift Robin worked yesterday, so it has to run before the lines below age
	robin.punishment.current, robin.punishment.daysLeft and Robin's trauma into today's values.
	See special-robin/kozmods/robin-cafe.js. */
	if (typeof robinCafeDayPassed === "function") robinCafeDayPassed();
	if (V.robin.punishment.daysLeft > 0) {
		V.robin.punishment.daysLeft--;
		switch (V.robin.punishment.current) {
			case "dinner":
				wikifier("npcincr", "Robin", "trauma", 40);
				break;
			case "docks":
				wikifier("npcincr", "Robin", "trauma", 15);
				break;
			case "landfill":
				wikifier("npcincr", "Robin", "trauma", V.robin.punishment.daysLeft >= 1 ? 10 : 25);
				break;
		}
	}
	if (C.npc.Robin.trauma > 0) wikifier("npcincr", "Robin", "trauma", -1);
	if (V.robin.punishment.daysLeft === 0 && V.robin.punishment.current !== "underground") V.robin.punishment.current = "none";
	if (V.robin.rent.pcPaysForRobin) {
		// Avoid updating non-combat trauma state while combat is still resolving at midnight.
		if (V.combat === 1) statChange.trauma(-25, "combat");
		else statChange.trauma(-25);
	}
	if ((V.robin.romance || V.robinsexfriend === 1) && C.npc.Robin.dom >= 40) wikifier("npcincr", "Robin", "lust", 1);
	if (getEffectiveBeauty() >= V.beautymax && C.npc.Robin.trauma <= 0 && V.robin.punishment.current === "none") wikifier("npcincr", "Robin", "lust", 2);
	if (V.robin.punishment.pillory?.rescueFailed) delete V.robin.punishment.pillory;

	// Alex
	if (V.alexFarm.stage >= 7 && C.npc.Alex.dom >= 40) wikifier("npcincr", "Alex", "lust", 1);

	// Mason
	if (V.mason_pond === 3) {
		if (Weather.precipitation === "none") V.mason_pond_timer--;
		if (V.mason_pond_timer < 1) {
			delete V.mason_pond_timer;
			V.mason_pond = 4;
		}
	}

	// Eden
	if (V.edencoat === 1) V.edencoat = 2;
	if (Time.monthName !== "November" && V.edenprepare) {
		delete V.edenprepare;
		delete V.edenwall;
		delete V.edenchimney;
		delete V.edenroof;
	}
	if (V.edenshoutrescue !== 1) V.edenwhip = 0;
	if (V.edendays !== undefined) V.edendays++;
	if (V.edenragerespite >= 1) V.edenragerespite--;
	if (V.edengarden >= 1) V.edengarden--;
	if (V.edenshrooms >= 1) V.edenshrooms--;
	if (V.edenspring >= 1) V.edenspring--;

	if (C.npc.Eden.init === 1) wikifier("npcincr", "Eden", "lust", 1);

	// Kylar
	if (C.npc.Kylar.state === "active") {
		/* prevent kylar's stalker routine before they're even introduced to the player */
		wikifier("npcincr", "Kylar", "lust", 1);
		C.npc.Kylar.lust = Math.clamp(C.npc.Kylar.lust, 0, 100);
		C.npc.Kylar.love = Math.clamp(C.npc.Kylar.love, 0, 100);
		C.npc.Kylar.rage = Math.clamp(C.npc.Kylar.rage, 0, 100);
		V.kylar.school.hallwayEventChance += 10 + C.npc.Kylar.lust / 4;
		V.kylar.orphanage.bedroomVisitProgress += 10 + C.npc.Kylar.lust / 4;
		V.kylar.stalking.chance += 10 + C.npc.Kylar.lust / 4;
		if (V.kylar.orphanage.daysUntilNextLetter >= 1) V.kylar.orphanage.daysUntilNextLetter--;
		if (V.kylar.pcRiddle === "toldToday") V.kylar.pcRiddle = "toldYesterday";
		else delete V.kylar.pcRiddle;
		if (Memories.Kylar.has("firstFountainWish") && random(1, 10) >= 2) V.kylar.park.atFountainToday = true;
		else V.kylar.park.atFountainToday = false;
	}

	// Avery
	if (C.npc.Avery.state !== "dismissed") {
		V.averyschoolpickup = 0;
		V.averyseen = 0;
		V.averyBodyWritingSeen = false;
		if (V.averydate && Time.weekDay === 1) {
			V.averydate = 0;
			if (V.averydateattended !== 1 && !V.avery_injury && (!V.avery_mansion || V.avery_mansion.away_timer <= 0)) V.averydatemissed = 1;
			V.averydateattended = 0;
		}
		delete V.averydatedone;
		if (V.averyPub) {
			delete V.averyPub;
			wikifier("clearNPC", "avery_sidepiece");
		}
		if (V.weekly.averyRejected === undefined) V.weekly.averyRejected = {};

		if (V.avery_fate === "saved") {
			C.npc.Avery.rage -= 5;
		}

		if (V.avery_mansion) {
			V.avery_mansion.days++;
			V.avery_mansion.date_ready = false;
			if (Time.weekDay === 2 && !V.avery_injury && !inRentPausedBadEnd()) {
				if (["waiting", "skipped"].includes(V.avery_mansion.party_state)) {
					V.avery_mansion.party_state = "missed";
					V.avery_mansion.party_missed_guest = V.avery_mansion.hbsc_gala_pending ? "HBSC Gala" : V.avery_mansion.guest;
				}

				// We skipped/missed, if the party is finished properly we handle the next guest SOMEWHERE ELSE
				if (V.avery_mansion.party_state !== "finished" && V.avery_mansion.party_state !== "started") {
					if (V.avery_mansion.hbsc_gala_pending) {
						// The surprise gala delayed the announced guest until the next party.
						V.avery_mansion.hbsc_gala_pending = false;
						V.avery_mansion.hbsc_gala_cooldown = 8;
					} else {
						// If Bailey is the guest we repeat Bailey, otherwise we rotate, skipping Jordan as appropriate
						const rotation = {
							Bailey: "Bailey",
							Quinn: "Remy",
							Remy: "Briar",
							Briar: "Harper",
							Harper: V.avery_mansion.jordan_intro ? "Jordan" : "Quinn",
							Jordan: "Quinn",
						};

						V.avery_mansion.guest = rotation[V.avery_mansion.guest] || "Quinn";
						if (V.avery_mansion.hbsc_gala_cooldown > 0) V.avery_mansion.hbsc_gala_cooldown--;
						if (
							V.avery_mansion.guest !== "Bailey" &&
							V.hbsc?.account?.level >= 1 &&
							V.hbsc.averyAccountUnlockNoticeSeen &&
							V.avery_mansion.hbsc_gala_cooldown <= 0 &&
							random(1, 100) <= 30
						) {
							V.avery_mansion.hbsc_gala_pending = true;
						}
					}
				}

				// If the state is still "missed" we don't reset the state. We still need to trigger Avery being angry we missed a party
				// Do not reset the state if the party is still on going
				if (V.avery_mansion.party_state !== "missed" && V.avery_mansion.party_state !== "started") {
					V.avery_mansion.party_state = "waiting";
				}
			}

			if (
				V.avery_mansion.rage.dinner_done !== 1 &&
				between(Time.weekDay, 3, 7) &&
				!V.avery_injury &&
				!inRentPausedBadEnd() &&
				V.avery_mansion.rage.timer !== 30
			) {
				if (V.avery_valentines?.done && Time.monthDay === 15 && Time.monthName === "February") {
					// do not spoil the valentines
				} else {
					V.avery_mansion.rage.dinner_missed++;
				}
			}

			V.avery_mansion.outfit_warning = false;
			V.avery_mansion.rage.dinner_done = 0;

			V.avery_mansion.rage.assess = 0;

			V.avery_mansion.rage.assess =
				V.avery_mansion.pool +
				V.avery_mansion.kitchen +
				V.avery_mansion.lounge +
				V.avery_mansion.display +
				V.avery_mansion.bedroom +
				V.avery_mansion.bathroom +
				V.avery_mansion.dining +
				V.avery_mansion.garden +
				V.avery_mansion.rage.dinner_missed;

			if (V.avery_mansion.rage.assess >= 1) {
				V.avery_mansion.rage.assess--;
			}

			// Avery injury healing progress. Stops at 0. Which stage the PC has already asked about is recorded in $averySeen, not in the stage itself
			if (V.avery_mansion.injury_timer !== undefined) {
				if (V.avery_mansion.injury_timer >= 1) {
					V.avery_mansion.injury_timer--;
				}
				if (V.avery_mansion.injury_timer <= 0) {
					V.avery_mansion.injury_stage = "healed";
				} else if (V.avery_mansion.injury_timer <= 15) {
					V.avery_mansion.injury_stage = "healing";
				} else if (V.avery_mansion.injury_timer < 50) {
					V.avery_mansion.injury_stage = "cast";
				} else {
					V.avery_mansion.injury_stage = "sling";
				}
			}

			if (V.avery_mansion.rage.timer >= 1) {
				V.avery_mansion.rage.timer--;
			}

			if (V.avery_mansion.jobs.includes("pool") && V.avery_mansion.pool < 4) {
				V.avery_mansion.pool++;
			}
			if (V.avery_mansion.jobs.includes("kitchen") && V.avery_mansion.kitchen < 4) {
				V.avery_mansion.kitchen++;
			}
			if (V.avery_mansion.jobs.includes("lounge") && V.avery_mansion.lounge < 4) {
				V.avery_mansion.lounge++;
			}
			if (V.avery_mansion.jobs.includes("display") && V.avery_mansion.display < 4) {
				V.avery_mansion.display++;
			}
			if (V.avery_mansion.jobs.includes("bedroom") && V.avery_mansion.bedroom < 4) {
				V.avery_mansion.bedroom++;
			}
			if (V.avery_mansion.jobs.includes("bathroom") && V.avery_mansion.bathroom < 4) {
				V.avery_mansion.bathroom++;
			}
			if (V.avery_mansion.jobs.includes("dining") && V.avery_mansion.dining < 4) {
				V.avery_mansion.dining++;
			}
			if (V.avery_mansion.jobs.includes("garden")) {
				if (V.avery_fate === "saved" && !V.avery_injury) {
					// Saved route: Avery enjoys tending the garden himself, so it never falls into disorder
					// He shouldn't tend it while he's still hospitalized though
					if (V.avery_mansion.garden > 0) V.avery_mansion.garden--;
				} else if (V.avery_mansion.garden < 4) {
					V.avery_mansion.garden++;
				}
			}

			if (V.avery_mansion.bedroom_state === "locked") {
				V.avery_mansion.bedroom_state = "off-limits";
			}
		}
	} else {
		delete V.averyDismissalSceneWait;
	}

	// Sydney
	if (C.npc.Sydney.init === 1) {
		statusCheck("Sydney");
		if (C.npc.Sydney.purity >= 1 && C.npc.Sydney.virginity.temple) wikifier("npcincr", "Sydney", "purity", 1);
		if (T.sydneyStatus.includes("corrupt")) C.npc.Sydney.title = "fallen";
		else C.npc.Sydney.title = "faithful";
		if (V.sydneyScience !== 1 || V.sydneySeen.includes("science")) delete V.sydneyLate;
		if (Time.schoolDay && random(1, 4) === 1) V.sydneyLate = 1;
		if (Time.weekDay === 2 && V.sydney && V.sydney.rank === "initiate") V.sydneyLate = 1;
		if (
			V.sydneySeen.includes("library") &&
			C.npc.Sydney.love >= 60 &&
			V.sydneyLibraryEvent === undefined &&
			C.npc.Whitney.init === 1 &&
			C.npc.Whitney.state !== "dungeon" &&
			!V.sydneyLeightonConfrontTimer
		) {
			V.sydneyLibraryEvent = 1;
		}
		if (V.sydneySeen.includes("library") && (V.sydneyLibraryEvent === 2 || V.libraryMoneyStolen || V.sydneyStolenKnown) && !V.sydneyLeightonConfrontTimer) {
			if (V.sydneyLibraryEvent === 2) {
				V.sydneyLeightonConfront = 1;
				V.sydneyLeightonWhitneyGuilty = 1;
			}
			if (V.libraryMoneyStolen >= 100 || V.sydneyStolenKnown) {
				V.sydneyLeightonConfront = 1;
				V.sydneyLeightonPlayerGuilty = 1;
			}
		} else if (V.sydneyLeightonConfrontTimer) {
			V.sydneyLeightonConfrontTimer--;
			if (V.sydneyLeightonConfrontTimer <= 0) delete V.sydneyLeightonConfrontTimer;
		}
		if (
			V.sydneyromance === 1 &&
			V.sydneyChastityKnown &&
			C.npc.Sydney.love >= 90 &&
			T.sydneyStatus.includes("Lust") &&
			C.npc.Sydney.chastity.anus.includes("shield")
		) {
			C.npc.Sydney.chastity.anus = "";
			V.sydneyAnalShieldComment = true;
		}
		if (V.sydney.heartbroken) V.sydney.heartbroken--;
		else if (V.sydney.heartbroken === 0) {
			delete V.sydney.heartbroken;
		}
	}

	// Great Hawk
	if (C.npc["Great Hawk"].init === 1) {
		delete V.bird.satisfied;
		if (V.bird.injured > 1) V.bird.injured--;
		if (V.birdSilverHuntCooldown) {
			V.birdSilverHuntCooldown--;
		}
	}

	// Wren
	if (C.npc.Wren.state === "active") {
		if (V.wren.heist.daysUntilNextOffer > 0) V.wren.heist.daysUntilNextOffer--;
		else if (V.wren.heist.daysUntilNextOffer === 0) delete V.wren.heist.daysUntilNextOffer;

		if (V.wren.heist.tonight) {
			if (V.wren.heist.tonight.pcArrived !== true) V.wren.heist.pcMissedLast = true;
			delete V.wren.heist.tonight;
		}
	}

	// Wraith
	if (V.ivoryWraith.state) {
		if (V.ivoryWraith.offspring.angerDaysLeft) {
			V.ivoryWraith.offspring.angerDaysLeft--;
			if (V.ivoryWraith.offspring.angerDaysLeft <= 0) {
				delete V.ivoryWraith.offspring.status;
				delete V.ivoryWraith.offspring.angerDaysLeft;
			}
		}
		V.ivoryWraith.daysActive++;
		if (
			V.ivoryWraith.daysActive >= 31 &&
			Memories.IvoryWraith.has("firstEncounter") &&
			!V.ivoryWraith.compound.cooldownDaysLeft &&
			!V.ivoryWraith.compound.waitingForPc &&
			V.compound.discovered
		) {
			if (!V.ivoryWraith.compound.chance) {
				V.ivoryWraith.compound.chance = 0;
				if (V.ivoryWraith.offspring.status === "sold") V.ivoryWraith.compound.chance += 10;
			}
			if (V.world_corruption_soft >= 30) V.ivoryWraith.compound.chance++;
			if (V.ivoryWraith.compound.chance >= random(5, 60 - C.npc["Ivory Wraith"].lust)) {
				V.ivoryWraith.compound.waitingForPc = true;
				delete V.ivoryWraith.compound.chance;
				V.ivoryWraith.compound.showMistMessage = true;
				V.effectsmessage = 1;
			}
		} else if (V.ivoryWraith.compound.cooldownDaysLeft > 0) V.ivoryWraith.compound.cooldownDaysLeft--;
		else if (V.ivoryWraith.compound.cooldownDaysLeft < 1) delete V.ivoryWraith.compound.cooldownDaysLeft;
	}

	// Gwylan
	if (C.npc.Gwylan.init === 1 && V.gwylan) {
		if (C.npc.Gwylan.state === "active" && !isGwylanAbsent() && !V.daily.gwylan.noTalk && !V.daily.gwylan.shopLocked) {
			if (V.gwylan.request.event && V.gwylan.request.timer) {
				if (V.hypnosis_traits.devotion >= 1 && V.gwylan.request.timer < Time.date.timeStamp) {
					V.gwylan.request.timer = V.gwylan.request.missed ? new DateTime(Time.date).addDays(4).timeStamp : new DateTime(Time.date).addDays(2).timeStamp;
					const traumaDevotion = 15 * V.hypnosis_traits.devotion;
					const hallucinogenDevotion = 40 * V.hypnosis_traits.devotion;

					// Edge case for when the PC is in combat at midnight.
					if (V.combat === 1) statChange.trauma(traumaDevotion, "combat");
					else statChange.trauma(traumaDevotion);

					statChange.hallucinogen(hallucinogenDevotion);
					if (["meetAtShop", "meetAtCafe"].includes(V.gwylan.request.event)) {
						V.hypnosis_devotion_message = V.gwylan.request.event;
					} else {
						V.hypnosis_devotion_message = "request";
					}
					V.effectsmessage = 1;
					V.gwylan.request.missed = true;
				}
				if (V.gwylan.request.timer < Time.date.timeStamp && ["meetAtShop", "meetAtCafe"].includes(V.gwylan.request.event)) {
					V.gwylan.hunting = "meetupMissed";
				}
			}
			if (V.gwylan.timer.ritual && Time.date.dayDifference(new DateTime(V.gwylan.timer.ritual)) <= 0 && Memories.Gwylan.has("ritualSex")) {
				if (Time.date.dayDifference(new DateTime(V.gwylan.timer.ritual)) <= -7 && !V.gwylan.ritualMissed) {
					V.gwylan.ritualMissed = true;
					if (V.hypnosis_traits.devotion >= 1) {
						V.effectsmessage = 1;
						V.hypnosis_devotion_message = "ritual";
					}
				}
				if (Memories.Gwylan.has("loveInterest") && V.gwylan.ritualMissed) C.npc.Gwylan.lust += 1;
				if (
					Memories.Gwylan.has("yearning") &&
					C.npc.Gwylan.dom >= 50 &&
					V.gwylan.ritualMissed &&
					random(1, 200) <= C.npc.Gwylan.dom + C.npc.Gwylan.lust &&
					V.gwylan.wary <= 1
				) {
					if (Memories.Gwylan.has("romance") && Time.date.dayDifference(new DateTime(V.gwylan.timer.ritual)) <= -14)
						V.gwylan.hunting = "ritualMissedRomanceState";
					else V.gwylan.hunting = "ritualMissed";
				}
			}
		}
		if (V.gwylan.timer.wrap && Time.date.dayDifference(new DateTime(V.gwylan.timer.wrap)) <= 0) delete V.gwylan.timer.wrap;
		if (V.gwylan.timer.randomOrgasm && Time.date.dayDifference(new DateTime(V.gwylan.timer.randomOrgasm)) <= 0) delete V.gwylan.timer.randomOrgasm;
		if (V.gwylan.timer.bloodVisit && Time.date.dayDifference(new DateTime(V.gwylan.timer.bloodVisit)) <= 0) delete V.gwylan.timer.bloodVisit;
		if (V.gwylan.timer.bloodKnock && Time.date.dayDifference(new DateTime(V.gwylan.timer.bloodKnock)) <= 0) delete V.gwylan.timer.bloodKnock;
		if (V.gwylan.timer.nobody && Time.date.dayDifference(new DateTime(V.gwylan.timer.nobody)) <= 0) delete V.gwylan.timer.nobody;
		if (C.npc.Gwylan.state === "scorned" && V.gwylan.timer.scorned && V.gwylan.request.event !== "yearning") {
			if (Time.date.dayDifference(new DateTime(V.gwylan.timer.scorned)) <= 0) {
				V.gwylan.yearningLetter = "sent";
				delete V.gwylan.timer.scorned;
			}
		}
		if (V.gwylan.timer.petBed && Time.date.dayDifference(new DateTime(V.gwylan.timer.petBed)) <= 0) delete V.gwylan.timer.petBed;
	}

	window.baileyDailyEffects();

	wikifier("relationshipClamp");
}

function dailyInsanityEffects() {
	/* Insanity trait.
	A permanent version ($insanityPermanent) chosen at character creation never adapts.
	Naturally-gained permanence only lasts while its X-Change setting remains enabled.
	Otherwise it is gained after remaining heavily traumatised (trauma >= 65% of max) for 5 days straight, and is only lost again once the trauma has almost fully healed (below 5% of max). */
	if (V.insanityPermanent && V.background?.insanity !== true && !V.xchange?.insanityBecomesPermanent) {
		V.insanityPermanent = false;
	}
	if (!V.insanityPermanent) {
		if (V.trauma >= V.traumamax * 0.65) {
			V.insanityTraitDays = (V.insanityTraitDays ?? 0) + 1;
			if (V.insanityTraitDays >= 5 && !V.backgroundTraits.includes("insanity")) {
				V.backgroundTraits.push("insanity");
				/* Optional setting: a mind broken this thoroughly never mends on its own.
				The trait remains permanent with forced-severe symptoms and no cap break while the setting stays enabled; Gwylan's Clarity can temporarily ease it. */
				if (V.xchange?.insanityBecomesPermanent) {
					V.insanityPermanent = true;
					V.insanityTraitMessage = "gainPermanent";
				} else {
					V.insanityTraitMessage = "gain";
				}
				V.effectsmessage = 1;
				if (typeof earnFeat === "function") earnFeat("Cracked Mind");
			}
		} else {
			V.insanityTraitDays = 0;
			if (V.trauma < V.traumamax * 0.05 && V.backgroundTraits.includes("insanity")) {
				V.backgroundTraits.delete("insanity");
				V.insanityTraitMessage = "loss";
				V.effectsmessage = 1;
			}
		}
	}

	/* Keep trauma symptoms in sync when temporary Insanity is gained or lost. */
	statChange.updatePlayerTraumaState();
}

function dailyPlayerEffects() {
	// Iron Will: willpower stops decaying while its fallen-angel trait is enabled.
	if (V.willpowerDecay === 1 && !Transformations.partActive("traits", "ironWill")) {
		V.willpower *= 0.99;
	}

	if (V.awareness <= -200 && V.innocencestate !== 1) {
		V.innocencestate = 1;
		V.innocencemessage = "start";
		V.innocencetrauma = V.trauma;
		V.trauma = 0;
	} else if (V.awareness >= 0 && V.innocencestate === 1) {
		V.innocencestate = 0;
		V.trauma = Number.isFinite(V.innocencetrauma) ? V.innocencetrauma : 0;
		V.innocencetrauma = 0;
		V.innocencemessage = "end";
	}
	/* Keep trauma symptoms in sync when Innocence directly changes trauma above. */
	statChange.updatePlayerTraumaState();

	/* Too many orgasms in one day leave cramps the next. $daily is cleared after this runs. */
	const sexSkills = [
		"seductionskill",
		"oralskill",
		"chestskill",
		"handskill",
		"bottomskill",
		"penileskill",
		"vaginalskill",
		"analskill",
		"thighskill",
		"feetskill",
	];
	// Use learned skills, so temporary skill penalties do not reduce physical tolerance.
	const orgasmCrampThreshold = 20 + Math.floor(sexSkills.reduce((total, skill) => total + V[skill], 0) / sexSkills.length / 40);
	if (V.daily.orgasms >= orgasmCrampThreshold) {
		V.orgasmCrampMessage = { severe: V.daily.orgasms >= orgasmCrampThreshold + 15 };
		V.effectsmessage = 1;
	}

	V.physiquechange = 0;
	if (V.physique >= 1000) {
		const decayRate = V.alexFarm.stage >= 6 ? 4 : 5;
		/* White so Pale: holding the wishing stones slows the body's decline. */
		const decayMod = whiteSoPaleHeld() ? 0.8 : 1;
		const decay = ((V.xchange.baseStats.physique * decayRate) / V.xchange.baseStats.physiquesize) * decayMod;
		const exercise =
			((V.xchange.baseStats.physiquesize / 1200) * V.physiqueuse) /
			(V.xchange.baseStats.physique > V.xchange.baseStats.physiquesize ? V.AMCTraits.physique : 1);
		if (exercise >= decay) {
			V.physiquechange = V.xchange.baseStats.physique >= V.xchange.baseStats.physiquesize * V.AMCTraits.physique ? 3 : 1;
		} else {
			V.xchange.baseStats.physique -= decay;
			V.physiquechange = 2;
		}
	}
	V.physiqueuse = 0;

	let genderFactor = V.xchange.genderIdentityEnabled ? 1 + V.genderidentity / (Number(V.xchange.giRange) || 1500) : 1;
	/* A corrupted $genderidentity must not poison $hairlength/$fringelength into NaN. */
	if (!Number.isFinite(genderFactor)) genderFactor = 1;
	V.hairlength += 3 * genderFactor;
	V.fringelength += 3 * genderFactor;
	calchairlengthstage();

	/* Fingernail growth.
	   V.nailsgrowth — raw day counter since last trim (0 = freshly cut).
	   V.nailslevel — derived display/gameplay stage, read by other systems:
	       0 = freshly trimmed / short
	       1 = neat / normal
	       2 = long
	       3 = very long, "claws" */
	V.nailsgrowth = (V.nailsgrowth ?? 0) + 1;
	if (V.nailsgrowth >= 14) V.nailslevel = 3;
	else if (V.nailsgrowth >= 7) V.nailslevel = 2;
	else if (V.nailsgrowth >= 3) V.nailslevel = 1;
	else V.nailslevel = 0;

	// statChange.skill("beauty", (100 - (V.trauma / V.traumamax) * 100) * V.beautyMult);
	// if (V.stressBeauty == 1) statChange.skill("beauty", (100 - (V.stress / V.stressmax) * 100) * V.beautyMult);
	lustfulUpdate();

	if (V.orgasmstat >= 1000 && V.orgasmtrait === 0) {
		V.effectsmessage = 1;
		V.orgasm_trait_message = 1;
		V.orgasmtrait = 1;
	}
	if (
		(V.beingPenetratedOrgasmStat >= 500 || (V.orgasmtrait && V.beingPenetratedOrgasmStat >= 50)) &&
		V.penis_addict_trait === 0 &&
		V.hole_addict_trait !== 1 &&
		V.xchange.genitalAddictTraitsEnabled
	) {
		V.effectsmessage = 1;
		V.penis_addict_trait_message = 1;
		V.penis_addict_trait = 1;
		V.hole_addict_trait = -1;
	} else if (!V.xchange.genitalAddictTraitsEnabled && V.penis_addict_trait === 1) {
		V.penis_addict_trait = 0;
	}
	if (
		(V.penetratingOrgasmStat >= 500 || (V.orgasmtrait && V.penetratingOrgasmStat >= 50)) &&
		V.hole_addict_trait === 0 &&
		V.penis_addict_trait !== 1 &&
		V.xchange.genitalAddictTraitsEnabled
	) {
		V.effectsmessage = 1;
		V.hole_addict_trait_message = 1;
		V.hole_addict_trait = 1;
		V.penis_addict_trait = -1;
	} else if (!V.xchange.genitalAddictTraitsEnabled && V.hole_addict_trait === 1) {
		V.hole_addict_trait = 0;
	}
	if ((V.oralFixationStat >= 500 || (V.orgasmtrait && V.oralFixationStat >= 50)) && V.oral_fixation_trait !== 1 && V.xchange.oralFixationTraitEnabled) {
		V.effectsmessage = 1;
		V.oral_fixation_trait_message = 1;
		V.oral_fixation_trait = 1;
		if (typeof earnFeat === "function") earnFeat("Throat Goat");
	} else if (!V.xchange.oralFixationTraitEnabled && V.oral_fixation_trait === 1) {
		V.oral_fixation_trait = 0;
	}
	if (V.ejacstat >= 1000 && V.ejactrait === 0) {
		V.effectsmessage = 1;
		V.cum_trait_message = 1;
		V.ejactrait = 1;
	}
	if ((V.moleststat >= 300 || V.recentmolest >= 50) && V.molesttrait === 0) {
		V.effectsmessage = 1;
		V.molest_trait_message = 1;
		V.molesttrait = 1;
	}
	if ((V.rapestat >= 200 || V.recentrape >= 30) && V.rapetrait === 0) {
		V.effectsmessage = 1;
		V.rape_trait_message = 1;
		V.rapetrait = 1;
	}
	if (V.beastrapestat >= 100 && V.bestialitytrait === 0) {
		V.effectsmessage = 1;
		V.bestiality_trait_message = 1;
		V.bestialitytrait = 1;
	}
	if (V.tentaclerapestat >= 50 && V.tentacletrait === 0) {
		V.effectsmessage = 1;
		V.tentacle_trait_message = 1;
		V.tentacletrait = 1;
	}
	if ((V.critterrapestat >= 50 || V.featsBoosts?.upgrades?.critterMagnetTrait) && V.crittermagnettrait === 0 && V.xchange.critterMagnetTraitEnabled) {
		V.effectsmessage = 1;
		V.critter_magnet_trait_message = 1;
		V.crittermagnettrait = 1;
	} else if (!V.xchange.critterMagnetTraitEnabled && V.crittermagnettrait === 1) {
		V.crittermagnettrait = 0;
	}
	if (V.swallowedstat >= 20 && V.voretrait === 0) {
		V.effectsmessage = 1;
		V.vore_trait_message = 1;
		V.voretrait = 1;
	}
	if (V.milk_drank_stat >= 500 && V.milkdranktrait === 0) {
		V.effectsmessage = 1;
		V.milk_trait_message = 1;
		V.milkdranktrait = 1;
	}

	if (V.skulduggery >= 1000 && V.skulduggeryday < 1000) V.skulduggerymessage = 1;
	else if (V.skulduggery >= 900 && V.skulduggeryday < 900) V.skulduggerymessage = 2;
	else if (V.skulduggery >= 800 && V.skulduggeryday < 800) V.skulduggerymessage = 3;
	else if (V.skulduggery >= 700 && V.skulduggeryday < 700) V.skulduggerymessage = 4;
	else if (V.skulduggery >= 600 && V.skulduggeryday < 600) V.skulduggerymessage = 5;
	else if (V.skulduggery >= 500 && V.skulduggeryday < 500) V.skulduggerymessage = 6;
	else if (V.skulduggery >= 400 && V.skulduggeryday < 400) V.skulduggerymessage = 7;
	else if (V.skulduggery >= 300 && V.skulduggeryday < 300) V.skulduggerymessage = 8;
	else if (V.skulduggery >= 200 && V.skulduggeryday < 200) V.skulduggerymessage = 9;
	else if (V.skulduggery >= 100 && V.skulduggeryday < 100) V.skulduggerymessage = 10;
	if (V.skulduggerymessage) V.effectsmessage = 1;

	if (V.xchange_fame >= 1000 && !V.xchange_discovered) V.xchange_fame_message = 1;
	else if (V.xchange_fame < 1000 && V.xchange_discovered) V.xchange_fame_message = 0;
	if (V.xchange_fame_message) V.effectsmessage = 1;

	if (V.settings.pubicHairEnabled === true) {
		// Waxed and sugared hair is pulled out at the root, so it takes weeks to start growing back.
		if (V.pbwax > 0) {
			V.pbwax--;
		} else {
			V.pbgrowth++;
			if (V.pbgrowth >= 24) V.pblevel = 9;
			else if (V.pbgrowth >= 19) V.pblevel = 8;
			else if (V.pbgrowth >= 14) V.pblevel = 7;
			else if (V.pbgrowth >= 10) V.pblevel = 6;
			else if (V.pbgrowth >= 7) V.pblevel = 5;
			else if (V.pbgrowth >= 5) V.pblevel = 3;
			else if (V.pbgrowth >= 2) V.pblevel = 2;
			else if (V.pbgrowth >= 1) V.pblevel = 1;
		}
		if (V.player.ballsExist) {
			if (V.pbwaxballs > 0) {
				V.pbwaxballs--;
			} else {
				V.pbgrowthballs++;
				if (V.pbgrowthballs >= 24) V.pblevelballs = 9;
				else if (V.pbgrowthballs >= 19) V.pblevelballs = 7;
				else if (V.pbgrowthballs >= 10) V.pblevelballs = 5;
				else if (V.pbgrowthballs >= 5) V.pblevelballs = 3;
			}
		}
	}

	// Lower insecurity, reduced faster as the sizes become more acceptable
	statChange.insecurity("penis_small", -Math.clamp(V.player.penissize - 1, 1, 5)); // Increases by 1 for each size above small
	statChange.insecurity("penis_big", Math.clamp(V.player.penissize - 6, -5, -1)); // Increases by 1 for each size below large

	const reducedBreastsize = Math.floor(V.player.breastsize / 2);
	if (V.player.penisExist && V.player.vaginaExist) {
		statChange.insecurity("breasts_big", Math.clamp(reducedBreastsize - 5, -5, -1)); // Increases by 1 for each other size below ample
	} else if (V.player.sex !== "f") {
		statChange.insecurity("breasts_big", Math.clamp(reducedBreastsize - 4, -5, -1)); // Increases by 1 for each other size below full
	} else {
		statChange.insecurity("breasts_small", -Math.clamp(reducedBreastsize - 1, 1, 5)); // Increases by 1 for each other size above modest
		statChange.insecurity("breasts_big", Math.clamp(reducedBreastsize - 5, -5, -1)); // Increases by 1 for each other size below ample
	}

	/* Disabled due to bug, and I'm not sure it's necessary anyway - Vrel
	// Lower acceptance when it no longer applies, takes 200 days for it to drop to 0 from max
	if (!(V.player.penisExist && V.player.penissize <= 3)) statChange.acceptance("penis_small", -5);
	if (!(V.player.penisExist && V.player.penissize >= (V.player.sex === "m" ? 6 : 4))) statChange.acceptance("penis_big", -5);
	if (V.player.sex === "f" && !between(V.player.breastsize, 0, 4)) statChange.acceptance("breasts_small", -5);
	if (!(V.player.breastsize >= (V.player.sex === "m" ? 1 : 8))) statChange.acceptance("breasts_big", -5);
	*/
	if (!playerClearClimax()) statChange.insecurity("clear_climax", -5);
	if (playerBellySize() < 8) {
		statChange.insecurity("pregnancy", -5);
		// after third pregnancy, acceptance no longer decays
		if (playerNormalPregnancyTotal() < 3) {
		statChange.acceptance("pregnancy", -5);
		}
	}

	/* Habituation. Praying about your belly increases acceptance faster, but repeated pregnancies also build it naturally.
	Each completed pregnancy raises the minimum acceptance by 200, reaching full acceptance after five births.
	Acceptance moves towards this minimum each day, faster while pregnant.
	This minimum only raises acceptance and does not prevent normal decay above it. */
	const pregnancyAcceptanceFloor = Math.clamp(playerNormalPregnancyTotal(), 0, 5) * 200;
	const pregnancyAcceptance = Number(V.acceptance_pregnancy) || 0;
	if (pregnancyAcceptance < pregnancyAcceptanceFloor) {
		const carrying = playerBellySize() >= 8;
		V.acceptance_pregnancy = Math.clamp(pregnancyAcceptance + (carrying ? 20 : 10), 0, pregnancyAcceptanceFloor);
		if (V.acceptance_pregnancy >= 1000) {
			V.pregnancy_acceptance_message = carrying ? "carrying" : "recovered";
			V.effectsmessage = 1;
		}
	}

	for (const bodypart of setup.bodyparts) {
		if (V.skin[bodypart].pen === "marker" && random(0, 1)) wikifier("bodywriting_clear", bodypart);
	}

	if (Object.keys(V.hypnosisTimers)?.length) {
		for (const key in V.hypnosisTimers) {
			if (
				(key !== "devotion" && !(V.hypnosis_traits.devotion >= 5)) ||
				(key === "devotion" && !(V.worn.neck.name === "familiar collar" && V.worn.neck.cursed === 1))
			) {
				V.hypnosisTimers[key].time--;
				if (key === "devotion" && V.gwylan?.timer?.lastSeen && Math.abs(Time.date.dayDifference(new DateTime(V.gwylan.timer.lastSeen))) >= 7) {
					V.hypnosisTimers[key].time -= 2;
				}
			}
			if (key !== "devotion" && V.hypnosisTimers[key].time <= 0) {
				V.hypnosis_timer_messages ||= [];
				V.hypnosis_timer_messages.pushUnique(key);
				V.effectsmessage = 1;
			} else if (key === "devotion" && V.hypnosisTimers.devotion.time <= gwylanHypnoMax("value", V.hypnosis_traits.devotion - 1)) {
				V.hypnosis_timer_messages ||= [];
				V.hypnosis_timer_messages.pushUnique(key);
				V.effectsmessage = 1;
			}
		}
	}

	if (V.whitneyRing === true && V.worn?.rings?.name === "initialled gemstone ring") {
		V.trauma *= 0.9;
		statChange.trauma(0, V.combat === 1 ? "combat" : undefined);
	}
}

function dailyTransformationEffects() {
	if (V.purity <= 0) {
		if (V.fallenangel >= 4) {
			V.fallenangelmessage = 1;
			V.effectsmessage = 1;
		} else if (V.fallenangel >= 2) {
			wikifier("fallenDescend");
		} else {
			wikifier("transform", "demon", 1);
		}
	} else {
		wikifier("transform", "demon", -1);
	}

	if (V.fallenangel >= 2 && V.fallenangel <= 3) {
		if (V.purity >= 900) wikifier("transform", "fallen", 1);
		else wikifier("transform", "fallen", -1);
	}

	if (V.purity >= 1 && (effectiveTransformationLevel("demon") >= 6 || (V.demon >= 1 && V.demonFeat))) {
		V.demonmessage = 1;
		V.effectsmessage = 1;
	}

	let dailyPurity = 1;
	if (V.featsPurityBoost) dailyPurity += V.featsPurityBoost;
	if (effectiveTransformationLevel("fallen") >= 2) dailyPurity -= 10;
	if (playerCountsAsVirgin()) dailyPurity += 2;
	statChange.purity(dailyPurity);

	if (V.purity >= 1000) wikifier("transform", "angel", 1);
	else wikifier("transform", "angel", -1);

	if (effectiveTransformationLevel("angel") >= 4) {
		V.angelBanishMax = Math.floor(effectiveTransformationBuild("angel") / 10);
		V.angelBanish = V.angelBanishMax;
	} else {
		V.angelBanish = 0;
	}

	if (V.plucked) {
		V.plucked--;
		if (V.plucked <= 0) delete V.plucked;
	}

	if (V.auriga_scar && V.location !== "asylum") {
		const scarTrauma = V.auriga_scar * 25;
		const scarAwareness = V.auriga_scar;
		const scarPurity = V.auriga_scar * -5;

		if (V.trauma <= (V.traumamax / 5) * 3) {
			// Edge case for when the PC is in combat at midnight.
			if (V.combat === 1) statChange.trauma(scarTrauma, "combat");
			else statChange.trauma(scarTrauma);
		}

		statChange.awareness(scarAwareness);
		statChange.purity(scarPurity);
	}

	wikifier("transformationStateUpdate");
}

function dailyLiquidEffects() {
	if (V.player.penisExist) {
		let amount = V.player.penissize - 3;
		if (V.semen_volume <= 24) amount++;
		if (V.semen_volume >= 6000) {
			amount -= Math.floor(V.semen_volume / 600);
		} else if (V.semen_volume >= 3000) {
			amount -= Math.floor(V.semen_volume / 450);
		} else {
			amount -= Math.floor(V.semen_volume / 300);
		}
		statChange.semenVolume(amount);
	} else {
		V.semen_volume = 0;
		V.semen_amount = 0;
	}

	let pressureReduction = -1;
	if (V.earSlime.growth >= 75 && V.earSlime.focus === "impregnation") pressureReduction -= 2;
	if (V.earSlime.growth >= 75 && V.earSlime.focus === "pregnancy") pressureReduction += 2;
	if (pressureReduction < 0) {
		statChange.milkVolume(pressureReduction * 2);
		statChange.lactationPressure(pressureReduction);
	}

	if (V.purity + V.semen_volume < 980) statChange.semenVolume(3);
	if (V.purity + V.milk_volume < 1000) V.milk_volume += 10;

	if (V.lactating) {
		if (V.lactation_pressure < 30 || (V.player.breastsize <= 0 && V.settings.lactationFlatChestEnabled !== true)) {
			V.lactating = 0;
			V.effectsmessage = 1;
			V.lactationmessage = 1;
		}
	} else {
		if (V.lactation_pressure >= 30 && V.settings.breastFeedingEnabled === true && (V.player.breastsize >= 1 || V.settings.lactationFlatChestEnabled === true)) {
			V.lactating = 1;
			V.effectsmessage = 1;
			V.lactationmessage = 1;
		}
	}

	V.nectar_addiction = Math.clamp(V.nectar_addiction - 5, 0, 200);
	if (V.backgroundTraits.includes("plantlover")) {
		/* The tidebloom ring is living plant matter worn against the skin, so the craving never has time to fade. */
		if (!wearingTidebloomRing()) V.nectar_timer--;
		if (V.nectar_timer <= 0) {
			V.backgroundTraits.delete("plantlover");
			V.effectsmessage = 1;
			V.nectarmessage = "traitLost";
			V.nectar_addiction = 0;
		} else if (V.nectar_timer <= 14) {
			V.effectsmessage = 1;
			V.nectarmessage = "withdrawals";
		}
	} else {
		if (V.nectar_addiction >= 150) {
			V.backgroundTraits.pushUnique("plantlover");
			V.effectsmessage = 1;
			V.nectarmessage = "traitGain";
			V.nectar_timer = 21;
		}
	}

	/* Poppy opium / Pavlov daily trait processing */
	if (window.poppyDailyTraits) {
		poppyDailyTraits();
	}
}

function yearlyEventChecks() {
	// Valentines
	if (Time.monthName === "February" && Time.monthDay >= 6 && Time.monthDay <= 14) {
		V.valentines = 1;
		V.valentinesClothesMessage = 1;
	} else if (V.valentines) {
		delete V.valentines;
		delete V.valentines_eden;
		delete V.valentines_eden_bought;
		delete V.valentines_eden_bath;
		delete V.valentines_eden_breakfast;
		delete V.valentines_supermarket;

		if (V.valentines_poppy_flat_accept && !V.valentines_poppy_flat_missed) {
			V.valentines_poppy_flat_missed = 1;
		}
		delete V.valentines_poppy_flat_accept;
		delete V.valentines_poppy_flat_decline;
		delete V.valentines_poppy_flat_done;
	}

	// surely after 1 week poppy has forgotten the horrendous date, right???
	// I'm still lowering the love and patience just because; good luck people
	if (Time.monthName === "February" && Time.monthDay >= 21) {
		if (V.valentines_poppy_flat_missed) {
			if (modLISelected("Poppy") && C.npc.Poppy?.init === 1) {
				wikifier("npcincr", "Poppy", "love", -8);
				wikifier("npcincr", "Poppy", "patience", -10);
			}
			delete V.valentines_poppy_flat_missed;
		}
	}

	if (Time.monthName === "February" && Time.monthDay <= 14 && !V.avery_valentines) {
		V.avery_valentines = {};

		V.avery_valentines.intro = false;
		V.avery_valentines.invite = false;
		V.avery_valentines.ready = false;
		V.avery_valentines.done = false;
		V.avery_valentines.reservations = false;
		V.avery_valentines.chocolate = false;
		V.avery_valentines.chocolate_asked = false;
		V.avery_valentines.opinion = "none";
		V.avery_valentines.confess = false;
		V.avery_valentines.food = "none";
		V.avery_valentines.soften = false;
		V.avery_valentines.talk = false;
		V.avery_valentines.talk_count = 0;
		V.avery_valentines.sex = "none";
		V.avery_valentines.end = "none";
		V.avery_valentines.end_talk = false;
		V.avery_valentines.missed_approach = false;
	} else if (V.avery_valentines && Time.monthName === "February" && Time.monthDay === 15) {
		if (V.avery_valentines.invite === true && !V.avery_valentines.done && !V.avery_valentines.missed_approach) {
			V.avery_valentines_missed = true;
		}
	} else if (V.avery_valentines && Time.monthName === "January") {
		delete V.avery_valentines;
	}

	// Halloween
	if (Time.monthName === "October" && Time.monthDay >= 21) {
		V.halloween = 1;
		V.halloweenClothesMessage = 1;
	} else if (V.halloween) {
		if (V.robin.halloween.costumeWorn && C.npc.Robin.outfits && C.npc.Robin.outfits.includes(V.robin.halloween.costumeWorn))
			wikifier("removeNNPCOutfit", "Robin", V.robin.halloween.costumeWorn);
		delete V.halloween;
		delete V.halloween_whitney;
		delete V.halloween_whitney_proposed;
		V.robin.halloween = {};
		delete V.winter.searchedCupboardsThisHalloween;
		delete V.halloween_eden;
		delete V.halloween_eden_bought;
		delete V.halloween_eden_candy_given;
		delete V.halloween_trick_NPC;
	}
	if (Time.monthName === "November" && Time.monthDay >= 2) {
		delete V.kylar.halloween.invitedPcToPark;
		delete V.kylar.halloween.metPcInPark;
		delete V.kylar.halloween.wentUpstairsWithPc;
		delete V.halloween_lake;
		delete V.wolfPack.halloweenWolfHurtAtLake;
		delete V.halloween_pumpkins_bought;
		delete V.halloween_pumpkin_competition;
		delete V.kylar.halloween.pcPumpkinWish;
		delete V.halloween_domus_pumpkin;
	}

	// Christmas
	if (Time.monthName === "December" && Time.monthDay >= 18 && Time.monthDay <= 25) {
		V.christmas = 1;
		V.christmasClothesMessage = 1;
	} else if (V.christmas) {
		delete V.christmas;
		delete V.christmas_event;
		delete V.christmas_event_2;
		delete V.christmas_gift;
		V.robin.christmas = {};
		delete V.christmas_wrap;
		delete V.christmas_gift_eden;
		delete V.christmas_gift_eden_given;
		delete V.bailey.mod.christmas.gift;
		delete V.bailey.mod.christmas.wrapped;
		delete V.bailey.mod.christmas.given;
		V.kylar.christmas = {};
		delete V.christmas_whitney;
		delete V.edenmeal;
		delete V.eden_christmas_dinner;
		// Poppy Christmas flags clearing
		delete V.christmas_poppy_orphanage;
		delete V.christmas_poppy_flat_pending;
		delete V.christmas_poppy_flat_done;
		delete V.christmas_poppy_route;
		delete V.christmas_gift_poppy;
		delete V.christmas_gift_poppy_wrapped;
		delete V.christmas_gift_poppy_given;
		delete V.poppyGiftVenue;
		delete V.ivoryWraith.pcSawChristmasMirrorVision;
	}
}

function moonState() {
	if (Time.monthDay === Time.lastDayOfMonth) {
		V.moonstate = "evening";
		V.moonEvent = true;
		wikifier("checkWraith", true);
	} else if (Time.monthDay === 1) {
		V.moonstate = "morning";
		wikifier("checkWraith", true);
	} else if (V.moonstate !== 0) {
		V.moonstate = 0;
		delete V.moonEvent;
		wikifier("clearWraith");
		delete V.earSlime.recentlyRemoved;
	}
}
window.moonState = moonState;

function dailySchoolEffects() {
	if (V.xchange?.pill?.bimboEffect !== true) {
		if (V.science_exam >= 200 && V.sciencetrait < 4 * V.AMCTraits.science) {
			V.effectsmessage = 1;
			V.science_up_message = 1;
			wikifier("school_skill_up", "science");
		} else if (V.science_exam <= -100 && V.sciencetrait >= 0) {
			V.effectsmessage = 1;
			V.science_down_message = 1;
			wikifier("school_skill_down", "science");
		}
		if (V.maths_exam >= 200 && V.mathstrait < 4 * V.AMCTraits.maths) {
			V.effectsmessage = 1;
			V.maths_up_message = 1;
			wikifier("school_skill_up", "maths");
		} else if (V.maths_exam <= -100 && V.mathstrait >= 0) {
			V.effectsmessage = 1;
			V.maths_down_message = 1;
			wikifier("school_skill_down", "maths");
		}
		if (V.english_exam >= 200 && V.englishtrait < 4 * V.AMCTraits.english) {
			V.effectsmessage = 1;
			V.english_up_message = 1;
			wikifier("school_skill_up", "english");
		} else if (V.english_exam <= -100 && V.englishtrait >= 0) {
			V.effectsmessage = 1;
			V.english_down_message = 1;
			wikifier("school_skill_down", "english");
		}
		if (V.history_exam >= 200 && V.historytrait < 4 * V.AMCTraits.history) {
			V.effectsmessage = 1;
			V.history_up_message = 1;
			wikifier("school_skill_up", "history");
		} else if (V.history_exam <= -100 && V.historytrait >= 0) {
			V.effectsmessage = 1;
			V.history_down_message = 1;
			wikifier("school_skill_down", "history");
		}
	}

	V.schooleventtimer--;
	if (V.scienceproject === "ongoing") {
		V.scienceprojectdays--;
		if (V.scienceprojectdays < 0) {
			V.scienceproject = "done";
			wikifier("scienceprojectfinish");
		}
	}
	if (V.mathsproject === "ongoing") {
		V.mathsprojectdays--;
		if (V.mathsprojectdays < 0) {
			V.mathsproject = "done";
			wikifier("mathsprojectfinish");
		}
		V.mathslibrarystudent = 0;
	}
	if (V.englishPlay === "ongoing") {
		V.englishPlayDays--;
		if (V.englishPlayLate) {
			V.englishPlayLate--;
			if (V.englishPlayLate < 0) {
				delete V.englishPlayLate;
				V.englishPlayRoles.Sydney = "Cass";
			}
		}
		if (V.englishPlayDays < 0) {
			wikifier("englishplayfinish");
			V.englishPlay = "missed";
		}
	}
	let schoolTrauma = -10;
	if (V.schooltrait >= 8) schoolTrauma = -150;
	else if (V.schooltrait === 7) schoolTrauma = -125;
	else if (V.schooltrait === 6) schoolTrauma = -100;
	else if (V.schooltrait === 5) schoolTrauma = -75;
	else if (V.schooltrait === 4) schoolTrauma = -50;
	else if (V.schooltrait === 3) schoolTrauma = -40;
	else if (V.schooltrait === 2) schoolTrauma = -30;
	else if (V.schooltrait === 1) schoolTrauma = -20;

	// Avoid updating non-combat trauma state while combat is still resolving at midnight.
	if (V.combat === 1) statChange.trauma(schoolTrauma, "combat");
	else statChange.trauma(schoolTrauma);

	/* Completed suspension service excuses the lessons the player was barred from, including the
	per-subject records. schoolDisciplineDayPassed() clears servedToday later in this function. */
	const suspensionServiceAttended = V.schoolDiscipline?.suspended === 1 && V.schoolDiscipline.servedToday === 1;
	if (Time.isSchoolDay(Time.yesterday) && V.location !== "prison" && !suspensionServiceAttended) {
		const attended = Object.keys(V.daily.school.attended).length;
		V.schoolLessonsMissed.science += !Number(V.daily.school.attended.science);
		if ([4, 6].includes(Time.weekDay)) {
			// Housekeeping classes take over days 3 and 5, added one to both since this occurs on the next day
			V.schoolLessonsMissed.housekeeping += !Number(V.daily.school.attended.housekeeping);
		} else {
			V.schoolLessonsMissed.maths += !Number(V.daily.school.attended.maths);
		}
		V.schoolLessonsMissed.english += !Number(V.daily.school.attended.english);
		V.schoolLessonsMissed.history += !Number(V.daily.school.attended.history);
		V.schoolLessonsMissed.swimming += !Number(V.daily.school.attended.swimming);
		const BREAKPOINTS = [200, 400, 700, 1000];
		const bonus = BREAKPOINTS.filter(t => V.school / 4 >= t).length;
		V.lessonmissed += 5 - attended * (2 + bonus); // Reduce lessonmissed if lessons are attended
		V.lessonmissed = Math.max(0, V.lessonmissed);
		V.lessonmissedtext = 5 - attended;
	}

	// Reset inspections before every term
	if (!Time.schoolTerm && V.schoolevent > 0) {
		V.schoolevent = 0;
		V.schooleventtimer = 10;
	}

	wikifier("schoolclothesreset");

	if (Time.schoolTerm && Time.weekDay > 2) {
		let delinquencyDecay = 1;
		if (C.npc.Leighton.love >= V.npclovehigh) delinquencyDecay++;
		if (C.npc.Sirris.love >= V.npclovehigh) delinquencyDecay++;
		if (C.npc.River.love >= V.npclovehigh) delinquencyDecay++;
		if (C.npc.Doren.love >= V.npclovehigh) delinquencyDecay++;
		if (C.npc.Winter.love >= V.npclovehigh) delinquencyDecay++;
		if (C.npc.Mason.love >= V.npclovehigh) delinquencyDecay++;
		if (V.lessonmissedtext) delinquencyDecay = Math.floor(delinquencyDecay / 2);
		statChange.delinquency(-delinquencyDecay / 4);
	}

	/* Handles suspension days and community service after the normal school attendance update. */
	if (typeof schoolDisciplineDayPassed === "function") schoolDisciplineDayPassed();

	if (Time.schoolDay && V.leighton.schoolDaysSincePhotoshoot !== undefined) V.leighton.schoolDaysSincePhotoshoot++;

	if (V.science_star >= 1) {
		wikifier("scienceskill", Math.clamp(V.science_star, 0, 3));
		V.science_star = 0;
	}
	if (V.maths_star >= 1) {
		wikifier("mathsskill", Math.clamp(V.maths_star, 0, 3));
		V.maths_star = 0;
	}
	if (V.english_star >= 1) {
		wikifier("englishskill", Math.clamp(V.english_star, 0, 3));
		V.english_star = 0;
	}
	if (V.history_star >= 1) {
		wikifier("historyskill", Math.clamp(V.history_star, 0, 3));
		V.history_star = 0;
	}

	V.school = V.science + V.english + V.maths + V.history;
	V.schooltrait =
		V.school >= 8000
			? 8
			: V.school >= 6500
			? 7
			: V.school >= 5000
			? 6
			: V.school >= 4000
			? 5
			: V.school >= 2800
			? 4
			: V.school >= 2000
			? 3
			: V.school >= 1600
			? 2
			: V.school >= 1200
			? 1
			: 0;

	if (V.studyBooks) {
		wikifier("passiveStudy");
		if (V.studyBooks.rented.count >= 1 && Time.schoolTerm) {
			T.totalRentPrice = 0;
			for (T.i = 1; T.i <= V.studyBooks.rented.count; T.i++) {
				T.totalRentPrice += Math.round(2500 * (1 + T.i * T.i));
			}
			setup.hbsc.autoPayBookRent(Math.round(T.totalRentPrice / 14));
			if (V.book_rent_deposit >= Math.round(T.totalRentPrice / 14)) {
				V.book_rent_deposit -= Math.round(T.totalRentPrice / 14);
				V.book_rent_timer = 14;
			} else if (V.book_rent_timer >= 0) {
				V.book_rent_timer--;
			} else if (V.book_rent_timer < 0) {
				if (V.bookOverdue === undefined) V.bookOverdue = 0;
				V.bookOverdue++;
				if (V.bookOverdue >= 7) {
					V.bookoverduemessage = 1;
					V.effectsmessage = 1;
				} else {
					V.bookoverduemessage = 2;
					V.effectsmessage = 1;
				}
			}
		}
		// if (V.studyBooks.stolen !== "none" && Time.schoolTerm) wikifier("crimeUp", 1, "thievery");
		if (V.studyBooks.stolen.science !== 0 && Time.schoolTerm) wikifier("crimeUp", 1, "thievery");
		if (V.studyBooks.stolen.maths !== 0 && Time.schoolTerm) wikifier("crimeUp", 1, "thievery");
		if (V.studyBooks.stolen.english !== 0 && Time.schoolTerm) wikifier("crimeUp", 1, "thievery");
		if (V.studyBooks.stolen.history !== 0 && Time.schoolTerm) wikifier("crimeUp", 1, "thievery");
		if (V.recentReturnTimer) {
			V.recentReturnTimer--;
			if (V.recentReturnTimer <= 0) delete V.recentReturnTimer;
		}
	}
	if (V.bookStolen === 1) {
		delete V.bookStolen;
		if (V.bookStolenKnown === undefined) V.bookStolenKnown = 1;
		if (V.libraryMoneyStolen === undefined) V.libraryMoneyStolen = 0;
		V.libraryMoneyStolen += 20;
		wikifier("crimeUp", 20, "thievery");
	}

	if (V.island !== undefined) {
		if (V.island.walnut >= 1) {
			const rng = random(0, V.island.walnut);
			V.island.walnut -= rng;
			V.island.walnut_dried += rng;
		}
	}

	if (V.temple_initiate_days !== undefined) {
		V.temple_initiate_days += 1;
	}
	if (V.temple_monk_days !== undefined) {
		V.temple_monk_days += 1;
	}
	if (V.temple_spar !== undefined) {
		delete V.temple_spar;
	}

	if (V.weekly.schoolNightPoolParty === "intro") V.weekly.schoolNightPoolParty = false;
}

function dailyMasochismSadismEffects() {
	const effects = (level, stat) => {
		switch (level) {
			case 0:
				if (stat >= 100) return { level: 1, message: "up 1" };
				break;
			case 1:
				if (stat >= 300) return { level: 2, message: "up 2" };
				else if (stat <= 50) return { level: 0, message: "down 0" };
				break;
			case 2:
				if (stat >= 500) return { level: 3, message: "up 3" };
				else if (stat <= 200) return { level: 1, message: "down 1" };
				break;
			case 3:
				if (stat >= 800) return { level: 4, message: "up 4" };
				else if (stat <= 400) return { level: 2, message: "down 2" };
				break;
			case 4:
				if (stat <= 700) return { level: 3, message: "down 3" };
				break;
		}
		return false;
	};

	if (!V.featsSadismBoost && V.uncomfortable.sadoMaso === true) V.sadism *= 0.985;
	if (!V.featsMasochismBoost && V.uncomfortable.sadoMaso === true) V.masochism *= 0.985;

	V.dailySadism = 0;
	if (V.featsSadismBoost) V.dailySadism += V.featsSadismBoost;
	Wikifier.wikifyEval("<<sadism $dailySadism>>");
	V.dailyMasochism = 0;
	if (V.featsMasochismBoost) V.dailyMasochism += V.featsMasochismBoost;
	Wikifier.wikifyEval("<<masochism $dailyMasochism>>");

	const masochism = effects(V.masochism_level, V.masochism);
	if (masochism) {
		V.masochism_level = masochism.level;
		V.masochism_message = masochism.message;
		V.effectsmessage = 1;
	}
	const sadism = effects(V.sadism_level, V.sadism);
	if (sadism) {
		V.sadism_level = sadism.level;
		V.sadism_message = sadism.message;
		V.effectsmessage = 1;
	}
}

function dailyFarmEvents() {
	if (V.alex_greenhouse === 1) {
		if (Weather.precipitation === "none") V.alex_greenhouse_timer--;
		if (V.alex_greenhouse_timer < 1) {
			delete V.alex_greenhouse_timer;
			V.alex_greenhouse = 2;
		}
	}
	if (V.alexFarm.stage >= 2) {
		T.disableFarmWorkFeat = true;
		wikifier("farm_work_update", "midnight");
	}
	if (V.alexFarm.stage >= 5) {
		if (V.alexFarm?.wrenSabotage === 1) {
			/* Wren's paid sabotage keeps Remy's goons busy: encroachment recedes instead of building. */
			wikifier("farm_aggro", -10);
		} else {
			if (V.bailey.rent.timesPcRefusedBaileyAtFarm >= 1) wikifier("farm_aggro", 15);
			if (V.bailey.rent.timesPcRefusedBaileyAtFarm >= 2) wikifier("farm_aggro", V.bailey.rent.timesPcRefusedBaileyAtFarm * 3);
			if (V.alexFarm.stage >= 7) wikifier("farm_aggro", 5);
			wikifier("farm_aggro", 5);
		}
	}
	if (V.alexFarm.stage >= 7) {
		V.alexFarm.assault.daysUntilNext--;
		if (V.alexFarm.assault.daysUntilNext < 0) wikifier("farm_attack_auto");
		if (V.alexFarm.stock) {
			if (V.alexFarm.cooler >= 3) {
				V.alexFarm.stock.truffles = Math.trunc(V.alexFarm.stock.truffles * 0.999);
				V.alexFarm.stock.milk = Math.trunc(V.alexFarm.stock.milk * 0.999);
				V.alexFarm.stock.eggs = Math.trunc(V.alexFarm.stock.eggs * 0.999);
				V.alexFarm.stock.cream = Math.trunc(V.alexFarm.stock.cream * 0.999);
			} else if (V.alexFarm.cooler >= 2) {
				V.alexFarm.stock.truffles = Math.trunc(V.alexFarm.stock.truffles * 0.95);
				V.alexFarm.stock.milk = Math.trunc(V.alexFarm.stock.milk * 0.95);
				V.alexFarm.stock.eggs = Math.trunc(V.alexFarm.stock.eggs * 0.95);
				V.alexFarm.stock.cream = Math.trunc(V.alexFarm.stock.cream * 0.95);
			} else if (V.alexFarm.cooler >= 1) {
				V.alexFarm.stock.truffles = Math.trunc(V.alexFarm.stock.truffles * 0.9);
				V.alexFarm.stock.milk = Math.trunc(V.alexFarm.stock.milk * 0.9);
				V.alexFarm.stock.eggs = Math.trunc(V.alexFarm.stock.eggs * 0.9);
				V.alexFarm.stock.cream = Math.trunc(V.alexFarm.stock.cream * 0.9);
			} else {
				V.alexFarm.stock.truffles = Math.trunc(V.alexFarm.stock.truffles * 0.8);
				V.alexFarm.stock.milk = Math.trunc(V.alexFarm.stock.milk * 0.8);
				V.alexFarm.stock.eggs = Math.trunc(V.alexFarm.stock.eggs * 0.8);
				V.alexFarm.stock.cream = Math.trunc(V.alexFarm.stock.cream * 0.8);
			}
		}
		// Passive pig respect loss stops at -20; only encounters can push it lower.
		if (V.alexFarm.upgrades.woodland >= 7) {
			wikifier("farm_stock", "truffles", 192, 384);
			wikifier("farm_pigs", -Math.min(3.2, Math.max(0, V.alexFarm.animalRespect.pigs + 20)));
		} else if (V.alexFarm.upgrades.woodland >= 6) {
			wikifier("farm_stock", "truffles", 96, 192);
			wikifier("farm_pigs", -Math.min(2.4, Math.max(0, V.alexFarm.animalRespect.pigs + 20)));
		} else if (V.alexFarm.upgrades.woodland >= 5) {
			wikifier("farm_stock", "truffles", 48, 96);
			wikifier("farm_pigs", -Math.min(2.4, Math.max(0, V.alexFarm.animalRespect.pigs + 20)));
		} else if (V.alexFarm.upgrades.woodland >= 4) {
			wikifier("farm_stock", "truffles", 24, 48);
			wikifier("farm_pigs", -Math.min(1.6, Math.max(0, V.alexFarm.animalRespect.pigs + 20)));
		} else if (V.alexFarm.upgrades.woodland >= 3) {
			wikifier("farm_stock", "truffles", 12, 24);
			wikifier("farm_pigs", -Math.min(1.6, Math.max(0, V.alexFarm.animalRespect.pigs + 20)));
		} else if (V.alexFarm.upgrades.woodland >= 2) {
			wikifier("farm_stock", "truffles", 6, 12);
			wikifier("farm_pigs", -Math.min(0.8, Math.max(0, V.alexFarm.animalRespect.pigs + 20)));
		} else if (V.alexFarm.upgrades.woodland >= 1) {
			wikifier("farm_stock", "truffles", 3, 6);
			wikifier("farm_pigs", -Math.min(0.8, Math.max(0, V.alexFarm.animalRespect.pigs + 20)));
		}
		if (V.alexFarm.upgrades.barn >= 7) {
			wikifier("farm_stock", "milk", 1280, 2560);
			wikifier("farm_stock", "cream", 1280, 2560);
		} else if (V.alexFarm.upgrades.barn >= 6) {
			wikifier("farm_stock", "milk", 640, 1280);
			wikifier("farm_stock", "cream", 640, 1280);
		} else if (V.alexFarm.upgrades.barn >= 5) {
			wikifier("farm_stock", "milk", 320, 640);
			wikifier("farm_stock", "cream", 320, 640);
		} else if (V.alexFarm.upgrades.barn >= 4) {
			wikifier("farm_stock", "milk", 160, 320);
			wikifier("farm_stock", "cream", 160, 320);
		} else if (V.alexFarm.upgrades.barn >= 3) {
			wikifier("farm_stock", "milk", 80, 160);
			wikifier("farm_stock", "cream", 80, 160);
		} else if (V.alexFarm.upgrades.barn >= 2) {
			wikifier("farm_stock", "milk", 40, 80);
			wikifier("farm_stock", "cream", 40, 80);
		} else if (V.alexFarm.upgrades.barn >= 1) {
			wikifier("farm_stock", "milk", 20, 40);
			wikifier("farm_stock", "cream", 20, 40);
		}
		if (V.alexFarm.upgrades.coop >= 7) {
			wikifier("farm_stock", "eggs", 1280, 2560);
		} else if (V.alexFarm.upgrades.coop >= 6) {
			wikifier("farm_stock", "eggs", 640, 1280);
		} else if (V.alexFarm.upgrades.coop >= 5) {
			wikifier("farm_stock", "eggs", 320, 640);
		} else if (V.alexFarm.upgrades.coop >= 4) {
			wikifier("farm_stock", "eggs", 160, 320);
		} else if (V.alexFarm.upgrades.coop >= 3) {
			wikifier("farm_stock", "eggs", 80, 160);
		} else if (V.alexFarm.upgrades.coop >= 2) {
			wikifier("farm_stock", "eggs", 40, 80);
		} else if (V.alexFarm.upgrades.coop >= 1) {
			wikifier("farm_stock", "eggs", 20, 40);
		}
		if (V.alexFarm.upgrades.kennel >= 1) {
			/**
			 * I think it would be very funny if the Kennel also gave -1 Horse Respect per day. That way, if the player returns to the farm with every animal at -30 respect, there will be an Animal Farm easter egg saying stuff like, "The animals are plotting." or "You hear singing in the barn +Stress" after midnight.
			 *
			 * Probably too political for DOL, though.
			 */
			wikifier("farm_dogs", -0.8);
			wikifier("farm_cattle", -0.8);
		}
		wikifier("farm_build_day");
		if (V.alexFarm.compostbin >= 1) {
			wikifier("composting");
		}
	}
	if (V.alexFarm && V.alexFarm.watchtowerDailyAttempt) {
		V.alexFarm.watchtowerDailyAttempt = 0;
	}
	if (V.alexFarm && V.alexFarm.dailyHelp) {
		V.alexFarm.dailyHelp = 0;
	}
	if (V.alexFarm.stage >= 9) {
		if (V.alexFarm.lab.lurkersCaged >= 1) {
			V.alexFarm.lab.daysUntilNextPhial--;
			if (V.alexFarm.lab.daysUntilNextPhial < 1) {
				V.alexFarm.lab.lurkersCaged--;
				V.alexFarm.lab.phialsStored++;
				V.alexFarm.lab.daysUntilNextPhial = 7;
			}
			if (V.alexFarm.player_still_timer >= 0) {
				V.alexFarm.player_still_timer--;
			}
			if (V.alexFarm.player_still_timer === 0) {
				if (V.alexFarm.lab.lurkersCaged >= 3 && V.alexFarm.extractOverdrive === 1) {
					V.alexFarm.lab.lurkersCaged -= 3;
					V.alexFarm.lab.phialsStored += 2;
					if (V.alexFarm.extract === 2 && V.alexFarm.lab.lurkersCaged > 0) {
						V.alexFarm.player_still_timer = 9 - V.sciencetrait;
					}
				} else {
					V.alexFarm.lab.lurkersCaged--;
					V.alexFarm.lab.phialsStored++;
					if (V.alexFarm.extract === 2 && V.alexFarm.lab.lurkersCaged > 0) {
						V.alexFarm.player_still_timer = 9 - V.sciencetrait;
					}
				}
			}
		}
		if (V.alexFarm.lab.daysUntilNextAccident >= 1) V.alexFarm.lab.daysUntilNextAccident--;
	}
	if (V.alexFarm.daysUntilFire >= 1) V.alexFarm.daysUntilFire--;
	if (V.alexFarm.daysUntilBaileyVisits >= 1) V.alexFarm.daysUntilBaileyVisits--;
	if (V.daily.alexFarm.yieldToday !== undefined) {
		if (!V.alexFarm.yieldOwedToPc) V.alexFarm.yieldOwedToPc = 0;
		V.alexFarm.yieldOwedToPc += V.daily.alexFarm.yieldToday;
	}
	if (V.alex.daysUntilConfession >= 1) V.alex.daysUntilConfession--;

	if (V.alexFarm.stage < 7) delete V.alexFarm.pcWorkingNaked;
	delete V.alexFarm.workday;
}

function dailyDockEffects() {
	if (V.docks?.pub?.cooldown >= 1) {
		V.docks.pub.cooldown--;
	}
}

function passWater(passMinutes) {
	if (V.quietusRunning) return;
	/* To be reworked */
	/* Tie wetness to clothing items - can dry differently depending on their warmth
	   dryingFactor, sun/no sun, temperature
	   change wetness to 0-1 (0-100%)
	*/
	if (!V.outside || (V.outside && Weather.precipitation === "none")) {
		const temperature = V.outside ? Weather.temperature : Weather.insideTemperature;
		const dryingFactor = 0.1 + (temperature / 25) * ((1 + Weather.sunIntensity) * 2);
		if (V.overupperwet) statChange.wet("over_upper", -passMinutes * dryingFactor);
		if (V.overlowerwet) statChange.wet("over_lower", -passMinutes * dryingFactor);
		if (V.upperwet) statChange.wet("upper", -passMinutes * dryingFactor);
		if (V.lowerwet) statChange.wet("lower", -passMinutes * dryingFactor);
		if (V.underlowerwet) statChange.wet("under_lower", -passMinutes * (V.worn.lower.type.includes("naked") ? dryingFactor : dryingFactor * 0.5));
		if (V.underupperwet) statChange.wet("under_upper", -passMinutes * (V.worn.upper.type.includes("naked") ? dryingFactor : dryingFactor * 0.5));
	} else if (V.outside && Weather.precipitation === "rain" && !V.worn.head.type.includes("rainproof") && !V.worn.handheld.type.includes("rainproof")) {
		passMinutes *= Weather.precipitationIntensity;
		if (!V.worn.over_upper.type.includes("naked") && !waterproofCheck(V.worn.over_upper)) {
			statChange.wet("over_upper", passMinutes);
		}
		if (!V.worn.over_lower.type.includes("naked") && !waterproofCheck(V.worn.over_lower)) {
			statChange.wet("over_lower", passMinutes);
		}
		if (!V.worn.upper.type.includes("naked") && !waterproofCheck(V.worn.upper) && !waterproofCheck(V.worn.over_upper)) {
			statChange.wet("upper", passMinutes);
		}
		if (!V.worn.lower.type.includes("naked") && !waterproofCheck(V.worn.lower) && !waterproofCheck(V.worn.over_lower)) {
			statChange.wet("lower", passMinutes);
		}
		if (
			!V.worn.under_lower.type.includes("naked") &&
			!waterproofCheck(V.worn.under_lower) &&
			!waterproofCheck(V.worn.lower) &&
			!waterproofCheck(V.worn.over_lower)
		) {
			statChange.wet("under_lower", passMinutes);
		}
		if (
			!V.worn.under_upper.type.includes("naked") &&
			!waterproofCheck(V.worn.under_upper) &&
			!waterproofCheck(V.worn.upper) &&
			!waterproofCheck(V.worn.over_upper)
		) {
			statChange.wet("under_upper", passMinutes);
		}
	}
}

// (Directly converted from passArousalWetness widget - included comments)
function passArousalWetness(passMinutes) {
	let wetnessChange = 0;
	const arousalPercent = Math.clamp(V.arousal / V.arousalmax, 0, 1);

	// Vaginal lube is produced at a fairly linear rate, between 3-12 per minute based on arousal.
	if (V.arousal >= V.arousalmax * (2 / 5)) {
		wetnessChange = 1 + arousalPercent * 10;
		// It also gets harder to build up the closer you get to full wetness
		const wetnessPercent = Math.clamp(V.vaginaArousalWetness / 100, 0, 1);
		wetnessChange = Math.floor(wetnessChange * 2 * (1 - wetnessPercent));
	}

	// It dries up at a gradually increasing rate, starting at 0.1 per minute, but increasing the longer it's been since last arousal.
	// It also dries slower at high arousal, in an inverse relationship.
	wetnessChange -= 0.1 * V.timeSinceArousal * (1 - arousalPercent);

	// If wetnessChange would go negative and arousal is high enough, wetness instead does not change.
	if (V.arousal >= V.arousalmax * (3 / 5) && wetnessChange < 0) wetnessChange = 0;
	V.vaginaArousalWetness += Math.round(wetnessChange * passMinutes);

	// Arbitrarily, we'll say that the player's vagina holds up to 60 units of lube, and it begins to leak out above 60.
	if (V.vaginaArousalWetness >= 60) {
		V.vaginaArousalWetness = Math.floor(120 - 3600 / V.vaginaArousalWetness);

		// Clothing dries at a rate of -1 * passMinutes. To offset that, it needs to be wet by at least 1 * passMinutes. -->
		// Expected rate: between 1 and 2.61, usually around 1.8
		const change = Math.clamp(1 + Math.log10(V.vaginaArousalWetness - 59), 1, 3);
		if (!V.worn.under_lower.type.includes("naked") && !V.worn.under_lower.type.includes("swim")) {
			statChange.wet("under_lower", Math.round(change * passMinutes));
			statChange.wet("under_lower", Math.clamp(V.underlowerwet, 0, 100 + passMinutes));
			V.pantiesSoaked = V.underlowerwet >= 100;
		}
	}

	if (V.earSlime.focus === "pregnancy" && V.earSlime.growth >= 75) {
		// Prevent it from dropping below 30 or 60 when the ear slime has fully grown with a focus on pregnancy
		V.vaginaArousalWetness = Math.clamp(V.vaginaArousalWetness, V.earSlime.growth >= 100 ? 60 : 30, 100);
	} else {
		V.vaginaArousalWetness = Math.clamp(V.vaginaArousalWetness, 0, 100);
	}

	if (V.vaginaArousalWetness < 60 || V.underlowerwet < 100) {
		V.pantiesSoaked = false;
	}
	wikifier("vaginaWetnessCalculate");
}

function getArousal(passMinutes, chastityArousalCap = Infinity, chastityFrustrationApplies = false) {
	const minuteMultiplier = passMinutes * 10;
	let addedArousal = 0;
	let chastityArousal = 0;
	let chastitySpike = false;
	const vibratorOn = playerVibratorOn();
	const wearingInternalChastity = V.worn.genitals.type.includes("internal");
	const genitalSensitivity =
		V.penilechastityparasite ||
		V.vaginalchastityparasite ||
		(V.parasite.penis.name && V.parasite.penis.name !== "parasite") ||
		(V.parasite.clit.name && V.parasite.clit.name !== "parasite") ||
		vibratorOn ||
		V.earSlime.vibration > 0 ||
		wearingInternalChastity
			? getSensitivity("genitals")
			: 1;
	const breastSensitivity = V.parasite.nipples.name ? getSensitivity("breasts") : 1;
	const bottomSensitivity = V.parasite.bottom.name ? getSensitivity("bottom") : 1;

	if (V.penilechastityparasite) addedArousal += minuteMultiplier * genitalSensitivity;
	if (V.vaginalchastityparasite) addedArousal += minuteMultiplier * genitalSensitivity;
	// A device locked against the PC's will steadily builds pressure. Chastity worn by choice skips that build-up entirely: there's nothing to be frustrated about.
	if (chastityFrustrationApplies) chastityArousal += minuteMultiplier * 0.5 * genitalSensitivity;
	// A belt built around an internal insert stimulates constantly, not just when something else triggers it. That's the toy working, not frustration,
	// so it applies whoever holds the key - buying a dildo belt for yourself is meant to do something.
	if (wearingInternalChastity) chastityArousal += minuteMultiplier * 1.5 * genitalSensitivity;
	if (V.parasite.nipples.name) addedArousal += minuteMultiplier * breastSensitivity;
	if (V.parasite.penis.name && V.parasite.penis.name !== "parasite") addedArousal += minuteMultiplier * genitalSensitivity;
	if (V.parasite.clit.name && V.parasite.clit.name !== "parasite") addedArousal += minuteMultiplier * genitalSensitivity;
	if (V.parasite.tummy.name) addedArousal += minuteMultiplier / 4;
	if (V.parasite.bottom.name) addedArousal += minuteMultiplier * bottomSensitivity;
	if (V.analchastityparasite) addedArousal += minuteMultiplier;
	if (V.parasite.tummy.name) addedArousal += minuteMultiplier;
	if (V.parasite.left_arm.name) addedArousal += minuteMultiplier;
	if (V.parasite.right_arm.name) addedArousal += minuteMultiplier;
	if (V.parasite.left_thigh.name) addedArousal += minuteMultiplier;
	if (V.parasite.right_thigh.name) addedArousal += minuteMultiplier;
	if (V.drugged > 1) addedArousal += minuteMultiplier;
	if (playerHasButtPlug()) addedArousal += minuteMultiplier;
	if (vibratorOn) {
		const power = V.worn.vibrator && typeof V.worn.vibrator.power === "number" ? V.worn.vibrator.power : 1;
		addedArousal += minuteMultiplier * (3 + power * 2) * genitalSensitivity;
	}
	// A missing remote leaves the vibe vulnerable to glitches or whoever took it.
	if (playerHasVibrator() && !playerHasVibratorRemote()) {
		const remoteRolls = Math.floor(passMinutes / 60);
		const remoteRemainder = passMinutes % 60;
		for (let roll = 0; roll < remoteRolls + (remoteRemainder ? 1 : 0); roll++) {
			const remoteChance = roll < remoteRolls ? 20 : (20 * remoteRemainder) / 60;
			if (random(1, 100) <= remoteChance) {
				V.worn.vibrator.vibrating = random(0, 1);
				V.worn.vibrator.power = random(1, V.worn.vibrator.powerMax || 3);
				V.vibratorRemoteGlitchMessage = true;
			}
		}
	}
	// Locked away with nothing to relieve the pressure, chastity throws in the odd involuntary jolt on top of the steady climb.
	// A parasite riding along inside makes those jolts noticeably more frequent.
	if ((chastityFrustrationApplies || wearingInternalChastity) && !V.masturbating) {
		const hasChastityParasite = V.penilechastityparasite || V.vaginalchastityparasite || V.analchastityparasite;
		const chastitySpikeChance = hasChastityParasite ? 15 : 8;
		const chastitySpikeRolls = Math.floor(passMinutes / 60);
		const chastitySpikeRemainder = passMinutes % 60;
		for (let roll = 0; roll < chastitySpikeRolls + (chastitySpikeRemainder ? 1 : 0); roll++) {
			const spikeChance = roll < chastitySpikeRolls ? chastitySpikeChance : (chastitySpikeChance * chastitySpikeRemainder) / 60;
			if (random(1, 100) <= spikeChance) {
				const spike = random(50, 200);
				chastityArousal += spike;
				chastitySpike = true;
			}
		}
	}
	const cappedChastityArousal = Math.clamp(chastityArousal, 0, Math.max(0, chastityArousalCap - V.arousal - addedArousal));
	if (cappedChastityArousal > 0 && chastitySpike) V.chastityArousalSpikeMessage = true;
	addedArousal += cappedChastityArousal;

	if (numberOfEarSlime()) {
		if (V.parasite.left_ear.name === "slime" && random(1, 10) >= 9) statChange.drugs(Math.min(60, passMinutes));
		if (V.parasite.right_ear.name === "slime" && random(1, 10) >= 9) statChange.drugs(Math.min(60, passMinutes));
	}
	if (V.earSlime.growth > 100 && random(1, 10) >= 9) statChange.drugs(Math.min(60, passMinutes));

	if (
		!V.hypnosis_traits.silence &&
		(V.worn.genitals.name === "chastity parasite" ||
			(V.parasite.penis.name && V.parasite.penis.name === "parasite") ||
			(V.parasite.clit.name && V.parasite.clit.name === "parasite"))
	) {
		if (!V.masturbating) {
			if (V.earSlime.corruption >= 100 && !V.earSlime.defyCooldown && !V.earSlime.vibration && !V.earSlime.event) {
				V.earSlime.lastVibration += passMinutes;
				if (V.earSlime.lastVibration > random(240, 720)) {
					V.earSlime.vibration = random(60, 120);
					V.earSlime.lastVibration = 0;
				}
			}
			if (V.earSlime.defyCooldown) {
				if (V.pain < 25) V.pain += Math.clamp(passMinutes, 0, 20 - Math.floor(V.pain));
				if (V.worn.genitals.name === "chastity parasite") {
					// Helps to reduce the penis size
					V.penisgrowthtimer += Math.floor(Math.clamp(passMinutes / 8, 0, (passMinutes * 60) / V.earSlime.defyCooldown));
				}
			} else if (V.earSlime.vibration > 0) {
				addedArousal += Math.clamp(minuteMultiplier * 4, 0, V.earSlime.vibration * 40) * genitalSensitivity;
				V.earSlime.vibration -= Math.clamp(passMinutes, 0, V.earSlime.vibration);
				V.earSlime.lastVibration = Math.max(passMinutes - V.earSlime.vibration, 0);
			}
		}
	} else {
		V.earSlime.vibration = 0;
		V.earSlime.lastVibration = 0;
	}

	return addedArousal;
}

function earSlimeDaily(passageEffects = false) {
	if (!passageEffects) {
		// Stats
		V.earSlime.daysStat++;
		V.earSlime.days++;
		if (V.earSlime.days > V.earSlime.passiveDaysStat && !V.earSlime.startedThreats) V.earSlime.passiveDaysStat = V.earSlime.days;

		// Daily Events
		if (V.earSlime.eventTimer > -10) V.earSlime.eventTimer--;
		if (V.earSlime.event === "") V.earSlime.eventTimer -= Math.ceil(V.earSlime.corruption / 40);
		if (V.earSlime.eventTimer < 1) V.earSlime.event = "";
		V.earSlime.eventTimer = Math.clamp(V.earSlime.eventTimer, V.earSlime.corruption / -5 - 5, 10);

		// Daily Growth
		if (V.earSlime.corruption >= 60 && V.earSlime.corruption > V.earSlime.growth / 2) {
			if (numberOfEarSlime() > 1) V.earSlime.growth += 2;
			else if (V.earSlime.growth < 50) V.earSlime.growth++;
		} else if (V.earSlime.corruption < 30 && V.earSlime.growth <= 50) {
			// Reduce the growth variable only if below or equal to 50
			V.earSlime.growth--;
		}
	}
	V.earSlime.growth = Math.clamp(V.earSlime.growth, 0, V.earSlime.focus === "none" ? 50 : 200);

	// Growth Changes
	if (V.earSlime.growth >= 75 && V.parasite.breasts.name !== "parasite" && !earSlimeThoughts()) {
		wikifier("parasite", "breasts", "parasite", "noSuck");
		V.effectsmessage = 1;
		V.earSlime.breastsParasite = 1;
	}

	if (V.earSlime.growth >= 100) {
		if (
			!earSlimeThoughts() &&
			((V.earSlime.growth >= 100 && V.player.sex !== "f" && V.parasite.penis.name !== "parasite") ||
				(V.earSlime.growth >= 100 && V.player.sex === "f" && V.parasite.clit.name !== "parasite"))
		) {
			if (V.player.sex !== "f") {
				V.effectsmessage = 1;
				V.earSlime.penisParasite = 1;
				if (V.parasite.penis.name && V.parasite.penis.name !== "parasite") {
					V.earSlime.penisParasite = V.parasite.penis.name;
					wikifier("removeparasite", "penis");
				}
				wikifier("parasite", "penis", "parasite", "noSuck");
			} else {
				V.effectsmessage = 1;
				V.earSlime.clitParasite = 1;
				if (V.parasite.clit.name && V.parasite.clit.name !== "parasite") {
					V.earSlime.clitParasite = V.parasite.clit.name;
					wikifier("removeparasite", "clit");
				}
				wikifier("parasite", "clit", "parasite", "noSuck");
				if (["mixed", "impregnation"].includes(V.earSlime.focus) && V.player.sex === "f") V.player.penisExist = true;
			}
		}

		// Breaks chastity gear over time, attempts to equip a chastity parasite if it applies
		if (!earSlimeThoughts() && !["naked", "chastity parasite"].includes(V.worn.genitals.name) && playerChastity()) {
			V.worn.genitals.integrity -= 500;
			if (V.worn.genitals.integrity <= 0) {
				V.effectsmessage = 1;
				V.earSlime.penisBrokenChastityMessage = V.worn.genitals.name;
				V.worn.genitals.type.push("broken");
				wikifier("genitalsruined");
			}
		}

		if (V.earSlime.focus === "pregnancy" && V.player.penisExist && !earSlimeThoughts()) {
			if (V.worn.genitals.name === "naked" && !V.masturbating) {
				// Equips a chastity parasite
				V.effectsmessage = 1;
				V.earSlime.penisCageMessage = 1;
				wikifier("genitalswear", '"chastity parasite"');
				V.worn.genitals.origin = "ear slime";
			} else if (V.worn.genitals.name === "chastity parasite" && V.worn.genitals.integrity < clothingData("genitals", V.worn.genitals, "integrity_max")) {
				// Repairs the chastity parasite
				if (integrityKeyword(V.worn.genitals, "genitals") !== "full") {
					V.effectsmessage = 1;
					V.earSlime.penisCageMessage = 2;
				}
				V.worn.genitals.integrity = clothingData("genitals", V.worn.genitals, "integrity_max");
			}
		}
		if (V.earSlime.forcedDressing && V.earSlime.forcedDressing.days > 0) {
			V.earSlime.forcedDressing.days--;
		}
	}

	if (V.earSlime.forcedCommando && V.earSlime.forcedCommando > 0) {
		V.earSlime.forcedCommando--;
	}
}
DefineMacro("earSlimeDaily", earSlimeDaily);

/**
 * Overloads:
 *
 * 	 (minutes)
 * 	getTimeString(hours, minutes)
 * Examples:
 *
 * 	getTimeString(20) returns "0:20"
 * 	getTimeString(1,5) returns "1:05".
 *
 * @param {...any} args
 */
function getTimeString(...args) {
	if (args[0] == null) return;
	const hours = args[1] != null ? args[0] : 0;
	const minutes = Math.max(args[1] != null ? args[1] : args[0], 0) + hours * 60;
	return Math.trunc(minutes / 60) + ":" + ("0" + Math.trunc(minutes % 60)).slice(-2);
}
window.getTimeString = getTimeString;

/* Returns a date formatted for the user's dateFormat
 * getFormattedDate() returns a long date with optional weekday (e.g. [Sunday ]the 4th of September)
 * getShortFormattedDate() returns an abbreviated date (e.g. 4th Sep)
 */
window.getFormattedDate = function (date, includeWeekday = false) {
    const dd = String(date.day).padStart(2, "0");
    const mm = String(date.month).padStart(2, "0");
    const yyyy = date.year;

    let formattedDate;
    switch (V.options.dateFormat) {
        case "en-US":
            formattedDate = `${mm}월 ${dd}일 ${yyyy}년`;
            break;
        case "en-GB":
            formattedDate = `${dd}일 ${mm}월 ${yyyy}년`;
            break;
        case "zh-CN":
            formattedDate = `${yyyy}년 ${mm}월 ${dd}일`;
            break;
        default:
            throw new Error(`Invalid date format: ${V.options.dateFormat}`);
    }

    return includeWeekday ? formattedDate + " " + date.weekDayName + "요일" : formattedDate;
};

window.getShortFormattedDate = function (date) {
    const dd = String(date.day).padStart(2, "0");
    const mm = String(date.month).padStart(2, "0");

    switch (V.options.dateFormat) {
        case "en-US":
            return `${mm}월 ${dd}일`;
        case "en-GB":
            return `${dd}일 ${mm}월`;
        case "zh-CN":
            return `${mm}월 ${dd}일`;
        default:
            throw new Error(`Invalid date format: ${V.options.dateFormat}`);
    }
};

/* Determines and replenishes stock at supermarket */
function supermarketWeekly() {
	Object.keys(setup.foodstuff).forEach(key => {
		if (setup.foodstuff[key].shop.available_in?.includes("supermarket")) V.foodstuff[key].supermarket = Math.trunc(3000 / setup.foodstuff[key].shop.sell_price);
	});
}
DefineMacro("supermarketWeekly", supermarketWeekly);

/**
 * Returns true on and after the day rent is due until the player is confronted by Bailey, unless Avery is paying for them.
 *
 * @returns {boolean} Rent due, yes or no?
 */
function isRentDue() {
	return V.bailey.rent.daysUntilDue <= 0 && isAveryPayingBailey() !== 2 && !inRentPausedBadEnd();
}
window.isRentDue = isRentDue;

/**
 * Returns true whenever rent is late and unpaid until the player pays Bailey, unless Avery is paying for them.
 *
 * @returns {boolean} Bailey looking for player, yes or no?
 */
function isBaileyLookingForPlayer() {
	return (isRentDue() && V.bailey.rent.daysUntilDue < 0) || (V.bailey.rent.safehouseRefusals && isAveryPayingBailey() !== 2);
}
window.isBaileyLookingForPlayer = isBaileyLookingForPlayer;

/**
 * Returns true if player is adopted by Avery. Can also check specifically for if Avery is currently paying Bailey or not.
 *
 * @returns {0|1|2} 0 = Not adopted | 1 = Adopted, Avery refusing to pay Bailey | 2 = Adopted, Avery paying Bailey
 */
function isAveryPayingBailey() {
	if (!V.avery_mansion || C.npc.Avery.state === "dismissed") return 0;
	else if (V.avery_mansion.rage.assess >= 9 || V.avery_mansion.days_absent >= 2) return 1;
	else return 2;
}
window.isAveryPayingBailey = isAveryPayingBailey;

function inRentPausedBadEnd() {
	const badEnd = V.badEndStats?.last();
	if (!Number.isFinite(badEnd?.trackedStart) || badEnd.trackedEnd !== undefined) return false;
	return window.Constants.badEndsThatPauseRent.includes(badEnd.source);
}
