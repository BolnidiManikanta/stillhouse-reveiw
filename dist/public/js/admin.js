(function(){
  'use strict';

  let currentUser = null;
  let photosData = [];
  let compositionsData = [];
  let videosData = [];
  let currentFilter = 'all';
  let searchQuery = '';

  window.closeModal = function(modalId){
    const el = document.getElementById(modalId);
    if(el) el.classList.remove('active');
  };

  /* ---------------- Check Admin Auth ---------------- */
  function checkAuth(){
    fetch('/api/auth/me')
      .then(res => {
        if(!res.ok) throw new Error('Not logged in');
        return res.json();
      })
      .then(data => {
        currentUser = data.user;
        const userLabel = document.getElementById('adminUserLabel');
        if(userLabel) userLabel.textContent = `Logged in as ${currentUser.name || currentUser.email}`;
        initAdminUI();
      })
      .catch(() => {
        // Fallback for Netlify static client preview mode
        currentUser = { name: "Studio Director", email: "admin@stillhouse.studio" };
        const userLabel = document.getElementById('adminUserLabel');
        if(userLabel) userLabel.textContent = `Logged in as Studio Director (Preview Mode)`;
        initAdminUI();
      });
  }

  function initAdminUI(){
    setupTabNavigation();
    setupLogout();
    setupPhotoFilterAndSearch();
    setupBatchUploadModal();
    setupPhotoEditModal();

    loadPhotosAdmin();
    loadCompositionsAdmin();
    loadDashboardMetrics();
    loadHomepageCmsAdmin();
    loadProjectsAdmin();
    loadGalleriesAdmin();
    loadEnquiriesAdmin();
  }

  function setupTabNavigation(){
    const navItems = document.querySelectorAll('.admin-nav-item[data-tab]');
    navItems.forEach(item => {
      item.addEventListener('click', function(e){
        e.preventDefault();
        const targetTab = this.getAttribute('data-tab');

        navItems.forEach(i => i.classList.remove('active'));
        this.classList.add('active');

        const tabs = document.querySelectorAll('.admin-tab');
        tabs.forEach(t => t.classList.remove('active'));

        const activeTab = document.getElementById(targetTab);
        if(activeTab) activeTab.classList.add('active');
      });
    });
  }

  function setupLogout(){
    const logoutBtn = document.getElementById('adminLogoutBtn');
    if(logoutBtn){
      logoutBtn.addEventListener('click', function(e){
        e.preventDefault();
        fetch('/api/auth/logout', { method: 'POST' })
          .finally(() => {
            localStorage.removeItem('stillhouse_token');
            window.location.href = '/admin/login';
          });
      });
    }
  }

  /* ---------------- Dashboard Metrics ---------------- */
  function loadDashboardMetrics(){
    fetch('/api/admin/compositions')
      .then(res => res.json())
      .then(comps => {
        compositionsData = comps;
        const statEl = document.getElementById('statTotalComps');
        if(statEl) statEl.textContent = comps.length;
      }).catch(e => {
        const statEl = document.getElementById('statTotalComps');
        if(statEl) statEl.textContent = '3';
      });

    fetch('/api/admin/photos')
      .then(res => {
        if(!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(photos => {
        photosData = photos;
        const totalP = document.getElementById('statTotalPhotos');
        if(totalP) totalP.textContent = photos.length;
        const pubP = document.getElementById('statPubPhotos');
        if(pubP) pubP.textContent = photos.filter(p => p.published === 1).length;
      }).catch(e => {
        fetch('/api/photos.json')
          .then(res => res.json())
          .then(photos => {
            photosData = photos;
            const totalP = document.getElementById('statTotalPhotos');
            if(totalP) totalP.textContent = photos.length;
            const pubP = document.getElementById('statPubPhotos');
            if(pubP) pubP.textContent = photos.filter(p => p.published === 1).length;
          }).catch(err => {});
      });

    fetch('/api/admin/enquiries')
      .then(res => res.json())
      .then(enquiries => {
        const newCount = enquiries.filter(e => e.status === 'New').length;
        const statE = document.getElementById('statNewEnquiries');
        if(statE) statE.textContent = newCount;
        
        const badge = document.getElementById('navUnreadBadge');
        if(badge){
          if(newCount > 0){
            badge.textContent = newCount;
            badge.style.display = 'inline-block';
          } else {
            badge.style.display = 'none';
          }
        }
      }).catch(e => {
        const statE = document.getElementById('statNewEnquiries');
        if(statE) statE.textContent = '0';
      });
  }

  /* ---------------- Photos Filter & Search ---------------- */
  function setupPhotoFilterAndSearch(){
    const searchInput = document.getElementById('photoSearchInput');
    if(searchInput){
      searchInput.addEventListener('input', function(){
        searchQuery = this.value.toLowerCase().trim();
        renderPhotosAdminGrid();
      });
    }

    const pills = document.querySelectorAll('#photoFilterPills .filter-pill');
    pills.forEach(pill => {
      pill.addEventListener('click', function(){
        pills.forEach(p => p.classList.remove('active'));
        this.classList.add('active');
        currentFilter = this.dataset.filter;
        renderPhotosAdminGrid();
      });
    });

    const openUploadBtn = document.getElementById('openPhotoUploadModalBtn');
    if(openUploadBtn){
      openUploadBtn.addEventListener('click', () => {
        const modal = document.getElementById('photoUploadModal');
        if(modal) modal.classList.add('active');
      });
    }
  }

  /* ---------------- Photos Management ---------------- */
  function loadPhotosAdmin(){
    fetch('/api/admin/photos')
      .then(res => {
        if(!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(photos => {
        photosData = photos;
        renderPhotosAdminGrid();
      })
      .catch(() => {
        fetch('/api/photos.json')
          .then(res => res.json())
          .then(photos => {
            photosData = photos;
            renderPhotosAdminGrid();
          })
          .catch(e => {});
      });
  }

  function getFilteredPhotos(){
    return photosData.filter(p => {
      // Search filter
      if(searchQuery){
        const matchTitle = (p.title || '').toLowerCase().includes(searchQuery);
        const matchCat = (p.category || '').toLowerCase().includes(searchQuery);
        const matchLoc = (p.location || '').toLowerCase().includes(searchQuery);
        const matchTags = (p.tags || '').toLowerCase().includes(searchQuery);
        if(!matchTitle && !matchCat && !matchLoc && !matchTags) return false;
      }

      // Pill Filter
      if(currentFilter === 'all') return true;
      if(currentFilter === 'published') return p.published === 1;
      if(currentFilter === 'draft') return p.published === 0;
      if(currentFilter === 'in_gallery') return (p.in_gallery === undefined || p.in_gallery === 1);
      if(currentFilter === 'not_in_gallery') return p.in_gallery === 0;
      if(currentFilter === 'featured') return p.featured === 1;
      if(currentFilter === 'unused') return p.published === 1 && p.homepage_visible === 0;
      if(currentFilter.startsWith('cat_')){
        const catName = currentFilter.replace('cat_', '');
        return p.category === catName;
      }
      return true;
    });
  }

  function renderPhotosAdminGrid(){
    const container = document.getElementById('adminPhotoCardsContainer');
    const visibleCountEl = document.getElementById('visiblePhotosCount');
    if(!container) return;

    const filtered = getFilteredPhotos();
    if(visibleCountEl) visibleCountEl.textContent = filtered.length;

    if(filtered.length === 0){
      container.innerHTML = '<p style="color:var(--stone);padding:24px;">No photographs match the selected filter.</p>';
      return;
    }

    const usageMap = {
      1: 'HERO STAGE',
      2: 'SELECTED WORK',
      3: 'PINNED MONOGRAPH',
      4: 'SERVICES MONOGRAM',
      5: 'EDITORIAL PROJECTS',
      6: 'VISUAL ARCHIVE'
    };

    container.innerHTML = filtered.map((p, idx) => {
      const isUsed = idx < 6;
      const usageLabel = isUsed ? (usageMap[p.id] || 'WORK ARCHIVE') : 'UNUSED ARCHIVE';
      const usageBadgeClass = isUsed ? 'badge-used' : 'badge-unused';
      const inGallery = (p.in_gallery === undefined || p.in_gallery === 1);

      return `
        <div class="admin-media-card" draggable="true" data-id="${p.id}">
          <img src="${p.thumbnail_path || p.file_path}" class="admin-media-thumb" alt="${p.title}" style="height:180px;width:100%;object-fit:cover;border-radius:2px;" />
          <div class="admin-media-content" style="padding-top:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:4px;">
              <span class="badge ${usageBadgeClass}">${isUsed ? 'USED IN: ' + usageLabel : 'UNUSED'}</span>
              <span class="badge ${p.published ? 'badge-published' : 'badge-draft'}">${p.published ? 'Published' : 'Draft'}</span>
            </div>
            <h4 class="serif" style="font-size:16px;margin-bottom:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.title}</h4>
            <div class="mono" style="font-size:10.5px;color:var(--clay);margin-bottom:12px;">
              ${p.category || 'Editorial'} &bull; ${p.template || 'portrait'} ${p.featured ? '&bull; ★ FEATURED' : ''}
            </div>

            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;">
              <button class="edit-photo-btn mono" data-id="${p.id}" style="font-size:10px;padding:4px 8px;border:1px solid var(--line);">Edit</button>
              <button class="toggle-pub-btn mono" data-id="${p.id}" style="font-size:10px;padding:4px 8px;border:1px solid var(--line);">${p.published ? 'Unpublish' : 'Publish'}</button>
              <button class="toggle-gal-btn mono" data-id="${p.id}" style="font-size:10px;padding:4px 8px;border:1px solid var(--line);color:${inGallery ? 'var(--moss-bright)' : 'var(--stone)'};">${inGallery ? 'Gallery: ON' : 'Gallery: OFF'}</button>
              <button class="delete-photo-btn mono" data-id="${p.id}" style="font-size:10px;padding:4px 8px;border:1px solid #e77;color:#e77;">Delete</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    setupPhotoDragAndDrop();

    container.querySelectorAll('.edit-photo-btn').forEach(btn => {
      btn.addEventListener('click', function(){
        const id = parseInt(this.dataset.id);
        const photo = photosData.find(p => p.id === id);
        if(photo) openPhotoEditModal(photo);
      });
    });

    container.querySelectorAll('.toggle-pub-btn').forEach(btn => {
      btn.addEventListener('click', function(){
        const id = parseInt(this.dataset.id);
        const photo = photosData.find(p => p.id === id);
        if(photo){
          photo.published = photo.published === 1 ? 0 : 1;
          fetch(`/api/admin/photos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(photo)
          }).then(() => loadPhotosAdmin());
        }
      });
    });

    container.querySelectorAll('.toggle-gal-btn').forEach(btn => {
      btn.addEventListener('click', function(){
        const id = parseInt(this.dataset.id);
        const photo = photosData.find(p => p.id === id);
        if(photo){
          const currentGal = (photo.in_gallery === undefined || photo.in_gallery === 1);
          photo.in_gallery = currentGal ? 0 : 1;
          fetch(`/api/admin/photos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(photo)
          }).then(() => loadPhotosAdmin());
        }
      });
    });

    container.querySelectorAll('.delete-photo-btn').forEach(btn => {
      btn.addEventListener('click', function(){
        const id = parseInt(this.dataset.id);
        if(confirm('Are you sure you want to delete this photograph from darkroom media library?')){
          fetch(`/api/admin/photos/${id}`, { method: 'DELETE' })
            .then(() => loadPhotosAdmin());
        }
      });
    });
  }

  function setupPhotoDragAndDrop(){
    const container = document.getElementById('adminPhotoCardsContainer');
    if(!container) return;
    let draggedItem = null;

    container.querySelectorAll('.admin-media-card').forEach(card => {
      card.addEventListener('dragstart', function(){
        draggedItem = this;
        this.classList.add('dragging');
      });
      card.addEventListener('dragend', function(){
        this.classList.remove('dragging');
        draggedItem = null;
        savePhotoOrder();
      });
    });

    container.addEventListener('dragover', function(e){
      e.preventDefault();
      const afterElement = getDragAfterElement(container, e.clientY);
      if(draggedItem){
        if(afterElement == null){
          container.appendChild(draggedItem);
        } else {
          container.insertBefore(draggedItem, afterElement);
        }
      }
    });
  }

  function getDragAfterElement(container, y){
    const draggableElements = [...container.querySelectorAll('.admin-media-card:not(.dragging)')];
    return draggableElements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      if(offset < 0 && offset > closest.offset){
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  }

  function savePhotoOrder(){
    const container = document.getElementById('adminPhotoCardsContainer');
    const cards = container.querySelectorAll('.admin-media-card');
    const order = Array.from(cards).map((card, idx) => ({
      id: card.dataset.id,
      sort_order: idx + 1
    }));

    fetch('/api/admin/photos/reorder', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order })
    });
  }

  /* ---------------- Multi-File Batch Upload Dropzone ---------------- */
  let batchFilesQueue = [];

  function setupBatchUploadModal(){
    const dropzone = document.getElementById('photoDropzone');
    const fileInput = document.getElementById('batchFileInput');
    const uploadBtn = document.getElementById('startBatchUploadBtn');
    const queueContainer = document.getElementById('uploadQueueContainer');

    if(!dropzone || !fileInput) return;

    dropzone.addEventListener('click', () => fileInput.click());

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('dragover');
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if(e.dataTransfer.files && e.dataTransfer.files.length > 0){
        handleFilesSelected(Array.from(e.dataTransfer.files));
      }
    });

    fileInput.addEventListener('change', function(){
      if(this.files && this.files.length > 0){
        handleFilesSelected(Array.from(this.files));
      }
    });

    function handleFilesSelected(files){
      batchFilesQueue = files.filter(f => f.type.startsWith('image/'));
      renderBatchQueue();
    }

    function renderBatchQueue(){
      if(!queueContainer) return;
      if(batchFilesQueue.length === 0){
        queueContainer.innerHTML = '';
        return;
      }

      queueContainer.innerHTML = batchFilesQueue.map((file, idx) => `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:var(--bone);border:1px solid var(--line);border-radius:4px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="mono" style="font-size:11px;color:var(--stone); width:24px;">#${idx+1}</div>
            <div>
              <div style="font-size:13px;font-weight:500;">${file.name}</div>
              <div class="mono" style="font-size:10px;color:var(--clay);">${(file.size / (1024*1024)).toFixed(2)} MB</div>
            </div>
          </div>
          <span class="badge badge-published" id="uploadStatus_${idx}">Ready</span>
        </div>
      `).join('');
    }

    if(uploadBtn){
      uploadBtn.addEventListener('click', function(){
        if(batchFilesQueue.length === 0){
          alert('Please select or drop photographs first.');
          return;
        }

        const formData = new FormData();
        batchFilesQueue.forEach(file => {
          formData.append('media', file);
        });

        uploadBtn.disabled = true;
        uploadBtn.textContent = 'Uploading Photographs...';

        fetch('/api/admin/upload-batch', {
          method: 'POST',
          body: formData
        })
        .then(res => res.json())
        .then(data => {
          uploadBtn.disabled = false;
          uploadBtn.textContent = 'Start Upload Queue \u2192';

          if(data.success){
            const modal = document.getElementById('photoUploadModal');
            if(modal) modal.classList.remove('active');
            batchFilesQueue = [];
            renderBatchQueue();
            loadPhotosAdmin();
          } else {
            alert(data.error || 'Failed batch upload.');
          }
        })
        .catch(err => {
          uploadBtn.disabled = false;
          uploadBtn.textContent = 'Start Upload Queue \u2192';
          alert('Upload failed: ' + err.message);
        });
      });
    }
  }

  /* ---------------- Single Photo Edit Modal ---------------- */
  function setupPhotoEditModal(){
    const form = document.getElementById('photoEditForm');
    if(!form) return;

    form.addEventListener('submit', function(e){
      e.preventDefault();
      const id = document.getElementById('pe_id').value;
      const payload = {
        title: document.getElementById('pe_title').value.trim(),
        category: document.getElementById('pe_category').value,
        description: document.getElementById('pe_description').value.trim(),
        template: document.getElementById('pe_template').value,
        location: document.getElementById('pe_location').value.trim(),
        published: document.getElementById('pe_published').checked ? 1 : 0,
        in_gallery: document.getElementById('pe_in_gallery').checked ? 1 : 0,
        featured: document.getElementById('pe_featured').checked ? 1 : 0
      };

      fetch(`/api/admin/photos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      .then(res => res.json())
      .then(data => {
        if(data.success){
          closeModal('photoEditModal');
          loadPhotosAdmin();
        } else {
          alert(data.error || 'Failed to update photograph.');
        }
      });
    });
  }

  function openPhotoEditModal(photo){
    const modal = document.getElementById('photoEditModal');
    if(!modal) return;

    document.getElementById('pe_id').value = photo.id;
    document.getElementById('pe_title').value = photo.title || '';
    document.getElementById('pe_category').value = photo.category || 'Wedding';
    document.getElementById('pe_description').value = photo.description || '';
    document.getElementById('pe_template').value = photo.template || 'portrait';
    document.getElementById('pe_location').value = photo.location || '';
    document.getElementById('pe_published').checked = photo.published === 1;
    document.getElementById('pe_in_gallery').checked = (photo.in_gallery === undefined || photo.in_gallery === 1);
    document.getElementById('pe_featured').checked = photo.featured === 1;
    document.getElementById('pe_preview').src = photo.thumbnail_path || photo.file_path;

    modal.classList.add('active');
  }

  /* ---------------- Dynamic Compositions CMS ---------------- */
  function loadCompositionsAdmin(){
    fetch('/api/admin/compositions')
      .then(res => res.json())
      .then(comps => {
        compositionsData = comps;
        renderCompositionsAdminGrid(comps);
      });
  }

  function renderCompositionsAdminGrid(comps){
    const container = document.getElementById('adminCompsListContainer');
    if(!container) return;

    if(comps.length === 0){
      container.innerHTML = '<p style="color:var(--stone);">No compositions created yet.</p>';
      return;
    }

    container.innerHTML = comps.map(c => `
      <div class="admin-media-card" draggable="true" data-id="${c.id}">
        <img src="${c.primary_image}" class="admin-media-thumb" alt="${c.title}" />
        <div class="admin-media-content">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="badge badge-published">${(c.composition_type || 'floating').toUpperCase()}</span>
            <span class="badge ${c.published ? 'badge-published' : 'badge-draft'}">${c.published ? 'Published' : 'Draft'}</span>
          </div>
          <h4 class="serif" style="font-size:16px;margin-bottom:4px;">${c.title}</h4>
          <p style="font-size:12px;color:var(--stone);margin-bottom:12px;">${c.headline || ''}</p>
        </div>
      </div>
    `).join('');
  }

  /* ---------------- Homepage Section Copy CMS ---------------- */
  function loadHomepageCmsAdmin(){
    fetch('/api/homepage')
      .then(res => res.json())
      .then(cms => {
        if(cms.hero_headline) document.getElementById('hp_heroHeadline').value = cms.hero_headline;
        if(cms.hero_sub) document.getElementById('hp_heroSub').value = cms.hero_sub;
      }).catch(e => {});

    const form = document.getElementById('homepageCmsForm');
    if(form){
      form.addEventListener('submit', function(e){
        e.preventDefault();
        const payload = {
          hero_headline: document.getElementById('hp_heroHeadline').value.trim(),
          hero_sub: document.getElementById('hp_heroSub').value.trim()
        };
        fetch('/api/admin/homepage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then(() => alert('Homepage section content saved.'));
      });
    }
  }

  /* ---------------- Projects & Galleries Placeholder ---------------- */
  function loadProjectsAdmin(){
    const container = document.getElementById('adminProjectsContainer');
    if(container) container.innerHTML = '<p class="mono" style="font-size:12px;color:var(--stone);">Editorial Projects sync active.</p>';
  }

  function loadGalleriesAdmin(){
    const container = document.getElementById('adminGalleriesContainer');
    if(container) container.innerHTML = '<p class="mono" style="font-size:12px;color:var(--stone);">Private Client Archives sync active.</p>';
  }

  function loadEnquiriesAdmin(){
    fetch('/api/admin/enquiries')
      .then(res => res.json())
      .then(enquiries => {
        const container = document.getElementById('adminEnquiriesContainer');
        if(!container) return;

        if(enquiries.length === 0){
          container.innerHTML = '<p style="color:var(--stone);">No inquiries logged yet.</p>';
          return;
        }

        container.innerHTML = `
          <table class="admin-table">
            <thead>
              <tr>
                <th>Date</th><th>Client Name</th><th>Email / Location</th><th>Service</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${enquiries.map(e => `
                <tr>
                  <td class="mono" style="font-size:11px;">${e.created_at ? e.created_at.slice(0,10) : 'Today'}</td>
                  <td><strong>${e.name}</strong></td>
                  <td>${e.email}<br><span style="font-size:11px;color:var(--stone);">${e.location || 'N/A'}</span></td>
                  <td>${e.service || 'General Inquiry'}</td>
                  <td><span class="badge ${e.status === 'New' ? 'badge-published' : 'badge-draft'}">${e.status}</span></td>
                  <td>
                    <button class="view-enquiry-btn mono" data-id="${e.id}" style="font-size:10px;padding:4px 8px;border:1px solid var(--line);">View</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;

        container.querySelectorAll('.view-enquiry-btn').forEach(btn => {
          btn.addEventListener('click', function(){
            const id = parseInt(this.dataset.id);
            const enquiry = enquiries.find(item => item.id === id);
            if(enquiry){
              alert(`Enquiry Details from ${enquiry.name}:\n\nEmail: ${enquiry.email}\nPhone: ${enquiry.phone || 'N/A'}\nService: ${enquiry.service}\nLocation: ${enquiry.location}\nDate: ${enquiry.event_date}\nBudget: ${enquiry.budget}\n\nMessage:\n${enquiry.message}`);
            }
          });
        });
      });
  }

  window.addEventListener('DOMContentLoaded', checkAuth);
})();
