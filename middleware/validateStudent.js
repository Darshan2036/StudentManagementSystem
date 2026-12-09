const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const MOBILE_REGEX = /^\d{10}$/;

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
 * Validates and sanitizes student payload for POST and PUT requests.
 */
function validateStudent(req, res, next) {
  const body = req.body || {};

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const rawMobile = body.mobile !== undefined && body.mobile !== null ? String(body.mobile).trim() : '';
  const mobile = rawMobile.replace(/[\s-]/g, '');
  const department = typeof body.department === 'string' ? body.department.trim() : '';
  const rawYear = typeof body.year === 'string' ? body.year.trim().toLowerCase() : String(body.year || '').trim().toLowerCase();
  const normalizedYear = YEAR_MAP[rawYear] || '';

  const errors = {};

  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2 || name.length > 100) {
    errors.name = 'Name must be between 2 and 100 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address (e.g., student@example.com).';
  }

  if (!rawMobile) {
    errors.mobile = 'Mobile number is required.';
  } else if (!MOBILE_REGEX.test(mobile)) {
    errors.mobile = 'Mobile number must be a valid 10-digit number.';
  }

  if (!department) {
    errors.department = 'Department is required.';
  } else if (department.length < 2 || department.length > 80) {
    errors.department = 'Department must be between 2 and 80 characters.';
  }

  if (!rawYear) {
    errors.year = 'Academic year is required.';
  } else if (!normalizedYear) {
    errors.year = 'Year must be 1st Year, 2nd Year, 3rd Year, or 4th Year.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed. Please correct the highlighted fields.',
      errors
    });
  }

  req.validatedStudent = {
    name,
    email,
    mobile,
    department,
    year: normalizedYear
  };

  next();
}

module.exports = validateStudent;
