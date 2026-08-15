const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT_DIR = path.join(__dirname, '..');
const STAGE_DIR = path.join(__dirname, 'temp_netlify_final_stage');
const NETLIFY_ZIP = path.join(ROOT_DIR, 'stillhouse-netlify-final.zip');
const CLIENT_PREVIEW_ZIP = path.join(ROOT_DIR, 'stillhouse-client-preview-final.zip');

if (fs.existsSync(STAGE_DIR)) {
  fs.rmSync(STAGE_DIR, { recursive: true, force: true });
}
[NETLIFY_ZIP, CLIENT_PREVIEW_ZIP].forEach(zipPath => {
  if (fs.existsSync(zipPath)) {
    try { fs.unlinkSync(zipPath); } catch(e){}
  }
});

fs.mkdirSync(STAGE_DIR, { recursive: true });

console.log('--- BUILDING STILLHOUSE NETLIFY FINAL DEPLOYMENT PACKAGE ---');

// 1. Copy root entry point HTML & config files
const rootFiles = ['index.html', 'admin-login.html', 'admin-dashboard.html', 'netlify.toml', '_redirects', 'server.js', 'package.json', 'package-lock.json'];
rootFiles.forEach(file => {
  const src = path.join(ROOT_DIR, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(STAGE_DIR, file));
    console.log(`[✓] Root file included: ${file}`);
  }
});

// 2. Copy db folder
if (fs.existsSync(path.join(ROOT_DIR, 'db'))) {
  fs.cpSync(path.join(ROOT_DIR, 'db'), path.join(STAGE_DIR, 'db'), { recursive: true });
  console.log(`[✓] Included db/ directory`);
}

// 3. Copy public folder (for local Node server compatibility)
if (fs.existsSync(path.join(ROOT_DIR, 'public'))) {
  fs.cpSync(path.join(ROOT_DIR, 'public'), path.join(STAGE_DIR, 'public'), { recursive: true });
  console.log(`[✓] Included public/ directory`);
}

// 4. CRITICAL: Copy public asset subfolders directly to root level for Netlify static drag-and-drop
const publicSubdirs = ['css', 'js', 'uploads', 'api'];
publicSubdirs.forEach(subdir => {
  const src = path.join(ROOT_DIR, 'public', subdir);
  const dest = path.join(STAGE_DIR, subdir);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dest, { recursive: true });
    console.log(`[✓] Promoted public/${subdir} -> root /${subdir} for Netlify static routing`);
  }
});

console.log('\nCompressing into stillhouse-netlify-final.zip...');
const psCommand1 = `powershell -Command "Compress-Archive -Path '${STAGE_DIR}\\*' -DestinationPath '${NETLIFY_ZIP}' -Force"`;
execSync(psCommand1);

console.log('Compressing copy into stillhouse-client-preview-final.zip...');
const psCommand2 = `powershell -Command "Compress-Archive -Path '${STAGE_DIR}\\*' -DestinationPath '${CLIENT_PREVIEW_ZIP}' -Force"`;
execSync(psCommand2);

fs.rmSync(STAGE_DIR, { recursive: true, force: true });

const stats1 = fs.statSync(NETLIFY_ZIP);
const sizeMB1 = (stats1.size / (1024 * 1024)).toFixed(2);

console.log(`\n==================================================`);
console.log(`✓ STILLHOUSE NETLIFY FINAL PACKAGE CREATED!`);
console.log(`==================================================`);
console.log(`Primary ZIP   : ${NETLIFY_ZIP} (${sizeMB1} MB)`);
console.log(`Client Preview: ${CLIENT_PREVIEW_ZIP}`);
console.log(`Netlify Redirects: /admin/login -> /admin-login.html (200 OK)`);
console.log(`Netlify Redirects: /admin/dashboard -> /admin-dashboard.html (200 OK)`);
console.log(`==================================================\n`);
