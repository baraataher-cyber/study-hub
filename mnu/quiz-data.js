window.MNU_QUIZ_MCQ = [
{
"id": "m1",
"q": "What does DNS do?",
"o": [
"Encrypts data sent over the Internet",
"Translates domain names into IP addresses",
"Renders HTML on the screen",
"Stores the files of a website"
],
"a": 1,
"en": "DNS is the translator: you type a name, it returns the server's IP address. Rendering is the browser's job; storing files is the server's.",
"ar": "الـ⁦ DNS ⁩بياخد اسم الموقع ويرجّع رقم الـ⁦ IP ⁩بتاع السيرفر."
},
{
"id": "m2",
"q": "In the URL https://www.example.com/products/shoes.html, the part /products/shoes.html is the:",
"o": [
"Protocol",
"Domain name",
"Path",
"IP address"
],
"a": 2,
"en": "Protocol = https, domain = www.example.com, and everything after it is the path to the file on the server.",
"ar": "اللي بعد الدومين هو المسار⁦ (path) ⁩للملف على السيرفر."
},
{
"id": "m3",
"q": "Which HTTP status code means the server broke on its end, usually because of bad code?",
"o": [
"200",
"404",
"500",
"301"
],
"a": 2,
"en": "200 = OK, 404 = page not found, 301 = moved permanently, 500 = internal server error.",
"ar": "200 تمام، 404 مش موجود، 301 اتنقل، 500 خطأ في السيرفر نفسه."
},
{
"id": "m4",
"q": "Which element holds the page's metadata (title, character set) and is not shown inside the page?",
"o": [
"<head>",
"<body>",
"<main>",
"<footer>"
],
"a": 0,
"en": "<head> carries the invisible info (title, meta charset, linked files). <body> is what the user sees.",
"ar": "الـ⁦ head ⁩فيه معلومات مش بتظهر، والـ⁦ body ⁩هو اللي المستخدم بيشوفه."
},
{
"id": "m5",
"q": "Which statement about the id attribute is true?",
"o": [
"Many elements can share the same id",
"It can only be used inside",
"It is written without quotes",
"It must be unique on the page"
],
"a": 3,
"en": "id is unique: one element only. The shared one is class. Attribute values always go in quotes.",
"ar": "الـ⁦ id ⁩لازم يكون فريد مرة واحدة في الصفحة، والـ⁦ class ⁩هو اللي بيتشارك."
},
{
"id": "m6",
"q": "Which attribute tells the browser where a link goes?",
"o": [
"href",
"src",
"alt",
"link"
],
"a": 0,
"en": "Links use href. src is for images and scripts, alt is the image's text description.",
"ar": "اللينك بياخد⁦ href⁩، والصورة بتاخد⁦ src.⁩"
},
{
"id": "m7",
"q": "You are editing pages/contact.html and want to link to index.html in the parent folder. Which href is correct?",
"o": [
"index.html",
"pages/index.html",
"../index.html",
"./pages/index.html"
],
"a": 2,
"en": "You are inside the pages folder, so ../ climbs one level up first, then index.html.",
"ar": "انت جوه فولدر⁦ pages⁩، فـ ../ بيطلعك مستوى لفوق وبعدين⁦ index.html.⁩"
},
{
"id": "m8",
"q": "Which attribute opens a link in a new browser tab?",
"o": [
"target=\"_self\"",
"target=\"_blank\"",
"target=\"_new\"",
"newtab=\"yes\""
],
"a": 1,
"en": "target=\"_blank\" is the new tab (_self is the same tab). Add rel=\"noopener\" with it.",
"ar": "⁦target=\"_blank\" ⁩بيفتح تاب جديدة، ومعاه⁦ rel=\"noopener\".⁩"
},
{
"id": "m9",
"q": "Which is the best alt text for a picture of the Minia University logo?",
"o": [
"alt=\"image\"",
"alt=\"logo.png\"",
"alt=\"Minia University logo\"",
"alt=\"\""
],
"a": 2,
"en": "alt describes what the picture shows. A file name or the word image tells a screen-reader user nothing.",
"ar": "الـ⁦ alt ⁩بيوصف الصورة نفسها، مش اسم الملف ولا كلمة⁦ image.⁩"
},
{
"id": "m10",
"q": "Which list should you use for the steps of a recipe?",
"o": [
"<ul>",
"<li>",
"<dl>",
"<ol>"
],
"a": 3,
"en": "Steps have an order, so ordered list <ol>. <li> is the item tag, not the list.",
"ar": "خطوات الوصفة ليها ترتيب، فبتاخد⁦ ol ⁩مش⁦ ul.⁩"
},
{
"id": "m11",
"q": "Which tag creates a new row in a table?",
"o": [
"<tr>",
"<td>",
"<th>",
"<table>"
],
"a": 0,
"en": "<tr> = table row. <td> is a data cell and <th> a heading cell inside the row.",
"ar": "الصف هو⁦ tr⁩، وجواه⁦ td ⁩أو⁦ th.⁩"
},
{
"id": "m12",
"q": "A cell should stretch across three columns. Which attribute do you use?",
"o": [
"rowspan=\"3\"",
"colspan=\"3\"",
"width=\"3\"",
"span=\"3\""
],
"a": 1,
"en": "colspan stretches across columns (width), rowspan across rows (height).",
"ar": "⁦colspan ⁩بيمد الخلية بالعرض على أعمدة، و⁦rowspan ⁩بالطول على صفوف."
},
{
"id": "m13",
"q": "Three radio buttons should act as one group, so only one can be selected. What must they share?",
"o": [
"The same id",
"The same value",
"The same name",
"The same label"
],
"a": 2,
"en": "Radios with the same name form one group. ids must stay unique, and value is the data that gets sent.",
"ar": "الراديو بيتجمع بالـ⁦ name. ⁩الـ⁦ id ⁩لازم يفضل فريد."
},
{
"id": "m14",
"q": "How is a linked to its input?",
"o": [
"Label's name = input's name",
"Label's id = input's for",
"Writing them next to each other",
"Label's for = input's id"
],
"a": 3,
"en": "for on the label must match the id on the input exactly. Then clicking the word focuses the box.",
"ar": "⁦for ⁩بتاع الـ⁦ label = id ⁩بتاع الـ⁦ input ⁩بالحرف."
},
{
"id": "m15",
"q": "Which method should a login form use?",
"o": [
"get",
"post",
"send",
"link"
],
"a": 1,
"en": "POST sends the data in the request body rather than the URL. Use HTTPS too: POST itself does not encrypt the password.",
"ar": "⁦POST ⁩بيحط البيانات في جسم الطلب بدل اللينك. وللتشفير، لازم⁦ HTTPS.⁩"
},
{
"id": "m16",
"q": "In the rule p { color: blue; }, what is color?",
"o": [
"A selector",
"A property",
"A value",
"A declaration block"
],
"a": 1,
"en": "p is the selector, color is the property, blue is the value, and the braces hold the declaration block.",
"ar": "⁦p ⁩محدد،⁦ color ⁩خاصية،⁦ blue ⁩قيمة."
},
{
"id": "m17",
"q": "Which way of adding CSS is the best practice for styling a whole website?",
"o": [
"Inline CSS",
"Internal CSS",
"External CSS",
"!important on every rule"
],
"a": 2,
"en": "One external file styles every page and can be cached. Inline repeats the same rules in every element.",
"ar": "ملف خارجي واحد لكل الصفحات، بدل ما تكرر نفس الكلام في كل عنصر."
},
{
"id": "m18",
"q": "A class selector starts with which character?",
"o": [
".",
"#",
"*",
"@"
],
"a": 0,
"en": ".card is a class, #main-title is an id, * is everything.",
"ar": "الكلاس بنقطة، والـ⁦ id ⁩بشباك."
},
{
"id": "m19",
"q": "Which is the correct order of precedence in the cascade, from lowest to highest?",
"o": [
"Inline, stylesheets, browser default, !important",
"Browser default, stylesheets, inline, !important",
"!important, inline, stylesheets, browser default",
"Stylesheets, browser default, !important, inline"
],
"a": 1,
"en": "Browser default is weakest, then your stylesheets, then inline style, and !important beats all of them.",
"ar": "الأضعف: المتصفح، وبعده الستايل شيت، وبعده⁦ inline⁩، والأقوى⁦ !important.⁩"
},
{
"id": "m20",
"q": "In what order should link pseudo-classes be written?",
"o": [
":hover :link :visited :active",
":active :hover :visited :link",
":visited :link :active :hover",
":link :visited :hover :active"
],
"a": 3,
"en": "LVHA: :link, :visited, :hover, :active. Writing them in another order makes some states never show.",
"ar": "الترتيب⁦ LVHA: link ⁩ثم⁦ visited ⁩ثم⁦ hover ⁩ثم⁦ active.⁩"
},
{
"id": "m21",
"q": "What is the order of the box model layers, from the inside out?",
"o": [
"Content, margin, border, padding",
"Content, padding, border, margin",
"Padding, content, border, margin",
"Margin, border, padding, content"
],
"a": 1,
"en": "Content, then padding, then border, then margin on the outside.",
"ar": "من جوه لبره: المحتوى،⁦ padding⁩، الحدود،⁦ margin.⁩"
},
{
"id": "m22",
"q": "Which layer takes the element's background color?",
"o": [
"Margin",
"Padding",
"Both margin and padding",
"Neither"
],
"a": 1,
"en": "The background paints the content and the padding. The margin is always transparent.",
"ar": "اللون بيمتد على المحتوى والـ⁦ padding⁩، والـ⁦ margin ⁩شفاف دايماً."
},
{
"id": "m23",
"q": "A blog post that would still make sense if shared on its own belongs in which tag?",
"o": [
"<section>",
"<div>",
"<article>",
"<span>"
],
"a": 2,
"en": "<article> is a self-contained piece. <section> groups related content inside the page, <div> has no meaning, <span> is inline.",
"ar": "⁦article ⁩للحتة المستقلة اللي تنفع لوحدها،⁦ section ⁩لمجموعة جوه الصفحة."
},
{
"id": "m24",
"q": "You want three cards side by side, each exactly 200px wide. Which display value do you use?",
"o": [
"block",
"inline",
"inline-block",
"none"
],
"a": 2,
"en": "inline-block sits elements on one line and still accepts width and height. Plain inline ignores width; block takes a whole line.",
"ar": "⁦inline-block ⁩بيقعدهم جنب بعض وبيسمع للعرض والطول. الـ⁦ inline ⁩بيهمل العرض."
},
{
"id": "m25",
"q": "Given html { font-size: 16px; } and .card { font-size: 20px; padding: 2em; }, what is the padding of .card?",
"o": [
"16px",
"20px",
"32px",
"40px"
],
"a": 3,
"en": "em inside a property uses the element's own font-size: 2 x 20px = 40px. rem would use the root 16px.",
"ar": "الـ⁦ em ⁩بياخد من فونت العنصر نفسه⁦: 2 × 20 = 40px. ⁩الـ⁦ rem ⁩هو اللي بياخد من الـ⁦ html.⁩"
},
{
"id": "m26",
"q": "Which element stays in the same place on screen even when the page is scrolled?",
"o": [
"position: static",
"position: relative",
"position: absolute",
"position: fixed"
],
"a": 3,
"en": "fixed is positioned against the viewport, so it does not move with the scroll.",
"ar": "⁦fixed ⁩بيتثبت على الشاشة، فمش بيتحرك مع السكرول."
},
{
"id": "m27",
"q": "An element with position: absolute is positioned relative to:",
"o": [
"Its normal position",
"The nearest positioned ancestor",
"Always the viewport",
"The element before it"
],
"a": 1,
"en": "absolute looks for the nearest ancestor that is not static. If there is none, it falls back to the page.",
"ar": "⁦absolute ⁩بيتمسك بأقرب أب عنده⁦ position ⁩مش⁦ static.⁩"
},
{
"id": "m28",
"q": "What is the default value of the position property?",
"o": [
"static",
"relative",
"absolute",
"fixed"
],
"a": 0,
"en": "static is the default, and that is why left/top/z-index do nothing until you set a position.",
"ar": "الافتراضي⁦ static⁩، وعشان كده⁦ left ⁩و⁦top ⁩و⁦z-index ⁩مش بيشتغلوا غير لما تغيّره."
},
{
"id": "m29",
"q": "A table shows double lines between its cells. Which property merges them into single lines?",
"o": [
"border: none",
"border-collapse: collapse",
"caption-side: bottom",
"border-spacing: double"
],
"a": 1,
"en": "border-collapse: collapse merges the cell borders into one line.",
"ar": "⁦border-collapse: collapse ⁩بيخلي حدود الخلايا خط واحد."
},
{
"id": "m30",
"q": "Which selector colors every second row of a table?",
"o": [
"tr:hover",
"th:first",
"tr:active",
"tr:nth-child(even)"
],
"a": 3,
"en": "nth-child(even) picks the even rows (2, 4, 6...). :hover only while the mouse is over.",
"ar": "⁦nth-child(even) ⁩بياخد الصفوف الزوجية (زبرا سترايبس)."
},
{
"id": "m31",
"q": "What is the default value of flex-direction?",
"o": [
"column",
"row",
"row-reverse",
"column-reverse"
],
"a": 1,
"en": "row is the default: items line up horizontally, and the main axis is horizontal.",
"ar": "الافتراضي⁦ row⁩، فالعناصر بتتصف أفقي."
},
{
"id": "m32",
"q": "justify-content aligns flex items along which axis?",
"o": [
"Always the x-axis",
"Always the y-axis",
"The main axis",
"The cross axis"
],
"a": 2,
"en": "justify-content = main axis, align-items = cross axis. In a column the main axis becomes vertical.",
"ar": "⁦justify-content ⁩على المحور الرئيسي، و⁦align-items ⁩على المحور التاني."
},
{
"id": "m33",
"q": "Which value makes the flex container only as wide as its items?",
"o": [
"display: flex",
"display: inline-flex",
"display: block",
"display: inline-block"
],
"a": 1,
"en": "inline-flex keeps the flex layout but shrinks the container to fit its items.",
"ar": "⁦inline-flex ⁩بيفضل فليكس بس بيصغّر الأب على قد عياله."
},
{
"id": "m34",
"q": "You wrote align-content: center; and nothing happened. What is the most likely reason?",
"o": [
"Items are not wrapping onto 2+ lines",
"The parent has display: flex",
"The direction is row",
"The parent has a gap"
],
"a": 0,
"en": "align-content spaces the lines of a multi-line flex container. With one line it has nothing to space; you need flex-wrap.",
"ar": "⁦align-content ⁩بيشتغل بس لما يكون فيه أكتر من سطر، يعني محتاج⁦ flex-wrap.⁩"
},
{
"id": "m35",
"q": "All items have order: 0. You give item 3 order: -1. Where does it appear?",
"o": [
"First",
"Last",
"It stays third",
"It is hidden"
],
"a": 0,
"en": "order sorts items ascending, so -1 comes before 0.",
"ar": "الـ⁦ order ⁩بيترتب تصاعدي، فـ -1 بيبقى الأول."
},
{
"id": "m36",
"q": "What is the main difference between Flexbox and Grid?",
"o": [
"Grid is 2-D (rows and columns); Flexbox is 1-D",
"Grid is 1-D; Flexbox is 2-D",
"Grid is only for HTML tables",
"Flexbox cannot make columns"
],
"a": 0,
"en": "Grid places items in rows and columns at the same time. Flexbox arranges them along one direction.",
"ar": "الجريد بيظبط صفوف وأعمدة مع بعض، والفليكس اتجاه واحد بس."
},
{
"id": "m37",
"q": "How many column lines does a grid with 4 columns have?",
"o": [
"3",
"4",
"5",
"8"
],
"a": 2,
"en": "n columns always have n+1 lines, so 4 columns = 5 lines and the last one is 5 or -1.",
"ar": "كل⁦ n ⁩عمود ليهم⁦ n+1 ⁩خط، فـ 4 أعمدة = 5 خطوط."
},
{
"id": "m38",
"q": "Which value always gives three exactly equal columns, at any container width?",
"o": [
"33% 33% 33%",
"133px 133px 133px",
"repeat(3, 1fr)",
"auto 1fr auto"
],
"a": 2,
"en": "1fr splits the free space equally. Percentages ignore the gaps, and pixels do not follow the container.",
"ar": "⁦1fr ⁩بيقسم المساحة الفاضية بالتساوي، والنسبة المئوية بتتوه مع الـ⁦ gap.⁩"
},
{
"id": "m39",
"q": "How wide can a column defined as minmax(100px, 200px) get?",
"o": [
"Exactly 150px",
"Anything from 100px to 200px",
"At least 200px",
"At most 100px"
],
"a": 1,
"en": "minmax(min, max) means the column never goes below 100px and never above 200px.",
"ar": "⁦minmax ⁩من 100 لـ 200: مش أقل من الأول ولا أكبر من التاني."
},
{
"id": "m40",
"q": "In grid-template-areas, what does a dot ( . ) mean?",
"o": [
"An empty cell",
"Repeat the previous name",
"The end of the row",
"A comment"
],
"a": 0,
"en": "A dot leaves that cell empty, which is how you skip a position in the map.",
"ar": "النقطة معناها خلية فاضية، بتسيب مكان من غير عنصر."
}
];
