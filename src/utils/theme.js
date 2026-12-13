// Palette (60 / 30 / 15 / 10) + extra green shades for the metallic gloss
export const PEARL  = '#F3F6F3' // 60% base canvas
export const CARD   = '#E4ECE5' // 30% surface
export const SAGE   = '#879B86' // 15% secondary accent
export const DEEP   = '#4E6B53' // 10% primary brand
export const INK    = '#1F2B21' // primary ink
export const MOSS   = '#526355' // secondary ink

export const GOLD = '#9A7F1F'
export const CLAY = '#A4533F'

export const globalCSS = `
:root {
  --pearl: ${PEARL}; --card: ${CARD}; --sage: ${SAGE}; --deep: ${DEEP};
  --ink: ${INK}; --moss: ${MOSS}; --gold: ${GOLD}; --clay: ${CLAY};
  --deep-hi: #6E8E73; --deep-lo: #38503E;
  --gloss: linear-gradient(180deg, #74947A 0%, #5B7C61 46%, #46624B 54%, #4E6B53 100%);
  --gloss-hover: linear-gradient(180deg, #7FA085 0%, #668768 46%, #4F6D54 54%, #58775E 100%);
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html, body, #root { height: 100%; }
body { font-family: 'DM Sans', sans-serif; background: var(--pearl); color: var(--ink); -webkit-font-smoothing: antialiased; }
input, select, textarea, button { font-family: 'DM Sans', sans-serif; }
button { color: inherit; }

.glass {
  background: linear-gradient(160deg, #EEF3EE 0%, var(--card) 45%, #DCE6DD 100%);
  border: 1px solid rgba(135,155,134,.5);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.85), 0 4px 22px rgba(78,107,83,.10);
}

/* ── Sidebar (brushed-metal green) ── */
.sidebar {
  width: 220px; min-height: 100vh; flex-shrink: 0; overflow: hidden;
  background: linear-gradient(165deg, #33493A 0%, #4E6B53 34%, #5F7F64 50%, #4A664F 68%, #32483A 100%);
  display: flex; flex-direction: column;
  box-shadow: 4px 0 24px rgba(56,80,62,.22);
  position: fixed; left: 0; top: 0; bottom: 0; z-index: 10;
}
.sidebar::before {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(112deg, transparent 26%, rgba(255,255,255,.16) 41%, rgba(255,255,255,.04) 50%, transparent 63%);
}
.sidebar > * { position: relative; }

.main {
  flex: 1 1 auto; min-width: 0; width: calc(100% - 220px);
  margin-left: 220px; min-height: 100vh; padding: 32px;
  background: var(--pearl);
  background-image:
    radial-gradient(circle at 85% 8%, rgba(135,155,134,.16) 0%, transparent 46%),
    radial-gradient(circle at 8% 85%, rgba(78,107,83,.09) 0%, transparent 50%);
}

.nav-item {
  display: flex; align-items: center; gap: 12px;
  padding: 11px 20px; cursor: pointer; border-radius: 10px; margin: 2px 10px;
  color: rgba(255,255,255,.78); font-size: 14px; font-weight: 500; transition: all .18s;
}
.nav-item:hover  { background: rgba(255,255,255,.14); color: #fff; }
.nav-item.active {
  background: linear-gradient(180deg, rgba(255,255,255,.28), rgba(255,255,255,.14));
  color: #fff; font-weight: 600; box-shadow: inset 0 1px 0 rgba(255,255,255,.3);
}

/* ── Buttons ── */
.btn-primary {
  background: var(--gloss); color: #fff;
  border: 1px solid var(--deep-lo); border-radius: 10px; padding: 10px 20px;
  font-size: 14px; font-weight: 600; cursor: pointer; transition: all .18s;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.38), 0 2px 8px rgba(56,80,62,.30);
  text-shadow: 0 1px 0 rgba(0,0,0,.18);
}
.btn-primary:hover    { background: var(--gloss-hover); transform: translateY(-1px); box-shadow: inset 0 1px 0 rgba(255,255,255,.4), 0 4px 16px rgba(56,80,62,.38); }
.btn-primary:disabled { opacity: .5; cursor: not-allowed; transform: none; }

.btn-ghost {
  background: transparent; color: var(--deep); border: 1.5px solid var(--deep);
  border-radius: 10px; padding: 9px 18px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all .18s;
}
.btn-ghost:hover { background: rgba(78,107,83,.10); }
.btn-ghost:disabled { opacity: .5; cursor: not-allowed; }

.btn-danger {
  background: transparent; color: var(--clay); border: 1.5px solid #D49A8B;
  border-radius: 10px; padding: 7px 14px; font-size: 13px; font-weight: 600; cursor: pointer; transition: all .18s;
}
.btn-danger:hover { background: rgba(164,83,63,.08); }

.btn-small { padding: 6px 12px; font-size: 12px; border-radius: 8px; }

/* ── Tabs & chips ── */
.tab { padding: 8px 20px; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 500; transition: all .18s; border: none; background: transparent; }
.tab.active { background: var(--gloss); color: #fff; box-shadow: inset 0 1px 0 rgba(255,255,255,.35); }
.tab:not(.active) { color: var(--moss); }
.tab:not(.active):hover { background: rgba(78,107,83,.10); color: var(--deep); }

.chip { padding: 6px 14px; border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 600; transition: all .15s; background: transparent; }
.chip.active { background: var(--gloss); color: #fff; border: 1.5px solid var(--deep-lo); }
.chip:not(.active) { color: var(--moss); border: 1.5px solid rgba(135,155,134,.7); }
.chip:not(.active):hover { border-color: var(--deep); color: var(--deep); }

.badge {
  display: inline-flex; align-items: center; justify-content: center; gap: 4px;
  padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; letter-spacing: .4px; white-space: nowrap;
}
.badge-3 { background: rgba(78,107,83,.18);  color: #2F4A35; }
.badge-2 { background: rgba(154,127,31,.18); color: #6E5A12; }
.badge-1 { background: rgba(164,83,63,.16);  color: #7E3A2A; }
.badge-draft   { background: rgba(135,155,134,.30); color: var(--moss); }
.badge-pending { background: rgba(31,43,33,.07);    color: var(--moss); }

/* ── Forms ── */
.form-label { font-size: 11px; font-weight: 700; color: var(--moss); text-transform: uppercase; letter-spacing: .8px; margin-bottom: 5px; display: block; }
.form-select, .form-input, .form-textarea {
  width: 100%; border: 1.5px solid rgba(135,155,134,.75); border-radius: 10px;
  padding: 10px 14px; font-size: 14px; color: var(--ink);
  background: var(--pearl); transition: border .18s, box-shadow .18s; outline: none;
}
.form-input::placeholder, .form-textarea::placeholder { color: var(--moss); opacity: .7; }
.form-select:focus, .form-input:focus, .form-textarea:focus { border-color: var(--deep); background: #fff; box-shadow: 0 0 0 3px rgba(78,107,83,.18); }
.form-select:disabled, .form-input:disabled, .form-textarea:disabled { opacity: .6; cursor: not-allowed; }
.form-textarea { resize: vertical; min-height: 84px; line-height: 1.5; }

.progress-bar-bg   { height: 8px; background: rgba(135,155,134,.38); border-radius: 99px; overflow: hidden; }
.progress-bar-fill { height: 100%; border-radius: 99px; background: linear-gradient(180deg, #7FA085 0%, #4E6B53 55%, #3E5A44 100%); transition: width .4s; }

.divider { height: 1px; background: rgba(135,155,134,.4); margin: 14px 0; }
.screen-label { font-size: 10px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: var(--deep); margin-bottom: 6px; }

.modal-overlay {
  position: fixed; inset: 0; background: rgba(31,43,33,.42);
  backdrop-filter: blur(4px); z-index: 100;
  display: flex; align-items: center; justify-content: center; padding: 16px;
}
.modal {
  background: var(--pearl); border-radius: 20px; padding: 32px;
  width: 620px; max-width: 100%; max-height: 92vh; overflow-y: auto;
  box-shadow: 0 20px 60px rgba(31,43,33,.28); animation: slideUp .25s ease;
}
.modal.modal-wide { width: 920px; }
@keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }

.spinner {
  width: 36px; height: 36px; border: 3px solid rgba(78,107,83,.2);
  border-top-color: var(--deep); border-radius: 50%; animation: spin .7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.error-box   { background: rgba(164,83,63,.09); border: 1.5px solid rgba(164,83,63,.35); border-radius: 10px; padding: 12px 16px; color: #7E3A2A; font-size: 13px; }
.success-box { background: rgba(78,107,83,.12); border: 1.5px solid rgba(78,107,83,.35); border-radius: 10px; padding: 12px 16px; color: #2F4A35; font-size: 13px; }
.info-box    { background: rgba(135,155,134,.20); border: 1.5px solid rgba(135,155,134,.55); border-radius: 10px; padding: 12px 16px; color: var(--moss); font-size: 13px; }

/* ── Tables ── */
.data-table-wrap { overflow: auto; border-radius: 12px; border: 1px solid rgba(135,155,134,.5); background: rgba(243,246,243,.7); }
.data-table { border-collapse: collapse; width: 100%; font-size: 13px; }
.data-table th, .data-table td { padding: 10px 14px; text-align: left; border-bottom: 1px solid rgba(135,155,134,.3); }
.data-table thead th {
  background: linear-gradient(180deg, #5F7F64, #4E6B53); color: #fff; font-size: 11px; font-weight: 700;
  letter-spacing: .6px; text-transform: uppercase; white-space: nowrap; position: sticky; top: 0;
}
.data-table tbody tr:hover { background: rgba(78,107,83,.06); }
.data-table td.num, .data-table th.num { text-align: center; }

/* ── Checklist ── */
.sec-card { border-radius: 16px; overflow: hidden; margin-bottom: 16px; }
.sec-head {
  display: flex; align-items: center; gap: 12px; cursor: pointer; user-select: none;
  padding: 14px 18px; color: #fff; font-weight: 700; font-size: 15px;
  background: linear-gradient(180deg, #6A8B70 0%, #54755A 46%, #46624B 54%, #4E6B53 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.32);
}
.sec-head .sec-title { flex: 1; font-family: 'Playfair Display', serif; letter-spacing: .2px; }
.sec-pill { font-size: 11px; font-weight: 700; background: rgba(255,255,255,.88); color: #2F4A35; border-radius: 20px; padding: 3px 11px; white-space: nowrap; }
.sec-chev { display: inline-block; transition: transform .18s; font-size: 12px; }
.sec-chev.open { transform: rotate(90deg); }

.item-grid, .item-row {
  display: grid; grid-template-columns: minmax(0,1fr) repeat(3, 138px);
  align-items: center; column-gap: 8px;
}
.item-grid {
  padding: 10px 18px; background: rgba(135,155,134,.22); border-bottom: 1px solid rgba(135,155,134,.4);
  font-size: 11px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; color: var(--moss);
}
.item-grid > div:not(:first-child) { text-align: center; }
.item-grid .quick { cursor: pointer; background: none; border: none; color: var(--deep); font-size: 10px; font-weight: 700; text-decoration: underline; text-transform: uppercase; letter-spacing: .5px; display: block; margin: 2px auto 0; }
.item-row { padding: 11px 18px; border-bottom: 1px solid rgba(135,155,134,.28); transition: background .15s; }
.item-row:last-child { border-bottom: none; }
.item-row:hover { background: rgba(255,255,255,.45); }
.item-text { font-size: 14px; line-height: 1.45; color: var(--ink); padding-right: 12px; }
.item-text .item-no { color: var(--moss); font-weight: 700; margin-right: 8px; font-size: 12px; }
.item-opts { display: contents; }

.tick { display: flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer; user-select: none; position: relative; }
.tick input { position: absolute; opacity: 0; width: 0; height: 0; }
.tick.disabled { cursor: default; }
.tick-box {
  width: 24px; height: 24px; border-radius: 7px; border: 2px solid var(--sage); background: var(--pearl);
  display: flex; align-items: center; justify-content: center; transition: all .15s; flex-shrink: 0;
  box-shadow: inset 0 1px 2px rgba(31,43,33,.10);
}
.tick-box svg { opacity: 0; transform: scale(.5); transition: all .15s; }
.tick:hover:not(.disabled) .tick-box { border-color: var(--deep); }
.tick input:focus-visible + .tick-box { outline: 3px solid rgba(78,107,83,.4); outline-offset: 2px; }
.tick input:checked + .tick-box svg { opacity: 1; transform: scale(1); }
.tick-C input:checked + .tick-box { background: var(--gloss); border-color: var(--deep-lo); box-shadow: inset 0 1px 0 rgba(255,255,255,.4); }
.tick-P input:checked + .tick-box { background: linear-gradient(180deg,#C2A945 0%,#A98F2C 46%,#8F771C 54%,#9A7F1F 100%); border-color: #6E5A12; box-shadow: inset 0 1px 0 rgba(255,255,255,.4); }
.tick-N input:checked + .tick-box { background: linear-gradient(180deg,#C57A66 0%,#AE5B47 46%,#964A38 54%,#A4533F 100%); border-color: #7E3A2A; box-shadow: inset 0 1px 0 rgba(255,255,255,.4); }
.tick-label { display: none; font-size: 12px; font-weight: 600; color: var(--moss); }

.rating-grid { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 12px; }
.rating-card {
  text-align: left; cursor: pointer; border-radius: 14px; padding: 16px;
  background: var(--pearl); border: 2px solid rgba(135,155,134,.6); transition: all .18s;
}
.rating-card:hover:not(:disabled) { border-color: var(--deep); transform: translateY(-1px); }
.rating-card:disabled { cursor: default; }
.rating-card .rc-num { font-family: 'Playfair Display', serif; font-size: 30px; font-weight: 700; line-height: 1; }
.rating-card .rc-num small { font-size: 14px; font-weight: 500; opacity: .75; }
.rating-card .rc-label { font-size: 14px; font-weight: 700; margin-top: 6px; }
.rating-card .rc-desc  { font-size: 12.5px; line-height: 1.45; margin-top: 4px; color: var(--moss); }
.rating-card.sel { color: #fff; border-color: transparent; box-shadow: inset 0 1px 0 rgba(255,255,255,.38), 0 4px 14px rgba(31,43,33,.25); }
.rating-card.sel .rc-desc { color: rgba(255,255,255,.9); }
.rating-card.sel-3 { background: var(--gloss); }
.rating-card.sel-2 { background: linear-gradient(180deg,#C2A945 0%,#A98F2C 46%,#8F771C 54%,#9A7F1F 100%); }
.rating-card.sel-1 { background: linear-gradient(180deg,#C57A66 0%,#AE5B47 46%,#964A38 54%,#A4533F 100%); }

.stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px; margin-bottom: 20px; }
.chart-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 16px; margin-bottom: 20px; }

.class-tile { border-radius: 14px; padding: 14px 16px; cursor: pointer; transition: all .2s; }
.class-tile:hover { transform: translateY(-2px); box-shadow: inset 0 1px 0 rgba(255,255,255,.85), 0 8px 26px rgba(78,107,83,.2); }

.heat-cell { text-align: center; font-weight: 700; font-size: 13px; padding: 9px 8px; border-radius: 8px; min-width: 64px; }

.check-sticky {
  position: sticky; bottom: 0; z-index: 5; margin-top: 8px; padding: 14px 18px; border-radius: 14px;
  display: flex; gap: 10px; justify-content: flex-end; align-items: center; flex-wrap: wrap;
  background: rgba(228,236,229,.96); border: 1px solid rgba(135,155,134,.55);
  box-shadow: 0 -6px 24px rgba(31,43,33,.10), inset 0 1px 0 rgba(255,255,255,.8);
  backdrop-filter: blur(8px);
}

@media (max-width: 900px) {
  .sidebar { width: 60px; }
  .sidebar .nav-label, .sidebar .brand-text, .sidebar .user-info { display: none; }
  .main { margin-left: 60px; width: calc(100% - 60px); padding: 20px; }
}
@media (max-width: 760px) {
  .item-grid { display: none; }
  .item-row { grid-template-columns: 1fr; row-gap: 10px; padding: 14px 16px; }
  .item-opts { display: flex; flex-wrap: wrap; gap: 8px 18px; }
  .tick { justify-content: flex-start; }
  .tick-label { display: inline; }
  .rating-grid { grid-template-columns: 1fr; }
}
@media (max-width: 520px) {
  .main { padding: 14px; }
  .modal { padding: 22px 18px; }
}

/* ── Printing (Reports → Print / Save PDF) ── */
@media print {
  .sidebar, .no-print, .check-sticky { display: none !important; }
  .main { margin: 0 !important; width: 100% !important; padding: 0 !important; background: #fff !important; }
  body { background: #fff; }
  .glass { box-shadow: none; break-inside: avoid; }
  .modal-overlay { position: static; background: none; padding: 0; backdrop-filter: none; }
  .modal { box-shadow: none; max-height: none; overflow: visible; width: 100%; padding: 0; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`
