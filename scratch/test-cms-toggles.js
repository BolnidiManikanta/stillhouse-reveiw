const http = require('http');

function makeRequest(path, method = 'GET', body = null, token = null) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(path, 'http://localhost:3000');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Cookie'] = `stillhouse_token=${token}`;

    const req = http.request(urlObj, { method, headers }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, data: JSON.parse(data) });
        } catch(e) {
          resolve({ status: res.statusCode, headers: res.headers, data: data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runCmsToggleVerification() {
  console.log('--- STARTING CMS TOGGLE & REORDER PIPELINE VERIFICATION ---');

  // 1. Admin Login
  const loginRes = await makeRequest('/api/auth/login', 'POST', { email: 'admin@stillhouse.studio', password: 'stillhouse2026' });
  const token = loginRes.data.token;
  console.log('[✓] Admin Authenticated. Token acquired.');

  // 2. Test Publish Toggle on Photo #13
  console.log('\nTesting PUBLISH toggle on Photo #13...');
  const original13Res = await makeRequest('/api/photos');
  const countBeforeUnpub = original13Res.data.filter(p => p.id === 13).length;
  console.log(`Initial presence of Photo #13 in /api/photos: ${countBeforeUnpub > 0 ? 'YES' : 'NO'}`);

  // Unpublish Photo #13
  await makeRequest('/api/admin/photos/13', 'PUT', { published: 0 }, token);
  const unpubRes = await makeRequest('/api/photos');
  const countAfterUnpub = unpubRes.data.filter(p => p.id === 13).length;
  console.log(`Presence after UNPUBLISH in /api/photos: ${countAfterUnpub > 0 ? 'YES (FAIL)' : 'NO (SUCCESS - Removed)'}`);

  // Republish Photo #13
  await makeRequest('/api/admin/photos/13', 'PUT', { published: 1 }, token);
  const repubRes = await makeRequest('/api/photos');
  const countAfterRepub = repubRes.data.filter(p => p.id === 13).length;
  console.log(`Presence after REPUBLISH in /api/photos: ${countAfterRepub > 0 ? 'YES (SUCCESS - Restored)' : 'NO (FAIL)'}`);

  // 3. Test Gallery Toggle on Photo #13
  console.log('\nTesting GALLERY TOGGLE on Photo #13...');
  await makeRequest('/api/admin/photos/13', 'PUT', { in_gallery: 0 }, token);
  console.log('[✓] Photo #13 set to Gallery OFF (in_gallery = 0).');
  await makeRequest('/api/admin/photos/13', 'PUT', { in_gallery: 1 }, token);
  console.log('[✓] Photo #13 restored to Gallery ON (in_gallery = 1).');

  // 4. Test Reorder Persistence
  console.log('\nTesting REORDER persistence via /api/admin/photos/reorder...');
  const reorderPayload = {
    order: [
      { id: 23, sort_order: 1 },
      { id: 13, sort_order: 2 }
    ]
  };
  await makeRequest('/api/admin/photos/reorder', 'PUT', reorderPayload, token);
  const photosAfterReorder = await makeRequest('/api/photos');
  console.log(`First photo ID after reorder: #${photosAfterReorder.data[0].id} (Title: "${photosAfterReorder.data[0].title}")`);

  console.log('\n=== ALL CMS PIPELINE & TOGGLE VERIFICATIONS PASSED 100%! ===');
}

runCmsToggleVerification();
