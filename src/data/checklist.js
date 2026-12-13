// All checklist wording comes from Winding_off_checklist.xlsx.
// To change a line, edit the text here. Keep each "id" unchanged so old records stay valid.

export const CHECKLIST_TITLE    = 'Montessori Classroom Winding-Off Checklist'
export const CHECKLIST_SUBTITLE = 'End-of-Day Classroom Closure – Prepared Environment'
export const CHECKLIST_PURPOSE  =
  'Purpose: To ensure that the Montessori environment is clean, organised, complete and ready for the next working day. All materials should be returned to their designated places, and the classroom should reflect a calm and prepared environment.'

export const SECTIONS = [
  {
    id: 's1',
    title: '1. Montessori Materials',
    items: [
      'All materials are returned to their respective shelves.',
      'Materials are arranged in the correct sequence and order.',
      'All materials are complete, with no missing parts.',
      'Trays, baskets and mats are placed neatly.',
      'Control cards, booklets and extension materials are kept in the correct place.',
      'Materials are kept ready for the next day.',
    ],
  },
  {
    id: 's2',
    title: '2. Drum and Material Maintenance',
    items: [
      'The drum is checked and all its contents are in place.',
      'All loose materials are collected and returned to their respective places.',
      'Small objects, counters, beads and loose parts are checked.',
      'Broken or damaged materials are separated and reported.',
      'Material boxes and containers are closed properly.',
    ],
  },
  {
    id: 's3',
    title: '3. Shelf Cleanliness and Dusting',
    items: [
      'All shelves are dusted thoroughly.',
      'Each shelf is checked for dust, stains and spills.',
      'Trays and baskets are clean and presentable.',
      'Shelves are arranged neatly without overcrowding.',
      'The top and corners of shelves are dust-free.',
      'Floor space below and around the shelves is clean.',
      'Display areas and work surfaces are clean.',
    ],
  },
  {
    id: 's4',
    title: '4. Practical Life Area',
    items: [
      'Water activities are emptied and vessels are washed and dried.',
      'Sponges, cloths and brushes are cleaned and returned.',
      'Pouring and transferring materials are checked.',
      'Cutting, polishing and cleaning materials are stored properly.',
      'Plants are watered, if required.',
      'cleaning cloths are washed or placed for washing.',
    ],
  },
  {
    id: 's5',
    title: '5. Classroom Cleanliness',
    items: [
      'Floor is swept and mopped.',
      'Teacher Table and chairs, Student chowkies are clean.',
      'door mats is clean',
      'Windows, window sills and doors are clean',
      'Boards are cleaned.',
      'No food particles, paper scraps or waste are left behind.',
    ],
  },
  {
    id: 's6',
    title: '6. Classroom Readiness and Safety',
    items: [
      "Children's belongings are checked and placed in designated areas.",
      'Books are arranged neatly in the library/Book shelf',
      'Learning displays and charts are intact.',
      'Electrical switches, lights and fans are switched off as required.',
      'Water taps are closed.',
      'The classroom is ready for the next working day.',
    ],
  },
]

// Give every item a stable id like "s1_1", "s1_2" ...
export const SECTIONS_WITH_IDS = SECTIONS.map(sec => ({
  ...sec,
  items: sec.items.map((text, i) => ({ id: `${sec.id}_${i + 1}`, text })),
}))

export const ALL_ITEMS = SECTIONS_WITH_IDS.flatMap(s =>
  s.items.map(it => ({ ...it, sectionId: s.id, sectionTitle: s.title }))
)
export const TOTAL_ITEMS = ALL_ITEMS.length // 36

// Final Teacher Report – verification rows (Criteria / Remarks)
export const VERIFICATION_ROWS = [
  { id: 'materials',   label: 'Materials in order' },
  { id: 'cleanliness', label: 'Cleanliness maintained' },
  { id: 'missing',     label: 'Missing/damaged materials' },
  { id: 'repairs',     label: 'Repairs or replacements required' },
]

// Tick-box answers. weight is used for the % score.
export const LEVELS = [
  { id: 'C', label: 'Completely',               weight: 1,   color: '#4E6B53' },
  { id: 'P', label: 'Partially',                weight: 0.5, color: '#9A7F1F' },
  { id: 'N', label: 'Needs lot of improvement', weight: 0,   color: '#A4533F' },
]
export const LEVEL_BY_ID = Object.fromEntries(LEVELS.map(l => [l.id, l]))

// Final Teacher Report rating (out of 3)
export const RATINGS = {
  3: { label: 'Excellent',         desc: 'Completely organised and maintained; no correction required.', color: '#4E6B53' },
  2: { label: 'Satisfactory',      desc: 'Mostly maintained; a few corrections are required.',           color: '#9A7F1F' },
  1: { label: 'Needs Improvement', desc: 'Not maintained properly; immediate attention is required.',    color: '#A4533F' },
}

export const CLASSES = ['PP1','PP2','PP3','PP4','PP5','PP6','PP7','PP8','PP9','PP10']
