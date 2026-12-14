const express = require('express');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRoles = require('../middlewares/role.middleware');
const validateCreateIntervention = require('../middlewares/validateCreateIntervention');
const validateRayon = require('../middlewares/validateRayon');
const validateTakeIntervention = require('../middlewares/validateTakeIntervention');
const validateListFilters = require('../middlewares/validateListFilters');
const validateChangeStatus = require('../middlewares/validateChangeStatus');
const interventionController = require('../controllers/intervention.controller');

const router = express.Router();

router.get(
  '/',
   authenticate,
   authorizeRoles('technicien'),
   validateListFilters,
   interventionController.getMissions
  );

router.post(
  '/',
  authenticate,
  authorizeRoles('client'),
  validateCreateIntervention,
  interventionController.createIntervention
);

router.get(
  '/proches', 
  authenticate, 
  authorizeRoles('technicien'), 
  validateRayon, 
  interventionController.getNearby
);

router.patch(
  '/:id/prise-en-charge', 
  authenticate, 
  authorizeRoles('technicien'), 
  validateTakeIntervention, 
  interventionController.takeIntervention
);
router.patch(
  '/:id/statut', 
  authenticate, 
  authorizeRoles('technicien'), 
  validateChangeStatus, 
  interventionController.changeStatus
);

module.exports = router;