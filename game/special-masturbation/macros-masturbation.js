function getToyName(index, capitalise = false) {
	const toy = T.playerToys[index];
	if (toy == null) {
		let msg = "Could not find the player's toy name.";
		if (index === "none") msg = "An attempt to access a toy with the wrong hand was made.";
		Errors.report(msg, { index });
		return "장난감 오리";
	}
	const name = capitalise ? toy.namecap : toy.name;
	return toy.colour ? setup.colourName(toy.colour) + " " + name : name;
}
window.getToyName = getToyName;
DefineMacroS("toyName", getToyName);

// May require updating when new masturbation scenes are added
function skipToOrgasm(modifiers = "") {
	if (T.noMasturbationOutput) return;
	V.orgasmCum = 0;
	const startArousal = V.arousal;
	let count = 0;
	T.noMasturbationOutput = true;
	do {
		count++;
		if (V.earSlime.forcedMasturbation && !V.hypnosis_traits.silence) masturbationSlimeControl();
		masturbationEffects();
		masturbationActions();
		if (modifiers.includes("timer")) V.timer -= 1;
		V.orgasmdown -= 1; // orgasmdown isn't decreased otherwise since <<effects>> isn't called. Many post-masturbation scenes use it.
		if (V.orgasmdown < 0) V.femaleclimax = 0;

		// Other scene modifiers
		if (modifiers) {
			if (modifiers.includes("arousal50")) wikifier("arousal", 50, "genitals");
			if (modifiers.includes("arousal100")) wikifier("arousal", 100, "genitals");
			if (modifiers.includes("robinWatching")) masturbationRobinWatching();
			if (modifiers.includes("edenPush") && masturbationEdenPush()) break;
			if (modifiers.includes("whitneySeat")) wikifier("npcincr", "Whitney", "lust", 1);
			if (modifiers.includes("robinSeat")) wikifier("npcincr", "Robin", "lust", 1);
			if (modifiers.includes("kylarSeat") && V.orgasmdown >= 1) wikifier("npcincr", "Kylar", "lust", 5);
			if (modifiers.includes("officePhase")) V.masturbationPhase++;
			if (modifiers.includes("detentionPaddle")) masturbationDetentionPaddle();
			if (modifiers.includes("privateShow")) masturbationPrivateShow();
			if (modifiers.includes("studentAudience")) masturbationAudienceSkip("student");
			if (modifiers.includes("audience")) masturbationAudienceSkip();
			if (modifiers.includes("stallInterrupt")) masturbationStallInterrupt();
		}
	} while (
		count < 100 &&
		(V.arousal > startArousal || count <= 6) &&
		V.pleasure < V.pleasuremax &&
		(V.timer > 0 || !modifiers.includes("timer")) &&
		(V.phase <= 1 || !modifiers.includes("stallInterrupt"))
	);
}
DefineMacroS("skipToOrgasm", skipToOrgasm);

function masturbationStallInterrupt() {
	if (
		V.attractiveness / 6 + (V.fame.business * 2) / 6 + (currentSkillValue("tending") * 4) / 6 + V.masturbationorgasm * V.daily.stall_lewdity * 4000 >=
		random(1, 300000)
	) {
		V.phase += 2;
	}
}
DefineMacroS("masturbationStallInterrupt", masturbationStallInterrupt);

function masturbationRobinWatching() {
	if (V.daily.robin.walkedInOnPcMasturbating) {
		if (V.timer > 0) V.timer -= 1;
	} else if (
		C.npc.Robin.init === 1 &&
		!V.daily.robin.walkedInOnPcMasturbating &&
		random(0, 100) >= 91 &&
		getRobinLocation() === "orphanage" &&
		C.npc.Robin.lust >= 2 &&
		C.npc.Robin.love >= 50 &&
		C.npc.Robin.trauma < 20
	) {
		V.daily.robin.walkedInOnPcMasturbating = true;
		if ((V.robin.romance || V.robinsexfriend) && C.npc.Robin.lust >= 30 && C.npc.Robin.love >= 80) {
			V.timer = 20;
			V.robin.sex.watchingPcMasturbate = true;
			V.robin.sex.pcOrgasmsWhileWatched = 0;
			V.robin.sex.timesWatchedPcMasturbate = (V.robin.sex.timesWatchedPcMasturbate || 0) + 1;
		} else if (V.worn.over_lower.vagina_exposed >= 1 && V.worn.lower.vagina_exposed >= 1 && V.worn.under_lower.vagina_exposed >= 1) {
			wikifier("arousal", 500);
			wikifier("npcincr", "Robin", "lust", 2);
		} else {
			wikifier("arousal", 200);
			wikifier("npcincr", "Robin", "lust", 1);
		}
	}
}

function masturbationEdenPush() {
	if ((!V.edenpush && dangerEvent() && (between(Time.hour, 6, 11) || Time.hour > 14)) || V.edenpush === 2) {
		V.edenpush = 2;
		return true;
	}

	return false;
}
window.masturbationEdenPush = masturbationEdenPush;

function masturbationDetentionPaddle() {
	if (V.orgasmdown >= 1) {
		// Do nothing
	} else if (random(1, 2) === 1) {
		wikifier("arousal", 100, "genitals");
	} else {
		wikifier("arousal", 100);
	}
}

function masturbationPrivateShow() {
	if (random(1, 5) === 1) {
		wikifier("arousal", 100, "genitals");
		Fame.exhibitionism(2);
	} else {
		wikifier("arousal", 100);
	}
}

function masturbationAudienceCalc() {
	// this function calculates the odds that someone will join the audience watching the PC masturbate
	// when it returns true, masturbationAudienceIncrement should be called
	// (this is a really weird implementation and we should fix it eventually)
	// generally, this only happens when the PC cannot stop masturbating after being caught, such as when compelled to do so by the ear slime
	// there will be no audience until at least 2 orgasms have occurred
	// each orgasm and audience member increases the chance of attracting another audience member
	return 2 * V.orgasmcurrent + V.masturbationAudience > random(2, 100);
}
window.masturbationAudienceCalc = masturbationAudienceCalc;

function masturbationAudienceIncrement(type) {
	V.masturbationAudience++;
	const generateType = type === "student" ? "generatey" : "generate";
	if (V.masturbationAudience <= 6) wikifier(generateType + V.masturbationAudience);
}
DefineMacro("masturbationAudienceIncrement", masturbationAudienceIncrement);

function masturbationAudienceSkip(type) {
	if (masturbationAudienceCalc()) masturbationAudienceIncrement(type);
}
