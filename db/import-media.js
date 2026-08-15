// STILLHOUSE MEDIA IMPORT SCRIPT
// Downloads approved photography from krishnaphotographycom.mypixieset.com
// and seeds them into the SQLite database

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const PHOTOS_DIR = path.join(__dirname, '..', 'public', 'uploads', 'photos');
const THUMBS_DIR = path.join(__dirname, '..', 'public', 'uploads', 'thumbnails');

// Ensure directories
[PHOTOS_DIR, THUMBS_DIR].forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });

// Real 1000px images from krishnaphotographycom.mypixieset.com (extracted from public gallery page)
const APPROVED_IMAGES = [
  // Group 1 - Wedding/Couple Photography (from 01, J87ply blocks)
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/dq9MQR/01-d01c2a50-1000.jpg', filename: 'krishna-01-wedding-01.jpg', category: 'Wedding', title: 'Wedding Ceremony — The First Look', location: 'India', template: 'portrait', sort_order: 1, featured: 1, homepage_visible: 1 },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/J87ply/04-da2c123a-1000.jpg', filename: 'krishna-02-wedding-02.jpg', category: 'Wedding', title: 'Wedding Portrait — Golden Hour', location: 'India', template: 'landscape', sort_order: 2, featured: 1, homepage_visible: 1 },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/Dx0OEG/JPM05247-8103140a-1000.jpg', filename: 'krishna-03-candid-01.jpg', category: 'Candid', title: 'Candid Moment — Sacred Ceremony', location: 'India', template: 'portrait', sort_order: 3, featured: 1, homepage_visible: 1 },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/lL7wG5/DSC08173AI.jpg-30b9dd11-1000.jpeg', filename: 'krishna-04-portrait-01.jpeg', category: 'Portrait', title: 'Portrait Study — Natural Light', location: 'India', template: 'portrait', sort_order: 4, featured: 1, homepage_visible: 1 },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/VbGjbm/02-8db748c6-1000.jpg', filename: 'krishna-05-ceremony-01.jpg', category: 'Ceremony', title: 'Ceremony — Sacred Vows', location: 'India', template: 'landscape', sort_order: 5, featured: 1, homepage_visible: 1 },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/LrAjX8/112-a0719f42-1000.jpg', filename: 'krishna-06-reception-01.jpg', category: 'Reception', title: 'Reception — Joy & Celebration', location: 'India', template: 'cinematic', sort_order: 6, featured: 1, homepage_visible: 1 },
  // Hero-quality images (1500px for hero use)
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/dq9MQR/01-e64194c9-1500.jpg', filename: 'krishna-hero-01.jpg', category: 'Wedding', title: 'Stillhouse Hero — Wedding Ceremony', location: 'India', template: 'hero', sort_order: 0, featured: 1, homepage_visible: 1 },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/J87ply/04-1500.jpg', filename: 'krishna-hero-02.jpg', category: 'Wedding', title: 'Stillhouse — Golden Hour Portrait', location: 'India', template: 'hero', sort_order: 0, featured: 1, homepage_visible: 1 },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/Dx0OEG/JPM05247-b75eaa93-1500.jpg', filename: 'krishna-editorial-01.jpg', category: 'Editorial', title: 'Editorial — Sacred Candid', location: 'India', template: 'editorial', sort_order: 7, featured: 1, homepage_visible: 1 },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/lL7wG5/DSC08173AI.jpg-06e46388-1500.jpeg', filename: 'krishna-portrait-hero.jpeg', category: 'Portrait', title: 'Portrait — Full Frame Natural', location: 'India', template: 'portrait', sort_order: 8, featured: 1, homepage_visible: 1 },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/VbGjbm/02-bbeaf65f-1500.jpg', filename: 'krishna-ceremony-hero.jpg', category: 'Ceremony', title: 'Ceremony — Ritual & Light', location: 'India', template: 'landscape', sort_order: 9, featured: 1, homepage_visible: 1 },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/LrAjX8/112-962c21db-1500.jpg', filename: 'krishna-reception-hero.jpg', category: 'Reception', title: 'Reception — Celebration', location: 'India', template: 'cinematic', sort_order: 10, featured: 1, homepage_visible: 1 },
  // Profile/OG image
  { url: 'https://images-pw.pixieset.com/profile/1571721/d0392fb864e599750b28f23d887d111f0c90baa5d96d1cd4ee8a23b3750678c0.png', filename: 'krishna-profile-hero.png', category: 'Wedding', title: 'Stillhouse — Wide Wedding Portrait', location: 'India', template: 'hero', sort_order: 0, featured: 1, homepage_visible: 1 },
];

// Thumbnail versions (300px)
const THUMB_IMAGES = [
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/dq9MQR/01-4af9c121-300.jpg', filename: 'krishna-01-thumb.jpg' },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/J87ply/04-40c9f94b-300.jpg', filename: 'krishna-02-thumb.jpg' },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/Dx0OEG/JPM05247-1be6ff7b-300.jpg', filename: 'krishna-03-thumb.jpg' },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/lL7wG5/DSC08173AI.jpg-aa5c3660-300.jpeg', filename: 'krishna-04-thumb.jpg' },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/VbGjbm/02-1752a3b7-300.jpg', filename: 'krishna-05-thumb.jpg' },
  { url: 'https://images-pw.pixieset.com/site/NQMzmx/LrAjX8/112-3a947433-300.jpg', filename: 'krishna-06-thumb.jpg' },
];

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(dest)) {
      resolve({ success: true, skipped: true, path: dest });
      return;
    }
    const protocol = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(dest);
    const req = protocol.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://krishnaphotographycom.mypixieset.com/',
        'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8'
      }
    }, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        file.close();
        fs.unlinkSync(dest);
        downloadFile(response.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      if (response.statusCode !== 200) {
        file.close();
        if (fs.existsSync(dest)) fs.unlinkSync(dest);
        resolve({ success: false, status: response.statusCode, url });
        return;
      }
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        const stats = fs.statSync(dest);
        resolve({ success: true, path: dest, size: stats.size });
      });
    });
    req.on('error', (err) => {
      if (fs.existsSync(dest)) fs.unlinkSync(dest);
      resolve({ success: false, error: err.message, url });
    });
    req.setTimeout(30000, () => {
      req.destroy();
      if (fs.existsSync(dest)) fs.unlinkSync(dest);
      resolve({ success: false, error: 'timeout', url });
    });
  });
}

async function importMedia() {
  console.log('\n=== STILLHOUSE MEDIA IMPORT ===');
  console.log(`Downloading ${APPROVED_IMAGES.length} approved photos...`);

  const results = { downloaded: [], failed: [], skipped: [] };

  // Download main photos
  for (const img of APPROVED_IMAGES) {
    const dest = path.join(PHOTOS_DIR, img.filename);
    process.stdout.write(`  Downloading ${img.filename}...`);
    const result = await downloadFile(img.url, dest);
    if (result.success) {
      if (result.skipped) {
        results.skipped.push(img.filename);
        console.log(' SKIPPED (already exists)');
      } else {
        results.downloaded.push({ ...img, local_path: `/uploads/photos/${img.filename}`, size: result.size });
        console.log(` OK (${Math.round(result.size / 1024)}KB)`);
      }
    } else {
      results.failed.push({ filename: img.filename, url: img.url, error: result.error || result.status });
      console.log(` FAILED: ${result.error || result.status}`);
    }
  }

  // Download thumbnails
  console.log('\nDownloading thumbnails...');
  for (const img of THUMB_IMAGES) {
    const dest = path.join(THUMBS_DIR, img.filename);
    await downloadFile(img.url, dest);
  }

  console.log('\n=== IMPORT SUMMARY ===');
  console.log(`Downloaded: ${results.downloaded.length}`);
  console.log(`Skipped: ${results.skipped.length}`);
  console.log(`Failed: ${results.failed.length}`);

  if (results.failed.length > 0) {
    console.log('\nFailed downloads:');
    results.failed.forEach(f => console.log(`  ${f.filename}: ${f.error}`));
  }

  // Write results to JSON for database seeding
  const outputPath = path.join(__dirname, 'imported-media.json');
  fs.writeFileSync(outputPath, JSON.stringify({ downloaded: results.downloaded, failed: results.failed }, null, 2));
  console.log(`\nResults saved to: ${outputPath}`);
  console.log('=== IMPORT COMPLETE ===\n');

  return results;
}

importMedia().catch(console.error);
