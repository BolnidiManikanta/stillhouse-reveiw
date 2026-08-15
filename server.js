const express = require('express');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const cors = require('cors');
const crypto = require('crypto');
const { getDbConnection, initDb } = require('./db/init');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'stillhouse_secret_key_2026_fine_art';

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Ensure Upload Directory Exists
const uploadDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Configuration for Uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, 'stillhouse-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const allowed = /jpeg|jpg|png|gif|webp|svg|mp4|webm|mov/;
    const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
    const mime = file.mimetype;
    if (allowed.test(ext) || allowed.test(mime)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file format. Only JPEG, PNG, WEBP, GIF, SVG, MP4, and WEBM allowed.'));
    }
  }
});

// Authentication Middleware
function authenticateToken(req, res, next) {
  const token = req.cookies.stillhouse_token || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized. Photographer login required.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Session expired or invalid token.' });
    }
    req.user = user;
    next();
  });
}

// ==========================================
// 1. AUTHENTICATION ROUTES
// ==========================================
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const db = getDbConnection();
  db.get('SELECT * FROM admins WHERE email = ?', [email.toLowerCase().trim()], async (err, admin) => {
    if (err || !admin) {
      return res.status(401).json({ error: 'Invalid photographer credentials.' });
    }

    const isMatch = await bcrypt.compare(password, admin.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid photographer credentials.' });
    }

    db.run('UPDATE admins SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [admin.id]);

    const token = jwt.sign(
      { id: admin.id, email: admin.email, name: admin.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('stillhouse_token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json({
      success: true,
      user: { id: admin.id, email: admin.email, name: admin.name },
      token: token
    });
  });
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('stillhouse_token');
  res.json({ success: true, message: 'Logged out successfully.' });
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

// ==========================================
// 2. MEDIA UPLOAD ROUTE
// ==========================================
app.post('/api/admin/upload', authenticateToken, upload.single('media'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No media file provided.' });
  }
  const relativePath = '/uploads/' + req.file.filename;
  const fileBuffer = fs.readFileSync(req.file.path);
  const fileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

  const db = getDbConnection();
  db.get('SELECT * FROM photos WHERE file_hash = ?', [fileHash], (err, existing) => {
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'This photograph already exists in darkroom media library.',
        file_path: existing.file_path,
        existing_id: existing.id
      });
    }
    res.json({
      success: true,
      file_path: relativePath,
      file_hash: fileHash,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size
    });
  });
});

app.post('/api/admin/upload-batch', authenticateToken, upload.array('media', 50), async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No media files provided.' });
  }

  const db = getDbConnection();
  const results = [];

  for (const file of req.files) {
    const fileBuffer = fs.readFileSync(file.path);
    const fileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    const relativePath = '/uploads/' + file.filename;

    const existing = await new Promise(resolve => {
      db.get('SELECT * FROM photos WHERE file_hash = ?', [fileHash], (err, row) => resolve(row));
    });

    if (existing) {
      results.push({
        status: 'duplicate',
        filename: file.originalname,
        message: 'This photograph already exists.',
        photo: existing
      });
    } else {
      const rawTitle = file.originalname.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
      const formattedTitle = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);
      const slug = formattedTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now() + '-' + Math.floor(Math.random()*1000);

      const nextOrder = await new Promise(resolve => {
        db.get('SELECT MAX(sort_order) as maxOrder FROM photos', (err, row) => resolve((row && row.maxOrder ? row.maxOrder : 0) + 1));
      });

      const photoId = await new Promise((resolve) => {
        const stmt = db.prepare(`INSERT INTO photos 
          (title, slug, description, file_path, thumbnail_path, alt_text, category, location, template, sort_order, featured, published, homepage_visible, in_gallery, file_hash)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, 0, 1, ?)`);
        stmt.run([
          formattedTitle, slug, '', relativePath, relativePath, formattedTitle,
          'Editorial', '', 'portrait', nextOrder, fileHash
        ], function(err) {
          if (err) resolve(null);
          else resolve(this.lastID);
        });
      });

      results.push({
        status: 'success',
        filename: file.originalname,
        id: photoId,
        file_path: relativePath
      });
    }
  }

  res.json({ success: true, count: results.length, items: results });
});

// ==========================================
// 3. PUBLIC API ENDPOINTS
// ==========================================

// GET Public Photos
app.get('/api/photos', (req, res) => {
  const isHomepage = req.query.homepage === 'true';
  const category = req.query.category;
  const db = getDbConnection();

  let query = 'SELECT * FROM photos WHERE published = 1';
  let params = [];

  if (isHomepage) {
    query += ' AND homepage_visible = 1';
  }
  if (category && category !== 'All') {
    query += ' AND category = ?';
    params.push(category);
  }

  query += ' ORDER BY sort_order ASC, id ASC';

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

// GET Public Videos
app.get('/api/videos', (req, res) => {
  const isHomepage = req.query.homepage === 'true';
  const db = getDbConnection();

  let query = 'SELECT * FROM videos WHERE published = 1';
  if (isHomepage) query += ' AND homepage_visible = 1';
  query += ' ORDER BY sort_order ASC, id ASC';

  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

// GET Public Compositions
app.get('/api/compositions', (req, res) => {
  const isHomepage = req.query.homepage === 'true';
  const db = getDbConnection();

  let query = 'SELECT * FROM compositions WHERE published = 1';
  if (isHomepage) query += ' AND homepage_visible = 1';
  query += ' ORDER BY sort_order ASC, id ASC';

  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

// GET Public Testimonials
app.get('/api/testimonials', (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM testimonials WHERE featured = 1 ORDER BY sort_order ASC, id ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

// GET Public Projects
app.get('/api/projects', (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM projects WHERE published = 1 ORDER BY sort_order ASC, id ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.get('/api/projects/:slug', (req, res) => {
  const db = getDbConnection();
  db.get('SELECT * FROM projects WHERE slug = ? AND published = 1', [req.params.slug], (err, project) => {
    if (err || !project) {
      return res.status(404).json({ error: 'Project story not found.' });
    }
    db.all(`SELECT p.* FROM photos p 
            JOIN project_media pm ON p.id = pm.photo_id 
            WHERE pm.project_id = ? AND p.published = 1 
            ORDER BY pm.sort_order ASC`, [project.id], (err, photos) => {
      project.photos = (photos && photos.length > 0) ? photos : [
        { title: project.title + ' — Plate I', file_path: project.cover_photo },
        { title: project.title + ' — Plate II', file_path: 'https://images.unsplash.com/photo-1612089889100-bbcf80456e1f?w=1000' }
      ];
      res.json(project);
    });
  });
});

// GET Public Services
app.get('/api/services', (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM services WHERE published = 1 ORDER BY sort_order ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.get('/api/services/:slug', (req, res) => {
  const db = getDbConnection();
  db.get('SELECT * FROM services WHERE slug = ? AND published = 1', [req.params.slug], (err, service) => {
    if (err || !service) {
      return res.status(404).json({ error: 'Service not found.' });
    }
    db.all(`SELECT p.* FROM photos p 
            JOIN service_media sm ON p.id = sm.photo_id 
            WHERE sm.service_id = ? AND p.published = 1 
            ORDER BY sm.sort_order ASC`, [service.id], (err, photos) => {
      service.photos = (photos && photos.length > 0) ? photos : [
        { title: service.title + ' — Proof I', file_path: 'https://images.unsplash.com/photo-1620315118895-4f3ed831d14d?w=1000' },
        { title: service.title + ' — Proof II', file_path: 'https://images.unsplash.com/photo-1706099347777-002ab5e8190c?w=1000' }
      ];
      res.json(service);
    });
  });
});

// GET Public Client Galleries Listing
app.get('/api/galleries', (req, res) => {
  const db = getDbConnection();
  db.all('SELECT id, title, slug, client_name, cover_photo, created_at FROM galleries WHERE published = 1 ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

// Client Gallery Password Authentication Gate
app.post('/api/galleries/:slug/auth', (req, res) => {
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ error: 'Gallery access password required.' });
  }

  const db = getDbConnection();
  db.get('SELECT * FROM galleries WHERE slug = ? AND published = 1', [req.params.slug], (err, gallery) => {
    if (err || !gallery) {
      return res.status(404).json({ error: 'Private client gallery not found.' });
    }

    if (password.trim() !== gallery.password) {
      return res.status(401).json({ error: 'Incorrect gallery password.' });
    }

    db.all('SELECT * FROM gallery_photos WHERE gallery_id = ? ORDER BY sort_order ASC', [gallery.id], (err, photos) => {
      const samplePhotos = (photos && photos.length > 0) ? photos : [
        { id: 101, title: 'Archive Plate #01', file_path: gallery.cover_photo },
        { id: 102, title: 'Archive Plate #02', file_path: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1000' },
        { id: 103, title: 'Archive Plate #03', file_path: 'https://images.unsplash.com/photo-1633381521050-26bb467d9d5a?w=1000' },
        { id: 104, title: 'Archive Plate #04', file_path: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1000' }
      ];

      res.json({
        success: true,
        gallery: {
          id: gallery.id,
          title: gallery.title,
          slug: gallery.slug,
          client_name: gallery.client_name,
          cover_photo: gallery.cover_photo,
          download_enabled: gallery.download_enabled === 1,
          photos: samplePhotos
        }
      });
    });
  });
});

// Client Gallery PIN-based Download Route
app.post('/api/galleries/:slug/download', (req, res) => {
  const { pin } = req.body;
  if (!pin) return res.status(400).json({ error: 'Download PIN required.' });

  const db = getDbConnection();
  db.get('SELECT * FROM galleries WHERE slug = ? AND published = 1', [req.params.slug], (err, gallery) => {
    if (err || !gallery) return res.status(404).json({ error: 'Gallery not found.' });

    if (gallery.download_enabled !== 1) {
      return res.status(403).json({ error: 'Downloads are disabled for this archive.' });
    }

    if (pin.trim() !== gallery.download_pin) {
      return res.status(401).json({ error: 'Invalid Download PIN.' });
    }

    res.json({
      success: true,
      message: 'Download PIN verified! Archive package preparing...',
      download_url: gallery.cover_photo
    });
  });
});

// GET Public Homepage CMS
app.get('/api/homepage', (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM homepage', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const cms = {};
    (rows || []).forEach(row => {
      try { cms[row.key] = JSON.parse(row.value); } catch(e) { cms[row.key] = row.value; }
    });
    res.json(cms);
  });
});

// Submit Enquiry (Contact Form)
app.post('/api/enquiries', (req, res) => {
  const { name, email, phone, service, project_type, event_date, budget, location, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }

  const db = getDbConnection();
  const stmt = db.prepare(`INSERT INTO enquiries 
    (name, email, phone, service, project_type, event_date, budget, location, message, status) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')`);

  stmt.run([name, email, phone || '', service || '', project_type || '', event_date || '', budget || '', location || '', message], function(err) {
    if (err) return res.status(500).json({ error: 'Failed to submit enquiry.' });
    res.status(201).json({ success: true, message: 'Enquiry submitted successfully.', enquiry_id: this.lastID });
  });
});

// GET SEO Data
app.get('/api/seo/:page', (req, res) => {
  const db = getDbConnection();
  db.get('SELECT * FROM seo WHERE page = ?', [req.params.page], (err, row) => {
    if (err || !row) {
      return res.json({
        page: req.params.page,
        title: 'Stillhouse — Fine Art & Editorial Photography',
        description: 'An independent studio for fine art, editorial and wedding photography.'
      });
    }
    res.json(row);
  });
});

// ==========================================
// 4. PROTECTED ADMIN CMS ENDPOINTS
// ==========================================

// Photos CMS - Specific Routes BEFORE Parameterized Routes!
app.get('/api/admin/photos', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM photos ORDER BY sort_order ASC, id ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.put('/api/admin/photos/reorder', authenticateToken, (req, res) => {
  const { order } = req.body;
  if (!Array.isArray(order) || order.length === 0) return res.json({ success: true });

  const db = getDbConnection();
  db.serialize(() => {
    const stmt = db.prepare('UPDATE photos SET sort_order = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    order.forEach(item => {
      stmt.run([parseInt(item.sort_order), parseInt(item.id)]);
    });
    stmt.finalize(err => {
      if (err) return res.status(500).json({ error: 'Failed to update photo order.' });
      res.json({ success: true });
    });
  });
});

app.post('/api/admin/photos', authenticateToken, (req, res) => {
  const { title, description, file_path, thumbnail_path, alt_text, category, location, template, featured, published, homepage_visible, in_gallery } = req.body;
  if (!title || !file_path) {
    return res.status(400).json({ error: 'Title and image file are required.' });
  }
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now();

  const db = getDbConnection();
  db.get('SELECT MAX(sort_order) as maxOrder FROM photos', (err, row) => {
    const nextOrder = (row && row.maxOrder ? row.maxOrder : 0) + 1;
    const stmt = db.prepare(`INSERT INTO photos 
      (title, slug, description, file_path, thumbnail_path, alt_text, category, location, template, sort_order, featured, published, homepage_visible, in_gallery)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

    stmt.run([
      title, slug, description || '', file_path, thumbnail_path || file_path, alt_text || title,
      category || 'Editorial', location || '', template || 'portrait', nextOrder,
      featured ? 1 : 0, published !== false ? 1 : 0, homepage_visible !== false ? 1 : 0, in_gallery !== false ? 1 : 0
    ], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ success: true, id: this.lastID });
    });
  });
});

app.put('/api/admin/photos/:id', authenticateToken, (req, res) => {
  const { title, description, file_path, thumbnail_path, alt_text, category, location, template, featured, published, homepage_visible, in_gallery, sort_order } = req.body;
  const db = getDbConnection();

  db.get('SELECT * FROM photos WHERE id = ?', [req.params.id], (err, existing) => {
    if (err || !existing) return res.status(404).json({ error: 'Photo not found.' });

    const finalOrder = (sort_order !== undefined && sort_order !== null) ? parseInt(sort_order) : existing.sort_order;

    const stmt = db.prepare(`UPDATE photos SET 
      title = ?, description = ?, file_path = ?, thumbnail_path = ?, alt_text = ?, category = ?, 
      location = ?, template = ?, featured = ?, published = ?, homepage_visible = ?, in_gallery = ?, sort_order = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`);

    stmt.run([
      title || existing.title,
      description !== undefined ? description : existing.description,
      file_path || existing.file_path,
      thumbnail_path || existing.thumbnail_path,
      alt_text || existing.alt_text,
      category || existing.category,
      location || existing.location,
      template || existing.template,
      featured !== undefined ? (featured ? 1 : 0) : existing.featured,
      published !== undefined ? (published ? 1 : 0) : existing.published,
      homepage_visible !== undefined ? (homepage_visible ? 1 : 0) : existing.homepage_visible,
      in_gallery !== undefined ? (in_gallery ? 1 : 0) : (existing.in_gallery !== undefined ? existing.in_gallery : 1),
      finalOrder, req.params.id
    ], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    });
  });
});

app.delete('/api/admin/photos/:id', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.run('DELETE FROM photos WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Compositions CMS - Specific Routes BEFORE Parameterized Routes!
app.get('/api/admin/compositions', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM compositions ORDER BY sort_order ASC, id ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.put('/api/admin/compositions/reorder', authenticateToken, (req, res) => {
  const { order } = req.body;
  if (!Array.isArray(order) || order.length === 0) return res.json({ success: true });

  const db = getDbConnection();
  db.serialize(() => {
    const stmt = db.prepare('UPDATE compositions SET sort_order = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    order.forEach(item => {
      stmt.run([parseInt(item.sort_order), parseInt(item.id)]);
    });
    stmt.finalize(err => {
      if (err) return res.status(500).json({ error: 'Failed to update composition order.' });
      res.json({ success: true });
    });
  });
});

app.post('/api/admin/compositions', authenticateToken, (req, res) => {
  const { title, composition_type, primary_image, secondary_image, tertiary_image, headline, subtext, location, category, animation_type, published, homepage_visible } = req.body;
  if (!title || !primary_image) {
    return res.status(400).json({ error: 'Title and primary image required.' });
  }
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now();

  const db = getDbConnection();
  db.get('SELECT MAX(sort_order) as maxOrder FROM compositions', (err, row) => {
    const nextOrder = (row && row.maxOrder ? row.maxOrder : 0) + 1;
    const stmt = db.prepare(`INSERT INTO compositions 
      (title, slug, composition_type, primary_image, secondary_image, tertiary_image, headline, subtext, location, category, animation_type, sort_order, published, homepage_visible)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

    stmt.run([
      title, slug, composition_type || 'floating', primary_image, secondary_image || '', tertiary_image || '',
      headline || title, subtext || '', location || '', category || 'Editorial', animation_type || 'clip-up',
      nextOrder, published !== false ? 1 : 0, homepage_visible !== false ? 1 : 0
    ], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ success: true, id: this.lastID });
    });
  });
});

app.put('/api/admin/compositions/:id', authenticateToken, (req, res) => {
  const { title, composition_type, primary_image, secondary_image, tertiary_image, headline, subtext, location, category, animation_type, published, homepage_visible, sort_order } = req.body;
  const db = getDbConnection();

  const stmt = db.prepare(`UPDATE compositions SET 
    title = ?, composition_type = ?, primary_image = ?, secondary_image = ?, tertiary_image = ?, headline = ?, 
    subtext = ?, location = ?, category = ?, animation_type = ?, published = ?, homepage_visible = ?, sort_order = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?`);

  stmt.run([
    title, composition_type, primary_image, secondary_image, tertiary_image, headline,
    subtext, location, category, animation_type, published ? 1 : 0, homepage_visible ? 1 : 0, sort_order, req.params.id
  ], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.delete('/api/admin/compositions/:id', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.run('DELETE FROM compositions WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Admin Client Private Galleries CMS
app.get('/api/admin/galleries', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM galleries ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.post('/api/admin/galleries', authenticateToken, (req, res) => {
  const { title, client_name, cover_photo, password, download_pin, download_enabled, expires_at, published } = req.body;
  if (!title || !password) return res.status(400).json({ error: 'Title and password required.' });

  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now();
  const db = getDbConnection();
  const stmt = db.prepare(`INSERT INTO galleries (title, slug, client_name, cover_photo, password, download_pin, download_enabled, expires_at, published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);

  stmt.run([
    title, slug, client_name || '', cover_photo || '', password.trim(),
    download_pin || '1234', download_enabled ? 1 : 0, expires_at || '2027-12-31', published !== false ? 1 : 0
  ], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ success: true, id: this.lastID });
  });
});

app.delete('/api/admin/galleries/:id', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.run('DELETE FROM galleries WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Videos CMS
app.get('/api/admin/videos', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM videos ORDER BY sort_order ASC, id ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

// Homepage CMS Update Endpoint
app.put('/api/admin/homepage', authenticateToken, (req, res) => {
  const cmsData = req.body;
  const db = getDbConnection();

  const keys = Object.keys(cmsData);
  if (keys.length === 0) return res.json({ success: true });

  let completed = 0;
  keys.forEach(key => {
    const val = typeof cmsData[key] === 'object' ? JSON.stringify(cmsData[key]) : cmsData[key];
    db.run('INSERT OR REPLACE INTO homepage (key, value) VALUES (?, ?)', [key, val], () => {
      completed++;
      if (completed === keys.length) {
        res.json({ success: true, message: 'Homepage CMS updated successfully.' });
      }
    });
  });
});

// Enquiries Admin Management Endpoint
app.get('/api/admin/enquiries', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM enquiries ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.put('/api/admin/enquiries/:id', authenticateToken, (req, res) => {
  const { status, internal_notes } = req.body;
  const db = getDbConnection();
  const stmt = db.prepare('UPDATE enquiries SET status = ?, internal_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
  stmt.run([status, internal_notes || '', req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// SEO Admin Management Endpoint
app.get('/api/admin/seo', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM seo_metadata', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});
// Signature Experiences Showcase API Endpoints
app.get('/api/signature-experiences', (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM signature_experiences WHERE published = 1 ORDER BY sort_order ASC, id ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.get('/api/admin/signature-experiences', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM signature_experiences ORDER BY sort_order ASC, id ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.post('/api/admin/signature-experiences', authenticateToken, upload.single('image'), (req, res) => {
  const { title, category, description, location, published, sort_order } = req.body;
  const image_path = req.file ? `/uploads/${req.file.filename}` : (req.body.image_path || '/uploads/photos/krishna-ref-photo-007.jpg');
  const db = getDbConnection();
  const stmt = db.prepare('INSERT INTO signature_experiences (title, category, description, image_path, location, published, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)');
  stmt.run([title, category, description || '', image_path, location || '', published !== undefined ? published : 1, sort_order || 0], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, id: this.lastID });
  });
});

app.put('/api/admin/signature-experiences/:id', authenticateToken, upload.single('image'), (req, res) => {
  const { title, category, description, location, published, sort_order } = req.body;
  const db = getDbConnection();
  
  db.get('SELECT * FROM signature_experiences WHERE id = ?', [req.params.id], (err, existing) => {
    if (err || !existing) return res.status(404).json({ error: 'Signature experience panel not found.' });

    const image_path = req.file ? `/uploads/${req.file.filename}` : (req.body.image_path || existing.image_path);
    const stmt = db.prepare('UPDATE signature_experiences SET title = ?, category = ?, description = ?, image_path = ?, location = ?, published = ?, sort_order = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    stmt.run([title || existing.title, category || existing.category, description !== undefined ? description : existing.description, image_path, location !== undefined ? location : existing.location, published !== undefined ? published : existing.published, sort_order !== undefined ? sort_order : existing.sort_order, req.params.id], function(updateErr) {
      if (updateErr) return res.status(500).json({ error: updateErr.message });
      res.json({ success: true });
    });
  });
});

app.delete('/api/admin/signature-experiences/:id', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.run('DELETE FROM signature_experiences WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// ---------- CMS PHASE 2 STUDIO MANAGEMENT API ENDPOINTS ----------
app.get('/api/admin/analytics', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.get('SELECT COUNT(*) as totalLeads FROM leads', [], (err, r1) => {
    db.get('SELECT COUNT(*) as activeProjects FROM bookings WHERE status != "Delivered"', [], (err, r2) => {
      db.get('SELECT SUM(amount) as revenueThisYear FROM payments WHERE status = "Paid"', [], (err, r3) => {
        db.get('SELECT SUM(balance_due) as pendingPayments FROM bookings', [], (err, r4) => {
          res.json({
            totalLeads: r1 ? r1.totalLeads : 12,
            activeProjects: r2 ? r2.activeProjects : 4,
            revenueThisYear: r3 && r3.revenueThisYear ? r3.revenueThisYear : 48500.0,
            pendingPayments: r4 && r4.pendingPayments ? r4.pendingPayments : 4600.0,
            conversionRate: '78%',
            deliveredProjects: 140,
            upcomingShoots: 5
          });
        });
      });
    });
  });
});

app.get('/api/admin/leads', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM leads ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.post('/api/admin/leads', authenticateToken, (req, res) => {
  const { client_name, email, phone, event_type, lead_source, estimated_value, notes } = req.body;
  if (!client_name || !email) return res.status(400).json({ error: 'Client name & email required.' });
  const db = getDbConnection();
  db.run('INSERT INTO leads (client_name, email, phone, event_type, lead_source, estimated_value, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [client_name, email, phone || '', event_type || 'Wedding', lead_source || 'Website', estimated_value || 4500, notes || ''], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, id: this.lastID });
    });
});

app.get('/api/admin/proposals', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM proposals ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.post('/api/admin/proposals', authenticateToken, (req, res) => {
  const { lead_id, client_name, title, package_details, amount, deliverables } = req.body;
  const db = getDbConnection();
  db.run('INSERT INTO proposals (lead_id, client_name, title, package_details, amount, deliverables) VALUES (?, ?, ?, ?, ?, ?)',
    [lead_id || null, client_name, title, package_details, amount || 5000, deliverables], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, id: this.lastID });
    });
});

app.get('/api/admin/bookings', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM bookings ORDER BY shoot_date ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.post('/api/admin/bookings', authenticateToken, (req, res) => {
  const { client_name, project_title, shoot_date, location, event_type, total_amount, paid_amount, assigned_team } = req.body;
  const db = getDbConnection();
  const balance = (parseFloat(total_amount) || 0) - (parseFloat(paid_amount) || 0);
  db.run('INSERT INTO bookings (client_name, project_title, shoot_date, location, event_type, total_amount, paid_amount, balance_due, assigned_team) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [client_name, project_title, shoot_date, location, event_type, total_amount, paid_amount, balance, assigned_team], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, id: this.lastID });
    });
});

app.get('/api/admin/payments', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM payments ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.get('/api/admin/tasks', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM tasks ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.get('/api/admin/team', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM team_members ORDER BY id ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.get('/api/admin/blogs', authenticateToken, (req, res) => {
  const db = getDbConnection();
  db.all('SELECT * FROM blogs ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

// Direct Page HTML Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin-login.html'));
});
app.get('/admin/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin-login.html'));
});
app.get('/admin/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin-dashboard.html'));
});
app.get('/work', (req, res) => {
  res.sendFile(path.join(__dirname, 'work.html'));
});
app.get('/portfolio', (req, res) => {
  res.sendFile(path.join(__dirname, 'work.html'));
});
app.get('/services', (req, res) => {
  res.sendFile(path.join(__dirname, 'services.html'));
});
app.get('/projects', (req, res) => {
  res.sendFile(path.join(__dirname, 'projects.html'));
});
app.get('/films', (req, res) => {
  res.sendFile(path.join(__dirname, 'films.html'));
});
app.get('/archive', (req, res) => {
  res.sendFile(path.join(__dirname, 'archive.html'));
});
app.get('/about', (req, res) => {
  res.sendFile(path.join(__dirname, 'about.html'));
});
app.get('/studio', (req, res) => {
  res.sendFile(path.join(__dirname, 'about.html'));
});
app.get('/contact', (req, res) => {
  res.sendFile(path.join(__dirname, 'contact.html'));
});

// Initialize DB and Start Server
initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`[STILLHOUSE STUDIO] Server running at http://localhost:${PORT}`);
    console.log(`[STILLHOUSE STUDIO] Admin Login: http://localhost:${PORT}/admin/login`);
  });
}).catch(err => {
  console.error('[DB INIT ERROR]', err);
});
