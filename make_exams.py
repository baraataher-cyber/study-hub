import io, os, re

LRI, PDI = '\u2066', '\u2069'

rows = [
    ('practical', '2026-12-19', 'web', 'prog2', 'Programming 2 (HTML/CSS)', 'برمجة 2 ' + LRI + '(HTML/CSS)' + PDI, None, None, None, None, None, None),
    ('practical', '2026-12-21', 'network', 'network', 'Computer Network', 'شبكات الحاسب', '09:00', '10:00', 'Lab 7', 'معمل 7', 'network', None),
    ('practical', '2026-12-22', 'db', 'db', 'Database Management', 'إدارة قواعد البيانات', '09:00', '10:00', 'Lab 5', 'معمل 5', 'database', None),
    ('practical', '2026-12-23', 'os', 'os', 'Operating System', 'نظم التشغيل', '09:00', '10:00', 'Lab 8', 'معمل 8', 'os', "['L5', 'L6', 'L7', 'S1', 'S2']"),
    ('practical', '2026-12-27', 'oop', 'oop', 'Object-Oriented Programming (C++)', 'البرمجة الكائنية ' + LRI + '(C++)' + PDI, None, None, None, None, None, None),
    ('final', '2027-01-02', 'discrete', 'discrete', 'Discrete Structure', 'التركيب المتقطع', '10:00', '12:00', None, None, None, None),
    ('final', '2027-01-04', 'db', 'db', 'Database Management', 'إدارة قواعد البيانات', '10:00', '12:00', None, None, None, None),
    ('final', '2027-01-09', 'web', 'prog2', 'Programming 2 (HTML/CSS)', 'برمجة 2 ' + LRI + '(HTML/CSS)' + PDI, '10:00', '12:00', None, None, None, None),
    ('final', '2027-01-11', 'oop', 'oop', 'Object-Oriented Programming (C++)', 'البرمجة الكائنية ' + LRI + '(C++)' + PDI, '10:00', '12:00', None, None, None, None),
    ('final', '2027-01-13', 'network', 'network', 'Computer Network', 'شبكات الحاسب', '10:00', '12:00', None, None, None, None),
    ('final', '2027-01-16', 'os', 'os', 'Operating System', 'نظم التشغيل', '10:00', '12:00', None, None, None, None),
]

def js(v):
    if v is None:
        return 'null'
    if v.startswith('['):
        return v
    return "'" + v.replace("\\", "\\\\").replace("'", "\\'") + "'"

lines = []
lines.append('/* One exam table for the whole site: the hub home page and the app both read')
lines.append('   this file, so a date cannot drift between them. Cairo time (UTC+2 in winter).')
lines.append('   kind is practical or final; sid is the hub subject id, subjId the app one;')
lines.append('   t and e are the announced start and end, null until the doctor announces them. */')
lines.append('window.HUB_EXAM_DATA = [')
for r in rows:
    kind, d, sid, subj, en, ar, t, e, roomEn, roomAr, listKey, focus = r
    lines.append("  { kind: %s, d: %s, sid: %s, subjId: %s, en: %s, ar: %s, t: %s, e: %s, roomEn: %s, roomAr: %s, listKey: %s, focus: %s },"
                 % (js(kind), js(d), js(sid), js(subj), js(en), js(ar), js(t), js(e), js(roomEn), js(roomAr), js(listKey), focus if focus else 'null'))
lines.append('];')
io.open('exams.js', 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('exams.js written', os.path.getsize('exams.js'))

# ---------- the hub page reads the shared table ----------
p = 'index.html'
s = io.open(p, encoding='utf-8').read()
old = re.search(r"  var EXAMS = \[\n.*?\n  \];\n", s, re.S)
assert old, 'EXAMS literal not found'
new = """  var EXAMS = (window.HUB_EXAM_DATA || []).map(function(x){
    return { d: x.d, k: x.kind, sid: x.sid, en: x.en, ar: x.ar, t: x.t, e: x.e, room: x.roomEn, lectures: 0 };
  });
  /* how many lectures the shelf really holds for a subject, counted from the catalog */
  var SID_ALIAS_X = { programming2: 'web', web: 'web' };
  function lecturesOf(sid){
    var want = SID_ALIAS_X[sid] || sid, seen = {};
    (window.CATALOG || []).forEach(function(x){
      var s2 = SID_ALIAS_X[x.sid] || x.sid;
      var ln = String(x.ln || '').trim();
      if (s2 === want && ln) seen[ln] = 1;
    });
    return Object.keys(seen).length;
  }
  EXAMS.forEach(function(e){ e.lectures = lecturesOf(e.sid); });
"""
s = s[:old.start()] + new + s[old.end():]
assert '<script src="catalog.js?v=20261223c"></script>' in s
s = s.replace('<script src="catalog.js?v=20261223c"></script>',
              '<script src="catalog.js?v=20261223c"></script>\n<script src="exams.js?v=20261224b"></script>')
assert '\x00' not in s
io.open('.tmp-i', 'w', encoding='utf-8').write(s)
os.replace('.tmp-i', p)
print('index.html wired', len(s))

# ---------- the app reads the same table ----------
p = 'mnu/data.js'
s = io.open(p, encoding='utf-8').read()
start = s.index('  /* ---- exams (Africa/Cairo, UTC+2 in winter) ---- */')
end = s.index('  /* ---- coding lab starter ---- */')
new = """  /* ---- exams: read from ../exams.js, the same table the hub page uses ---- */
  exams: (function(){
    var src = window.HUB_EXAM_DATA || [];
    var AR_WD = ['الأحد','الاتنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
    var AR_M = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    var EN_WD = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    var EN_M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    function startTime(x){ return x.t || '09:00'; }
    function one(x){
      var z = new Date(x.d + 'T12:00:00+02:00');
      var time = x.t
        ? { en: (x.e ? x.t + ' – ' + x.e : x.t), ar: (x.e ? x.t + ' – ' + x.e : x.t) }
        : { en: 'Not announced', ar: 'لسه متعلنش' };
      var room = x.roomEn
        ? { en: x.roomEn, ar: x.roomAr || x.roomEn }
        : { en: 'Not announced', ar: 'لسه متعلنش' };
      var out = {
        date: x.d + 'T' + startTime(x) + ':00+02:00',
        day: { en: EN_WD[z.getDay()] + ' ' + z.getDate() + ' ' + EN_M[z.getMonth()] + ' ' + z.getFullYear(),
               ar: AR_WD[z.getDay()] + ' ' + z.getDate() + ' ' + AR_M[z.getMonth()] + ' ' + z.getFullYear() },
        name: { en: x.en, ar: x.ar },
        time: time,
        room: room,
        seat: null,
        subjId: x.subjId
      };
      if (x.listKey) out.listKey = x.listKey;
      if (x.focus) out.focus = x.focus;
      return out;
    }
    return {
      practical: src.filter(function(x){ return x.kind === 'practical'; }).map(one),
      final: src.filter(function(x){ return x.kind === 'final'; }).map(one)
    };
  })(),

"""
s = s[:start] + new + s[end:]
assert '\x00' not in s
io.open('.tmp-d', 'w', encoding='utf-8').write(s)
os.replace('.tmp-d', p)
print('data.js wired', len(s))

# ---------- load it before data.js ----------
for f, rel in (('mnu/index.html', 'exams.js'), ('mnu/files/os/os-practical-doctor-list.html', '../../exams.js')):
    t = io.open(f, encoding='utf-8').read()
    m = re.search(r'<script src="(?:\.\./)*data\.js\?v=(\d+)"></script>', t)
    assert m, f
    tag = '<script src="%s?v=20261224b"></script>\n' % rel
    t = t[:m.start()] + tag + t[m.start():]
    io.open('.tmp-s', 'w', encoding='utf-8').write(t)
    os.replace('.tmp-s', f)
    print('script tag added to', f)
