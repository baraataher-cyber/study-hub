/* One exam table for the whole site: the hub home page and the app both read
   this file, so a date cannot drift between them. Cairo time (UTC+2 in winter).
   kind is practical or final; sid is the hub subject id, subjId the app one;
   t and e are the announced start and end, null until the doctor announces them. */
window.HUB_EXAM_DATA = [
  { kind: 'practical', d: '2026-12-19', sid: 'web', subjId: 'prog2', en: 'Programming 2 (HTML/CSS)', ar: 'برمجة 2 ⁦(HTML/CSS)⁩', t: null, e: null, roomEn: null, roomAr: null, listKey: null, focus: null },
  { kind: 'practical', d: '2026-12-21', sid: 'network', subjId: 'network', en: 'Computer Network', ar: 'شبكات الحاسب', t: '09:00', e: '10:00', roomEn: 'Lab 7', roomAr: 'معمل 7', listKey: 'network', focus: null },
  { kind: 'practical', d: '2026-12-22', sid: 'db', subjId: 'db', en: 'Database Management', ar: 'إدارة قواعد البيانات', t: '09:00', e: '10:00', roomEn: 'Lab 5', roomAr: 'معمل 5', listKey: 'database', focus: null },
  { kind: 'practical', d: '2026-12-23', sid: 'os', subjId: 'os', en: 'Operating System', ar: 'نظم التشغيل', t: '09:00', e: '10:00', roomEn: 'Lab 8', roomAr: 'معمل 8', listKey: 'os', focus: ['L5', 'L6', 'L7', 'S1', 'S2'] },
  { kind: 'practical', d: '2026-12-27', sid: 'oop', subjId: 'oop', en: 'Object-Oriented Programming (C++)', ar: 'البرمجة الكائنية ⁦(C++)⁩', t: null, e: null, roomEn: null, roomAr: null, listKey: null, focus: null },
  { kind: 'final', d: '2027-01-02', sid: 'discrete', subjId: 'discrete', en: 'Discrete Structure', ar: 'التركيب المتقطع', t: '10:00', e: '12:00', roomEn: null, roomAr: null, listKey: null, focus: null },
  { kind: 'final', d: '2027-01-04', sid: 'db', subjId: 'db', en: 'Database Management', ar: 'إدارة قواعد البيانات', t: '10:00', e: '12:00', roomEn: null, roomAr: null, listKey: null, focus: null },
  { kind: 'final', d: '2027-01-09', sid: 'web', subjId: 'prog2', en: 'Programming 2 (HTML/CSS)', ar: 'برمجة 2 ⁦(HTML/CSS)⁩', t: '10:00', e: '12:00', roomEn: null, roomAr: null, listKey: null, focus: null },
  { kind: 'final', d: '2027-01-11', sid: 'oop', subjId: 'oop', en: 'Object-Oriented Programming (C++)', ar: 'البرمجة الكائنية ⁦(C++)⁩', t: '10:00', e: '12:00', roomEn: null, roomAr: null, listKey: null, focus: null },
  { kind: 'final', d: '2027-01-13', sid: 'network', subjId: 'network', en: 'Computer Network', ar: 'شبكات الحاسب', t: '10:00', e: '12:00', roomEn: null, roomAr: null, listKey: null, focus: null },
  { kind: 'final', d: '2027-01-16', sid: 'os', subjId: 'os', en: 'Operating System', ar: 'نظم التشغيل', t: '10:00', e: '12:00', roomEn: null, roomAr: null, listKey: null, focus: null },
];
