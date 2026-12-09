const path = require('path');

/**
 * 404 Not Found middleware for unmatched routes.
 */
function notFoundHandler(req, res, next) {
  if (req.originalUrl.startsWith('/api') || (!req.accepts('html') && req.accepts('json'))) {
    return res.status(404).json({
      success: false,
      message: `API endpoint not found: ${req.method} ${req.originalUrl}`
    });
  }

  return res.status(404).sendFile(path.join(__dirname, '..', 'public', '404.html'), (err) => {
    if (err) {
      res.status(404).json({
        success: false,
        message: 'Page not found.'
      });
    }
  });
}

/**
 * Centralized error-handling middleware (including Mongoose and MongoDB errors).
 */
function errorHandler(err, req, res, next) {
  // Malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format in request body.'
    });
  }

  // Mongoose invalid ObjectId (e.g., GET /api/students/not-an-id)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'ID'} format: "${err.value}".`
    });
  }

  // Mongoose schema validation failure
  if (err.name === 'ValidationError') {
    const errors = {};
    Object.keys(err.errors).forEach((field) => {
      errors[field] = err.errors[field].message;
    });
    return res.status(400).json({
      success: false,
      message: 'Validation failed. Please correct the highlighted fields.',
      errors
    });
  }

  // MongoDB duplicate key error (unique email constraint)
  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'email';
    return res.status(409).json({
      success: false,
      message: `A student with this ${duplicateField} is already registered.`,
      errors: {
        [duplicateField]: `This ${duplicateField} is already in use.`
      }
    });
  }

  console.error('Server Error:', err);

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'An unexpected internal server error occurred.'
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
