const http = require('http');
const url = require('url');
const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, 'apartments.json');
const PORT = process.env.PORT || 3000;

async function readData() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

async function writeData(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function sendJSON(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(body));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => data += chunk);
    req.on('end', () => {
      if (!data) return resolve(null);
      try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const parts = parsed.pathname.replace(/^\//, '').split('/').filter(Boolean);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  try {
    if (parts[0] === 'apartments') {
      const data = await readData();

      // GET /apartments or GET /apartments?id= or with query params
      if (req.method === 'GET' && parts.length === 1) {
        // optional filters: location, maxPrice, minBeds, fuzzy
        const { location, maxPrice, minBeds, fuzzy } = parsed.query;
        let results = data;
        if (location) {
          const q = location.toLowerCase();
          results = results.filter(a => {
            const loc = (a.location || '').toLowerCase();
            const matches = fuzzy === 'true' ? loc.includes(q) : loc === q;
            return matches;
          });
        }
        if (maxPrice) results = results.filter(a => a.price <= Number(maxPrice));
        if (minBeds) results = results.filter(a => a.beds >= Number(minBeds));
        return sendJSON(res, 200, results);
      }

      // GET /apartments/:id
      if (req.method === 'GET' && parts.length === 2) {
        const id = parts[1];
        const found = data.find(a => String(a.id) === String(id));
        if (!found) return sendJSON(res, 404, { error: 'Not found' });
        return sendJSON(res, 200, found);
      }

      // POST /apartments  create
      if (req.method === 'POST' && parts.length === 1) {
        const body = await parseBody(req);
        if (!body || !body.name || !body.location) return sendJSON(res, 400, { error: 'Invalid body' });
        const nextId = data.reduce((m, a) => Math.max(m, a.id || 0), 0) + 1;
        const apt = { id: nextId, name: body.name, location: body.location, price: Number(body.price) || 0, beds: Number(body.beds) || 0 };
        data.push(apt);
        await writeData(data);
        return sendJSON(res, 201, apt);
      }

      // PUT /apartments/:id update
      if (req.method === 'PUT' && parts.length === 2) {
        const id = parts[1];
        const idx = data.findIndex(a => String(a.id) === String(id));
        if (idx === -1) return sendJSON(res, 404, { error: 'Not found' });
        const body = await parseBody(req);
        data[idx] = { ...data[idx], ...(body || {}) };
        await writeData(data);
        return sendJSON(res, 200, data[idx]);
      }

      // DELETE /apartments/:id
      if (req.method === 'DELETE' && parts.length === 2) {
        const id = parts[1];
        const idx = data.findIndex(a => String(a.id) === String(id));
        if (idx === -1) return sendJSON(res, 404, { error: 'Not found' });
        const removed = data.splice(idx, 1)[0];
        await writeData(data);
        return sendJSON(res, 200, removed);
      }
    }

    // default
    sendJSON(res, 404, { error: 'Not found' });
  } catch (err) {
    console.error(err);
    sendJSON(res, 500, { error: 'Server error' });
  }
});

server.listen(PORT, () => console.log(`Apartments API listening on http://localhost:${PORT}`));
