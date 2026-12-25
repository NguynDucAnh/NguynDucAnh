// Draws every SVG in assets/ (dark + light). Run: node build.mjs
import assert from 'node:assert'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`
const MONO = `ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace`
const themes = {
  dark: { panel: '#0b0e14', line: '#222a38', cell: '#151b26', dim: ['#10264f', '#163a7d', '#1d4ed8'], name: '#5b9bff', flash: '#e2eeff', ink: '#f0f4fb', soft: '#9aa7bb', mark: '#34d399', chip: '#121824' },
  light: { panel: '#f7f8fb', line: '#d9dfea', cell: '#e9edf4', dim: ['#d3e2ff', '#a9c8ff', '#6ea3fb'], name: '#1d4ed8', flash: '#7db0ff', ink: '#0f172a', soft: '#526075', mark: '#10a874', chip: '#ffffff' },
}
// Fixed seed: the same picture on every build.
let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

const svg = (w, h, title, css, body, t) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}"><title>${title}</title><style>${css}.still{display:none}@media (prefers-reduced-motion:reduce){*{animation:none!important}.anim{display:none}.still{display:inline}}</style><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="12" fill="${t.panel}" stroke="${t.line}"/>${body}</svg>`

const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')

const GLYPHS = {
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10101', '10011', '10001', '10001'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
}

function banner(t) {
  seed = 7
  const P = 15, COLS = 56, ROWS = 11, ox = 21.5, oy = 22, top = 2
  const at = (c, r) => `x="${ox + c * P}" y="${oy + r * P}"`
  let css = `.n{fill:var(--c);animation:in .5s both,wave 7s 2s infinite}.d{animation:tw 5s infinite}@keyframes in{from{opacity:0}}@keyframes wave{0%,14%,100%{fill:var(--c)}6%{fill:${t.flash}}}@keyframes tw{50%{opacity:.25}}`
  let body = `<defs>${[['e', t.cell], ['l', t.mark]].map(([id, f]) => `<pattern id="${id}" x="${ox}" y="${oy}" width="${P}" height="${P}" patternUnits="userSpaceOnUse"><rect width="12" height="12" rx="2.5" fill="${f}"/></pattern>`).join('')}</defs><rect x="${ox}" y="${oy}" width="${COLS * P - 3}" height="${ROWS * P - 3}" fill="url(#e)"/>`
  const used = new Set()
  let col = 2
  for (const ch of 'DUC ANH') {
    if (ch === ' ') { col += 2; continue }
    GLYPHS[ch].forEach((row, r) => [...row].forEach((bit, c) => {
      if (bit !== '1') return
      const x = col + c, y = top + r
      used.add(`${x},${y}`)
      const d = ((x + y) * 0.03).toFixed(2)
      body += `<rect class="n" ${at(x, y)} width="12" height="12" rx="2.5" style="--c:${mix(t.name, t.mark, (x - 2) / 38)};animation-delay:${d}s,${(2 + x * 0.04 + y * 0.03).toFixed(2)}s"/>`
    }))
    col += 6
  }
  // Quiet activity around the name; keep one empty cell around each letter cell.
  const near = (x, y) => [-1, 0, 1].some((a) => [-1, 0, 1].some((b) => used.has(`${x + a},${y + b}`)))
  for (let x = 0; x < 41; x++) for (let y = 0; y < ROWS; y++)
    if (!near(x, y) && rnd() < 0.3) body += `<rect class="d" ${at(x, y)} width="12" height="12" rx="2.5" fill="${t.dim[rnd() < 0.7 ? 0 : 1]}" style="animation-delay:-${(rnd() * 5).toFixed(1)}s"/>`
  // Equalizer: whole cells switch on and off, so it steps instead of sliding.
  for (let i = 0; i < 13; i++) {
    const mid = 3 + 4 * Math.sin((i / 12) * Math.PI)
    const levels = Array.from({ length: 10 }, () => Math.max(1, Math.min(9, Math.round(mid + (rnd() - 0.5) * 5))))
    const clip = (n) => `clip-path:inset(${(ROWS - n) * P}px 0 0 0)`
    css += `.q${i}{${clip(levels[0])};animation:q${i} ${(2.8 + rnd()).toFixed(1)}s step-end infinite}@keyframes q${i}{${levels.map((n, k) => `${k * 10}%{${clip(n)}}`).join('')}}`
    body += `<rect class="q${i}" x="${ox + (42 + i) * P}" y="${oy}" width="12" height="${ROWS * P - 3}" fill="url(#l)"/>`
  }
  body += `<text x="22" y="224" font-family="${SANS}" font-size="24" font-weight="600" fill="${t.ink}">Frontend &amp; Full-Stack Developer</text><text x="22" y="250" font-family="${SANS}" font-size="15" fill="${t.soft}">Software Engineering at FPT University, Ho Chi Minh City</text>`
  return svg(880, 272, 'Duc Anh, Frontend and Full-Stack Developer', css, body, t)
}

function harmonia(t) {
  const T = 6, x0 = 30, span = 340
  const notes = [[62, 4], [100, 2], [138, 3], [176, 1], [226, 0], [264, 2], [302, 1], [340, 3]]
  let body = [0, 1, 2, 3, 4].map((i) => `<path d="M${x0} ${48 + i * 12}H${x0 + span}" stroke="${t.soft}" stroke-opacity=".45"/>`).join('')
  body += [x0, 201, x0 + span].map((x) => `<path d="M${x} 48V96" stroke="${t.soft}" stroke-opacity=".6"/>`).join('')
  notes.forEach(([x, p], i) => {
    const y = 54 + p * 9
    body += `<g class="k" style="animation-delay:${(((x - x0) / span) * T - 0.1).toFixed(2)}s"><ellipse cx="${x}" cy="${y}" rx="7.5" ry="5.5" transform="rotate(-20 ${x} ${y})"/><path d="M${x + 7} ${y - 2}V24" stroke="currentColor" stroke-width="2"/></g>`
    if (i % 2 === 0) body += `<path d="M${x + 6} 25H${notes[i + 1][0] + 8}" stroke="${t.name}" stroke-width="5"/>`
  })
  seed = 21
  for (let i = 0; i < 57; i++) {
    const h = 4 + Math.abs(Math.sin(i * 0.42)) * 16 * (0.5 + rnd() * 0.5)
    body += `<rect class="b" x="${x0 + i * 6}" y="${(134 - h / 2).toFixed(1)}" width="3" height="${h.toFixed(1)}" rx="1.5" style="animation-delay:${((i / 57) * T).toFixed(2)}s"/>`
  }
  body += `<path class="p" d="M${x0} 16V150" stroke="${t.mark}" stroke-width="2"/>`
  return svg(400, 166, 'Sheet music with a playhead and a waveform', `.k{color:${t.name};fill:currentColor;animation:k ${T}s infinite}.b{fill:${t.dim[2]};animation:b ${T}s infinite}.p{animation:p ${T}s linear infinite}@keyframes k{0%,12%,100%{color:${t.name}}3%{color:${t.mark}}}@keyframes b{0%{fill:${t.mark}}14%,100%{fill:${t.dim[2]}}}@keyframes p{to{transform:translateX(${span}px)}}`, body, t)
}

function skillhub(t) {
  const n = [[70, 52], [70, 118], [200, 83], [330, 46], [330, 120], [200, 28], [200, 140]]
  const edges = [[0, 2], [1, 2], [2, 3], [2, 4], [0, 5], [5, 3], [1, 6], [6, 4]]
  let css = `.m{animation-iteration-count:infinite;animation-direction:alternate;animation-timing-function:ease-in-out}.r{transform-box:fill-box;transform-origin:center;animation:r 3s ease-out infinite}@keyframes r{from{opacity:.7}to{transform:scale(1.9);opacity:0}}`
  let body = edges.map(([a, b]) => `<path d="M${n[a]}L${n[b]}" stroke="${t.dim[1]}" stroke-width="2"/>`).join('')
  edges.forEach(([a, b], i) => {
    css += `@keyframes m${i}{to{transform:translate(${n[b][0] - n[a][0]}px,${n[b][1] - n[a][1]}px)}}`
    body += `<circle class="m" cx="${n[a][0]}" cy="${n[a][1]}" r="4.5" fill="${i % 3 ? t.name : t.mark}" style="animation-name:m${i};animation-duration:${2.4 + (i % 4) * 0.5}s"/>`
  })
  body += `<circle class="r" cx="200" cy="83" r="24" fill="none" stroke="${t.name}" stroke-width="2"/>`
  body += n.map(([x, y], i) => {
    const s = i === 2 ? 1.4 : 1
    return `<g transform="translate(${x} ${y}) scale(${s})"><circle r="17" fill="${t.panel}" stroke="${t.name}" stroke-width="2"/><circle cy="-4" r="4.5" fill="${t.name}"/><path d="M-8 9a8 7 0 0 1 16 0z" fill="${t.name}"/></g>`
  }).join('')
  return svg(400, 166, 'People exchanging skills through a shared hub', css, body, t)
}

function documind(t) {
  const line = (x, y, w, f = t.soft, o = 0.4) => `<rect x="${x}" y="${y}" width="${w}" height="6" rx="3" fill="${f}" fill-opacity="${o}"/>`
  let body = `<path d="M60 18h92l28 28v102a6 6 0 0 1-6 6H60a6 6 0 0 1-6-6V24a6 6 0 0 1 6-6z" fill="${t.chip}" stroke="${t.name}" stroke-width="2"/><path d="M152 18v22a6 6 0 0 0 6 6h22" fill="none" stroke="${t.name}" stroke-width="2"/>`
  body += line(70, 38, 58, t.name, 1) + line(70, 60, 92) + line(70, 74, 80)
  body += `<rect class="h" x="66" y="87" width="102" height="28" rx="4" fill="${t.mark}" fill-opacity=".35"/>` + line(70, 92, 92, t.ink, 0.75) + line(70, 105, 70, t.ink, 0.75) + line(70, 126, 86) + line(70, 139, 52)
  body += `<path class="c" pathLength="100" d="M170 101C205 101 205 88 236 88" fill="none" stroke="${t.mark}" stroke-width="2"/>`
  body += `<g class="a"><path d="M246 48h102a8 8 0 0 1 8 8v62a8 8 0 0 1-8 8h-84l-14 13v-13h-4a8 8 0 0 1-8-8V56a8 8 0 0 1 8-8z" fill="${t.name}" fill-opacity=".14" stroke="${t.name}" stroke-width="2"/>${line(252, 64, 88, t.ink, 0.75)}${line(252, 78, 74, t.ink, 0.75)}<rect x="252" y="94" width="34" height="20" rx="5" fill="${t.mark}"/><text x="269" y="108.5" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="700" fill="#04150e">[1]</text></g>`
  return svg(400, 166, 'A highlighted passage cited in an AI answer', `.h{transform-box:fill-box;transform-origin:left;animation:h 6s infinite}.c{stroke-dasharray:100;animation:c 6s infinite}.a{animation:a 6s infinite}@keyframes h{0%,4%{transform:scaleX(0)}18%,100%{transform:none}}@keyframes c{0%,18%{stroke-dashoffset:100}32%,100%{stroke-dashoffset:0}}@keyframes a{0%,28%{opacity:.25}38%,94%{opacity:1}100%{opacity:.25}}`, body, t)
}

function portfolio(t) {
  // Icosahedron with a vertex on the spin axis: 72 degrees brings it back onto itself, so the loop is seamless.
  const ring = (y, off) => Array.from({ length: 5 }, (_, i) => [0.8944 * Math.cos(((i * 72 + off) * Math.PI) / 180), y, 0.8944 * Math.sin(((i * 72 + off) * Math.PI) / 180)])
  const V = [[0, 1, 0], ...ring(0.4472, 0), ...ring(-0.4472, 36), [0, -1, 0]]
  const E = []
  V.forEach((a, i) => V.forEach((b, j) => { if (i < j && Math.hypot(...a.map((v, k) => v - b[k])) < 1.1) E.push([i, j]) }))
  assert.equal(E.length, 30)
  const F = 12, tilt = 0.42
  const pt = (v, f) => {
    const a = ((f / F) * 72 * Math.PI) / 180
    const x = v[0] * Math.cos(a) + v[2] * Math.sin(a), z = v[2] * Math.cos(a) - v[0] * Math.sin(a)
    const y = v[1] * Math.cos(tilt) - z * Math.sin(tilt), d = v[1] * Math.sin(tilt) + z * Math.cos(tilt)
    return [200 + x * 66, 83 - y * 66, d]
  }
  const frames = Array.from({ length: F + 1 }, (_, f) => f)
  const path = ([a, b], f) => { const p = pt(V[a], f), q = pt(V[b], f); return `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}` }
  const op = ([a, b], f) => (0.16 + 0.84 * Math.max(0, Math.min(1, 0.5 + (pt(V[a], f)[2] + pt(V[b], f)[2]) / 1.7))).toFixed(2)
  let body = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path d="M${40 + i * 40} 16V150" stroke="${t.line}"/>`).join('') + [0, 1, 2, 3].map((i) => `<path d="M16 ${23 + i * 40}H384" stroke="${t.line}"/>`).join('')
  body += `<g fill="none" stroke="${t.name}" stroke-width="2.5" stroke-linecap="round"><g class="still">${E.map((e) => `<path d="${path(e, 3)}" stroke-opacity="${op(e, 3)}"/>`).join('')}</g><g class="anim">${E.map((e) => `<path d="${path(e, 0)}"><animate attributeName="d" dur="5s" repeatCount="indefinite" values="${frames.map((f) => path(e, f)).join(';')}"/><animate attributeName="stroke-opacity" dur="5s" repeatCount="indefinite" values="${frames.map((f) => op(e, f)).join(';')}"/></path>`).join('')}</g></g>`
  return svg(400, 166, 'A rotating wireframe solid', '', body, t)
}

function stack(t) {
  const rows = {
    Frontend: [['TypeScript', '#3178c6'], ['React', '#22b8dc'], ['Next.js', '#8b949e'], ['Ant Design', '#1677ff'], ['MUI', '#007fff'], ['TanStack Query', '#ff4154'], ['Three.js', '#8b949e']],
    Backend: [['NestJS', '#e0234e'], ['Express', '#8b949e'], ['PostgreSQL', '#4169e1'], ['Prisma', '#5a67d8'], ['MongoDB', '#47a248']],
    Quality: [['Vitest', '#8ab020'], ['Playwright', '#2ead33'], ['ESLint', '#6358d4'], ['Vite', '#9468fe'], ['Turborepo', '#ef4a6b']],
  }
  let body = ''
  Object.entries(rows).forEach(([label, items], r) => {
    const y = 20 + r * 44
    let x = 112
    body += `<text x="22" y="${y + 20.5}" font-family="${SANS}" font-size="14" font-weight="600" fill="${t.ink}">${label}</text>`
    for (const [name, color] of items) {
      const w = Math.round(name.length * 7.3 + 38)
      body += `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w}" height="31" rx="8" fill="${t.chip}" stroke="${t.line}"/><rect x="${x + 11}" y="${y + 11}" width="10" height="10" rx="2.5" fill="${color}"/><text x="${x + 28}" y="${y + 20.5}" font-family="${MONO}" font-size="12" fill="${t.ink}">${name}</text>`
      x += w + 8
    }
    assert(x <= 872, `${label} row is too wide: ${x}`)
  })
  return svg(880, 160, 'Frontend: TypeScript, React, Next.js, Ant Design, MUI, TanStack Query, Three.js. Backend: NestJS, Express, PostgreSQL, Prisma, MongoDB. Quality: Vitest, Playwright, ESLint, Vite, Turborepo.', '', body, t)
}

mkdirSync('assets', { recursive: true })
for (const [mode, t] of Object.entries(themes))
  for (const [name, draw] of Object.entries({ banner, harmonia, skillhub, documind, portfolio, stack }))
    writeFileSync(`assets/${name}-${mode}.svg`, draw(t))

// preview.html is local only: the README in both themes, roughly as GitHub frames it.
const readme = readFileSync('README.md', 'utf8')
const only = (mode) => readme.replace(/<source[^>]*>/g, '').replace(/-light\.svg/g, `-${mode}.svg`)
writeFileSync('preview.html', `<!doctype html><meta charset="utf-8"><title>Profile preview</title><style>body{margin:0;font:16px/1.5 ${SANS}}section{padding:32px 16px}main{max-width:846px;margin:auto;padding:24px;border:1px solid var(--b);border-radius:6px}img{max-width:100%;vertical-align:middle}a{color:var(--a);text-decoration:none}table{border-collapse:collapse;margin:0 0 16px}td{border:1px solid var(--b);padding:6px 13px}h3{margin:24px 0 16px;font-size:20px}.dark{background:#0d1117;color:#f0f6fc;--b:#3d444d;--a:#4493f8}.light{background:#fff;color:#1f2328;--b:#d1d9e0;--a:#0969da}</style>${['dark', 'light'].map((m) => `<section class="${m}"><main>${only(m)}</main></section>`).join('')}`)
