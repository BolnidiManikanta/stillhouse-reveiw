const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

console.log('==================================================');
console.log('--- STILLHOUSE STUDIO PRODUCTION BUILD ENGINE ---');
console.log('==================================================\n');

// 1. Clean and recreate dist directory
if (fs.existsSync(DIST_DIR)) {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
}
fs.mkdirSync(DIST_DIR, { recursive: true });

// 2. Copy root static HTML, redirect, & Netlify config files
const rootFiles = [
  'index.html', 'services.html', 'work.html', 'projects.html', 'films.html', 
  'archive.html', 'about.html', 'studio.html', 'contact.html', 
  'admin-login.html', 'admin-dashboard.html', '_redirects', 'netlify.toml'
];
rootFiles.forEach(file => {
  const src = path.join(ROOT_DIR, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(DIST_DIR, file));
    console.log(`[✓] Copied root file: ${file}`);
  }
});

// 3. Copy public subdirectories to dist root (/css, /js, /uploads, /api) AND /public/
const publicSubdirs = ['css', 'js', 'uploads', 'api'];
publicSubdirs.forEach(subdir => {
  const src = path.join(ROOT_DIR, 'public', subdir);
  if (fs.existsSync(src)) {
    // Copy to dist/subdir (e.g. dist/css, dist/js, dist/uploads, dist/api)
    const destRoot = path.join(DIST_DIR, subdir);
    fs.cpSync(src, destRoot, { recursive: true });
    console.log(`[✓] Bundled asset folder: /${subdir}`);

    // Also copy to dist/public/subdir for full fallback compatibility
    const destPublic = path.join(DIST_DIR, 'public', subdir);
    fs.mkdirSync(path.dirname(destPublic), { recursive: true });
    fs.cpSync(src, destPublic, { recursive: true });
  }
});

console.log('\n==================================================');
console.log('✓ BUILD SUCCESSFUL! Production dist/ directory ready.');
console.log('==================================================\n');
