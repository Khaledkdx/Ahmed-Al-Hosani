// Store (inventory): materials by category, quantity per location, transfer requests.
// location 0 is the main store; any other location id is a project id.

const MONTH_RE = /^\d{4}-\d{2}$/;
const MAIN_STORE = { id: 0, name: 'المخزن الرئيسي', color: '#5B6B7F' };
const MAX_PENDING_PER_ENGINEER = 20;

export function storeRoutes({ fail, json, str, body, requireAdmin }) {
  const now = () => new Date().toISOString();
  const bool = v => (v ? 1 : 0);
  const icon = v => (typeof v === 'string' && /^[a-z]{2,20}$/.test(v) ? v : null);

  function qty(v) {
    const n = Math.round(Number(v) * 1000) / 1000;
    if (!Number.isFinite(n) || n <= 0 || n > 1e9) fail(400, 'Quantity must be more than zero');
    return n;
  }
  const locId = v => { const n = Number(v); if (!Number.isInteger(n) || n < 0) fail(400, 'Bad location'); return n; };

  async function requireLocation(env, id, activeOnly) {
    if (id === 0) return;
    const p = await env.DB.prepare('SELECT active FROM projects WHERE id = ?1').bind(id).first();
    if (!p || (activeOnly && !p.active)) fail(400, 'Location not found');
  }
  async function requireItem(env, id, activeOnly) {
    const it = await env.DB.prepare('SELECT * FROM store_items WHERE id = ?1').bind(Number(id) || 0).first();
    if (!it || (activeOnly && !it.active)) fail(404, 'Material not found');
    return it;
  }
  async function available(env, itemId, location) {
    const r = await env.DB.prepare('SELECT qty FROM store_stock WHERE item_id = ?1 AND location_id = ?2').bind(itemId, location).first();
    return r ? r.qty : 0;
  }

  async function locations(env, activeOnly) {
    const { results } = await env.DB.prepare(
      `SELECT id, name, color, active FROM projects ${activeOnly ? 'WHERE active = 1' : ''} ORDER BY name`).all();
    return [MAIN_STORE, ...results.map(p => ({ id: p.id, name: p.name, color: p.color, active: !!p.active }))];
  }

  async function catalogue(env, activeOnly) {
    const w = activeOnly ? 'WHERE active = 1' : '';
    const [cats, items, stock] = await env.DB.batch([
      env.DB.prepare(`SELECT id, name, sort, active, icon FROM store_categories ${w} ORDER BY sort, id`),
      env.DB.prepare(`SELECT id, category_id, name, unit, active, icon FROM store_items ${w} ORDER BY id`),
      env.DB.prepare('SELECT item_id, location_id, qty FROM store_stock WHERE qty > 0'),
    ]);
    return {
      categories: cats.results.map(c => ({ ...c, active: !!c.active })),
      items: items.results.map(i => ({ ...i, active: !!i.active })),
      stock: stock.results,
      locations: await locations(env, activeOnly),
    };
  }

  const REQ_SELECT = `SELECT r.id, r.created_at, r.engineer_id, u.name AS engineer, r.item_id, i.name AS item, i.unit,
      r.from_location, r.to_location, r.qty, r.note, r.status, r.decided_at, r.reason
    FROM store_requests r JOIN users u ON u.id = r.engineer_id JOIN store_items i ON i.id = r.item_id`;

  // Moves qty between two locations and logs it, atomically. Later statements only take
  // effect when the first one changed a row (enough stock, and the request still pending).
  function transferStatements(env, { itemId, from, to, q, userId, note, requestId }) {
    const take = requestId
      ? env.DB.prepare(
          `UPDATE store_stock SET qty = round(qty - ?3, 3) WHERE item_id = ?1 AND location_id = ?2 AND qty >= ?3
           AND EXISTS (SELECT 1 FROM store_requests WHERE id = ?4 AND status = 'pending')`).bind(itemId, from, q, requestId)
      : env.DB.prepare(
          'UPDATE store_stock SET qty = round(qty - ?3, 3) WHERE item_id = ?1 AND location_id = ?2 AND qty >= ?3').bind(itemId, from, q);
    return [
      take,
      env.DB.prepare(
        `INSERT INTO store_stock (item_id, location_id, qty) SELECT ?1, ?2, ?3 WHERE changes() > 0
         ON CONFLICT(item_id, location_id) DO UPDATE SET qty = round(qty + excluded.qty, 3)`).bind(itemId, to, q),
      env.DB.prepare(
        `INSERT INTO store_moves (created_at, user_id, type, item_id, from_location, to_location, qty, note, request_id)
         SELECT ?1, ?2, 'transfer', ?3, ?4, ?5, ?6, ?7, ?8 WHERE changes() > 0`).bind(now(), userId, itemId, from, to, q, note || null, requestId || null),
    ];
  }

  // ---------- public (no sign-in) ----------
  async function publicRoute(req, env, url, path, method) {
    if (path === '/api/public/store' && method === 'GET') return json(await catalogue(env, true));

    if (path === '/api/public/store/requests' && method === 'GET') {
      const id = Number(url.searchParams.get('engineer_id')) || 0;
      const { results } = await env.DB.prepare(`${REQ_SELECT} WHERE r.engineer_id = ?1 ORDER BY r.id DESC LIMIT 30`).bind(id).all();
      return json({ requests: results });
    }

    if (path === '/api/public/store/requests' && method === 'POST') {
      const b = await body(req);
      const eng = await env.DB.prepare("SELECT id FROM users WHERE id = ?1 AND active = 1 AND role = 'engineer'").bind(Number(b.engineer_id) || 0).first();
      if (!eng) fail(403, 'This engineer account is not active. Choose your name again.');
      const item = await requireItem(env, b.item_id, true);
      const from = locId(b.from_location), to = locId(b.to_location), q = qty(b.qty);
      if (from === to) fail(400, 'Choose two different locations');
      await requireLocation(env, from, false);
      await requireLocation(env, to, true);
      const have = await available(env, item.id, from);
      if (q > have) fail(400, `Only ${have} ${item.unit} available there`);
      const pending = await env.DB.prepare("SELECT count(*) AS n FROM store_requests WHERE engineer_id = ?1 AND status = 'pending'").bind(eng.id).first();
      if (pending.n >= MAX_PENDING_PER_ENGINEER) fail(429, 'Too many requests are waiting for approval');
      const r = await env.DB.prepare(
        `INSERT INTO store_requests (created_at, engineer_id, item_id, from_location, to_location, qty, note)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`).bind(now(), eng.id, item.id, from, to, q, str(b.note, 300) || null).run();
      return json({ id: r.meta.last_row_id });
    }
    return null;
  }

  // ---------- admin ----------
  async function adminRoute(req, env, url, path, method, user) {
    if (!path.startsWith('/api/store')) return null;
    requireAdmin(user);

    if (path === '/api/store' && method === 'GET') {
      const data = await catalogue(env, false);
      const { results: pending } = await env.DB.prepare(`${REQ_SELECT} WHERE r.status = 'pending' ORDER BY r.id`).all();
      const { results: decided } = await env.DB.prepare(`${REQ_SELECT} WHERE r.status != 'pending' ORDER BY r.decided_at DESC LIMIT 20`).all();
      return json({ ...data, pending, decided });
    }

    let m = path.match(/^\/api\/store\/requests\/(\d+)\/(approve|reject)$/);
    if (m && method === 'POST') {
      const id = Number(m[1]);
      const r = await env.DB.prepare('SELECT * FROM store_requests WHERE id = ?1').bind(id).first();
      if (!r) fail(404, 'Request not found');
      if (r.status !== 'pending') fail(409, 'This request was already decided');
      if (m[2] === 'reject') {
        const reason = str((await body(req)).reason, 300);
        if (!reason) fail(400, 'Write the reason for rejecting');
        await env.DB.prepare(
          "UPDATE store_requests SET status = 'rejected', decided_by = ?2, decided_at = ?3, reason = ?4 WHERE id = ?1 AND status = 'pending'"
        ).bind(id, user.id, now(), reason).run();
        return json({ ok: true });
      }
      await requireLocation(env, r.to_location, false);
      const res = await env.DB.batch([
        ...transferStatements(env, { itemId: r.item_id, from: r.from_location, to: r.to_location, q: r.qty, userId: user.id, note: r.note, requestId: id }),
        env.DB.prepare(
          "UPDATE store_requests SET status = 'approved', decided_by = ?2, decided_at = ?3 WHERE id = ?1 AND status = 'pending' AND changes() > 0"
        ).bind(id, user.id, now()),
      ]);
      if (!res[0].meta.changes) {
        const have = await available(env, r.item_id, r.from_location);
        fail(409, `Not enough stock: only ${have} available now. Reject the request or supply stock first.`);
      }
      return json({ ok: true });
    }

    if (path === '/api/store/categories' && method === 'POST') {
      const cb = await body(req), name = str(cb.name, 80);
      if (!name) fail(400, 'Category name is required');
      if (await env.DB.prepare('SELECT 1 FROM store_categories WHERE name = ?1').bind(name).first()) fail(409, 'This category already exists');
      const r = await env.DB.prepare('INSERT INTO store_categories (name, sort, icon) VALUES (?1, (SELECT COALESCE(MAX(sort), 0) + 1 FROM store_categories), ?2)').bind(name, icon(cb.icon)).run();
      return json({ id: r.meta.last_row_id });
    }
    m = path.match(/^\/api\/store\/categories\/(\d+)$/);
    if (m && method === 'PATCH') {
      const b = await body(req), sets = [], args = [];
      const set = (c, v) => { args.push(v); sets.push(`${c} = ?${args.length}`); };
      if (b.name !== undefined) { const n = str(b.name, 80); if (!n) fail(400, 'Category name is required'); set('name', n); }
      if (b.active !== undefined) set('active', bool(b.active));
      if (b.icon !== undefined) set('icon', icon(b.icon));
      if (sets.length) {
        args.push(Number(m[1]));
        try { await env.DB.prepare(`UPDATE store_categories SET ${sets.join(', ')} WHERE id = ?${args.length}`).bind(...args).run(); }
        catch (e) { if (String(e).includes('UNIQUE')) fail(409, 'This category already exists'); throw e; }
      }
      return json({ ok: true });
    }

    if (path === '/api/store/items' && method === 'POST') {
      const b = await body(req), name = str(b.name, 100), unit = str(b.unit, 20);
      if (!name || !unit) fail(400, 'Material name and unit are required');
      const cat = await env.DB.prepare('SELECT id FROM store_categories WHERE id = ?1').bind(Number(b.category_id) || 0).first();
      if (!cat) fail(400, 'Category not found');
      try {
        const r = await env.DB.prepare('INSERT INTO store_items (category_id, name, unit, icon) VALUES (?1, ?2, ?3, ?4)').bind(cat.id, name, unit, icon(b.icon)).run();
        return json({ id: r.meta.last_row_id });
      } catch (e) { if (String(e).includes('UNIQUE')) fail(409, 'This material already exists in this category'); throw e; }
    }
    m = path.match(/^\/api\/store\/items\/(\d+)$/);
    if (m && method === 'PATCH') {
      const b = await body(req), sets = [], args = [];
      const set = (c, v) => { args.push(v); sets.push(`${c} = ?${args.length}`); };
      if (b.name !== undefined) { const n = str(b.name, 100); if (!n) fail(400, 'Material name is required'); set('name', n); }
      if (b.unit !== undefined) { const u = str(b.unit, 20); if (!u) fail(400, 'Unit is required'); set('unit', u); }
      if (b.active !== undefined) set('active', bool(b.active));
      if (b.icon !== undefined) set('icon', icon(b.icon));
      if (sets.length) {
        args.push(Number(m[1]));
        try { await env.DB.prepare(`UPDATE store_items SET ${sets.join(', ')} WHERE id = ?${args.length}`).bind(...args).run(); }
        catch (e) { if (String(e).includes('UNIQUE')) fail(409, 'This material already exists in this category'); throw e; }
      }
      return json({ ok: true });
    }

    if (path === '/api/store/moves' && method === 'POST') {
      const b = await body(req);
      const item = await requireItem(env, b.item_id, false);
      const note = str(b.note, 300) || null;
      const log = (type, from, to, q) => env.DB.prepare(
        `INSERT INTO store_moves (created_at, user_id, type, item_id, from_location, to_location, qty, note)
         SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8 WHERE changes() > 0`).bind(now(), user.id, type, item.id, from, to, q, note);

      if (b.type === 'supply') {
        const to = locId(b.location), q = qty(b.qty);
        await requireLocation(env, to, false);
        await env.DB.batch([
          env.DB.prepare(`INSERT INTO store_stock (item_id, location_id, qty) VALUES (?1, ?2, ?3)
            ON CONFLICT(item_id, location_id) DO UPDATE SET qty = round(qty + excluded.qty, 3)`).bind(item.id, to, q),
          log('supply', null, to, q),
        ]);
      } else if (b.type === 'consume') {
        const from = locId(b.location), q = qty(b.qty);
        const res = await env.DB.batch([
          env.DB.prepare('UPDATE store_stock SET qty = round(qty - ?3, 3) WHERE item_id = ?1 AND location_id = ?2 AND qty >= ?3').bind(item.id, from, q),
          log('consume', from, null, q),
        ]);
        if (!res[0].meta.changes) fail(409, `Not enough stock: only ${await available(env, item.id, from)} ${item.unit} there`);
      } else if (b.type === 'adjust') {
        const at = locId(b.location);
        const n = Math.round(Number(b.qty) * 1000) / 1000;
        if (!Number.isFinite(n) || n < 0 || n > 1e9) fail(400, 'Quantity cannot be negative');
        await requireLocation(env, at, false);
        await env.DB.batch([
          env.DB.prepare(`INSERT INTO store_stock (item_id, location_id, qty) VALUES (?1, ?2, ?3)
            ON CONFLICT(item_id, location_id) DO UPDATE SET qty = excluded.qty`).bind(item.id, at, n),
          log('adjust', null, at, n),
        ]);
      } else if (b.type === 'transfer') {
        const from = locId(b.from_location), to = locId(b.to_location), q = qty(b.qty);
        if (from === to) fail(400, 'Choose two different locations');
        await requireLocation(env, to, false);
        const res = await env.DB.batch(transferStatements(env, { itemId: item.id, from, to, q, userId: user.id, note }));
        if (!res[0].meta.changes) fail(409, `Not enough stock: only ${await available(env, item.id, from)} ${item.unit} there`);
      } else fail(400, 'Unknown move type');
      return json({ ok: true });
    }

    if (path === '/api/store/moves' && method === 'GET') {
      const month = url.searchParams.get('month');
      if (!MONTH_RE.test(month || '')) fail(400, 'Bad month');
      const { results } = await env.DB.prepare(
        `SELECT mv.id, mv.created_at, mv.type, mv.item_id, i.name AS item, i.unit, mv.from_location, mv.to_location, mv.qty, mv.note,
                u.name AS by_user, mv.request_id
         FROM store_moves mv JOIN store_items i ON i.id = mv.item_id JOIN users u ON u.id = mv.user_id
         WHERE mv.created_at LIKE ?1 ORDER BY mv.id DESC`).bind(month + '-%').all();
      return json({ moves: results });
    }

    fail(404, 'Not found');
  }

  async function pendingCount(env) {
    try { return (await env.DB.prepare("SELECT count(*) AS n FROM store_requests WHERE status = 'pending'").first()).n; }
    catch (e) { return 0; } // store tables not created yet
  }

  return { publicRoute, adminRoute, pendingCount };
}
