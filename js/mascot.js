// ============================================================================
// mascot.js — 原创扁平卡通吉祥物「小咖」多表情 SVG + 对话气泡 + 单元图标
// ============================================================================

export function mascotSvg(mood = 'happy', size = 64) {
  let eyes = `
    <circle cx="32" cy="48" r="3.4" fill="#1E2B32"/>
    <circle cx="48" cy="48" r="3.4" fill="#1E2B32"/>
    <circle cx="33.2" cy="46.8" r="1.1" fill="#FFFFFF"/>
    <circle cx="49.2" cy="46.8" r="1.1" fill="#FFFFFF"/>`;
  let mouth = `<path d="M35.5 54.5c2 2.4 7 2.4 9 0" stroke="#1E2B32" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  let extra = '';

  if (mood === 'thinking') {
    eyes = `
      <circle cx="33" cy="46.5" r="3.2" fill="#1E2B32"/>
      <circle cx="49" cy="46.5" r="3.2" fill="#1E2B32"/>
      <circle cx="34" cy="45.5" r="1.1" fill="#FFFFFF"/>
      <circle cx="50" cy="45.5" r="1.1" fill="#FFFFFF"/>`;
    mouth = `<ellipse cx="41" cy="55.5" rx="3" ry="2.2" fill="#1E2B32"/>`;
    extra = `<circle cx="67" cy="18" r="3" fill="#1CB0F6"/><circle cx="72" cy="11" r="4.5" fill="#1CB0F6" opacity="0.65"/>`;
  } else if (mood === 'alert') {
    eyes = `
      <circle cx="32" cy="47.5" r="4" fill="#1E2B32"/>
      <circle cx="48" cy="47.5" r="4" fill="#1E2B32"/>
      <circle cx="33.4" cy="46" r="1.3" fill="#FFFFFF"/>
      <circle cx="49.4" cy="46" r="1.3" fill="#FFFFFF"/>`;
    mouth = `<circle cx="40" cy="56" r="3.2" fill="#FF4B4B"/>`;
    extra = `<rect x="64" y="10" width="4.5" height="12" rx="2.2" fill="#FF4B4B"/><circle cx="66.25" cy="26.5" r="2.5" fill="#FF4B4B"/>`;
  } else if (mood === 'celebrate') {
    eyes = `
      <path d="M28.5 48.5c1.5-3.2 5.5-3.2 7 0" stroke="#1E2B32" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      <path d="M44.5 48.5c1.5-3.2 5.5-3.2 7 0" stroke="#1E2B32" stroke-width="2.8" stroke-linecap="round" fill="none"/>`;
    mouth = `<path d="M34 53.5c2 4.8 10 4.8 12 0z" fill="#FF6B6B" stroke="#1E2B32" stroke-width="2" stroke-linejoin="round"/>`;
    extra = `
      <path d="M12 22l2-5 2 5 5 2-5 2-2 5-2-5-5-2z" fill="#FFC800"/>
      <path d="M67 16l1.6-4 1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6z" fill="#58CC02"/>
      <circle cx="62" cy="9" r="2.6" fill="#1CB0F6"/>`;
  } else if (mood === 'cool') {
    eyes = `
      <rect x="25" y="43.5" width="13" height="8" rx="3.5" fill="#1E2B32"/>
      <rect x="42" y="43.5" width="13" height="8" rx="3.5" fill="#1E2B32"/>
      <path d="M38 46.5h4" stroke="#1E2B32" stroke-width="2.4"/>
      <path d="M28 46h4M45 46h4" stroke="#58CC02" stroke-width="1.6" stroke-linecap="round"/>`;
    mouth = `<path d="M36 55.5c2.2 1.8 6.5 1.8 8.5-.4" stroke="#1E2B32" stroke-width="2.5" stroke-linecap="round" fill="none"/>`;
  }

  return `<svg class="mascot mascot-${mood}" width="${size}" height="${size}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
    <!-- Steam -->
    <path d="M32 23c0-4 3.5-4.5 3.5-8.5M44 22c0-4 3.5-4.5 3.5-8.5" stroke="#FFC800" stroke-width="3.2" stroke-linecap="round"/>
    <!-- Handle -->
    <path d="M59 38h7.5a8.5 8.5 0 0 1 0 17H58" stroke="#1899D6" stroke-width="6" stroke-linecap="round"/>
    <path d="M59 38h7.5a8.5 8.5 0 0 1 0 17H58" stroke="#E5F6FF" stroke-width="2.2" stroke-linecap="round"/>
    <!-- Cup Body -->
    <path d="M18 31h44v23c0 11-9.8 19-22 19s-22-8-22-19V31z" fill="#FFFFFF" stroke="#1899D6" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Mint Sleeve Band -->
    <path d="M20 58.5c3.5 7.2 11.2 12.2 20 12.2s16.5-5 20-12.2H20z" fill="#58CC02" opacity="0.22"/>
    <!-- Coffee Top Rim -->
    <ellipse cx="40" cy="31" rx="22" ry="6" fill="#58CC02" stroke="#1899D6" stroke-width="3"/>
    <ellipse cx="40" cy="31" rx="15" ry="3" fill="#FFC800"/>
    <!-- Rosy Cheeks -->
    <ellipse cx="25.5" cy="52.5" rx="3.4" ry="2.2" fill="#FF9EB5" opacity="0.75"/>
    <ellipse cx="54.5" cy="52.5" rx="3.4" ry="2.2" fill="#FF9EB5" opacity="0.75"/>
    ${eyes}
    ${mouth}
    ${extra}
  </svg>`;
}

export function speech(mood, label, html, tone = '') {
  return `<div class="mascot-row ${tone}">
    ${mascotSvg(mood, 62)}
    <div class="speech-bubble">
      ${label ? `<div class="sb-label">${label}</div>` : ''}
      <div class="sb-body">${html}</div>
    </div>
  </div>`;
}

// 8 章单元图标（简洁扁平线条）
const UNIT_ICONS = [
  '<path d="M12 2L4 7v10l8 5 8-5V7l-8-5z"/><path d="M12 22V12M20 7l-8 5-8-5"/>',
  '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>',
  '<path d="M12 3v6M6 15l6-6 6 6"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/>',
  '<path d="M4 7h16M4 12h16M4 17h10"/><circle cx="18" cy="17" r="2.5"/>',
  '<path d="M12 3l8 4v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V7l8-4z"/><path d="M12 8v4M12 16h.01"/>',
  '<path d="M4 4h10l6 6v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M14 4v6h6"/>',
  '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>'
];

export function unitIcon(idx) {
  const p = UNIT_ICONS[idx % UNIT_ICONS.length];
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}
