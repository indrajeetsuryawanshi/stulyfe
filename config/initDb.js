
const pool = require('../config/db');
const bcrypt = require('bcrypt');

async function initDb() {
  const connection = await pool.getConnection();

  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schools (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255),
        daily_login_limit INT
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        school_id INT,
        name VARCHAR(255),
        email VARCHAR(255) UNIQUE,
        password_hash VARCHAR(255),
        FOREIGN KEY (school_id) REFERENCES schools(id)
      );
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS student_logins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT,
        login_time DATETIME,
        FOREIGN KEY (student_id) REFERENCES students(id)
      );
    `);

    try {
      await connection.query(`CREATE INDEX idx_login_time ON student_logins(login_time);`);
    } catch (err) {
      if (err.code !== 'ER_DUP_KEYNAME') console.warn('Index idx_login_time already exists');
    }

    try {
      await connection.query(`CREATE INDEX idx_school_id ON students(school_id);`);
    } catch (err) {
      if (err.code !== 'ER_DUP_KEYNAME') console.warn('Index idx_school_id already exists');
    }

    try {
      await connection.query(`CREATE INDEX idx_email ON students(email);`);
    } catch (err) {
      if (err.code !== 'ER_DUP_KEYNAME') console.warn('Index idx_email already exists');
    }

    const [schoolRows] = await connection.query(`SELECT * FROM schools WHERE name = 'Greenwood High'`);
    let schoolId;
    if (schoolRows.length === 0) {
      const [result] = await connection.query(
        `INSERT INTO schools (name, daily_login_limit) VALUES (?, ?)`,
        ['Greenwood High', 2]
      );
      schoolId = result.insertId;
    } else {
      schoolId = schoolRows[0].id;
    }

    const [studentRows] = await connection.query(`SELECT * FROM students WHERE email = 'alice@example.com'`);
    if (studentRows.length === 0) {
      const passwordHash = await bcrypt.hash('123456', 10);
      await connection.query(
        `INSERT INTO students (school_id, name, email, password_hash) VALUES (?, ?, ?, ?)`,
        [schoolId, 'Alice', 'alice@example.com', passwordHash]
      );
      console.log('✅ Sample student created: alice@example.com / 123456');
    } else {
      console.log('ℹ️ Sample student already exists: alice@example.com');
    }

    const additionalStudents = [
      { name: 'Bob', email: 'bob@example.com' },
      { name: 'Charlie', email: 'charlie@example.com' }
    ];

    for (const student of additionalStudents) {
      const [rows] = await connection.query(`SELECT * FROM students WHERE email = ?`, [student.email]);
      if (rows.length === 0) {
        const passwordHash = await bcrypt.hash('123456', 10);
        await connection.query(
          `INSERT INTO students (school_id, name, email, password_hash) VALUES (?, ?, ?, ?)`,
          [schoolId, student.name, student.email, passwordHash]
        );
        console.log(`✅ Sample student created: ${student.email} / 123456`);
      } else {
        console.log(`ℹ️ Sample student already exists: ${student.email}`);
      }
    }

    console.log('✅ Database initialized');
  } catch (err) {
    console.error('❌ Error initializing DB:', err);
  } finally {
    connection.release();
  }
}

module.exports = initDb;
