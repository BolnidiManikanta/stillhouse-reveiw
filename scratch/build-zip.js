const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT_DIR = path.join(__dirname, '..');
const STAGE_DIR = path.join(__dirname, 'temp_zip_stage');
const ZIP_FILE = path.join(ROOT_DIR, 'stillhouse-client-preview-final.zip');

if (fs.existsSync(STAGE_DIR)) {
  fs.rmSync(STAGE_DIR, { recursive: true, force: true });
}
fs.mkdirSync(STAGE_DIR, { recursive: true });

const includeItems = ['index.html', 'server.js', 'package.json', 'package-lock.json', 'db', 'public'];

console.log('Staging active project files...');
includeItems.forEach(item => {
  const src = path.join(ROOT_DIR, item);
  const dest = path.join(STAGE_DIR, item);
  if (fs.existsSync(src)) {
    if (fs.statSync(src).isDirectory()) {
      fs.cpSync(src, dest, { recursive: true });
    } else {
      fs.copyFileSync(src, dest);
    }
  }
});

console.log('Compressing files into stillhouse-client-preview-final.zip...');
const psCommand = `powershell -Command "Compress-Archive -Path '${STAGE_DIR}\\*' -DestinationPath '${ZIP_FILE}' -Force"`;
execSync(psCommand);

fs.rmSync(STAGE_DIR, { recursive: true, force: true });

const stats = fs.statSync(ZIP_FILE);
const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);

console.log(`\n✓ ZIP Package Created Successfully!`);
console.log(`Location: ${ZIP_FILE}`);
console.log(`Size    : ${sizeMB} MB`);
