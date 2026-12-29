
import { writeFileSync } from 'node:fs'
import { FocusedColor, asColor } from '../shared/format/FocusedColor.ts'

// Diagram-palette light swatches for the colours involved.
const swatches = { red: '#985469', 'light-red': '#a05b4b', violet: '#78648f', 'light-violet': '#73678e', black: '#1d1d1d' }
const rows = ['pink', 'light-pink'].map((name) => {
  const accepted = FocusedColor.safeParse(name).success
  const mapped = asColor(name)
  return { name, accepted, mapped, hex: swatches[mapped] ?? '#888' }
})
writeFileSync('evidence-focused-color.json', JSON.stringify({ rows }, null, 2))
const rowSvg = rows.map((row, i) => {
  const y = 92 + i * 74
  return `<circle cx="70" cy="${y}" r="26" fill="${row.hex}"/>` +
    `<text x="116" y="${y - 6}" font-size="21" fill="#26223b" font-family="system-ui">color: "${row.name}"</text>` +
    `<text x="116" y="${y + 24}" font-size="17" fill="${row.accepted ? '#087264' : '#b3261e'}" font-family="system-ui">` +
    (row.accepted ? `schema accepts it, shape colour: ${row.mapped}` : `schema REJECTS it, action fails validation`) + `</text>`
}).join('')
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="290" viewBox="0 0 760 290">` +
  `<rect width="760" height="290" fill="#fcfcfb"/>` +
  `<text x="36" y="44" font-size="24" font-weight="600" fill="#26223b" font-family="system-ui">FocusedColor schema: pink / light-pink</text>` +
  rowSvg + `</svg>`
writeFileSync('evidence-focused-color.svg', svg)
console.log(JSON.stringify(rows))
