/* global paramError */

/*
	Always use these fame functions rather than modifying the $fame var directly. Always use the specific fame functions / widgets rather than the generic Fame.change() function if you know what kind of fame you need to change.
*/

/**
 * If the PC can be recognised, meaning their face isn't covered or masked and they aren't at a gloryhole.
 *
 * @returns {boolean}
 */
function playerRecognisable() {
	return V.face !== "covered" && !V.worn.face.type.includes("mask") && !V.gloryhole;
}

/**
 * @param {FameTypes} fameType
 * @param {boolean} [force]
 * @returns {number}
 */
function fameMaskFactor(fameType, force) {
	if (force || (V.face !== "covered" && !V.worn.face.type.includes("mask"))) return 1;
	if (V.fame[fameType] >= 1000) return 1;
	if (V.fame[fameType] >= 500) return 0.5;
	return 0;
}

/**
 * @param {FameTypes} fameType
 * @param {number} threat
 * @param {number} historic
 */
function fameBlackmail(fameType, threat, historic) {
	const blackmail = V.xchange?.blackmail;
	if (!blackmail?.penaltyThreat) return;
	if (!blackmail.hasMaterial && blackmail.penaltyThreat[fameType] + threat >= 100) Wikifier.wikifyEval(`<<blackmail-newmaterial "${fameType}">>`);
	blackmail.penaltyThreat[fameType] = Math.min(1000, blackmail.penaltyThreat[fameType] + threat);
	blackmail.historicFame[fameType] += historic;
}

/**
 * @param {FameTypes} fameType
 * @param {number} gain
 * @returns {number}
 */
function fameAmcGain(fameType, gain) {
	const multiplier = V.AMCTraits?.[fameType + "Fame"] ?? 1;
	return V.fame[fameType] >= 2000 && V.AMCTraits?.halfGain === 1 ? gain / multiplier : gain;
}

/**
 * @param {any} tagOrForce
 * @param {any} force
 * @returns {{tag: string|undefined, force: boolean}}
 */
function fameArgs(tagOrForce, force) {
	return typeof tagOrForce === "string" ? { tag: tagOrForce, force: !!force } : { tag: undefined, force: !!tagOrForce };
}

/**
 * Changes exhibitionism fame, unless the PC can't be recognised or they're alone with an NNPC who won't gossip.
 * Used when people catch the PC exposed or being lewd, such as flashing people or orgasming in public.
 *
 * @param {number} amount
 * @param tagOrForce
 * @param {boolean} [force] Forces the change regardless of the normal guards
 */
function fameExhibitionism(amount, tagOrForce, force) {
	if (V.statFreeze) return;
	if (!Number.isFinite(amount)) paramError("Fame.exhibitionism", "amount", amount, "Expected a number.");
	const args = fameArgs(tagOrForce, force);
	if (amount !== 0) {
		if ((!V.gloryhole && !(V.npc.length === 1 && ["Eden", "Robin", "Kylar", "Sydney", "Gwylan", "Morgan"].includes(V.npc[0]))) || args.force) {
			const maskFactor = fameMaskFactor("exhibitionism", args.force);
			if (maskFactor > 0) {
				const mod = maskFactor * (V.backgroundTraits?.includes("exhibitionist") ? 0.25 : 1);
				V.fame.exhibitionism = Math.clamp(V.fame.exhibitionism + amount * mod, 0, 2000);
				fameBlackmail("exhibitionism", amount * mod, amount * 0.5 * mod);
			}
		}
	}
}
DefineMacro("fameexhibitionism", fameExhibitionism);
window.playerRecognisable = playerRecognisable;

/**
 * Changes prostitution fame, unless the PC can't be recognised.
 * Used when the PC sells sex, such as at the brothel.
 *
 * @param {number} amount
 * @param tagOrForce
 * @param {boolean} [force] Forces the change regardless of the normal guards
 */
function fameProstitution(amount, tagOrForce, force) {
	if (V.statFreeze) return;
	if (!Number.isFinite(amount)) paramError("Fame.prostitution", "amount", amount, "Expected a number.");
	const args = fameArgs(tagOrForce, force);
	if (amount !== 0) {
		if (!V.gloryhole || args.force) {
			const maskFactor = fameMaskFactor("prostitution", args.force);
			if (maskFactor > 0) {
				V.fame.prostitution = Math.clamp(V.fame.prostitution + amount * maskFactor * 2, 0, 2000);
				fameBlackmail("prostitution", amount * 2 * maskFactor, amount * maskFactor);
			}
		}
	}
}
DefineMacro("fameprostitution", fameProstitution);

/**
 * Changes bestiality fame, unless the PC can't be recognised.
 * Used when having sex with animals or monsters.
 *
 * @param {number} amount
 * @param tagOrForce
 * @param {boolean} [force] Forces the change regardless of the normal guards
 */
function fameBestiality(amount, tagOrForce, force) {
	if (V.statFreeze) return;
	if (!Number.isFinite(amount)) paramError("Fame.bestiality", "amount", amount, "Expected a number.");
	const args = fameArgs(tagOrForce, force);
	if (amount !== 0) {
		if (!V.gloryhole || args.force) {
			const maskFactor = fameMaskFactor("bestiality", args.force);
			if (maskFactor > 0) {
				V.fame.bestiality = Math.clamp(V.fame.bestiality + amount * maskFactor * 2, 0, 2000);
				fameBlackmail("bestiality", amount * 2 * maskFactor, amount * maskFactor);
			}
		}
	}
}
DefineMacro("famebestiality", fameBestiality);

/**
 * Changes rape fame, unless the PC can't be recognised or they're alone with an NNPC who won't gossip.
 * Used when having non-consensual sex in public.
 *
 * @param {number} amount
 * @param tagOrForce
 * @param {boolean} [force] Forces the change regardless of the normal guards
 */
function fameRape(amount, tagOrForce, force) {
	if (V.statFreeze) return;
	if (!Number.isFinite(amount)) paramError("Fame.rape", "amount", amount, "Expected a number.");
	const args = fameArgs(tagOrForce, force);
	if (amount !== 0) {
		if ((!V.gloryhole && !(V.npc.length === 1 && ["Eden", "Robin", "Kylar", "Sydney", "Gwylan", "Morgan"].includes(V.npc[0]))) || args.force) {
			const maskFactor = fameMaskFactor("rape", args.force);
			if (maskFactor > 0) {
				V.fame.rape = Math.clamp(V.fame.rape + amount * maskFactor * 2, 0, 2000);
				fameBlackmail("rape", amount * 2 * maskFactor, amount * maskFactor);
			}
		}
	}
}
DefineMacro("famerape", fameRape);

/**
 * Changes sex fame, unless the PC can't be recognised or they're alone with an NNPC who won't gossip.
 * Used when having consensual sex in public.
 *
 * @param {number} amount
 * @param tagOrForce
 * @param {boolean} [force] Forces the change regardless of the normal guards
 */
function fameSex(amount, tagOrForce, force) {
	if (V.statFreeze) return;
	if (!Number.isFinite(amount)) paramError("Fame.sex", "amount", amount, "Expected a number.");
	const args = fameArgs(tagOrForce, force);
	if (amount !== 0) {
		if ((!V.gloryhole && !(V.npc.length === 1 && ["Eden", "Robin", "Sydney", "Gwylan", "Morgan", "Bailey"].includes(V.npc[0]))) || args.force) {
			const maskFactor = fameMaskFactor("sex", args.force);
			if (maskFactor > 0) {
				V.fame.sex = Math.clamp(V.fame.sex + amount * maskFactor * 2, 0, 2000);
				fameBlackmail("sex", amount * 2 * maskFactor, amount * maskFactor);
			}
		}
	}
}
DefineMacro("famesex", fameSex);

/**
 * Changes pregnancy fame, unless the PC can't be recognised or their belly isn't visible.
 * Used when npcs comment on the PC's pregnancy, or when the PC gives birth.
 *
 * @param {number} amount
 * @param tagOrForce
 * @param {boolean} [force] Forces the change regardless of the normal guards
 */
function famePregnancy(amount, tagOrForce, force) {
	if (V.statFreeze) return;
	if (!Number.isFinite(amount)) paramError("Fame.pregnancy", "amount", amount, "Expected a number.");
	const args = fameArgs(tagOrForce, force);
	if (amount !== 0 && (playerBellyVisible() || args.force)) {
		if (!V.gloryhole || args.force) {
			const maskFactor = fameMaskFactor("pregnancy", args.force);
			if (maskFactor > 0) {
				V.fame.pregnancy += fameAmcGain("pregnancy", amount * maskFactor);
				V.fame.pregnancy = Math.clamp(V.fame.pregnancy, 0, Math.clamp(playerNormalPregnancyTotal() + 1, 1, 8) * 250 * (V.AMCTraits?.pregnancyFame ?? 1));
			}
		}
	}
}
DefineMacro("famepregnancy", famePregnancy);

/**
 * Changes impreg fame, unless the PC can't be recognised.
 * Used when word gets out that the PC has fathered children, such as a classmate confronting them about it.
 *
 * @param {number} amount
 * @param tagOrForce
 * @param {boolean} [force] Forces the change regardless of the normal guards
 */
function fameImpreg(amount, tagOrForce, force) {
	if (V.statFreeze) return;
	if (!Number.isFinite(amount)) paramError("Fame.impreg", "amount", amount, "Expected a number.");
	const args = fameArgs(tagOrForce, force);
	if (amount !== 0) {
		if (!V.gloryhole || args.force) {
			const maskFactor = fameMaskFactor("impreg", args.force);
			if (maskFactor > 0) {
				V.fame.impreg += fameAmcGain("impreg", amount * maskFactor);
				V.fame.impreg = Math.clamp(V.fame.impreg, 0, 2000 * (V.AMCTraits?.impregFame ?? 1));
			}
		}
	}
}
DefineMacro("fameimpreg", fameImpreg);

/**
 * Changes good fame, unless the PC can't be recognised.
 * Used when the PC does good deeds, such as helping at the soup kitchen.
 *
 * @param {number} amount
 * @param tagOrForce
 * @param {boolean} [force] Forces the change regardless of the normal guards
 */
function fameGood(amount, tagOrForce, force) {
	if (V.statFreeze) return;
	if (!Number.isFinite(amount)) paramError("Fame.good", "amount", amount, "Expected a number.");
	const args = fameArgs(tagOrForce, force);
	if (amount !== 0) {
		if (!V.gloryhole || args.force) {
			const maskFactor = fameMaskFactor("good", args.force);
			if (maskFactor > 0) {
				const mod = maskFactor * (V.backgroundTraits?.includes("nerd") ? 2 : 1);
				V.fame.good += fameAmcGain("good", amount * mod * 2);
				V.fame.good = Math.clamp(V.fame.good, 0, 2000 * (V.AMCTraits?.goodFame ?? 1));
			}
		}
	}
}
DefineMacro("famegood", fameGood);

/**
 * Changes business fame, unless the PC can't be recognised.
 * Used when the PC promotes a business, such as the cafe.
 *
 * @param {number} amount
 * @param tagOrForce
 * @param {boolean} [force] Forces the change regardless of the normal guards
 */
function fameBusiness(amount, tagOrForce, force) {
	if (V.statFreeze) return;
	if (!Number.isFinite(amount)) paramError("Fame.business", "amount", amount, "Expected a number.");
	const args = fameArgs(tagOrForce, force);
	if (amount !== 0) {
		if (!V.gloryhole || args.force) {
			const maskFactor = fameMaskFactor("business", args.force);
			if (maskFactor > 0) {
				const mod = maskFactor * (V.backgroundTraits?.includes("nerd") ? 2 : 1);
				V.fame.business += fameAmcGain("business", amount * mod * 2);
				V.fame.business = Math.clamp(V.fame.business, 0, 2000 * (V.AMCTraits?.businessFame ?? 1));
			}
		}
	}
}
DefineMacro("famebusiness", fameBusiness);

/**
 * Changes scrap fame, unless the PC can't be recognised.
 * Used when the PC fights back against an attacker.
 *
 * @param {number} amount
 * @param tagOrForce
 * @param {boolean} [force] Forces the change regardless of the normal guards
 */
function fameScrap(amount, tagOrForce, force) {
	if (V.statFreeze) return;
	if (!Number.isFinite(amount)) paramError("Fame.scrap", "amount", amount, "Expected a number.");
	const args = fameArgs(tagOrForce, force);
	if (amount !== 0) {
		if (!V.gloryhole || args.force) {
			const maskFactor = fameMaskFactor("scrap", args.force);
			if (maskFactor > 0) {
				const mod = maskFactor * (V.backgroundTraits?.includes("nerd") ? 2 : 1);
				const cap = args.tag === "colosseum" ? 4000 : Math.min(4000, Math.max(2000, V.fame.scrap));
				V.fame.scrap += fameAmcGain("scrap", amount * mod * 2);
				V.fame.scrap = Math.clamp(V.fame.scrap, 0, cap);
			}
		}
	}
}
DefineMacro("famescrap", fameScrap);

/**
 * Changes social fame, unless the PC can't be recognised.
 * Used when the PC mingles with the elite, such as at Avery's events.
 *
 * @param {number} amount
 * @param tagOrForce
 * @param {boolean} [force] Forces the change regardless of the normal guards
 */
function fameSocial(amount, tagOrForce, force) {
	if (V.statFreeze) return;
	if (!Number.isFinite(amount)) paramError("Fame.social", "amount", amount, "Expected a number.");
	const args = fameArgs(tagOrForce, force);
	if (amount !== 0) {
		if (!V.gloryhole || args.force) {
			const maskFactor = fameMaskFactor("social", args.force);
			if (maskFactor > 0) {
				const mod = maskFactor * (V.backgroundTraits?.includes("nerd") ? 2 : 1);
				V.fame.social += fameAmcGain("social", amount * mod * 2);
				V.fame.social = Math.clamp(V.fame.social, 0, 2000 * (V.AMCTraits?.socialFame ?? 1));
			}
		}
	}
}
DefineMacro("famesocial", fameSocial);

/**
 * Changes model fame, unless the PC can't be recognised.
 * Used when the PC models, such as at the photography studio.
 *
 * @param {number} amount
 * @param tagOrForce
 * @param {boolean} [force] Forces the change regardless of the normal guards
 */
function fameModel(amount, tagOrForce, force) {
	if (V.statFreeze) return;
	if (!Number.isFinite(amount)) paramError("Fame.model", "amount", amount, "Expected a number.");
	const args = fameArgs(tagOrForce, force);
	if (amount !== 0) {
		if (!V.gloryhole || args.force) {
			const maskFactor = fameMaskFactor("model", args.force);
			if (maskFactor > 0) {
				const mod = maskFactor * (V.backgroundTraits?.includes("nerd") ? 2 : 1);
				V.fame.model += fameAmcGain("model", amount * mod * 2);
				V.fame.model = Math.clamp(V.fame.model, 0, 2000 * (V.AMCTraits?.modelFame ?? 1));
			}
		}
	}
}
DefineMacro("famemodel", fameModel);

/**
 * Changes the input fameType's fame. Always use the specific fame functions / widgets if you know what kind of fame is being modified.
 *
 * @param {FameTypes} fameType
 * @param {number} amount
 * @param {boolean} [force] Forces the change regardless of the normal guards
 */
function changeFame(fameType, amount, force) {
	if (typeof fameType === "number") {
		if (V.statFreeze) return;
		const gain = fameType;
		for (const type of [amount, force, ...Array.from(arguments).slice(3)].filter(type => typeof type === "string")) {
			V.fame[type] = type === "scrap" ? Math.min(V.fame.scrap + gain * 2, Math.max(2000, V.fame.scrap)) : V.fame[type] + gain * 2;
		}
		Wikifier.wikifyEval("<<fameclamp>>");
		return;
	}
	switch (fameType) {
		case "exhibitionism":
			fameExhibitionism(amount, force);
			break;
		case "prostitution":
			fameProstitution(amount, force);
			break;
		case "bestiality":
			fameBestiality(amount, force);
			break;
		case "rape":
			fameRape(amount, force);
			break;
		case "sex":
			fameSex(amount, force);
			break;
		case "pregnancy":
			famePregnancy(amount, force);
			break;
		case "impreg":
			fameImpreg(amount, force);
			break;
		case "good":
			fameGood(amount, force);
			break;
		case "business":
			fameBusiness(amount, force);
			break;
		case "scrap":
			fameScrap(amount, force);
			break;
		case "social":
			fameSocial(amount, force);
			break;
		case "model":
			fameModel(amount, force);
			break;
		default:
			throw new Error(`Fame.change: unexpected fameType "${fameType}"`);
	}
}
DefineMacro("fame", changeFame);

/**
 * Returns the total of all of the PC's fame.
 *
 * @returns {number}
 */
function fameTotal() {
	let result = 0;
	for (const key in V.fame) {
		result += V.fame[key];
	}
	return result;
}

/**
 * Returns the total of the input fame types.
 *
 * @param {...FameTypes} fameTypes
 * @returns {number}
 */
function fameSum(...fameTypes) {
	let result = 0;
	fameTypes.forEach(fameType => (result += V.fame[fameType]));
	return result;
}

function fameExact(fameType, amount) {
	V.fame[fameType] += amount;
}

const Fame = {
	exhibitionism: fameExhibitionism,
	prostitution: fameProstitution,
	bestiality: fameBestiality,
	rape: fameRape,
	sex: fameSex,
	pregnancy: famePregnancy,
	impreg: fameImpreg,
	good: fameGood,
	business: fameBusiness,
	scrap: fameScrap,
	social: fameSocial,
	model: fameModel,
	change: changeFame,
	exact: fameExact,
	total: fameTotal,
	sum: fameSum,
};
window.Fame = Fame;
