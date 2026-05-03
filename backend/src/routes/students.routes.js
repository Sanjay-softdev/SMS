const express = require('express');
const router = express.Router();
const studentsController = require('../controllers/students.controller');
const authenticate = require('../middleware/auth');
const { guard } = require('../middleware/rbac');
const { auditMiddleware } = require('../middleware/auditLogger');

router.use(authenticate);

router.get('/', guard('students:read:all'), studentsController.getAllStudents);
router.get('/my', guard('students:read:own'), studentsController.getOwnStudents);
router.get('/:id', studentsController.getStudentById);

router.post('/', 
  guard('students:create'), 
  auditMiddleware('student', 'CREATE'),
  studentsController.createStudent
);

router.put('/:id', 
  guard('students:update:own'), 
  auditMiddleware('student', 'UPDATE'),
  studentsController.updateStudent
);

router.delete('/:id', 
  guard('students:delete:own'), 
  auditMiddleware('student', 'SOFT_DELETE'),
  studentsController.softDeleteStudent
);

router.post('/:id/restore', 
  guard('students:restore'), 
  auditMiddleware('student', 'RESTORE'),
  studentsController.restoreStudent
);

module.exports = router;
