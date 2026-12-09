const express = require('express');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRoles = require('../middlewares/role.middleware');
const siteController = require('../controllers/site.controller');

const router = express.Router();

router.get('/', authenticate, authorizeRoles('client'), siteController.getMySites);

module.exports = router;