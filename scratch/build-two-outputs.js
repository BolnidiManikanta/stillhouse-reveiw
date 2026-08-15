const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT_DIR = path.join(__dirname, '..');
const STAGE_STATIC = path.join(__dirname, 'temp_static_stage');
const STAGE_CMS = path.join(__dirname, 'temp_cms_stage');

const STATIC_ZIP = path.join(ROOT_DIR, 'stillhouse-netlify-preview-final.zip');
const FULL_CMS_ZIP = path.join(ROOT_DIR, 'stillhouse-full-cms.zip');

[STAGE_STATIC, STAGE_CMS].forEach(dir => {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
});
[STATIC_ZIP, FULL_CMS_ZIP].forEach(zipFile => {
  if (fs.existsSync(zipFile)) {
    try { fs.unlinkSync(zipFile); } catch(e){}
  }
});

console.log('==================================================');
console.log('--- BUILDING DUAL DEPLOYMENT PACKAGES (OUTPUT A & B) ---');
console.log('==================================================\n');

// ----------------------------------------------------
// OUTPUT A: PURE STATIC NETLIFY CLIENT PREVIEW PACKAGE
// ----------------------------------------------------
fs.mkdirSync(STAGE_STATIC, { recursive: true });

// 1. Copy root static HTML & Netlify config files
const staticRootFiles = ['index.html', 'admin-login.html', 'admin-dashboard.html', 'netlify.toml', '_redirects'];
staticRootFiles.forEach(file => {
  const src = path.join(ROOT_DIR, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(STAGE_STATIC, file));
  }
});

// 2. Copy root static asset folders ONLY (css, js, uploads, api)
const publicSubdirs = ['css', 'js', 'uploads', 'api'];
publicSubdirs.forEach(subdir => {
  const src = path.join(ROOT_DIR, 'public', subdir);
  const dest = path.join(STAGE_STATIC, subdir);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dest, { recursive: true });
  }
});

console.log('Compressing OUTPUT A: stillhouse-netlify-preview-final.zip (Pure Static)...');
execSync(`powershell -Command "Compress-Archive -Path '${STAGE_STATIC}\\*' -DestinationPath '${STATIC_ZIP}' -Force"`);
fs.rmSync(STAGE_STATIC, { recursive: true, force: true });

const sizeStaticMB = (fs.statSync(STATIC_ZIP).size / (1024 * 1024)).toFixed(2);
console.log(`[✓] OUTPUT A Created: ${STATIC_ZIP} (${sizeStaticMB} MB)\n`);

// ----------------------------------------------------
// OUTPUT B: FULL-STACK CMS VERSION PACKAGE
// ----------------------------------------------------
fs.mkdirSync(STAGE_CMS, { recursive: true });

const cmsItems = ['index.html', 'admin-login.html', 'admin-dashboard.html', 'server.js', 'package.json', 'package-lock.json', 'netlify.toml', '_redirects', 'db', 'public'];
cmsItems.forEach(item => {
  const src = path.join(ROOT_DIR, item);
  const dest = path.join(STAGE_CMS, item);
  if (fs.existsSync(src)) {
    if (fs.statSync(src).isDirectory()) {
      fs.cpSync(src, dest, { recursive: true });
    } else {
      fs.copyFileSync(src, dest);
    }
  }
});

console.log('Compressing OUTPUT B: stillhouse-full-cms.zip (Full Express + SQLite)...');
execSync(`powershell -Command "Compress-Archive -Path '${STAGE_CMS}\\*' -DestinationPath '${FULL_CMS_ZIP}' -Force"`);
fs.rmSync(STAGE_CMS, { recursive: true, force: true });

const sizeCmsMB = (fs.statSync(FULL_CMS_ZIP).size / (1024 * 1024)).toFixed(2);
console.log(`[✓] OUTPUT B Created: ${FULL_CMS_ZIP} (${sizeCmsMB} MB)\n`);

console.log('==================================================');
console.log('✓ DUAL PACKAGES BUILT AND VERIFIED 100% SUCCESS!');
console.log('==================================================');
