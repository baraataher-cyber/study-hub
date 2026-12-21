(function () {
  'use strict';
  const el = id => document.getElementById(id);
  const auth = () => window.MNUAUTH;
  const ownerUid = () => { const a = auth(); return a && a.isOwner() && a.user() ? a.user().uid : null; };
  const number = new Intl.NumberFormat('ar-EG');
  const clock = new Intl.DateTimeFormat('ar-EG', { dateStyle:'medium', timeStyle:'short', timeZone:'Africa/Cairo' });
  const week = 7 * 24 * 60 * 60 * 1000;
  let uid = null, rows = [], fetchedAt = null, serial = 0, loading = false, filter = 'all', picked = null, deleting = false;
  let store;
  const studentDialog = el('student'), confirmDialog = el('confirm');

  function useStore() {
    if (!store) store = import('https://www.gstatic.com/firebasejs/11.8.0/firebase-firestore.js').then(api => ({ api, db:api.getFirestore() })).catch(err => { store = null; throw err; });
    return store;
  }
  function label(row) { return row.ar || row.en || row.name || 'الاسم مش مسجّل'; }
  function initial(row) { return Array.from((row.ar || row.en || row.name || row.email || '؟').trim())[0] || '؟'; }
  function text(id, content) { el(id).textContent = content; }
  function time(ms) { return Number.isFinite(ms) ? clock.format(ms) : 'مش مسجّل'; }
  function ms(v) { return v && typeof v.toMillis === 'function' ? v.toMillis() : null; }
  function clean(v, max) { return typeof v === 'string' ? v.trim().slice(0, max) : ''; }
  function normalize(v) {
    return v.normalize('NFKC').toLocaleLowerCase().replace(/[\u0640\u064B-\u065F\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
  }
  function isRecent(row, asOf) { return row.joined !== null && row.joined >= asOf - week && row.joined <= asOf; }
  function notice(message, error) {
    const n = el('notice'); n.hidden = !message; n.classList.toggle('ow-error', !!error); n.textContent = message || '';
  }
  function make(tag, cls, value, dir) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    if (dir) node.dir = dir;
    return node;
  }
  function render() {
    if (uid !== ownerUid() || !uid) return;
    const now = fetchedAt || Date.now();
    const q = normalize(el('search').value).split(' ').filter(Boolean);
    const key = el('sort').value === 'seen' ? 'seen' : 'joined';
    let matches = rows.filter(r => {
      if (filter === 'latest' && !isRecent(r, now)) return false;
      const searchText = normalize([r.ar,r.en,r.name,r.email].join(' '));
      return q.every(part => searchText.includes(part));
    });
    matches.sort((a,b) => (b[key] ?? -Infinity) - (a[key] ?? -Infinity) || (b.joined ?? -Infinity) - (a.joined ?? -Infinity) || label(a).localeCompare(label(b),'ar-EG'));
    el('all').setAttribute('aria-pressed', String(filter === 'all'));
    el('latest').setAttribute('aria-pressed', String(filter === 'latest'));
    text('total', fetchedAt ? number.format(rows.length) : '…');
    text('recent', fetchedAt ? number.format(rows.filter(r => isRecent(r, now)).length) : '…');
    text('updated', fetchedAt ? 'آخر تحديث: ' + time(fetchedAt) : 'لسه البيانات ما اتحمّلتش');
    text('count', fetchedAt ? number.format(matches.length) + ' من ' + number.format(rows.length) : '');
    const list = el('students');
    list.replaceChildren(...matches.map(r => {
      const li = make('li'), btn = make('button','ow-row'); btn.type = 'button';
      btn.setAttribute('aria-haspopup','dialog');
      const avatar = make('span','ow-avatar',initial(r)); avatar.setAttribute('aria-hidden','true');
      const info = make('span','ow-row-info');
      info.append(make('bdi','ow-row-name',label(r)), make('bdi','ow-row-email',r.email || 'البريد مش مسجّل',r.email ? 'ltr' : 'rtl'), make('span','ow-row-seen','آخر ظهور: '+time(r.seen)));
      const chev = make('span','ow-chevron','‹'); chev.setAttribute('aria-hidden','true');
      btn.append(avatar, info, chev); btn.addEventListener('click',() => showStudent(r)); li.append(btn);
      return li;
    }));
    list.hidden = !matches.length;
    const empty = el('empty'); empty.hidden = !!matches.length;
    empty.textContent = !fetchedAt ? (loading ? 'بنحمّل بيانات الطلاب…' : 'اضغط تحديث عشان تحمّل البيانات.') : q.length ? 'مفيش طالب مطابق للبحث ده.' : filter === 'latest' ? 'مفيش حسابات جديدة في آخر ٧ أيام.' : 'مفيش حسابات مسجّلة في مركز الدراسة لسه.';
  }
  async function refresh() {
    if (!uid || uid !== ownerUid() || loading) return;
    const currentUid = uid, request = ++serial;
    loading = true; el('refresh').disabled = true; render();
    try {
      const {api, db} = await useStore();
      if (currentUid !== ownerUid() || request !== serial) return;
      const snap = await api.getDocsFromServer(api.collection(db, 'mnuUsers'));
      if (currentUid !== ownerUid() || request !== serial) return;
      rows = snap.docs.map(doc => {
        const data = doc.data();
        return { id:doc.id, ar:clean(data.nameAr,60), en:clean(data.nameEn,60), name:clean(data.name,60), email:clean(data.email,254), joined:ms(data.createdAt), seen:ms(data.lastSeen) };
      });
      fetchedAt = Date.now();
      if (el('notice').classList.contains('ow-error')) notice('');
    } catch (_) {
      if (currentUid === ownerUid() && request === serial) notice('ما قدرناش نحدّث البيانات. جرّب تاني.', true);
    } finally {
      if (currentUid === ownerUid() && request === serial) { loading = false; el('refresh').disabled = false; render(); }
    }
  }
  function showStudent(row) {
    if (!uid || uid !== ownerUid()) return;
    picked = row;
    text('detailsInitial',initial(row)); text('detailsName',label(row));
    text('nameAr',row.ar || 'مش مسجّل'); text('nameEn',row.en || 'مش مسجّل');
    el('email').dir = row.email ? 'ltr' : 'rtl'; text('email',row.email || 'مش مسجّل');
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
      // Invalidate any refresh started before deletion finished.
      serial++; loading = false; el('refresh').disabled = false;
      rows = rows.filter(r => r.id !== row.id);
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
  function syncAccount() {
    const a = auth(), user = a && a.user(), owner = ownerUid();
    el('panel').hidden = !owner; el('gate').hidden = !!owner; el('out').hidden = !user;
    if (!owner) {
      if (confirmDialog.open) confirmDialog.close();
      if (studentDialog.open) studentDialog.close();
      if (uid) {
        uid = null; serial++; fetchedAt = null; rows = []; picked = null; filter = 'all'; loading = false;
        el('students').replaceChildren(); el('search').value = ''; notice('');
        ['detailsInitial','detailsName','nameAr','nameEn','email','joined','seen','confirmName','copyStatus'].forEach(id => text(id,''));
      }
      const resolved = !!(a && a.resolved && a.resolved());
      el('gateActions').hidden = !resolved || !!user;
      text('gateMessage', user ? 'الحساب ده مش حساب المالك. القائمة مش متاحة.' : resolved ? 'سجّل الدخول بحساب المالك عشان تشوف قائمة الطلاب.' : 'بنتأكد من تسجيل الدخول…');
      return;
    }
    if (uid === owner) return;
    uid = owner;
    refresh();
    loadIdeas();
  }
  /* ---------- suggestions ---------- */
  function ideaWhen(msv) { return Number.isFinite(msv) ? clock.format(msv) : 'مش مسجّل'; }
  function paintIdeas(list) {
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
    text('ideasCount', list.length ? number.format(list.filter(x => !x.read).length) + ' جديد من ' + number.format(list.length) : '');
  }
  function loadIdeas() {
    if (!window.MNU_LIST_IDEAS || !ownerUid()) return Promise.resolve();
    return Promise.resolve(window.MNU_LIST_IDEAS(100)).then(paintIdeas).catch(() => {});
  }
  const ideasBtn = el('ideasRefresh');
  if (ideasBtn) ideasBtn.onclick = () => { ideasBtn.disabled = true; loadIdeas().then(() => { ideasBtn.disabled = false; }); };

  window.MNU_OWNER_PAINT = syncAccount;
  syncAccount();
  // Auth handles normal state changes, including sign-out. This fallback handles a failed SDK load.
  setTimeout(function () {
    const a = auth();
    if (!uid && (!a || (a.resolved && a.resolved()))) syncAccount();
    if (!a || (a.ready() && !a.user() && !a.configured())) text('gateMessage','تسجيل الدخول مش متاح دلوقتي. جرّب تحدّث الصفحة.');
  }, 2500);
})();
