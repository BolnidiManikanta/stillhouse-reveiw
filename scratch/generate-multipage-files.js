const fs = require('fs');
const path = require('path');

const rootDir = 'c:/Users/99220/OneDrive/Documents/photography website';
const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');

// Extract head, loader, header, footer, modal, script tags
const headPart = indexHtml.substring(0, indexHtml.indexOf('<header id="nav">'));
const footerPart = indexHtml.substring(indexHtml.indexOf('<!-- STUDIO MONOLOGUE QUOTE ABOVE FOOTER -->'));

const commonHeader = `<header id="nav">
  <a href="index.html" class="brand">Stillhouse<small>STUDIO</small></a>
  <nav class="links">
    <a href="work.html">Work</a>
    <a href="services.html">Services</a>
    <a href="projects.html">Projects</a>
    <a href="films.html">Films</a>
    <a href="archive.html">Archive</a>
    <a href="about.html">Studio</a>
    <a href="contact.html">Contact</a>
  </nav>
  <div style="display:flex;align-items:center;gap:12px;">
    <a href="/admin/login" class="liquid-button liquid-button-dark sheen magnetic studio-auth-btn">Studio Login</a>
    <a href="contact.html" class="liquid-button sheen magnetic">Enquire</a>
    <button class="mobile-nav-toggle" id="mobileNavToggle">Menu</button>
  </div>
</header>

<!-- Mobile Navigation Menu Overlay -->
<div class="mobile-menu-overlay" id="mobileMenuOverlay">
  <a href="index.html">Home</a>
  <a href="work.html">Selected Work</a>
  <a href="services.html">Services</a>
  <a href="projects.html">Editorial Projects</a>
  <a href="films.html">Films Archive</a>
  <a href="archive.html">Visual Archive</a>
  <a href="about.html">About Studio</a>
  <a href="contact.html">Contact Us</a>
</div>`;

function getSectionContent(sectionId) {
  const startTag = `<section id="${sectionId}"`;
  const startIdx = indexHtml.indexOf(startTag);
  if (startIdx === -1) return '';
  let endIdx = indexHtml.indexOf('</section>', startIdx);
  return indexHtml.substring(startIdx, endIdx + 10);
}

function buildPageHtml(title, sectionContent) {
  const customHead = headPart.replace('<title>Stillhouse — Fine Art, Editorial &amp; Wedding Photography Studio</title>', `<title>${title}</title>`);
  return customHead + commonHeader + '\n\n<main class="wrap" style="padding-top:120px;">\n' + sectionContent + '\n</main>\n\n' + footerPart;
}

// 1. services.html
const servicesContent = getSectionContent('services-section');
fs.writeFileSync(path.join(rootDir, 'services.html'), buildPageHtml('Services — Stillhouse Luxury Photography Studio', servicesContent));

// 2. work.html & projects.html
const workContent = getSectionContent('work-section');
fs.writeFileSync(path.join(rootDir, 'work.html'), buildPageHtml('Work Portfolio — Stillhouse Photography Studio', workContent));
fs.writeFileSync(path.join(rootDir, 'projects.html'), buildPageHtml('Editorial Projects — Stillhouse Photography Studio', workContent));

// 3. films.html
const filmsContent = getSectionContent('films-section');
fs.writeFileSync(path.join(rootDir, 'films.html'), buildPageHtml('Films Motion Archive — Stillhouse Photography Studio', filmsContent));

// 4. archive.html
const archiveContent = getSectionContent('archive-section');
fs.writeFileSync(path.join(rootDir, 'archive.html'), buildPageHtml('Visual Archive — Stillhouse Photography Studio', archiveContent));

// 5. about.html & studio.html
const aboutContent = getSectionContent('about-section');
fs.writeFileSync(path.join(rootDir, 'about.html'), buildPageHtml('About Studio — Stillhouse Photography Studio', aboutContent));
fs.writeFileSync(path.join(rootDir, 'studio.html'), buildPageHtml('Studio Atelier — Stillhouse Photography Studio', aboutContent));

// 6. contact.html
const contactContent = getSectionContent('contact-section');
fs.writeFileSync(path.join(rootDir, 'contact.html'), buildPageHtml('Contact Private Concierge — Stillhouse Photography Studio', contactContent));

console.log('✓ Pure Multi-Page Architecture HTML files generated successfully!');
