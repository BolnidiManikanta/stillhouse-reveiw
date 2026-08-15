const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.join(__dirname, '..', 'db', 'stillhouse.db');
const STILLHOUSE_JS = path.join(__dirname, '..', 'public', 'js', 'stillhouse.js');

const db = new sqlite3.Database(DB_PATH);

db.all('SELECT * FROM photos WHERE published = 1 ORDER BY sort_order ASC, id ASC', [], (err, photos) => {
  db.all('SELECT * FROM services ORDER BY sort_order ASC, id ASC', [], (err, services) => {
    db.all('SELECT * FROM projects ORDER BY sort_order ASC, id ASC', [], (err, projects) => {
      db.all('SELECT * FROM videos WHERE published = 1 ORDER BY sort_order ASC, id ASC', [], (err, videos) => {
        db.all('SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC', [], (err, testimonials) => {
          db.all('SELECT * FROM signature_experiences WHERE published = 1 ORDER BY sort_order ASC, id ASC', [], (err, sigExp) => {
            
            const defaultServices = [
              { id: 1, title: 'Wedding Stories', subtitle: 'Grand wedding ceremonies & emotional documentary archives', cover_photo: '/uploads/photos/krishna-01-wedding-01.jpg', tag: '01 — WEDDING ARCHIVE' },
              { id: 2, title: 'Pre-Wedding Editorials', subtitle: 'Romantic outdoor golden-hour cinematic sessions', cover_photo: '/uploads/photos/krishna-ref-photo-008.jpg', tag: '02 — PRE-WEDDING' },
              { id: 3, title: 'Engagement Moments', subtitle: 'Intimate proposal & ring exchange storytelling', cover_photo: '/uploads/photos/krishna-ref-photo-007.jpg', tag: '03 — ENGAGEMENTS' },
              { id: 4, title: 'Portrait Experiences', subtitle: 'Fine-art editorial & magazine-quality studio lighting', cover_photo: '/uploads/photos/krishna-04-portrait-01.jpeg', tag: '04 — FINE ART PORTRAITURE' },
              { id: 5, title: 'Newborn Stories', subtitle: 'Soft pastel newborn lifestyle memories', cover_photo: '/uploads/photos/krishna-ref-photo-003.jpg', tag: '05 — NEWBORN ARCHIVE' },
              { id: 6, title: 'Maternity Sessions', subtitle: 'Motherhood documented with fine-art wardrobe styling', cover_photo: '/uploads/photos/krishna-ref-photo-002.jpg', tag: '06 — MATERNITY' },
              { id: 7, title: 'Pre-Birthday Celebrations', subtitle: 'Playful child milestone & themed celebration setups', cover_photo: '/uploads/photos/krishna-ref-photo-005.jpg', tag: '07 — MILESTONES' },
              { id: 8, title: 'Saree Heritage Sessions', subtitle: 'Rich cultural storytelling & traditional Indian elegance', cover_photo: '/uploads/photos/krishna-reception-hero.jpg', tag: '08 — HERITAGE & CULTURE' }
            ];
            const sList = (services && services.length > 0) ? services : defaultServices;

            const staticDataBlock = `/* --- STILLHOUSE PRE-RENDERED STATIC PREVIEW DATA ENGINE --- */
var STILLHOUSE_STATIC_PHOTOS = ${JSON.stringify(photos || [])};
var STILLHOUSE_STATIC_SERVICES = ${JSON.stringify(sList)};
var STILLHOUSE_STATIC_PROJECTS = ${JSON.stringify(projects || [])};
var STILLHOUSE_STATIC_VIDEOS = ${JSON.stringify(videos || [])};
var STILLHOUSE_STATIC_TESTIMONIALS = ${JSON.stringify(testimonials || [])};
var STILLHOUSE_STATIC_SIGNATURE = ${JSON.stringify(sigExp || [])};

`;

            let jsContent = fs.readFileSync(STILLHOUSE_JS, 'utf8');
            // Remove existing block if present
            if (jsContent.includes('/* --- STILLHOUSE PRE-RENDERED STATIC PREVIEW DATA ENGINE --- */')) {
              const parts = jsContent.split('/* --- STILLHOUSE PRE-RENDERED STATIC PREVIEW DATA ENGINE --- */');
              const subParts = parts[1].split('function fetchApiWithFallback');
              jsContent = parts[0] + 'function fetchApiWithFallback' + subParts[1];
            }

            // Insert staticDataBlock before fetchApiWithFallback
            jsContent = jsContent.replace('function fetchApiWithFallback(endpoint, defaultFallback){', staticDataBlock + 'function fetchApiWithFallback(endpoint, defaultFallback){');

            fs.writeFileSync(STILLHOUSE_JS, jsContent, 'utf8');

            const apiDir = path.join(__dirname, '..', 'public', 'api');
            if (!fs.existsSync(apiDir)) fs.mkdirSync(apiDir, { recursive: true });
            fs.writeFileSync(path.join(apiDir, 'signature-experiences.json'), JSON.stringify(sigExp || [], null, 2), 'utf8');

            console.log(`✓ Embedded pre-rendered static data into public/js/stillhouse.js (${photos.length} photos, ${services.length} services, ${projects.length} projects, ${(sigExp || []).length} signature experiences)`);
            db.close();
          });
        });
      });
    });
  });
});
