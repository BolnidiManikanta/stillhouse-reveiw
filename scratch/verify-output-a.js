const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT_DIR = path.join(__dirname, '..');
const ZIP_FILE = path.join(ROOT_DIR, 'stillhouse-netlify-preview-final.zip');
const EXTRACT_DIR = path.join(__dirname, 'test-static-extract');

if (fs.existsSync(EXTRACT_DIR)) {
  fs.rmSync(EXTRACT_DIR, { recursive: true, force: true });
}
fs.mkdirSync(EXTRACT_DIR, { recursive: true });

console.log('--- OUTPUT A (NETLIFY PURE STATIC PREVIEW) AUDIT ---');

const psCommand = `powershell -Command "Expand-Archive -Path '${ZIP_FILE}' -DestinationPath '${EXTRACT_DIR}' -Force"`;
execSync(psCommand);

console.log('\nChecking Required Static Frontend Files:');
const requiredFiles = [
  'index.html',
  'admin-login.html',
  'admin-dashboard.html',
  'netlify.toml',
  '_redirects',
  'css/stillhouse.css',
  'js/stillhouse.js',
  'uploads/photos/krishna-ref-photo-001.jpg',
  'api/photos.json',
  'api/services.json',
  'api/projects.json'
];

let passCount = 0;
requiredFiles.forEach(file => {
  const p = path.join(EXTRACT_DIR, file);
  if (fs.existsSync(p)) {
    const size = fs.statSync(p).size;
    console.log(`[✓] ${file.padEnd(42)} EXISTS (${size} bytes)`);
    passCount++;
  } else {
    console.log(`[✗] ${file.padEnd(42)} MISSING`);
  }
});

console.log('\nChecking Exclusion of Backend Deployment Blockers:');
const blockers = ['server.js', 'db', 'node_modules', 'package.json', 'package-lock.json', 'scratch'];
let blockerPass = 0;
blockers.forEach(b => {
  const p = path.join(EXTRACT_DIR, b);
  if (!fs.existsSync(p)) {
    console.log(`[✓] Blocker ${b.padEnd(35)} CLEANLY EXCLUDED`);
    blockerPass++;
  } else {
    console.log(`[✗] Blocker ${b.padEnd(35)} FOUND IN STATIC ZIP (FAIL)`);
  }
});

fs.rmSync(EXTRACT_DIR, { recursive: true, force: true });

console.log('\n==================================================');
if (passCount === requiredFiles.length && blockerPass === blockers.length) {
  console.log('✓ OUTPUT A AUDIT PASSED 100%! NETLIFY READY.');
} else {
  console.log('✗ OUTPUT A AUDIT HAD ISSUES.');
}
console.log('==================================================\n');
