/* globals getChildrenAt childIsBorn */

/* A grown chick the player has said farewell to keeps "tower" as its home in the records, so the nest scenes have to skip it themselves. */
function hawkChildLeftNest(child) {
	return child?.development?.farewell === true || child?.development?.activity === "dismissed";
}
window.hawkChildLeftNest = hawkChildLeftNest;

/* Hatched hawk children still living in the nest. */
function hawkChildrenInNest() {
	return getChildrenAt("tower").filter(child => child.species === "hawk" && childIsBorn(child) && !hawkChildLeftNest(child));
}
window.hawkChildrenInNest = hawkChildrenInNest;
