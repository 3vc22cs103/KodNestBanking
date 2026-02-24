const express = require('express');
const router = express.Router();
const { register } = require('../controllers/authController');
const { login, logout } = require('../controllers/loginController');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

module.exports = router;
