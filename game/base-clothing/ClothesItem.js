class ClothesItem {
	/* Index of Clothing | REQUIRED | MUST BE UNIQUE TO SLOT | INT */
	index;

	/** Clothing Slot | REQUIRED | @type {ClothedSlots} */
	slot;

	/* Slot whose art folder this item's images live in, when it isn't its own slot | STRING */
	imgSlot;

	/* Lowercase name of clothing | REQUIRED | STRING */
	name;

	/* Capitalized name of clothing | AUTOFILL | STRING */
	name_cap;

	/* Clothing name for variable purpose | REQUIRED | MUST BE UNIQUE TO SLOT | MUST MATCH OTHER OUTFIT PARTS | STRING */
	variable;

	/* Integrity of clothing | INT */
	integrity = 100;

	/* Maximum Integrity of clothing | SHOULD BE THE SAME AS INTEGRITY | INT */
	integrity_max = 100;

	/* */
	reveal;

	/* */
	bustresize;

	/* */
	word;

	/* Does clothing have multiple parts? | AUTOFILL | INT */
	/** @type {0 | 1 | "split" | "broken"} */
	one_piece = 0;

	/* */
	strap;

	/* */
	open;

	/* Tuck position for tops/bottoms ("waist"/"chest"), otherwise unused | INT 0 | STRING */
	/** @type {string|number|undefined} */
	state;

	/* Tuck position for tops/bottoms ("waist"/"chest"), otherwise unused | INT 0 | STRING */
	/** @type {string|number|undefined} */
	state_base;

	/* Tuck position for tops/bottoms ("waist"/"chest"), otherwise unused | INT 0 | STRING */
	/** @type {string|number|undefined} */
	state_top;

	/* Tuck position for tops/bottoms ("waist"/"chest"), otherwise unused | INT 0 | STRING */
	/** @type {string|number|undefined} */
	state_top_base;

	/* */
	plural;

	/* The item's colour: 0 in the clothing catalogue, and the chosen colour on owned clothing items (still 0 if it has no colour choices) | REQUIRED | AUTOFILL */
	/** @type {0 | string} */
	colour = 0;

	/* Filter options | REQUIRED | AUTOFILL | ARRAY */
	colour_options = [];

	/* */
	exposed = 0;

	/* */
	exposed_base = 0;

	/* */
	type;

	/* Clothing set | AUTOFILL | MUST BE UNIQUE TO SLOT | MUST MATCH OTHER OUTFIT PARTS | STRING */
	set;

	/* Gender of the clothing | REQUIRED | STRING */
	gender = "n";

	/* Warmth value of clothing | INT */
	warmth = 0;

	/* Clothing cost | INT */
	cost = 10000;

	/* Clothing description | REQUIRED | STRING */
	description;

	/* */
	shop;

	/* Whether have acc | REQUIRED | INT */
	accessory = 0;

	/* The accessory's colour: 0 in the clothing catalogue, and the chosen colour on owned clothing items (still 0 if it has no accessory colours) | REQUIRED | AUTOFILL */
	/** @type {0 | string} */
	accessory_colour = 0;

	/* Acc filter options | REQUIRED | ARRAY */
	accessory_colour_options = [];

	/* */
	sleeve_img;

	/* */
	breast_img;

	/* Is the clothing cursed? | INT */
	cursed = 0;

	/* Whether the player currently possesses the key or controller for the item | STRING */
	chastityKey;

	/* Who fitted the device or currently holds its key | STRING */
	chastityKeyholder;

	/* Closet location storage, always 0 | REQUIRED | INT */
	location = 0;

	/* */
	iconFile;

	/* */
	accIcon = 0;

	/* */
	mainImage;

	/* */
	notuck;

	/* */
	pregType;

	/* */
	combat;

	/* Whether main image is recolourable | AUTOFILL | INT */
	colour_sidebar;

	/* */
	femininity;

	/* */
	shopGroup;

	/* */
	outfitPrimary;

	/* */
	outfitSecondary;

	/* */
	mask_img;

	/* */
	accessory_colour_combat;

	/* Whether acc is recolourable | AUTOFILL | INT */
	accessory_colour_sidebar;

	/* */
	colour_combat;

	/* */
	formfitting;

	/* The item's pattern: 0 or missing in the clothing catalogue, and the chosen pattern on owned clothing items | AUTOFILL */
	/** @type {0 | string | undefined} */
	pattern;

	/* */
	pattern_options;

	/* */
	pattern_name;

	/* */
	pattern_layer;

	/* */
	accessory_integrity_img;

	/* */
	accessory_layer_under;

	/* */
	altposition;

	/* */
	altdisabled;

	/* */
	breast_combat;

	/* */
	breast_acc_img;

	/* */
	altsleeve;

	/* Allows for a sleeve acc to be rolled alongside the main sleeve sprite with 1. | INT */
	altAccRolled;

	/* The altposition ("none" or "alt") the sleeves can be rolled in. Unset means both. | STRING */
	altsleeveOnlyIn;

	/* */
	has_collar;

	/* */
	pattern_caption;

	/* */
	sleeve_colour;

	/* */
	sleeve_acc_img;

	/* */
	detailIcon;

	/* */
	hoodposition;

	/* */
	breast_pattern;

	/* */
	zIndex;

	/* */
	back_img;

	/* */
	holdPosition;
	/* Path to a single existing image, also used for every arm position on carried items. */
	sharedImage;

	/* */
	back_img_colour;

	/* */
	back_integrity_img;

	/* */
	rearresize;

	/* */
	skirt;

	/* */
	skirt_down;

	/* */
	short;

	/* */
	vagina_exposed;

	/* */
	vagina_exposed_base;

	/* */
	anus_exposed;

	/* */
	anus_exposed_base;

	/* */
	high_img;

	/* */
	back_img_acc;

	/* */
	back_img_acc_colour;

	/* */
	oldVariable;

	/* */
	accImage;

	/* */
	name_simple;

	/* */
	anal_shield;

	/* */
	penis_img;

	/* */
	no_aside;

	/* */
	penis_acc_img;

	/* */
	hideUnderLower;

	/* */
	size;

	/* */
	mask_img_ponytail;

	/* 0 when mask_img is set but the item has no mask-{integrity}.png for its breasts layer | INT */
	breast_mask_img;

	/* */
	head_type;

	/* */
	hood;

	/* Held items are drawn in front of this headwear. Set it if the headwear hides part of a held item | INT */
	coversHandheld;

	/* */
	collared;

	/* */
	leftImage;

	/* */
	rightImage;

	/* */
	coverBackImage;

	/* */
	altDamage;

	/* */
	penisSize;

	constructor(props) {
		/* parses passed object and populates class properties */
		Object.keys(props).forEach(prop => {
			this[prop] = props[prop];
		});

		/* pattern autofill */
		if (this.pattern_options) this.pattern = this.pattern_options.length ? 0 : undefined;

		/* cleans up unused properties */
		Object.keys(this).forEach(key => {
			if (this[key] === undefined) delete this[key];
		});

		/* autofill properties */
		if (this.name && !this.name_cap) this.name_cap = this.name.substring(0, 1).toUpperCase() + this.name.slice(1);
		if (this.slot && this.name && !this.set) this.set = this.outfitPrimary || this.outfitSecondary ? this.variable : this.slot;
		if (!this.one_piece) this.one_piece = this.outfitPrimary || this.outfitSecondary ? 1 : 0;
		if (this.colour_options) this.colour_sidebar = this.colour_options.length ? 1 : 0;
		if (this.accessory_colour_options) this.accessory_colour_sidebar = this.accessory_colour_options.length ? 1 : 0;

		/* slot specific defaults */
		if (this.slot.includes("upper")) {
			this.exposed ??= 0;
			this.exposed_base ??= 0;
			this.state ??= "waist";
			this.state_base ??= "waist";
			this.state_top ??= "chest";
			this.state_top_base ??= "chest";
		}
		if (this.slot.includes("lower")) {
			this.exposed ??= 0;
			this.exposed_base ??= 0;
			this.vagina_exposed ??= 0;
			this.vagina_exposed_base ??= 0;
			this.anus_exposed ??= 0;
			this.anus_exposed_base ??= 0;
			this.state ??= "waist";
			this.state_base ??= "waist";
		}
	}
}

window.ClothesItem = ClothesItem;
