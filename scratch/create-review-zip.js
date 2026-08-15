const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

const ROOT_DIR = 'c:\\Users\\99220\\OneDrive\\Documents\\photography website';
const OUTPUT_ZIP = path.join(ROOT_DIR, 'stillhouse-review.zip');

console.log('==================================================');
console.log('--- CREATING SINGLE CHATGPT REVIEW ZIP ---');
console.log('==================================================');

if (fs.existsSync(OUTPUT_ZIP)) {
  fs.unlinkSync(OUTPUT_ZIP);
}

const output = fs.createWriteStream(OUTPUT_ZIP);
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', function () {
  const stats = fs.statSync(OUTPUT_ZIP);
  const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(`[✓] Review ZIP Created: ${OUTPUT_ZIP} (${sizeMB} MB)`);
  console.log('==================================================');
  console.log('✓ STILLHOUSE REVIEW ZIP READY FOR CHATGPT & CODE REVIEW!');
  console.log('==================================================');
});

archive.on('error', function (err) {
  throw err;
});

archive.pipe(output);

// Include root files
const rootFiles = [
  'index.html',
  'admin-login.html',
  'admin-dashboard.html',
  'server.js',
  'package.json',
  'package-lock.json',
  'netlify.toml',
  '_redirects'
];

rootFiles.forEach(file => {
  const filePath = path.join(ROOT_DIR, file);
  if (fs.existsSync(filePath)) {
    archive.file(filePath, { name: file });
  }
});

// Include public directory
const publicDir = path.join(ROOT_DIR, 'public');
if (fs.existsSync(publicDir)) {
  archive.directory(publicDir, 'public');
}

// Include db directory
const dbDir = path.join(ROOT_DIR, 'db');
if (fs.existsSync(dbDir)) {
  archive.directory(dbDir, 'db');
}

archive.finalize();
