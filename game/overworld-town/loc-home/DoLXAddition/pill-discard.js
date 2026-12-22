/**
 * Opens the page that asks how many of a medicine to flush or throw away.
 *
 * @param {string} itemName name of the medicine in setup.pills
 */
function onPillDiscardClick(itemName) {
	V.pillDiscard = itemName;
	Engine.play("PillCollectionDiscard");
}
window.onPillDiscardClick = onPillDiscardClick;
