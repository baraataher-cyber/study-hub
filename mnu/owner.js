(function () {
  'use strict';
  const el = id => document.getElementById(id);
  const auth = () => window.MNUAUTH;
  const ownerUid = () => { const a = auth(); return a && a.isOwner() && a.user() ? a.user().uid : null; };
  const number = { format: n => String(n) };
  const clock = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { dateStyle:'medium', timeStyle:'short', timeZone:'Africa/Cairo' });
  const week = 7 * 24 * 60 * 60 * 1000;
  const LEVELS = [0, 80, 200, 380, 620, 920, 1280, 1700, 2180, 2720];
  let uid = null, rows = [], xpById = {}, fetchedAt = null, serial = 0, loading = false, filter = 'all';
  let picked = null, deleting = false, tab = 'students', ideas = [], ideasAt = 0, approving = false;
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
  /* The owner's own profile read can fail on its own, separately from the student
     list. When it does the page says so, instead of leaving him looking at a panel
     that quietly never fills. */
  document.addEventListener("mnu:profile-error", function () {
    notice("مش قادرين نقرا بيانات حسابك دلوقتي. حدّث الصفحة، ولو المشكلة فضلت محتاجة نظرة.", true);
    var m = document.getElementById("meta");
    if (m && !m.textContent.trim()) m.textContent = "مفيش بيانات من الحساب";
  });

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
    /* an account that has not been let in yet reads as waiting, not as new:
       that is the thing he has to act on */
    if (!row.ok) return { t:'مستني موافقة', cls:'is-warn' };
    if (!(row.ar || row.en || row.name)) return { t:'من غير اسم', cls:'is-warn' };
    if (isRecent(row, asOf)) return { t:'جديد', cls:'is-new' };
    if (row.seen !== null && row.seen >= asOf - week) return { t:'نشط', cls:'' };
    return { t:'غايب', cls:'' };
  }

  /* ---------- tabs ---------- */
  function setTab(name) {
    tab = name; [['Students','students'], ['Ideas','ideas']].forEach(([id, key]) => {
      const btn = el('tab' + id), view = el('view' + id);
      const on = key === name;
      if (btn) btn.setAttribute('aria-selected', String(on));
      if (view) view.hidden = !on;
    });
    if (name === 'ideas') loadIdeas();
    /* the poll belongs to the page, not to a tab: a new signup shows up in the
       header line without a reload */
    startLive();
  }
  function bindTab(id, name) {
    const btn = el(id);
    if (!btn) return;
    btn.addEventListener('click', () => setTab(name));
    btn.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const order = ['students','ideas'];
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
    const live = rows.filter(r => r.seen && now - r.seen < LIVE_MS && r.id !== ownerUid()).sort((a, b) => b.seen - a.seen);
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
  /* coming back to the page should not wait for the next tick of the poll */
  function refreshIfStale() {
    if (!uid || uid !== ownerUid() || loading) return;
    if (fetchedAt && Date.now() - fetchedAt < 8000) return;
    refresh();
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') refreshIfStale(); });
  window.addEventListener('focus', refreshIfStale);
  function render() {
    if (uid !== ownerUid() || !uid) return;
    const now = fetchedAt || Date.now();
    const q = normalize(el('search').value).split(' ').filter(Boolean);
    const key = el('sort').value;
    /* the strip is the health of the class: the same numbers, and each one filters
       the list, so a count is never just a count */
    const health = {
      all: rows.length,
      latest: rows.filter(r => isRecent(r, now)).length,
      active: rows.filter(r => r.seen !== null && r.seen >= now - week).length,
      away: rows.filter(r => r.seen === null || r.seen < now - week).length
    };
    let matches = rows.filter(r => {
      if (filter === 'latest' && !isRecent(r, now)) return false;
      if (filter === 'active' && !(r.seen !== null && r.seen >= now - week)) return false;
      if (filter === 'away' && !(r.seen === null || r.seen < now - week)) return false;
      const searchText = normalize([r.ar,r.en,r.name,r.email].join(' '));
      return q.every(part => searchText.includes(part));
    });
    const xpKey = r => xpOf(r).xp;
    matches.sort((a,b) => {
      if (key === 'xp') return xpKey(b) - xpKey(a) || (b.joined ?? -Infinity) - (a.joined ?? -Infinity);
      const k = key === 'seen' ? 'seen' : 'joined';
      return (b[k] ?? -Infinity) - (a[k] ?? -Infinity) || (b.joined ?? -Infinity) - (a.joined ?? -Infinity) || label(a).localeCompare(label(b),'ar-EG');
    });
    [['all','all'],['latest','latest'],['fActive','active'],['fAway','away']].forEach(([id, key]) => {
      const chip = el(id);
      if (chip) chip.setAttribute('aria-pressed', String(filter === key));
      const n = el(id + 'N');
      if (n) n.textContent = fetchedAt ? number.format(health[key]) : '0';
    });
    const fresh = fetchedAt ? rows.filter(r => isRecent(r, now)).length : null;
    /* a profile read that failed leaves no rows to show: say it here too, because
       this is the line he reads first */
    if (window.MNU_PROFILE_ERR && !fetchedAt) notice("مش قادرين نقرا بيانات حسابك دلوقتي. حدّث الصفحة، ولو المشكلة فضلت محتاجة نظرة.", true);
    const waiting = fetchedAt ? rows.filter(r => !r.ok).length : 0;
    text('meta', fetchedAt
      ? number.format(rows.length) + ' حساب · ' + number.format(fresh) + ' جداد في آخر 7 أيام'
        + (waiting ? ' · ' + number.format(waiting) + ' مستنيين موافقة' : '')
        + ' · آخر تحديث ' + clock.format(fetchedAt)
      : (loading ? 'بنحمّل البيانات…' : 'لسه البيانات ما اتحمّلتش'));
    const bulk = el('approveAll');
    if (bulk) {
      bulk.hidden = !waiting;
      bulk.textContent = 'موافقة على الكل (' + number.format(waiting) + ')';
      bulk.disabled = !!approving;
    }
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
    empty.textContent = !fetchedAt ? (loading ? 'بنحمّل بيانات الطلاب…' : 'اضغط تحديث عشان تحمّل البيانات.') : q.length ? 'مفيش طالب مطابق للبحث ده.' : filter === 'latest' ? 'مفيش حسابات جديدة في آخر 7 أيام.' : 'مفيش حسابات مسجّلة في مركز الدراسة لسه.';
  }

  /* Visits are written by visit.js on every page. Only the owner may read them,
     so these counts are four small count queries, not a scan of the records. */
  let visitStats = null;
  async function loadVisits(api, db) {
    try {
      const col = api.collection(db, 'mnuVisits'), vcol = api.collection(db, 'mnuVisitors');
      const midnight = new Date(); midnight.setHours(0, 0, 0, 0);
      const weekAgo = new Date(midnight.getTime() - 6 * 864e5);
      const count = q => api.getCountFromServer(q).then(s => s.data().count).catch(() => null);
      const [total, today, week, visitors, visitorsToday] = await Promise.all([
        count(col),
        count(api.query(col, api.where('ts', '>=', midnight))),
        count(api.query(col, api.where('ts', '>=', weekAgo))),
        count(vcol),
        count(api.query(vcol, api.where('first', '>=', midnight)))
      ]);
      visitStats = { total, today, week, visitors, visitorsToday };
      paintVisits();
    } catch (_) {}
  }
  function paintVisits() {
    const p = el('visits');
    if (!p) return;
    const v = visitStats;
    if (!v) { p.hidden = true; return; }
    const f = n => n == null ? '—' : number.format(n);
    p.textContent = 'الزيارات · النهاردة ' + f(v.today) + ' · آخر 7 أيام ' + f(v.week)
      + ' · الإجمالي ' + f(v.total) + ' · الزوار ' + f(v.visitors) + ' (' + f(v.visitorsToday) + ' النهاردة)';
    p.hidden = false;
  }

  async function refresh() {
    if (!uid || uid !== ownerUid() || loading) return;
    startLive();
    const currentUid = uid, request = ++serial;
    loading = true; el('refresh').disabled = true; render();
    /* a load that hangs must not leave the page on an empty list with no way out */
    const watchdog = setTimeout(() => {
      if (currentUid === ownerUid() && request === serial && loading) {
        loading = false;
        el('refresh').disabled = false;
        notice('التحميل واخد وقت أطول من المعتاد. جرّب تحديث، ولو مااشتغلتش افتح الصفحة تاني.', true);
        render();
      }
    }, 15000);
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
        return { id:doc.id, ar:clean(data.nameAr,60), en:clean(data.nameEn,60), name:clean(data.name,60), email:clean(data.email,254), joined:ms(data.createdAt), seen:ms(data.lastSeen), ok:data.ok === true };
      });
      xpById = {};
      if (xpSnap) xpSnap.forEach(doc => {
        const v = doc.data() || {};
        xpById[doc.id] = { xp: Math.max(0, +v.xp || 0) };
      });
      loadVisits(api, db);
      fetchedAt = Date.now();
      if (el('notice') && el('notice').classList.contains('ow-error')) notice('');
    } catch (_) {
      if (currentUid === ownerUid() && request === serial) notice('ما قدرناش نحدّث البيانات. جرّب تاني.', true);
    } finally {
      clearTimeout(watchdog);
      if (currentUid === ownerUid() && request === serial) { loading = false; el('refresh').disabled = false; render(); paintLiveCount(); }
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
    paintApprove(row);
    paintProgress(row);
    el('copy').disabled = !row.email; el('copyStatus').hidden = true;
    studentDialog.showModal();
  }
  /* The sheet says what the account has actually done: the ticks saved on the server,
     the subject he was last in, the lab language, and when it last saved. A student
     with nothing saved says so instead of showing empty numbers. */
  const SUBJ_AR = { oop:'البرمجة الكائنية', prog2:'برمجة 2', discrete:'الرياضيات المتقطعة', os:'نظم التشغيل', db:'قواعد البيانات', net:'الشبكات' };
  const LAB_AR = { cpp:'C++', sql:'SQL', js:'JavaScript', csharp:'C#', html:'HTML و CSS' };
  async function paintProgress(row) {
    const box = el('progress');
    if (!box) return;
    box.hidden = true; box.replaceChildren();
    if (!row || !uid || uid !== ownerUid()) return;
    let snap = null;
    try {
      const {api,db} = await useStore();
      snap = await api.getDoc(api.doc(db,'mnuProgress',row.id));
    } catch (_) { snap = null; }
    if (picked !== row || !uid || uid !== ownerUid() || !el('progress')) return;
    if (!snap || !snap.exists()) { box.hidden = false; box.textContent = 'مفيش تقدّم محفوظ على الخادم للحساب ده.'; return; }
    const v = snap.data() || {};
    const marks = v.marks && typeof v.marks === 'object' ? Object.keys(v.marks).filter(k => v.marks[k] === true) : [];
    const parts = ['علامات: ' + number.format(marks.length)];
    /* which subjects the ticks sit in: the key is <subject>|L|3, so the prefix is the
       subject. A subject he has not opened simply is not in the list. */
    /* older pages saved the same subject under another name (web for prog2, network
       for net), so the breakdown reads them as the one subject the hub counts */
    const SID_ALIAS = { web:'prog2', programming2:'prog2', network:'net', database:'db', disc:'discrete' };
    const bySubj = {};
    marks.forEach(k => {
      let sid = String(k).split('|')[0];
      sid = SID_ALIAS[sid] || sid;
      if (SUBJ_AR[sid]) bySubj[sid] = (bySubj[sid] || 0) + 1;
    });
    Object.keys(bySubj).sort((a, b) => bySubj[b] - bySubj[a]).forEach(sid => {
      parts.push(SUBJ_AR[sid] + ' ' + number.format(bySubj[sid]));
    });
    const steps = v.done && typeof v.done === 'object'
      ? ['m8','m9'].reduce((n, k) => n + (Array.isArray(v.done[k]) ? v.done[k].filter(Boolean).length : 0), 0) : 0;
    if (steps) parts.push('خطوات الموديل: ' + number.format(steps) + ' من 6');
    const codes = v.labCodes && typeof v.labCodes === 'object' ? Object.keys(v.labCodes).filter(k => v.labCodes[k]).length : 0;
    if (codes) parts.push('ملفات معمل: ' + number.format(codes));
    if (v.lastSubject && SUBJ_AR[v.lastSubject]) parts.push('آخر مادة: ' + SUBJ_AR[v.lastSubject]);
    if (v.labLang && LAB_AR[v.labLang]) parts.push('المعمل: ' + LAB_AR[v.labLang]);
    if (v.updatedAt) {
      const ms = typeof v.updatedAt.toMillis === 'function' ? v.updatedAt.toMillis() : v.updatedAt;
      if (ms) parts.push('آخر حفظ: ' + clock.format(new Date(ms)));
    }
    box.hidden = false;
    box.replaceChildren(...parts.map(t => { const s2 = make('span','ow-pill'); s2.textContent = t; return s2; }));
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
  /* ---------- letting an account in ----------
     A new signup lands with no ok flag. The rules refuse the board and the XP
     record to an account without it, so nothing on the site is exposed to an
     account the owner has not looked at. One tap here sets the flag; the bulk
     button clears the backlog of accounts that signed up before this existed. */
  function paintApprove(row) {
    const st = el('approveState'), btn = el('approve');
    if (!st || !btn) return;
    if (row.ok) {
      st.textContent = 'الحساب مفعّل: بيشوف اللوحة وبيجمع نقاط.';
      btn.textContent = 'إيقاف الحساب';
      btn.classList.add('ow-approve-off');
    } else {
      st.textContent = 'الحساب مستني موافقتك: مش بيشوف اللوحة ولا بيجمع نقاط، وتقدّمه على جهازه لسه محفوظ.';
      btn.textContent = 'موافقة على الحساب';
      btn.classList.remove('ow-approve-off');
    }
    btn.disabled = approving;
  }
  async function setApproved(row, ok) {
    if (!row || !uid || uid !== ownerUid() || approving) return;
    approving = true; paintApprove(row); render();
    try {
      const {api,db} = await useStore();
      if (uid !== ownerUid()) return;
      await api.updateDoc(api.doc(db,'mnuUsers',row.id), { ok: !!ok });
      row.ok = !!ok;
      if (picked === row) paintApprove(row);
      notice(ok ? 'الحساب اتفعّل.' : 'الحساب اتوقف: مش هيشوف اللوحة ولا هيجمع نقاط.');
    } catch (_) {
      notice('ما قدرناش نحدّث الحساب. جرّب تاني.', true);
    } finally {
      approving = false;
      if (picked === row) paintApprove(row);
      render();
    }
  }
  async function approveAll() {
    const waiting = rows.filter(r => !r.ok);
    if (!waiting.length || approving || !uid || uid !== ownerUid()) return;
    approving = true; render();
    try {
      const {api,db} = await useStore();
      if (uid !== ownerUid()) return;
      for (let i = 0; i < waiting.length; i += 400) {
        const batch = api.writeBatch(db);
        waiting.slice(i, i + 400).forEach(r => batch.update(api.doc(db,'mnuUsers',r.id), { ok:true }));
        await batch.commit();
      }
      waiting.forEach(r => { r.ok = true; });
      notice('اتفعّل ' + number.format(waiting.length) + ' حساب.');
    } catch (_) {
      notice('ما قدرناش نفعّل كل الحسابات. جرّب تاني.', true);
      refresh();
    } finally {
      approving = false;
      if (picked) paintApprove(picked);
      render();
    }
  }
  /* the bulk control is the only one left, and it asks first */
  el('approveAll').onclick = function () { if (!el('approveAll').disabled) el('confirmApprove').showModal(); };
  el('cancelApprove').onclick = function () { el('confirmApprove').close(); };
  el('confirmApproveBtn').onclick = function () { el('confirmApprove').close(); approveAll(); };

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
  /* ---------- the cohort, out of the page ----------
     The same rows he is looking at, with the filter and the search applied, as one
     table he can paste into a sheet. Arabic first so Excel reads it right. */
  function cohortText() {
    const now = Date.now();
    const q = normalize(el('search').value || '').split(/\s+/).filter(Boolean);
    let list = rows.filter(r => {
      if (filter === 'latest' && !isRecent(r, now)) return false;
      if (filter === 'active' && !(r.seen !== null && r.seen >= now - week)) return false;
      if (filter === 'away' && !(r.seen === null || r.seen < now - week)) return false;
      const t = normalize([r.ar,r.en,r.name,r.email].join(' '));
      return q.every(part => t.includes(part));
    });
    list = list.slice().sort((a,b) => (b.xp ?? 0) - (a.xp ?? 0));
    const head = ['الاسم بالعربي','الاسم بالإنجليزي','البريد','المستوى','النقاط','تاريخ الانضمام','آخر ظهور'];
    const cell = v => '"' + String(v == null ? '' : v).replace(/"/g,'""') + '"';
    const day = ms => ms ? clock.format(new Date(ms)) : '';
    const lines = [head.map(cell).join(',')];
    list.forEach(r => {
      const xp = xpOf(r);
      lines.push([r.ar || '', r.en || '', r.email || '', xp.level, xp.xp, day(r.joined), day(r.seen)].map(cell).join(','));
    });
    return '\ufeff' + lines.join('\r\n');
  }
  el('export').onclick = async function () {
    const csv = cohortText();
    let ok = false;
    /* the clipboard call can sit unresolved when the click was not a real gesture,
       and a button that goes quiet is worse than a download: it gets one second,
       then the file is handed over instead */
    try {
      const write = navigator.clipboard && navigator.clipboard.writeText
        ? navigator.clipboard.writeText(csv)
        : Promise.reject(new Error('no clipboard'));
      await Promise.race([write, new Promise((_, rej) => setTimeout(() => rej(new Error('clipboard timeout')), 1200))]);
      ok = true;
    } catch (e) {}
    /* the page answers before the file is handed over: a download can hold the page
       while the browser writes it, and a button that says nothing looks broken */
    if (ok) { notice('اتنسخت قائمة الطلاب الظاهرة دلوقتي.'); return; }
    notice('بننزّل القائمة كملف.');
    try {
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a'); a.href = url; a.download = 'students.csv';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (e2) { notice('ما قدرناش ننسخ القائمة. جرّب تاني.', true); }
  };
  el('all').onclick = () => { filter = 'all'; render(); };
  el('latest').onclick = () => { filter = 'latest'; render(); };
  el('fActive').onclick = () => { filter = filter === 'active' ? 'all' : 'active'; render(); };
  el('fAway').onclick = () => { filter = filter === 'away' ? 'all' : 'away'; render(); };
  el('refresh').onclick = () => { notice(''); refresh(); };
  el('signIn').onclick = () => { if (auth()) auth().open(); };
  const gateAgain = el('gateReload');
  if (gateAgain) gateAgain.onclick = () => location.reload();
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

  /* ---------- account ---------- */
  function syncAccount() {
    const a = auth(), user = a && a.user(), owner = ownerUid();
    el('panel').hidden = !owner; el('gate').hidden = !!owner; el('out').hidden = !user;
    if (!owner) {
      /* the denial is the only line: the "not loaded yet" note under the title belongs
         to the owner's list, and on a fresh load as anyone else it sat next to the
         denial as if the page had failed */
      text('meta',''); text('visits','');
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

  /* ---------- the same theme switch the student pages carry ---------- */
  const themeBtn = el('theme');
  function paintTheme() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (!themeBtn) return;
    themeBtn.textContent = dark ? '\u2600' : '\u263E';
    themeBtn.setAttribute('aria-label', dark ? 'الوضع النهاري' : 'الوضع الليلي');
  }
  if (themeBtn) themeBtn.onclick = function () {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = dark ? 'light' : 'dark';
    const commit = function () {
      document.documentElement.setAttribute('data-theme', next);
      try { const saved = JSON.parse(localStorage.getItem('mnu-hub-v1') || '{}'); saved.theme = next; localStorage.setItem('mnu-hub-v1', JSON.stringify(saved)); } catch (e) {}
      paintTheme();
    };
    /* the same circle the student pages use, from this button */
    if (window.MNU_THEME) window.MNU_THEME.flip(themeBtn, commit); else commit();
  };
  paintTheme();

  window.MNU_OWNER_PAINT = syncAccount;
  syncAccount();
  // Auth handles normal state changes, including sign-out. This fallback handles a failed SDK load.
  setTimeout(function () {
    const a = auth();
    if (!uid && (!a || (a.resolved && a.resolved()))) syncAccount();
    if (!a || (a.ready() && !a.user() && !a.configured())) text('gateMessage','تسجيل الدخول مش متاح دلوقتي. جرّب تحدّث الصفحة.');
  }, 2500);
  /* auth that never answers is a state of its own: say so and offer the way back */
  setTimeout(function () {
    const a = auth();
    if (a && a.resolved && a.resolved()) return;
    text('gateMessage','مش قادرين نتأكد من تسجيل الدخول. جرّب تحدّث الصفحة.');
    const again = el('gateReload'), acts = el('gateActions');
    if (again) again.hidden = false;
    if (acts) acts.hidden = false;
  }, 12000);
})();
