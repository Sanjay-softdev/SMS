const facultyService = require('../services/faculty.service');

const getAllFaculty = async (req, res) => {
  try {
    const faculty = await facultyService.listPublicFaculty();
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getFacultyById = async (req, res) => {
  try {
    const faculty = await facultyService.getFacultyDetail(req.params.id, req.user);
    res.json(faculty);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

const updateFaculty = async (req, res) => {
  try {
    const faculty = await facultyService.modifyFaculty(req.params.id, req.body, req.user);
    res.json(faculty);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  getAllFaculty,
  getFacultyById,
  updateFaculty
};
