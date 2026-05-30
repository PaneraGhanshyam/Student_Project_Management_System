const mysql = require('mysql2/promise');

async function fix() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'SHYAM72@',
      database: 'spms'
    });

    console.log('Connected to DB');

    // Remove foreign key checks temporarily to allow updating
    await connection.execute('SET FOREIGN_KEY_CHECKS=0;');

    console.log('Updating staff table...');
    // We update staff with role CONVENER or EXPERT to GUIDE so the ENUM constraint doesn't fail
    const [result] = await connection.execute(
      "UPDATE staff SET staff_role='GUIDE' WHERE staff_role IN ('CONVENER', 'EXPERT');"
    );
    console.log('Updated rows:', result.affectedRows);

    await connection.execute('SET FOREIGN_KEY_CHECKS=1;');
    await connection.end();
    console.log('Done.');
  } catch (err) {
    console.error('Error:', err);
  }
}

fix();
