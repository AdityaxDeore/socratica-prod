import { useEffect, useRef, useState, type ReactNode } from 'react'
import { grainMorph, morphDuration, type Feature } from './grainMorph'

const frameRate = 24

export function useGrainMorph(shape: Feature) {
	const canvas = useRef<HTMLCanvasElement>(null)
	const [fallback, setFallback] = useState(false)

	useEffect(() => {
		const element = canvas.current!
		const reduce = matchMedia('(prefers-reduced-motion: reduce)')
		let draw: ReturnType<typeof grainMorph> | undefined
		let visible = false
		let timer = 0
		let frame = 0
		const wordmark = shape === 'Socratica.'

		const ripple = { x: 0, y: 0, strength: 0 }

		function paint() {
			const seconds = frame++ / frameRate
			if (!wordmark) {
				draw?.(seconds)
				return
			}
			const progress = reduce.matches ? 1 : Math.min(1, seconds / morphDuration)
			draw?.(seconds, progress, ripple)
			if (progress === 1 && !ripple.strength) {
				clearInterval(timer)
				timer = 0
			}
			ripple.strength = Math.max(0, ripple.strength - 0.06)
		}

		function scatter(event: PointerEvent) {
			if (!visible || !draw || reduce.matches) return
			const rect = element.getBoundingClientRect()
			ripple.x = (event.clientX - rect.left) * element.width / rect.width
			ripple.y = (event.clientY - rect.top) * element.height / rect.height
			ripple.strength = 1
			if (!timer) timer = window.setInterval(paint, Math.ceil(1000 / frameRate))
		}

		function update() {
			clearInterval(timer)
			timer = 0
			ripple.strength = 0
			if (!visible || document.hidden) return
			if (!draw) {
				try {
					draw = grainMorph(element, shape)
				} catch {
					setFallback(true)
					observer.disconnect()
					return
				}
			}
			if (reduce.matches) frame = 0
			else timer = window.setInterval(paint, Math.ceil(1000 / frameRate))
			paint()
		}

		if (wordmark) {
			element.addEventListener('pointermove', scatter)
			element.addEventListener('pointerdown', scatter)
		}
		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting
			update()
		})
		observer.observe(element)
		reduce.addEventListener('change', update)
		document.addEventListener('visibilitychange', update)
		return () => {
			clearInterval(timer)
			observer.disconnect()
			element.removeEventListener('pointermove', scatter)
			element.removeEventListener('pointerdown', scatter)
			reduce.removeEventListener('change', update)
			document.removeEventListener('visibilitychange', update)
		}
	}, [shape])

	return { canvas, fallback }
}

export function FeatureFigure({ shape, children }: { shape: Feature; children: ReactNode }) {
	const { canvas, fallback } = useGrainMorph(shape)
	return (
		<div className="feature-figure" aria-hidden="true">
			<canvas ref={canvas} hidden={fallback} />
			{fallback && children}
		</div>
	)
}
