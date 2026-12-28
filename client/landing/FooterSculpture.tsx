import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Rotate360Icon, Touch01Icon } from '@hugeicons/core-free-icons'
import { morphDuration, sculpture } from './grainMorph'

const spinDuration = 2600
const degreesPerSecond = 27

export function FooterSculpture() {
	const canvas = useRef<HTMLCanvasElement>(null)
	const [failed, setFailed] = useState(false)

	useEffect(() => {
		const element = canvas.current!
		const button = element.parentElement!
		const reduce = matchMedia('(prefers-reduced-motion: reduce)')
		let model: ReturnType<typeof sculpture> | undefined
		let frame = 0
		let lastTurn = 0
		let nextChange = 0
		let morph: { paint: (progress: number) => void; start: number } | undefined
		let rotation = 0
		let turnX = 0, turnY = 0
		let visible = false
		let drag: { x: number; y: number; moved: boolean } | undefined

		function schedule() {
			cancelAnimationFrame(frame)
			if (!visible || document.hidden || reduce.matches) {
				morph?.paint(1)
				morph = undefined
				return
			}
			if (drag) return
			lastTurn = performance.now()
			nextChange = lastTurn + spinDuration
			frame = requestAnimationFrame(tick)
		}

		function change() {
			if (!model || morph) return
			const paint = model.next()
			morph = { paint, start: performance.now() }
		}

		function tick(now: number) {
			if (!model) return
			if (morph) {
				const progress = Math.min(1, (now - morph.start) / (1000 * morphDuration))
				morph.paint(progress)
				if (progress >= 1) {
					morph = undefined
					lastTurn = now
					nextChange = now + spinDuration
				}
			} else if (now >= nextChange) {
				change()
			} else if (now - lastTurn >= 32) {
				// Sample the 3D surface at about 30 fps, allowing for frame timing jitter.
				model.rotate(-degreesPerSecond * (now - lastTurn) / 1000, 0)
				lastTurn = now
			}
			frame = requestAnimationFrame(tick)
		}

		function start(event: PointerEvent) {
			if (!event.isPrimary || event.button !== 0) return
			cancelAnimationFrame(frame)
			button.setPointerCapture(event.pointerId)
			drag = { x: event.clientX, y: event.clientY, moved: false }
		}

		function move(event: PointerEvent) {
			if (!drag || !button.hasPointerCapture(event.pointerId)) return
			const dx = event.clientX - drag.x
			const dy = event.clientY - drag.y
			if (!drag.moved && Math.hypot(dx, dy) < 5) return
			drag = { x: event.clientX, y: event.clientY, moved: true }
			morph = undefined
			turnX -= dx * 0.6
			turnY += dy * 0.6
			if (!rotation) rotation = requestAnimationFrame(() => {
				model?.rotate(turnX, turnY)
				turnX = turnY = rotation = 0
			})
		}

		function end(event: PointerEvent) {
			if (!event.isPrimary) return
			const tap = drag && !drag.moved && event.type === 'pointerup'
			drag = undefined
			if (tap) change()
			schedule()
		}

		function activate(event: MouseEvent) {
			if (event.detail !== 0) return
			change()
			schedule()
		}

		function rotateWithKeys(event: KeyboardEvent) {
			if (!model || drag || event.ctrlKey || event.altKey || event.metaKey) return
			const dx = event.key === 'ArrowLeft' ? 15 : event.key === 'ArrowRight' ? -15 : 0
			const dy = event.key === 'ArrowUp' ? -15 : event.key === 'ArrowDown' ? 15 : 0
			if (!dx && !dy) return
			event.preventDefault()
			morph = undefined
			model.rotate(dx, dy)
			schedule()
		}

		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting
			if (visible && !model) {
				try {
					model = sculpture(element)
				} catch {
					observer.disconnect()
					setFailed(true)
					return
				}
			}
			schedule()
		})
		observer.observe(element)
		button.addEventListener('pointerdown', start)
		button.addEventListener('pointermove', move)
		button.addEventListener('pointerup', end)
		button.addEventListener('pointercancel', end)
		button.addEventListener('click', activate)
		button.addEventListener('keydown', rotateWithKeys)
		reduce.addEventListener('change', schedule)
		document.addEventListener('visibilitychange', schedule)
		return () => {
			observer.disconnect()
			cancelAnimationFrame(frame)
			cancelAnimationFrame(rotation)
			button.removeEventListener('pointerdown', start)
			button.removeEventListener('pointermove', move)
			button.removeEventListener('pointerup', end)
			button.removeEventListener('pointercancel', end)
			button.removeEventListener('click', activate)
			button.removeEventListener('keydown', rotateWithKeys)
			reduce.removeEventListener('change', schedule)
			document.removeEventListener('visibilitychange', schedule)
			model?.destroy()
		}
	}, [])

	if (failed) return null
	return (
		<button className="footer-sculpture" aria-label="Morph to the next 3D shape" aria-description="Use the arrow keys to rotate.">
			<canvas ref={canvas} width="720" height="480" aria-hidden="true" />
			<svg className="footer-stars" viewBox="0 0 480 320" fill="none" stroke="white" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
				<path d="M82 69q2 17 16 18-14 2-16 19-2-16-16-19 14-1 16-18Z M48 114l2 10m-6-4 10-2" />
				<path d="M406 206q1 13 12 14-10 2-12 15-2-13-13-15 12-2 13-14Z M434 174l-1 10m-5-6 10 1" />
			</svg>
			<span className="sculpture-hint">
				<span><HugeiconsIcon icon={Rotate360Icon} size={17} aria-hidden="true" />Drag to rotate</span>
				<span><HugeiconsIcon icon={Touch01Icon} size={16} aria-hidden="true" />Tap to morph</span>
			</span>
			<span className="sculpture-keys">Arrow keys to rotate · Enter to morph</span>
		</button>
	)
}
