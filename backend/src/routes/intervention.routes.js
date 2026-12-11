const express = require('express');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRoles = require('../middlewares/role.middleware');
const validateCreateIntervention = require('../middlewares/validateCreateIntervention');
const interventionController = require('../controllers/intervention.controller');

const router = express.Router();

router.post(
  '/',
  authenticate,
  authorizeRoles('client'),
  validateCreateIntervention,
  interventionController.createIntervention
);

module.exports = router;