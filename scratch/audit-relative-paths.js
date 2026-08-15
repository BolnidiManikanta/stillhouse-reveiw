const fs = require('fs');
const path = require('path');

const rootDir = 'c:/Users/99220/OneDrive/Documents/photography website';
const htmlFiles = [
  'index.html', 'services.html', 'work.html', 'projects.html', 
  'films.html', 'archive.html', 'about.html', 'studio.html', 
  'contact.html', 'admin-login.html', 'admin-dashboard.html'
];

htmlFiles.forEach(file => {
  const filePath = path.join(rootDir, file);
  if (!fs.existsSync(filePath)) return;

  let content = fs.readFileSync(filePath, 'utf8');

  // Convert absolute web root paths to Netlify-compatible relative paths
  content = content.replace(/href="\/css\//g, 'href="./css/');
  content = content.replace(/src="\/js\//g, 'src="./js/');
  content = content.replace(/src="\/uploads\//g, 'src="./uploads/');
  content = content.replace(/src="\/api\//g, 'src="./api/');

  content = content.replace(/href="\/admin\//g, 'href="./admin-');
  content = content.replace(/href="\/admin-login.html"/g, 'href="./admin-login.html"');
  content = content.replace(/href="\/admin-dashboard.html"/g, 'href="./admin-dashboard.html"');

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`[✓] Relative path audit completed for ${file}`);
});

console.log('✓ All HTML asset paths converted to Netlify relative paths!');
