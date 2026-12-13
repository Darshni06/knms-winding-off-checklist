import { SECTIONS_WITH_IDS, LEVEL_BY_ID, TOTAL_ITEMS } from '../data/checklist'

// answers: { s1_1: 'C' | 'P' | 'N', ... }
export function computeScores(answers = {}) {
  const counts = { C: 0, P: 0, N: 0 }
  let answered = 0
  let points = 0
  const sectionScores = {}

  SECTIONS_WITH_IDS.forEach(sec => {
    let secPoints = 0
    sec.items.forEach(it => {
      const a = answers[it.id]
      if (a && LEVEL_BY_ID[a]) {
        counts[a] += 1
        answered += 1
        points += LEVEL_BY_ID[a].weight
        secPoints += LEVEL_BY_ID[a].weight
      }
    })
    sectionScores[sec.id] = round1((secPoints / sec.items.length) * 100)
  })

  return {
    answered,
    total: TOTAL_ITEMS,
    counts,
    scorePct: round1((points / TOTAL_ITEMS) * 100),
    sectionScores,
  }
}

export const round1 = n => Math.round(n * 10) / 10

export const avg = arr => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0)

// Colour band for a % score (used in heat maps and badges)
export function band(pct) {
  if (pct >= 85) return { bg: 'linear-gradient(180deg,#5E7F64,#46624B)', fg: '#FFFFFF', name: 'Strong' }
  if (pct >= 65) return { bg: '#B6C7B4', fg: '#1F2B21', name: 'Good' }
  if (pct >= 40) return { bg: '#E7DDB0', fg: '#1F2B21', name: 'Fair' }
  return { bg: '#E6C3B7', fg: '#1F2B21', name: 'Low' }
}
