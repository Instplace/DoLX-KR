/*
	Fireworks! A shell rises, dies at its apex, and onDestroy spawns the burst there.
*/
Weather.Renderer.Effects.add({
	name: "fireworks",
	defaultParameters: {
		volleyGapMin: 2.5, // s between volleys
		volleyGapMax: 6,
		volleySizeMin: 1, // shells per volley
		volleySizeMax: 2,
		volleySpacingMin: 0.12, // s between shells in a volley
		volleySpacingMax: 0.45,
		launchFrom: 0.72, // fraction of canvas height from the top
		apexMin: 0.08, // fraction of canvas height from the top
		apexMax: 0.32,
		launchPadding: 4, // px

		shellGravity: 40, // px/s^2
		shellSize: 1,
		shellColor: "#fff3c4",
		trailRate: 22, // sparks/s
		trailLife: 0.6, // s
		trailAlpha: 0.75,
		trailGravity: 10, // px/s^2

		burstCount: 48,
		burstSpeedMin: 50, // px/s
		burstSpeedMax: 75,
		burstDrag: 0.02, // speed kept per second
		burstDrift: 0.9, // px/s, outward, once drag has slowed the spark
		burstGravity: 14, // px/s^2
		burstLifetime: 2.6, // s
		burstFadeStart: 0.9, // s
		blinkRateMin: 7, // Hz
		blinkRateMax: 13,
		blinkAlpha: 0.2,
		sparkSize: 1,
		sparkFlashSize: 2.5, // opening size, shrinks to sparkSize
		sparkFlashTime: 0.4, // s
		depthScale: 0.4,
		rayLength: 0.85, // fraction of the distance back to the burst
		rayAlpha: 0.55,
		burstSaturation: 85, // %, random hue
		burstLightness: 62, // %
		twoToneChance: 0.25, // chance a peony splits into two colors
		flashRadius: 5, // px
		flashBlur: 14, // px
		flashTime: 0.3, // s
		glowBlur: 2, // px
		glowAlpha: 0.9,

		shapeWeights: { peony: 4, willow: 2, ring: 1.5, crossette: 1.5 },
		willowColor: "hsl(42, 90%, 62%)",
		willowGravity: 30, // px/s^2
		willowLifetime: 3.6, // s
		willowTrail: 6, // positions kept per spark
		crossetteCount: 6,
		crossetteSplitTime: 0.6, // s
		crossetteSplitCount: 10,

		glitterDelay: 1.1, // s
		glitterCount: 18,
		glitterLife: 0.9, // s
		glitterRate: 22, // Hz
	},

	init() {
		const rate = this.parentLayer.animationGroup.updateRate;
		const ticker = new Weather.Renderer.Animation({
			image: new BaseCanvas(1, 1).element,
			canvas: this.canvas,
			numFrames: 1,
			frameDelay: rate,
			offset: 0,
			alwaysDisplay: false,
			condition: () => this.drawCondition(),
		});
		this.parentLayer.animationGroup.add(`${this.id}_ticker`, ticker);
		ticker.enable();

		this.deltaTime = rate / 1000;
		this.emitters = []; // { emitter, drawRays, drawTrails }
		this.flashes = [];
		this.glitter = [];
		this.scheduled = [];
		this.nextVolley = 0.5;
		this.glowCanvas = new BaseCanvas(1, 1);

		const rng = this.renderInstance.rng;

		const sparkStyles = {
			peony: {
				speedScale: 1,
				gravity: this.burstGravity,
				drag: this.burstDrag,
				lifetime: this.burstLifetime,
				fadeStart: this.burstFadeStart,
				flat: false,
				blinks: true,
				splits: false,
				drawRays: true,
				drawTrails: false,
			},
			ring: {
				speedScale: 1,
				gravity: this.burstGravity,
				drag: this.burstDrag,
				lifetime: this.burstLifetime,
				fadeStart: this.burstFadeStart,
				flat: true,
				blinks: true,
				splits: false,
				drawRays: true,
				drawTrails: false,
			},
			willow: {
				speedScale: 0.7,
				gravity: this.willowGravity,
				drag: Math.sqrt(this.burstDrag),
				lifetime: this.willowLifetime,
				fadeStart: this.willowLifetime * 0.5,
				flat: false,
				blinks: false,
				splits: false,
				drawRays: false,
				drawTrails: true,
			},
			crossette: {
				speedScale: 0.8,
				gravity: this.burstGravity,
				drag: this.burstDrag,
				lifetime: this.burstLifetime,
				fadeStart: this.burstFadeStart,
				flat: false,
				blinks: true,
				splits: true,
				drawRays: false,
				drawTrails: false,
			},
			crossetteSplit: {
				speedScale: 0.45,
				gravity: this.burstGravity,
				drag: this.burstDrag,
				lifetime: this.burstLifetime * 0.6,
				fadeStart: this.burstFadeStart * 0.6,
				flat: false,
				blinks: true,
				splits: false,
				drawRays: false,
				drawTrails: false,
			},
		};

		this.getBurstColor = hue => `hsl(${hue}, ${this.burstSaturation}%, ${this.burstLightness}%)`;

		this.schedule = (delay, callback) => this.scheduled.push({ delay, callback });

		this.runSchedule = () => {
			this.nextVolley -= this.deltaTime;
			if (this.nextVolley <= 0) this.launchVolley();
			for (const task of this.scheduled) {
				task.delay -= this.deltaTime;
				if (task.delay <= 0) task.callback();
			}
			this.scheduled = this.scheduled.filter(task => task.delay > 0);
		};

		this.addOneShotEmitter = (options, drawRays, drawTrails) => {
			const emitter = new Weather.Renderer.ParticleEmitter(this.canvas.ctx, {
				...options,
				spawnInterval: 0.0001,
				autoDestroy: true,
				onUpdate: (p, dt) => {
					if (emitter.particles.length >= emitter.maxParticles) emitter.spawnInterval = null;
					options.onUpdate(p, dt);
				},
				animationGroup: this.parentLayer.animationGroup,
			});
			emitter.enable();
			this.emitters.push({ emitter, drawRays, drawTrails });
		};

		this.launchVolley = () => {
			const size = Math.round(rng.randomFloat(this.volleySizeMin, this.volleySizeMax));
			let delay = 0;
			for (let i = 0; i < size; i++) {
				this.schedule(delay, () => this.launchShell());
				delay += rng.randomFloat(this.volleySpacingMin, this.volleySpacingMax);
			}
			this.nextVolley = delay + rng.randomFloat(this.volleyGapMin, this.volleyGapMax);
		};

		this.launchShell = () => {
			const width = this.canvas.element.width;
			const height = this.canvas.element.height;
			const x = rng.randomFloat(this.launchPadding, width - this.launchPadding);
			const start = height * this.launchFrom;
			const climb = start - height * rng.randomFloat(this.apexMin, this.apexMax);
			// v = sqrt(2gh): vertical speed hits zero at the apex, after v/g seconds
			const v = Math.sqrt(2 * this.shellGravity * climb);

			const trail = new Weather.Renderer.ParticleEmitter(this.canvas.ctx, {
				origin: { x, y: start },
				maxParticles: Math.ceil(this.trailRate * this.trailLife) + 1,
				spawnRate: this.trailRate,
				autoDestroy: true,
				initialSettings: {
					shape: "circle",
					size: { w: 1, h: 1 },
					color: this.shellColor,
					alpha: this.trailAlpha,
					gravity: this.trailGravity,
					lifetime: this.trailLife,
					fadeTime: this.trailLife,
				},
				generator: () => ({ velocity: { x: (rng.random() - 0.5) * 4, y: rng.random() * 4 } }),
				animationGroup: this.parentLayer.animationGroup,
			});
			trail.enable();
			this.emitters.push({ emitter: trail, drawRays: false, drawTrails: false });

			this.addOneShotEmitter(
				{
					origin: { x, y: start },
					maxParticles: 1,
					initialSettings: {
						shape: "circle",
						size: { w: this.shellSize, h: this.shellSize },
						color: this.shellColor,
						gravity: this.shellGravity,
						fade: false,
						lifetime: v / this.shellGravity,
					},
					generator: () => ({ velocity: { x: (rng.random() - 0.5) * 3, y: -v } }),
					onUpdate: p => {
						trail.origin.x = p.position.x;
						trail.origin.y = p.position.y;
					},
					onDestroy: p => {
						trail.spawnRate = null;
						this.burst(p.position.x, p.position.y);
					},
				},
				false,
				false
			);
		};

		this.burst = (x, y) => {
			const hue = rng.random() * 360;
			this.flashes.push({ x, y, age: 0, color: `hsl(${hue}, ${this.burstSaturation}%, 80%)` });

			const shape = weightedRandom(...Object.entries(this.shapeWeights), rng);
			switch (shape) {
				case "peony":
					if (rng.random() < this.twoToneChance) {
						const half = Math.ceil(this.burstCount / 2);
						this.addSparks(x, y, sparkStyles.peony, this.getBurstColor(hue), half, hue);
						this.addSparks(x, y, sparkStyles.peony, this.getBurstColor((hue + 120 + rng.random() * 120) % 360), half, hue);
					} else {
						this.addSparks(x, y, sparkStyles.peony, this.getBurstColor(hue), this.burstCount, hue);
					}
					this.schedule(this.glitterDelay, () => this.addGlitter(x, y, 1));
					break;
				case "willow":
					this.addSparks(x, y, sparkStyles.willow, this.willowColor, this.burstCount, hue);
					this.schedule(this.glitterDelay, () => this.addGlitter(x, y, 1));
					break;
				case "ring":
					this.addSparks(x, y, sparkStyles.ring, this.getBurstColor(hue), Math.round(this.burstCount * 0.75), hue);
					this.schedule(this.glitterDelay, () => this.addGlitter(x, y, 1));
					break;
				case "crossette":
					this.addSparks(x, y, sparkStyles.crossette, this.getBurstColor(hue), this.crossetteCount, hue);
					break;
			}
		};

		this.addSparks = (x, y, style, color, count, hue) => {
			const ringSpeed = rng.randomFloat(this.burstSpeedMin, this.burstSpeedMax);
			let index = 0;
			this.addOneShotEmitter(
				{
					origin: { x, y },
					maxParticles: count,
					initialSettings: {
						shape: "circle",
						size: { w: this.sparkSize, h: this.sparkSize },
						color,
						gravity: style.gravity,
						fade: false,
						lifetime: style.lifetime,
					},
					generator: () => {
						const angle = style.flat ? (index++ / count) * Math.PI * 2 : rng.random() * Math.PI * 2;
						const speed = (style.flat ? ringSpeed : rng.randomFloat(this.burstSpeedMin, this.burstSpeedMax)) * style.speedScale;
						return { velocity: { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed } };
					},
					onUpdate: (p, dt) => {
						if (p.depth === undefined) this.setUpSpark(p, style, dt);
						if (style.splits && !p.split && p.age >= this.crossetteSplitTime) this.splitSpark(p, hue);
						this.moveSpark(p, style, dt);
					},
				},
				style.drawRays,
				style.drawTrails
			);
		};

		this.setUpSpark = (p, style, dt) => {
			p.depth = style.flat ? 0 : rng.random() * 2 - 1;
			const sideways = Math.sqrt(1 - p.depth * p.depth);
			p.position.x -= p.velocity.x * dt * (1 - sideways);
			p.position.y -= p.velocity.y * dt * (1 - sideways);
			const direction = Math.atan2(p.velocity.y, p.velocity.x);
			p.velocity.x *= sideways;
			p.velocity.y *= sideways;
			p.driftX = Math.cos(direction) * this.burstDrift * sideways;
			p.driftY = Math.sin(direction) * this.burstDrift * sideways;
			p.blinkFreq = rng.randomFloat(this.blinkRateMin, this.blinkRateMax) * Math.PI * 2;
			p.blinkPhase = rng.random() * Math.PI * 2;
			p.trail = [];
			p.split = false;
		};

		this.splitSpark = (p, hue) => {
			p.split = true;
			const { x, y } = p.position;
			const splitHue = (hue + 40) % 360;
			this.addSparks(x, y, sparkStyles.crossetteSplit, this.getBurstColor(splitHue), this.crossetteSplitCount, splitHue);
			this.schedule(this.glitterDelay * 0.6, () => this.addGlitter(x, y, 0.4));
		};

		this.moveSpark = (p, style, dt) => {
			const drag = Math.pow(style.drag, dt);
			p.velocity.x *= drag;
			p.velocity.y *= drag;
			p.position.x += p.driftX * dt;
			p.position.y += p.driftY * dt;

			if (style.drawTrails) {
				p.trail.push({ x: p.position.x, y: p.position.y });
				if (p.trail.length > this.willowTrail) p.trail.shift();
			}

			const flashProgress = Math.min(1, p.age / this.sparkFlashTime);
			p.size.w = p.size.h = (this.sparkFlashSize + (this.sparkSize - this.sparkFlashSize) * flashProgress) * (1 + p.depth * this.depthScale);

			if (p.split) {
				p.alpha = 0;
			} else if (p.age > style.fadeStart) {
				p.alpha = Math.max(0, 1 - (p.age - style.fadeStart) / (style.lifetime - style.fadeStart));
				if (style.blinks && Math.sin(p.age * p.blinkFreq + p.blinkPhase) < -0.3) p.alpha *= this.blinkAlpha;
			} else {
				p.alpha = 1;
			}
		};

		this.addGlitter = (x, y, scale) => {
			const radius = ((this.burstSpeedMin + this.burstSpeedMax) / 2 / -Math.log(this.burstDrag)) * scale;
			for (let i = 0; i < Math.round(this.glitterCount * scale) + 2; i++) {
				const angle = rng.random() * Math.PI * 2;
				const distance = Math.sqrt(rng.random()) * radius;
				this.glitter.push({
					x: x + Math.cos(angle) * distance,
					y: y + Math.sin(angle) * distance,
					age: -rng.random() * 0.4,
					phase: rng.random() * Math.PI * 2,
				});
			}
		};

		this.drawFlashes = ctx => {
			for (const flash of this.flashes) {
				const progress = flash.age / this.flashTime;
				ctx.globalAlpha = 1 - progress;
				ctx.fillStyle = flash.color;
				ctx.shadowColor = flash.color;
				ctx.shadowBlur = this.flashBlur;
				ctx.beginPath();
				ctx.arc(flash.x, flash.y, this.flashRadius * (1 - progress * 0.4), 0, Math.PI * 2);
				ctx.fill();
				flash.age += this.deltaTime;
			}
			ctx.globalAlpha = 1;
			ctx.shadowBlur = 0;
			this.flashes = this.flashes.filter(flash => flash.age < this.flashTime);
		};

		this.drawEmitters = ctx => {
			ctx.lineWidth = 1;
			for (const { emitter, drawRays, drawTrails } of this.emitters) {
				ctx.strokeStyle = emitter.initialSettings.color;
				if (drawRays) {
					for (const p of emitter.particles) {
						ctx.globalAlpha = p.alpha * this.rayAlpha;
						ctx.beginPath();
						ctx.moveTo(p.position.x - (p.position.x - emitter.origin.x) * this.rayLength, p.position.y - (p.position.y - emitter.origin.y) * this.rayLength);
						ctx.lineTo(p.position.x, p.position.y);
						ctx.stroke();
					}
				}
				if (drawTrails) {
					for (const p of emitter.particles) {
						if (p.trail.length < 2) continue;
						ctx.globalAlpha = p.alpha * this.rayAlpha;
						ctx.beginPath();
						ctx.moveTo(p.trail[0].x, p.trail[0].y);
						for (const point of p.trail) ctx.lineTo(point.x, point.y);
						ctx.stroke();
					}
				}
				ctx.globalAlpha = 1;
				emitter.draw();
			}
		};

		this.drawGlitter = ctx => {
			ctx.fillStyle = "#ffffff";
			for (const speck of this.glitter) {
				speck.age += this.deltaTime;
				if (speck.age < 0) continue;
				if (Math.sin(speck.age * this.glitterRate * Math.PI * 2 + speck.phase) < 0.2) continue;
				ctx.globalAlpha = 1 - speck.age / this.glitterLife;
				ctx.fillRect(Math.round(speck.x), Math.round(speck.y), 1, 1);
			}
			ctx.globalAlpha = 1;
			this.glitter = this.glitter.filter(speck => speck.age < this.glitterLife);
		};

		this.drawGlow = ctx => {
			const glow = this.glowCanvas;
			if (glow.element.width !== this.canvas.element.width || glow.element.height !== this.canvas.element.height) {
				glow.resize(this.canvas.element.width, this.canvas.element.height);
			}
			glow.ctx.clearRect(0, 0, glow.element.width, glow.element.height);
			glow.ctx.drawImage(this.canvas.element, 0, 0);
			ctx.save();
			ctx.filter = `blur(${this.glowBlur}px)`;
			ctx.globalCompositeOperation = "lighter";
			ctx.globalAlpha = this.glowAlpha;
			ctx.drawImage(glow.element, 0, 0);
			ctx.restore();
		};
	},

	draw() {
		this.canvas.clear();
		this.runSchedule();
		const ctx = this.canvas.ctx;
		this.drawFlashes(ctx);
		this.drawEmitters(ctx);
		this.drawGlitter(ctx);
		this.drawGlow(ctx);
		this.emitters = this.emitters.filter(({ emitter }) => emitter.spawnRate != null || emitter.spawnInterval != null || emitter.particles.length > 0);
	},

	onDisable() {
		for (const { emitter } of this.emitters) emitter.destroy();
		this.emitters = [];
		this.flashes = [];
		this.glitter = [];
		this.scheduled = [];
	},
});
