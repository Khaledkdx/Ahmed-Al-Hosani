// Admin side of the store: transfer requests, materials, quantities and the moves log.
// Loaded by admin.html; uses its $ and the helpers from api.js.

const StoreAdmin = { data: null, cat: null, item: null, month: null, moves: [] };

(function injectStoreAdminStyles() {
  const s = document.createElement('style');
  s.textContent = `
.st-req{border-top:1px solid #edf1f5;padding:10px 0;font-size:13px;line-height:1.55}
.st-req:first-child{border-top:none;padding-top:0}
.st-req b.q{font-size:15px;color:#0F6E56}
.st-row{display:flex;align-items:center;gap:8px;padding:10px 0;border-top:1px solid #edf1f5;font-size:13.5px}
.st-row:first-child{border-top:none}
.st-row .nm{flex:1;min-width:0;overflow-wrap:anywhere;font-weight:600}
.st-row .nm small{font-weight:400;color:#888}
.st-row .qt{font-weight:700;color:#0F6E56;white-space:nowrap;font-variant-numeric:tabular-nums}
.st-row .qt.zero{color:#aab3bd}
.st-row.off .nm{color:#aaa;text-decoration:line-through}
.st-row.sel{background:#f3f8fd;margin:0 -1.1rem;padding-left:1.1rem;padding-right:1.1rem}
.st-pick{width:100%;padding:10px 11px;border:1px solid #dde3ea;border-radius:8px;font-size:14px;background:#fafbfc;color:#1a1a2e;font-family:inherit;margin-bottom:.6rem}
.st-detail{background:#f6f9fc;border-radius:10px;padding:10px 12px;margin:6px 0 4px}
.st-log{font-size:12.5px;line-height:1.5;border-top:1px solid #edf1f5;padding:8px 0}
.st-log:first-child{border-top:none}
.st-log .tp{font-weight:700}
.st-month{display:flex;align-items:center;justify-content:space-between;margin-bottom:.5rem;font-size:14px;font-weight:600}
.badge.wait{background:#FFF6EA;color:#B4610F}
.badge.ok{background:#E6F5F0;color:#0F6E56}
`;
  document.head.appendChild(s);
})();

const stLoc = id => id == null ? null : (StoreAdmin.data.locations.find(l => l.id === id) || { id, name: 'مكان محذوف' });
const stQty = (itemId, locId) => (StoreAdmin.data.stock.find(s => s.item_id === itemId && s.location_id === locId) || {}).qty || 0;
const stTotal = itemId => StoreAdmin.data.stock.filter(s => s.item_id === itemId).reduce((t, s) => t + s.qty, 0);
const stWhen = iso => '<span dir="ltr">' + stWhenText(iso) + '</span>';
const stWhenText = iso => new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ' ' + new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const stMonthKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
const stCatIcon = c => storeIconKey(c.name, c.icon);
const stItemIcon = i => { const c = StoreAdmin.data.categories.find(x => x.id === i.category_id);
  return i.icon && STORE_ICONS[i.icon] ? i.icon : storeIconKey(i.name, null) !== 'box' ? storeIconKey(i.name, null) : (c ? stCatIcon(c) : 'box'); };
const stIconField = cur => `<label style="gap:8px">الأيقونة <span class="hint">("تلقائي" بيختارها من الاسم)</span></label>${storeIconPickerHtml(cur)}`;
const stPickedIcon = f => (f.querySelector('input[name="icon"]:checked') || {}).value || '';
const ST_TYPES = { supply: 'توريد', consume: 'صرف', adjust: 'تصحيح جرد', transfer: 'نقل' };

async function showStoreAdmin() {
  const S = StoreAdmin;
  if (!S.month) S.month = stMonthKey(new Date());
  [S.data, S.moves] = await Promise.all([Api.store(), Api.storeMoves(S.month)]);
  const d = S.data;
  if (!d.categories.some(c => c.id === S.cat)) S.cat = d.categories.length ? d.categories[0].id : null;
  const cat = d.categories.find(c => c.id === S.cat);
  const items = d.items.filter(i => i.category_id === S.cat);
  if (!items.some(i => i.id === S.item)) S.item = null;

  const reqHtml = r => `<div class="st-req" data-id="${r.id}">
      <div><b>${esc(r.item)}</b> · <b class="q">${fmtQty(r.qty)} ${esc(r.unit)}</b></div>
      <div>من <b>${esc(stLoc(r.from_location).name)}</b> ← إلى <b>${esc(stLoc(r.to_location).name)}</b></div>
      <div class="muted">👷 ${esc(r.engineer)} · ${stWhen(r.created_at)} · المتاح دلوقتي: ${fmtQty(stQty(r.item_id, r.from_location))} ${esc(r.unit)}</div>
      ${r.note ? `<div class="muted">ملاحظة: ${esc(r.note)}</div>` : ''}
      <div class="actions" style="margin-top:6px"><button class="btn primary" data-act="approve"><i class="ti ti-check"></i> موافقة</button>
        <button class="btn danger" data-act="reject"><i class="ti ti-x"></i> رفض</button></div></div>`;

  const detail = i => `<div class="st-detail" data-item="${i.id}">
      ${d.locations.map(l => { const q = stQty(i.id, l.id); return `<div class="st-row"><span class="nm">${esc(l.name)}${l.active === false ? ' <small>(موقوف)</small>' : ''}</span>
        <span class="qt${q ? '' : ' zero'}">${fmtQty(q)} ${esc(i.unit)}</span></div>`; }).join('')}
      <div class="actions" style="margin-top:8px">
        <button class="btn" data-mv="supply"><i class="ti ti-plus"></i> توريد</button>
        <button class="btn" data-mv="consume"><i class="ti ti-minus"></i> صرف</button>
        <button class="btn" data-mv="transfer"><i class="ti ti-arrows-exchange"></i> نقل</button>
        <button class="btn" data-mv="adjust"><i class="ti ti-adjustments"></i> تصحيح جرد</button>
        <button class="btn" data-edit><i class="ti ti-edit"></i> تعديل الاسم والأيقونة</button>
        <button class="btn ${i.active ? 'danger' : ''}" data-toggle>${i.active ? 'إيقاف' : 'تفعيل'}</button>
      </div></div>`;

  $('view').innerHTML = `<div dir="rtl">
  <div class="section">
    <div class="section-title"><i class="ti ti-inbox"></i> طلبات النقل المستنية ${d.pending.length ? `<span class="badge wait">${d.pending.length}</span>` : ''}</div>
    ${d.pending.length ? d.pending.map(reqHtml).join('') : '<div class="state">مفيش طلبات مستنية</div>'}
  </div>

  <div class="section">
    <div class="section-title"><i class="ti ti-building-warehouse"></i> المواد والكميات
      <button type="button" class="btn" id="st-xl" style="margin-inline-start:auto;text-transform:none;letter-spacing:0"><i class="ti ti-file-spreadsheet"></i> Excel</button></div>
    ${d.categories.length ? `<select class="st-pick" id="st-cat" aria-label="القسم">${d.categories.map(c =>
        `<option value="${c.id}"${c.id === S.cat ? ' selected' : ''}>${esc(c.name)}${c.active ? '' : ' (موقوف)'} — ${d.items.filter(i => i.category_id === c.id).length} مادة</option>`).join('')}</select>
      <div class="actions" style="margin-bottom:.6rem">
        <button class="btn" id="st-add-item"><i class="ti ti-plus"></i> مادة جديدة</button>
        <button class="btn" id="st-ren-cat"><i class="ti ti-edit"></i> اسم وأيقونة القسم</button>
        <button class="btn ${cat.active ? 'danger' : ''}" id="st-tog-cat">${cat.active ? 'إيقاف القسم' : 'تفعيل القسم'}</button>
      </div>` : ''}
    <div id="st-items">${items.map(i => { const t = stTotal(i.id); return `<div class="st-row${i.active ? '' : ' off'}${i.id === S.item ? ' sel' : ''}" data-id="${i.id}" style="cursor:pointer">
        ${storeIconHtml(stItemIcon(i), 36)}<span class="nm">${esc(i.name)}</span><span class="qt${t ? '' : ' zero'}">${fmtQty(t)} ${esc(i.unit)}</span>
        <i class="ti ${i.id === S.item ? 'ti-chevron-up' : 'ti-chevron-down'}" style="color:#b0bec8"></i></div>${i.id === S.item ? detail(i) : ''}`; }).join('')
      || '<div class="state">مفيش مواد في القسم ده</div>'}</div>
    <div class="actions" style="margin-top:.8rem"><button class="btn" id="st-add-cat"><i class="ti ti-folder-plus"></i> قسم جديد</button></div>
  </div>

  <div class="section">
    <div class="section-title"><i class="ti ti-history"></i> سجل الحركات
      <button type="button" class="btn" id="st-xl-log" style="margin-inline-start:auto;text-transform:none;letter-spacing:0"><i class="ti ti-file-spreadsheet"></i> Excel</button></div>
    <div class="st-month"><button class="icon-btn" id="st-prev" aria-label="الشهر السابق"><i class="ti ti-chevron-right"></i></button>
      <span dir="ltr">${new Date(S.month + '-01T00:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</span>
      <button class="icon-btn" id="st-next" aria-label="الشهر التالي"><i class="ti ti-chevron-left"></i></button></div>
    ${S.moves.length ? S.moves.map(m => `<div class="st-log"><span class="tp">${ST_TYPES[m.type]}</span> · ${esc(m.item)} · <b>${fmtQty(m.qty)} ${esc(m.unit)}</b>
        <div class="muted">${stMoveRoute(m)} · ${esc(m.by_user)} · ${stWhen(m.created_at)}${m.request_id ? ' · طلب #' + m.request_id : ''}</div>
        ${m.note ? `<div class="muted">ملاحظة: ${esc(m.note)}</div>` : ''}</div>`).join('') : '<div class="state">مفيش حركات في الشهر ده</div>'}
  </div>

  ${d.decided.length ? `<div class="section"><div class="section-title"><i class="ti ti-checklist"></i> آخر الطلبات اللي اتقرر فيها</div>
    ${d.decided.map(r => `<div class="st-log"><b>${esc(r.item)}</b> · ${fmtQty(r.qty)} ${esc(r.unit)} <span class="badge ${r.status === 'approved' ? 'ok' : 'off'}">${r.status === 'approved' ? 'موافقة' : 'رفض'}</span>
      <div class="muted">${esc(stLoc(r.from_location).name)} ← ${esc(stLoc(r.to_location).name)} · ${esc(r.engineer)} · ${stWhen(r.created_at)}</div>
      ${r.reason ? `<div class="muted">سبب الرفض: ${esc(r.reason)}</div>` : ''}</div>`).join('')}</div>` : ''}</div>`;

  const again = () => showStoreAdmin().catch(e => toast(e.message));

  // requests
  $('view').querySelectorAll('.st-req').forEach(el => {
    const r = d.pending.find(x => x.id === Number(el.dataset.id));
    el.querySelector('[data-act="approve"]').onclick = async () => {
      const ok = await confirmDialog({
        title: 'موافقة على النقل؟',
        html: `<b>${esc(r.item)}</b>: ${fmtQty(r.qty)} ${esc(r.unit)}<br>من ${esc(stLoc(r.from_location).name)} إلى ${esc(stLoc(r.to_location).name)}<br><span class="muted">الكمية هتتنقل فوراً.</span>`,
        ok: 'موافقة',
      });
      if (!ok) return;
      try { await Api.storeApprove(r.id); toast('✓ اتنقلت الكمية'); } catch (e) { toast('⚠ ' + e.message, 5000); }
      again();
    };
    el.querySelector('[data-act="reject"]').onclick = async () => {
      const done = await formDialog({
        title: 'رفض الطلب', ok: 'رفض', tone: 'danger',
        html: `<label>سبب الرفض (هيظهر للمهندس)<input name="reason" maxlength="300"></label>`,
        onSubmit: async f => {
          if (!f.reason.value.trim()) return 'اكتب سبب الرفض';
          await Api.storeReject(r.id, f.reason.value.trim());
        },
      });
      if (done) { toast('اترفض الطلب'); again(); }
    };
  });

  // category picker and actions
  if ($('st-cat')) {
    $('st-cat').onchange = e => { S.cat = Number(e.target.value); S.item = null; again(); };
    $('st-add-item').onclick = async () => {
      const done = await formDialog({
        title: 'مادة جديدة في: ' + cat.name, ok: 'إضافة',
        html: `<label>اسم المادة<input name="name" maxlength="100"></label><label>الوحدة<input name="unit" maxlength="20" placeholder="م2، م3، عدد، طن…"></label>${stIconField('')}`,
        onSubmit: async f => {
          if (!f.name.value.trim() || !f.unit.value.trim()) return 'اكتب اسم المادة والوحدة';
          await Api.storeAddItem({ category_id: S.cat, name: f.name.value.trim(), unit: f.unit.value.trim(), icon: stPickedIcon(f) });
        },
      });
      if (done) { toast('✓ اتضافت المادة'); again(); }
    };
    $('st-ren-cat').onclick = async () => {
      const done = await formDialog({
        title: 'القسم', html: `<label>الاسم<input name="name" maxlength="80" value="${esc(cat.name)}"></label>${stIconField(cat.icon)}`,
        onSubmit: async f => { if (!f.name.value.trim()) return 'اكتب الاسم'; await Api.storeUpdateCategory(cat.id, { name: f.name.value.trim(), icon: stPickedIcon(f) }); },
      });
      if (done) { toast('✓ اتحفظ'); again(); }
    };
    $('st-tog-cat').onclick = async () => {
      const ok = await confirmDialog({
        title: (cat.active ? 'إيقاف ' : 'تفعيل ') + cat.name + '؟',
        html: cat.active ? 'القسم مش هيظهر للمهندسين. الكميات والسجل هيفضلوا محفوظين.' : 'القسم هيرجع يظهر للمهندسين.',
        ok: cat.active ? 'إيقاف' : 'تفعيل', tone: cat.active ? 'danger' : '',
      });
      if (!ok) return;
      try { await Api.storeUpdateCategory(cat.id, { active: !cat.active }); } catch (e) { toast(e.message); }
      again();
    };
  }
  $('st-add-cat').onclick = async () => {
    let name = '';
    const done = await formDialog({
      title: 'قسم جديد', ok: 'إضافة', html: `<label>اسم القسم<input name="name" maxlength="80" placeholder="مثلاً: حديد التسليح"></label>${stIconField('')}`,
      onSubmit: async f => { name = f.name.value.trim(); if (!name) return 'اكتب اسم القسم'; const r = await Api.storeAddCategory(name, stPickedIcon(f)); S.cat = r.id; S.item = null; },
    });
    if (done) { toast('✓ اتضاف القسم'); again(); }
  };

  // item rows
  $('st-items').querySelectorAll('.st-row[data-id]').forEach(el => {
    el.onclick = () => { const id = Number(el.dataset.id); S.item = S.item === id ? null : id; again(); };
  });
  const det = $('st-items').querySelector('.st-detail');
  if (det) {
    const i = d.items.find(x => x.id === Number(det.dataset.item));
    det.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => stMoveDialog(i, b.dataset.mv, again));
    det.querySelector('[data-edit]').onclick = async () => {
      const done = await formDialog({
        title: 'تعديل المادة',
        html: `<label>الاسم<input name="name" maxlength="100" value="${esc(i.name)}"></label><label>الوحدة<input name="unit" maxlength="20" value="${esc(i.unit)}"></label>${stIconField(i.icon)}`,
        onSubmit: async f => {
          if (!f.name.value.trim() || !f.unit.value.trim()) return 'اكتب الاسم والوحدة';
          await Api.storeUpdateItem(i.id, { name: f.name.value.trim(), unit: f.unit.value.trim(), icon: stPickedIcon(f) });
        },
      });
      if (done) { toast('✓ اتحفظ'); again(); }
    };
    det.querySelector('[data-toggle]').onclick = async () => {
      const ok = await confirmDialog({
        title: (i.active ? 'إيقاف ' : 'تفعيل ') + i.name + '؟',
        html: i.active ? 'المادة مش هتظهر للمهندسين. الكميات والسجل هيفضلوا محفوظين.' : 'المادة هترجع تظهر للمهندسين.',
        ok: i.active ? 'إيقاف' : 'تفعيل', tone: i.active ? 'danger' : '',
      });
      if (!ok) return;
      try { await Api.storeUpdateItem(i.id, { active: !i.active }); } catch (e) { toast(e.message); }
      again();
    };
  }

  // log month + exports
  const shift = n => { const [y, m] = S.month.split('-').map(Number); S.month = stMonthKey(new Date(y, m - 1 + n, 1)); again(); };
  $('st-prev').onclick = () => shift(-1);
  $('st-next').onclick = () => shift(1);
  $('st-xl').onclick = () => {
    const locs = d.locations;
    const rows = [['القسم', 'المادة', 'الوحدة', ...locs.map(l => l.name), 'الإجمالي']];
    d.categories.forEach(c => d.items.filter(i => i.category_id === c.id).forEach(i =>
      rows.push([c.name, i.name + (i.active ? '' : ' (موقوف)'), i.unit, ...locs.map(l => stQty(i.id, l.id)), stTotal(i.id)])));
    exportXlsx('SABCO-Store-' + localDateKey(new Date()), 'الجرد', rows, [28, 30, 10, ...locs.map(() => 18), 12]);
  };
  $('st-xl-log').onclick = () => {
    if (!S.moves.length) { toast('مفيش حركات للتصدير في الشهر ده'); return; }
    const rows = [['التاريخ', 'الوقت', 'النوع', 'المادة', 'الوحدة', 'الكمية', 'من', 'إلى', 'بواسطة', 'رقم الطلب', 'ملاحظة']];
    S.moves.slice().reverse().forEach(m => rows.push([localDateKey(new Date(m.created_at)),
      new Date(m.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), ST_TYPES[m.type], m.item, m.unit, m.qty,
      m.from_location == null ? '' : stLoc(m.from_location).name, m.to_location == null ? '' : stLoc(m.to_location).name, m.by_user, m.request_id || '', m.note || '']));
    exportXlsx('SABCO-Store-Moves-' + S.month, S.month, rows, [12, 8, 12, 30, 10, 10, 20, 20, 16, 10, 30]);
  };
}

function stMoveRoute(m) {
  const f = stLoc(m.from_location), t = stLoc(m.to_location);
  if (m.type === 'supply') return 'إلى ' + esc(t.name);
  if (m.type === 'consume') return 'من ' + esc(f.name);
  if (m.type === 'adjust') return 'الكمية الفعلية في ' + esc(t.name);
  return esc(f.name) + ' ← ' + esc(t.name);
}

async function stMoveDialog(item, type, again) {
  const d = StoreAdmin.data;
  const opt = (l, withQty) => `<option value="${l.id}">${esc(l.name)}${withQty ? ' (' + fmtQty(stQty(item.id, l.id)) + ')' : ''}</option>`;
  const all = d.locations, withStock = d.locations.filter(l => stQty(item.id, l.id) > 0);
  if ((type === 'consume' || type === 'transfer') && !withStock.length) { toast('مفيش كمية من المادة دي في أي مكان'); return; }
  const note = `<label>ملاحظة <span class="hint">(اختياري)</span><input name="note" maxlength="300"></label>`;
  const qtyField = label => `<label>${label} (${esc(item.unit)})<input name="qty" type="number" inputmode="decimal" min="0" step="any"></label>`;
  const forms = {
    supply: `<label>المكان<select name="location">${all.map(l => opt(l, true)).join('')}</select></label>${qtyField('الكمية المورّدة')}${note}`,
    consume: `<label>المكان<select name="location">${withStock.map(l => opt(l, true)).join('')}</select></label>${qtyField('الكمية المصروفة')}${note}`,
    adjust: `<label>المكان<select name="location">${all.map(l => opt(l, true)).join('')}</select></label>${qtyField('الكمية الفعلية بعد الجرد')}${note}`,
    transfer: `<label>من<select name="from">${withStock.map(l => opt(l, true)).join('')}</select></label>
      <label>إلى<select name="to"><option value="">اختار المكان</option>${all.map(l => opt(l)).join('')}</select></label>${qtyField('الكمية')}${note}`,
  };
  const done = await formDialog({
    title: ST_TYPES[type] + ': ' + item.name, ok: 'تسجيل', html: forms[type],
    onSubmit: async f => {
      const q = parseFloat(f.qty.value);
      const mv = { type, item_id: item.id, qty: q, note: f.note.value.trim() };
      if (type === 'adjust') { if (!(q >= 0)) return 'اكتب الكمية الفعلية'; }
      else if (!(q > 0)) return 'اكتب الكمية';
      if (type === 'transfer') {
        if (f.to.value === '') return 'اختار المكان اللي هتتنقل له';
        mv.from_location = Number(f.from.value); mv.to_location = Number(f.to.value);
        if (mv.from_location === mv.to_location) return 'اختار مكانين مختلفين';
        if (q > stQty(item.id, mv.from_location)) return 'الكمية أكبر من المتاح';
      } else {
        mv.location = Number(f.location.value);
        if (type === 'consume' && q > stQty(item.id, mv.location)) return 'الكمية أكبر من المتاح';
      }
      await Api.storeMove(mv);
    },
  });
  if (done) { toast('✓ اتسجلت الحركة'); again(); }
}
