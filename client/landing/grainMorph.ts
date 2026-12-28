import { mount } from './glyph3d/glyph3d.js'
import claude from './logos/claude-code.svg?raw'
import codex from './logos/codex.svg?raw'
import gemini from './logos/gemini.svg?raw'

const offsets = {
	'Socratica.': 0,
	question: 0.75, explain: -0.35, ask: 0.15, interrupt: -0.95, feedback: -0.6,
	simulate: 0.55, models: 0, resume: -0.15,
	graph: 0, geometry: -0.8, voice: 0.8,
}
export type Feature = keyof typeof offsets
type Ripple = { x: number; y: number; strength: number }
type Grain = { x: number; y: number; tone: number }
const cell = 4

// Read one sample per glyph. A fixed grid gives every display the same grain count.
function sample(context: CanvasRenderingContext2D) {
	const { width, height } = context.canvas
	const { data } = context.getImageData(0, 0, width, height)
	const grains: Grain[] = []
	for (let x = 2; x < width; x += cell) {
		for (let y = 2; y < height; y += cell) {
			const index = ((y - 1) * width + x - 1) * 4
			if (data[index + 3] < 10) continue
			grains.push({ x, y, tone: data[index + 2] / 255 })
		}
	}
	return grains
}

// Use just the marks from the local logo lockups. The star is the Gemini gradient mask.
function modelMarks(context: CanvasRenderingContext2D) {
	const marks = [
		{ svg: claude, selector: 'path', center: 14, size: 28 },
		{ svg: codex, selector: 'path', center: 305, size: 400 },
		{ svg: gemini, selector: 'mask path[fill="black"]', center: 32.45, size: 65 },
	]
	const { width, height } = context.canvas
	return marks.map(({ svg, selector, center, size }) => {
		const logo = new DOMParser().parseFromString(svg, 'image/svg+xml')
		const path = new Path2D(logo.querySelector(selector)!.getAttribute('d')!)
		const scale = 276 / size
		context.clearRect(0, 0, width, height)
		context.save()
		context.translate(width / 2, height / 2)
		const light = context.createLinearGradient(-90, 110, 90, -110)
		light.addColorStop(0, '#262626')
		light.addColorStop(1, '#999999')
		context.scale(scale, scale)
		context.translate(-center, -center)
		context.fillStyle = '#080808'
		for (let i = 0; i < 6; i++) {
			context.fill(path, 'evenodd')
			context.translate(0.6 / scale, -1.2 / scale)
		}
		context.fillStyle = light
		context.fill(path, 'evenodd')
		context.restore()
		return sample(context)
	})
}

// Shade the sphere's grid once, before pairing its grains with the cube.
function sphereGrid(surface: Grain[], width: number, height: number) {
	const radius = width / 2 - surface[0].x + cell / 2
	const step = Math.PI / 6
	const sin = Math.sin(0.38), cos = Math.cos(0.38)
	const distance = (angle: number) => Math.abs(angle - step * Math.round(angle / step))
	for (const grain of surface) {
		const x = (grain.x - width / 2) / radius
		const y = (grain.y - height / 2) / radius
		const z = Math.sqrt(Math.max(0, 1 - x * x - y * y))
		const latitude = Math.asin((y * cos - x * sin) * cos - z * sin)
		const longitude = Math.atan2(x * cos + y * sin, (y * cos - x * sin) * sin + z * cos)
		const grid = Math.min(distance(latitude), distance(longitude) * Math.cos(latitude))
		const line = grid < 0.029 || z < 0.22
		grain.tone = line ? 0.1 + z * 0.22 : Math.min(1, 0.42 + grain.tone)
	}
}

function glyphSampler(element: HTMLCanvasElement, shape: string, zoom: number, context: CanvasRenderingContext2D) {
	const { width, height } = element
	const source = document.createElement('canvas')
	source.style.cssText = `position:fixed;left:0;top:0;visibility:hidden;width:${width}px;height:${height}px`
	element.parentElement!.appendChild(source)
	try {
		const figure = mount(source, {
			shape, clock: 'manual', hover: false, intro: false, spin: 0,
			ground: getComputedStyle(element).getPropertyValue('--ground').trim(),
			palette: 'custom', colors: '#000000,#ffffff', signs: 'dots', grid: 'square',
			cell, zoom, bright: 1.08, variation: 0,
		})
		return {
			figure,
			capture(time: number) {
				figure.renderAt(time)
				context.clearRect(0, 0, width, height)
				context.drawImage(source, 0, 0, width, height)
				return sample(context)
			},
			destroy() {
				figure.destroy()
				source.remove()
			},
		}
	} catch (error) {
		source.remove()
		throw error
	}
}

function poses(element: HTMLCanvasElement, context: CanvasRenderingContext2D, shape: Feature) {
	const sampler = glyphSampler(element, shape, shape === 'Socratica.' ? 2.83 : 1.39, context)
	try {
		const first = sampler.capture(0)
		if (shape === 'geometry') sphereGrid(first, element.width, element.height)
		if (shape === 'models') return [...modelMarks(context), first]
		if (shape === 'Socratica.') return [first]
		return [first, sampler.capture(0.05)]
	} finally {
		sampler.destroy()
	}
}

export const morphDuration = 1.48
const halfCycle = 3.6

export function morphProgress(seconds: number) {
	const phase = (seconds + 2 * halfCycle) % (2 * halfCycle)
	const distance = Math.abs(phase - halfCycle)
	return Math.max(0, Math.min(1, (halfCycle - distance - 1.04) / morphDuration))
}

export function grainMorph(element: HTMLCanvasElement, shape: Feature) {
	const wordmark = shape === 'Socratica.'
	element.width = wordmark ? 2080 : 480
	element.height = wordmark ? 480 : 360
	const context = element.getContext('2d')!
	return grainPainter(context, poses(element, context, shape), shape)
}

function grainPainter(context: CanvasRenderingContext2D, frames: Grain[][], shape?: Feature) {
	const wordmark = shape === 'Socratica.'
	const { width, height } = context.canvas
	if (frames.some(frame => !frame.length)) throw new Error('Missing glyph samples')
	// Pair in column order so neighbouring grains travel together. Reuse points
	// on the smaller silhouette instead of making extra grains appear mid-flight.
	const count = Math.max(...frames.map(frame => frame.length))
	const grains = Array.from({ length: count }, (_, i) => ({
		delay: wordmark ? 0.34 * frames[0][i].x / width + Math.random() * 0.1 : 0.2 * (i / count) + Math.random() * 0.24,
		dx: (Math.random() - 0.5) * 100, dy: (Math.random() - 0.5) * 110,
		jitterX: (Math.random() - 0.5) * 2.6, jitterY: (Math.random() - 0.5) * 2.6,
		size: 2.1 + Math.random() * 1.7,
	}))
	const colors = wordmark
		? ['#103684', '#124ab7', '#1759ee', '#2879ff', '#599dff']
		: shape
			? ['#112278', '#2038a6', '#2159d4', '#0866ff', '#518fff']
			: ['#061956', '#102f95', '#074bdb', '#237fff', '#f1fbff']
	let previous = -1
	return (seconds: number, progress = morphProgress(seconds + (shape ? offsets[shape] : 0)), ripple?: Ripple) => {
		let start = 0
		if (frames.length > 2) {
			// Each mark holds for the same time, including the key before the loop wraps.
			start = Math.floor(seconds / halfCycle) % frames.length
			progress = morphProgress(seconds % halfCycle)
		}
		const end = (start + 1) % frames.length
		const position = start + progress
		if (shape && !ripple && position === previous && (shape !== 'voice' || progress === 1)) return
		previous = position
		context.clearRect(0, 0, width, height)
		const from = frames[start], to = frames[end]
		for (let i = 0; i < count; i++) {
			const grain = grains[i]
			const a = from[Math.floor(i * from.length / count)]
			const b = to[Math.floor(i * to.length / count)]
			const t = Math.max(0, Math.min(1, (progress - grain.delay) / 0.56))
			const u = t * t * (3 - 2 * t)
			let spread = wordmark ? 3 * (1 - u) : 4 * u * (1 - u)
			if (ripple && Math.abs(a.x - ripple.x) < 200) {
				const distance = (a.x - ripple.x) ** 2 + (a.y - ripple.y) ** 2
				const influence = Math.max(0, 1 - distance / 40000)
				spread += 2.6 * influence * influence * ripple.strength * u
			}
			const pulse = shape === 'voice' ? 0.86 + 0.18 * Math.sin(seconds * 6 + Math.round((a.x - width / 2) / 39) * 2) : 1
			// Sweep the footer dust around the centre as it leaves one silhouette for the next.
			const curl = shape ? 0 : 0.34 * spread
			const x = a.x + (b.x - a.x) * u + grain.dx * spread - (a.y - height / 2) * curl
			const y = a.y + (b.y - a.y) * u + (a.y - height / 2) * (pulse - 1) * (1 - u) + grain.dy * spread + (a.x - width / 2) * curl
			const tone = a.tone + (b.tone - a.tone) * u
			const density = 1.18 - tone * 0.65 - spread * 0.14
			const size = grain.size * (wordmark ? 1.53 - 0.65 * y / height - spread * 0.3 : density)
			context.fillStyle = colors[Math.min(4, Math.floor(tone * 7))]
			context.fillRect(x + grain.jitterX - size / 2, y + grain.jitterY - size / 2, size, size)
		}
	}
}

export function sculpture(element: HTMLCanvasElement) {
	const shapes = ['saturn', 'frame', 'atom', 'star', 'torus', 'diamond']
	element.width = 720
	element.height = 480
	const context = element.getContext('2d')!
	const buffer = document.createElement('canvas')
	buffer.width = element.width
	buffer.height = element.height
	const sampler = glyphSampler(element, shapes[0], 1.35, buffer.getContext('2d', { willReadFrequently: true })!)
	const { figure, capture } = sampler
	let index = 0
	// Keep one set of grains through every turn so their size and jitter stay stable.
	figure.shape().view = [0, 25]
	const initial = capture(0)
	const frames = [initial, initial]
	const paint = grainPainter(context, frames)
	paint(0, 1)

	return {
		next() {
			index++
			const shape = shapes[index % shapes.length]
			figure.set({ shape, zoom: shape === 'saturn' ? 1.35 : 1.15 })
			if (shape === 'saturn') figure.shape().view = [0, 25]
			if (shape === 'star') figure.shape().view = [35, 8]
			// Skip the engine's solid blend and pair the two finished silhouettes as dust.
			frames[0] = frames[1]
			frames[1] = capture(index)
			return (progress: number) => paint(0, progress)
		},
		rotate(dx: number, dy: number) {
			const model = figure.shape()
			const [azimuth, elevation] = model.view
			model.view = [azimuth + dx, Math.max(-80, Math.min(80, elevation + dy))]
			frames[1] = capture(index)
			paint(0, 1)
		},
		destroy: sampler.destroy,
	}
}
