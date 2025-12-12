// Simple script to create placeholder PNG icons
// Run with: node create-icons.js

const fs = require('fs');
const path = require('path');

// Create a simple colored icon for different sizes
function createIcon(size) {
  const { createCanvas } = require('canvas');
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  
  // Background with gradient
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, '#1f2633');
  gradient.addColorStop(1, '#0c0f16');
  
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, size * 0.2);
  ctx.fillStyle = gradient;
  ctx.fill();
  
  // Draw rocket shape
  const centerX = size * 0.5;
  const centerY = size * 0.48;
  
  // Main gradient for rocket
  const rocketGradient = ctx.createLinearGradient(size * 0.3, size * 0.2, size * 0.7, size * 0.8);
  rocketGradient.addColorStop(0, '#8b5cf6');
  rocketGradient.addColorStop(1, '#06b6d4');
  
  // Rocket body
  ctx.beginPath();
  ctx.moveTo(centerX, size * 0.18);
  ctx.lineTo(centerX + size * 0.18, size * 0.55);
  ctx.lineTo(centerX + size * 0.1, size * 0.55);
  ctx.lineTo(centerX + size * 0.1, size * 0.72);
  ctx.lineTo(centerX - size * 0.1, size * 0.72);
  ctx.lineTo(centerX - size * 0.1, size * 0.55);
  ctx.lineTo(centerX - size * 0.18, size * 0.55);
  ctx.closePath();
  ctx.fillStyle = rocketGradient;
  ctx.fill();
  
  // Status indicator circle
  ctx.beginPath();
  ctx.arc(size * 0.75, size * 0.28, size * 0.08, 0, Math.PI * 2);
  ctx.fillStyle = '#10b981';
  ctx.fill();
  
  // Exhaust flame
  const flameGradient = ctx.createLinearGradient(centerX, size * 0.72, centerX, size * 0.88);
  flameGradient.addColorStop(0, '#f59e0b');
  flameGradient.addColorStop(0.5, '#f43f5e');
  flameGradient.addColorStop(1, 'transparent');
  
  ctx.beginPath();
  ctx.moveTo(centerX - size * 0.06, size * 0.72);
  ctx.lineTo(centerX, size * 0.88);
  ctx.lineTo(centerX + size * 0.06, size * 0.72);
  ctx.closePath();
  ctx.fillStyle = flameGradient;
  ctx.fill();
  
  return canvas.toBuffer('image/png');
}

// Check if canvas module is available
try {
  require('canvas');
  
  [16, 48, 128].forEach(size => {
    const iconPath = path.join(__dirname, 'icons', `icon${size}.png`);
    fs.writeFileSync(iconPath, createIcon(size));
    console.log(`Created: icon${size}.png`);
  });
  
  console.log('Icons created successfully!');
} catch (e) {
  console.log('Note: canvas module not found.');
  console.log('');
  console.log('To generate icons, either:');
  console.log('1. Open icons/generate-icons.html in browser and save the canvases as PNG');
  console.log('2. Or install canvas module: npm install canvas');
  console.log('   Then run: node create-icons.js');
  console.log('');
  console.log('For now, creating simple placeholder icons...');
  
  // Create minimal valid PNG placeholders
  // These are 1x1 pixel PNGs that Chrome can load (will appear as colored dots)
  const minimalPng = (r, g, b) => {
    // Minimal valid PNG with specified RGB color
    const header = Buffer.from([
      0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
      0x00, 0x00, 0x00, 0x0D, // IHDR length
      0x49, 0x48, 0x44, 0x52, // IHDR
      0x00, 0x00, 0x00, 0x01, // width = 1
      0x00, 0x00, 0x00, 0x01, // height = 1
      0x08, 0x02, // bit depth = 8, color type = 2 (RGB)
      0x00, 0x00, 0x00, // compression, filter, interlace
      0x90, 0x77, 0x53, 0xDE, // CRC
    ]);
    return header;
  };
  
  // For extension to work, we need valid PNG files
  // Using a pre-encoded simple icon
  const simpleIcon = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA' +
    'RElEQVR42mNgGAWjYBQMPcDIyMjAyMj4n5GR8T8jI+N/RkbG' +
    '/4yMjAwMDAz/GRkZGRgYGP4zMjL+Z2RkZGBgYPg/CkYBtQEA' +
    'dq4HEWLfWn8AAAAASUVORK5CYII=',
    'base64'
  );
  
  // Create placeholder files - Chrome needs valid PNGs
  const iconsDir = path.join(__dirname, 'icons');
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
  }
  
  // Write simple placeholder (will be small but valid)
  [16, 48, 128].forEach(size => {
    const iconPath = path.join(iconsDir, `icon${size}.png`);
    fs.writeFileSync(iconPath, simpleIcon);
    console.log(`Created placeholder: icon${size}.png`);
  });
  
  console.log('');
  console.log('⚠️  Placeholder icons created. For better icons:');
  console.log('   Open icons/generate-icons.html in browser');
  console.log('   Right-click each canvas and "Save image as..."');
}

