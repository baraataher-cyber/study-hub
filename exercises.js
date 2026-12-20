window.SQLEX = {
  'database:5-6': {
    sizeEn: '0.7 MB, once',
    sizeAr: '٠٫٧ ميجا، مرة واحدة',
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
  }
};
