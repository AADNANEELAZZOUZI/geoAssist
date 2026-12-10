const express = require('express');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRoles = require('../middlewares/role.middleware');
const siteController = require('../controllers/site.controller');
const validateCreateSite = require('../middlewares/validateCreateSite');

const router = express.Router();

router.get('/', authenticate, authorizeRoles('client'), siteController.getMySites);
router.post('/', authenticate, authorizeRoles('client'), validateCreateSite, siteController.createSite);

module.exports = router;