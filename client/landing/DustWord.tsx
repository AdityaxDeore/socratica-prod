import { useEffect, useRef, useState } from 'react'

const words = ['see.', 'draw.', 'visualize.', 'question.', 'solve.']
const duration = 1100

// Sample the actual headline font so the grains meet the solid letters at both ends.
function transition(canvas: HTMLCanvasElement, label: HTMLSpanElement, next: string) {
	const line = label.parentElement!
	const style = getComputedStyle(label)
	const size = parseFloat(style.fontSize)
	const prefix = label.getBoundingClientRect().left - line.getBoundingClientRect().left
	const width = Math.min(window.innerWidth - 2, Math.ceil(size * 10))
	const height = Math.ceil(size * 2)
	const scale = 2
	canvas.width = width * scale
	canvas.height = height * scale
	canvas.style.width = width + 'px'
	const ctx = canvas.getContext('2d', { willReadFrequently: true })!
	ctx.scale(scale, scale)
	ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
	ctx.letterSpacing = style.letterSpacing
	ctx.fillStyle = style.color

	function sample(word: string) {
		const metrics = ctx.measureText(word)
		const left = (width + prefix - metrics.width) / 2
		const baseline = (height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2
		ctx.clearRect(0, 0, width, height)
		ctx.fillText(word, left, baseline)
		const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
		const points = []
		const step = size > 56 ? 4 : 3
		for (let x = Math.max(0, Math.floor(left * scale)); x < canvas.width; x += step) {
			for (let y = 0; y < canvas.height; y += step) {
				if (data[(y * canvas.width + x) * 4 + 3] > 100) points.push({ x: x / scale, y: y / scale })
			}
		}
		return { points, width: metrics.width }
	}

	const from = sample(label.textContent!)
	const to = sample(next)
	ctx.clearRect(0, 0, width, height)
	if (!from.points.length || !to.points.length) return
	const count = Math.max(from.points.length, to.points.length)
	const grains = Array.from({ length: count }, (_, i) => ({
		a: from.points[Math.floor(i * from.points.length / count)],
		b: to.points[Math.floor(i * to.points.length / count)],
		dx: (Math.random() - 0.5) * size * 0.88,
		dy: (Math.random() - 0.5) * size * 0.94,
		delay: 0.2 * i / count + Math.random() * 0.17,
		radius: (size > 56 ? 1.7 : 1.2) * (0.6 + Math.random()),
	}))

	return (time: number) => {
		const fade = Math.min(1, time * 7, (1 - time) * 7)
		const ease = time * time * (3 - 2 * time)
		const wordWidth = from.width + (to.width - from.width) * ease
		const left = (width + prefix - wordWidth) / 2
		line.style.width = prefix + wordWidth + 'px'
		label.style.opacity = String(1 - fade)
		ctx.clearRect(0, 0, width, height)
		ctx.globalAlpha = fade
		for (const { a, b, dx, dy, delay, radius } of grains) {
			const t = Math.max(0, Math.min(1, (time - delay) / 0.63))
			const u = t * t * (3 - 2 * t)
			const spread = 4 * u * (1 - u)
			const x = a.x + (b.x - a.x) * u + dx * spread
			const y = a.y + (b.y - a.y) * u + dy * spread
			if (x < left) continue
			const dot = radius * (1 - spread * 0.38)
			ctx.fillRect(x - dot / 2, y - dot / 2, dot, dot)
		}
	}
}

export function DustWord() {
	const canvas = useRef<HTMLCanvasElement>(null)
	const label = useRef<HTMLSpanElement>(null)
	const [index, setIndex] = useState(0)

	useEffect(() => {
		const reduce = matchMedia('(prefers-reduced-motion: reduce)')
		const text = label.current!
		const layer = canvas.current!
		let current = 0
		let frame = 0
		function reset() {
			cancelAnimationFrame(frame)
			frame = 0
			text.parentElement!.style.width = ''
			text.style.opacity = ''
			layer.hidden = true
		}
		const timer = window.setInterval(() => {
			if (reduce.matches || document.hidden || frame || text.getBoundingClientRect().bottom < 0) return
			const next = (current + 1) % words.length
			const draw = transition(layer, text, words[next])
			if (!draw) {
				current = next
				setIndex(next)
				return
			}
			const start = performance.now()
			layer.hidden = false
			const render = (now: number) => {
				const t = Math.max(0, Math.min(1, (now - start) / duration))
				if (t >= 0.5 && current !== next) {
					current = next
					setIndex(next)
				}
				if (t >= 1) return reset()
				draw(t)
				frame = requestAnimationFrame(render)
			}
			frame = requestAnimationFrame(render)
		}, 4200)

		window.addEventListener('resize', reset)
		reduce.addEventListener('change', reset)
		return () => {
			clearInterval(timer)
			reset()
			window.removeEventListener('resize', reset)
			reduce.removeEventListener('change', reset)
		}
	}, [])

	return (
		<span className="sentence">when we <span ref={label}>{words[index]}</span>
			<canvas ref={canvas} hidden aria-hidden="true" />
		</span>
	)
}
