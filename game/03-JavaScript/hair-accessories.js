// @ts-check

/**
 * Hair accessories the player can recolour in the mirror. The index name should match the variable property of the hairstyle.
 *
 * When the colour is "custom", the filter is stored as a CSS filter string in
 * `V.hairAccessoryColourCustom` — the same mechanism clothes use (a garment's `.colourCustom`
 * string, e.g. "filter: hue-rotate(61deg) saturate(0.6016) brightness(3.08) contrast(1.46)
 * sepia(0)"), used by `getCustomClothesColourCanvasFilter()` for rendering.
 */
const HAIR_ACCESSORY_DEFAULT_COLOURS = ["black", "blue", "brown", "green", "pink", "purple", "red", "tangerine", "teal", "white", "yellow", "custom"];

setup.hairAccessoryTypes = {
	"little doll": {
		name: "little doll ribbons",
		colours: HAIR_ACCESSORY_DEFAULT_COLOURS,
	},
	"magical curls": {
		name: "magical curls ribbons",
		colours: HAIR_ACCESSORY_DEFAULT_COLOURS,
	},
};

/**
 * Whether the given hairstyle has an accessory.
 *
 * @param {string} [hairtype]
 * @returns {boolean}
 */
function hasHairAccessory(hairtype = V.hairtype) {
	return !!setup.hairAccessoryTypes[hairtype];
}

DefineMacro("hasHairAccessory", hasHairAccessory);
window.hasHairAccessory = hasHairAccessory;

/**
 * Validates and assigns the hair accessory (ribbon) colour.
 *
 * @param {string} colour
 * @returns {boolean} whether the colour was applied
 */
function setHairAccessoryColour(colour) {
	if (!Object.values(setup.hairAccessoryTypes).some(a => a.colours.includes(colour))) return false;

	V.hairAccessoryColour = colour;
	return true;
}

DefineMacro("setHairAccessoryColour", setHairAccessoryColour);
window.setHairAccessoryColour = setHairAccessoryColour;

/**
 * Live iro.js colour picker instance; reassigned on every picker render.
 */
let hairAccessoryColourPicker;

/**
 * Applies the accessory colour picker's filter string (shop-format parameters).
 *
 * @param {number} hue 0..360
 * @param {number} saturation 0..4
 * @param {number} brightness 0..4
 * @param {number} [contrast]
 */
function applyHairAccessoryCustomColour(hue, saturation, brightness, contrast = 1.46) {
	V.hairAccessoryColourCustom = customColour(Math.round(hue), saturation, brightness, contrast, 0);
}
window.applyHairAccessoryCustomColour = applyHairAccessoryCustomColour;

/**
 * Syncs the dropdown selection to T.hairAccessoryPresetChoice and toggles the delete button's disabled class.
 */
function refreshHairAccessoryPresetRowState() {
	const select = $("#hairAccessoryPresetSelect");
	const choice = T.hairAccessoryPresetChoice;
	select.val(V.customColors.presets[choice] ? choice : "---");
	$("#hairAccessoryPresetRowContainer").find(".delete-preset").toggleClass("disabled", !V.customColors.presets[choice]);
}
window.refreshHairAccessoryPresetRowState = refreshHairAccessoryPresetRowState;

/**
 * Re-populates the preset dropdown.
 */
function rebuildPresetOptions() {
	const select = $("#hairAccessoryPresetSelect");
	select.empty();
	const options = getColourPresetOptions();
	for (const [label, name] of Object.entries(options)) {
		$(`<option value="${name}">${label}</option>`).appendTo(select);
	}
	refreshHairAccessoryPresetRowState();
}
window.rebuildPresetOptions = rebuildPresetOptions;

/**
 * Moves the picker sliders to the accessory's current custom filter.
 */
function setHairAccessoryColourPickerToCurrentCustomColour() {
	const saved = parseCSSFilter(V.hairAccessoryColourCustom);
	// Inverse saturation conversion matching the shop's.
	const saturation = (((+saved[2] / 32) * 100) / 4) * 100;
	const hsv = rgbToHsv(getCustomColourRGB(+saved[1], +saved[2], +saved[3], +saved[4], +saved[5]));
	hairAccessoryColourPicker.color.hue = hsv.h;
	hairAccessoryColourPicker.color.saturation = saturation;
	hairAccessoryColourPicker.color.value = hsv.v;
}
window.setHairAccessoryColourPickerToCurrentCustomColour = setHairAccessoryColourPickerToCurrentCustomColour;

/**
 * Refreshes the mirror hair mannequin grid.
 *
 * ToDo: mirror refactor so mannequins don't need to be redrawn in full. As well as refactoring usage of <<replace>>.
 */
function refreshHairGridAccessoryColour() {
	wikifier("hairGridRefresh");
}
window.refreshHairGridAccessoryColour = refreshHairGridAccessoryColour;

/**
 * Applies accessory picker changes.
 */
function applyWornHairstyleAccessoryRefresh() {
	if (hasHairAccessory() && V.hairAccessoryColour === "custom") setHairAccessoryColourPickerToCurrentCustomColour();
	wikifier("hairAccessoryPickerRefresh");
	refreshHairGridAccessoryColour();
}
window.applyWornHairstyleAccessoryRefresh = applyWornHairstyleAccessoryRefresh;

/**
 * Creates the colour picker for the hair accessory custom colour. Uses the same preset custom colours as clothes.
 *
 * ToDo: Should be refactored in the future.
 *
 * @returns {HTMLElement} container element to append into the page
 */
function createHairAccessoryColourPicker() {
	const container = document.createElement("label");
	hairAccessoryColourPicker = new iro.ColorPicker(container, {
		width: adaptSliderWidth(),
		layout: [
			{ component: iro.ui.Slider, options: { sliderType: "hue" } },
			{ component: iro.ui.Slider, options: { sliderType: "saturation" } },
			{ component: iro.ui.Slider, options: { sliderType: "value" } },
		],
	});

	setHairAccessoryColourPickerToCurrentCustomColour();

	hairAccessoryColourPicker.on(["color:init", "color:change"], function (colour) {
		const brightness = (colour.hsl.l * 4) / 100;
		const saturation = (((colour.saturation * 32) / 100) * 4) / 100;
		applyHairAccessoryCustomColour(colour.hue, saturation, brightness);
		wikifier("updatesidebarimg");
	});
	hairAccessoryColourPicker.on("input:end", refreshHairGridAccessoryColour);
	return container;
}
window.createHairAccessoryColourPicker = createHairAccessoryColourPicker;

/**
 * Saves the current accessory custom colour as a preset.
 *
 * @returns {string | null} the new preset's name, or null if nothing was saved
 */
function saveHairAccessoryColourPreset() {
	let name = prompt("새로운 색상 프리셋 이름을 입력하십시오", "새 프리셋");
	while (name === "") {
		name = prompt("이름은 비워 둘 수 없습니다. 새로운 색상 프리셋 이름을 입력하십시오", "새 프리셋");
	}

	if (name === null) return null;

	if (name in V.customColors.presets) {
		alert("'" + name + "' 프리셋이 이미 존재합니다!");
		return null;
	}

	const saved = parseCSSFilter(V.hairAccessoryColourCustom);
	V.customColors.presets[name] = {
		ver: 3,
		color: +saved[1],
		value: hairAccessoryColourPicker.color.value,
		brightness: +saved[3],
		saturation: +saved[2],
		contrast: +saved[4],
	};
	return name;
}
window.saveHairAccessoryColourPreset = saveHairAccessoryColourPreset;

/**
 * Loads the named preset into the accessory's custom colour and moves the picker settings to it.
 *
 * @param {string} name preset name
 */
function loadHairAccessoryColourPreset(name) {
	const preset = V.customColors.presets[name];
	T.hairAccessoryPresetChoice = name;
	setHairAccessoryColour("custom");

	hairAccessoryColourPicker.color.hue = preset.color;
	hairAccessoryColourPicker.color.saturation = (((preset.saturation / 32) * 100) / 4) * 100;
	hairAccessoryColourPicker.color.value = preset.value;
	refreshHairAccessoryPresetRowState();
	refreshHairGridAccessoryColour();
}
window.loadHairAccessoryColourPreset = loadHairAccessoryColourPreset;

/**
 * Bind dropdown selection changed and Save/delete/import/export click events.
 *
 * These bindings are hacky as is the existing implementation of the buttons.
 * ToDo: refactor (probably in conjunction with better colourpicker and colour handling)
 */
function attachHairAccessoryPresetHooks() {
	$(document)
		.off("change.hairAccessoryPresets", "#hairAccessoryPresetSelect")
		.on("change.hairAccessoryPresets", "#hairAccessoryPresetSelect", function () {
			const selected = $(this).val();
			if (selected !== "---" && V.customColors.presets[selected]) {
				loadHairAccessoryColourPreset(selected);
			} else {
				T.hairAccessoryPresetChoice = undefined;
				refreshHairAccessoryPresetRowState();
			}
		});
}
window.attachHairAccessoryPresetHooks = attachHairAccessoryPresetHooks;

/** Adapted from importCustomColour() */
function importHairAccessoryColourPreset() {
	const customCode = prompt("커스텀 코드를 입력하십시오", "");
	if (customCode != null) {
		let color;
		try {
			color = JSON.parse(window.atob(customCode));
		} catch (e) {
			document.getElementById("export-custom-colour-box").outerHTML = `
			<div id="export-custom-colour-box">
				<span class="export-custom-colour-error">잘못된 문자열입니다. 앞뒤 공백 없이 정확하게 복사했는지 확인하십시오.</span>
			</div>`;
			return;
		}
		const colourProperties = Object.getOwnPropertyNames(color);

		if (colourProperties.sort().join(",") === ["color", "saturation", "value", "brightness", "contrast"].sort().join(",")) {
			hairAccessoryColourPicker.color.hue = color.color;
			hairAccessoryColourPicker.color.saturation = (((color.saturation / 32) * 100) / 4) * 100;
			hairAccessoryColourPicker.color.value = color.value;

			document.getElementById("export-custom-colour-box").outerHTML = `
			<div id="export-custom-colour-box">
				<span class="export-custom-colour-alert">가져오기 완료.</span>
			</div>`;
			window.setTimeout(() => {
				if (document.getElementById("export-custom-colour-box")) document.getElementById("export-custom-colour-box").classList.add("successfully-exported");
			}, 100);
			wikifier("updatesidebarimg");
			refreshHairGridAccessoryColour();
		} else {
			document.getElementById("export-custom-colour-box").outerHTML = `
			<div id="export-custom-colour-box">
				<span class="export-custom-colour-error">잘못된 코드입니다.</span>
			</div>`;
		}
	}
}
window.importHairAccessoryColourPreset = importHairAccessoryColourPreset;

/** Adapted from exportCustomColour() */
function exportHairAccessoryColourPreset() {
	const saved = parseCSSFilter(V.hairAccessoryColourCustom);
	const obj = {
		color: +saved[1],
		saturation: +saved[2],
		value: hairAccessoryColourPicker.color.value,
		brightness: +saved[3],
		contrast: +saved[4],
	};

	navigator.clipboard.writeText(window.btoa(JSON.stringify(obj)));
	document.getElementById("export-custom-colour-box").outerHTML = `
	<div id="export-custom-colour-box">
		<span class="export-custom-colour-alert">클립보드에 복사되었습니다.</span>
	</div>`;
	window.setTimeout(() => {
		if (document.getElementById("export-custom-colour-box")) document.getElementById("export-custom-colour-box").classList.add("successfully-exported");
	}, 100);
}
window.exportHairAccessoryColourPreset = exportHairAccessoryColourPreset;

Macro.add("hairAccessoryCustomColourPicker", {
	handler() {
		const resp = createHairAccessoryColourPicker();
		this.output.append(resp.children[0]);
	},
});
