const { loginStudent } = require('../services/userService');

async function studentLogin(req, res) {
  const { email, password } = req.body;

  try {
    const result = await loginStudent(email, password);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
  }
}

module.exports = { studentLogin };