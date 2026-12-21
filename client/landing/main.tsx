import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ChalkMarks } from './ChalkMarks'
import icon from './icon.png'
import './landing.css'

const repository = 'https://github.com/yash-dot-com/socratica-prod'
const lesson = [
	{
		label: 'Question',
		image: '/post4.jpeg',
		alt: 'A Kubernetes diagram beside a question about what replaces a deleted Pod and keeps its address stable.',
	},
	{
		label: 'Feedback',
		image: '/post5.jpeg',
		alt: 'The tutor explains how a ReplicaSet replaces the Pod and a Service keeps the address stable.',
	},
]

function LessonPreview() {
	const [step, setStep] = useState(0)
	const { image, alt } = lesson[step]
	return (
		<figure className="preview">
			<ChalkMarks side="trailLeft" />
			<ChalkMarks side="trailRight" />
			<a className="workspace" href={image} aria-label="View the lesson screenshot at full size">
				<img src={image} alt={alt} fetchPriority="high" />
			</a>
			<figcaption>
				<span>How Kubernetes runs an app</span>
				<div role="group" aria-label="Lesson preview">
					{lesson.map(({ label }, index) => (
						<button key={label} aria-pressed={step === index} onClick={() => setStep(index)}>
							{label}
						</button>
					))}
				</div>
			</figcaption>
		</figure>
	)
}

function LandingPage() {
	return (
		<>
			<a className="skip" href="#main">Skip to content</a>
			<header>
				<a className="brand" href="/"><img src={icon} width="40" height="40" alt="" />Socratica</a>
				<nav>
					<a href="#features">Features</a>
					<a href="/app">Open whiteboard <span aria-hidden="true">↗</span></a>
				</nav>
			</header>
			<main id="main">
				<section className="hero" aria-labelledby="hero-title">
					<div className="landing-intro">
						<ChalkMarks side="left" />
						<h1 id="hero-title">Ask a question.<br /><em>Visualize it.</em></h1>
						<ChalkMarks side="right" />
					</div>
					<p>Socratica is an AI tutor that draws on a whiteboard you can edit.</p>
					<a className="download" href="#mac">
						<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
							<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
						</svg>
						Get the Mac beta
					</a>
					<LessonPreview />
				</section>
				<section className="chapter" id="features">
					<h2>Work it out <em>together.</em></h2>
					<div className="features">
						<article>
							<h3>Draw on the same board</h3>
							<p>Ask for a diagram, move the pieces around, then select a part to ask about it.</p>
						</article>
						<article>
							<h3>Check your understanding</h3>
							<p>Follow a lesson one step at a time. At a checkpoint, try an answer and get feedback beside the diagram.</p>
						</article>
						<article>
							<h3>Run a simulation</h3>
							<p>Change the angle of a throw or the length of a pendulum. Scrub through time to see how the motion changes.</p>
						</article>
					</div>
				</section>
				<section className="chapter mac" id="mac">
					<img src={icon} width="84" height="84" alt="" />
					<h2>Socratica <em>for Mac.</em></h2>
					<p>Beta for Apple silicon. Connect your own API key, Codex CLI, or Claude Code to use the tutor.</p>
					<a className="download" href={repository + '/releases/download/v0.1.0-beta.1/Socratica_0.1.0_aarch64-fixed.dmg'}>Download for macOS</a>
					<p className="note">Apple hasn’t notarized this beta, so macOS may block it. <a href={repository + '#macos'}>Installation guide</a></p>
				</section>
			</main>
			<footer>
				<a className="brand" href="/">Socratica</a>
				<a href={repository}>GitHub <span aria-hidden="true">↗</span></a>
			</footer>
		</>
	)
}

createRoot(document.getElementById('root')!).render(<LandingPage />)
