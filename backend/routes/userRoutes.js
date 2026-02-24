const express = require('express');
const router = express.Router();
const { getBalance } = require('../controllers/userController');

router.get('/balance', getBalance);

module.exports = router;
