(function () {
  'use strict';
  const el = id => document.getElementById(id);
  const auth = () => window.MNUAUTH;
  const ownerUid = () => { const a = auth(); return a && a.isOwner() && a.user() ? a.user().uid : null; };
  const number = new Intl.NumberFormat('ar-EG');
  const clock = new Intl.DateTimeFormat('ar-EG', { dateStyle:'medium', timeStyle:'short', timeZone:'Africa/Cairo' });
  const week = 7 * 24 * 60 * 60 * 1000;
  const LEVELS = [0, 80, 200, 380, 620, 920, 1280, 1700, 2180, 2720];
  let uid = null, rows = [], xpById = {}, fetchedAt = null, serial = 0, loading = false, filter = 'all';
  let picked = null, deleting = false, tab = 'students', ideas = [], ideasAt = 0, seatsTried = false;
  let store;
  const studentDialog = el('student'), confirmDialog = el('confirm');

  function useStore() {
    if (!store) store = import('https://www.gstatic.com/firebasejs/11.8.0/firebase-firestore.js').then(api => ({ api, db:api.getFirestore() })).catch(err => { store = null; throw err; });
    return store;
  }
  function label(row) { return row.ar || row.en || row.name || 'الاسم مش مسجّل'; }
  function initial(row) { return Array.from((row.ar || row.en || row.name || row.email || '؟').trim())[0] || '؟'; }
  function text(id, content) { const n = el(id); if (n) n.textContent = content; }
  function time(msv) { return Number.isFinite(msv) ? clock.format(msv) : 'مش مسجّل'; }
  function ms(v) { return v && typeof v.toMillis === 'function' ? v.toMillis() : null; }
  function clean(v, max) { return typeof v === 'string' ? v.trim().slice(0, max) : ''; }
  function normalize(v) {
    return v.normalize('NFKC').toLocaleLowerCase().replace(/[\u0640\u064B-\u065F\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
  }
  function need(l) { return l <= 9 ? LEVELS[l] : 2720 + (l - 9) * 600; }
  function levelOf(xp) { let l = 1; while (l < 99 && xp >= need(l)) l++; return l; }
  function isRecent(row, asOf) { return row.joined !== null && row.joined >= asOf - week && row.joined <= asOf; }
  function notice(message, error) {
    const n = el('notice'); if (!n) return;
    n.hidden = !message; n.classList.toggle('ow-error', !!error); n.textContent = message || '';
  }
  function make(tag, cls, value, dir) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    if (dir) node.dir = dir;
    return node;
  }
  function xpOf(row) {
    const v = xpById[row.id];
    return { xp: v ? v.xp : 0, level: levelOf(v ? v.xp : 0), known: !!v };
  }
  function stateOf(row, asOf) {
    if (!(row.ar || row.en || row.name)) return { t:'من غير اسم', cls:'is-warn' };
    if (isRecent(row, asOf)) return { t:'جديد', cls:'is-new' };
    if (row.seen !== null && row.seen >= asOf - week) return { t:'نشط', cls:'' };
    return { t:'غايب', cls:'' };
  }

  /* ---------- tabs ---------- */
  function setTab(name) {
    tab = name;
    [['Students','students'], ['Ideas','ideas'], ['Seats','seats'], ['Live','live']].forEach(([id, key]) => {
      const btn = el('tab' + id), view = el('view' + id);
      const on = key === name;
      if (btn) btn.setAttribute('aria-selected', String(on));
      if (view) view.hidden = !on;
    });
    if (name === 'ideas') loadIdeas();
    if (name === 'seats') loadSeats();
    if (name === 'live') { renderLive(); startLive(); } else { stopLive(); }
  }
  function bindTab(id, name) {
    const btn = el(id);
    if (!btn) return;
    btn.addEventListener('click', () => setTab(name));
    btn.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const order = ['students','ideas','seats','live'];
      const i = order.indexOf(tab), step = (e.key === 'ArrowRight' ? 1 : -1) * (document.documentElement.dir === 'rtl' ? -1 : 1);
      const next = order[(i + step + order.length) % order.length];
      setTab(next);
      const nb = el('tab' + next.charAt(0).toUpperCase() + next.slice(1));
      if (nb) nb.focus();
    });
  }

  /* ---------- live: who has the hub open right now ---------- */
  const LIVE_MS = 75000;          /* two and a half heartbeats */
  let liveTimer = null;
  function startLive() {
    if (liveTimer) return;
    liveTimer = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (!loading) refresh();
    }, 25000);
  }
  function liveNow() {
    const now = Date.now();
    return rows.filter(r => r.seen && now - r.seen < LIVE_MS).length;
  }
  function paintLiveCount() {
    const box = el('liveCount'), n = el('liveCountN'), who = el('liveWho');
    if (!box || !n) return;
    const now = Date.now();
    const live = rows.filter(r => r.seen && now - r.seen < LIVE_MS).sort((a, b) => b.seen - a.seen);
    n.textContent = number.format(live.length);
    box.hidden = false;
    box.classList.toggle('is-empty', !live.length);
    text('liveLabel', live.length ? 'لايف دلوقتي' : 'مفيش حد لايف دلوقتي');
    if (!who) return;
    who.replaceChildren(...live.map(r => {
      const li = make('li');
      const btn = make('button', 'ow-live-name');
      btn.type = 'button';
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.setAttribute('aria-label', label(r));
      const ar = make('bdi', 'ow-live-ar', label(r));
      ar.setAttribute('dir', 'rtl');
      btn.append(ar);
      if (r.en && r.ar && r.en !== r.ar) {
        const en = make('bdi', 'ow-live-en', r.en);
        en.setAttribute('dir', 'ltr');
        btn.append(en);
      }
      btn.addEventListener('click', () => showStudent(r));
      li.append(btn);
      return li;
    }));
  }
  function stopLive() { if (liveTimer) { clearInterval(liveTimer); liveTimer = null; } }
  function renderLive() {
    if (!uid || uid !== ownerUid()) return;
    const box = el('live'), empty = el('liveEmpty');
    if (!box) return;
    const now = Date.now();
    const live = rows.filter(r => r.seen && now - r.seen < LIVE_MS).sort((a, b) => b.seen - a.seen);
    box.replaceChildren(...live.map(r => {
      const li = make('li'), btn = make('button', 'ow-row'); btn.type = 'button';
      btn.setAttribute('aria-haspopup', 'dialog');
      const main = make('span', 'ow-row-main');
      const line = make('span', 'ow-row-line');
      line.append(make('bdi', 'ow-row-name', label(r)), make('span', 'ow-badge is-new', 'لايف'));
      main.append(line, make('bdi', 'ow-row-email', r.email || 'البريد مش مسجّل', r.email ? 'ltr' : 'rtl'));
      const chev = make('span', 'ow-chevron', '‹'); chev.setAttribute('aria-hidden', 'true');
      btn.append(main, chev);
      btn.addEventListener('click', () => showStudent(r));
      li.append(btn);
      return li;
    }));
    box.hidden = !live.length;
    if (empty) {
      empty.hidden = !!live.length;
      if (!live.length) empty.textContent = 'مفيش حد لايف دلوقتي · اتأكدنا ' + clock.format(now);
    }
    text('tabLiveN', live.length ? number.format(live.length) : '');
    paintLiveCount();
  }

  /* ---------- students ---------- */
  function render() {
    if (uid !== ownerUid() || !uid) return;
    const now = fetchedAt || Date.now();
    const q = normalize(el('search').value).split(' ').filter(Boolean);
    const key = el('sort').value;
    let matches = rows.filter(r => {
      if (filter === 'latest' && !isRecent(r, now)) return false;
      const searchText = normalize([r.ar,r.en,r.name,r.email].join(' '));
      return q.every(part => searchText.includes(part));
    });
    const xpKey = r => xpOf(r).xp;
    matches.sort((a,b) => {
      if (key === 'xp') return xpKey(b) - xpKey(a) || (b.joined ?? -Infinity) - (a.joined ?? -Infinity);
      const k = key === 'seen' ? 'seen' : 'joined';
      return (b[k] ?? -Infinity) - (a[k] ?? -Infinity) || (b.joined ?? -Infinity) - (a.joined ?? -Infinity) || label(a).localeCompare(label(b),'ar-EG');
    });
    el('all').setAttribute('aria-pressed', String(filter === 'all'));
    el('latest').setAttribute('aria-pressed', String(filter === 'latest'));
    const fresh = fetchedAt ? rows.filter(r => isRecent(r, now)).length : null;
    text('meta', fetchedAt
      ? number.format(rows.length) + ' حساب · ' + number.format(fresh) + ' جداد في آخر ٧ أيام · آخر تحديث ' + clock.format(fetchedAt)
      : (loading ? 'بنحمّل البيانات…' : 'لسه البيانات ما اتحمّلتش'));
    text('tabStudentsN', fetchedAt ? number.format(rows.length) : '');
    const list = el('students');
    list.replaceChildren(...matches.map(r => {
      const li = make('li'), btn = make('button','ow-row'); btn.type = 'button';
      btn.setAttribute('aria-haspopup','dialog');
      const main = make('span','ow-row-main');
      const line = make('span','ow-row-line');
      line.append(make('bdi','ow-row-name',label(r)));
      const st = stateOf(r, now);
      const badge = make('span','ow-badge' + (st.cls ? ' ' + st.cls : ''), st.t);
      line.append(badge);
      const xp = xpOf(r);
      main.append(line, make('bdi','ow-row-email',r.email || 'البريد مش مسجّل',r.email ? 'ltr' : 'rtl'));
      const lvl = make('span','ow-num');
      lvl.append(make('b','',number.format(xp.level)), make('span','','المستوى'));
      const pts = make('span','ow-num');
      pts.append(make('b','',number.format(xp.xp)), make('span','','النقاط'));
      const chev = make('span','ow-chevron','‹'); chev.setAttribute('aria-hidden','true');
      btn.append(main, lvl, pts, chev);
      btn.addEventListener('click',() => showStudent(r));
      li.append(btn);
      return li;
    }));
    list.hidden = !matches.length;
    const empty = el('empty'); empty.hidden = !!matches.length;
    empty.textContent = !fetchedAt ? (loading ? 'بنحمّل بيانات الطلاب…' : 'اضغط تحديث عشان تحمّل البيانات.') : q.length ? 'مفيش طالب مطابق للبحث ده.' : filter === 'latest' ? 'مفيش حسابات جديدة في آخر ٧ أيام.' : 'مفيش حسابات مسجّلة في مركز الدراسة لسه.';
  }
  async function refresh() {
    if (!uid || uid !== ownerUid() || loading) return;
    startLive();
    const currentUid = uid, request = ++serial;
    loading = true; el('refresh').disabled = true; render();
    try {
      const {api, db} = await useStore();
      if (currentUid !== ownerUid() || request !== serial) return;
      const [snap, xpSnap] = await Promise.all([
        api.getDocsFromServer(api.collection(db, 'mnuUsers')),
        api.getDocs(api.collection(db, 'mnuXp')).catch(() => null)
      ]);
      if (currentUid !== ownerUid() || request !== serial) return;
      rows = snap.docs.map(doc => {
        const data = doc.data();
        return { id:doc.id, ar:clean(data.nameAr,60), en:clean(data.nameEn,60), name:clean(data.name,60), email:clean(data.email,254), joined:ms(data.createdAt), seen:ms(data.lastSeen) };
      });
      xpById = {};
      if (xpSnap) xpSnap.forEach(doc => {
        const v = doc.data() || {};
        xpById[doc.id] = { xp: Math.max(0, +v.xp || 0) };
      });
      fetchedAt = Date.now();
      if (el('notice') && el('notice').classList.contains('ow-error')) notice('');
    } catch (_) {
      if (currentUid === ownerUid() && request === serial) notice('ما قدرناش نحدّث البيانات. جرّب تاني.', true);
    } finally {
      if (currentUid === ownerUid() && request === serial) { loading = false; el('refresh').disabled = false; render(); paintLiveCount(); if (tab === 'live') renderLive(); }
    }
  }
  function showStudent(row) {
    if (!uid || uid !== ownerUid()) return;
    picked = row;
    const xp = xpOf(row);
    text('detailsInitial',initial(row)); text('detailsName',label(row));
    text('nameAr',row.ar || 'مش مسجّل'); text('nameEn',row.en || 'مش مسجّل');
    el('email').dir = row.email ? 'ltr' : 'rtl'; text('email',row.email || 'مش مسجّل');
    text('detailsXp', 'المستوى ' + number.format(xp.level) + ' · ' + number.format(xp.xp) + ' نقطة');
    text('joined',time(row.joined)); text('seen',time(row.seen));
    el('copy').disabled = !row.email; el('copyStatus').hidden = true;
    studentDialog.showModal();
  }
  function copyStatus(message) { text('copyStatus',message); el('copyStatus').hidden = false; }
  el('copy').onclick = async function () {
    const row = picked;
    if (!row || !row.email || !uid || uid !== ownerUid()) return;
    try { await navigator.clipboard.writeText(row.email); if (picked === row) copyStatus('اتنسخ البريد الإلكتروني.'); }
    catch (_) {
      if (picked !== row) return;
      const range = document.createRange(); range.selectNodeContents(el('email'));
      const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
      copyStatus('اختار «نسخ» من قائمة الموبايل.');
    }
  };
  function setDeleteState() {
    el('confirmDelete').disabled = deleting || !picked || el('confirmWord').value.trim() !== 'حذف';
    el('confirmWord').readOnly = deleting; el('cancelDelete').disabled = deleting;
    el('confirmForm').setAttribute('aria-busy', String(deleting));
  }
  el('delete').onclick = function () {
    if (!picked || !uid || uid !== ownerUid() || deleting) return;
    text('confirmName',label(picked)); el('confirmWord').value = ''; el('deleteError').hidden = true;
    setDeleteState(); confirmDialog.showModal();
  };
  el('confirmWord').oninput = setDeleteState;
  el('closeStudent').onclick = () => studentDialog.close();
  studentDialog.addEventListener('close', () => { if (!studentDialog.open) picked = null; });
  el('cancelDelete').onclick = () => { if (!deleting) confirmDialog.close(); };
  confirmDialog.addEventListener('cancel', e => { if (deleting) e.preventDefault(); });
  studentDialog.addEventListener('click',e => {
    if (e.target !== studentDialog || confirmDialog.open || deleting) return;
    const box = studentDialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) studentDialog.close();
  });
  el('confirmForm').onsubmit = async function (event) {
    event.preventDefault();
    const row = picked, currentUid = uid;
    if (!row || !currentUid || currentUid !== ownerUid() || deleting || el('confirmWord').value.trim() !== 'حذف') return;
    deleting = true; el('deleteError').hidden = true; setDeleteState();
    try {
      const {api,db} = await useStore();
      if (currentUid !== ownerUid()) return;
      const batch = api.writeBatch(db);
      batch.delete(api.doc(db,'mnuUsers',row.id));
      batch.delete(api.doc(db,'mnuProgress',row.id));
      await batch.commit();
      if (currentUid !== ownerUid()) return;
      serial++; loading = false; el('refresh').disabled = false;
      rows = rows.filter(r => r.id !== row.id);
      delete xpById[row.id];
      confirmDialog.close(); studentDialog.close(); render();
      notice('اتمسحت بيانات الطالب. حساب تسجيل الدخول لسه موجود.');
      el('search').focus({preventScroll:true});
      refresh();
    } catch (_) {
      text('deleteError','ما قدرناش نمسح البيانات. جرّب تاني.'); el('deleteError').hidden = false;
    } finally { deleting = false; setDeleteState(); }
  };
  el('search').oninput = render; el('sort').onchange = render;
  el('all').onclick = () => { filter = 'all'; render(); };
  el('latest').onclick = () => { filter = 'latest'; render(); };
  el('refresh').onclick = () => { notice(''); refresh(); };
  el('signIn').onclick = () => { if (auth()) auth().open(); };
  el('google').onclick = async () => {
    const a = auth(); if (!a) return;
    try { await a.signInGoogle(); }
    catch (_) { text('gateMessage','ما قدرناش نسجّل الدخول بجوجل. جرّب تاني.'); }
  };
  el('out').onclick = () => { if (auth()) auth().signOut(); };

  /* ---------- suggestions ---------- */
  function ideaWhen(msv) { return Number.isFinite(msv) ? clock.format(msv) : 'مش مسجّل'; }
  function paintIdeas(list) {
    ideas = list;
    const box = el('ideas'), empty = el('ideasEmpty');
    if (!box) return;
    box.replaceChildren(...list.map(it => {
      const li = make('li', 'ow-idea' + (it.read ? ' is-read' : ''));
      const top = make('div', 'ow-idea-top');
      top.append(make('bdi', 'ow-idea-name', it.name || 'طالب'), make('span', 'ow-idea-when', ideaWhen(it.at)));
      const body = make('p', 'ow-idea-text', it.text); body.dir = 'auto';
      const meta = make('div', 'ow-idea-meta', it.page ? 'الصفحة: ' + it.page : 'من غير صفحة');
      const acts = make('div', 'ow-idea-acts');
      const read = make('button', 'ow-btn', it.read ? 'رجّعها غير مقروءة' : 'علّم كمقروء');
      read.type = 'button';
      read.onclick = () => { read.disabled = true; Promise.resolve(window.MNU_IDEA_MARK(it.id, !it.read)).then(loadIdeas).catch(() => { read.disabled = false; }); };
      const del = make('button', 'ow-btn ow-danger-outline', 'حذف');
      del.type = 'button';
      let armed = null;
      del.onclick = () => {
        if (del.getAttribute('data-armed') !== '1') {
          del.setAttribute('data-armed', '1');
          del.textContent = 'متأكد؟ اضغط تاني';
          clearTimeout(armed);
          armed = setTimeout(() => { del.removeAttribute('data-armed'); del.textContent = 'حذف'; }, 5000);
          return;
        }
        clearTimeout(armed);
        del.disabled = true;
        Promise.resolve(window.MNU_IDEA_DELETE(it.id)).then(loadIdeas).catch(() => { del.disabled = false; });
      };
      acts.append(read, del);
      li.append(top, body, meta, acts);
      return li;
    }));
    box.hidden = !list.length;
    if (empty) empty.hidden = !!list.length;
    const unread = list.filter(x => !x.read).length;
    text('tabIdeasN', list.length ? number.format(unread) + ' / ' + number.format(list.length) : '');
  }
  function loadIdeas() {
    if (!window.MNU_LIST_IDEAS || !ownerUid()) return Promise.resolve();
    return Promise.resolve(window.MNU_LIST_IDEAS(100)).then(list => { ideasAt = Date.now(); paintIdeas(list); }).catch(() => {});
  }
  const ideasBtn = el('ideasRefresh');
  if (ideasBtn) ideasBtn.onclick = () => { ideasBtn.disabled = true; loadIdeas().then(() => { ideasBtn.disabled = false; }); };

  /* ---------- seating ---------- */
  const AR_MAP = { 'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ى':'ي','ة':'ه','ؤ':'و','ئ':'ي' };
  const LATIN = { ahmed:'ahmad', ahmad:'ahmad', mohamed:'mohamed', mohammed:'mohamed', muhammad:'mohamed', mohamad:'mohamed',
    mahmoud:'mahmoud', mahmood:'mahmoud', youssef:'youssef', yousef:'youssef', yusuf:'youssef', yossef:'youssef',
    omar:'omar', amr:'amr', hassan:'hassan', hasan:'hassan', hussein:'hussein', hussien:'hussein', ebrahim:'ibrahim', ibrahim:'ibrahim',
    mostafa:'mostafa', mustafa:'mostafa', sayed:'sayed', seif:'seif', khaled:'khaled', haled:'khaled', walid:'walid' };
  function keyOf(v) {
    let s = String(v == null ? '' : v).toLocaleLowerCase().replace(/[\u0640\u064B-\u065F\u0670]/g,'');
    s = s.replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[ؤئ]/g,'و').replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim();
    return s.split(' ').map(w => LATIN[w] || w).join(' ');
  }
  function nameOf(v) {
    if (!v) return '';
    if (typeof v === 'string') return v;
    return String(v.ar || v.en || '');
  }
  function seatLists() {
    const out = [];
    if (typeof EXAM_LISTS === 'undefined' || !EXAM_LISTS) return out;
    Object.keys(EXAM_LISTS).forEach(k => {
      const L = EXAM_LISTS[k] || {};
      if (L && L.blocks) out.push({ key:k, name:nameOf(L.name) || k, date:nameOf(L.date), blocks:L.blocks });
    });
    return out;
  }
  function paintSeats() {
    const lists = seatLists();
    const summary = el('seatSummary'), results = el('seatResults'), empty = el('seatEmpty');
    if (!summary) return;
    if (!lists.length) {
      summary.replaceChildren();
      results.hidden = true;
      empty.hidden = false;
      empty.textContent = (typeof MNU_SEATS_STATE !== 'undefined' && MNU_SEATS_STATE === 'error') ? 'الكشوف ما اتحمّلتش. جرّب تحديث الصفحة.' : 'بجيب الكشوف…';
      return;
    }
    empty.hidden = true;
    summary.replaceChildren(...lists.map(L => {
      const total = L.blocks.reduce((n,b) => n + ((b.s && b.s.length) || 0), 0);
      const box = make('div','ow-seat-list');
      const h = make('div','ow-seat-h');
      h.append(make('span','',L.name), make('span','ow-seat-t', number.format(total) + ' اسم'));
      box.append(h);
      if (L.date) box.append(make('span','ow-seat-date', L.date));
      const labs = make('div','ow-seat-labs');
      L.blocks.forEach(b => labs.append(make('span','ow-seat-lab', 'معمل ' + b.lab + ' · ' + number.format((b.s && b.s.length) || 0))));
      box.append(labs);
      return box;
    }));
    const q = keyOf(el('seatSearch').value);
    if (!q || q.length < 2) { results.hidden = true; results.replaceChildren(); return; }
    const words = q.split(' ');
    const found = [];
    lists.forEach(L => L.blocks.forEach(b => (b.s || []).forEach(row => {
      const nk = keyOf(row[0]);
      if (!words.every(w => nk.includes(w))) return;
      found.push({ name:row[0], exam:L.name, lab:b.lab, start:b.start || '', seat:row[1] });
    })));
    found.sort((a,b) => String(a.name).localeCompare(String(b.name),'ar-EG'));
    results.replaceChildren(...found.slice(0, 60).map(r => {
      const li = make('li','ow-row');
      const main = make('span','ow-seat-res');
      main.append(make('bdi','',r.name), make('span','',r.exam + ' · معمل ' + r.lab + (r.start ? ' · ' + r.start : '')));
      const seat = make('span','ow-seat-num', 'رقم ' + r.seat);
      li.append(main, seat);
      return li;
    }));
    results.hidden = !found.length;
    if (!found.length) { empty.hidden = false; empty.textContent = 'مفيش اسم مطابق في الكشوف. جرّب كلمة أقصر.'; }
    else empty.hidden = true;
  }
  function loadSeats() {
    if (!el('seatSummary')) return;
    paintSeats();
    if (seatsTried) return;
    seatsTried = true;
    if (typeof mnuLoadSeats === 'function' && !(typeof mnuHasSeats === 'function' && mnuHasSeats())) {
      Promise.resolve(mnuLoadSeats()).then(paintSeats).catch(() => paintSeats());
    }
  }
  if (el('seatSearch')) el('seatSearch').oninput = paintSeats;

  /* ---------- account ---------- */
  function syncAccount() {
    const a = auth(), user = a && a.user(), owner = ownerUid();
    el('panel').hidden = !owner; el('gate').hidden = !!owner; el('out').hidden = !user;
    if (!owner) {
      if (confirmDialog.open) confirmDialog.close();
      if (studentDialog.open) studentDialog.close();
      if (uid) {
        uid = null; serial++; fetchedAt = null; rows = []; xpById = {}; picked = null; filter = 'all'; loading = false;
        ideas = []; ideasAt = 0; seatsTried = false;
        el('students').replaceChildren(); el('search').value = ''; notice('');
        ['detailsInitial','detailsName','nameAr','nameEn','email','detailsXp','joined','seen','confirmName','copyStatus','meta','tabStudentsN','tabIdeasN'].forEach(id => text(id,''));
      }
      const resolved = !!(a && a.resolved && a.resolved());
      el('gateActions').hidden = !resolved || !!user;
      text('gateMessage', user ? 'الحساب ده مش حساب المالك. القائمة مش متاحة.' : resolved ? 'سجّل الدخول بحساب المالك عشان تشوف قائمة الطلاب.' : 'بنتأكد من تسجيل الدخول…');
      return;
    }
    if (uid === owner) return;
    uid = owner;
    setTab(tab);
    refresh();
    loadIdeas();
  }

  bindTab('tabStudents', 'students');
  bindTab('tabIdeas', 'ideas');
  bindTab('tabSeats', 'seats');
  bindTab('tabLive', 'live');

  window.MNU_OWNER_PAINT = syncAccount;
  syncAccount();
  // Auth handles normal state changes, including sign-out. This fallback handles a failed SDK load.
  setTimeout(function () {
    const a = auth();
    if (!uid && (!a || (a.resolved && a.resolved()))) syncAccount();
    if (!a || (a.ready() && !a.user() && !a.configured())) text('gateMessage','تسجيل الدخول مش متاح دلوقتي. جرّب تحدّث الصفحة.');
  }, 2500);
})();
