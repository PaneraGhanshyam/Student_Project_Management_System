const mysql = require('mysql2/promise');
const fs = require('fs');

async function inspectDb() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'SHYAM72@',
    database: 'spms'
  });

  const [tables] = await connection.execute('SHOW TABLES');
  const tableNames = tables.map(t => Object.values(t)[0]);
  let output = '';

  for (const tableName of tableNames) {
    output += `\nTable: ${tableName}\n`;
    const [columns] = await connection.execute(`DESCRIBE ${tableName}`);
    output += JSON.stringify(columns, null, 2) + '\n';
  }

  fs.writeFileSync('db_schema.json', output);
  await connection.end();
}

inspectDb().catch(console.error);
