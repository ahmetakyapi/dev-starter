/**
 * Kenar çubuğu ikonları: her satıra (grup, tema sayfası, bileşen, grafik, blok,
 * ekran) tek aileden (lucide) çizgi ikon. İkon SVG'si maske olarak CSS'e gömülür;
 * renk satırın yazı rengini izler, açık/koyu temada ayrıca iş gerekmez.
 * Çıktı `.storybook/manager-head.html` içinde iki işaretin arasına yazılır.
 * Yeni bileşen eklenince buraya `kimlik: "İkonAdı"` satırı; yoksa grubun ikonu.
 * Kullanım: node scripts/sidebar-icons.mjs   (manager-head okunur, sunucuyu yeniden başlat)
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as L from 'lucide-react'

/**
 * Top level rows in sidebar order (same as preview.tsx → storySort). The first
 * row of a section carries its label.
 */
const TOP = [
  ['cover--overview', 'House', 'Başla'],
  ['start--overview', 'Rocket'],
  ['heroes--overview', 'Presentation', 'Örnekler'],
  ['landings--overview', 'Globe'],
  ['sections--overview', 'Rows3'],
  ['screens--overview', 'Monitor'],
  ['projects--overview', 'LayoutGrid'],
  ['pusula', 'Compass'],
  ['portal', 'Zap'],
  ['components--overview', 'Grid3x3', 'Kütüphane'],
  ['bileşenler', 'Blocks'],
  ['grafikler', 'ChartColumn'],
  ['bloklar', 'Layers'],
  ['tema', 'Palette'],
  ['her-şey-bir-arada', 'LibraryBig'],
  ['arşiv', 'Archive'],
]

// Grup ve sayfa satırları (kimlik aynen)
const NODES = {
  'bileşenler-temel': 'Shapes', 'bileşenler-butonlar': 'MousePointerClick', 'bileşenler-form': 'TextCursorInput',
  'bileşenler-gezinme': 'Signpost', 'bileşenler-menü-ve-pencereler': 'AppWindow', 'bileşenler-durum-ve-geri-bildirim': 'BellRing',
  'bileşenler-veri-ve-listeler': 'Table2', 'bileşenler-yapay-zeka': 'Sparkles', 'bileşenler-başlık-ve-metin': 'Type',
  'bileşenler-kahraman-ve-zemin': 'Mountain', 'bileşenler-kart-ve-vitrin': 'GalleryVerticalEnd', 'bileşenler-hareket-ve-efekt': 'WandSparkles',
  'colors--overview': 'Droplet', 'tema-paletler': 'Palette', 'palettes--all': 'SwatchBook', 'palettes--selected': 'PaintBucket',
  'horizon-gradients--overview': 'Sunrise', 'gradient-palettes--overview': 'Blend',
  'typography--overview': 'CaseSensitive', 'surfaces--overview': 'Layers', 'chart-colors--overview': 'ChartPie', 'motion--overview': 'Activity',
  'calm-rhythm--overview': 'AudioWaveform', 'sheen-gradients--overview': 'Sparkle',
  'coverage--docs': 'ListChecks', 'references--overview': 'BookMarked', 'showcase--all-in-one': 'LibraryBig', 'gallery--overview': 'LayoutGrid',
  'gallery--core-library': 'Shapes', 'gallery--form-inputs': 'TextCursorInput', 'gallery--overlays-and-feedback': 'AppWindow',
  'gallery--charts': 'ChartColumn', 'gallery--blocks': 'Blocks', 'pattern-library--overview': 'Component',
}

// Bileşen, grafik, blok ve ekran satırları: hikaye kimliğinin `--` öncesi
const COMPONENTS = {
  // Temel
  avatar: 'CircleUser', divider: 'SeparatorHorizontal', button: 'RectangleHorizontal',
  field: 'TextCursorInput', panel: 'PanelTop', badge: 'Tag', 'page-header': 'Heading1', 'theme-toggle': 'SunMoon', reactions: 'SmilePlus',
  // Butonlar
  'hold-button': 'Fingerprint', 'like-button': 'Heart', 'morph-icon': 'Shuffle', 'split-button': 'SquareSplitHorizontal',
  'button-group': 'Group', 'animated-icon': 'Zap', 'stateful-button': 'LoaderCircle', icon: 'Smile', 'icon-button': 'SquarePlus',
  'close-button': 'X', 'slide-confirm': 'ChevronsRight', kbd: 'Keyboard', 'copy-button': 'Copy',
  // Form
  switch: 'ToggleRight', 'toggle-group': 'ToggleLeft', select: 'ChevronsUpDown', 'search-field': 'Search', combobox: 'TextSearch',
  'segmented-control': 'Columns3', 'tick-ruler': 'Ruler', 'multi-select': 'ListChecks', 'choice-chips': 'Tags',
  'input-otp': 'KeyRound', 'file-dropzone': 'Upload', dial: 'Gauge', 'tag-input': 'Hash', chip: 'Filter',
  'requirement-list': 'ListTodo', 'quick-poll': 'Vote', 'signature-pad': 'Signature', 'permission-list': 'ShieldCheck',
  'lever-card': 'SlidersVertical', 'channel-matrix': 'Grid3x3', slider: 'SlidersHorizontal', 'assignee-picker': 'UserPlus',
  'password-field': 'LockKeyhole', textarea: 'AlignLeft', input: 'TextCursor', checkbox: 'SquareCheck',
  rating: 'Star', 'color-picker': 'Pipette', 'time-field': 'Clock', 'time-scrubber': 'Clock3', 'number-field': 'Binary',
  'radio-group': 'CircleDot', 'option-cards': 'LayoutList', 'date-calendar': 'Calendar', 'date-range-presets': 'CalendarRange',
  'date-picker': 'CalendarDays', 'wheel-picker': 'GalleryVertical',
  // Gezinme
  accordion: 'ChevronsUpDown', stepper: 'ListOrdered', 'site-footer': 'PanelBottom', 'morph-nav': 'Menu', 'toc-nav': 'TableOfContents',
  'ruler-toc': 'Ruler', 'workspace-switcher': 'Building2', 'active-filters': 'FilterX', breadcrumb: 'ChevronRight',
  carousel: 'GalleryHorizontal', 'category-card': 'Folder', marquee: 'MoveHorizontal', 'saved-views': 'Bookmark',
  'corner-mascot': 'Bot', 'setup-card': 'Rocket', tabs: 'PanelsTopLeft', dock: 'Dock', 'docking-nav': 'PanelTopOpen',
  // Menü ve pencereler
  popover: 'MessageSquare', 'dropdown-menu': 'ChevronDown', tooltip: 'MessageCircle', 'context-menu': 'MousePointer2',
  'notification-center': 'Bell', 'filter-sheet': 'ListFilter', 'expandable-card': 'Maximize2', dialog: 'AppWindow',
  'scroll-hide-bar': 'EyeOff', 'command-palette': 'Command', 'media-lightbox': 'ZoomIn', 'hover-card': 'IdCard',
  'share-panel': 'Share2', 'product-tour': 'Map', sheet: 'PanelRight',
  // Durum ve geri bildirim
  toast: 'MessageSquareText', 'tick-meter': 'ChartNoAxesColumn', stamp: 'Stamp', spinner: 'Loader', announcement: 'Megaphone',
  'impact-bar': 'ChartBarStacked', 'feedback-widget': 'MessageSquareHeart', progress: 'ChartBar', skeleton: 'RectangleEllipsis',
  meter: 'Gauge', 'insight-callout': 'Lightbulb', 'text-shimmer': 'Sparkles', 'pixel-loader': 'Grid2x2', 'policy-checks': 'ShieldCheck',
  'route-progress': 'Minus', 'banner-alert': 'TriangleAlert', 'loading-mark': 'CircleDashed',
  // Veri ve listeler
  'tree-view': 'FolderTree', 'tree-table': 'ListTree', 'key-value-list': 'List', 'phase-checklist': 'ListChecks',
  'detail-panel': 'PanelRightOpen', 'empty-state': 'Inbox', 'value-diff': 'ArrowRightLeft', 'audit-log': 'History',
  'attention-list': 'CircleAlert', 'uptime-bar': 'Activity', 'status-icon': 'CircleCheck', 'integration-card': 'Plug',
  'factor-list': 'ListOrdered', 'task-list': 'SquareCheckBig', 'week-calendar': 'CalendarDays', 'contact-list': 'Contact',
  stat: 'TrendingUp', 'kanban-board': 'SquareKanban', 'compare-slider': 'Columns2', 'swipe-row': 'MoveLeft',
  'record-list': 'Rows3', 'code-block': 'Code', sparkline: 'ChartSpline', money: 'Banknote', 'digit-roll': 'Hash',
  pagination: 'Ellipsis', 'selection-bar': 'SquareMousePointer', 'schedule-list': 'CalendarClock', 'sortable-list': 'GripVertical',
  'status-list': 'ServerCog', 'data-table': 'Table', timeline: 'GitCommitVertical',
  // Yapay zeka
  'stream-text': 'TextQuote', 'tool-call': 'Wrench', 'tool-policy-list': 'ShieldEllipsis', 'search-trail': 'Footprints',
  'ask-ai-row': 'MessageCircleQuestion', 'context-meter': 'BatteryMedium', 'doc-extract': 'FileSearch', 'file-diff': 'FileDiff',
  reasoning: 'Brain', 'thinking-orb': 'Orbit', 'attachment-tray': 'Paperclip', 'approval-card': 'UserCheck',
  'workflow-trace': 'Workflow', citations: 'Quote', 'usage-limits': 'Gauge', 'prompt-bar': 'SquareTerminal',
  'voice-note': 'Mic', 'signal-hub': 'Radar', 'query-demo': 'Play', 'generation-frame': 'Frame',
  // Başlık ve metin
  'head-mark': 'Highlighter', 'section-heading': 'Heading2', 'blur-in': 'Focus', 'scramble-text': 'Shuffle',
  'hand-callout': 'PenLine', 'mark-annotate': 'Highlighter', 'trust-line': 'BadgeCheck', 'tone-text': 'Contrast',
  'slot-text': 'RefreshCw', 'corner-label': 'Scan', 'glide-link': 'Link', 'type-poster': 'LetterText',
  // Hero ve zemin
  'connection-hero': 'Cable', 'framed-hero': 'Frame', 'duotone-image': 'Image', 'pattern-bg': 'Grid3x3', wallpaper: 'Wallpaper',
  'mesh-gradient': 'Blend', 'iso-grid': 'Box', 'flank-showcase': 'Columns3', 'edge-blur': 'Droplets', orb: 'Circle',
  'profile-intro': 'UserRound', 'liquid-glass': 'GlassWater', 'drift-columns': 'Columns4', 'eclipse-horizon': 'Moon',
  'horizon-scene': 'Sunset', 'halftone-image': 'Dot',
  // Kart ve vitrin
  'step-tabs': 'Footprints', 'shot-grid': 'LayoutGrid', 'shot-card': 'Image', 'frame-rails': 'Frame', 'notice-deck': 'Layers',
  'story-card': 'BookOpen', 'stat-strip': 'ChartNoAxesCombined', 'arc-carousel': 'RotateCw', 'book-cover': 'Book',
  'folder-card': 'FolderOpen', 'demo-frame': 'FlaskConical', 'note-card': 'StickyNote', 'focus-stack': 'Layers2',
  'feature-tile': 'LayoutDashboard', 'feature-list': 'ListCheck', 'gloss-tile': 'Gem', 'swatch-list': 'Palette',
  'art-mat': 'ImageIcon', 'step-rail': 'Route', 'float-cards': 'Copy', 'offer-card': 'BadgePercent', 'device-frame': 'Smartphone',
  'app-window': 'AppWindowMac', 'case-study-card': 'Briefcase', 'showcase-strip': 'GalleryHorizontalEnd', 'card-fan': 'Layers3',
  // Hareket ve efekt
  dissolve: 'Wind', 'tilt-card': 'Rotate3d', 'border-beam': 'ScanLine', 'scroll-focus': 'ScrollText', burst: 'PartyPopper',
  magnetic: 'Magnet', terminal: 'Terminal',
  // Grafikler
  'sankey-chart': 'Waypoints', 'activity-rings': 'CircleDashed', 'area-chart': 'ChartArea',
  'stage-flow': 'Workflow', 'stage-bars': 'ChartBarBig', 'combo-chart': 'ChartColumnBig', 'region-map': 'MapPinned',
  'line-chart': 'ChartLine', 'bar-list': 'ChartBar', 'chart-card': 'ChartNoAxesCombined', 'ring-chart': 'ChartPie',
  'funnel-chart': 'Filter', heatmap: 'Grid3x3', 'treemap-chart': 'LayoutPanelLeft', 'path-graph': 'Route',
  'candlestick-chart': 'ChartCandlestick', 'radar-chart': 'Radar', 'scatter-chart': 'ChartScatter',
  'bar-chart': 'ChartColumn', 'forecast-chart': 'ChartSpline', 'gauge-chart': 'Gauge', 'stacked-bar-chart': 'ChartColumnStacked',
  // Bloklar
  'agent-plan': 'ListTodo', 'settings-dialog': 'Settings', 'auth-card': 'LogIn', 'app-shell': 'PanelLeft',
  'chat-thread': 'MessagesSquare', 'chat-composer': 'SendHorizontal', 'palette-switcher': 'Palette',
}

// Pusula ve Portal ekranları: hikaye adı (`--` sonrası)
const SCREENS = {
  docs: 'FileText', overview: 'Compass', dashboard: 'LayoutDashboard', 'dashboard-last-7-days': 'CalendarRange',
  'dashboard-last-month': 'CalendarRange', inbox: 'Inbox', 'ticket-detail': 'Ticket', tasks: 'SquareCheckBig',
  calendar: 'Calendar', assistant: 'Sparkles', reports: 'ChartColumn', 'reports-loading': 'Loader', notifications: 'Bell',
  settings: 'Settings', 'signed-out': 'LogOut', 'sample-account': 'UserRound', 'magic-link': 'Link', landing: 'Globe',
  portfolio: 'Briefcase', customers: 'Users', register: 'UserPlus', meters: 'Gauge', readings: 'Activity',
  'raw-data': 'Database', invoices: 'Receipt', payments: 'CreditCard', suppliers: 'Truck', outages: 'Zap',
  kit: 'Package', 'map-looks': 'Map',
}

const PREFIX = '#storybook-explorer-menu #storybook-explorer-tree'
const rows = [] // [seçici, ikon]
for (const [id, name] of Object.entries(NODES)) rows.push([`[data-item-id="${id}"]`, name])
// `kimlik--` öneki hem belge satırını hem tek hikayeli bileşenin hikaye satırını tutar.
for (const [id, name] of Object.entries(COMPONENTS)) rows.push([`[data-item-id^="${id}--"]`, name])
for (const [story, name] of Object.entries(SCREENS))
  rows.push([`:is([data-item-id="demo-app--${story}"], [data-item-id="portal--${story}"])`, name])
const FALLBACK = 'FileText'

const uri = {}
const icon = (name) => {
  if (uri[name]) return uri[name]
  const C = L[name]
  if (!C) throw new Error(`lucide-react'te yok: ${name}`)
  let svg = renderToStaticMarkup(createElement(C, { color: 'black', strokeWidth: 2, size: 24 }))
  // Boyut, sınıf ve erişilebilirlik öznitelikleri maske için gereksiz; kaçış en az (yalnız < > # % ").
  // Yalnız kök <svg>'nin öznitelikleri sadeleşir (iç <rect>'in width/height'ı kalır).
  svg = svg.replace(/^<svg[^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`)
    .replace(/"/g, "'").replace(/[<>#%]/g, encodeURIComponent)
  return (uri[name] = `url("data:image/svg+xml,${svg}")`)
}

// Aynı ikon tek değişkende; satır yalnız `--ds-icon` taşır (özel özellik ikon sütununa miras geçer).
const names = [...new Set([...rows.map(([, n]) => n), ...TOP.map(([, n]) => n), FALLBACK])]
const varOf = (n) => `--ds-i-${n.replace(/[A-Z]/g, (c, i) => (i ? '-' : '') + c.toLowerCase())}`
const ICON = `${PREFIX} .sidebar-item[data-parent-id] > :is(a, button) > div:first-child`
let css = `  /* İkonlu kenar çubuğu: üreten scripts/sidebar-icons.mjs (lucide → maske); elle düzenleme.
     İç içe her satır (grup, tema sayfası, bileşen, ekran) kendi ikonunu taşır; ağaç rayı yerine ikon. */
  #storybook-explorer-menu {
    ${names.map((n) => `${varOf(n)}: ${icon(n)};`).join('\n    ')}
  }
  ${ICON} > svg { display: none; }
  ${ICON}::after {
    content: ""; display: block; flex: none; position: static; width: 15px; height: 15px; margin-inline-end: 2px;
    background: currentColor; opacity: 0.62; border-radius: 0;
    -webkit-mask: var(--ds-icon, var(${varOf(FALLBACK)})) center / contain no-repeat; mask: var(--ds-icon, var(${varOf(FALLBACK)})) center / contain no-repeat;
  }
  ${PREFIX} .sidebar-item[data-parent-id][data-selected="true"] > :is(a, button) > div:first-child::after { opacity: 1; background: currentColor; width: 15px; }
`
const ROOT = `${PREFIX} .sidebar-item:not([data-parent-id])`
css += `  ${ROOT} { position: relative; margin-top: 2px; }
  ${ROOT} > :is(a, button) { font: 600 13.5px/1.3 "Schibsted Grotesk", "Inter", sans-serif; letter-spacing: -0.005em; }
  ${ROOT} > :is(a, button) > div:first-child > svg { display: none; }
  ${ROOT} > :is(a, button) > div:first-child::after {
    content: ""; display: block; flex: none; width: 15px; height: 15px; margin-inline-end: 2px; background: currentColor; opacity: 0.62;
    -webkit-mask: var(--ds-icon) center / contain no-repeat; mask: var(--ds-icon) center / contain no-repeat;
  }
  /* Pages have no expand arrow: line them up with the icon column of the groups. */
  ${ROOT} > a > div:first-child { margin-inline-start: 18px; }
`
for (const [id, name, section] of TOP) {
  const row = `${PREFIX} .sidebar-item[data-item-id="${id}"]`
  css += `  ${row} { --ds-icon: var(${varOf(name)}); }\n`
  // The label sits above the row, so the row must not clip.
  if (section)
    css += `  ${row} { margin-top: 40px; overflow: visible; }
  ${row}::after { content: "${section}"; position: absolute; inset-inline-start: 10px; top: -21px; pointer-events: none; font: 500 11.5px/1 "Inter", sans-serif; color: var(--ds-muted); }\n`
}
// "Favoriler" and "Son Bakılanlar" (shell.ts → mountPlaces) carry the same ids and take the same icons.
const own = (s) => `:is(${PREFIX} .sidebar-item, #storybook-explorer-menu .ds-place)${s}`
for (const [id, name] of TOP) if (id.includes('--')) css += `  #storybook-explorer-menu .ds-place[data-item-id="${id}"] { --ds-icon: var(${varOf(name)}); }\n`
for (const [s, n] of rows) css += `  ${own(s)} { --ds-icon: var(${varOf(n)}); }\n`

const file = new URL('../.storybook/manager-head.html', import.meta.url)
const html = readFileSync(file, 'utf8')
const START = '/* ikonlu-ikinci-seviye:başla */'
const END = '/* ikonlu-ikinci-seviye:bitti */'
const a = html.indexOf(START), b = html.indexOf(END)
if (a < 0 || b < a) throw new Error('manager-head.html içinde işaretler yok')
writeFileSync(file, `${html.slice(0, a + START.length)}\n${css}  ${html.slice(b)}`)
console.log(`${rows.length} satır, ${names.length} ikon`)
