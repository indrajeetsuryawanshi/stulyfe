const bcrypt = require('bcrypt');
const pool = require('../config/db');
const { getISTDayRange } = require('../utils/timeZone');

async function loginStudent(email, password) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [studentRows] = await connection.execute(
      'SELECT * FROM students WHERE email = ?',
      [email]
    );
    const student = studentRows[0];
    if (!student) {
      throw { status: 401, message: 'Invalid credentials' };
    }

    const passwordMatch = await bcrypt.compare(password, student.password_hash);
    if (!passwordMatch) {
      throw { status: 401, message: 'Invalid credentials' };
    }

    const [schoolRows] = await connection.execute(
      'SELECT * FROM schools WHERE id = ?',
      [student.school_id]
    );
    const school = schoolRows[0];

    const { start, end, now } = getISTDayRange();

    const [loginCountRows] = await connection.execute(
      `SELECT COUNT(DISTINCT sl.student_id) AS login_count
       FROM student_logins sl
       JOIN students s ON sl.student_id = s.id
       WHERE s.school_id = ? AND sl.login_time BETWEEN ? AND ?`,
      [student.school_id, start, end]
    );
    const loginCount = loginCountRows[0].login_count;
    console.log("loginCount",loginCount)

    if (loginCount >= school.daily_login_limit) {
      throw {
        status: 403,
        message: 'Daily login limit reached for your school. Try again tomorrow.'
      };
    }

    await connection.execute(
      'INSERT INTO student_logins (student_id, login_time) VALUES (?, ?)',
      [student.id, now]
    );

    await connection.commit();

    return { token: 'OK' };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = { loginStudent };