const Student = require('../models/Student');

const YEAR_MAP = {
  '1': '1st Year',
  '1st year': '1st Year',
  '2': '2nd Year',
  '2nd year': '2nd Year',
  '3': '3rd Year',
  '3rd year': '3rd Year',
  '4': '4th Year',
  '4th year': '4th Year'
};

/**
 * GET /api/students
 * Retrieve all registered students with optional filtering (?year=&department=&search=).
 */
async function getAllStudents(req, res, next) {
  try {
    const filter = {};

    if (req.query.year) {
      filter.year = String(req.query.year).trim();
    }

    if (req.query.department) {
      filter.department = new RegExp(`^${escapeRegex(String(req.query.department).trim())}$`, 'i');
    }

    if (req.query.search) {
      const searchRegex = new RegExp(escapeRegex(String(req.query.search).trim()), 'i');
      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { mobile: searchRegex },
        { department: searchRegex }
      ];
    }

    const students = await Student.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/students/:id
 * Retrieve a single student by MongoDB ObjectId.
 */
async function getStudentById(req, res, next) {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: `Student with ID "${req.params.id}" not found.`
      });
    }

    res.status(200).json({
      success: true,
      data: student
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/students
 * Create a new student document in MongoDB.
 */
async function createStudent(req, res, next) {
  try {
    const newStudent = await Student.create(req.validatedStudent);

    res.status(201).json({
      success: true,
      message: 'Student registered successfully!',
      data: newStudent
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/students/:id
 * Full update of an existing student document.
 */
async function updateStudent(req, res, next) {
  try {
    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      req.validatedStudent,
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({
        success: false,
        message: `Student with ID "${req.params.id}" not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student record updated successfully!',
      data: updatedStudent
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/students/:id
 * Partial update of an existing student document.
 */
async function patchStudent(req, res, next) {
  try {
    const body = req.body || {};
    const updates = {};

    if (body.name !== undefined) updates.name = body.name;
    if (body.email !== undefined) updates.email = body.email;
    if (body.mobile !== undefined) updates.mobile = body.mobile;
    if (body.department !== undefined) updates.department = body.department;
    if (body.year !== undefined) {
      const normalized = YEAR_MAP[String(body.year).trim().toLowerCase()];
      updates.year = normalized || body.year;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one field to update (name, email, mobile, department, or year).'
      });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({
        success: false,
        message: `Student with ID "${req.params.id}" not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student record updated successfully!',
      data: updatedStudent
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/students/:id
 * Delete a student document by MongoDB ObjectId.
 */
async function deleteStudent(req, res, next) {
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id);

    if (!deletedStudent) {
      return res.status(404).json({
        success: false,
        message: `Student with ID "${req.params.id}" not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Student "${deletedStudent.name}" deleted successfully!`,
      data: deletedStudent
    });
  } catch (err) {
    next(err);
  }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  patchStudent,
  deleteStudent
};
