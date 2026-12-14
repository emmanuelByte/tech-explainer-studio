// Generates the studio's sound effects in code (deterministic, no samples, no licences).
// Writes videos/_sfx/<name>.wav (mono, 16-bit, 48 kHz). Run: node studio/scripts/make-sounds.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const OUT = join(ROOT, 'videos', '_sfx')
const SR = 48000

// deterministic noise
let seed = 1234567
const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296) * 2 - 1

const buf = (sec) => new Float32Array(Math.round(sec * SR))
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d))
const sine = (f, t) => Math.sin(2 * Math.PI * f * t)

/** One-pole low/high-pass helpers on a buffer, in place. */
function lowpass(x, fc) {
  const k = 1 - Math.exp((-2 * Math.PI * fc) / SR)
  let y = 0
  for (let i = 0; i < x.length; i++) x[i] = y += k * (x[i] - y)
  return x
}
function highpass(x, fc) {
  const lp = lowpass(Float32Array.from(x), fc)
  for (let i = 0; i < x.length; i++) x[i] -= lp[i]
  return x
}
function add(into, x, at = 0, gain = 1) {
  const o = Math.round(at * SR)
  for (let i = 0; i < x.length && o + i < into.length; i++) into[o + i] += x[i] * gain
  return into
}

function click(sec = 0.05, fc = 3000, decay = 0.006) {
  const x = buf(sec)
  for (let i = 0; i < x.length; i++) x[i] = rnd() * env(i / SR, 0.0005, decay)
  return highpass(x, fc)
}
function tone(f, sec, decay, attack = 0.004, partials = [[1, 1]]) {
  const x = buf(sec)
  for (let i = 0; i < x.length; i++) {
    const t = i / SR
    let v = 0
    for (const [m, g] of partials) v += g * sine(f * m, t)
    x[i] = v * env(t, attack, decay)
  }
  return x
}

const S = {
  click: () => click(0.06, 2500, 0.008),
  tick: () => click(0.04, 5000, 0.004),
  pop: () => {
    const x = buf(0.16)
    let ph = 0
    for (let i = 0; i < x.length; i++) {
      const t = i / SR
      ph += (2 * Math.PI * (900 - 2600 * t)) / SR
      x[i] = Math.sin(ph) * env(t, 0.002, 0.04)
    }
    return x
  },
  whoosh: () => {
    const x = buf(0.55)
    let y = 0
    for (let i = 0; i < x.length; i++) {
      const t = i / x.length
      const fc = 400 + 3600 * Math.sin(Math.PI * t)
      const k = 1 - Math.exp((-2 * Math.PI * fc) / SR)
      y += k * (rnd() - y)
      x[i] = y * Math.sin(Math.PI * t) ** 2 * 2.2
    }
    return x
  },
  lock: () => add(add(buf(0.3), click(0.06, 1800, 0.006)), tone(1850, 0.25, 0.05, 0.001, [[1, 0.5], [2.7, 0.25]]), 0.045, 0.6),
  slam: () => {
    const thud = tone(70, 0.5, 0.12, 0.002, [[1, 1], [1.5, 0.4]])
    return add(add(buf(0.55), thud), lowpass(click(0.25, 200, 0.05), 1800), 0, 0.9)
  },
  stamp: () => add(add(buf(0.4), tone(110, 0.35, 0.07, 0.001)), lowpass(click(0.15, 300, 0.03), 2500), 0, 0.8),
  alarm: () => add(add(buf(0.6), tone(880, 0.22, 0.12, 0.005, [[1, 1], [3, 0.2]])), tone(660, 0.3, 0.14, 0.005, [[1, 1], [3, 0.2]]), 0.24),
  ding: () => tone(1320, 0.9, 0.25, 0.002, [[1, 1], [2.76, 0.3], [5.4, 0.1]]),
  chime: () => add(add(buf(1.3), tone(988, 0.9, 0.3, 0.003, [[1, 1], [2, 0.2]])), tone(1319, 1.0, 0.35, 0.003, [[1, 1], [2, 0.2]]), 0.14),
  rewind: () => {
    const x = buf(0.9)
    let ph = 0
    for (let i = 0; i < x.length; i++) {
      const t = i / x.length
      ph += (2 * Math.PI * (1400 - 900 * t + 120 * Math.sin(60 * t))) / SR
      x[i] = (0.5 * Math.sin(ph) + 0.25 * rnd()) * Math.sin(Math.PI * t)
    }
    return lowpass(x, 3500)
  },
  swell: () => {
    const x = buf(1.2)
    let y = 0
    for (let i = 0; i < x.length; i++) {
      const t = i / x.length
      y += 0.02 * (rnd() - y)
      x[i] = (0.6 * sine(220, i / SR) + 0.4 * sine(330, i / SR) + 6 * y) * t ** 2 * (t < 0.92 ? 1 : (1 - t) / 0.08)
    }
    return x
  },
}

function wav(x) {
  let peak = 0
  for (const v of x) peak = Math.max(peak, Math.abs(v))
  const g = peak > 0 ? 0.7 / peak : 1 // normalise to -3 dBFS peak
  const data = Buffer.alloc(x.length * 2)
  for (let i = 0; i < x.length; i++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i] * g)) * 32767), i * 2)
  const h = Buffer.alloc(44)
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8)
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22)
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34)
  h.write('data', 36); h.writeUInt32LE(data.length, 40)
  return Buffer.concat([h, data])
}

mkdirSync(OUT, { recursive: true })
for (const [name, make] of Object.entries(S)) {
  seed = 1234567
  writeFileSync(join(OUT, `${name}.wav`), wav(make()))
}
console.log(`sounds: ${Object.keys(S).length} written to videos/_sfx/`)
