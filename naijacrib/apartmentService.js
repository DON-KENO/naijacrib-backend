const LOCAL = require('./apartments.json');

async function tryFetch(path, options = {}) {
  try {
    const res = await fetch('http://localhost:3000' + path, options);
    if (!res.ok) throw new Error('bad');
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function getApartments() {
  const remote = await tryFetch('/apartments');
  return remote || LOCAL;
}

async function findById(id) {
  const remote = await tryFetch('/apartments/' + id);
  if (remote) return remote;
  return LOCAL.find(a => String(a.id) === String(id));
}

async function search(location, maxPrice = Number.MAX_SAFE_INTEGER, minBeds = 0, fuzzy = false) {
  const qs = [];
  if (location) qs.push('location=' + encodeURIComponent(location));
  if (maxPrice !== Number.MAX_SAFE_INTEGER) qs.push('maxPrice=' + encodeURIComponent(maxPrice));
  if (minBeds) qs.push('minBeds=' + encodeURIComponent(minBeds));
  if (fuzzy) qs.push('fuzzy=true');
  const qstr = qs.length ? ('?' + qs.join('&')) : '';
  const remote = await tryFetch('/apartments' + qstr);
  if (remote) return remote;
  // fallback local search
  if (!location) return LOCAL.filter(a => a.price <= maxPrice && a.beds >= minBeds);
  const q = location.toLowerCase();
  return LOCAL.filter(a => {
    const loc = (a.location || '').toLowerCase();
    const matches = fuzzy ? loc.includes(q) : loc === q;
    return matches && a.price <= maxPrice && a.beds >= minBeds;
  });
}

async function createApartment(body) {
  const remote = await tryFetch('/apartments', { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } });
  if (remote) return remote;
  // fallback: add to local (not persisted)
  const nextId = LOCAL.reduce((m, a) => Math.max(m, a.id || 0), 0) + 1;
  const apt = { id: nextId, ...body };
  LOCAL.push(apt);
  return apt;
}

module.exports = { getApartments, findById, search, createApartment };
