declare module "twine-sugarcube" {
	export interface SugarCubeStoryVariables {
		weekly: WeeklyVariables;
	}

	export interface SugarCubeSetupObject {
		weeklyObject: WeeklySetupVariables;
	}
}

declare global {
	export interface WeeklySetupVariables {
		theft: object;
		sewers: object;
	}

	export interface WeeklyVariables extends WeeklySetupVariables {
		edenPrey?: boolean;
		whitneyPub?: number;
		streetPolice?: number;
		adultShopWhitney?: boolean;
		danceJob?: boolean;
		policeHigh?: boolean;
		brothelVMLube?: boolean;

		/* There are a lot more weekly variables */

		theft: {
			danceStudio?: boolean;
			oceanBreeze?: boolean;
			stripClub?: boolean;
			clothingShop?: boolean;
			furnitureShop?: boolean;
			hairDressers?: boolean;
			tailor?: boolean;
			petShop?: boolean;
			toyShop?: boolean;
			tattooParlour?: boolean;
			ridingSchool?: boolean;
			spa?: boolean;
			schoolLibraryMoney?: boolean;
		};

		sewers: {
			antiqueCrystal?: boolean;
			antiqueWatch?: boolean;
			antiqueDildo?: boolean;
			antiqueCandlestick?: boolean;
			antiqueHorn?: boolean;
		};

		/** Robin's once-a-week flags, unset when the week ends. */
		robin: RobinWeekly;
		/** Leighton's once-a-week flags, unset when the week ends. */
		leighton: LeightonWeekly;
		/** Jordan's once-a-week flags, unset when the week ends. */
		jordan: JordanWeekly;
		/** Bailey's once-a-week flags, unset when the week ends. */
		bailey: BaileyWeekly;
		/** Sam's once-a-week flags, unset when the week ends. */
		sam: SamWeekly;
		/** Winter's once-a-week flags, unset when the week ends. */
		winter: WinterWeekly;
		/** The Ivory Wraith's once-a-week flags, unset when the week ends. */
		ivoryWraith: IvoryWraithWeekly;
		/** Doren's once-a-week flags, unset when the week ends. */
		doren: DorenWeekly;
		/** Mason's once-a-week flags, unset when the week ends. */
		mason: MasonWeekly;
		/** The Black Wolf's once-a-week flags, unset when the week ends. */
		blackWolf: BlackWolfWeekly;
		/** Kylar's once-a-week flags, unset when the week ends. */
		kylar: KylarWeekly;
		/** Gwylan's once-a-week values, unset when the week ends */
		gwylan: GwylanWeekly;
		/** Alex's once-a-week flags, unset when the week ends. */
		alex: AlexWeekly;
		/** Alex's farm's once-a-week flags, unset when the week ends. */
		alexFarm: AlexFarmWeekly;
		/** The ear slime's once-a-week flags, unset when the week ends. */
		earSlime: EarSlimeWeekly;
	}
}

export {};
