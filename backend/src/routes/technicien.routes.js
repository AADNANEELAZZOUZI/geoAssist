const express = require('express');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRoles = require('../middlewares/role.middleware');
const { validatePosition, validateDisponibilite } = require('../middlewares/validateTechnicien');
const technicienController = require('../controllers/technicien.controller');

const router = express.Router();

router.use(authenticate, authorizeRoles('technicien'));

router.patch('/me/position', validatePosition, technicienController.updatePosition);
router.patch('/me/disponibilite', validateDisponibilite, technicienController.updateDisponibilite);

module.exports = router;