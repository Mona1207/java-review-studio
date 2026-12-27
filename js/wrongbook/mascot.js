// Custom Duolingo-inspired Coding Owl Mascot ("码小鹰") — Inline Retina SVG (4 expressions)

export function renderMascotSvg(mood = 'idle', size = 64) {
  const crown =
    mood === 'celebrate'
      ? `<path d="M22 14 L26 6 L32 11 L38 6 L42 14 Z" fill="#FFC800" stroke="#E5A400" stroke-width="1.6" stroke-linejoin="round" />`
      : '';

  const sparkles =
    mood === 'happy' || mood === 'celebrate'
      ? `<path d="M8 14 L10 10 L12 14 L10 18 Z" fill="#FFC800"/>
         <path d="M54 12 L56 8 L58 12 L56 16 Z" fill="#1CB0F6"/>`
      : '';

  // Wings posture
  const wings =
    mood === 'happy' || mood === 'celebrate'
      ? `<ellipse cx="10" cy="34" rx="7" ry="11" transform="rotate(-35 10 34)" fill="#58A700"/>
         <ellipse cx="54" cy="34" rx="7" ry="11" transform="rotate(35 54 34)" fill="#58A700"/>`
      : `<ellipse cx="12" cy="40" rx="6" ry="11" transform="rotate(14 12 40)" fill="#58A700"/>
         <ellipse cx="52" cy="40" rx="6" ry="11" transform="rotate(-14 52 40)" fill="#58A700"/>`;

  // Eyes based on mood
  let eyes = `
    <circle cx="23" cy="29" r="7.5" fill="#FFFFFF"/>
    <circle cx="41" cy="29" r="7.5" fill="#FFFFFF"/>
    <circle cx="24" cy="29" r="3.6" fill="#1F2937"/>
    <circle cx="40" cy="29" r="3.6" fill="#1F2937"/>
    <circle cx="25.2" cy="27.6" r="1.3" fill="#FFFFFF"/>
    <circle cx="41.2" cy="27.6" r="1.3" fill="#FFFFFF"/>`;

  if (mood === 'happy' || mood === 'celebrate') {
    eyes = `
      <circle cx="23" cy="29" r="7.5" fill="#FFFFFF"/>
      <circle cx="41" cy="29" r="7.5" fill="#FFFFFF"/>
      <path d="M19 30 Q23 24 27 30" fill="none" stroke="#1F2937" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M37 30 Q41 24 45 30" fill="none" stroke="#1F2937" stroke-width="2.6" stroke-linecap="round"/>`;
  } else if (mood === 'encourage') {
    eyes = `
      <circle cx="23" cy="29" r="7.5" fill="#FFFFFF"/>
      <circle cx="41" cy="29" r="7.5" fill="#FFFFFF"/>
      <circle cx="23.5" cy="30" r="3.4" fill="#1F2937"/>
      <circle cx="40.5" cy="30" r="3.4" fill="#1F2937"/>
      <path d="M17 23 L27 25" stroke="#46A302" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M47 23 L37 25" stroke="#46A302" stroke-width="2.2" stroke-linecap="round"/>`;
  }

  // Coding glasses rim
  const glasses = `
    <circle cx="23" cy="29" r="8.2" fill="none" stroke="#1F2937" stroke-width="2"/>
    <circle cx="41" cy="29" r="8.2" fill="none" stroke="#1F2937" stroke-width="2"/>
    <line x1="31.2" y1="29" x2="32.8" y2="29" stroke="#1F2937" stroke-width="2"/>`;

  return `
    <svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" style="display:block">
      ${sparkles}
      ${wings}
      <!-- Main Owl Body -->
      <rect x="13" y="13" width="38" height="44" rx="19" fill="#58CC02"/>
      <!-- Ear tufts -->
      <path d="M16 19 L14 11 L23 16 Z" fill="#58CC02"/>
      <path d="M48 19 L50 11 L41 16 Z" fill="#58CC02"/>
      <!-- Belly light green patch -->
      <ellipse cx="32" cy="46" rx="11" ry="8" fill="#89E219"/>
      <!-- Feather chevrons -->
      <path d="M27 45 L30 47 L33 45 M31 49 L34 51 L37 49" fill="none" stroke="#58A700" stroke-width="1.6" stroke-linecap="round"/>
      <!-- Face mask -->
      <circle cx="23" cy="29" r="10.2" fill="#89E219"/>
      <circle cx="41" cy="29" r="10.2" fill="#89E219"/>
      ${eyes}
      ${glasses}
      <!-- Beak -->
      <path d="M28.5 34.5 Q32 33 35.5 34.5 L32 40.5 Z" fill="#FFC800" stroke="#E5A400" stroke-width="1.2" stroke-linejoin="round"/>
      <!-- Feet -->
      <ellipse cx="25" cy="58" rx="4.5" ry="2.6" fill="#FF9600"/>
      <ellipse cx="39" cy="58" rx="4.5" ry="2.6" fill="#FF9600"/>
      ${crown}
    </svg>`;
}
