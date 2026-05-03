const express = require('express');
const router = express.Router();
const facultyController = require('../controllers/faculty.controller');
const authenticate = require('../middleware/auth');
const { guard } = require('../middleware/rbac');
const { auditMiddleware } = require('../middleware/auditLogger');

router.use(authenticate);

router.get('/', guard('faculty:read:public'), facultyController.getAllFaculty);
router.get('/:id', facultyController.getFacultyById);

router.put('/:id', 
  guard('faculty:update:own'), 
  auditMiddleware('faculty', 'UPDATE'),
  facultyController.updateFaculty
);

module.exports = router;
