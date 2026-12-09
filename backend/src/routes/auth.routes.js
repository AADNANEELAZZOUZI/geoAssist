const express = require('express');
const authController = require('../controllers/auth.controller');
const validateLogin = require('../middlewares/validateLogin');
const authenticate = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/login', validateLogin, authController.login);
router.get('/me', authenticate, authController.me);

module.exports = router;