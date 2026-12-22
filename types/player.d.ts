declare module "twine-sugarcube" {
	export interface SugarCubeStoryVariables {
		player: Player;

		transformationParts: {
			angel: AngelTransformationParts;
			bird: BirdTransformationParts;
			cat: CatTransformationParts;
			cow: CowTransformationParts;
			demon: DemonTransformationParts;
			fallenAngel: DemonTransformationParts;
			fox: FoxTransformationParts;
			wolf: WolfTransformationParts;
			bear: BearTransformationParts;
			waterdragon: WaterDragonTransformationParts;
			bunny: BunnyTransformationParts;
			/* Holds pattern_colour only: the cat sith markings are art over the cat tail, not a part of their own. */
			catsith: { pattern_colour?: { h: number; s: number; l: number } };
			traits: {
				fangs: string;
				flaunting: string;
				mateForLife: string;
				sharpEyes: string;
			};
		};

		pain: number;
		arousal: number;
		tiredness: number;
		stress: number;
		trauma: number;
		control: number;

		arousalmax: number;
		stressmax: number;
		traumamax: number;
		controlmax: number;

		oxygen: number;
		oxygenmax: number;

		purity: number;
		willpower: number;
		willpowerpain?: 0;
		willpowermax: number;
		/**
		 * How submissive the PC is. Starts at 1000.
		 * - lte 500: Defiant
		 * - lte 850: Bratty
		 * - gte 1150: Meek
		 * - gte 1500: Submissive
		 */
		submissive: number;
		beauty: number;
		delinquency: number;
		detention: number;
		cool: number;
		coolmax: number;
		masochism: number;
		drugged: number;
		hallucinogen: number;
		drunk: number;
		awareness: number;
		suspicion: number;
		shame: number;

		exhibitionism: number;
		promiscuity: number;
		deviancy: number;

		innocencestate: 0 | 1;
		innocencetrauma: number;

		controlstart: number;

		vaginaWetness: number;
		vaginaArousalWetness: number;
		pbstrip: number;
		pblevel: number;
		arousalmasochism: number;
		trackedArousal: int[];
		timeSinceArousal: number;

		/**
		 * Only used within settings, try to use leftEyeColour or rightEyeColour.
		 */
		eyeselect: string;
		leftEyeColour: string;
		rightEyeColour: string;
		naturalhaircolour: string;
		haircolour: string;
		hairfringecolour: string;
		hairlengthstage: string;
		fringelengthstage: string;
		hairtype: string;
		fringetype: string;
		/** Colour of the accessories worn with a hairstyle that has a hair accessory. */
		hairAccessoryColour: string;
		/**
		 * The hair accessory's custom colour as a CSS filter string, e.g. "filter: hue-rotate(61deg) ...",
		 * in the same format as a garment's `.colourCustom`. Lazily seeded with a default (orangeish) when the colour
		 * is first set to "custom", so it is undefined until then.
		 */
		hairAccessoryColourCustom?: string;
		/** True while hair gel or hairdresser prevents the PC's hair from being ruffled. Choosing a new hairstyle sets it back to false. */
		isHairRuffleProof: boolean;
		hairColourStyle: "simple" | "gradient";
		hairFringeColourStyle: "simple" | "gradient";
		hairColourGradient: Gradient;
		hairFringeColourGradient: Gradient;
		/* Modded hair color */
		dhmod?: Partial<DhmState>;
		dhmod_invalidBackup?: DhmInvalidStateBackup[];

		/**
		 * Wtf is this
		 */
		masturbation_bowl: string;

		/* Vore stuff */
		vorestage: number;

		/* Player states */

		lactating: 0 | 1;
		/** If the Ivory Wraith is possessing the PC. */
		possessed?: boolean;
		virginityProtected: boolean;

		anxiety: 0 | 1 | 2;
		nightmares: 0 | 1;
		sleeptrouble: 0 | 1;
		flashbacks: 0 | 1;
		hallucinations: 0 | 1 | 2;
		panicattacks: 0 | 1 | 2;
		dissociation: 0 | 1 | 2;
		controlled: 0 | 1;

		/* Institution modifiers - Only vaguely related to player (grace), others can be moved to game.d.ts? */

		orphan_hope: number;
		orphan_reb: number;

		locker_suspicion: number;

		grace: number;
		temple_rank: "prospective" | "initiate" | "monk" | "priest" | "bishop";

		livestock_obey: number;

		asylumstatus: number;

		/* Player weapons */

		spray: number;
		spraymax: number;
		infinitespray: boolean;

		/* Other things */

		orgasmtrait: number;
		choketrait: number;
		rapetrait: number;
		bestialitytrait: number;
		tentacletrait: number;

		/* Personal school traits */

		mathstrait: number;
		sciencetrait: number;
		englishtrait: number;
		historytrait: number;

		backgroundTraits: string[];

		/* Volumes, lactation and similar things */

		semen_volume: number;
		semen_amount: number;
		semen_max: number;

		milk_volume: number;
		milk_amount: number;
		milk_max: number;

		milkFullPain: number;
		milkFullPainMessage: 0 | 1;
		lactation_pressure: number;

		body_temperature: "cold" | "chilly" | "comfy" | "hot" | "warm";

		/* Player sensitivities */

		mouthsensitivity: number;
		breastsensitivity: number;
		bottomsensitivity: number;
		genitalsensitivity: number;

		/* Transformations */

		cow: number;

		/* Gay ear slime stuff */

		earSlime: EarSlimeState;

		parasite: {
			nipples: any;
			bottom: any;
			breasts: any;
			penis: ParasiteState;
			clit: ParasiteState;
			parasite: ParasiteState;
			tummy: ParasiteState;
			left_ear: ParasiteState;
			right_ear: ParasiteState;
			left_thigh: ParasiteState;
			right_thigh: ParasiteState;
			left_arm: ParasiteState;
			right_arm: ParasiteState;
		};

		skin: Record<SkinPositions, Bodywriting>;

		makeup: {
			eyelenses: {
				left: string;
				right: string;
			};
			pbcolour: string;
			lipstick: string;
			blusher: string;
			mascara: string;
			concealer: string;
			eyeshadow: string;
		};
	}
}

declare global {
	export type TransformationKeys = "angel" | "bird" | "cat" | "cow" | "demon" | "fallenAngel" | "fox" | "wolf" | "bear" | "waterdragon" | "bunny" | "catsith";

	export type SkinPositions =
		| "forehead"
		| "left_cheek"
		| "right_cheek"
		| "left_shoulder"
		| "right_shoulder"
		| "breasts"
		| "back"
		| "left_bottom"
		| "right_bottom"
		| "pubic"
		| "left_thigh"
		| "right_thigh";

	export type TransformationParts =
		| "halo"
		| "wings"
		| "eyes"
		| "malar"
		| "plumage"
		| "pubes"
		| "tail"
		| "heterochromia"
		| "horns"
		| "wings_colour"
		| "cheeks"
		| "ears"
		| "pits";

	export type FameTypes =
		| "exhibitionism"
		| "prostitution"
		| "bestiality"
		| "rape"
		| "sex"
		| "pregnancy"
		| "impreg"
		| "good"
		| "business"
		| "scrap"
		| "social"
		| "model";

	export interface AngelTransformationParts {
		halo: string;
		wings: string;
	}

	export interface BirdTransformationParts {
		eyes: string;
		malar: string;
		plumage: string;
		pubes: string;
		tail: string;
		wings: string;
	}

	export interface CatTransformationParts {
		eyes: string;
		heterochromia: string;
		tail: string;
	}

	export interface CowTransformationParts {
		eyes: string;
		horns: string;
		tail: string;
	}

	export interface DemonTransformationParts {
		horns: string;
		tail: string;
		wings: string;
		wings_colour: string;
	}

	export interface FallenAngelTransformationParts {
		horns: string;
		wings: string;
	}

	export interface FoxTransformationParts {
		cheeks: string;
		ears: string;
		tail: string;
	}

	export interface WolfTransformationParts {
		cheeks: string;
		ears: string;
		pits: string;
		pubes: string;
		tail: string;
	}

	export interface Player {
		/** How the PC appears, "m" or "f". Not based on sex. */
		gender_appearance: string;
		ballsExist: any;
		breastsize: number;
		perceived_breastsize: number;
		penisExist: boolean;
		vaginaExist: boolean;
		penissize: number;
		penis: string;
		vagina: string;
		condom: Condom | false;

		gender: "m" | "f" | "n";
		sex: "m" | "f" | "h";

		virginity: {
			penile: "string" | boolean;
			vaginal: boolean;
			anal: boolean;
			temple: boolean;
			handholding: boolean;
			kiss: boolean;
		};

		skin: {
			color: SkinColours;
			faceFreckles: boolean;
			bodyFreckles: "none" | "upper" | "full";
		};
	}

	export interface Bodywriting {
		arrow: 0 | 1;
		degree: 0 | 1;
		gender: "m" | "f" | "n";
		index: number;
		lewd: 0 | 1;
		pen: string;
		special: "none" | "islander";
		type: "text" | "object";
		writing: string;
	}

	export interface EarSlimeState {
		focus: string;
		vibration: any;
		event: any;
		lastVibration: any;
		days: any;
		eventTimer: number;
		forcedDressing: boolean;
		forcedCommando: boolean;
		corruption: number;
		growth: number;
		startedThreats: boolean;
		defyCooldown: boolean;
	}

	export interface ParasiteState {
		name: "parasite";
	}

	export interface BodyLiquid {
		bodyparts: string[];
		innerbodyparts: string[];
		liquidtype: string[];
		combined: (bodypart: string) => number;
	}

	export interface DhmHairState {
		colors: string[];
		is_custom: boolean;
		invalidBackup?: unknown;
	}

	export interface DhmState {
		hair: Partial<DhmHairState>;
		fringe: Partial<DhmHairState>;
	}

	export interface DhmInvalidStateBackup {
		passage?: string;
		value: unknown;
		time: number;
	}
}

export {};
