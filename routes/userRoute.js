const express = require('express');
const router = express.Router();
const { studentLogin } = require('../controllers/userController')

router.post('/student-login', studentLogin);

module.exports = router;