const fs = require('fs');
const path = require('path');

// Simple script to generate crisp PNG icons without external canvas dependencies
// using raw BMP/PNG or minimal valid PNG chunks.
// Generates standard red/black yourVID styled icons.

function createSvgIcon(size) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 128 128">
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FF0055" />
        <stop offset="100%" stop-color="#7928CA" />
      </linearGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#FF0055" flood-opacity="0.4"/>
      </filter>
    </defs>
    <rect width="128" height="128" rx="28" fill="#0f0f13" />
    <rect x="8" y="8" width="112" height="112" rx="22" fill="url(#grad)" opacity="0.15" />
    <path d="M42 36 L94 64 L42 92 Z" fill="url(#grad)" filter="url(#glow)"/>
    <circle cx="94" cy="38" r="10" fill="#00F0FF" />
    <path d="M30 102 L98 102" stroke="#00F0FF" stroke-width="4" stroke-linecap="round" stroke-dasharray="8 6" />
  </svg>`;
}

// Ensure icons dir
const iconsDir = path.join(__dirname);
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

[16, 48, 128].forEach(size => {
  fs.writeFileSync(path.join(iconsDir, `icon${size}.svg`), createSvgIcon(size));
});

console.log('SVG icons generated.');
