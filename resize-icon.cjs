const sharp = require('sharp');
sharp('electron/assets/tray-icon.png')
  .resize(512, 512, {fit: 'contain', background: {r: 0, g: 0, b: 0, alpha: 0}})
  .toFile('electron/assets/icon-512.png')
  .then(() => console.log('Icon created!'));
