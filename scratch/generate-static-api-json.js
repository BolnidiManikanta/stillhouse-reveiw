const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.join(__dirname, '..', 'db', 'stillhouse.db');
const PUBLIC_API_DIR = path.join(__dirname, '..', 'public', 'api');

if (!fs.existsSync(PUBLIC_API_DIR)) {
  fs.mkdirSync(PUBLIC_API_DIR, { recursive: true });
}

const db = new sqlite3.Database(DB_PATH);

db.all('SELECT * FROM photos WHERE published = 1 ORDER BY sort_order ASC, id ASC', [], (err, photos) => {
  if (!err && photos) {
    fs.writeFileSync(path.join(PUBLIC_API_DIR, 'photos'), JSON.stringify(photos, null, 2));
    fs.writeFileSync(path.join(PUBLIC_API_DIR, 'photos.json'), JSON.stringify(photos, null, 2));
    console.log(`✓ Exported ${photos.length} photos to public/api/photos & public/api/photos.json`);
  }
});

db.all('SELECT * FROM services ORDER BY sort_order ASC, id ASC', [], (err, services) => {
  if (!err && services) {
    fs.writeFileSync(path.join(PUBLIC_API_DIR, 'services'), JSON.stringify(services, null, 2));
    fs.writeFileSync(path.join(PUBLIC_API_DIR, 'services.json'), JSON.stringify(services, null, 2));
    console.log(`✓ Exported ${services.length} services to public/api/services & public/api/services.json`);
  }
});

db.all('SELECT * FROM projects ORDER BY sort_order ASC, id ASC', [], (err, projects) => {
  if (!err && projects) {
    fs.writeFileSync(path.join(PUBLIC_API_DIR, 'projects'), JSON.stringify(projects, null, 2));
    fs.writeFileSync(path.join(PUBLIC_API_DIR, 'projects.json'), JSON.stringify(projects, null, 2));
    console.log(`✓ Exported ${projects.length} projects to public/api/projects & public/api/projects.json`);
  }
});

db.all('SELECT * FROM videos WHERE published = 1 ORDER BY sort_order ASC, id ASC', [], (err, videos) => {
  if (!err && videos) {
    fs.writeFileSync(path.join(PUBLIC_API_DIR, 'videos'), JSON.stringify(videos, null, 2));
    fs.writeFileSync(path.join(PUBLIC_API_DIR, 'videos.json'), JSON.stringify(videos, null, 2));
    console.log(`✓ Exported ${videos.length} videos to public/api/videos & public/api/videos.json`);
  }
});

db.all('SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC', [], (err, testimonials) => {
  if (!err && testimonials) {
    fs.writeFileSync(path.join(PUBLIC_API_DIR, 'testimonials'), JSON.stringify(testimonials, null, 2));
    fs.writeFileSync(path.join(PUBLIC_API_DIR, 'testimonials.json'), JSON.stringify(testimonials, null, 2));
    console.log(`✓ Exported ${testimonials.length} testimonials to public/api/testimonials & public/api/testimonials.json`);
  }
});

db.close();
