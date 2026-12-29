
import { writeFileSync } from 'node:fs'
import { compileExpression, plotSamples } from '../client/labs/graphMath.ts'

const domain = { xMin: -8, xMax: 8, yMin: -6, yMax: 10 }
function panel(source, yOffset) {
  const W = 468, H = 224, left = 38, right = W - 17, top = 10, bottom = H - 24
  const getX = (x) => left + (x - domain.xMin) / (domain.xMax - domain.xMin) * (right - left)
  const getY = (y) => bottom - (y - domain.yMin) / (domain.yMax - domain.yMin) * (bottom - top)
  let started = false
  const samples = plotSamples(compileExpression(source).evaluate, 1, domain)
  const path = samples.map((sample) => {
    if (!sample) { started = false; return '' }
    const command = started ? 'L' : 'M'
    started = true
    return `${command}${getX(sample.x).toFixed(1)},${getY(sample.y).toFixed(1)}`
  }).join(' ')
  const breaks = samples.filter((sample) => sample === null).length
  return {
    breaks,
    svg: `<g transform="translate(16,${yOffset})">` +
      `<text x="38" y="0" font-size="15" fill="#26223b" font-family="system-ui">y = ${source}  (breaks in path: ${breaks})</text>` +
      `<rect x="${left}" y="${top + 8}" width="${right - left}" height="${bottom - top}" fill="#fcfcfb" stroke="#dce2e8"/>` +
      `<g transform="translate(0,8)" clip-path="url(#clip${yOffset})">` +
      `<path d="M${left} ${getY(0)}H${right}M${getX(0)} ${top}V${bottom}" fill="none" stroke="#667587" stroke-width="1.2"/>` +
      `<path d="${path}" stroke="#3157a1" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>` +
      `<clipPath id="clip${yOffset}"><rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}"/></clipPath></g>`
  }
}
const first = panel('(x - 1) / abs(x - 1)', 30)
const second = panel('5 * (x - 1) / abs(x - 1)', 292)
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="540" viewBox="0 0 500 540">` +
  `<rect width="500" height="540" fill="#ffffff"/>` + first.svg + second.svg + `</svg>`
writeFileSync('evidence-graph-jump.svg', svg)
writeFileSync('evidence-graph-jump.json', JSON.stringify({ breaks: [first.breaks, second.breaks] }, null, 2))
console.log('breaks', first.breaks, second.breaks)
