const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT_DIR = path.join(__dirname, '..');
const STAGE_DIR = path.join(__dirname, 'temp_netlify_zip_stage');
const ZIP_FILE = path.join(ROOT_DIR, 'stillhouse-client-preview-final.zip');

if (fs.existsSync(STAGE_DIR)) {
  fs.rmSync(STAGE_DIR, { recursive: true, force: true });
}
if (fs.existsSync(ZIP_FILE)) {
  try { fs.unlinkSync(ZIP_FILE); } catch(e){}
}
fs.mkdirSync(STAGE_DIR, { recursive: true });

console.log('--- BUILDING NETLIFY SELF-CONTAINED DEPLOYMENT ZIP ---');

// 1. Copy root entry point files
['index.html', 'server.js', 'package.json', 'package-lock.json'].forEach(file => {
  const src = path.join(ROOT_DIR, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(STAGE_DIR, file));
  }
});

// 2. Copy db folder
if (fs.existsSync(path.join(ROOT_DIR, 'db'))) {
  fs.cpSync(path.join(ROOT_DIR, 'db'), path.join(STAGE_DIR, 'db'), { recursive: true });
}

// 3. Copy public folder (for Express node server compatibility)
if (fs.existsSync(path.join(ROOT_DIR, 'public'))) {
  fs.cpSync(path.join(ROOT_DIR, 'public'), path.join(STAGE_DIR, 'public'), { recursive: true });
}

// 4. CRITICAL: Copy public asset subfolders directly to root level for Netlify static drag-and-drop
const publicSubdirs = ['css', 'js', 'uploads', 'api'];
publicSubdirs.forEach(subdir => {
  const src = path.join(ROOT_DIR, 'public', subdir);
  const dest = path.join(STAGE_DIR, subdir);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dest, { recursive: true });
    console.log(`[✓] Promoted public/${subdir} to root /${subdir} for Netlify static deployment.`);
  }
});

// 5. Copy _redirects to root level
const redirectsSrc = path.join(ROOT_DIR, 'public', '_redirects');
if (fs.existsSync(redirectsSrc)) {
  fs.copyFileSync(redirectsSrc, path.join(STAGE_DIR, '_redirects'));
}

console.log('Compressing self-contained Netlify & Express bundle...');
const psCommand = `powershell -Command "Compress-Archive -Path '${STAGE_DIR}\\*' -DestinationPath '${ZIP_FILE}' -Force"`;
execSync(psCommand);

fs.rmSync(STAGE_DIR, { recursive: true, force: true });

const stats = fs.statSync(ZIP_FILE);
const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);

console.log(`\n==================================================`);
console.log(`✓ SELF-CONTAINED NETLIFY DEPLOYMENT ZIP CREATED!`);
console.log(`==================================================`);
console.log(`ZIP Location: ${ZIP_FILE}`);
console.log(`ZIP Size    : ${sizeMB} MB`);
console.log(`Netlify Drag-and-Drop Ready: 100%`);
console.log(`==================================================\n`);
