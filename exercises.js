window.SQEX = {
  'db:5-6': {
    kind: 'sql',
    sizeEn: '0.7 MB, once',
    sizeAr: '0٫7 ميجا، مرة واحدة',
    mockEn: 'A real SQL database in your browser, no server. The engine is 0.7 MB and loads the first time you press Run, then stays cached.',
    mockAr: 'قاعدة بيانات SQL حقيقية جوه متصفحك، من غير سيرفر. المحرّك 0٫7 ميجا وبيتحمّل أول مرة تدوس شغّل، وبعدها بيفضل محفوظ.',
    taskEn: 'The table <code>Customers</code> has four columns: <code>CustomerID</code>, <code>ContactName</code>, <code>City</code>, <code>Country</code>. Write a <code>SELECT</code> that shows the name and the city of every customer whose country is <code>Germany</code>, sorted by city from A to Z.',
    taskAr: 'جدول <code>Customers</code> فيه أربعة أعمدة: رقم العميل، واسمه، والمدينة، والدولة. اكتب <code>SELECT</code> بيعرض اسم كل عميل ومدينته، للعملاء اللي دولتهم <code>Germany</code> بس، ومرتّبين بالمدينة من A لـ Z.',
    ddl: [
      'CREATE TABLE Customers (CustomerID INTEGER PRIMARY KEY, ContactName TEXT, City TEXT, Country TEXT);'
    ],
    seed: [
      "INSERT INTO Customers VALUES (1,'Alfred Schmidt','Frankfurt','Germany');",
      "INSERT INTO Customers VALUES (2,'Ana Trujillo','Mexico City','Mexico');",
      "INSERT INTO Customers VALUES (3,'Antonio Moreno','Mexico City','Mexico');",
      "INSERT INTO Customers VALUES (4,'Thomas Hardy','London','UK');",
      "INSERT INTO Customers VALUES (5,'Christina Berglund','Lulea','Sweden');",
      "INSERT INTO Customers VALUES (6,'Hanna Moos','Mannheim','Germany');",
      "INSERT INTO Customers VALUES (7,'Frederique Citeaux','Strasbourg','France');",
      "INSERT INTO Customers VALUES (8,'Maria Anders','Berlin','Germany');"
    ],
    preview: {
      columns: ['CustomerID', 'ContactName', 'City', 'Country'],
      rows: [
        [1, 'Alfred Schmidt', 'Frankfurt', 'Germany'],
        [2, 'Ana Trujillo', 'Mexico City', 'Mexico'],
        [3, 'Antonio Moreno', 'Mexico City', 'Mexico'],
        [4, 'Thomas Hardy', 'London', 'UK'],
        [5, 'Christina Berglund', 'Lulea', 'Sweden'],
        [6, 'Hanna Moos', 'Mannheim', 'Germany'],
        [7, 'Frederique Citeaux', 'Strasbourg', 'France'],
        [8, 'Maria Anders', 'Berlin', 'Germany']
      ]
    },
    starter: 'SELECT ',
    expect: {
      columns: ['ContactName', 'City'],
      rows: [
        ['Maria Anders', 'Berlin'],
        ['Alfred Schmidt', 'Frankfurt'],
        ['Hanna Moos', 'Mannheim']
      ]
    }
  },

  'oop:4': {
    kind: 'code',
    lang: 'c++',
    langId: 54,
    sizeEn: '',
    sizeAr: '',
    mockEn: 'Check answer works with no network at all. Run sends only your code to a shared free service (Wandbox, with Judge0 as a fallback) and shows the real output; nothing is installed on your phone and nothing about you is sent.',
    mockAr: '«افحص الإجابة» بيشتغل من غير نت خالص. «شغّل» بيبعت الكود بس لخدمة مجانية مشتركة (Wandbox, with Judge0 as a fallback) وبيوريك الناتج الحقيقي؛ مفيش حاجة بتتحمّل على موبايلك ومفيش أي بيانات عنك بتتبعت.',
    taskEn: 'A constructor has the same name as the class, no return type, and runs the moment an object is created. Write a class <code>Student</code> with private <code>name</code> (string) and <code>grade</code> (int), give it a constructor that takes both, then create one student in <code>main</code> and print exactly: <code>name: Sara, grade: 90</code>',
    taskAr: 'الـ <code>constructor</code> اسمه زي الكلاس بالظبط، من غير نوع رجوع، وبيشتغل أول ما الكائن بيتعمل. اعمل كلاس <code>Student</code> فيه متغيرين <code>private</code>: <code>name</code> من نوع <code>string</code>، و<code>grade</code> من نوع <code>int</code>. وبعد كده اعمل كائن واحد في <code>main</code> واطبع بالظبط: <code>name: Sara, grade: 90</code>',
    starter: '#include <iostream>\nusing namespace std;\n\nclass Student {\n  // your code here\n};\n\nint main() {\n  // create one Student and print the line\n  return 0;\n}\n',
    expectOut: 'name: Sara, grade: 90',
    checks: [
      { en: 'a class named Student', ar: 'كلاس اسمه Student', re: 'class\\s+Student\\b' },
      { en: 'private data members', ar: 'متغيرات private', re: 'private\\s*:' },
      { en: 'a constructor named Student that takes two values', ar: 'constructor باسم الكلاس وبياخد قيمتين', re: 'Student\\s*\\([^)]*,[^)]*\\)' },
      { en: 'a student object created in main', ar: 'كائن Student متعمل في main', re: 'Student\\s+\\w+\\s*\\(' },
      { en: 'the line printed with cout', ar: 'الطباعة بـ cout', re: 'cout\\s*<<' }
    ]
  },

  'os:6': {
    kind: 'code',
    lang: 'c#',
    langId: 51,
    sizeEn: '',
    sizeAr: '',
    mockEn: 'Lab 05, Exercise 1 from your own lab sheet. Check answer works with no network; Run sends only your code to a shared free service (Wandbox, with Judge0 as a fallback) and shows the real output.',
    mockAr: 'تمرين 1 من لاب 5 في شيت اللاب بتاعك. «افحص الإجابة» بيشتغل من غير نت، و«شغّل» بيبعت الكود بس لخدمة مجانية مشتركة (Wandbox, with Judge0 as a fallback) وبيوريك الناتج الحقيقي.',
    taskEn: 'Lab 05, Exercise 1: all four processes arrive at time 0. Write a C# program that calculates CT, TAT and WT with FCFS, then prints the table, the average TAT and the average WT. The processes are <code>P1</code> AT 0 BT 6, <code>P2</code> AT 0 BT 8, <code>P3</code> AT 0 BT 7, <code>P4</code> AT 0 BT 3.',
    taskAr: 'تمرين 1 من لاب 5: الأربع عمليات كلهم واصلين في الوقت صفر. اكتب برنامج C# بيحسب <code>CT</code> و <code>TAT</code> و <code>WT</code> بطريقة <code>FCFS</code>، وبعدين يطبع الجدول ومتوسط <code>TAT</code> ومتوسط <code>WT</code>. العمليات: <code>P1</code> وصول 0 ووقت 6، <code>P2</code> وصول 0 ووقت 8، <code>P3</code> وصول 0 ووقت 7، <code>P4</code> وصول 0 ووقت 3.',
    starter: 'using System;\nusing System.Linq;\n\nclass Job\n{\n    public string Name;\n    public int Arrival, Burst;\n    public int Completion, Turnaround, Waiting;\n}\n\nclass Program\n{\n    static void Main()\n    {\n        // your code here\n    }\n}\n',
    expectOut: 'PID | AT | BT | CT | TAT | WT\n----+----+----+----+-----+----\nP1 | 0 | 6 | 6 | 6 | 0\nP2 | 0 | 8 | 14 | 14 | 6\nP3 | 0 | 7 | 21 | 21 | 14\nP4 | 0 | 3 | 24 | 24 | 21\nAverage TAT = 16.25\nAverage WT = 10.25',
    checks: [
      { en: 'a class that holds one process', ar: 'كلاس بيمسك بيانات العملية', re: 'class\\s+\\w+' },
      { en: 'an array of processes', ar: 'مصفوفة فيها العمليات', re: '(new\\s+\\w+\\s*\\[|\\[\\]\\s+\\w+\\s*=)' },
      { en: 'the times calculated in a loop', ar: 'حساب الأوقات في لوب', re: '(foreach|for)\\s*\\(' },
      { en: 'the table printed with Console.WriteLine', ar: 'طباعة الجدول بـ Console.WriteLine', re: 'Console\\.WriteLine' },
      { en: 'an average printed', ar: 'طباعة المتوسط', re: 'Average' }
    ]
  },

  'web:1': {
    kind: 'web',
    sizeEn: '',
    sizeAr: '',
    mockEn: "Runs entirely in your browser: the page is built in a sandboxed frame on this device. No server, no key, and nothing about you is sent anywhere.",
    mockAr: "بيشتغل كله جوه متصفحك: الصفحة بتتبني في إطار معزول على جهازك. من غير سيرفر ومن غير مفتاح، ومفيش أي حاجة عنك بتتبعت.",
    taskEn: "Every page starts as one HTML file. Write a page with an <code>&lt;h1&gt;</code> that says <code>Welcome to my page</code>, and a <code>&lt;p&gt;</code> under it that says <code>I am learning HTML.</code>",
    taskAr: "أي صفحة بتبدأ بملف HTML واحد. اكتب صفحة فيها <code>&lt;h1&gt;</code> مكتوب فيه <code>Welcome to my page</code>، وتحته <code>&lt;p&gt;</code> مكتوب فيه <code>I am learning HTML.</code>",
    starter: "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\">\n  <title>My first page</title>\n</head>\n<body>\n  <!-- your page here -->\n</body>\n</html>\n",
    expectText: ["Welcome to my page", "I am learning HTML."],
    checks: [
      { en: "an h1 element", ar: "عنصر h1", re: "<h1[\\s>]" },
      { en: "a p element", ar: "عنصر p", re: "<p[\\s>]" }
    ]
  },

  'web:2': {
    kind: 'web',
    sizeEn: '',
    sizeAr: '',
    mockEn: "Runs entirely in your browser: the page is built in a sandboxed frame on this device. No server, no key, and nothing about you is sent anywhere.",
    mockAr: "بيشتغل كله جوه متصفحك: الصفحة بتتبني في إطار معزول على جهازك. من غير سيرفر ومن غير مفتاح، ومفيش أي حاجة عنك بتتبعت.",
    taskEn: "A list, a link and an image. Write an unordered list with three items: <code>Apple</code>, <code>Banana</code>, <code>Mango</code>. Under it one paragraph that holds a single link to <code>https://developer.mozilla.org</code> with the text <code>MDN</code>, and an <code>&lt;img&gt;</code> that has both a <code>src</code> and an <code>alt</code> attribute.",
    taskAr: "قايمة ولينك وصورة. اكتب قايمة نقط (<code>&lt;ul&gt;</code>) فيها ثلاث عناصر: <code>Apple</code> و<code>Banana</code> و<code>Mango</code>. وتحتها باراجراف فيه لينك واحد لـ <code>https://developer.mozilla.org</code> مكتوب عليه <code>MDN</code>، وصورة <code>&lt;img&gt;</code> فيها <code>src</code> و<code>alt</code>.",
    starter: "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\">\n  <title>Lists and links</title>\n</head>\n<body>\n  <!-- the list, the paragraph with the link, and the image -->\n</body>\n</html>\n",
    expectText: ["Apple", "Banana", "Mango", "MDN"],
    checks: [
      { en: "a ul element", ar: "عنصر ul", re: "<ul[\\s>]" },
      { en: "three li items", ar: "ثلاث عناصر li", re: "(<li[\\s>][\\s\\S]*){3}" },
      { en: "a link to developer.mozilla.org", ar: "لينك على developer.mozilla.org", re: "<a[^>]+href=[\"']https?://developer\\.mozilla\\.org" },
      { en: "an img with a src and an alt", ar: "صورة فيها src و alt", re: "<img[^>]*src=[^>]*alt=|<img[^>]*alt=[^>]*src=" }
    ]
  },

  'web:3': {
    kind: 'web',
    sizeEn: '',
    sizeAr: '',
    mockEn: "Runs entirely in your browser: the page is built in a sandboxed frame on this device. No server, no key, and nothing about you is sent anywhere.",
    mockAr: "بيشتغل كله جوه متصفحك: الصفحة بتتبني في إطار معزول على جهازك. من غير سيرفر ومن غير مفتاح، ومفيش أي حاجة عنك بتتبعت.",
    taskEn: "Tables and forms. Write a table with a header row <code>Name</code> and <code>Mark</code>, and one row of data: <code>Sara</code> and <code>90</code>. Under it a form with a label that says <code>Email</code> for a text input, and a submit button that says <code>Send</code>.",
    taskAr: "جداول وفورمات. اكتب جدول فيه صف رأس بأعمدة <code>Name</code> و<code>Mark</code>، وصف بيانات واحد: <code>Sara</code> و<code>90</code>. وتحته فورم فيه <code>label</code> مكتوب عليه <code>Email</code> لمربع نص، وزرار <code>submit</code> مكتوب عليه <code>Send</code>.",
    starter: "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\">\n  <title>Tables and forms</title>\n</head>\n<body>\n  <!-- the table, then the form -->\n</body>\n</html>\n",
    expectText: ["Name", "Mark", "Sara", "90"],
    checks: [
      { en: "a table with a header row", ar: "جدول فيه صف رأس", re: "<table[\\s>][\\s\\S]*<th[\\s>]" },
      { en: "a form", ar: "فورم", re: "<form[\\s>]" },
      { en: "a label for the input", ar: "label للمربع", re: "<label[^>]*>[\\s\\S]*?<input" },
      { en: "a text input", ar: "مربع نص", re: "<input[^>]*type=[\"']?text" },
      { en: "a submit button", ar: "زرار submit", re: "<button[^>]*type=[\"']?submit|type=[\"']?submit[^>]*>" }
    ]
  },

  'web:4': {
    kind: 'web',
    sizeEn: '',
    sizeAr: '',
    mockEn: "Runs entirely in your browser: the page is built in a sandboxed frame on this device. No server, no key, and nothing about you is sent anywhere.",
    mockAr: "بيشتغل كله جوه متصفحك: الصفحة بتتبني في إطار معزول على جهازك. من غير سيرفر ومن غير مفتاح، ومفيش أي حاجة عنك بتتبعت.",
    taskEn: "CSS lives in a <code>&lt;style&gt;</code> block. Give the paragraph the class <code>note</code>, then make <code>.note</code> green (<code>green</code> or <code>#008000</code>) and <code>16px</code>.",
    taskAr: "الـ CSS بيتكتب جوه <code>&lt;style&gt;</code>. خلّي الباراجراف عليه كلاس <code>note</code>، وبعدين خلّي <code>.note</code> لونه أخضر (<code>green</code> أو <code>#008000</code>) وحجم خطه <code>16px</code>.",
    starter: "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\">\n  <title>First CSS</title>\n  <style>\n    /* your rule here */\n  </style>\n</head>\n<body>\n  <p class=\"note\">This is a note</p>\n</body>\n</html>\n",
    expectText: ["This is a note"],
    probe: {"selector": ".note", "style": {"color": "rgb(0, 128, 0)", "fontSize": "16px"}},
    checks: [
      { en: "a style block", ar: "بلوك style", re: "<style[\\s>]" },
      { en: "a rule for .note", ar: "قاعدة لـ .note", re: "\\.note\\s*\\{" }
    ]
  },

  'web:5': {
    kind: 'web',
    sizeEn: '',
    sizeAr: '',
    mockEn: "Runs entirely in your browser: the page is built in a sandboxed frame on this device. No server, no key, and nothing about you is sent anywhere.",
    mockAr: "بيشتغل كله جوه متصفحك: الصفحة بتتبني في إطار معزول على جهازك. من غير سيرفر ومن غير مفتاح، ومفيش أي حاجة عنك بتتبعت.",
    taskEn: "The box model. A <code>&lt;div&gt;</code> with the class <code>box</code> and the text <code>Box</code> inside it. Give <code>.box</code> <code>padding: 20px</code>, a <code>2px solid black</code> border, and <code>box-sizing: border-box</code>.",
    taskAr: "الـ box model. اعمل <code>&lt;div&gt;</code> عليه كلاس <code>box</code> وجواه نص <code>Box</code>. وخلّي <code>.box</code> فيه <code>padding: 20px</code>، وبرواز <code>2px solid black</code>، و<code>box-sizing: border-box</code>.",
    starter: "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\">\n  <title>The box model</title>\n  <style>\n    /* your rule here */\n  </style>\n</head>\n<body>\n  <div class=\"box\">Box</div>\n</body>\n</html>\n",
    expectText: ["Box"],
    probe: {"selector": ".box", "style": {"paddingTop": "20px", "borderTopWidth": "2px", "borderTopStyle": "solid", "boxSizing": "border-box"}},
    checks: [
      { en: "a rule for .box", ar: "قاعدة لـ .box", re: "\\.box\\s*\\{" }
    ]
  },

  'web:6': {
    kind: 'web',
    sizeEn: '',
    sizeAr: '',
    mockEn: "Runs entirely in your browser: the page is built in a sandboxed frame on this device. No server, no key, and nothing about you is sent anywhere.",
    mockAr: "بيشتغل كله جوه متصفحك: الصفحة بتتبني في إطار معزول على جهازك. من غير سيرفر ومن غير مفتاح، ومفيش أي حاجة عنك بتتبعت.",
    taskEn: "Float and position. Two divs: one with the class <code>badge</code> holding the text <code>Sale</code>, and one with the class <code>text</code> holding <code>New arrivals</code>. Pin <code>.badge</code> to the top-right corner with <code>position: absolute</code>, <code>top: 0</code> and <code>right: 0</code>.",
    taskAr: "الـ float والـ position. اتنين div: واحد عليه كلاس <code>badge</code> وجواه نص <code>Sale</code>، وواحد عليه كلاس <code>text</code> وجواه <code>New arrivals</code>. ثبّت <code>.badge</code> في الركن اليمين فوق بـ <code>position: absolute</code> و<code>top: 0</code> و<code>right: 0</code>.",
    starter: "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\">\n  <title>Float and position</title>\n  <style>\n    /* your rule here */\n  </style>\n</head>\n<body>\n  <div class=\"badge\">Sale</div>\n  <div class=\"text\">New arrivals</div>\n</body>\n</html>\n",
    expectText: ["Sale", "New arrivals"],
    probe: {"selector": ".badge", "style": {"position": "absolute", "top": "0px", "right": "0px"}},
    checks: [
      { en: "position: absolute on .badge", ar: "position: absolute على .badge", re: "position\\s*:\\s*absolute" }
    ]
  },

  'network:6': {
    kind: 'code',
    lang: 'c++',
    langId: 54,
    sizeEn: '',
    sizeAr: '',
    mockEn: "Check answer works with no network at all. Run sends only your code to a shared free service (Wandbox, with Judge0 as a fallback) and shows the real output; nothing is installed on your phone and nothing about you is sent.",
    mockAr: "«افحص الإجابة» بيشتغل من غير نت خالص. «شغّل» بيبعت الكود بس لخدمة مجانية مشتركة (Wandbox, with Judge0 as a fallback) وبيوريك الناتج الحقيقي؛ مفيش حاجة بتتحمّل على موبايلك ومفيش أي بيانات عنك بتتبعت.",
    taskEn: "Subnetting by machine. The address is <code>192.168.10.0</code> with prefix <code>/26</code>. Write a C++ program that takes the prefix in a variable, works out the subnet from it, and prints exactly these six lines: the network address, the broadcast, the first host, the last host, how many hosts are usable, and the subnet mask in dotted decimal.",
    taskAr: "التقسيم الفرعي بالبرمجة. العنوان <code>192.168.10.0</code> والبريفكس <code>/26</code>. اكتب برنامج C++ بياخد البريفكس في متغير، ويحسب منه الشبكة، ويطبع بالظبط ستة أسطر: عنوان الشبكة، والبث، وأول عنوان، وآخر عنوان، وعدد الأجهزة القابلة للاستخدام، وقناع الشبكة بالنقط.",
    starter: "#include <iostream>\n#include <cmath>\nusing namespace std;\n\nint main() {\n  int prefix = 26;          // the /26 from the question\n  int ip[4] = {192, 168, 10, 0};\n  // work out the host bits, then the range and the mask\n  return 0;\n}\n",
    expectOut: "Network: 192.168.10.0\nBroadcast: 192.168.10.63\nFirst host: 192.168.10.1\nLast host: 192.168.10.62\nUsable hosts: 62\nMask: 255.255.255.192",
    checks: [
      { en: "the prefix kept in a variable", ar: "البريفكس في متغير", re: "int\\s+prefix" },
      { en: "a calculation, not a printed constant", ar: "حساب مش قيمة مطبوعة", re: "32\\s*-\\s*prefix|pow\\s*\\(|1\\s*<<" },
      { en: "all six lines printed", ar: "الستة أسطر مطبوعين", re: "cout\\s*<<" },
      { en: "the mask in dotted decimal", ar: "القناع بالنقط", re: "255\\.255\\.255" }
    ]
  },

  'discrete:1': {
    kind: 'code',
    lang: 'c++',
    langId: 54,
    sizeEn: '',
    sizeAr: '',
    mockEn: "Check answer works with no network at all. Run sends only your code to a shared free service (Wandbox, with Judge0 as a fallback) and shows the real output; nothing is installed on your phone and nothing about you is sent.",
    mockAr: "«افحص الإجابة» بيشتغل من غير نت خالص. «شغّل» بيبعت الكود بس لخدمة مجانية مشتركة (Wandbox, with Judge0 as a fallback) وبيوريك الناتج الحقيقي؛ مفيش حاجة بتتحمّل على موبايلك ومفيش أي بيانات عنك بتتبعت.",
    taskEn: "Logic and Proofs. A truth table is the quickest way to see that a rule holds. Write a C++ program that prints the truth table of <code>p → q</code> for every combination of p and q, with a header line, starting from p = 1.",
    taskAr: "المنطق والإثبات. جدول الحقيقة أسرع طريقة تتأكد بيها إن قاعدة صحيحة. اكتب برنامج C++ بيطبع جدول الحقيقة لـ <code>p → q</code> لكل احتمالات p و q، بسطر عنوان في الأول، ويبدأ من p = 1.",
    starter: "#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << \"p q p->q\" << endl;\n  // print the four rows\n  return 0;\n}\n",
    expectOut: "p q p->q\n1 1 1\n1 0 0\n0 1 1\n0 0 1",
    checks: [
      { en: "a loop over the four cases", ar: "لوب على الأربع حالات", re: "for\\s*\\(|while\\s*\\(" },
      { en: "the implication worked out, not typed", ar: "الاستلزام محسوب مش مكتوب", re: "!\\s*p\\s*\\|\\||\\?|==|\\bp\\s*&&" },
      { en: "every row printed", ar: "كل سطر مطبوع", re: "cout\\s*<<" }
    ]
  }
};
