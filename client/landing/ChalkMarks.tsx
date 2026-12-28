import { useId } from 'react'

function PaperPlane({ trail = true }: { trail?: boolean }) {
	return (
		<>
			{/* A loose loop in the flight path, ending just behind the fold. */}
			{trail && <path strokeDasharray="6 7" strokeWidth="2.4" d="M9 125 C30 153 87 158 100 124 C109 99 76 101 76 126 C76 155 121 154 155 91" />}
			<path d="M119 64 Q177 50 250 16 Q230 53 207 110 L167 83 L142 105 L149 77 Z" />
			<path d="M149 77 Q194 49 247 18 Q207 52 167 83 M143 103 L160 78 L169 83" />
			<path className="chalk-shading" d="M151 79 l2 6 3 -9 2 4 3 -7 3 1 7 -6 4 -1 12 -10 M145 96 L151 84 M206 104 Q220 76 227 60 M129 65 L181 48" />
			<path d="M97 37 l-8 -11 M104 32 l-2 -15 M90 46 l-13 -4" />
		</>
	)
}

function RingedPlanet() {
	return (
		<>
			<g transform="rotate(-23 127 89)">
				<path d="M72 91 C70 53 99 30 131 32 C169 34 185 66 182 93 M180 104 C163 159 91 157 75 104" />
				<path d="M72 76 C-6 83 9 108 122 106 C239 105 262 84 181 76 M181 84 C226 88 182 96 126 96 C75 97 31 90 72 85" />
				<path className="chalk-shading" d="M84 64 Q95 40 121 37 M155 47 l13 18 M158 57 l14 21 M161 70 l12 16 M160 80 l7 11 M156 86 l4 6 M164 106 l3 5 M155 107 l8 11 M146 109 l11 15 M140 113 l10 16 M135 120 l8 12 M128 126 l6 9 M94 130 Q112 143 130 141 M54 100 Q77 109 140 109" />
			</g>
			<path d="M40 36 Q53 35 56 17 Q57 33 70 35 Q58 38 56 52 Q54 39 40 36 Z M203 129 Q213 127 215 114 Q216 127 227 128 Q217 130 215 142 Q213 131 203 129 Z" />
			<path d="M244 74 l1 11 M239 80 l11 -1 M21 69 l1 6 M18 72 l7 -1" />
		</>
	)
}

function Axes() {
	return (
		<>
			<path d="M52 78 Q50 46 53 17 M45 28 L53 16 L59 28 M52 78 L111 100 L99 89 M109 99 L95 101 M51 78 L17 109 L22 95 M17 109 L31 106" />
			<circle cx="52" cy="78" r="4" fill="white" />
			<path d="M47 4 h12 l-13 8 12 0 M117 98 l8 8 M116 106 l10 -10 M7 108 l3 7 8 -2 M10 115 l-6 7" />
			<path strokeDasharray="4 6" d="M53 41 L96 57 L96 93" />
		</>
	)
}

function Cone() {
	return (
		<>
			<path d="M15 91 Q36 44 63 7 L111 91 C126 124 1 122 15 91 Z M64 8 Q60 66 62 113" />
			<path strokeDasharray="5 6" d="M15 92 C23 68 104 70 112 93" />
			<path className="chalk-shading" d="M67 39 l7 -5 M67 53 l12 -9 M66 67 l19 -13 M66 80 l25 -15 M67 94 l31 -18 M67 105 l38 -21 M80 107 l27 -15" />
		</>
	)
}

function Pyramid() {
	return (
		<>
			<path d="M11 84 L63 9 Q90 48 117 78 L67 115 Z M62 10 L67 114" />
			<path strokeDasharray="5 6" d="M12 84 L58 61 L116 78 M58 61 L62 10" />
			<path className="chalk-shading" d="M61 30 L48 39 M60 44 L36 58 M59 57 L26 77 M60 70 L31 88 M60 82 L43 95 M61 95 l-7 5" />
		</>
	)
}

function FooterSketch() {
	return (
		<>
			<g transform="translate(38 78) scale(.48)" strokeWidth="4.5">
				<RingedPlanet />
			</g>
			<g transform="translate(193 45) scale(.86)">
				<PaperPlane trail={false} />
			</g>
			<path strokeDasharray="5 7" strokeWidth="2.2" d="M207 224 C165 159 270 127 276 158 C283 192 195 190 225 144 C243 117 282 144 317 119" />
			<g transform="rotate(-7 209 248)">
				{/* Open pages and the edges of the cover. */}
				<path d="M209 240 Q181 215 139 218 L119 265 Q175 261 208 286 Q237 261 299 264 L278 217 Q237 215 209 240 L208 285" />
				<path d="M134 229 L127 229 L107 274 Q168 270 200 291 Q208 299 217 290 Q249 270 310 273 L290 228 L284 228" />
				<path className="chalk-shading" d="M148 231 Q174 231 196 244 M144 240 Q170 239 195 252 M140 249 Q161 248 175 254 M222 243 Q243 231 269 230 M223 252 Q244 240 274 239 M225 260 Q238 253 253 251 M123 269 Q163 265 193 281 M224 281 Q252 267 295 268" />
			</g>
			<path d="M355 203 Q373 201 375 179 Q377 200 394 202 Q378 205 375 225 Q372 205 355 203 Z M76 213 Q87 211 89 198 Q91 210 101 212 Q90 214 89 226 Q87 215 76 213 Z" />
			<path d="M174 97 l2 12 m-7 -5 12 -2 M410 160 l-1 10 m-5 -6 11 2 M333 259 l2 10 m-6 -4 10 -2" />
		</>
	)
}

const drawings = { plane: PaperPlane, planet: RingedPlanet, axes: Axes, cone: Cone, pyramid: Pyramid, footer: FooterSketch }

export function ChalkMarks({ side }: { side: keyof typeof drawings }) {
	const Drawing = drawings[side]
	const small = side !== 'plane' && side !== 'planet'
	const grain = useId()
	return (
		<svg className={side === 'footer' ? 'footer-chalk' : `hero-chalk hero-chalk-${side}`}
			viewBox={side === 'footer' ? '0 0 480 320' : small ? '0 0 130 130' : '0 0 264 172'} aria-hidden="true" focusable="false">
			<defs>
				<filter id={grain} colorInterpolationFilters="sRGB">
					<feTurbulence type="fractalNoise" baseFrequency=".52" numOctaves="2" seed="7" result="noise" />
					<feDisplacementMap in="SourceGraphic" in2="noise" scale="2.8" result="edge" />
					<feColorMatrix in="noise" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  4 0 0 0 -1.06" />
					<feComposite in="edge" operator="in" />
				</filter>
			</defs>
			<g filter={`url(#${grain})`}>
				<Drawing />
			</g>
		</svg>
	)
}
