// Custom Duolingo-inspired Coding Eagle Mascot ("码小鹰") — Inline Retina SVG (4 expressions)
// Teal (#00B8A9) theme distinguishing Java复习 from Java 程序设计 (#58CC02) and Discrete Math's Owl (🦉)

export function renderMascotSvg(mood = 'idle', size = 64) {
  const crown =
    mood === 'celebrate'
      ? `<path d="M22 12 L26 4 L32 9 L38 4 L42 12 Z" fill="#FFC800" stroke="#D99B00" stroke-width="1.5" stroke-linejoin="round" />`
      : '';

  const sparkles =
    mood === 'happy' || mood === 'celebrate'
      ? `<path d="M6 15 L8.2 11 L10.4 15 L8.2 19 Z" fill="#FFC800"/>
         <path d="M54 13 L56 9.5 L58 13 L56 16.5 Z" fill="#1CB0F6"/>`
      : '';

  // Sleek eagle wings (raised when happy/celebrating, poised when idle/encourage)
  const wings =
    mood === 'happy' || mood === 'celebrate'
      ? `<path d="M16 34 C6 25 4 17 11 19 C13 23 16 26 19 29 Z" fill="#008F83"/>
         <path d="M15 39 C4 34 3 27 10 28 C12 31 15 33 18 35 Z" fill="#00B8A9"/>
         <path d="M48 34 C58 25 60 17 53 19 C51 23 48 26 45 29 Z" fill="#008F83"/>
         <path d="M49 39 C60 34 61 27 54 28 C52 31 49 33 46 35 Z" fill="#00B8A9"/>`
      : `<path d="M15 33 C7 36 6 47 13 49 C15 45 17 41 18 37 Z" fill="#008F83"/>
         <path d="M49 33 C57 36 58 47 51 49 C49 45 47 41 46 37 Z" fill="#008F83"/>`;

  // Eagle eyes & confident raptor brow ridge
  let eyes = `
    <ellipse cx="24" cy="27.5" rx="5.6" ry="5.2" fill="#FFFFFF" stroke="#1E2D36" stroke-width="1.6"/>
    <ellipse cx="40" cy="27.5" rx="5.6" ry="5.2" fill="#FFFFFF" stroke="#1E2D36" stroke-width="1.6"/>
    <circle cx="25" cy="27.8" r="2.9" fill="#1E2D36"/>
    <circle cx="39" cy="27.8" r="2.9" fill="#1E2D36"/>
    <circle cx="26" cy="26.5" r="1.1" fill="#FFFFFF"/>
    <circle cx="40" cy="26.5" r="1.1" fill="#FFFFFF"/>
    <path d="M18 22.5 L29.5 24.8" stroke="#007067" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M46 22.5 L34.5 24.8" stroke="#007067" stroke-width="2.4" stroke-linecap="round"/>`;

  if (mood === 'happy' || mood === 'celebrate') {
    eyes = `
      <path d="M19.5 28.5 Q24 22.5 28.5 28.5" fill="none" stroke="#1E2D36" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M35.5 28.5 Q40 22.5 44.5 28.5" fill="none" stroke="#1E2D36" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M18 21.8 L28.5 23.2" stroke="#007067" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M46 21.8 L35.5 23.2" stroke="#007067" stroke-width="2.2" stroke-linecap="round"/>`;
  } else if (mood === 'encourage') {
    eyes = `
      <ellipse cx="24" cy="28" rx="5.5" ry="5" fill="#FFFFFF" stroke="#1E2D36" stroke-width="1.6"/>
      <ellipse cx="40" cy="28" rx="5.5" ry="5" fill="#FFFFFF" stroke="#1E2D36" stroke-width="1.6"/>
      <circle cx="24.5" cy="28.5" r="2.8" fill="#1E2D36"/>
      <circle cx="39.5" cy="28.5" r="2.8" fill="#1E2D36"/>
      <circle cx="25.5" cy="27.2" r="1.05" fill="#FFFFFF"/>
      <circle cx="40.5" cy="27.2" r="1.05" fill="#FFFFFF"/>
      <path d="M18.5 24 L28.5 22.2" stroke="#007067" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M45.5 24 L35.5 22.2" stroke="#007067" stroke-width="2.2" stroke-linecap="round"/>`;
  }

  return `
    <svg class="mascot" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" style="display:block">
      ${sparkles}
      ${wings}
      <!-- Eagle Torso (Teal feathered hoodie) -->
      <path d="M16 33 C16 20 22 14 32 14 C42 14 48 20 48 33 L46 50 C45 55 40 58 32 58 C24 58 19 55 18 50 Z" fill="#00B8A9" stroke="#008F83" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Sleek Swept-Back Eagle Head Crest (Not owl ears!) -->
      <path d="M23 16 L28 9 L31 15 L36 8.5 L38 15 L43 12 L41 18 Z" fill="#FFFFFF" stroke="#008F83" stroke-width="1.5" stroke-linejoin="round"/>
      <!-- White Eagle Head Hood -->
      <path d="M17.5 31 C17.5 20 23 14.5 32 14.5 C41 14.5 46.5 20 46.5 31 L43 37 L38 34 L32 38.5 L26 34 L21 37 Z" fill="#FFFFFF"/>
      <!-- Belly Code Shield -->
      <ellipse cx="32" cy="47.5" rx="10.5" ry="7.2" fill="#E2F8F6"/>
      <text x="32" y="50.5" text-anchor="middle" fill="#007067" font-size="9.2" font-weight="900" font-family="JetBrains Mono, monospace">&lt;/&gt;</text>
      <!-- Cheek highlights -->
      <ellipse cx="19.5" cy="33" rx="2.6" ry="1.6" fill="#FF9EB5" opacity="0.65"/>
      <ellipse cx="44.5" cy="33" rx="2.6" ry="1.6" fill="#FF9EB5" opacity="0.65"/>
      ${eyes}
      <!-- Sharp Hooked Golden Eagle Beak -->
      <path d="M27.5 32.5 Q32 29.8 36.5 32.5 Q35.2 38.8 32 41.2 Q28.8 38.8 27.5 32.5 Z" fill="#FFC800" stroke="#D98B00" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M30 34.8 Q32 36.2 34 34.8" fill="none" stroke="#B86B00" stroke-width="1.2" stroke-linecap="round"/>
      <!-- Eagle Talons -->
      <path d="M23 57.5 L21 60.5 M25.5 58 L25.5 61 M28 57.5 L29.5 60.5" stroke="#FF9600" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M36 57.5 L34.5 60.5 M38.5 58 L38.5 61 M41 57.5 L43 60.5" stroke="#FF9600" stroke-width="2.4" stroke-linecap="round"/>
      ${crown}
    </svg>`;
}
