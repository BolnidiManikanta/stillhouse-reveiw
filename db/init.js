const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'stillhouse.db');
let sharedDbInstance = null;

function getDbConnection() {
  if (!sharedDbInstance) {
    sharedDbInstance = new sqlite3.Database(dbPath);
  }
  return sharedDbInstance;
}

function initDb() {
  return new Promise((resolve, reject) => {
    const db = getDbConnection();

    db.serialize(() => {
      // 1. Admins
      db.run(`CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        name TEXT DEFAULT 'Stillhouse Photographer',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_login DATETIME
      )`);

      // 2. Photos
      db.run(`CREATE TABLE IF NOT EXISTS photos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        slug TEXT UNIQUE,
        description TEXT,
        file_path TEXT NOT NULL,
        thumbnail_path TEXT,
        alt_text TEXT,
        category TEXT,
        project_id INTEGER,
        location TEXT,
        captured_at TEXT,
        tags TEXT,
        featured INTEGER DEFAULT 0,
        published INTEGER DEFAULT 1,
        homepage_visible INTEGER DEFAULT 1,
        template TEXT DEFAULT 'portrait',
        sort_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 3. Videos
      db.run(`CREATE TABLE IF NOT EXISTS videos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        slug TEXT UNIQUE,
        description TEXT,
        video_path TEXT,
        video_url TEXT,
        poster_path TEXT,
        category TEXT,
        project_id INTEGER,
        duration TEXT,
        featured INTEGER DEFAULT 0,
        published INTEGER DEFAULT 1,
        homepage_visible INTEGER DEFAULT 1,
        sort_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 4. Projects
      db.run(`CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        description TEXT,
        category TEXT,
        client TEXT,
        location TEXT,
        project_date TEXT,
        cover_photo TEXT,
        featured INTEGER DEFAULT 0,
        published INTEGER DEFAULT 1,
        sort_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Ensure cover_photo, file_hash, in_gallery columns exist if tables existed previously
      db.run(`ALTER TABLE projects ADD COLUMN cover_photo TEXT`, () => {});
      db.run(`ALTER TABLE photos ADD COLUMN file_hash TEXT`, () => {});
      db.run(`ALTER TABLE photos ADD COLUMN in_gallery INTEGER DEFAULT 1`, () => {});

      // 5. Project Media
      db.run(`CREATE TABLE IF NOT EXISTS project_media (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER NOT NULL,
        photo_id INTEGER,
        video_id INTEGER,
        sort_order INTEGER DEFAULT 0
      )`);

      // 6. Services
      db.run(`CREATE TABLE IF NOT EXISTS services (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        short_description TEXT,
        description TEXT,
        cover_photo TEXT,
        published INTEGER DEFAULT 1,
        sort_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 7. Service Media
      db.run(`CREATE TABLE IF NOT EXISTS service_media (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        service_id INTEGER NOT NULL,
        photo_id INTEGER NOT NULL,
        sort_order INTEGER DEFAULT 0
      )`);

      // 8. Homepage CMS
      db.run(`CREATE TABLE IF NOT EXISTS homepage (
        key TEXT PRIMARY KEY,
        value TEXT
      )`);

      // 9. Enquiries
      db.run(`CREATE TABLE IF NOT EXISTS enquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        service TEXT,
        project_type TEXT,
        event_date TEXT,
        budget TEXT,
        location TEXT,
        message TEXT,
        status TEXT DEFAULT 'New',
        internal_notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 10. SEO
      db.run(`CREATE TABLE IF NOT EXISTS seo (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        page TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        canonical TEXT,
        og_image TEXT,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 11. Dynamic Compositions Table
      db.run(`CREATE TABLE IF NOT EXISTS compositions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        slug TEXT UNIQUE,
        composition_type TEXT DEFAULT 'floating',
        primary_image TEXT,
        secondary_image TEXT,
        tertiary_image TEXT,
        headline TEXT,
        subtext TEXT,
        location TEXT,
        category TEXT,
        animation_type TEXT DEFAULT 'clip-up',
        sort_order INTEGER DEFAULT 0,
        published INTEGER DEFAULT 1,
        homepage_visible INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 12. Client Private Galleries Table
      db.run(`CREATE TABLE IF NOT EXISTS galleries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        client_name TEXT,
        cover_photo TEXT,
        password TEXT NOT NULL,
        download_pin TEXT,
        download_enabled INTEGER DEFAULT 1,
        expires_at TEXT,
        published INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS gallery_photos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        gallery_id INTEGER NOT NULL,
        file_path TEXT NOT NULL,
        title TEXT,
        sort_order INTEGER DEFAULT 0
      )`);

      // 13. Testimonials Table
      db.run(`CREATE TABLE IF NOT EXISTS testimonials (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_name TEXT NOT NULL,
        event_type TEXT,
        quote TEXT NOT NULL,
        location TEXT,
        featured INTEGER DEFAULT 1,
        sort_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 14. CRM Leads & Pipeline Table
      db.run(`CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        event_type TEXT,
        lead_source TEXT DEFAULT 'Website',
        lead_score INTEGER DEFAULT 85,
        stage TEXT DEFAULT 'New Inquiry',
        estimated_value REAL DEFAULT 4500.0,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 15. Proposals Table
      db.run(`CREATE TABLE IF NOT EXISTS proposals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lead_id INTEGER,
        client_name TEXT NOT NULL,
        title TEXT NOT NULL,
        package_details TEXT,
        amount REAL NOT NULL,
        gst REAL DEFAULT 18.0,
        deliverables TEXT,
        status TEXT DEFAULT 'Proposal Sent',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 16. Bookings & Calendar Table
      db.run(`CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_name TEXT NOT NULL,
        project_title TEXT NOT NULL,
        shoot_date TEXT NOT NULL,
        location TEXT,
        event_type TEXT,
        status TEXT DEFAULT 'Confirmed',
        total_amount REAL DEFAULT 5000.0,
        paid_amount REAL DEFAULT 2500.0,
        balance_due REAL DEFAULT 2500.0,
        assigned_team TEXT DEFAULT 'Lead Photographer + 2 Assistants',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 17. Payments & Financial Transactions
      db.run(`CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        booking_id INTEGER,
        client_name TEXT NOT NULL,
        amount REAL NOT NULL,
        payment_type TEXT DEFAULT 'Advance Payment',
        gst_amount REAL DEFAULT 0.0,
        status TEXT DEFAULT 'Paid',
        payment_date TEXT DEFAULT CURRENT_TIMESTAMP,
        invoice_no TEXT
      )`);

      // 18. Tasks Management Table
      db.run(`CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        assigned_to TEXT DEFAULT 'Editor',
        priority TEXT DEFAULT 'High',
        status TEXT DEFAULT 'In Progress',
        due_date TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // 19. Team Members Table
      db.run(`CREATE TABLE IF NOT EXISTS team_members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        active_projects INTEGER DEFAULT 3,
        rating REAL DEFAULT 4.9
      )`);

      // 20. Blogs CMS Table
      db.run(`CREATE TABLE IF NOT EXISTS blogs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        content TEXT NOT NULL,
        category TEXT DEFAULT 'Editorial',
        author TEXT DEFAULT 'Krishna Photography',
        meta_description TEXT,
        published INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Seed Default Admin User
      const adminEmail = 'admin@stillhouse.studio';
      db.get('SELECT * FROM admins WHERE email = ?', [adminEmail], async (err, row) => {
        if (!row) {
          const passHash = await bcrypt.hash('stillhouse2026', 10);
          db.run(
            'INSERT INTO admins (email, password_hash, name) VALUES (?, ?, ?)',
            [adminEmail, passHash, 'Stillhouse Lead Photographer']
          );
        }
      });

      // Seed Initial Photos using Approved Local Media
      db.get('SELECT COUNT(*) as count FROM photos', (err, row) => {
        if (row && row.count === 0) {
          const samplePhotos = [
            { title: 'The First Look — Sacred Vows', slug: 'first-look-sacred-vows', description: 'Editorial documentary wedding photography capturing sacred vows and emotional resonance.', file_path: '/uploads/photos/krishna-01-wedding-01.jpg', thumbnail_path: '/uploads/photos/krishna-01-wedding-01.jpg', alt_text: 'Wedding ceremony photograph', category: 'Wedding', location: 'Royal Estate', template: 'portrait', sort_order: 1, featured: 1, published: 1, homepage_visible: 1 },
            { title: 'Golden Hour Couple Monogram', slug: 'golden-hour-couple-monogram', description: 'Warm golden hour portraiture capturing intimate connection.', file_path: '/uploads/photos/krishna-02-wedding-02.jpg', thumbnail_path: '/uploads/photos/krishna-02-wedding-02.jpg', alt_text: 'Golden hour wedding portrait', category: 'Wedding', location: 'Sunset Grounds', template: 'landscape', sort_order: 2, featured: 1, published: 1, homepage_visible: 1 },
            { title: 'Sacred Ceremony — Candid Light', slug: 'sacred-ceremony-candid-light', description: 'Candid documentation of ritual moments under natural warm light.', file_path: '/uploads/photos/krishna-03-candid-01.jpg', thumbnail_path: '/uploads/photos/krishna-03-candid-01.jpg', alt_text: 'Candid ceremony moment', category: 'Ceremony', location: 'Grand Sanctuary', template: 'portrait', sort_order: 3, featured: 1, published: 1, homepage_visible: 1 },
            { title: 'Natural Light Portrait Study', slug: 'natural-light-portrait-study', description: 'Fine art portraiture with soft directional window illumination.', file_path: '/uploads/photos/krishna-04-portrait-01.jpeg', thumbnail_path: '/uploads/photos/krishna-04-portrait-01.jpeg', alt_text: 'Fine art portrait study', category: 'Portraiture', location: 'Studio Sanctuary', template: 'editorial', sort_order: 4, featured: 1, published: 1, homepage_visible: 1 },
            { title: 'Sacred Vows — Ritual Geometry', slug: 'sacred-vows-ritual-geometry', description: 'Geometric composition of ceremony rituals.', file_path: '/uploads/photos/krishna-05-ceremony-01.jpg', thumbnail_path: '/uploads/photos/krishna-05-ceremony-01.jpg', alt_text: 'Ceremony ritual photography', category: 'Ceremony', location: 'Palace Courtyard', template: 'landscape', sort_order: 5, featured: 1, published: 1, homepage_visible: 1 },
            { title: 'Reception Celebration & Joy', slug: 'reception-celebration-and-joy', description: 'High-energy reception documentary photography.', file_path: '/uploads/photos/krishna-06-reception-01.jpg', thumbnail_path: '/uploads/photos/krishna-06-reception-01.jpg', alt_text: 'Reception celebration photography', category: 'Reception', location: 'Estate Ballroom', template: 'cinematic', sort_order: 6, featured: 1, published: 1, homepage_visible: 1 },
            { title: 'High Desert Shadow Study', slug: 'high-desert-shadow-study', description: 'Architectural portraiture exploring light geometric shadows.', file_path: '/uploads/photos/krishna-editorial-01.jpg', thumbnail_path: '/uploads/photos/krishna-editorial-01.jpg', alt_text: 'Architectural shadow study', category: 'Editorial', location: 'Marfa', template: 'editorial', sort_order: 7, featured: 1, published: 1, homepage_visible: 1 },
            { title: 'Full Frame Natural Monochrom', slug: 'full-frame-natural-monochrom', description: 'Full format portrait with zero artificial fill light.', file_path: '/uploads/photos/krishna-portrait-hero.jpeg', thumbnail_path: '/uploads/photos/krishna-portrait-hero.jpeg', alt_text: 'Full frame portrait', category: 'Portraiture', location: 'Paris', template: 'portrait', sort_order: 8, featured: 1, published: 1, homepage_visible: 1 },
            { title: 'Ceremony Ritual & Light', slug: 'ceremony-ritual-and-light', description: 'Deep shadow detail in historic ceremony setting.', file_path: '/uploads/photos/krishna-ceremony-hero.jpg', thumbnail_path: '/uploads/photos/krishna-ceremony-hero.jpg', alt_text: 'Ceremony light study', category: 'Ceremony', location: 'Kyoto', template: 'landscape', sort_order: 9, featured: 1, published: 1, homepage_visible: 1 },
            { title: 'Midnight Celebration Monogram', slug: 'midnight-celebration-monogram', description: 'Cinematic night celebration captured on high dynamic range optics.', file_path: '/uploads/photos/krishna-reception-hero.jpg', thumbnail_path: '/uploads/photos/krishna-reception-hero.jpg', alt_text: 'Night celebration portrait', category: 'Reception', location: 'Milan', template: 'cinematic', sort_order: 10, featured: 1, published: 1, homepage_visible: 1 },
            { title: 'Hero Ceremony Plate', slug: 'hero-ceremony-plate', description: 'Primary homepage hero photographic monograph.', file_path: '/uploads/photos/krishna-hero-01.jpg', thumbnail_path: '/uploads/photos/krishna-hero-01.jpg', alt_text: 'Hero ceremony photograph', category: 'Wedding', location: 'London', template: 'hero', sort_order: 11, featured: 1, published: 1, homepage_visible: 1 },
            { title: 'Wide Estate Portrait Monograph', slug: 'wide-estate-portrait-monograph', description: 'Wide aspect ratio landscape photograph of historic estate grounds.', file_path: '/uploads/photos/krishna-profile-hero.png', thumbnail_path: '/uploads/photos/krishna-profile-hero.png', alt_text: 'Wide estate wedding portrait', category: 'Wedding', location: 'Cotswolds', template: 'hero', sort_order: 12, featured: 1, published: 1, homepage_visible: 1 }
          ];

          const stmt = db.prepare(`INSERT INTO photos (title, slug, description, file_path, thumbnail_path, alt_text, category, location, template, sort_order, featured, published, homepage_visible) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
          samplePhotos.forEach(p => {
            stmt.run([p.title, p.slug, p.description, p.file_path, p.thumbnail_path, p.alt_text, p.category, p.location, p.template, p.sort_order, p.featured, p.published, p.homepage_visible]);
          });
          stmt.finalize();
        }
      });

      // Seed Initial Projects using Approved Local Media
      db.get('SELECT COUNT(*) as count FROM projects', (err, row) => {
        if (row && row.count === 0) {
          const sampleProjects = [
            {
              title: 'The Hendricks Estate Celebration',
              slug: 'the-hendricks-estate',
              description: 'A two-day documentary wedding monogram captured across historic Cotswolds gardens, featuring medium format natural light and silver gelatin darkroom proofing.',
              category: 'Wedding',
              client: 'Eleanor & Arthur Hendricks',
              location: 'Cotswolds, UK',
              project_date: 'Autumn 2026',
              cover_photo: '/uploads/photos/krishna-01-wedding-01.jpg',
              featured: 1,
              published: 1,
              sort_order: 1
            },
            {
              title: 'Sacred Ceremony — Ritual & Light',
              slug: 'sacred-ceremony-ritual',
              description: 'An intimate architectural and ritual photo essay documenting sacred ceremony traditions under warm natural light.',
              category: 'Ceremony',
              client: 'Private Archive',
              location: 'Jaipur, India',
              project_date: 'Spring 2026',
              cover_photo: '/uploads/photos/krishna-03-candid-01.jpg',
              featured: 1,
              published: 1,
              sort_order: 2
            },
            {
              title: 'High Desert Shadow Monograph',
              slug: 'high-desert-shadow',
              description: 'Minimal portraiture and architectural shadow studies captured in the stark high desert sunlight of Marfa.',
              category: 'Editorial',
              client: 'Vance Monograph Series',
              location: 'Marfa, Texas',
              project_date: 'Summer 2026',
              cover_photo: '/uploads/photos/krishna-editorial-01.jpg',
              featured: 1,
              published: 1,
              sort_order: 3
            },
            {
              title: 'Amalfi Sunset Celebration',
              slug: 'amalfi-sunset-celebration',
              description: 'Post-wedding photographic story documenting sunset light along the cliffs of Amalfi.',
              category: 'Post-Wedding',
              client: 'Clara & Thomas Sterling',
              location: 'Amalfi Coast, Italy',
              project_date: 'Summer 2026',
              cover_photo: '/uploads/photos/krishna-02-wedding-02.jpg',
              featured: 1,
              published: 1,
              sort_order: 4
            }
          ];

          const stmt = db.prepare(`INSERT INTO projects (title, slug, description, category, client, location, project_date, cover_photo, featured, published, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
          sampleProjects.forEach(p => {
            stmt.run([p.title, p.slug, p.description, p.category, p.client, p.location, p.project_date, p.cover_photo, p.featured, p.published, p.sort_order]);
          });
          stmt.finalize();
        }
      });

      // Seed Initial Services using Approved Local Media
      db.get('SELECT COUNT(*) as count FROM services', (err, row) => {
        if (row && row.count === 0) {
          const sampleServices = [
            {
              title: 'Wedding Stories',
              slug: 'wedding-stories',
              short_description: 'Timeless wedding documentation.',
              description: 'We document weddings as living historical archives — capturing unspoken glances, architectural surroundings, and natural light transitions.',
              cover_photo: '/uploads/photos/krishna-01-wedding-01.jpg',
              published: 1,
              sort_order: 1
            },
            {
              title: 'Pre-Wedding Editorials',
              slug: 'pre-wedding-editorials',
              short_description: 'Romantic cinematic sessions.',
              description: 'Sensory portraiture sessions held in private estates, high desert landscapes, or European historic centers.',
              cover_photo: '/uploads/photos/krishna-ref-photo-001.jpg',
              published: 1,
              sort_order: 2
            },
            {
              title: 'Engagement Moments',
              slug: 'engagement-moments',
              short_description: 'Elegant couple storytelling.',
              description: 'Intimate ring exchanges and celebration moments framed by soft dusk light.',
              cover_photo: '/uploads/photos/krishna-ref-photo-007.jpg',
              published: 1,
              sort_order: 3
            },
            {
              title: 'Portrait Experiences',
              slug: 'portrait-experiences',
              short_description: 'Fine-art portrait photography.',
              description: 'Editorial fashion-style studio portraits crafted with precision lighting.',
              cover_photo: '/uploads/photos/krishna-04-portrait-01.jpeg',
              published: 1,
              sort_order: 4
            },
            {
              title: 'Newborn Stories',
              slug: 'newborn-stories',
              short_description: 'Gentle newborn memories.',
              description: 'Soft pastel newborn lifestyle sessions captured with clean luxury aesthetics.',
              cover_photo: '/uploads/photos/krishna-ref-photo-003.jpg',
              published: 1,
              sort_order: 5
            },
            {
              title: 'Maternity Sessions',
              slug: 'maternity-sessions',
              short_description: 'Motherhood beautifully documented.',
              description: 'Fine-art maternity portraits highlighting natural grace and wardrobe styling.',
              cover_photo: '/uploads/photos/krishna-ref-photo-002.jpg',
              published: 1,
              sort_order: 6
            },
            {
              title: 'Pre-Birthday Celebrations',
              slug: 'pre-birthday-celebrations',
              short_description: 'Playful milestone storytelling.',
              description: 'Child celebration imagery captured in vibrant, emotional setups.',
              cover_photo: '/uploads/photos/krishna-ref-photo-005.jpg',
              published: 1,
              sort_order: 7
            },
            {
              title: 'Saree Heritage Sessions',
              slug: 'saree-heritage-sessions',
              short_description: 'Traditional elegance captured.',
              description: 'Heritage-inspired portraits honoring cultural traditions and rich textures.',
              cover_photo: '/uploads/photos/krishna-reception-hero.jpg',
              published: 1,
              sort_order: 8
            }
          ];

          const stmt = db.prepare(`INSERT INTO services (title, slug, short_description, description, cover_photo, published, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)`);
          sampleServices.forEach(s => {
            stmt.run([s.title, s.slug, s.short_description, s.description, s.cover_photo, s.published, s.sort_order]);
          });
          stmt.finalize();
        }
      });

      // Seed Initial Testimonials
      db.get('SELECT COUNT(*) as count FROM testimonials', (err, row) => {
        if (row && row.count === 0) {
          const sampleTestimonials = [
            {
              client_name: 'Eleanor & Arthur Hendricks',
              event_type: 'Estate Wedding Commission',
              quote: 'Stillhouse moved like ghost quiet through our wedding. The images aren\'t poses — they are living memories frozen in silver gelatin.',
              location: 'Cotswolds, UK',
              sort_order: 1
            },
            {
              client_name: 'Julian Vance & Co.',
              event_type: 'Editorial Campaign',
              quote: 'The spatial precision and medium format shadow depth produced for our architectural monograph exceeded every editorial standard.',
              location: 'London & Paris',
              sort_order: 2
            },
            {
              client_name: 'Clara & Thomas Sterling',
              event_type: 'Destination Celebration',
              quote: 'Looking through our archive album feels like stepping back onto the Amalfi cliffs. The light treatment is incomparable.',
              location: 'Amalfi Coast, Italy',
              sort_order: 3
            }
          ];

          const stmt = db.prepare(`INSERT INTO testimonials (client_name, event_type, quote, location, sort_order) VALUES (?, ?, ?, ?, ?)`);
          sampleTestimonials.forEach(t => {
            stmt.run([t.client_name, t.event_type, t.quote, t.location, t.sort_order]);
          });
          stmt.finalize();
        }
      });

      // Seed Initial Leads
      db.get('SELECT COUNT(*) as count FROM leads', (err, row) => {
        if (row && row.count === 0) {
          const sampleLeads = [
            { client_name: 'Sophia & Alexander', email: 'sophia@example.com', phone: '+44 7700 900077', event_type: 'Wedding', lead_source: 'Website', lead_score: 92, stage: 'Proposal Sent', estimated_value: 6500.0, notes: 'Destination wedding in Lake Como.' },
            { client_name: 'Isabella Ross', email: 'isabella@example.com', phone: '+1 212 555 0198', event_type: 'Editorial Portrait', lead_source: 'Instagram', lead_score: 88, stage: 'Meeting Scheduled', estimated_value: 2800.0, notes: 'Vogue editorial fashion spread.' },
            { client_name: 'Liam & Olivia Vance', email: 'vance@example.com', phone: '+33 1 42 68 55 00', event_type: 'Pre-Wedding', lead_source: 'Referral', lead_score: 95, stage: 'Booked', estimated_value: 4200.0, notes: 'Château de Chantilly couple session.' }
          ];
          const stmt = db.prepare(`INSERT INTO leads (client_name, email, phone, event_type, lead_source, lead_score, stage, estimated_value, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
          sampleLeads.forEach(l => stmt.run([l.client_name, l.email, l.phone, l.event_type, l.lead_source, l.lead_score, l.stage, l.estimated_value, l.notes]));
          stmt.finalize();
        }
      });

      // Seed Initial Proposals
      db.get('SELECT COUNT(*) as count FROM proposals', (err, row) => {
        if (row && row.count === 0) {
          const sampleProposals = [
            { lead_id: 1, client_name: 'Sophia & Alexander', title: 'Lake Como Villa D\'Este Monograph Proposal', package_details: '3-Day Documentary Coverage + 8K Film', amount: 6500.0, gst: 18.0, deliverables: '850 Edited Photos + 7 Min Film', status: 'Proposal Sent' },
            { lead_id: 2, client_name: 'Isabella Ross', title: 'Editorial Portrait Studio Session Proposal', package_details: '1-Day Fine Art Studio Monograph', amount: 2800.0, gst: 18.0, deliverables: '40 High-Res Retouched Prints', status: 'Approved' }
          ];
          const stmt = db.prepare(`INSERT INTO proposals (lead_id, client_name, title, package_details, amount, gst, deliverables, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
          sampleProposals.forEach(p => stmt.run([p.lead_id, p.client_name, p.title, p.package_details, p.amount, p.gst, p.deliverables, p.status]));
          stmt.finalize();
        }
      });

      // Seed Initial Bookings
      db.get('SELECT COUNT(*) as count FROM bookings', (err, row) => {
        if (row && row.count === 0) {
          const sampleBookings = [
            { client_name: 'Liam & Olivia Vance', project_title: 'Highland Mist Pre-Wedding Monograph', shoot_date: '2026-09-15', location: 'Isle of Skye, Scotland', event_type: 'Pre-Wedding', status: 'Confirmed', total_amount: 4200.0, paid_amount: 2100.0, balance_due: 2100.0, assigned_team: 'Lead Photographer + Assistant' },
            { client_name: 'Eleanor & Arthur Hendricks', project_title: 'Cotswolds Estate Grand Ceremony', shoot_date: '2026-10-02', location: 'Cotswolds, UK', event_type: 'Wedding', status: 'In Progress', total_amount: 8500.0, paid_amount: 8500.0, balance_due: 0.0, assigned_team: 'Lead + 2 Cinematographers' }
          ];
          const stmt = db.prepare(`INSERT INTO bookings (client_name, project_title, shoot_date, location, event_type, status, total_amount, paid_amount, balance_due, assigned_team) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
          sampleBookings.forEach(b => stmt.run([b.client_name, b.project_title, b.shoot_date, b.location, b.event_type, b.status, b.total_amount, b.paid_amount, b.balance_due, b.assigned_team]));
          stmt.finalize();
        }
      });

      // Seed Initial Payments
      db.get('SELECT COUNT(*) as count FROM payments', (err, row) => {
        if (row && row.count === 0) {
          const samplePayments = [
            { booking_id: 1, client_name: 'Liam & Olivia Vance', amount: 2100.0, payment_type: 'Advance Deposit (50%)', gst_amount: 378.0, status: 'Paid', invoice_no: 'INV-2026-001' },
            { booking_id: 2, client_name: 'Eleanor & Arthur Hendricks', amount: 8500.0, payment_type: 'Full Monograph Settlement', gst_amount: 1530.0, status: 'Paid', invoice_no: 'INV-2026-002' }
          ];
          const stmt = db.prepare(`INSERT INTO payments (booking_id, client_name, amount, payment_type, gst_amount, status, invoice_no) VALUES (?, ?, ?, ?, ?, ?, ?)`);
          samplePayments.forEach(pay => stmt.run([pay.booking_id, pay.client_name, pay.amount, pay.payment_type, pay.gst_amount, pay.status, pay.invoice_no]));
          stmt.finalize();
        }
      });

      // Seed Initial Tasks
      db.get('SELECT COUNT(*) as count FROM tasks', (err, row) => {
        if (row && row.count === 0) {
          const sampleTasks = [
            { title: 'Color Grade Amalfi Coast Master Proofs', assigned_to: 'Senior Colorist', priority: 'High', status: 'In Progress', due_date: '2026-08-25' },
            { title: 'Design Linen Archival Box Set — Hendricks', assigned_to: 'Art Director', priority: 'Medium', status: 'Pending', due_date: '2026-09-01' }
          ];
          const stmt = db.prepare(`INSERT INTO tasks (title, assigned_to, priority, status, due_date) VALUES (?, ?, ?, ?, ?)`);
          sampleTasks.forEach(t => stmt.run([t.title, t.assigned_to, t.priority, t.status, t.due_date]));
          stmt.finalize();
        }
      });

      // Seed Initial Team Members
      db.get('SELECT COUNT(*) as count FROM team_members', (err, row) => {
        if (row && row.count === 0) {
          const sampleTeam = [
            { name: 'Krishna (Lead Photographer)', role: 'Studio Director & Lead Artist', email: 'krishna@stillhouse.studio', phone: '+44 7700 900111', active_projects: 4, rating: 5.0 },
            { name: 'Marcus Vance', role: 'Director of Cinematography', email: 'marcus@stillhouse.studio', phone: '+44 7700 900222', active_projects: 3, rating: 4.9 },
            { name: 'Elena Rostova', role: 'Master Darkroom Colorist', email: 'elena@stillhouse.studio', phone: '+44 7700 900333', active_projects: 5, rating: 4.95 }
          ];
          const stmt = db.prepare(`INSERT INTO team_members (name, role, email, phone, active_projects, rating) VALUES (?, ?, ?, ?, ?, ?)`);
          sampleTeam.forEach(tm => stmt.run([tm.name, tm.role, tm.email, tm.phone, tm.active_projects, tm.rating]));
          stmt.finalize();
        }
      });

      // Seed Initial Private Client Galleries using Approved Local Media
      db.get('SELECT COUNT(*) as count FROM galleries', (err, row) => {
        if (row && row.count === 0) {
          const sampleGalleries = [
            {
              title: 'The Hendricks Estate — Private Archive',
              slug: 'the-hendricks-private-archive',
              client_name: 'Eleanor & Arthur Hendricks',
              cover_photo: '/uploads/photos/krishna-01-wedding-01.jpg',
              password: 'hendricks2026',
              download_pin: '8921',
              download_enabled: 1,
              expires_at: '2027-12-31',
              published: 1
            },
            {
              title: 'Amalfi Coast Celebration — Private Gallery',
              slug: 'amalfi-private-gallery',
              client_name: 'Clara & Thomas Sterling',
              cover_photo: '/uploads/photos/krishna-02-wedding-02.jpg',
              password: 'amalfi2026',
              download_pin: '4410',
              download_enabled: 1,
              expires_at: '2027-12-31',
              published: 1
            }
          ];

          const stmt = db.prepare(`INSERT INTO galleries (title, slug, client_name, cover_photo, password, download_pin, download_enabled, expires_at, published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
          sampleGalleries.forEach(g => {
            stmt.run([g.title, g.slug, g.client_name, g.cover_photo, g.password, g.download_pin, g.download_enabled, g.expires_at, g.published]);
          });
          stmt.finalize();
        }
      });

      // Seed Initial Dynamic Compositions using Approved Local Media
      db.get('SELECT COUNT(*) as count FROM compositions', (err, row) => {
        if (row && row.count === 0) {
          const sampleCompositions = [
            {
              title: 'Sacred Ceremony — First Look',
              slug: 'sacred-ceremony-first-look',
              composition_type: 'floating',
              primary_image: '/uploads/photos/krishna-01-wedding-01.jpg',
              secondary_image: '/uploads/photos/krishna-03-candid-01.jpg',
              tertiary_image: '/uploads/photos/krishna-05-ceremony-01.jpg',
              headline: 'Sacred Vows & Ritual Geometry',
              subtext: 'Documentary coverage of ceremony rituals under natural warm light.',
              location: 'Royal Estate',
              category: 'Wedding',
              animation_type: 'clip-up',
              sort_order: 1,
              published: 1,
              homepage_visible: 1
            },
            {
              title: 'Golden Hour Couple Monogram',
              slug: 'golden-hour-couple-monogram',
              composition_type: 'split',
              primary_image: '/uploads/photos/krishna-02-wedding-02.jpg',
              secondary_image: '/uploads/photos/krishna-06-reception-01.jpg',
              tertiary_image: '',
              headline: 'Golden Hour Contour',
              subtext: 'Intimate couple portraiture captured during sunset transition.',
              location: 'Sunset Grounds',
              category: 'Wedding',
              animation_type: 'parallax',
              sort_order: 2,
              published: 1,
              homepage_visible: 1
            },
            {
              title: 'High Desert Architectural Study',
              slug: 'high-desert-architectural-study',
              composition_type: 'collage',
              primary_image: '/uploads/photos/krishna-editorial-01.jpg',
              secondary_image: '/uploads/photos/krishna-portrait-hero.jpeg',
              tertiary_image: '/uploads/photos/krishna-ceremony-hero.jpg',
              headline: 'Geometric Shadow Intersect',
              subtext: 'Minimal architectural facade and interior shadow studies.',
              location: 'Marfa',
              category: 'Editorial',
              animation_type: 'scale-up',
              sort_order: 3,
              published: 1,
              homepage_visible: 1
            }
          ];

          const stmt = db.prepare(`INSERT INTO compositions (title, slug, composition_type, primary_image, secondary_image, tertiary_image, headline, subtext, location, category, animation_type, sort_order, published, homepage_visible) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
          sampleCompositions.forEach(c => {
            stmt.run([c.title, c.slug, c.composition_type, c.primary_image, c.secondary_image, c.tertiary_image, c.headline, c.subtext, c.location, c.category, c.animation_type, c.sort_order, c.published, c.homepage_visible]);
          });
          stmt.finalize();
        }
      });

      // 12. Signature Experiences Showcase Table
      db.run(`CREATE TABLE IF NOT EXISTS signature_experiences (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT,
        image_path TEXT NOT NULL,
        location TEXT,
        featured INTEGER DEFAULT 1,
        published INTEGER DEFAULT 1,
        sort_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Seed Signature Experiences if empty
      db.get('SELECT COUNT(*) as count FROM signature_experiences', [], (err, row) => {
        if (!err && row.count === 0) {
          const sampleSigExp = [
            {
              title: 'The Amalfi Elegance',
              category: 'WEDDINGS',
              description: 'An intimate cliffside celebration overlooking the Tyrrhenian Sea, captured in soft Mediterranean light and timeless film tones.',
              image_path: '/uploads/photos/krishna-ref-photo-007.jpg',
              location: 'Positano, Italy',
              sort_order: 1
            },
            {
              title: 'Château de Chantilly',
              category: 'DESTINATION STORIES',
              description: 'A grand royal estate romance framed by classical French architecture, reflective grand canals, and dusk champagne glow.',
              image_path: '/uploads/photos/krishna-ref-photo-008.jpg',
              location: 'Chantilly, France',
              sort_order: 2
            },
            {
              title: 'Kyoto Sanctuary',
              category: 'EDITORIAL PORTRAITS',
              description: 'Quiet morning ceremony studies tucked within bamboo groves and historic wooden shrines in the ancient capital.',
              image_path: '/uploads/photos/krishna-ref-photo-009.jpg',
              location: 'Kyoto, Japan',
              sort_order: 3
            },
            {
              title: 'Highland Reverie',
              category: 'ENGAGEMENTS',
              description: 'Atmospheric mist and dramatic mountain crests setting the scene for an editorial pre-wedding journey.',
              image_path: '/uploads/photos/krishna-ref-photo-010.jpg',
              location: 'Isle of Skye, Scotland',
              sort_order: 4
            },
            {
              title: 'Santorini Twilight',
              category: 'PRE-WEDDINGS',
              description: 'Sculptural white marble terraces bathed in golden hour warmth, reflecting volcanic coastlines.',
              image_path: '/uploads/photos/krishna-ref-photo-011.jpg',
              location: 'Oia, Greece',
              sort_order: 5
            },
            {
              title: 'Tuscan Sunsets',
              category: 'WEDDING FILMS',
              description: 'Rolling cypress-lined hills and centuries-old vineyards providing an ethereal backdrop for fine-art videography.',
              image_path: '/uploads/photos/krishna-ref-photo-012.jpg',
              location: 'Val d’Orcia, Italy',
              sort_order: 6
            }
          ];

          const stmt = db.prepare(`INSERT INTO signature_experiences (title, category, description, image_path, location, sort_order) VALUES (?, ?, ?, ?, ?, ?)`);
          sampleSigExp.forEach(s => {
            stmt.run([s.title, s.category, s.description, s.image_path, s.location, s.sort_order]);
          });
          stmt.finalize();
        }
      });

      resolve();
    });
  });
}

module.exports = {
  getDbConnection,
  initDb
};
