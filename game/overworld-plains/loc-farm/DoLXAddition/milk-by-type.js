/* globals beastMaleChanceForType */

/* Alex's herd is only a count ($alexFarm.workday.cattleNeed). To let the player milk the cows or the bulls on their own,
   $alexFarm.workday.cattle_split tracks how many of each still need milking, and "next" is the sex of the animal at the head of the line.
   Called each time the milking options are shown. Returns the gender to generate the head of the line with. */
function farmCattleSplitSync() {
	const work = V.alexFarm.workday;
	const need = Math.max(work.cattleNeed || 0, 0);
	if (!work.cattle_split) work.cattle_split = { cows: 0, bulls: 0, next: null };
	const split = work.cattle_split;
	let change = need - (split.cows + split.bulls);
	// More cattle need milking (a new day, or later in the day): each one is a bull at the game's male chance for cattle.
	while (change > 0) {
		if (random(1, 100) <= beastMaleChanceForType("cow")) split.bulls++;
		else split.cows++;
		change--;
	}
	// Milking a single animal takes the one at the head of the line.
	if (change === -1 && split.next && split[split.next] > 0) {
		split[split.next]--;
		change = 0;
	}
	// Anything else (the machine, Alex, or milking them all) takes a random mix.
	while (change < 0) {
		if (random(1, split.cows + split.bulls) <= split.bulls) split.bulls--;
		else split.cows--;
		change++;
	}
	const left = split.cows + split.bulls;
	split.next = left > 0 ? (random(1, left) <= split.bulls ? "bulls" : "cows") : null;
	return split.next === "bulls" ? "m" : split.next === "cows" ? "f" : undefined;
}
window.farmCattleSplitSync = farmCattleSplitSync;
