/** Everything the Quietus vision tracks.
 * <<quietusStart>> creates it and <<quietusEnd>> removes it. */
interface QuietusState {
	/** The lesson Bcrush is in. */
	subject: string;
	/** Whether Bcrush can go into town today. */
	canGoOut: boolean;
	/** Outings left today. */
	slotsLeft: number;
	/** Garden progress. Each of the three plots takes 40. */
	garden: number;
	/** How many times Bcrush has prepared for Christmas. Changes the Christmas dinner lines, and how much the orphans help in the garden on 29 Dec. */
	christmasPrep: number;
	/** Flags that reset every morning in <<quietusStartDay>>. */
	daily: {
		/** Whether today's company has been picked. */
		outCompanyRolled: boolean;
		/** Home activities done today. Once they run out, each extra one uses up an outing. */
		homeActivities: number;
		/** Whether a classmate has comforted Bcrush today. */
		comforted: boolean;
		/** Whether Bailey leaves for the docks. */
		baileyLeavingForDocks: boolean;
		/** Whether Btrio meets Avery and Remy on the walk home. */
		meetingAveryAndRemy: boolean;
		/** The hour Bcrush left food outside Eden's door, or 0 if they haven't. */
		trayLeftAt: number;
		/** Whether Bcrush has checked the tray. */
		trayChecked: boolean;
		/** Rooms that have played an event today. */
		roomEvents: string[];
		/** Whether Bcrush has prepared for Christmas today. */
		christmasPrepped: boolean;
	};
	/** Whether Bcrush has found the letter under the door. */
	letter: boolean;
	/** Virginities taken while Bcrush was drugged. Hidden until <<quietusRevealTape>>. */
	tape: Partial<Record<"vaginal" | "penile" | "anal" | "oral" | "kiss", { timestamp: number; passage: string; taker: string }>>;
	/** What Bcrush has asked the Ivory Wraith in the aftermath. */
	aftermathAsked?: ("who" | "what" | "where")[];
	/** Hides the sidebar clock during the aftermath. */
	timeHidden?: boolean;
	/** Who is with Bcrush right now. */
	company: { bailey: boolean; eden: boolean };
	/** Who came to school today. */
	schoolCompany: { bailey: boolean; eden: boolean };
	/** Whether Eden is dissociating today. */
	edenDissociating: boolean;
	/** The first passage of every event that has played. */
	seen: string[];
	/** When each event in `seen` last played. */
	seenOn: Record<string, number>;
	/** Schoolmates Bcrush has met. */
	introduced: string[];
	/** Whether this lesson's scene has played.
	 * If it has, going back to class rings the bell. */
	lessonScene: boolean;
	/** How Bcrush treated Darryl in the toilets. */
	darrylToilet?: "reassured" | "askedToLeave" | "ignored";
	/** Set after an event or a story scene, so the next place Bcrush goes doesn't play another event right away. */
	skipNextEvent: boolean;
	/** Whether Bcrush drank during the first sale and passed out. */
	fellAsleepFirstSale?: boolean;
	/** Whether Bcrush saw Bailey's snake tattoo. */
	sawTattoo?: boolean;
	/** Whether Bcrush took the drink at the second sale. */
	drankAtSecondSale?: boolean;
	/** Whether Eden has told Bcrush that Bailey works at the docks. Happens on their first walk to school without Bailey. */
	walkedWithEdenOnly?: boolean;
	/** Whether Eden has refused to come to school before. Later refusals get a shorter scene. */
	edenRefusedSchool?: boolean;
	/** Whether Bcrush has seen the tapes. */
	filmsSeen?: boolean;
	/** Whether Bcrush has read Quinn's apology. */
	apologyRead?: boolean;
	/** Whether Bcrush told Bailey they couldn't use the knife. */
	knifeRefused?: boolean;
	/** Draws the New Year's Eve fireworks in the sky. */
	fireworks?: boolean;
}

declare module "twine-sugarcube" {
	export interface SugarCubeStoryVariables {
		quietus?: QuietusState;
		/** How many times the PC has seen Quietus. */
		quietusSeen?: number;
		/** Set while the possessed PC is led up into the loft. */
		quietusLoft?: boolean;
	}
}

export {};
