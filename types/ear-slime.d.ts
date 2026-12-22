declare module "twine-sugarcube" {
	export interface SugarCubeStoryVariables {
		/** The ear slime parasite, see EarSlimeState. */
		earSlime: EarSlimeState;
	}
}

declare global {
	export interface EarSlimeState {
		/** The slime is forcing the player to sleep naked. */
		alwaysSleepNaked: true;
		/** Whether to display an audience during the rape after the player masturbates in the school hallways. */
		audience: true;
		/** Sets the correct bed exit passage after an ear slime event. */
		bedExit: string;
		/** Sets the correct bedroom exit passage after an ear slime event. */
		bedroomExit: string;
		/** Whether the player has the parasitic bra. */
		breastsParasite: number;
		/** Whether the player has a parasite on their clit. Can be 1 or the string from V.parasite.clit.name */
		clitParasite: 1 | string;
		/**
		 * Overall progress of ear slime corruption before growth.
		 * Ranges from 0-100.
		 * Grows when obeyed. Shrinks when disobeyed
		 * Determines event thresholds, odds, and chance to resist based on willpower.
		 * At 60 or higher corruption, starts incrementing the separate stat, ear slime growth, every midnight. */
		corruption: number;
		/** Days with the current ear slime(s). */
		days: number;
		/** Total days with any number of ear slimes. */
		daysStat: number;
		/** Cooldown for punishment with many sources and functions, primarily vibrations and ruining pleasure. */
		defyCooldown: number;
		/** The ear slime's awareness of the player's deviancy based on the highest level observed. Changes some events and chances. Raised in "earSlimeSeenActions". */
		deviancy: number;
		/** What event the ear slime is set to play. */
		event: string;
		/** How long the event takes. Performing the event reduces this or sets it to 0 and allows sleeping again. */
		eventLength: number;
		/** How long until the next event can play. Reduced by corruption. */
		eventTimer: number;
		/** The ear slime's awareness of the player's exhibitionism based on the highest level observed. Changes some events and chances. Raised in "earSlimeSeenActions". */
		exhibitionism: number;
		/** Which ear slime focus the player accepted. */
		focus: "impregnation" | "mixed" | "pregnancy";
		/** Whether the player is forced to not wear underwear. Set to a specific time based on corruption and decays daily. */
		forcedCommando: number;
		/** Whether the player is forced to dress feminine or masculine. Set to a specific time based on corruption and decays daily. */
		forcedDressing: EarSlimeForcedDressing;
		/** Whether the player is forced to displace their clothing during a street exhibitionism fame event. Set to a specific time based on corruption and decays daily. */
		forcedExposure:
			| "flaunt"
			| "flashSkirt1"
			| "flashSkirt2"
			| "flashSkirt3"
			| "flashBottom1"
			| "flashBottom2"
			| "flashBottom3"
			| "flashBreasts1"
			| "flashBreasts2";
		/** The ear slime is currently forcing the player to masturbate. */
		forcedMasturbation: true;
		/** The number of times the player needs to reach orgasm because they are allowed to stop masturbating, scaling with growth. */
		forcedMasturbationCount: number;
		/** Whether the ear slime has grown that night, displaying a message if yes. true until growth reaches 200, then false */
		grown: boolean;
		/** Value from 0-200 that increases by 1 at midnight when corruption is at least 60.
		 * Makes the ear slimes harder to resist, consequences more severe, and unlocks some new scenes. Also allows selecting an ear slime focus.
		 * With one ear slime, increases by 1 each night up to a cap of 50.
		 * With two ear slimes, increases by 2 each night up to a cap of 200. */
		growth: number;
		/** The ear slime is aware rhe player worked as a model and can add a new event to expose themselves at the shoot. */
		knowsAboutPhotoShoot: true;
		/** Set to true when the ear slime encourages a stroll around the like, prevents showing exhibitionism messages, then unset. */
		lakeStroll: true;
		/** The last time (in minutes) that the ear slime vibrated against the player's genitals. */
		lastVibration: number;
		/** The ear slime not allowing the player to sleep until they perform a task. */
		noSleep: boolean;
		/** Variable tracking whether the player obeyed a command across passages for a single forest pitcher event. */
		obey: true;
		/** Where the player obtained their ear slime. Set during the "silence" hypnosis scene using the $parasite values for each ear. */
		origin: EarSlimeOrigin[];
		/** How many days before the ear slime started threatening consequences. */
		passiveDaysStat: number;
		/** Whether a message about equipping (1) or repairing (2) the penis cage parasite appears. */
		penisCageMessage: 1 | 2;
		/** The chastity parasite attempts to destroy other chastity gear. This string saves the name of the destroyed chastity. */
		penisBrokenChastityMessage: string;
		/** Whether the player has a parasite on their penis. Can be 1 or the string from V.parasite.penis.name */
		penisParasite: 1 | string;
		/** How many times the player uses the tentacle plains pod. */
		pod: number;
		/** Whether the player defied the command to do a specific task in the pound. */
		poundDefy: true;
		/** Whether the player ignored the command to do a specific task in the pound. */
		poundIgnored: true;
		/** The task the ear slime assigns to the player at the pound. */
		poundTask: "Feed" | "Sweep" | "Brush" | "Wash" | "Walk";
		/** The ear slime's awareness of the player's promiscuity based on the highest level observed. Changes some events and chances. Raised in "earSlimeSeenActions". */
		promiscuity: number;
		/** Whether the ear slime was removed that day. Prevents the wraith from reapplying it. Deleted after the blood moon ends. */
		recentlyRemoved: true;
		/** Whether the ear slime started threatening consequences for defying its demands. */
		startedThreats: true;
		/** How much vibration the ear slime is applying, arousing the player. */
		vibration: number;
	}

	export interface EarSlimeDaily {
		/** The player was encouraged to perform an action at the asylum. Prevents doing this again. */
		asylum: true;
		/** The player was encouraged to cheat on an exam. Prevents doing this again. */
		cheatExam: true;
		/** Value returned based on corruption and growth, reduced by willpower. Forces the player to not wear some clothes. */
		corruptionClothes?: number;
		/** Whether the player was encouraged to work naked at the farm. Determines what message to display when returning. */
		farmNaked: boolean;
		/** The player was encouraged to eat grass at the underground farm. Prevents doing this again. */
		grassEating: true;
		/** The player was encouraged to eat a specific meal at the Ocean Breeze Cafe. Prevents doing this again. */
		oceanBreezeCafeEat: "autumn ale" | "coffee" | "deluxe cream bun" | "fruit salad" | "fruity ale" | "pancake" | "shandy" | "winter ale";
		/** The player was encouraged to perform a specific task at the pound. Prevents doing this again. */
		poundTask: true;
		/** Increments the odds of being encouraged to expose that day by 1 each time you move through the shopping center. The weekly version prevents doing this again. */
		shoppingCentre: number;
		/** The player was encouraged to skip a lesson and masturbate. Prevents doing this again. */
		skipLesson: true;
		/** The player was encouraged to give themselves to someone on the street. Prevents doing this again. */
		streetRape: true;
		/** The player was encouraged to take a stroll by the lake. Prevents doing this again. */
		stroll: true;
		/** The player was encouraged to relax in the meadow. Prevents doing this again. */
		meadowRelax: true;
	}

	export interface EarSlimeWeekly {
		/** Decreases the odds of eating grass based on how much has already been eaten this week. */
		grassEating?: number;
		/** The player was encouraged to expose themselves in the mall. Prevents doing this again. */
		shoppingCentre?: true;
		/** The player has already been forced to skip these lessons this week, preventing skipping the same class again. */
		skipLesson?: EarSlimeSchoolLessonsSkipped[];
		/** The player was encouraged to request being bound up in the street. Prevents doing this again. */
		streetBondage?: true;
		/** The player was encouraged to submit to everyone in town. Prevents doing this again. */
		streetMultiRape?: true;
		/** The ear slime guided the player towards the tentacle pod. Set once the pod is reached, and prevents doing this again. */
		tentaclePlains?: true;
		/** The player was forcibly woken up to masturbate this week. Prevents doing this again. */
		wakeMasturbation?: true;
	}

	export type EarSlimeSchoolLessonsSkipped = "english" | "history" | "housekeeping" | "maths" | "science" | "swimming";

	export type EarSlimeForcedDressing = { type: "f" | "m"; days: number };

	export type EarSlimeOrigin = "landfill" | "Wraith";
}

export {};
