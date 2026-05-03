const studentsService = require('../services/students.service');

const getAllStudents = async (req, res) => {
  try {
    const students = await studentsService.listAllStudents();
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getOwnStudents = async (req, res) => {
  try {
    const students = await studentsService.listStudentsByStaff(req.user.id);
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getStudentById = async (req, res) => {
  try {
    const student = await studentsService.getStudentDetail(req.params.id, req.user);
    res.json(student);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

const createStudent = async (req, res) => {
  try {
    const studentData = {
      ...req.body,
      assigned_staff_id: req.user.role === 'staff' ? req.user.id : req.body.assigned_staff_id
    };
    const student = await studentsService.addStudent(studentData);
    res.status(201).json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateStudent = async (req, res) => {
  try {
    const student = await studentsService.modifyStudent(req.params.id, req.body, req.user);
    res.json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const softDeleteStudent = async (req, res) => {
  try {
    const student = await studentsService.removeStudent(req.params.id, req.user);
    res.json({ message: 'Student soft-deleted successfully', student });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const restoreStudent = async (req, res) => {
  try {
    const student = await studentsService.recoverStudent(req.params.id);
    res.json({ message: 'Student restored successfully', student });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  getAllStudents,
  getOwnStudents,
  getStudentById,
  createStudent,
  updateStudent,
  softDeleteStudent,
  restoreStudent
};
