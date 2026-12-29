import { DustWord } from './DustWord'
import { useEffect, useRef, useState, type Ref } from 'react'
import { createRoot } from 'react-dom/client'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Download02Icon } from '@hugeicons/core-free-icons'
import { Capabilities, LessonPreview } from './Capabilities'
import { ChalkMarks } from './ChalkMarks'
import appIcon from './icon.png'
import './landing.css'

const macDownload = 'https://github.com/yash-dot-com/socratica-prod/releases/download/v1.0.0/Socratica_1.0.0_aarch64.dmg'

function Wordmark() {
	return <a className="wordmark" href="/" aria-label="Socratica home">Socratica<span>.</span></a>
}

function showInstallGuide() {
	document.querySelector<HTMLDialogElement>('#install-guide')?.showModal()
}

function DownloadLink({ className }: { className?: string }) {
	return (
		<a className={className} href={macDownload} aria-haspopup="dialog" onClick={showInstallGuide}>
			Download for macOS <HugeiconsIcon icon={Download02Icon} size={16} aria-hidden="true" />
		</a>
	)
}

function InstallGuide() {
	const dialog = useRef<HTMLDialogElement>(null)
	return (
		<dialog ref={dialog} id="install-guide" aria-labelledby="install-title"
			onClick={event => {
				if (event.target === event.currentTarget) dialog.current?.close()
			}}>
			<div className="install-content">
				<div className="install-heading">
					<img src={appIcon} width="52" height="52" alt="" />
					<div>
						<h2 id="install-title">Install Socratica</h2>
						<p>For Macs with Apple silicon</p>
					</div>
					<button aria-label="Close installation guide" onClick={() => dialog.current?.close()}>
						<HugeiconsIcon icon={Cancel01Icon} size={18} aria-hidden="true" />
					</button>
				</div>
				<ol>
					<li>Open the <strong>.dmg</strong> file in Downloads.</li>
					<li>Drag <strong>Socratica</strong> into <strong>Applications</strong>, then open it from there.</li>
				</ol>
				<div className="install-help">
					<h3>If macOS can’t verify Socratica</h3>
					<p>Apple hasn’t notarized this version. Only continue if you trust the download from <a href="https://github.com/yash-dot-com/socratica-prod/releases/tag/v1.0.0" target="_blank" rel="noopener noreferrer">our GitHub release</a>.</p>
					<p>Go to <strong>System Settings → Privacy &amp; Security</strong>. Under <strong>Security</strong>, find Socratica, click <strong>Open Anyway</strong> and confirm. This option stays available for about an hour after you try to open the app.</p>
					<p>If macOS reports malware or damage, don’t open the app.</p>
				</div>
				<div className="install-actions">
					<a href="https://support.apple.com/en-us/102445" target="_blank" rel="noopener noreferrer">Apple’s safety guide</a>
					<button className="action primary" onClick={() => dialog.current?.close()}>Got it</button>
				</div>
			</div>
		</dialog>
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
	['How do I install Socratica?', <>On a Mac with Apple silicon, open the downloaded disk image and drag Socratica into Applications. If macOS can’t verify the app, <button className="install-link" aria-haspopup="dialog" onClick={showInstallGuide}>see the installation guide</button>.</>],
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
			<InstallGuide />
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
