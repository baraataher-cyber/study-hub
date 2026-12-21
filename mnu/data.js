/* MNU Study Hub — content. Every string is [English, Arabic]. */
const D = {
  uni: { en: "Minya National University", ar: "جامعة المنيا الوطنية" },
  faculty: { en: "Faculty of Computer Science and Artificial Intelligence", ar: "Faculty of Computer Science and Artificial Intelligence" },
  brandSub: { en: "WEB PROGRAMMING · PRACTICAL", ar: "برمجة الويب · العملي" },

  subjects: [
    { id: "oop", kicker: { en: "JAVA", ar: "جافا" }, name: { en: "Object-Oriented Programming", ar: "البرمجة الكائنية" }, short: { en: "OOP", ar: "OOP" } },
    { id: "prog2", kicker: { en: "WEB", ar: "ويب" }, name: { en: "Programming 2 · Web", ar: "برمجة 2 · ويب" }, short: { en: "Programming 2", ar: "برمجة 2" }, manifestId: "web" },
    { id: "discrete", kicker: { en: "MATH", ar: "رياضة" }, name: { en: "Discrete Structure", ar: "التركيب المتقطع" }, short: { en: "Discrete", ar: "المتقطعة" } },
    { id: "os", kicker: { en: "SYSTEMS", ar: "أنظمة" }, name: { en: "Operating System", ar: "نظم التشغيل" }, short: { en: "Operating System", ar: "نظم التشغيل" } },
    { id: "db", kicker: { en: "SQL", ar: "SQL" }, name: { en: "Database Management", ar: "إدارة قواعد البيانات" }, short: { en: "Database", ar: "قواعد البيانات" } },
    { id: "net", kicker: { en: "TCP/IP", ar: "TCP/IP" }, name: { en: "Networks", ar: "الشبكات" }, short: { en: "Networks", ar: "الشبكات" }, manifestId: "network" }
  ],


  plan: [
    { n: 8, name: { en: "Team Page", ar: "صفحة الفريق" }, topic: { en: "Flexbox", ar: "Flexbox" } },
    { n: 9, name: { en: "Services Page", ar: "صفحة الخدمات" }, topic: { en: "CSS Grid", ar: "CSS Grid" } }
  ],

  week: [
    { d: { en: "MON", ar: "الاتنين" }, n: 14, blk: { en: "Flexbox drill · 25m", ar: "تمرين Flexbox · 25د" } },
    { d: { en: "TUE", ar: "الثلاثاء" }, n: 15, blk: { en: "Box model · 20m", ar: "الـ box model · 20د" } },
    { d: { en: "WED", ar: "الأربع" }, n: 16, blk: { en: "Selectors · 15m", ar: "المحددات · 15د" } },
    { d: { en: "THU", ar: "الخميس" }, n: 17, blk: { en: "Model 8 review · 30m", ar: "مراجعة موديل 8 · 30د" } },
    { d: { en: "FRI", ar: "الجمعة" }, n: 18, blk: { en: "Light day", ar: "يوم خفيف" } },
    { d: { en: "SAT", ar: "السبت" }, n: 19, blk: { en: "Practical exam", ar: "امتحان عملي" } },
    { d: { en: "SUN", ar: "الحد" }, n: 20, blk: { en: "Networks practice", ar: "تدريب الشبكات" } }
  ],

  /* ---- HTML & CSS quick reference ---- */
  concepts: [
    {
      id: "doc", tag: "HTML", name: { en: "HTML document", ar: "مستند HTML" },
      desc: { en: "Every page starts with a document type and a root element. The head holds page info; the body holds what people see.", ar: "كل صفحة بتبدأ بنوع المستند والعنصر الجذري. الـ head فيه معلومات الصفحة، والـ body فيه اللي المستخدم بيشوفه." },
      code: [
        { t: "<!doctype html>", ex: { en: "Tells the browser to use modern HTML.", ar: "بيقول للمتصفح يستخدم HTML الحديث." }, why: { en: "Without this line: the element may lose its meaning or behave unexpectedly.", ar: "من غير السطر ده: العنصر ممكن يفقد معناه أو يتصرف بشكل غلط." } },
        { t: '<html lang="en">', ex: { en: "The root element. lang tells screen readers and search engines the language.", ar: "العنصر الجذري. lang بيقول للقارئ الصوتي ومحركات البحث لغة الصفحة." }, why: { en: "Without this line: pronunciation and translation hints are lost.", ar: "من غير السطر ده: تلميحات النطق والترجمة بتضيع." } },
        { t: "<head><title>Page</title></head>", ex: { en: "The head carries the tab title and other page info.", ar: "الـ head فيه عنوان التاب وباقي معلومات الصفحة." }, why: { en: "Without this line: the browser tab shows the file name instead.", ar: "من غير السطر ده: التاب بيعرض اسم الملف." } },
        { t: "<body>Hello, web.</body>", ex: { en: "The body holds everything visible on the page.", ar: "الـ body فيه كل حاجة ظاهرة في الصفحة." }, why: { en: "Without this line: the page renders empty.", ar: "من غير السطر ده: الصفحة بتظهر فاضية." } },
        { t: "</html>", ex: { en: "Closes the root element.", ar: "بيغلق العنصر الجذري." }, why: { en: "Without this line: the browser guesses where the page ends.", ar: "من غير السطر ده: المتصفح بيخمن الصفحة بتخلص فين." } }
      ],
      demo: '<div class="kick">HTML BASICS</div><h3>HTML document</h3><p>A small example, made easier to understand.</p>'
    },
    {
      id: "tags", tag: "HTML", name: { en: "Tags & attributes", ar: "الوسوم والخصائص" },
      desc: { en: "Tags describe structure. Attributes add information the tag needs, written as name=\"value\".", ar: "الوسوم بتوصف التركيب. الخصائص بتضيف معلومات الوسم محتاجها، مكتوبة name=\"value\"." },
      code: [
        { t: '<a href="/notes">Notes</a>', ex: { en: "href is where the link goes; the text is what people click.", ar: "href هو مكان اللينك، والنص هو اللي بيتضغط عليه." }, why: { en: "Without href: it looks like a link but does nothing.", ar: "من غير href: بيبان لينك بس مش بيعمل حاجة." } },
        { t: '<img src="team.jpg" alt="Team">', ex: { en: "src is the image path; alt describes it when it cannot load.", ar: "src مسار الصورة، و alt بيوصفها لو مش حملت." }, why: { en: "Without alt: screen readers get nothing.", ar: "من غير alt: القارئ الصوتي مش بيلاقي حاجة." } },
        { t: '<input type="email" required>', ex: { en: "Attributes can change behaviour and validation.", ar: "الخصائص ممكن تغير السلوك والتحقق." }, why: { en: "Without required: the form accepts an empty field.", ar: "من غير required: الفورم بيقبل خانة فاضية." } }
      ],
      demo: '<div class="kick">ATTRIBUTES</div><h3>Notes &amp; images</h3><p>A link carries href, an image carries src and alt.</p>'
    },
    {
      id: "semantic", tag: "HTML", name: { en: "Semantic elements", ar: "العناصر الدلالية" },
      desc: { en: "Semantic tags say what a part of the page is, not just how it looks.", ar: "الوسوم الدلالية بتقول الجزء ده إيه، مش شكله بس." },
      code: [
        { t: "<header>", ex: { en: "The intro area: logo, heading, maybe a short line.", ar: "منطقة المقدمة: اللوجو والعنوان وسطر قصير." }, why: { en: "Without it: the top of the page is just a div.", ar: "من غيرها: أول الصفحة مجرد div." } },
        { t: "<nav>", ex: { en: "A block of navigation links.", ar: "بلوك لينكات تنقل." }, why: { en: "Without it: screen readers cannot jump to navigation.", ar: "من غيرها: القارئ الصوتي مش يقدر ينط للتنقل." } },
        { t: "<main>", ex: { en: "The primary content of the page, once.", ar: "المحتوى الأساسي للصفحة، مرة واحدة." }, why: { en: "Without it: nothing tells the browser what matters most.", ar: "من غيرها: مفيش حاجة بتقول للمتصفح الأهم إيه." } },
        { t: "<section> <article> <footer>", ex: { en: "A related group, a self-contained item, and closing info.", ar: "مجموعة مترابطة، وعنصر قائم بذاته، ومعلومات الختام." }, why: { en: "Without them: the structure is flat and hard to skim.", ar: "من غيرهم: التركيب مسطح وصعب تتصفحه." } }
      ],
      demo: '<div class="kick">PEOPLE FIRST</div><h3>Meet the team.</h3><p>Header, main, section and article describe the page.</p>'
    },
    {
      id: "selectors", tag: "CSS", name: { en: "CSS selectors", ar: "محددات CSS" },
      desc: { en: "A selector chooses which elements a rule applies to.", ar: "المحدد بيختار العناصر اللي القاعدة بتتطبق عليها." },
      code: [
        { t: "p { color: #292923; }", ex: { en: "Type selector: every paragraph.", ar: "محدد بالنوع: كل باراجراف." }, why: { en: "Without a selector: the rule applies to nothing.", ar: "من غير محدد: القاعدة مش بتتطبق على حاجة." } },
        { t: ".card { padding: 16px; }", ex: { en: "Class selector: every element with class=\"card\".", ar: "محدد بالكلاس: كل عنصر عنده class=\"card\"." }, why: { en: "Without the dot: it looks for a tag named card.", ar: "من غير النقطة: بيدور على وسم اسمه card." } },
        { t: "#hero { }", ex: { en: "ID selector: the one element with that id.", ar: "محدد بالـ id: العنصر الوحيد بالمعرف ده." }, why: { en: "Without the hash: the rule is ignored.", ar: "من غير الـ #: القاعدة بتتجاهل." } },
        { t: ".card h2 { }", ex: { en: "Descendant: h2 inside .card only.", ar: "تابع: h2 جوه .card بس." }, why: { en: "Without the space: it means both classes on one element.", ar: "من غير المسافة: معناها الكلاسين على نفس العنصر." } }
      ],
      demo: '<div class="kick">SELECTORS</div><h3>Choose precisely</h3><p>Type, class, id and descendant selectors.</p>'
    },
    {
      id: "box", tag: "CSS", name: { en: "The box model", ar: "موديل الصندوق" },
      desc: { en: "Every element is a box: content, padding, border, margin.", ar: "كل عنصر صندوق: محتوى، حشو، إطار، هامش." },
      code: [
        { t: "box-sizing: border-box;", ex: { en: "Width includes padding and border, so sizing stays predictable.", ar: "العرض بيشمل الحشو والإطار، فالمقاسات تبقى متوقعة." }, why: { en: "Without it: a 300px card with padding becomes wider than 300px.", ar: "من غيرها: كارت 300px معاه حشو بيبقى أوسع من 300px." } },
        { t: "padding: 16px;", ex: { en: "Space inside the border.", ar: "مسافة جوه الإطار." }, why: { en: "Without it: text touches the edge.", ar: "من غيرها: النص بيلزق في الحرف." } },
        { t: "margin: 0 auto;", ex: { en: "Space outside the border; auto centers a fixed-width block.", ar: "مسافة بره الإطار؛ auto بيوسط بلوك بعرض ثابت." }, why: { en: "Without it: the block sits at the start edge.", ar: "من غيرها: البلوك بيلزق في البداية." } },
        { t: "border: 1px solid #ddd;", ex: { en: "Thickness, style and colour in one line.", ar: "السُمك والشكل واللون في سطر واحد." }, why: { en: "Without a style: the border does not render.", ar: "من غير النوع: الإطار مش بيظهر." } }
      ],
      demo: '<div class="kick">BOX MODEL</div><h3>Content, padding, border</h3><p>Space is part of the layout, not an afterthought.</p>'
    },
    {
      id: "display", tag: "CSS", name: { en: "Display", ar: "خاصية display" },
      desc: { en: "display decides whether a box stacks, sits inline, or becomes a flex or grid container.", ar: "display بيحدد الصندوق يتكدس، يبقى inline، ولا يبقى حاوية flex أو grid." },
      code: [
        { t: "display: block;", ex: { en: "Takes the full width and starts on a new line.", ar: "بياخد العرض كله ويبدأ سطر جديد." }, why: { en: "Without it: inline elements ignore width and height.", ar: "من غيرها: العناصر inline بتتجاهل العرض والارتفاع." } },
        { t: "display: inline;", ex: { en: "Flows inside text, width comes from content.", ar: "بيجري جوه النص، عرضه من محتواه." }, why: { en: "Without it: a link breaks the sentence onto a new line.", ar: "من غيرها: اللينك بيكسر الجملة لسطر جديد." } },
        { t: "display: inline-block;", ex: { en: "Flows inline but keeps width and height.", ar: "بيجري inline لكن بيحفظ العرض والارتفاع." }, why: { en: "Without it: you cannot size an inline element.", ar: "من غيرها: مش تقدر تحدد حجم عنصر inline." } },
        { t: "display: none;", ex: { en: "Removes the box from the layout entirely.", ar: "بيشيل الصندوق من التخطيط خالص." }, why: { en: "Without it: hidden content still takes space.", ar: "من غيرها: المحتوى المخفي بياخد مساحة." } }
      ],
      demo: '<div class="kick">DISPLAY</div><h3>Stack or flow</h3><p>Block, inline, inline-block, none.</p>'
    },
    {
      id: "position", tag: "CSS", name: { en: "Position", ar: "خاصية position" },
      desc: { en: "position takes a box out of the normal flow, or pins it to the page.", ar: "position بيخرج الصندوق من التدفق العادي أو بيثبته في الصفحة." },
      code: [
        { t: "position: relative;", ex: { en: "Stays in flow but becomes the anchor for absolute children.", ar: "بيفضل في مكانه لكن بيبقى مرجع للأبناء absolute." }, why: { en: "Without it: an absolute child escapes to the page corner.", ar: "من غيرها: الابن absolute بيهرب لركن الصفحة." } },
        { t: "position: absolute;", ex: { en: "Placed against the nearest positioned ancestor.", ar: "بيتحدد بالنسبة لأقرب أب متحدد الموضع." }, why: { en: "Without an anchor: it lands on the viewport.", ar: "من غير مرجع: بيلزق في الشاشة." } },
        { t: "position: sticky; top: 0;", ex: { en: "Scrolls normally, then sticks at the offset.", ar: "بيتحرك عادي وبعدين يثبت عند الحد." }, why: { en: "Without top: sticky has nothing to stick to.", ar: "من غير top: مفيش حد يثبت عنده." } },
        { t: "z-index: 10;", ex: { en: "Which layer wins when boxes overlap.", ar: "مين يبقى فوق لما الصناديق تتراكب." }, why: { en: "Without it: the later box covers the menu.", ar: "من غيرها: الصندوق الأخير بيغطي القائمة." } }
      ],
      demo: '<div class="kick">POSITION</div><h3>Relative to what?</h3><p>Relative, absolute, sticky and layering.</p>'
    },
    {
      id: "flex", tag: "CSS", name: { en: "Flexbox", ar: "Flexbox" },
      desc: { en: "Flexbox lays children out in one direction and shares the free space between them.", ar: "Flexbox بيرتب الأبناء في اتجاه واحد ويقسم المساحة الفاضية بينهم." },
      code: [
        { t: "display: flex;", ex: { en: "Turns the container into a flex container; children sit in a row.", ar: "بيحول الحاوية لـ flex والأبناء يقفوا في صف." }, why: { en: "Without it: none of the flex properties do anything.", ar: "من غيرها: خصائص الـ flex كلها مش بتعمل حاجة." } },
        { t: "flex-wrap: wrap;", ex: { en: "Lets children drop to the next line when they run out of room.", ar: "بيخلي الأبناء ينزلوا سطر جديد لما المساحة تخلص." }, why: { en: "Without it: cards squeeze and overflow instead of wrapping.", ar: "من غيرها: الكروت بتتزنق وتطلع بره بدل ما تلف." } },
        { t: "gap: 16px;", ex: { en: "Space between children, never on the outside.", ar: "مسافة بين الأبناء، مش من بره." }, why: { en: "Without it: cards touch each other.", ar: "من غيرها: الكروت بتلزق في بعض." } },
        { t: "justify-content: space-between;", ex: { en: "Distributes children along the main axis.", ar: "بيوزع الأبناء على المحور الأساسي." }, why: { en: "Without it: everything clusters at the start.", ar: "من غيرها: كله بيتكوم في البداية." } },
        { t: "align-items: center;", ex: { en: "Aligns children across the other axis.", ar: "بيحاذي الأبناء على المحور التاني." }, why: { en: "Without it: items stretch to full height.", ar: "من غيرها: العناصر بتتمدد للارتفاع كله." } }
      ],
      demo: '<div class="kick">PEOPLE FIRST</div><h3>Meet the team.</h3><div class="mini-cards"><div class="mini-card"><div class="init">AM</div><b>Amira</b><span>Design</span></div><div class="mini-card"><div class="init">OK</div><b>Omar</b><span>Engineering</span></div><div class="mini-card"><div class="init">NS</div><b>Nour</b><span>Research</span></div></div>'
    },
    {
      id: "grid", tag: "CSS", name: { en: "CSS Grid", ar: "CSS Grid" },
      desc: { en: "Grid places children on rows and columns at the same time.", ar: "Grid بيرتب الأبناء على صفوف وأعمدة في نفس الوقت." },
      code: [
        { t: "display: grid;", ex: { en: "Turns the container into a grid container.", ar: "بيحول الحاوية لـ grid." }, why: { en: "Without it: grid-template-columns is ignored.", ar: "من غيرها: grid-template-columns بتتجاهل." } },
        { t: "grid-template-columns: repeat(3, 1fr);", ex: { en: "Three equal columns that share the width.", ar: "تلات أعمدة متساوية بتقسم العرض." }, why: { en: "Without it: children stack in a single column.", ar: "من غيرها: الأبناء فوق بعض في عمود واحد." } },
        { t: "gap: 20px;", ex: { en: "Space between rows and columns.", ar: "مسافة بين الصفوف والأعمدة." }, why: { en: "Without it: cells touch.", ar: "من غيرها: الخلايا بتلزق." } },
        { t: "@media (max-width: 700px) { grid-template-columns: 1fr; }", ex: { en: "One column on small screens.", ar: "عمود واحد على الشاشات الصغيرة." }, why: { en: "Without it: three columns crush on a phone.", ar: "من غيرها: تلات أعمدة بيتزنقوا على الموبايل." } }
      ],
      demo: '<div class="kick">SERVICES</div><h3>What we do</h3><div class="mini-cards"><div class="mini-card"><div class="init">01</div><b>Strategy</b><span>Find your focus</span></div><div class="mini-card"><div class="init">02</div><b>Design</b><span>Shape the feel</span></div><div class="mini-card"><div class="init">03</div><b>Build</b><span>Ship it</span></div></div>'
    },
    {
      id: "responsive", tag: "CSS", name: { en: "Responsive basics", ar: "أساسيات التجاوب" },
      desc: { en: "Responsive pages adjust to the screen instead of assuming one width.", ar: "الصفحات المتجاوبة بتتعدل حسب الشاشة بدل ما تفترض عرض واحد." },
      code: [
        { t: '<meta name="viewport" content="width=device-width, initial-scale=1">', ex: { en: "Tells phones to use their real width.", ar: "بيقول للموبايل يستخدم عرضه الحقيقي." }, why: { en: "Without it: phones shrink the whole page and zoom out.", ar: "من غيره: الموبايل بيصغر الصفحة كلها." } },
        { t: "@media (max-width: 700px) { }", ex: { en: "Rules that only apply below 700px.", ar: "قواعد بتتطبق تحت 700px بس." }, why: { en: "Without it: one layout has to serve every screen.", ar: "من غيرها: تخطيط واحد لكل الشاشات." } },
        { t: "max-width: 100%;", ex: { en: "Images never overflow their container.", ar: "الصور مش بتطلع بره الحاوية." }, why: { en: "Without it: a large image breaks the layout on mobile.", ar: "من غيرها: صورة كبيرة بتكسر التخطيط على الموبايل." } },
        { t: "flex-wrap: wrap;", ex: { en: "Cards reflow instead of shrinking to unreadable.", ar: "الكروت بتلف بدل ما تصغر لحد ما تبقى مش مقروءة." }, why: { en: "Without it: text becomes too narrow to read.", ar: "من غيرها: النص بيبقى ضيق مش مقروء." } }
      ],
      demo: '<div class="kick">RESPONSIVE</div><h3>One page, every screen</h3><p>Viewport, media queries and fluid images.</p>'
    }
  ],

  /* ---- exam models ---- */
  models: {
    m8: {
      n: 8, name: { en: "Team Page", ar: "صفحة الفريق" }, tool: "Flexbox",
      desc: { en: "Practise Flexbox with a responsive team layout.", ar: "اتمرن على Flexbox بتخطيط فريق متجاوب." },
      task: {
        en: '"Create a responsive team page for a software company. Show a heading and three team members with their role and a short bio. Arrange the cards in a row on wide screens and let them wrap on smaller screens."',
        ar: '"اعمل صفحة فريق متجاوبة لشركة برمجيات. اعرض عنوان و٣ أعضاء فريق مع دور كل واحد ونبذة قصيرة. رتب الكروت في صف على الشاشات الكبيرة وسيبها تلف على الشاشات الصغيرة."'
      },
      by: { en: "— Dr. Asmaa · Web Programming Practical", ar: "— د. أسماء · برمجة الويب العملي" },
      reqs: [
        { en: "A semantic page heading", ar: "عنوان صفحة دلالي" },
        { en: "Three team member cards", ar: "تلات كروت أعضاء فريق" },
        { en: "Flexbox with wrapping", ar: "Flexbox مع لف" },
        { en: "Readable card spacing", ar: "تباعد مقروء للكروت" }
      ],
      focus: { en: "Start with semantic HTML, then choose the right layout tool.", ar: "ابدأ بـ HTML دلالي، بعدين اختار أداة التخطيط الصح." },
      steps: [
        {
          name: { en: "Build the page structure", ar: "ابني هيكل الصفحة" },
          sub: { en: "main identifies the primary content. A section groups one related part of the page.", ar: "main بيحدد المحتوى الأساسي. الـ section بيجمع جزء مترابط من الصفحة." },
          file: "index.html",
          lines: [
            { t: '<main class="team-page">', ex: { en: "main identifies the primary content. A section groups one related part of the page.", ar: "main بيحدد المحتوى الأساسي، والـ section بيجمع جزء مترابط." }, why: { en: "Without this line: the layout or content may not behave as intended.", ar: "من غير السطر ده: التخطيط أو المحتوى ممكن ما يتصرفش صح." } },
            { t: "<h1>Meet the team</h1>", ex: { en: "One h1 per page, and it names the page.", ar: "h1 واحد لكل صفحة وبيسمي الصفحة." }, why: { en: "Without this line: the page has no clear title for readers or search engines.", ar: "من غير السطر ده: الصفحة ملهاش عنوان واضح." } },
            { t: '<section class="team-grid">', ex: { en: "The section that will hold the three member cards.", ar: "الـ section اللي هيشيل كروت الأعضاء التلاتة." }, why: { en: "Without this line: the cards have no shared container to lay out.", ar: "من غير السطر ده: الكروت ملهاش حاوية مشتركة." } },
            { t: "</section>", ex: { en: "Closes the card group.", ar: "بيغلق مجموعة الكروت." }, why: { en: "Without this line: the browser nests later content inside the group.", ar: "من غير السطر ده: المتصفح بيحط اللي بعده جوه المجموعة." } },
            { t: "</main>", ex: { en: "Closes the primary content.", ar: "بيغلق المحتوى الأساسي." }, why: { en: "Without this line: the footer may end up inside main.", ar: "من غير السطر ده: الفوتر ممكن يدخل جوه main." } }
          ]
        },
        {
          name: { en: "Add one card per person", ar: "ضيف كارت لكل شخص" },
          sub: { en: "An article is one self-contained item: here, one person.", ar: "الـ article عنصر قائم بذاته: هنا شخص واحد." },
          file: "index.html",
          lines: [
            { t: '<article class="member">', ex: { en: "One member card. Repeating it three times gives three people.", ar: "كارت عضو واحد. تكراره تلات مرات يعمل تلات أشخاص." }, why: { en: "Without this line: there is nothing to style or space.", ar: "من غير السطر ده: مفيش حاجة تتنسق أو تتباعد." } },
            { t: "<h2>Amira</h2>", ex: { en: "h2 inside the card keeps the heading order after the page h1.", ar: "h2 جوه الكارت بيحافظ على ترتيب العناوين بعد h1." }, why: { en: "Without this line: the card has no name.", ar: "من غير السطر ده: الكارت من غير اسم." } },
            { t: "<p>Design</p>", ex: { en: "The role, kept short and readable.", ar: "الدور، قصير ومقروء." }, why: { en: "Without this line: readers cannot tell who does what.", ar: "من غير السطر ده: مش واضح مين بيعمل إيه." } },
            { t: '<p class="bio">Short bio.</p>', ex: { en: "A second paragraph for the bio, styled smaller.", ar: "باراجراف تاني للنبذة، بخط أصغر." }, why: { en: "Without this line: the role and the bio read as one block.", ar: "من غير السطر ده: الدور والنبذة بيبقوا بلوك واحد." } },
            { t: "</article>", ex: { en: "Closes the card before the next one starts.", ar: "بيغلق الكارت قبل ما اللي بعده يبدأ." }, why: { en: "Without this line: the next card nests inside this one.", ar: "من غير السطر ده: الكارت اللي بعده بيدخل جوه ده." } }
          ]
        },
        {
          name: { en: "Make the layout responsive", ar: "خلي التخطيط متجاوب" },
          sub: { en: "Flex lays the cards in a row; wrap lets them fall onto a second row.", ar: "Flex بيرص الكروت في صف، و wrap بيخليها تنزل صف تاني." },
          file: "style.css",
          lines: [
            { t: ".team-grid {", ex: { en: "Targets the section that holds the cards.", ar: "بيستهدف الـ section اللي فيه الكروت." }, why: { en: "Without this line: the rules below apply to nothing.", ar: "من غير السطر ده: القواعد اللي تحت مش بتتطبق." } },
            { t: "  display: flex;", ex: { en: "Puts the cards side by side in a row.", ar: "بيخلي الكروت جنب بعض في صف." }, why: { en: "Without this line: the cards stack vertically.", ar: "من غير السطر ده: الكروت فوق بعض." } },
            { t: "  flex-wrap: wrap;", ex: { en: "Cards drop to the next line instead of squeezing.", ar: "الكروت بتنزل سطر جديد بدل ما تتزنق." }, why: { en: "Without this line: three cards crush on a phone.", ar: "من غير السطر ده: التلات كروت بيتزنقوا على الموبايل." } },
            { t: "  gap: 16px;", ex: { en: "Equal space between cards.", ar: "مسافة متساوية بين الكروت." }, why: { en: "Without this line: the cards touch each other.", ar: "من غير السطر ده: الكروت بتلزق في بعض." } },
            { t: "  padding: 24px;", ex: { en: "Breathing room inside the section.", ar: "مساحة تنفس جوه الـ section." }, why: { en: "Without this line: cards sit against the page edge.", ar: "من غير السطر ده: الكروت بتلزق في حرف الصفحة." } },
            { t: "}", ex: { en: "Closes the rule.", ar: "بيغلق القاعدة." }, why: { en: "Without this line: the next rule is read as part of this one.", ar: "من غير السطر ده: القاعدة اللي بعدها تتقرا جزء منها." } }
          ]
        }
      ],
      preview: '<div class="kick">PEOPLE FIRST</div><h3>Meet the team.</h3><div class="mini-cards"><div class="mini-card"><div class="init">AM</div><b>Amira</b><span>Design</span></div><div class="mini-card"><div class="init">OK</div><b>Omar</b><span>Engineering</span></div><div class="mini-card"><div class="init">NS</div><b>Nour</b><span>Research</span></div></div>'
    },
    m9: {
      n: 9, name: { en: "Services Page", ar: "صفحة الخدمات" }, tool: "CSS Grid",
      desc: { en: "Build a responsive grid for a studio services page.", ar: "ابني grid متجاوب لصفحة خدمات استوديو." },
      task: {
        en: '"Build a services page for a studio. Add a header with a short intro, then three service cards. Lay the cards out with CSS Grid and collapse them to one column on a phone."',
        ar: '"اعمل صفحة خدمات لاستوديو. ضيف هيدر فيه مقدمة قصيرة، وبعده تلات كروت خدمات. رتب الكروت بـ CSS Grid وخليها عمود واحد على الموبايل."'
      },
      by: { en: "— Dr. Asmaa · Web Programming Practical", ar: "— د. أسماء · برمجة الويب العملي" },
      reqs: [
        { en: "A page header with a title", ar: "هيدر صفحة فيه عنوان" },
        { en: "Three service cards", ar: "تلات كروت خدمات" },
        { en: "CSS Grid layout", ar: "تخطيط CSS Grid" },
        { en: "Spacing that reads clearly", ar: "تباعد واضح" }
      ],
      focus: { en: "Grid handles rows and columns together; reach for it when both matter.", ar: "Grid بيتعامل مع الصفوف والأعمدة مع بعض؛ استخدمه لما الاتنين يهموا." },
      steps: [
        {
          name: { en: "Set up the services page", ar: "جهز صفحة الخدمات" },
          sub: { en: "A header introduces the studio; the section holds the offer.", ar: "الهيدر بيعرف الاستوديو، والـ section فيه الخدمات." },
          file: "index.html",
          lines: [
            { t: '<main class="services">', ex: { en: "The primary content wrapper for the page.", ar: "حاوية المحتوى الأساسي للصفحة." }, why: { en: "Without this line: there is no single container to space.", ar: "من غير السطر ده: مفيش حاوية واحدة للتباعد." } },
            { t: '<header class="intro">', ex: { en: "Groups the small label, the heading and the line under it.", ar: "بيجمع اللابل الصغير والعنوان والسطر اللي تحته." }, why: { en: "Without this line: the intro is loose text in the page.", ar: "من غير السطر ده: المقدمة نص سايب في الصفحة." } },
            { t: "<h1>Make room for good ideas.</h1>", ex: { en: "The one main heading of the page.", ar: "العنوان الرئيسي الوحيد للصفحة." }, why: { en: "Without this line: the page has no title in its outline.", ar: "من غير السطر ده: الصفحة من غير عنوان في هيكلها." } },
            { t: "</header>", ex: { en: "Closes the intro before the cards.", ar: "بيغلق المقدمة قبل الكروت." }, why: { en: "Without this line: the cards fall inside the intro.", ar: "من غير السطر ده: الكروت بتدخل جوه المقدمة." } },
            { t: "</main>", ex: { en: "Closes the page content.", ar: "بيغلق محتوى الصفحة." }, why: { en: "Without this line: the footer is swallowed by main.", ar: "من غير السطر ده: الفوتر بيتبلع جوه main." } }
          ]
        },
        {
          name: { en: "Lay out the service cards", ar: "رتب كروت الخدمات" },
          sub: { en: "Grid gives you rows and columns at once.", ar: "Grid بيديك صفوف وأعمدة في نفس الوقت." },
          file: "style.css",
          lines: [
            { t: ".service-grid {", ex: { en: "Targets the section holding the three cards.", ar: "بيستهدف الـ section اللي فيه التلات كروت." }, why: { en: "Without this line: the layout rules do nothing.", ar: "من غير السطر ده: قواعد التخطيط مش بتعمل حاجة." } },
            { t: "  display: grid;", ex: { en: "Turns the section into a grid container.", ar: "بيحول الـ section لحاوية grid." }, why: { en: "Without this line: the column rule is ignored.", ar: "من غير السطر ده: قاعدة الأعمدة بتتجاهل." } },
            { t: "  grid-template-columns: repeat(3, 1fr);", ex: { en: "Three equal columns sharing the width.", ar: "تلات أعمدة متساوية بتقسم العرض." }, why: { en: "Without this line: the cards stack in one column.", ar: "من غير السطر ده: الكروت فوق بعض في عمود." } },
            { t: "  gap: 20px;", ex: { en: "Space between cells, rows and columns.", ar: "مسافة بين الخلايا والصفوف والأعمدة." }, why: { en: "Without this line: the cards touch.", ar: "من غير السطر ده: الكروت بتلزق." } },
            { t: "}", ex: { en: "Closes the rule.", ar: "بيغلق القاعدة." }, why: { en: "Without this line: the next rule merges into this one.", ar: "من غير السطر ده: القاعدة اللي بعدها بتندمج." } }
          ]
        },
        {
          name: { en: "Make it responsive", ar: "خليها متجاوبة" },
          sub: { en: "One column below 700px keeps the text readable.", ar: "عمود واحد تحت 700px بيخلي النص مقروء." },
          file: "style.css",
          lines: [
            { t: "@media (max-width: 700px) {", ex: { en: "Everything inside applies below 700px only.", ar: "كل اللي جوه بيتطبق تحت 700px بس." }, why: { en: "Without this line: phones get the desktop layout.", ar: "من غير السطر ده: الموبايل بياخد تخطيط الديسكتوب." } },
            { t: "  .service-grid { grid-template-columns: 1fr; }", ex: { en: "One full-width column on small screens.", ar: "عمود واحد بالعرض الكامل على الشاشات الصغيرة." }, why: { en: "Without this line: three columns crush to unreadable.", ar: "من غير السطر ده: التلات أعمدة بيتزنقوا." } },
            { t: "  .intro h1 { font-size: 28px; }", ex: { en: "A smaller heading that still fits the screen.", ar: "عنوان أصغر لسه بيلائم الشاشة." }, why: { en: "Without this line: the heading overflows.", ar: "من غير السطر ده: العنوان بيطلع بره." } },
            { t: "}", ex: { en: "Closes the media query.", ar: "بيغلق الـ media query." }, why: { en: "Without this line: the following rules apply on every screen.", ar: "من غير السطر ده: القواعد اللي بعده تتطبق على كل الشاشات." } }
          ]
        }
      ],
      preview: '<div class="kick">INDEPENDENT CREATIVE STUDIO</div><h3>Make room for good ideas.</h3><div class="mini-cards"><div class="mini-card"><div class="init">01 / STRATEGY</div><b>Find your focus</b><span>From $450</span></div><div class="mini-card"><div class="init">02 / DESIGN</div><b>Shape the feel</b><span>From $900</span></div><div class="mini-card"><div class="init">03 / BUILD</div><b>Build for pace</b><span>From $1,200</span></div></div>'
    }
  },

  /* ---- exams (Africa/Cairo, UTC+2 in winter) ---- */
  exams: {
    practical: [
      { date: "2026-12-19T09:00:00+02:00", day: { en: "Sat 19 Dec 2026", ar: "السبت 19 ديسمبر 2026" }, name: { en: "Programming 2 (HTML/CSS)", ar: "برمجة 2 (HTML/CSS)" }, time: { en: "Not announced", ar: "لم يعلن" }, room: { en: "Not announced", ar: "لم يعلن" }, seat: null, subjId: "prog2" },
      { date: "2026-12-21T09:00:00+02:00", day: { en: "Mon 21 Dec 2026", ar: "الاتنين 21 ديسمبر 2026" }, name: { en: "Computer Network", ar: "شبكات الحاسب" }, time: { en: "09:00", ar: "09:00" }, room: { en: "Lab 7", ar: "معمل 7" }, listKey: "network", subjId: "network" },
      { date: "2026-12-22T09:00:00+02:00", day: { en: "Tue 22 Dec 2026", ar: "الثلاثاء 22 ديسمبر 2026" }, name: { en: "Database Management", ar: "إدارة قواعد البيانات" }, time: { en: "09:00 – 10:00", ar: "09:00 – 10:00" }, room: { en: "Lab 5", ar: "معمل 5" }, listKey: "database", subjId: "db" },
      { date: "2026-12-23T09:00:00+02:00", day: { en: "Wed 23 Dec 2026", ar: "الأربع 23 ديسمبر 2026" }, name: { en: "Operating System", ar: "نظم التشغيل" }, time: { en: "Not announced", ar: "لم يعلن" }, room: { en: "Not announced", ar: "لم يعلن" }, seat: null, subjId: "os" },
      { date: "2026-12-27T09:00:00+02:00", day: { en: "Sun 27 Dec 2026", ar: "الحد 27 ديسمبر 2026" }, name: { en: "Object-Oriented Programming (C++)", ar: "البرمجة الكائنية (C++)" }, time: { en: "Not announced", ar: "لم يعلن" }, room: { en: "Not announced", ar: "لم يعلن" }, seat: null, subjId: "oop" }
    ],
    final: [
      { date: "2027-01-02T10:00:00+02:00", day: { en: "Sat 2 Jan 2027", ar: "السبت 2 يناير 2027" }, name: { en: "Discrete Structure", ar: "التركيب المتقطع" }, time: { en: "10:00 – 12:00", ar: "10:00 – 12:00" }, room: { en: "Not announced", ar: "لم يعلن" }, seat: null },
      { date: "2027-01-04T10:00:00+02:00", day: { en: "Mon 4 Jan 2027", ar: "الاتنين 4 يناير 2027" }, name: { en: "Database Management", ar: "إدارة قواعد البيانات" }, time: { en: "10:00 – 12:00", ar: "10:00 – 12:00" }, room: { en: "Not announced", ar: "لم يعلن" }, seat: null },
      { date: "2027-01-09T10:00:00+02:00", day: { en: "Sat 9 Jan 2027", ar: "السبت 9 يناير 2027" }, name: { en: "Programming 2 (HTML/CSS)", ar: "برمجة 2 (HTML/CSS)" }, time: { en: "10:00 – 12:00", ar: "10:00 – 12:00" }, room: { en: "Not announced", ar: "لم يعلن" }, seat: null },
      { date: "2027-01-11T10:00:00+02:00", day: { en: "Mon 11 Jan 2027", ar: "الاتنين 11 يناير 2027" }, name: { en: "Object-Oriented Programming (C++)", ar: "البرمجة الكائنية (C++)" }, time: { en: "10:00 – 12:00", ar: "10:00 – 12:00" }, room: { en: "Not announced", ar: "لم يعلن" }, seat: null },
      { date: "2027-01-13T10:00:00+02:00", day: { en: "Wed 13 Jan 2027", ar: "الأربع 13 يناير 2027" }, name: { en: "Computer Network", ar: "شبكات الحاسب" }, time: { en: "10:00 – 12:00", ar: "10:00 – 12:00" }, room: { en: "Not announced", ar: "لم يعلن" }, seat: null },
      { date: "2027-01-16T10:00:00+02:00", day: { en: "Sat 16 Jan 2027", ar: "السبت 16 يناير 2027" }, name: { en: "Operating System", ar: "نظم التشغيل" }, time: { en: "10:00 – 12:00", ar: "10:00 – 12:00" }, room: { en: "Not announced", ar: "لم يعلن" }, seat: null }
    ]
  },

  /* ---- coding lab starter ---- */
  lab: {
    html: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Studio services</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main class="services">
    <header class="intro">
      <p class="label">INDEPENDENT CREATIVE STUDIO</p>
      <h1>Make room for good ideas.</h1>
      <p class="lead">Thoughtful digital work, from first sketch to final launch.</p>
    </header>
    <section class="service-grid">
      <article class="service-card">
        <span class="num">01 / STRATEGY</span>
        <h2>Find your focus</h2>
        <p>A clearer story and a plan that moves you forward.</p>
        <span class="price">From $450</span>
      </article>
      <article class="service-card">
        <span class="num">02 / DESIGN</span>
        <h2>Shape the feel</h2>
        <p>Interfaces that stay calm while they carry the work.</p>
        <span class="price">From $900</span>
      </article>
      <article class="service-card">
        <span class="num">03 / BUILD</span>
        <h2>Build for pace</h2>
        <p>Fast pages you can grow without rewriting them.</p>
        <span class="price">From $1,200</span>
      </article>
    </section>
  </main>
</body>
</html>`,
    css: `body {
  margin: 0;
  font-family: "DM Sans", system-ui, sans-serif;
  color: #292923;
  background: #FCFAF5;
}

.services {
  max-width: 760px;
  margin: 0 auto;
  padding: 48px 28px;
}

.intro .label {
  font-size: 11px;
  letter-spacing: 0.16em;
  color: #8B8577;
  margin: 0 0 14px;
}

.intro h1 {
  font-size: 44px;
  line-height: 1.1;
  font-weight: 500;
  margin: 0 0 14px;
}

.intro .lead {
  font-size: 15px;
  color: #6B675C;
  margin: 0 0 32px;
}

.service-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.service-card {
  background: #fff;
  border: 1px solid #E3DDD0;
  border-radius: 10px;
  padding: 20px;
}

.service-card .num {
  font-size: 10px;
  letter-spacing: 0.14em;
  color: #8B8577;
}

.service-card h2 {
  font-size: 18px;
  font-weight: 500;
  margin: 12px 0 8px;
}

.service-card p {
  font-size: 13px;
  color: #6B675C;
  margin: 0 0 16px;
}

.service-card .price {
  font-size: 12px;
  color: #292923;
}

@media (max-width: 700px) {
  .intro h1 { font-size: 30px; }
  .service-grid { grid-template-columns: 1fr; }
}`
  },

  checks: [
    { id: "header", en: "A header with class intro", ar: "هيدر بكلاس intro", test: c => /<header[^>]*class=["'][^"']*intro/.test(c.html) },
    { id: "h1", en: "One h1 heading", ar: "عنوان h1 واحد", test: c => (c.html.match(/<h1[\s>]/g) || []).length === 1 },
    { id: "grid", en: "A section with class service-grid", ar: "section بكلاس service-grid", test: c => /<section[^>]*class=["'][^"']*service-grid/.test(c.html) },
    { id: "cards", en: "Three article cards", ar: "تلات كروت article", test: c => (c.html.match(/<article[\s>]/g) || []).length === 3 },
    { id: "gridcss", en: "CSS grid on .service-grid", ar: "grid على .service-grid", test: c => /\.service-grid\s*\{[^}]*display:\s*grid/.test(c.css) },
    { id: "gap", en: "Spacing between the cards", ar: "تباعد بين الكروت", test: c => /\.service-grid\s*\{[^}]*gap\s*:/.test(c.css) },
    { id: "media", en: "A responsive media query", ar: "media query للتجاوب", test: c => /@media/.test(c.css) },
    { id: "link", en: "style.css is linked", ar: "style.css متوصل", test: c => /stylesheet/.test(c.html) }
  ]
};

/* real files that exist on Baraa's own hub (from its manifest + repo tree) */
const SUBJ_CONTENT = [
 {
  "id": "oop",
  "en": "OOP (C++)",
  "ar": "البرمجة الكائنية",
  "lectures": [
   {
    "n": 1,
    "title": "Lecture 1",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/oop/lec1.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/oop/lec1-summary.html"
   },
   {
    "n": 2,
    "title": "Lecture 2",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/oop/lec2.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/oop/lec2-summary.html"
   },
   {
    "n": 3,
    "title": "Lecture 3",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/oop/lec3.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/oop/lec3-summary.html"
   },
   {
    "n": 4,
    "title": "Lecture 4",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/oop/lec4.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/oop/lec4-summary.html"
   },
   {
    "n": 5,
    "title": "Lecture 5",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/oop/lec5.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/oop/lec5-summary.html"
   }
  ],
  "sections": []
 },
 {
  "id": "web",
  "en": "Programming 2 (Web)",
  "ar": "برمجة 2 (ويب)",
  "lectures": [
   {
    "n": 1,
    "title": "Lecture 1",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec1.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec1-summary.html"
   },
   {
    "n": 2,
    "title": "Lecture 2",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec2.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec2-summary.html"
   },
   {
    "n": 3,
    "title": "Lecture 3",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec3.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec3-summary.html"
   },
   {
    "n": 4,
    "title": "Lecture 4",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec4.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec4-summary.html"
   },
   {
    "n": 5,
    "title": "Lecture 5",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec5.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec5-summary.html"
   },
   {
    "n": 6,
    "title": "Lecture 6",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec6.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec6-summary.html"
   },
   {
    "n": 7,
    "title": "Lecture 7: Flexbox Layout",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/Web_Programming_Lecture7 (1) (1).pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec7-summary.html"
   },
   {
    "n": 8,
    "title": "Lecture 8: CSS Grid Layout",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/Web_Programming_Lecture8.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec8-summary.html"
   },
   {
    "n": 9,
    "title": "Lecture 9: JavaScript",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/Web_Programming_Lecture9.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/web/lec9-summary.html"
   }
  ],
  "sections": []
 },
 {
  "id": "discrete",
  "en": "Discrete Structure",
  "ar": "الرياضيات المنفصلة",
  "lectures": [
   {
    "n": 1,
    "title": "Chapter 1",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/discrete/chapter1.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/discrete/chapter1.html"
   },
   {
    "n": 2,
    "title": "Chapter 2",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/discrete/chapter2.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/discrete/chapter2.html"
   }
  ],
  "sections": []
 },
 {
  "id": "os",
  "en": "Operating System",
  "ar": "نظم التشغيل",
  "lectures": [
   {
    "n": 1,
    "title": "Lecture 1",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/os/lec1.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/os/lec1-summary.html"
   },
   {
    "n": 2,
    "title": "Lecture 2",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/os/lec2.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/os/lec2-summary.html"
   },
   {
    "n": "3-4",
    "title": "Lectures 3 and 4",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/os/lec3-4.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/os/lec3-4-summary.html"
   },
   {
    "n": 5,
    "title": "Lecture 5: Threads",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/os/lec5-threads.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/os/lec5-threads-summary.html"
   },
   {
    "n": 6,
    "title": "Lecture 5/6: CPU Scheduling",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/os/lec5-cpu-scheduling.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/os/lec6-scheduling-summary.html"
   },
   {
    "n": 7,
    "title": "Process Synchronization",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/os/Lab06_OS_Semaphore.pdf",
    "sum": null
   }
  ],
  "sections": [
   {
    "n": 1,
    "title": "Section: FCFS",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/os/secFCFS_١٠٢٦٠٦.pdf",
    "sum": null
   },
   {
    "n": 2,
    "title": "Section: Semaphore",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/os/sec_semaphore_١٠١٠٣٣.pdf",
    "sum": null
   }
  ]
 },
 {
  "id": "db",
  "en": "Database Management",
  "ar": "قواعد البيانات",
  "lectures": [
   {
    "n": 1,
    "title": "Lecture 1",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/db/lec1.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/db/lec1-summary.html"
   },
   {
    "n": 2,
    "title": "Lecture 2",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/db/lec2.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/db/lec2-summary.html"
   },
   {
    "n": "3-4",
    "title": "Lectures 3 and 4 (DDL)",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/db/lec3-4-ddl.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/db/lec3-4-summary.html"
   },
   {
    "n": "5-6",
    "title": "Lectures 5 and 6 (DML)",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/db/lec5-6-dml.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/db/lec5-6-summary.html"
   }
  ],
  "sections": [
   {
    "n": 2,
    "title": "Lab 2 \u2014 Introduction to SQL",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/db/lab-2-intro-sql.pdf",
    "sum": null
   }
  ]
 },
 {
  "id": "network",
  "en": "Computer Network",
  "ar": "شبكات الحاسب",
  "lectures": [
   {
    "n": 1,
    "title": "Lecture 1",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec1.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec1-summary.html"
   },
   {
    "n": 2,
    "title": "Lecture 2",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec2.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec2-summary.html"
   },
   {
    "n": 3,
    "title": "Lecture 3",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec3.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec3-summary.html"
   },
   {
    "n": 4,
    "title": "Lecture 4",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec4.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec4-summary.html"
   },
   {
    "n": 5,
    "title": "Lecture 5",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec5.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec5-summary.html"
   },
   {
    "n": 6,
    "title": "Lecture 6",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec6.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec6-summary.html"
   },
   {
    "n": 7,
    "title": "Lecture 7",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec7.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec7-summary.html"
   },
   {
    "n": 8,
    "title": "Lecture 8",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec8.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec8-summary.html"
   },
   {
    "n": 9,
    "title": "Lecture 9",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec9.pdf",
    "sum": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/lec9-summary.html"
   }
  ],
  "sections": [
   {
    "n": 1,
    "title": "Section 1",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/Section%201%20Computer%20Network.pdf",
    "sum": null
   },
   {
    "n": 2,
    "title": "Section 2",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/Section%202%20Computer%20Network.pdf",
    "sum": null
   },
   {
    "n": 3,
    "title": "Section 3",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/Section%203%20Computer%20Network%20.pdf",
    "sum": null
   },
   {
    "n": 4,
    "title": "Section 4",
    "pdf": "https://baraataher-cyber.github.io/Study-GPA-3-/files/network/Section%204%20Computer%20Network.pdf",
    "sum": null
   }
  ]
 }
];
