import { ALL_ITEMS, SECTIONS_WITH_IDS, LEVEL_BY_ID, CLASSES, RATINGS, VERIFICATION_ROWS } from '../data/checklist'
import { avg, round1 } from './scoring'
import { fmtDate } from './dates'

const SECTION_SHORT = Object.fromEntries(SECTIONS_WITH_IDS.map(s => [s.id, s.title]))

const dailyRow = s => {
  const row = {
    Date: fmtDate(s.date),
    Class: s.classId,
    Teacher: s.teacherName || '',
    'Checked by': s.checkedByName || '',
    'Score %': s.scorePct ?? 0,
    'Rating (out of 3)': s.rating || '',
    Rating: s.rating ? RATINGS[s.rating].label : '',
  }
  SECTIONS_WITH_IDS.forEach(sec => { row[sec.title + ' %'] = s.sectionScores?.[sec.id] ?? 0 })
  VERIFICATION_ROWS.forEach(r => { row[r.label] = s.remarks?.[r.id] || '' })
  row['Other observations'] = s.observations || ''
  return row
}

const download = (XLSX, wb, name) => XLSX.writeFile(wb, name)

export async function exportClassReport({ classId, subs, range }) {
  const XLSX = await import('xlsx')
  const wb = XLSX.utils.book_new()
  const asc = [...subs].sort((a, b) => a.date.localeCompare(b.date))
  const rated = subs.filter(s => s.rating)

  const summary = [
    ['Kamala Niketan – Classroom Winding-Off Checklist'],
    [`Class-wise report: ${classId}`],
    [`Period: ${fmtDate(range.from)} to ${fmtDate(range.to)}`],
    [],
    ['Submitted checklists', subs.length],
    ['Average score %', round1(avg(subs.map(s => s.scorePct ?? 0)))],
    ['Average rating (out of 3)', round1(avg(rated.map(s => s.rating)))],
    [],
    ['Section', 'Average %'],
    ...SECTIONS_WITH_IDS.map(sec => [sec.title, round1(avg(subs.map(s => s.sectionScores?.[sec.id] ?? 0)))]),
  ]
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summary), 'Summary')
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(asc.map(dailyRow)), 'Daily records')

  const matrix = [['Section', 'Task', ...asc.map(s => fmtDate(s.date))]]
  ALL_ITEMS.forEach(it => {
    matrix.push([it.sectionTitle, it.text, ...asc.map(s => LEVEL_BY_ID[s.answers?.[it.id]]?.label || '')])
  })
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(matrix), 'Task matrix')

  download(XLSX, wb, `Winding-off_${classId}_${range.from}_to_${range.to}.xlsx`)
}

export async function exportComparison({ rows, subs, range }) {
  const XLSX = await import('xlsx')
  const wb = XLSX.utils.book_new()

  const ranked = [...rows].sort((a, b) => b.avgScore - a.avgScore)
  const compare = ranked.map((r, i) => ({
    Rank: r.count ? i + 1 : '',
    Class: r.classId,
    Teacher: r.teacher || '',
    'Checklists submitted': r.count,
    'Average score %': r.count ? round1(r.avgScore) : '',
    'Average rating (out of 3)': r.ratedCount ? round1(r.avgRating) : '',
    'Rated 3 (Excellent)': r.dist[3],
    'Rated 2 (Satisfactory)': r.dist[2],
    'Rated 1 (Needs Improvement)': r.dist[1],
  }))
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(compare), 'Class comparison')

  const sections = rows.map(r => {
    const o = { Class: r.classId }
    SECTIONS_WITH_IDS.forEach(sec => { o[SECTION_SHORT[sec.id]] = r.count ? round1(r.sections[sec.id]) : '' })
    return o
  })
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sections), 'Section scores %')

  const daily = [...subs].sort((a, b) => a.date.localeCompare(b.date) || CLASSES.indexOf(a.classId) - CLASSES.indexOf(b.classId))
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(daily.map(dailyRow)), 'Daily records')

  download(XLSX, wb, `Winding-off_class-comparison_${range.from}_to_${range.to}.xlsx`)
}
