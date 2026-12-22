Weather.Renderer.Layers.add({
	name: "fireworks",
	animation: { updateRate: 33 },
	zIndex: 8,
	blur: null,
	effects: [
		{
			effect: "fireworks",
			drawCondition() {
				return !this.renderInstance.sidebarSkyDisabled && ((V.debug && V.debugFireworks) || V.quietus?.fireworks);
			},
			compositeOperation: "lighter",
			params: {},
		},
	],
});

Weather.Renderer.Layers.add({
	name: "bannerFireworks",
	animation: { updateRate: 33 },
	zIndex: 8,
	blur: null,
	effects: [
		{
			effect: "fireworks",
			drawCondition() {
				return (Time.month === 12 && (Time.monthDay === 25 || Time.monthDay === 31)) || (Time.month === 1 && Time.monthDay === 1);
			},
			compositeOperation: "lighter",
			params: {
				volleyGapMin: 1.5,
				volleyGapMax: 4,
				volleySizeMin: 2,
				volleySizeMax: 4,
				apexMin: 0.1,
				apexMax: 0.4,
			},
		},
	],
});
