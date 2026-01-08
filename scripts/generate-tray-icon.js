// Script to generate a system tray icon from the Paperclip SVG
const fs = require('fs');
const path = require('path');

// Paperclip icon SVG path from lucide-react
const paperclipSVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
</svg>
`;

// For Electron tray icons on Linux, we need PNG files in different sizes
// We'll create a simple script that generates the icon
// For now, let's create an SVG file that Electron can use

const assetsDir = path.join(__dirname, '..', 'electron', 'assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// Write SVG file
const svgPath = path.join(assetsDir, 'tray-icon.svg');
fs.writeFileSync(svgPath, paperclipSVG.trim());

console.log('✓ Created tray icon SVG at:', svgPath);
console.log('Note: Electron will convert this to PNG automatically for the system tray.');
