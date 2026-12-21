import { useId } from 'react'

// Each cluster has its own composition, like marks made in the margins of a notebook.
const chalkMarks = {
	left: [
		'M16 112 C46 124 88 103 107 80 C127 54 111 46 95 62 C71 87 80 105 110 93 C125 87 139 78 150 68',
		'M116 38 q8 -10 21 -6 m-9 -3 10 3 -5 8',
		'M23 45 Q35 24 49 37 T76 30',
		'M162 37 l15 -17 M170 43 l19 -9 M155 32 l6 -15',
		'M212 63 q14 -18 30 -7 q11 11 -4 19 q-18 6 -23 -5 q-3 -8 8 -9',
		'M160 123 q21 -12 51 -10 M168 130 q18 -6 34 -7',
		'M47 141 l-2 13 M39 146 l14 3',
		'M208 151 q8 -3 15 -3 m6 0 l4 1',
	],
	right: [
		'M91 87 C120 74 165 46 182 50 C196 54 145 81 149 88 C154 96 187 81 205 73',
		'M17 34 q13 -17 36 -15 q16 4 7 14 q-11 12 -29 11 q-15 -1 -10 -10 q6 -9 25 -10',
		'M66 119 q9 10 21 2 m-2 7 6 -8',
		'M83 29 l7 -11 m4 15 l10 -9',
		'M217 29 l5 -12 l3 12 l12 4 l-12 3 l-4 12 l-2 -12 l-11 -4 Z',
		'M23 109 q11 -25 15 -4 t16 -3 t15 -6',
		'M113 144 q15 -6 32 -4 m7 0 l6 1',
		'M187 131 l9 -12 m-1 18 l11 -14 m0 18 l11 -13',
	],
	// Long, single-pencil trails wind between the loose marks at the edge of the board.
	trailLeft: [
		'M20 9 C64 3 85 23 61 35 C33 49 26 12 52 20 C77 28 67 59 45 78 S9 118 23 124 C38 131 49 92 34 99 C16 110 25 144 52 150 S81 168 60 183 S27 212 45 225',
		'M13 53 l-7 5 m15 0 l-6 8 M67 93 q5 -12 10 -4 t10 -2 M16 187 l2 -8 l4 8 l8 2 l-8 3 l-3 7 l-2 -8 l-6 -2 Z',
	],
	trailRight: [
		'M54 4 C80 22 65 39 43 45 S11 66 21 75 C34 89 64 58 46 59 C26 60 21 96 45 106 S80 124 68 136 C53 147 30 126 42 119 C62 108 76 158 52 171 S16 196 31 207 Q41 214 52 204',
		'M16 22 l-5 -6 m13 3 l-2 -9 M72 85 q4 -6 11 -7 M11 151 q6 -6 11 -2 t9 -3 M66 196 l10 -5 m-6 12 l9 -3',
	],
} as const

export function ChalkMarks({ side }: { side: keyof typeof chalkMarks }) {
	const grain = useId()
	const viewBox = side.startsWith('trail') ? '0 0 92 236' : '0 8 260 156'
	return <svg className={`hero-chalk hero-chalk-${side}`} viewBox={viewBox} aria-hidden="true" focusable="false">
		<defs>
			<filter id={grain} x="-5%" y="-15%" width="110%" height="130%" colorInterpolationFilters="sRGB">
				<feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="2" seed="7" result="noise"/>
				<feDisplacementMap in="SourceGraphic" in2="noise" scale="5" result="edge"/>
				<feColorMatrix in="noise" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  6 0 0 0 -2.65"/>
				<feComposite in="edge" operator="in"/>
			</filter>
		</defs>
		<g filter={`url(#${grain})`}>
			{chalkMarks[side].map((path, index) => <path key={path} d={path}
				strokeWidth={index === 0 ? 5 : 3.3}/>)}
		</g>
	</svg>
}
