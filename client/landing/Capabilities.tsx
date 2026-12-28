import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
	Cancel01Icon, ChartLineData01Icon, CheckmarkCircle02Icon, Cursor01Icon, File01Icon, FlaskConicalIcon,
	Key01Icon, Mic01Icon, Notebook01Icon, Orbit01Icon, PauseIcon, PencilIcon, ZoomInIcon, ZoomOutIcon,
} from '@hugeicons/core-free-icons'
import { FeatureFigure } from './FeatureFigure'
import sarvam from './logos/sarvam.svg'

const lesson = [
	{
		label: 'Question',
		image: '/post4.jpeg', crop: { width: 2894, left: 80 },
		alt: 'A Kubernetes diagram beside a question about what replaces a deleted Pod and keeps its address stable.',
	},
	{
		label: 'Feedback',
		image: '/post5.jpeg', crop: { width: 2886, left: 77 },
		alt: 'The agent explains how a ReplicaSet replaces the Pod and a Service keeps the address stable.',
	},
	{
		label: 'Diagram',
		image: '/lesson-vpc.jpg',
		frame: { height: 1005, sidebar: 900, board: [135, 58, 670, 875], tools: 7 },
		alt: 'An AWS network diagram tracing incoming web traffic and outgoing updates through public and private subnets.',
	},
	{
		label: 'Examples',
		image: '/lesson-science.jpg',
		frame: { height: 977, sidebar: 1158, board: [250, 67, 752, 847], tools: 62 },
		alt: 'Diagrams of rocket thrust, staging, and orbit above a lesson on ionic equilibrium in a weak acid.',
	},
	{
		label: 'Steps',
		image: '/lesson-routing.jpg',
		frame: { height: 1040, sidebar: 783, board: [85, 135, 630, 826], tools: 62 },
		alt: 'An AWS routing diagram alongside a seven-step lesson with the security group explanation expanded.',
	},
]

// Coordinates are in source pixels. Keep the tools and tutor at their original scale.
function HeroFrame({ image, alt, frame }: { image: string; alt: string; frame: NonNullable<(typeof lesson)[number]['frame']> }) {
	const { height, sidebar, board, tools } = frame
	const width = height * 9 / 7
	const divider = width - (1600 - sidebar)
	const [x, y, w, h] = board
	const scale = (divider - tools) / w
	const source = <image href={image} width={1600} height={height} />
	return (
		<svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={alt}>
			{source}
			<rect x={tools} y={y} width={divider - tools} height={h} fill="#1b1b1b" />
			<svg x={tools} y={y + h * (1 - scale) / 2} width={w * scale} height={h * scale} viewBox={board.join(' ')}>
				{source}
			</svg>
			<svg x={divider - 110} y={height - 52} width={110} height={52} viewBox={`${sidebar - 110} ${height - 52} 110 52`}>
				{source}
			</svg>
			<svg x={divider} width={1600 - sidebar} height={height} viewBox={`${sidebar} 0 ${1600 - sidebar} ${height}`}>
				{source}
			</svg>
		</svg>
	)
}

export function LessonPreview() {
	const dialog = useRef<HTMLDialogElement>(null)
	const view = useRef<HTMLDivElement>(null)
	const workspace = useRef<HTMLDivElement>(null)
	const previousBounds = useRef<DOMRect | null>(null)
	const [step, setStep] = useState(0)
	const [hovered, setHovered] = useState(false)
	const [focused, setFocused] = useState(false)
	const [expanded, setExpanded] = useState(false)
	const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null)

	useEffect(() => {
		if (hovered || focused || expanded) return
		const timer = window.setTimeout(() => setStep((step + 1) % lesson.length), 5000)
		return () => window.clearTimeout(timer)
	}, [step, hovered, focused, expanded])

	function toggleZoom(x = 0.5, y = 0.5) {
		previousBounds.current = workspace.current?.getBoundingClientRect() ?? null
		setZoom(zoom ? null : { x, y })
	}

	useLayoutEffect(() => {
		const viewport = view.current
		const target = workspace.current
		if (!viewport || !target) return
		if (zoom) {
			viewport.scrollLeft = zoom.x * viewport.scrollWidth - viewport.clientWidth / 2
			viewport.scrollTop = zoom.y * viewport.scrollHeight - viewport.clientHeight / 2
		}

		// Animate from the old rectangle after the new scroll position has settled.
		const from = previousBounds.current
		previousBounds.current = null
		if (!from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
		const to = target.getBoundingClientRect()
		const animation = target.animate([
			{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.width / to.width})` },
			{ transform: 'none' },
		], { duration: 320, easing: 'cubic-bezier(.22, 1, .36, 1)' })
		return () => animation.cancel()
	}, [zoom])

	// Only the Kubernetes exports have desktop shadows around the 2754 x 2142 window.
	const screenshots = lesson.map(({ image, alt, crop, frame }, index) => (
		<span key={image} className="lesson-slide" aria-hidden={step !== index}>
			{frame ? (
				<HeroFrame image={image} alt={alt} frame={frame} />
			) : (
				<img src={image} alt={alt} fetchPriority={index === 0 ? 'high' : 'low'}
					style={crop && { width: `${100 * crop.width / 2754}%`, left: `${-100 * crop.left / 2754}%`, top: `${-100 * 74 / 2142}%` }} />
			)}
		</span>
	))
	const switcher = (
		<div className="lesson-switcher" role="group" aria-label="Lesson preview">
			{lesson.map(({ label }, index) => (
				<button key={label} aria-pressed={step === index} onClick={() => setStep(index)}>
					{label}
				</button>
			))}
		</div>
	)
	return (
		<figure id="showcase" className="preview" style={{ '--step': step } as CSSProperties}
			onPointerEnter={event => setHovered(event.pointerType !== 'touch')}
			onPointerLeave={() => setHovered(false)}
			onFocus={event => setFocused(event.target.matches(':focus-visible'))}
			onBlur={() => setFocused(false)}>
			<button className="workspace" aria-haspopup="dialog" aria-label="Enlarge lesson screenshot"
				onClick={() => {
					dialog.current?.showModal()
					setExpanded(true)
				}}>
				{screenshots}
			</button>
			<dialog ref={dialog} className="lesson-modal" aria-label="Lesson screenshot"
				onClose={() => {
					setZoom(null)
					setExpanded(false)
				}}
				onClick={event => {
					if (event.target === event.currentTarget || event.target === view.current) event.currentTarget.close()
				}}>
				<div ref={view} className={zoom ? 'lesson-view zoomed' : 'lesson-view'}>
					<div className="workspace" ref={workspace} onClick={event => {
						const rect = event.currentTarget.getBoundingClientRect()
						toggleZoom((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height)
					}}>
						{screenshots}
					</div>
				</div>
				<div className="lesson-controls">
					{switcher}
					<button className="lesson-tool" onClick={() => toggleZoom()}
						aria-label={zoom ? 'Fit to screen' : 'Zoom in'}>
						<HugeiconsIcon icon={zoom ? ZoomOutIcon : ZoomInIcon} size={20} aria-hidden="true" />
					</button>
					<button className="lesson-tool" onClick={() => dialog.current?.close()} aria-label="Close preview">
						<HugeiconsIcon icon={Cancel01Icon} size={20} aria-hidden="true" />
					</button>
				</div>
			</dialog>
			<figcaption>{switcher}</figcaption>
		</figure>
	)
}

const workspace = [
	{
		shape: 'question', icon: File01Icon,
		title: 'Bring your question.',
		description: 'Type a question, sketch an idea, or upload a worksheet, PDF, or photo.',
	},
	{
		shape: 'explain', icon: PencilIcon,
		title: 'Follow a visual explanation.',
		description: 'See diagrams and equations take shape as Socratica explains each step.',
	},
	{
		shape: 'ask', icon: Cursor01Icon,
		title: 'Explore any detail.',
		description: 'Select part of the board, ask a follow-up, and edit the explanation together.',
	},
	{
		shape: 'interrupt', icon: PauseIcon,
		title: 'Ask mid-lesson.',
		description: 'Pause to ask why a step works. When you’re ready, pick up right where you left off.',
	},
	{
		shape: 'feedback', icon: CheckmarkCircle02Icon,
		title: 'Check your reasoning.',
		description: 'Socratica asks you a question and waits for your answer. If you miss a step, it explains why.',
	},
	{
		shape: 'simulate', icon: FlaskConicalIcon,
		title: 'Run interactive simulations.',
		description: 'Adjust gravity or a pendulum’s length to see how long each swing takes.',
	},
	{
		shape: 'models', icon: Key01Icon,
		title: 'Choose your AI model.',
		description: 'Use your own API key for OpenAI’s GPT, Claude, or Gemini in the Mac app.',
	},
	{
		shape: 'resume', icon: Notebook01Icon,
		title: 'Keep your work together.',
		description: 'Save diagrams and conversations in multi-page notebooks on your Mac.',
	},
] as const

const roadmap = [
	{
		shape: 'graph', icon: ChartLineData01Icon,
		title: 'Graphs you can interact with.',
		description: 'Plot equations, adjust variables, and see what changes. An integrated graphing workspace, inside your notebook.',
	},
	{
		shape: 'geometry', icon: Orbit01Icon,
		title: 'Explore geometry in 3D.',
		description: 'Work through spatial diagrams with clear dimensions, labels, and geometric relationships.',
	},
	{
		shape: 'voice', icon: Mic01Icon,
		title: 'A voice for India.',
		description: 'Speak naturally, learn in Indian languages. Native voice conversations powered by Sarvam AI.',
	},
] as const

export function Capabilities() {
	return (
		<>
			<section className="container section" id="capabilities" aria-labelledby="capabilities-title">
				<h2 id="capabilities-title">Draw, ask, and edit on the same board.</h2>
				<div className="feature-list">
					{workspace.map(({ shape, icon, title, description }) => (
						<article key={shape}>
							<FeatureFigure shape={shape}><HugeiconsIcon icon={icon} size={56} /></FeatureFigure>
							<div>
								<h3>{title}</h3>
								<p>{description}</p>
							</div>
						</article>
					))}
				</div>
			</section>
			<section className="container section" id="coming-soon" aria-labelledby="roadmap-title">
				<h2 id="roadmap-title">More ways to understand.</h2>
				<p>What we’re building next for your notebook.</p>
				<div className="roadmap">
					{roadmap.map(({ shape, icon, title, description }) => (
						<article key={shape}>
							<div className="roadmap-art">
								<FeatureFigure shape={shape}><HugeiconsIcon icon={icon} size={80} /></FeatureFigure>
								{shape === 'geometry' && <span>x² + y² + z² = r²</span>}
							</div>
							<div className="roadmap-copy">
								<h3>{title}</h3>
								<p>{description}</p>
								{shape === 'voice' && (
									<a className="credit" href="https://www.sarvam.ai/" target="_blank" rel="noreferrer">
										Powered by <img src={sarvam} alt="Sarvam AI" width="104" height="24" />
									</a>
								)}
							</div>
						</article>
					))}
				</div>
			</section>
		</>
	)
}
