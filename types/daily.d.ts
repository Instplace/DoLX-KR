declare module "twine-sugarcube" {
	export interface SugarCubeStoryVariables {
		daily: DailyVariables;
	}
}

declare global {
	export interface DailyVariables {
		dawnCheck: any;
		noonCheck: any;
		school: {
			attended(attended: any): unknown;
			lunchEaten: boolean;
		};
		milkFullPainMessage: boolean;
		graceUp: boolean;
		/** Robin's once-a-day flags, unset at midnight. */
		robin: RobinDaily;
		/** The Night Monster's once-a-day flags, unset at midnight. */
		nightMonster: NightMonsterDaily;
		/** Morgan's once-a-day flags, unset at midnight. */
		morgan: MorganDaily;
		/** Whether the named beasts are a monster person today. Rolled when it's needed from its monster chance setting. */
		namedBeastIsMonster?: Partial<Record<NamedBeastType, boolean>>;
		/** Leighton's once-a-day flags, unset at midnight. */
		leighton: LeightonDaily;
		/** Jordan's once-a-day flags, unset at midnight. */
		jordan: JordanDaily;
		/** Bailey's once-a-day flags, unset at midnight. */
		bailey: BaileyDaily;
		/** Remy's once-a-day flags, unset at midnight. */
		remy: RemyDaily;
		/** Sam's once-a-day flags, unset at midnight. */
		sam: SamDaily;
		/** The museum's once-a-day flags, unset at midnight. */
		museum: MuseumDaily;
		/** The Ivory Wraith's once-a-day flags, unset at midnight. */
		ivoryWraith: IvoryWraithDaily;
		/** Mason's once-a-day flags, unset at midnight. */
		mason: MasonDaily;
		/** Wren's once-a-day flags, unset at midnight. */
		wren: WrenDaily;
		/** Harper's once-a-day flags, unset at midnight. */
		harper: HarperDaily;
		/** The Black Wolf's once-a-day flags, unset at midnight. */
		blackWolf: BlackWolfDaily;
		/** The wolf cave's once-a-day values, unset at midnight. */
		wolfPack: WolfPackDaily;
		/** Kylar's once-a-day flags, unset at midnight. */
		kylar: KylarDaily;
		/** Gwylan's once-a-day values, unset at midnight */
		gwylan: GwylanDaily;
		/** Alex's once-a-day flags, unset at midnight. */
		alex: AlexDaily;
		/** Alex's farm's once-a-day values, unset at midnight. */
		alexFarm: AlexFarmDaily;
		/** Whether the PC has looked at the orphanage photo today, after seeing Quietus. */
		quietusPhoto?: boolean;
		/** The ear slime's once-a-day flags, unset at midnight. */
		earSlime: EarSlimeDaily;
	}

	interface SugarCubeSetupObject {
		penetratedPain: () => void;
		painChangeByTime: (currentPain: number) => number;
		tirednessChangeByPain: (currentPain: number) => number;
		escapeAmount: () => number;
	}
}

export {};
