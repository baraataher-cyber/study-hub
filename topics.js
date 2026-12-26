/* One topic list for the whole site, taken from the lecture summaries in the
   library themselves: the English title and the Arabic line each summary page
   already carries. Keyed by the catalog subject id and the lecture label that
   the catalog uses, so a row and its lecture page never disagree. */
window.LEC_TOPICS = {
  oop: {
    "1": ["Structures", "Structures"],
    "2": ["Objects, Classes and Encapsulation", "الكائنات والكلاسات"],
    "3": ["Class and Object Examples", "أمثلة على الكلاس والكائن"],
    "4": ["Constructors", "Constructors"],
    "5": ["Types of Constructors", "Types of Constructors"],
    "6": ["Constructor defined outside the class", "Constructor defined outside the class"],
    "8-9": ["Inheritance", "الوراثة وأنواعها"],
    "10": ["Multiple inheritance", "أنواع الوراثة المتعددة"],
    "11": ["Arrays as class members", "Arrays as class members"],
    "11b": ["Overriding member functions", "إعادة تعريف دوال الأعضاء"],
    "12": ["Polymorphism", "تعدد الأشكال"],
    "13": ["Constructors and destructors in inheritance", "Constructors and destructors in inheritance"]
  },
  web: {
    "1": ["How the Web Works & Your First HTML Page", "إزاي الويب شغال وأول صفحة HTML"],
    "2": ["Links, Images & Lists", "اللينكات والصور والقوائم"],
    "3": ["Tables and Forms", "الجداول والفورمات"],
    "4": ["Introduction to CSS", "مقدمة CSS"],
    "5": ["Page Structure, the Box Model and Basic Layout", "بناء الصفحة والـ box model"],
    "6": ["Float, Positioning and CSS Tables", "float والـ position وتنسيق الجداول"],
    "7": ["Flexbox Layout", "ترتيب العناصر بالـ Flexbox"],
    "8": ["CSS Grid Layout", "تخطيط الـ Grid"],
    "9": ["JavaScript", "جافاسكريبت · تخلي الصفحة تتفاعل"]
  },
  network: {
    "1": ["Networks, Types and Topologies", "الشبكات وأنواعها وطوبولوجياتها"],
    "2": ["Network Devices", "أجهزة الشبكة"],
    "3": ["Cables and Interfaces", "الكابلات والوصلات"],
    "4": ["OSI and TCP/IP Models", "موديل OSI و TCP/IP"],
    "5": ["IP Addresses", "عناوين IP"],
    "6": ["Subnetting (Part 1)", "التقسيم الفرعي (1)"],
    "7": ["Subnetting (Part 2)", "التقسيم الفرعي (2)"],
    "8": ["IP Address Allocation", "توزيع عناوين IP"],
    "9": ["Routing and TCP/UDP", "التوجيه و TCP/UDP"]
  },
  os: {
    "1": ["Introduction to Operating Systems", "مقدمة نظم التشغيل"],
    "2": ["System Types, Services, Modes and Structure", "أنواع الأنظمة والخدمات والـ mode bit وبنية النظام"],
    "3-4": ["Processes", "العمليات"],
    "5": ["Threads", "الـ Threads"],
    "6": ["CPU Scheduling", "جدولة المعالج"]
  },
  db: {
    "1": ["Entity Relationship Modeling", "تصميم قواعد البيانات بالـ ERD"],
    "2": ["ER to Relational Mapping", "تحويل الـ ERD لجداول"],
    "3-4": ["DDL", "لغة تعريف البيانات DDL"],
    "5-6": ["DML", "لغة معالجة البيانات DML"]
  },
  discrete: {
    "1": ["Logic and Proofs", "الفصل الأول: المنطق والإثبات"],
    "2": ["Basic Structures", "الفصل الثاني: المجموعات والدوال والمتتابعات والمصفوفات"],
    "3": ["Relations", "الفصل الثالث: العلاقات"]
  }
};
