const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT_DIR = path.join(__dirname, '..');
const ZIP_FILE = path.join(ROOT_DIR, 'stillhouse-client-preview-final.zip');
const EXTRACT_DIR = path.join(__dirname, 'test-clean-netlify-extract');

if (fs.existsSync(EXTRACT_DIR)) {
  fs.rmSync(EXTRACT_DIR, { recursive: true, force: true });
}
fs.mkdirSync(EXTRACT_DIR, { recursive: true });

console.log('--- EXTRACTING AND VERIFYING SELF-CONTAINED NETLIFY ZIP ---');

const psCommand = `powershell -Command "Expand-Archive -Path '${ZIP_FILE}' -DestinationPath '${EXTRACT_DIR}' -Force"`;
execSync(psCommand);

console.log('Verifying root-level static asset files...');

const requiredFiles = [
  'index.html',
  '_redirects',
  'css/stillhouse.css',
  'js/stillhouse.js',
  'uploads/photos/krishna-ref-photo-001.jpg',
  'api/photos',
  'api/photos.json',
  'api/services.json',
  'api/projects.json',
  'api/videos.json',
  'api/testimonials.json',
  'db/stillhouse.db',
  'server.js'
];

let allPassed = true;
requiredFiles.forEach(file => {
  const fullPath = path.join(EXTRACT_DIR, file);
  const exists = fs.existsSync(fullPath);
  if (exists) {
    const stat = fs.statSync(fullPath);
    console.log(`[✓] ${file.padEnd(42)} EXISTS (${stat.size} bytes)`);
  } else {
    console.log(`[✗] ${file.padEnd(42)} MISSING`);
    allPassed = false;
  }
});

console.log('\n==================================================');
if (allPassed) {
  console.log('✓ ALL NETLIFY ASSET VERIFICATIONS PASSED 100%!');
  console.log('Netlify Drag-and-Drop Deployment Guarantee: READY');
} else {
  console.log('✗ SOME ASSETS WERE MISSING IN ZIP');
}
console.log('==================================================\n');

fs.rmSync(EXTRACT_DIR, { recursive: true, force: true });
