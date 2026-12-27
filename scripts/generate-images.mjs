// Generates bespoke luxury patisserie editorial SVG illustrations into frontend/public/images/<folder>/.
// Run: node scripts/generate-images.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (p) => {
  const f = join(root, 'frontend/public/images', p);
  mkdirSync(dirname(f), { recursive: true });
  return f;
};

const wrapSvg = (w, h, bg1, bg2, accent, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="bg" cx="35%" cy="28%" r="75%">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </radialGradient>
    <radialGradient id="glow" cx="50%" cy="46%" r="42%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <filter id="soft" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#2B1810" flood-opacity="0.14"/>
    </filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  <rect x="28" y="28" width="${w - 56}" height="${h - 56}" rx="28" fill="none" stroke="${accent}" stroke-opacity="0.18" stroke-width="1.5"/>
  ${inner}
</svg>`;

const plate = (cx, cy, r = 215) => `
  <ellipse cx="${cx}" cy="${cy + 26}" rx="${r}" ry="${r * 0.88}" fill="#2B1810" fill-opacity="0.06"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFDF9" stroke="#E5D9CA" stroke-width="3" filter="url(#soft)"/>
  <circle cx="${cx}" cy="${cy}" r="${r - 22}" fill="none" stroke="#C88A36" stroke-opacity="0.24" stroke-width="1.5" stroke-dasharray="4 6"/>
`;

// Bespoke vector artwork per product id
const productArt = {
  baklava: `${plate(400, 410)}
    <g filter="url(#soft)">
      <polygon points="400,245 535,345 400,445 265,345" fill="#D4953E" stroke="#9B5F18" stroke-width="3"/>
      <polygon points="400,262 512,345 400,428 288,345" fill="#E8B45E"/>
      <polygon points="265,345 400,445 400,520 265,420" fill="#B87424"/>
      <polygon points="535,345 400,445 400,520 535,420" fill="#9B5F18"/>
      <path d="M272,370 L400,470 L528,370 M272,395 L400,495 L528,395" fill="none" stroke="#F6D794" stroke-width="2" stroke-opacity="0.6"/>
      <ellipse cx="400" cy="340" rx="52" ry="30" fill="#6F8C42"/>
      <circle cx="385" cy="336" r="9" fill="#8FB358"/><circle cx="410" cy="332" r="10" fill="#9EC166"/>
      <circle cx="398" cy="350" r="8" fill="#5A7532"/><circle cx="422" cy="346" r="7" fill="#8FB358"/>
    </g>`,
  basbousa: `${plate(400, 410)}
    <g filter="url(#soft)">
      <polygon points="400,250 530,360 400,470 270,360" fill="#D8943A"/>
      <polygon points="270,360 400,470 400,520 270,410" fill="#B57222"/>
      <polygon points="530,360 400,470 400,520 530,410" fill="#965A16"/>
      <polygon points="400,265 510,360 400,455 290,360" fill="#E8B15A"/>
      <ellipse cx="400" cy="360" rx="22" ry="34" fill="#FFF4E2" stroke="#C68942" stroke-width="3" transform="rotate(-15 400 360)"/>
      <circle cx="345" cy="360" r="5" fill="#F9E5B8"/><circle cx="455" cy="360" r="5" fill="#F9E5B8"/>
    </g>`,
  'umm-ali': `
    <g filter="url(#soft)">
      <ellipse cx="400" cy="480" rx="185" ry="60" fill="#E5D9CA"/>
      <path d="M235,345 Q235,515 400,515 Q565,515 565,345 Z" fill="#FFFDF9" stroke="#D9C8B4" stroke-width="4"/>
      <ellipse cx="400" cy="345" rx="165" ry="52" fill="#E7B773" stroke="#C88A36" stroke-width="4"/>
      <path d="M275,342 Q335,305 395,340 Q450,310 515,345" fill="none" stroke="#9B5F18" stroke-width="10" stroke-linecap="round" stroke-opacity="0.5"/>
      <ellipse cx="355" cy="336" rx="18" ry="10" fill="#7F9B52" transform="rotate(-15 355 336)"/>
      <ellipse cx="440" cy="344" rx="20" ry="11" fill="#FFF0D4" stroke="#B67A3C" stroke-width="2" transform="rotate(12 440 344)"/>
      <circle cx="400" cy="328" r="10" fill="#593B2E"/>
    </g>`,
  cheesecake: `${plate(400, 415)}
    <g filter="url(#soft)">
      <polygon points="270,455 520,455 520,485 270,485" fill="#A66527"/>
      <polygon points="270,340 520,340 520,455 270,455" fill="#FFF8EE" stroke="#E5D9CA" stroke-width="2"/>
      <path d="M270,340 Q395,295 520,340 L520,375 Q465,388 430,368 Q390,395 345,368 Q305,388 270,368 Z" fill="#9D3B4D"/>
      <circle cx="385" cy="312" r="24" fill="#7E2435"/>
      <circle cx="422" cy="320" r="20" fill="#B54458"/>
      <circle cx="352" cy="324" r="16" fill="#2B1810"/>
      <path d="M402,286 Q425,268 436,288 Q416,296 402,286 Z" fill="#7F9B52"/>
    </g>`,
  macaron: `${plate(400, 415)}
    <g filter="url(#soft)">
      <g transform="translate(310,335) rotate(-10)">
        <rect x="-75" y="-40" width="150" height="44" rx="22" fill="#D9A7A0"/>
        <rect x="-70" y="0" width="140" height="16" rx="6" fill="#9D3B4D"/>
        <rect x="-75" y="14" width="150" height="36" rx="18" fill="#D9A7A0"/>
      </g>
      <g transform="translate(475,355) rotate(8)">
        <rect x="-75" y="-40" width="150" height="44" rx="22" fill="#9EC166"/>
        <rect x="-70" y="0" width="140" height="16" rx="6" fill="#4F6B2B"/>
        <rect x="-75" y="14" width="150" height="36" rx="18" fill="#9EC166"/>
      </g>
      <g transform="translate(395,435)">
        <rect x="-80" y="-42" width="160" height="46" rx="23" fill="#E8C27A"/>
        <rect x="-74" y="0" width="148" height="18" rx="6" fill="#593B2E"/>
        <rect x="-80" y="16" width="160" height="38" rx="19" fill="#E8C27A"/>
      </g>
    </g>`,
  tiramisu: `
    <g filter="url(#soft)">
      <rect x="245" y="255" width="310" height="285" rx="34" fill="#FFFDF9" stroke="#D9C8B4" stroke-width="4"/>
      <rect x="265" y="450" width="270" height="58" rx="14" fill="#4A2E22"/>
      <rect x="265" y="388" width="270" height="58" rx="10" fill="#F9EFE2"/>
      <rect x="265" y="328" width="270" height="56" rx="10" fill="#593B2E"/>
      <path d="M265,302 Q330,275 400,302 Q470,275 535,302 L535,332 L265,332 Z" fill="#FFF8EE"/>
      <path d="M268,288 Q335,268 400,288 Q465,268 532,288" fill="none" stroke="#3B2116" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="400" cy="272" rx="16" ry="10" fill="#2B1810"/>
    </g>`,
  'red-velvet': `${plate(400, 415)}
    <g filter="url(#soft)">
      <polygon points="275,320 515,270 515,470 275,470" fill="#9D3B4D"/>
      <rect x="275" y="370" width="240" height="22" fill="#FFFDF9"/>
      <rect x="275" y="422" width="240" height="20" fill="#FFFDF9"/>
      <path d="M270,320 Q395,250 520,270 L520,308 L270,342 Z" fill="#FFFDF9"/>
      <circle cx="385" cy="272" r="14" fill="#9D3B4D"/>
      <circle cx="430" cy="264" r="10" fill="#B54458"/>
    </g>`,
  eclair: `${plate(400, 415)}
    <g filter="url(#soft)" transform="rotate(-14 400 405)">
      <rect x="225" y="355" width="350" height="105" rx="52" fill="#E3B169"/>
      <rect x="232" y="352" width="336" height="58" rx="30" fill="#3B2116"/>
      <path d="M265,375 Q340,362 420,378 Q490,364 535,376" fill="none" stroke="#C88A36" stroke-width="5" stroke-linecap="round"/>
    </g>`,
  brownie: `${plate(400, 415)}
    <g filter="url(#soft)">
      <rect x="270" y="330" width="240" height="150" rx="18" fill="#3B2116"/>
      <rect x="300" y="290" width="220" height="130" rx="18" fill="#4E2D20" stroke="#2B1810" stroke-width="3"/>
      <path d="M325,315 L490,395 M340,388 L475,312" stroke="#2B1810" stroke-width="3" stroke-opacity="0.35"/>
      <circle cx="385" cy="340" r="16" fill="#C68942"/><circle cx="442" cy="365" r="14" fill="#A66527"/>
    </g>`,
  croissant: `${plate(400, 415)}
    <g filter="url(#soft)">
      <path d="M235,445 Q280,295 400,295 Q520,295 565,445 Q485,405 400,415 Q315,405 235,445 Z" fill="#D89238" stroke="#9B5F18" stroke-width="3"/>
      <path d="M330,308 Q400,275 470,308 Q455,395 400,405 Q345,395 330,308 Z" fill="#E8B059"/>
      <path d="M285,338 Q325,368 310,416 M515,338 Q475,368 490,416" fill="none" stroke="#9B5F18" stroke-width="4" stroke-linecap="round"/>
    </g>`,
  'pain-au-chocolat': `${plate(400, 415)}
    <g filter="url(#soft)">
      <rect x="255" y="315" width="290" height="175" rx="46" fill="#D48D35" stroke="#9B5F18" stroke-width="3"/>
      <path d="M255,372 L545,372 M255,418 L545,418" stroke="#B67222" stroke-width="3" stroke-opacity="0.55"/>
      <circle cx="330" cy="405" r="24" fill="#3B2116"/><circle cx="470" cy="405" r="24" fill="#3B2116"/>
      <path d="M300,340 Q400,324 500,340" fill="none" stroke="#F4D392" stroke-width="6" stroke-linecap="round" stroke-opacity="0.7"/>
    </g>`,
  'cinnamon-roll': `${plate(400, 415)}
    <g filter="url(#soft)">
      <circle cx="400" cy="405" r="135" fill="#D48E40" stroke="#9B5F18" stroke-width="3"/>
      <path d="M400,405 m0,-18 a18,18 0 1,1 -18,18 a36,36 0 1,1 36,36 a58,58 0 1,1 -58,-58 a82,82 0 1,1 82,82" fill="none" stroke="#593B2E" stroke-width="14" stroke-linecap="round"/>
      <path d="M315,345 Q395,295 480,355 Q445,425 365,410 Q320,385 315,345 Z" fill="#FFFDF9" fill-opacity="0.88"/>
    </g>`,
  kahk: `${plate(400, 415)}
    <g filter="url(#soft)">
      <circle cx="350" cy="425" r="88" fill="#EBD7BA" stroke="#C8A981" stroke-width="3"/>
      <circle cx="465" cy="390" r="92" fill="#FFF4E4" stroke="#D5BC99" stroke-width="3"/>
      <circle cx="465" cy="390" r="54" fill="none" stroke="#C88A36" stroke-width="2" stroke-dasharray="6 8"/>
      <circle cx="465" cy="390" r="22" fill="none" stroke="#C88A36" stroke-width="2"/>
    </g>`,
  sourdough: `${plate(400, 415)}
    <g filter="url(#soft)">
      <ellipse cx="400" cy="415" rx="165" ry="118" fill="#B56E2B" stroke="#7A4416" stroke-width="3"/>
      <ellipse cx="400" cy="395" rx="145" ry="92" fill="#D48E44"/>
      <path d="M325,355 Q400,320 475,355 Q420,395 325,355 Z" fill="#F2DEC2"/>
      <path d="M350,420 Q400,400 450,420" fill="none" stroke="#F8EBD7" stroke-width="4" stroke-linecap="round"/>
    </g>`,
  truffle: `${plate(400, 415)}
    <g filter="url(#soft)">
      <circle cx="330" cy="425" r="65" fill="#3B2116"/>
      <circle cx="470" cy="425" r="65" fill="#4E2D20"/>
      <circle cx="400" cy="340" r="72" fill="#2B1810"/>
      <path d="M375,305 L415,315 L395,330 Z" fill="#C88A36"/>
      <circle cx="320" cy="415" r="65" fill="none" stroke="#593B2E" stroke-width="4" stroke-dasharray="5 9"/>
    </g>`,
  'hazelnut-bar': `
    <g filter="url(#soft)" transform="rotate(-8 400 400)">
      <rect x="235" y="230" width="330" height="350" rx="26" fill="#593B2E" stroke="#3B2116" stroke-width="4"/>
      <rect x="260" y="255" width="130" height="90" rx="10" fill="#6F4B3B"/>
      <rect x="410" y="255" width="130" height="90" rx="10" fill="#6F4B3B"/>
      <rect x="260" y="362" width="130" height="90" rx="10" fill="#6F4B3B"/>
      <rect x="410" y="362" width="130" height="90" rx="10" fill="#6F4B3B"/>
      <circle cx="325" cy="300" r="22" fill="#C68942"/><circle cx="475" cy="407" r="22" fill="#C68942"/>
      <rect x="225" y="435" width="350" height="155" rx="18" fill="#C88A36"/>
      <rect x="242" y="452" width="316" height="120" rx="12" fill="#FFFDF9"/>
    </g>`,
  'pistachio-kunafa-bar': `
    <g filter="url(#soft)" transform="rotate(-6 400 400)">
      <rect x="225" y="255" width="350" height="295" rx="26" fill="#3B2116"/>
      <rect x="255" y="285" width="290" height="115" rx="14" fill="#593B2E"/>
      <rect x="255" y="410" width="290" height="110" rx="16" fill="#7F9B52"/>
      <path d="M275,445 L525,445 M285,470 L515,470 M295,492 L505,492" stroke="#E8B45E" stroke-width="5" stroke-dasharray="16 10" stroke-linecap="round"/>
    </g>`,
  karak: `
    <g filter="url(#soft)">
      <ellipse cx="400" cy="540" rx="165" ry="38" fill="#E5D9CA"/>
      <path d="M285,330 L515,330 L480,520 Q400,545 320,520 Z" fill="#FFFDF9" stroke="#C88A36" stroke-width="4"/>
      <ellipse cx="400" cy="330" rx="115" ry="30" fill="#C88A36"/>
      <ellipse cx="400" cy="330" rx="96" ry="22" fill="#D49448"/>
      <path d="M512,360 Q575,360 565,425 Q555,470 492,465" fill="none" stroke="#C88A36" stroke-width="12" stroke-linecap="round"/>
      <path d="M365,265 Q350,235 375,205 M415,270 Q435,235 410,200" fill="none" stroke="#C88A36" stroke-width="4" stroke-opacity="0.55" stroke-linecap="round"/>
    </g>`,
  'iced-spanish-latte': `
    <g filter="url(#soft)">
      <rect x="295" y="240" width="210" height="320" rx="34" fill="#FFFDF9" stroke="#D9C8B4" stroke-width="4"/>
      <path d="M308,350 L492,350 L486,520 Q400,548 314,520 Z" fill="#EED9C4"/>
      <path d="M308,315 Q400,340 492,315 L492,380 Q400,405 308,380 Z" fill="#6F442E"/>
      <rect x="335" y="275" width="48" height="48" rx="10" fill="#FFF" fill-opacity="0.65" transform="rotate(14 359 299)"/>
      <rect x="412" y="285" width="46" height="46" rx="10" fill="#FFF" fill-opacity="0.65" transform="rotate(-12 435 308)"/>
      <rect x="430" y="150" width="14" height="280" rx="7" fill="#C88A36" transform="rotate(10 437 290)"/>
    </g>`,
  hibiscus: `
    <g filter="url(#soft)">
      <path d="M295,245 L505,245 L475,525 Q400,550 325,525 Z" fill="#FFFDF9" stroke="#D9C8B4" stroke-width="4"/>
      <path d="M308,310 L492,310 L468,512 Q400,536 332,512 Z" fill="#9D3B4D"/>
      <ellipse cx="400" cy="310" rx="92" ry="20" fill="#B84B5F"/>
      <path d="M370,270 Q400,220 435,270 Q405,285 370,270 Z" fill="#7F9B52"/>
    </g>`,
  sahlab: `
    <g filter="url(#soft)">
      <ellipse cx="400" cy="540" rx="165" ry="38" fill="#E5D9CA"/>
      <path d="M280,335 Q280,520 400,520 Q520,520 520,335 Z" fill="#FFFDF9" stroke="#D9C8B4" stroke-width="4"/>
      <ellipse cx="400" cy="335" rx="120" ry="30" fill="#FAF0E1"/>
      <line x1="340" y1="335" x2="460" y2="335" stroke="#A66527" stroke-width="5" stroke-linecap="round"/>
      <circle cx="385" cy="322" r="9" fill="#7F9B52"/><circle cx="418" cy="326" r="8" fill="#7F9B52"/>
    </g>`,
  'eid-box': `
    <g filter="url(#soft)">
      <rect x="220" y="295" width="360" height="245" rx="26" fill="#2B1810"/>
      <rect x="208" y="265" width="384" height="72" rx="18" fill="#3E2318" stroke="#C88A36" stroke-width="3"/>
      <rect x="378" y="265" width="44" height="275" fill="#C88A36"/>
      <path d="M400,265 Q340,200 315,245 Q355,268 400,265 Q445,200 485,245 Q445,268 400,265 Z" fill="#C88A36"/>
    </g>`,
  'family-box': `
    <g filter="url(#soft)">
      <rect x="215" y="300" width="370" height="240" rx="26" fill="#FAF0E1" stroke="#C88A36" stroke-width="4"/>
      <rect x="205" y="265" width="390" height="70" rx="18" fill="#C88A36"/>
      <rect x="378" y="265" width="44" height="275" fill="#9D3B4D"/>
      <path d="M400,265 Q345,205 320,248 Q360,268 400,265 Q440,205 480,248 Q440,268 400,265 Z" fill="#9D3B4D"/>
    </g>`,
  'tea-time-box': `
    <g filter="url(#soft)">
      <rect x="225" y="305" width="350" height="235" rx="26" fill="#FFFDF9" stroke="#7F9B52" stroke-width="4"/>
      <rect x="215" y="270" width="370" height="68" rx="18" fill="#7F9B52"/>
      <rect x="380" y="270" width="40" height="270" fill="#C88A36"/>
      <path d="M400,270 Q345,212 325,250 Q365,270 400,270 Q435,212 475,250 Q435,270 400,270 Z" fill="#C88A36"/>
    </g>`,
  'gift-trio': `
    <g filter="url(#soft)">
      <rect x="245" y="340" width="310" height="190" rx="22" fill="#9D3B4D"/>
      <rect x="265" y="275" width="270" height="90" rx="18" fill="#D9A7A0"/>
      <rect x="382" y="275" width="36" height="255" fill="#C88A36"/>
      <path d="M400,275 Q350,218 332,254 Q368,274 400,275 Q432,218 468,254 Q432,274 400,275 Z" fill="#C88A36"/>
    </g>`,
};

const paletteByCat = {
  oriental: ['#FFF7EB', '#EFE0C9', '#C88A36'],
  western: ['#FFF5F7', '#F2E0E3', '#9D3B4D'],
  bakery: ['#FFF8EE', '#F1E3CE', '#A66527'],
  chocolate: ['#F8EFEA', '#E7D5CB', '#593B2E'],
  drinks: ['#F4F7EE', '#E4ECD9', '#7F9B52'],
  boxes: ['#FDF7EE', '#EFE2D1', '#C88A36'],
};

const src = readFileSync(join(root, 'backend/src/data/products.ts'), 'utf8');
const re = /p\('([^']+)',\s*'[^']*',\s*'[^']*',\s*'([^']+)'/g;
let m, n = 0;
while ((m = re.exec(src))) {
  const [, id, cat] = m;
  const [c1, c2, acc] = paletteByCat[cat] || paletteByCat.oriental;
  const art = productArt[id] || `${plate(400, 410)}<circle cx="400" cy="410" r="95" fill="${acc}" filter="url(#soft)"/>`;
  writeFileSync(out(`products/${id}.svg`), wrapSvg(800, 800, c1, c2, acc, art));
  n++;
}

// Occasions (600x800 editorial arched cards)
const occ = {
  eid: ['#2B1810', '#4A2B1D', '#C88A36', `<path d="M335,280 A110,110 0 1,0 410,455 A88,88 0 1,1 335,280 Z" fill="#E8B45E" filter="url(#soft)"/><circle cx="380" cy="340" r="14" fill="#FFFDF9"/>`],
  ramadan: ['#3B1E14', '#6E3A1E', '#E59A2F', `<path d="M300,220 L300,260 M265,260 L335,260 L355,345 L300,430 L245,345 Z" fill="#E8B45E" stroke="#FFFDF9" stroke-width="4" filter="url(#soft)"/><circle cx="300" cy="340" r="22" fill="#FFFDF9"/>`],
  wedding: ['#FAF2EE', '#EAD8D2', '#9D3B4D', `<circle cx="272" cy="350" r="78" fill="none" stroke="#C88A36" stroke-width="10" filter="url(#soft)"/><circle cx="332" cy="350" r="78" fill="none" stroke="#9D3B4D" stroke-width="10" filter="url(#soft)"/>`],
  birthday: ['#FFF6F4', '#F1DCE0', '#9D3B4D', `<rect x="205" y="340" width="190" height="115" rx="18" fill="#FFFDF9" stroke="#D9A7A0" stroke-width="4" filter="url(#soft)"/><rect x="235" y="275" width="130" height="72" rx="14" fill="#9D3B4D"/><rect x="295" y="220" width="10" height="55" fill="#C88A36"/><circle cx="300" cy="210" r="10" fill="#E59A2F"/>`],
  graduation: ['#F4F6EE', '#E0E8D4', '#7F9B52', `<polygon points="300,260 440,320 300,380 160,320" fill="#2B1810" filter="url(#soft)"/><rect x="220" y="355" width="160" height="55" rx="12" fill="#4A2E22"/><line x1="425" y1="325" x2="425" y2="425" stroke="#C88A36" stroke-width="6"/>`],
  corporate: ['#F6F1EA', '#E5D9CA', '#593B2E', `<rect x="190" y="300" width="220" height="135" rx="22" fill="#2B1810" filter="url(#soft)"/><rect x="260" y="270" width="80" height="32" rx="10" fill="none" stroke="#C88A36" stroke-width="8"/><line x1="190" y1="355" x2="410" y2="355" stroke="#C88A36" stroke-width="4"/>`],
};
Object.entries(occ).forEach(([id, [c1, c2, acc, art]]) => {
  writeFileSync(out(`occasions/${id}.svg`), wrapSvg(600, 800, c1, c2, acc, `<path d="M90,740 L90,260 A210,210 0 0,1 510,260 L510,740 Z" fill="none" stroke="${acc}" stroke-opacity="0.24" stroke-width="2"/>${art}`));
});

// Catering packages (1000x700)
const catArt = {
  classic: ['#FFF8EE', '#F0E3D1', '#C88A36', `${plate(500, 360, 175)}<circle cx="455" cy="355" r="44" fill="#E8B45E" filter="url(#soft)"/><circle cx="545" cy="355" r="44" fill="#D9A7A0" filter="url(#soft)"/><circle cx="500" cy="310" r="46" fill="#7F9B52" filter="url(#soft)"/>`],
  premium: ['#FFF5F7', '#EFE0E3', '#9D3B4D', `${plate(500, 375, 190)}<rect x="380" y="365" width="240" height="54" rx="14" fill="#FFFDF9" stroke="#C88A36" stroke-width="3" filter="url(#soft)"/><rect x="415" y="295" width="170" height="52" rx="14" fill="#9D3B4D" filter="url(#soft)"/><rect x="455" y="230" width="90" height="48" rx="14" fill="#C88A36" filter="url(#soft)"/>`],
  royal: ['#2B1810', '#4A2B1D', '#C88A36', `<path d="M310,435 L350,245 L435,340 L500,210 L565,340 L650,245 L690,435 Z" fill="#C88A36" stroke="#F8E2B0" stroke-width="4" filter="url(#soft)"/><rect x="310" y="435" width="380" height="42" rx="14" fill="#E8B45E"/>`],
};
Object.entries(catArt).forEach(([id, [c1, c2, acc, art]]) => {
  writeFileSync(out(`catering/${id}.svg`), wrapSvg(1000, 700, c1, c2, acc, art));
});

// Process steps (600x600)
const procArt = [
  ['#FFF8EE', '#F0E3CE', '#7F9B52', `<ellipse cx="300" cy="320" rx="135" ry="95" fill="#E8B45E" filter="url(#soft)"/><circle cx="265" cy="300" r="24" fill="#7F9B52"/><circle cx="325" cy="295" r="28" fill="#9EC166"/><circle cx="305" cy="335" r="22" fill="#5A7532"/>`],
  ['#FFF5F7', '#F2E3E5', '#9D3B4D', `<circle cx="300" cy="310" r="125" fill="#FFFDF9" stroke="#C88A36" stroke-width="6" filter="url(#soft)"/><path d="M225,310 Q300,245 375,310 Q300,375 225,310 Z" fill="#E8C27A"/>`],
  ['#F8EFEA', '#EAD5C9', '#C88A36', `<path d="M180,410 L180,275 A120,120 0 0,1 420,275 L420,410 Z" fill="#593B2E" filter="url(#soft)"/><path d="M215,410 L215,305 A85,85 0 0,1 385,305 L385,410 Z" fill="#E59A2F"/><circle cx="300" cy="340" r="32" fill="#FFF4DC"/>`],
  ['#FDF7EE', '#EFE2D1', '#C88A36', `<rect x="195" y="220" width="210" height="170" rx="22" fill="#2B1810" filter="url(#soft)"/><rect x="282" y="220" width="36" height="170" fill="#C88A36"/><path d="M300,220 Q260,175 245,205 Q275,222 300,220 Q325,175 355,205 Q325,222 300,220 Z" fill="#C88A36"/>`],
];
procArt.forEach(([c1, c2, acc, art], i) => {
  writeFileSync(out(`process/${i + 1}.svg`), wrapSvg(600, 600, c1, c2, acc, art));
});

// Refined monogram avatars (200x200)
const initials = ['م', 'K', 'ل', 'O', 'ه', 'S'];
const avatarColors = ['#7F9B52', '#C88A36', '#9D3B4D', '#593B2E', '#A66527', '#2B1810'];
for (let i = 1; i <= 6; i++) {
  const bg = avatarColors[i - 1];
  writeFileSync(
    out(`avatars/${i}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="100" fill="${bg}"/><circle cx="100" cy="100" r="88" fill="none" stroke="#FAF6F0" stroke-opacity="0.35" stroke-width="2"/><text x="50%" y="54%" fill="#FAF6F0" font-family="Georgia, serif" font-size="78" font-weight="700" text-anchor="middle" dominant-baseline="middle">${initials[i - 1]}</text></svg>`
  );
}

console.log(`Generated ${n} product SVGs + 6 occasions + 3 catering + 4 process + 6 monogram avatars`);
