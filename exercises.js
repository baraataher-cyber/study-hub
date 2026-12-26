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
  }
};
