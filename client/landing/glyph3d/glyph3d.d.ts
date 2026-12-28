interface Options {
	shape: string
	ground: string
	palette: string
	colors: string
	signs: string
	grid: string
	cell: number
	zoom: number
	bright: number
	glow: number
	variation: number
	spin: number
	clock: 'manual'
	hover: boolean
	intro: boolean
}

export function mount(canvas: HTMLCanvasElement, options: Partial<Options>): {
	set(options: Partial<Options>): boolean
	shape(): { view: [number, number] }
	renderAt(seconds: number): void
	destroy(): void
}
