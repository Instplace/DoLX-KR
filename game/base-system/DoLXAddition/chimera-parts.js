/**
 * Removes the kitsune, okami and seraphim parts once the angel or animal transformation behind them is lost.
 * Uses the same rule as the mirror: a transformation counts while it is full, or while its unlock flag is set after a genome dump.
 */
function clearLostChimeraParts() {
	const angel = V.angel >= 6 || V.angeltf === 1;
	const kept = {
		kitsune: angel && (V.fox >= 6 || V.foxtf === 1),
		okami: angel && (V.wolfgirl >= 6 || V.wolftf === 1),
		seraphim: angel && (V.harpy >= 6 || V.harpytf === 1),
	};
	for (const name of Object.keys(kept)) {
		if (kept[name]) continue;
		for (const part of Object.keys(V.transformationParts[name] ?? {})) {
			V.transformationParts[name][part] = "disabled";
		}
	}
}
window.clearLostChimeraParts = clearLostChimeraParts;
