// ============================================================================
// mascot.js — 三科原创卡通吉祥物 + 顶栏徽标 + 单元图标
// ☕ 小咖（Java） · 🔺 小棱（大学物理实验） · 🦉 小离（离散数学）
// ============================================================================
import { getSubjectId } from './core.js';
import { renderMascotSvg } from './wrongbook/mascot.js';

function javaMascot(mood, size) {
  const eyes = mood === 'celebrate'
    ? '<path d="M27 42q3.5-4.5 7 0M41 42q3.5-4.5 7 0" stroke="#22303A" stroke-width="3.2" stroke-linecap="round" fill="none"/>'
    : mood === 'cool'
    ? '<rect x="24" y="37" width="12" height="7" rx="3" fill="#22303A"/><rect x="39" y="37" width="12" height="7" rx="3" fill="#22303A"/><line x1="36" y1="40" x2="39" y2="40" stroke="#22303A" stroke-width="2.5"/>'
    : mood === 'alert'
    ? '<circle cx="30" cy="41" r="4.2" fill="#22303A"/><circle cx="45" cy="41" r="4.2" fill="#22303A"/><circle cx="31.5" cy="39.5" r="1.4" fill="#FFF"/><circle cx="46.5" cy="39.5" r="1.4" fill="#FFF"/>'
    : '<circle cx="30" cy="41" r="3.6" fill="#22303A"/><circle cx="45" cy="41" r="3.6" fill="#22303A"/><circle cx="31.3" cy="39.6" r="1.3" fill="#FFF"/><circle cx="46.3" cy="39.6" r="1.3" fill="#FFF"/>';
  const mouth = mood === 'celebrate'
    ? '<path d="M31 49q6.5 7.5 13 0Z" fill="#FF6B6B" stroke="#22303A" stroke-width="2" stroke-linejoin="round"/>'
    : mood === 'thinking' ? '<circle cx="40" cy="50" r="2.6" fill="#22303A"/>'
    : mood === 'alert' ? '<ellipse cx="37.5" cy="51" rx="3.4" ry="4.2" fill="#22303A"/>'
    : '<path d="M32 49q5.5 5.2 11 0" stroke="#22303A" stroke-width="2.8" stroke-linecap="round" fill="none"/>';
  const extra = mood === 'celebrate'
    ? '<path d="M12 22l3 3M66 18l-3 4M15 36l-4 1" stroke="#FFC800" stroke-width="3" stroke-linecap="round"/>'
    : mood === 'alert' ? '<circle cx="63" cy="22" r="9" fill="#FF4B4B"/><text x="63" y="26" text-anchor="middle" fill="#FFF" font-size="13" font-weight="900">!</text>' : '';

  return `<svg class="mascot" width="${size}" height="${size}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
    <path d="M29 19c0-4 4-4 4-8" stroke="#FFC800" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M38 17c0-4 4-4 4-8" stroke="#FF9600" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M47 19c0-4 4-4 4-8" stroke="#FFC800" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M56 34h7.5a8.5 8.5 0 0 1 0 17H56" stroke="#58CC02" stroke-width="5.5" stroke-linecap="round"/>
    <rect x="16" y="25" width="43" height="42" rx="16" fill="#58CC02" stroke="#46A302" stroke-width="3"/>
    <ellipse cx="37.5" cy="27" rx="17" ry="4.5" fill="#7D4F2A"/>
    <ellipse cx="37.5" cy="27" rx="13" ry="2.2" fill="#A66E3E"/>
    <rect x="20" y="33" width="35" height="26" rx="12" fill="#FFFFFF"/>
    <ellipse cx="25.5" cy="47.5" rx="3.4" ry="2.1" fill="#FF9EB5" opacity="0.8"/>
    <ellipse cx="49.5" cy="47.5" rx="3.4" ry="2.1" fill="#FF9EB5" opacity="0.8"/>
    ${eyes}${mouth}${extra}
  </svg>`;
}

function physicsMascot(mood, size) {
  const eyes = mood === 'celebrate'
    ? '<path d="M29 47q3.2-4 6.4 0M44.6 47q3.2-4 6.4 0" stroke="#22303A" stroke-width="3" stroke-linecap="round" fill="none"/>'
    : mood === 'cool'
    ? '<rect x="26" y="42.5" width="11.5" height="6.5" rx="3" fill="#22303A"/><rect x="42.5" y="42.5" width="11.5" height="6.5" rx="3" fill="#22303A"/><line x1="37.5" y1="45.5" x2="42.5" y2="45.5" stroke="#22303A" stroke-width="2.4"/>'
    : '<circle cx="32.5" cy="46.5" r="3.4" fill="#22303A"/><circle cx="47.5" cy="46.5" r="3.4" fill="#22303A"/><circle cx="33.7" cy="45.2" r="1.2" fill="#FFF"/><circle cx="48.7" cy="45.2" r="1.2" fill="#FFF"/>';
  const mouth = mood === 'celebrate'
    ? '<path d="M34.5 54q5.5 6.8 11 0Z" fill="#FF6B6B" stroke="#22303A" stroke-width="2" stroke-linejoin="round"/>'
    : mood === 'thinking' ? '<circle cx="41.5" cy="55" r="2.4" fill="#22303A"/>'
    : mood === 'alert' ? '<ellipse cx="40" cy="55.5" rx="3.2" ry="3.8" fill="#22303A"/>'
    : '<path d="M35 54q5 4.8 10 0" stroke="#22303A" stroke-width="2.6" stroke-linecap="round" fill="none"/>';
  const extra = mood === 'alert'
    ? '<circle cx="65" cy="18" r="8.5" fill="#FF4B4B"/><text x="65" y="22" text-anchor="middle" fill="#FFF" font-size="12" font-weight="900">!</text>' : '';

  return `<svg class="mascot" width="${size}" height="${size}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
    <path d="M6 42L24 37" stroke="#FFC800" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M56 36L73 30" stroke="#FF4B4B" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M57.5 40.5L74 39.5" stroke="#FFC800" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M59 45L73 49" stroke="#58CC02" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M60 49.5L71 57" stroke="#1CB0F6" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M36.8 14.5c1.4-2.5 5-2.5 6.4 0l24.5 44.8c1.4 2.5-.4 5.7-3.2 5.7H15.5c-2.8 0-4.6-3.2-3.2-5.7l24.5-44.8z" fill="#FFFFFF" stroke="#1899D6" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M40 16l-19 46h38L40 16z" fill="#E5F6FF" opacity="0.55"/>
    <circle cx="40" cy="24" r="3.4" fill="#FFC800" opacity="0.85"/>
    <ellipse cx="27.2" cy="53.5" rx="3.2" ry="2" fill="#FF9EB5" opacity="0.78"/>
    <ellipse cx="52.8" cy="53.5" rx="3.2" ry="2" fill="#FF9EB5" opacity="0.78"/>
    ${eyes}${mouth}${extra}
  </svg>`;
}

function discreteMascot(mood, size) {
  const pupils = mood === 'celebrate'
    ? '<path d="M26 39q3.5-4.2 7 0M47 39q3.5-4.2 7 0" stroke="#22303A" stroke-width="3" stroke-linecap="round" fill="none"/>'
    : mood === 'thinking'
    ? '<circle cx="31" cy="37.5" r="3.5" fill="#22303A"/><circle cx="52" cy="37.5" r="3.5" fill="#22303A"/><circle cx="32.2" cy="36.2" r="1.2" fill="#FFF"/><circle cx="53.2" cy="36.2" r="1.2" fill="#FFF"/>'
    : '<circle cx="29.5" cy="39" r="3.7" fill="#22303A"/><circle cx="50.5" cy="39" r="3.7" fill="#22303A"/><circle cx="30.8" cy="37.6" r="1.3" fill="#FFF"/><circle cx="51.8" cy="37.6" r="1.3" fill="#FFF"/>';
  const extra = mood === 'alert'
    ? '<circle cx="66" cy="18" r="8.5" fill="#FF4B4B"/><text x="66" y="22" text-anchor="middle" fill="#FFF" font-size="12" font-weight="900">!</text>'
    : mood === 'celebrate'
    ? '<path d="M12 18l4 4M68 18l-4 4M40 7v4" stroke="#FFC800" stroke-width="3" stroke-linecap="round"/>' : '';

  return `<svg class="mascot" width="${size}" height="${size}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
    <!-- Owl Ears -->
    <path d="M20 26L17 14l12 7zM60 26l3-12-12 7z" fill="#5B6EE1" stroke="#4354C0" stroke-width="2.5" stroke-linejoin="round"/>
    <!-- Body -->
    <rect x="16" y="20" width="48" height="48" rx="22" fill="#5B6EE1" stroke="#4354C0" stroke-width="3"/>
    <!-- Cute Belly -->
    <ellipse cx="40" cy="56" rx="16" ry="11" fill="#EDF0FF"/>
    <text x="40" y="59.5" text-anchor="middle" fill="#4354C0" font-size="11" font-weight="900">∀∃</text>
    <!-- Round Scholar Glasses -->
    <circle cx="29.5" cy="39" r="10.5" fill="#FFFFFF" stroke="#FFC800" stroke-width="2.8"/>
    <circle cx="50.5" cy="39" r="10.5" fill="#FFFFFF" stroke="#FFC800" stroke-width="2.8"/>
    <line x1="40" y1="39" x2="40" y2="39" stroke="#FFC800" stroke-width="3"/>
    <path d="M39.5 38.5h1" stroke="#FFC800" stroke-width="3"/>
    ${pupils}
    <!-- Beak -->
    <polygon points="40,44 36,49 44,49" fill="#FF9600" stroke="#D97E00" stroke-width="1.4" stroke-linejoin="round"/>
    <!-- Rosy Cheeks -->
    <ellipse cx="21" cy="48" rx="3" ry="1.8" fill="#FF9EB5" opacity="0.8"/>
    <ellipse cx="59" cy="48" rx="3" ry="1.8" fill="#FF9EB5" opacity="0.8"/>
    ${extra}
  </svg>`;
}

export function mascotSvg(mood = 'happy', size = 76, subjId = getSubjectId()) {
  if (subjId === 'javaReview') {
    const mapped = mood === 'celebrate' ? 'celebrate' : mood === 'alert' || mood === 'thinking' ? 'encourage' : 'happy';
    return renderMascotSvg(mapped, size);
  }
  if (subjId === 'physics') return physicsMascot(mood, size);
  if (subjId === 'discrete') return discreteMascot(mood, size);
  return javaMascot(mood, size);
}

export function brandIconSvg(subjId = getSubjectId()) {
  if (subjId === 'javaReview') {
    return `<svg viewBox="0 0 36 36" width="32" height="32" fill="none">
      <rect width="36" height="36" rx="11" fill="#58CC02"/>
      <circle cx="13" cy="16.5" r="5" fill="#FFFFFF" stroke="#1F2937" stroke-width="1.6"/>
      <circle cx="23" cy="16.5" r="5" fill="#FFFFFF" stroke="#1F2937" stroke-width="1.6"/>
      <circle cx="13.5" cy="16.5" r="2.2" fill="#1F2937"/>
      <circle cx="22.5" cy="16.5" r="2.2" fill="#1F2937"/>
      <path d="M15.5 22 L18 26 L20.5 22 Z" fill="#FFC800"/>
    </svg>`;
  }
  if (subjId === 'physics') {
    return `<svg viewBox="0 0 36 36" width="32" height="32" fill="none">
      <rect width="36" height="36" rx="11" fill="#1CB0F6"/>
      <polygon points="18,7 28,27 8,27" fill="#FFFFFF"/>
      <path d="M4 20l7-2M25 18l7-2M26 21l6 2" stroke="#FFC800" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`;
  }
  if (subjId === 'discrete') {
    return `<svg viewBox="0 0 36 36" width="32" height="32" fill="none">
      <rect width="36" height="36" rx="11" fill="#5B6EE1"/>
      <circle cx="13" cy="17" r="4.8" fill="#FFF" stroke="#FFC800" stroke-width="1.8"/>
      <circle cx="23" cy="17" r="4.8" fill="#FFF" stroke="#FFC800" stroke-width="1.8"/>
      <circle cx="13" cy="17" r="1.8" fill="#22303A"/><circle cx="23" cy="17" r="1.8" fill="#22303A"/>
      <polygon points="18,20 15.5,24 20.5,24" fill="#FF9600"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 36 36" width="32" height="32" fill="none">
    <rect width="36" height="36" rx="11" fill="#58CC02"/>
    <path d="M9 15h14v7c0 4-3.1 7-7 7s-7-3-7-7v-7z" fill="#FFFFFF"/>
    <path d="M23 17.2h2.8a2.6 2.6 0 0 1 0 5.2H23" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M13.5 11.5c0-1.6 1.6-1.8 1.6-3.4M18 11.5c0-1.6 1.6-1.8 1.6-3.4" stroke="#FFC800" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`;
}

export function speech(mood, label, html, tone = '', subjId = getSubjectId()) {
  return `<div class="mascot-row ${tone}">
    ${mascotSvg(mood, 62, subjId)}
    <div class="speech-bubble">
      ${label ? `<div class="sb-label">${label}</div>` : ''}
      <div class="sb-body">${html}</div>
    </div>
  </div>`;
}

const ICONS = {
  java: [
    '<path d="M12 2 14.5 9.5 22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
    '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    '<path d="M12 2 3 7v10l9 5 9-5V7l-9-5z"/><path d="M3 7l9 5 9-5M12 12v10"/>',
    '<circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M12 7.5V12m0 0-6 4.5M12 12l6 4.5"/>',
    '<path d="M4 6h16M4 12h16M4 18h10"/>',
    '<path d="M12 3 4 7v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V7l-8-4z"/><path d="M12 8v4m0 4h.01"/>',
    '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>',
    '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>'
  ],
  physics: [
    '<path d="M4 4h16M12 4v11"/><circle cx="12" cy="18" r="3.5"/><path d="M7 14c1.5 1.5 3.2 2.2 5 2.2"/>',
    '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M5.5 12h3l2-4 3 8 2-4h3"/>',
    '<polygon points="12,4 21,19 3,19"/><path d="M2 13l5-1.5M17 12l5-2M18 15l4 1"/>'
  ],
  discrete: [
    '<path d="M5 6h14M12 6v12M8 18h8"/><circle cx="7" cy="12" r="2"/>',
    '<circle cx="9.5" cy="12" r="5.5"/><circle cx="14.5" cy="12" r="5.5"/>',
    '<polygon points="12,3 20,8 20,16 12,21 4,16 4,8"/>',
    '<path d="M4 18h16M6 14v4M10 10v8M14 6v12M18 11v7"/>',
    '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8 7.5 11 15.5M16 7.5 13 15.5M8.5 6h7"/>',
    '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'
  ]
};

export function unitIcon(idx, subjId = getSubjectId()) {
  const arr = ICONS[subjId] || ICONS.java;
  const p = arr[idx % arr.length];
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}
