<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" :stroke-width="strokeWidth" v-html="ICONS[name] || ICONS.desk"></svg>
</template>

<script setup>
// Иконки дизайн-системы uzd (inline SVG, stroke = currentColor).
const props = defineProps({
  name: { type: String, required: true },
  strokeWidth: { type: [String, Number], default: 1.6 },
})

const ICONS = {
  desk: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
  courses: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/>',
  track: '<path d="M3 12h4l2-7 4 14 2-7h6"/>',
  sched: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  hw: '<path d="M4 6h9M4 12h9M4 18h6"/><path d="M17 5l1.5 1.5L21 4"/><path d="M17 11l1.5 1.5L21 10"/>',
  students: '<circle cx="9" cy="8" r="3"/><path d="M3 20c.8-3.5 3-5.5 6-5.5s5.2 2 6 5.5"/><circle cx="18" cy="9" r="2.4"/><path d="M15.5 14.2c2.6.3 4 1.9 4.6 4.3"/>',
  review: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  signals: '<path d="M6 10a6 6 0 0112 0c0 5 2 6 2 6H4s2-1 2-6z"/><path d="M10 20a2 2 0 004 0"/>',
  program: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  alert: '<path d="M12 3l10 18H2L12 3z"/><path d="M12 10v4M12 17h.01"/>',
  exit: '<path d="M9 4H5a1 1 0 00-1 1v14a1 1 0 001 1h4"/><path d="M15 16l4-4-4-4"/><path d="M19 12H9"/>',
  panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  logo: '<path d="M3 12h4l1.5-5 3 10 2-8 1.5 3H21"/>',
  stats: '<path d="M4 18l4.5-9L13 15l3-5.5L20 14"/><circle cx="12" cy="12" r="9"/>',
  file: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/>',
  folder: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.4-4 4-6 7.5-6s6.1 2 7.5 6"/>',
  teach: '<rect x="3.5" y="5" width="17" height="12" rx="1.6"/><path d="M8 20h8M12 17v3"/>',
  slides: '<rect x="3" y="4" width="18" height="12" rx="1.8"/><path d="M7.5 8.5h9M7.5 12h5.5"/><path d="M12 16v3M9 21l3-2 3 2"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2.5 12h2.6M18.9 12h2.6M4.2 19.8L6 18M18 6l1.8-1.8"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/>',
}
</script>
