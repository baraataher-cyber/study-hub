import io, os, re

p = 'mnu/app.js'
s = io.open(p, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, (s.count(old), old[:70])
    s = s.replace(old, new)

# the plan row: no list to be published any more
rep("""      var listed = !!(e.listKey || committeeFor(e));""",
    """      var listed = false;""")
rep("""      var state = listed ? (ar ? "كشف المقاعد منشور" : "Seating list published") : (ar ? "الكشف لسه مش منشور" : "Seating list not published");""",
    """      var state = timeKnown2 && roomKnown2 ? (ar ? "الميعاد والقاعة معلومين" : "Time and room known") : (ar ? "لسه متعلنش" : "Not announced yet");""")

# the exam card: the three committee lines and the seat fact are gone
m = re.search(r"\n\s*if \(cm\) facts \+= .*?;\n\s*else if \(e\.listKey && signedIn\(\)\).*?;\n\s*else if \(e\.listKey\).*?;", s, re.S)
assert m, 'committee lines'
s = s[:m.start()] + s[m.end():]
m2 = re.search(r"\n\s*\(showSeat \? '<div class=\"fact\">.*?</div>' : \"\"\) \+", s)
assert m2, 'seat fact'
s = s[:m2.start()] + s[m2.end():]

# the assistant: no committee answer
m3 = re.search(r"\n\s*if \(cm\) \{\n\s*return \{ t: T2\(\{ en: \"Your committee from the list.*?\n\s*\}\n", s, re.S)
assert m3, 'assistant committee'
s = s[:m3.start()] + '\n' + s[m3.end():]

# the export text
m4 = re.search(r"\n\s*lines\.push\(\"Next exam: \" \+ T\(nx\.name\).*?\);", s, re.S)
assert m4, 'export line'
s = s[:m4.start()] + '\n    lines.push("Next exam: " + T(nx.name) + " | " + T(nx.day) + " | time " + T(nx.time) + " | room " + T(nx.room) + " | subject " + (nx.subjId || "") + ".");' + s[m4.end():]

# the welcome line pointed at a list that is no longer here
m5 = re.search(r"'<p class=\"wel-name\">' \+ \(ar \? \"واكتب اسمك الحقيقي زي ما هو مكتوب في كشف اللجان[^)]*\).*?\+ \"\.\" \+", s, re.S)
if m5:
    s = s[:m5.start()] + """'<p class="wel-name">' + (ar ? "واكتب اسمك الحقيقي." : "Use your real name.") + "</p>" + """ + s[m5.end():]

left = [l for l in s.split('\n') if 'كشف' in l or 'مقعد' in l or 'listKey' in l or 'committeeFor' in l]
print('remaining lines mentioning lists/seats:', len(left))
for l in left[:6]:
    print('   ', l.strip()[:110])
assert '\x00' not in s
io.open('.t-a3', 'w', encoding='utf-8').write(s)
os.replace('.t-a3', p)
print('ok', len(s))
