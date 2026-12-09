const express = require('express');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRoles = require('../middlewares/role.middleware');
const secteurController = require('../controllers/secteur.controller');

const router = express.Router();

router.get('/', authenticate, authorizeRoles('client'), secteurController.getSecteurs);

module.exports = router;