// Script to generate a system tray icon from the Paperclip SVG
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Paperclip icon SVG path from lucide-react
// We'll make it white on transparent background for the tray
const paperclipSVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
</svg>
`;

const assetsDir = path.join(__dirname, '..', 'electron', 'assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// Create PNG icons in different sizes for system tray
const sizes = [16, 22, 32]; // Common Linux tray icon sizes

async function generateIcons() {
  const svgBuffer = Buffer.from(paperclipSVG.trim());
  
  for (const size of sizes) {
    const pngPath = path.join(assetsDir, `tray-icon-${size}.png`);
    
    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(pngPath);
    
    console.log(`✓ Created ${size}x${size} icon: ${pngPath}`);
  }
  
  // Also create a default one
  const defaultPath = path.join(assetsDir, 'tray-icon.png');
  await sharp(svgBuffer)
    .resize(22, 22) // Default size
    .png()
    .toFile(defaultPath);
  
  console.log(`✓ Created default icon: ${defaultPath}`);
}

generateIcons().catch(err => {
  console.error('Error generating icons:', err);
  process.exit(1);
});
