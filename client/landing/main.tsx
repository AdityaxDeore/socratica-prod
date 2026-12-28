import { DustWord } from './DustWord'
import { useEffect, useRef, useState, type Ref } from 'react'
import { createRoot } from 'react-dom/client'
import { HugeiconsIcon } from '@hugeicons/react'
import { Download02Icon } from '@hugeicons/core-free-icons'
import { Capabilities, LessonPreview } from './Capabilities'
import { ChalkMarks } from './ChalkMarks'
import './landing.css'

const macDownload = 'https://github.com/yash-dot-com/socratica-prod/releases/download/v0.1.0-beta.1/Socratica_0.1.0_aarch64-fixed.dmg'

function Wordmark() {
	return <a className="wordmark" href="/" aria-label="Socratica home">Socratica<span>.</span></a>
}

function DownloadLink({ className }: { className?: string }) {
	return (
		<a className={className} href={macDownload}>
			Download for macOS <HugeiconsIcon icon={Download02Icon} size={16} aria-hidden="true" />
		</a>
	)
}

function SectionLinks() {
	return (
		<ul>
			<li><a href="#showcase">Lesson preview</a></li>
			<li><a href="#capabilities">Features</a></li>
			<li><a href="#questions">FAQs</a></li>
		</ul>
	)
}

function Navbar({ floating = false }) {
	return (
		<div className="container navbar">
			<Wordmark />
			{floating ? (
				<DownloadLink className="action secondary" />
			) : (
				<nav aria-label="Main navigation"><SectionLinks /></nav>
			)}
		</div>
	)
}

function Headline() {
	return (
		<h1 id="landing-title" aria-label="We learn better when we see it, draw it, visualize it, question it, and solve it.">
			We learn better<br />
			<DustWord />
		</h1>
	)
}

function Hero({ copyRef }: { copyRef: Ref<HTMLDivElement> }) {
	return (
		<section className="hero container" aria-labelledby="landing-title">
			<div className="hero-stage">
				<ChalkMarks side="plane" />
				<ChalkMarks side="axes" />
				<ChalkMarks side="cone" />
				<ChalkMarks side="planet" />
				<ChalkMarks side="pyramid" />
				<div className="hero-copy" ref={copyRef}>
					<Headline />
					<p>Socratica draws with you, works through each step, and helps you understand the why behind it&mdash;all on a shared whiteboard.</p>
					<DownloadLink className="action primary" />
				</div>
			</div>
			<LessonPreview />
		</section>
	)
}

const questions = [
	['What is Socratica?', 'Socratica is an AI that draws, explains, and works through problems with you on a shared whiteboard. Ask a question, sketch an idea, or point to something already on the board.'],
	['How is it different from asking a chatbot?', 'The board is part of the conversation. Socratica can use your visible work and selected shapes as context, then add or change diagrams and equations on that same canvas. You can draw alongside it and ask about a specific part.'],
	['Is it only for maths?', 'Maths is a natural starting point, but you can also explore physics concepts, algorithms, software architecture, and other ideas that benefit from a visual explanation. Start with your own question rather than a fixed set of lessons.'],
	['Can I use my own worksheets?', 'Yes. Attach an image or PDF from the notebook, or start with your own sketch. Ask about the problem you want to understand and add follow-up questions as you work.'],
	['Can I change what Socratica draws?', 'Yes. The canvas is editable. You can move, draw, and annotate objects yourself, and use the board-change controls to review or undo the tutor’s changes.'],
	['Where is my work saved?', 'Socratica saves your notebooks locally on your Mac. They don’t sync across devices.'],
	['How do I install Socratica?', 'You’ll need a Mac with Apple silicon. Download the disk image, open it, and drag Socratica into your Applications folder.'],
	['Will every explanation be correct?', 'AI can make mistakes in calculations and drawings. Ask to see the reasoning, check the steps, and compare equations with the diagram. Important answers still deserve an independent check.'],
] as const

function FAQ() {
	return (
		<section className="container faq" id="questions" aria-labelledby="faq-title">
			<h2 id="faq-title">FAQs</h2>
			<div>
				{questions.map(([question, answer]) => (
					<details key={question}>
						<summary>{question}</summary>
						<p>{answer}</p>
					</details>
				))}
			</div>
		</section>
	)
}

function LandingPage() {
	const heroCopy = useRef<HTMLDivElement>(null)
	const [showNavbar, setShowNavbar] = useState(false)

	useEffect(() => {
		if (!showNavbar) return
		const preview = document.querySelector('#showcase > .workspace')
		const wordmark = document.querySelector<HTMLElement>('.floating-nav .wordmark')
		if (!preview || !wordmark) return

		const updateContrast = () => {
			const slide = preview.querySelector('[aria-hidden=false]')
			const { top, bottom } = (slide ?? preview).getBoundingClientRect()
			const center = wordmark.offsetTop + wordmark.offsetHeight / 2
			wordmark.classList.toggle('over-lesson', top <= center && center < bottom)
		}
		updateContrast()
		window.addEventListener('scroll', updateContrast, { passive: true })
		window.addEventListener('resize', updateContrast)
		return () => {
			window.removeEventListener('scroll', updateContrast)
			window.removeEventListener('resize', updateContrast)
		}
	}, [showNavbar])

	useEffect(() => {
		if (!heroCopy.current) return
		let lastY = window.scrollY
		function onScroll() {
			const y = window.scrollY
			if (Math.abs(y - lastY) < 10) return
			setShowNavbar(y > lastY)
			lastY = y
		}
		const observer = new IntersectionObserver(([entry]) => {
			const pastHero = entry.boundingClientRect.bottom <= 0
			setShowNavbar(pastHero)
			lastY = window.scrollY
			if (pastHero) window.addEventListener('scroll', onScroll, { passive: true })
			else window.removeEventListener('scroll', onScroll)
		})
		observer.observe(heroCopy.current)
		return () => {
			observer.disconnect()
			window.removeEventListener('scroll', onScroll)
		}
	}, [])

	return (
		<>
			<a className="skip" href="#landing-main">Skip to content</a>
			<div className="sky" aria-hidden="true" />
			<header id="top">
				<Navbar />
				<div className="floating-nav" inert={!showNavbar}>
					<Navbar floating />
				</div>
			</header>
			<main id="landing-main">
				<Hero copyRef={heroCopy} />
				<Capabilities />
				<FAQ />
				<section className="container cta" id="download" aria-labelledby="cta-title">
					<h2 id="cta-title">Bring your next question.</h2>
					<p>Available exclusively for Macs with Apple silicon.</p>
					<DownloadLink className="action primary" />
				</section>
			</main>
			<div className="footer-scene">
				<div className="sky" aria-hidden="true" />
				<footer className="container">
					<div className="footer-main">
						<Wordmark />
						<p>For the joy of <span>figuring it out.
							<svg viewBox="0 0 112 10" aria-hidden="true">
								<path d="M2 7 Q56 -2 110 4 Q71 3 39 8" />
							</svg>
						</span></p>
					</div>
					<ChalkMarks side="footer" />
					<nav aria-label="Footer navigation">
						<SectionLinks />
					</nav>
					<div className="footer-bottom">
						<span>AI can make mistakes. Keep asking questions.</span>
						<span>© {new Date().getFullYear()} Socratica</span>
					</div>
				</footer>
			</div>
		</>
	)
}

createRoot(document.getElementById('root')!).render(<LandingPage />)
