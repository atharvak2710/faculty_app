/**
 * Global Error Handling Middleware
 * Catches all unhandled errors and returns consistent responses
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);
  console.error('Stack:', err.stack);

  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File size exceeds the limit (10MB).',
    });
  }

  // Multer file type error
  if (err.message === 'Invalid file type') {
    return res.status(400).json({
      success: false,
      message: 'Only PDF, JPEG, JPG, and PNG files are allowed.',
    });
  }

  // PostgreSQL unique constraint error
  if (err.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'A record with this value already exists.',
    });
  }

  // Default error response
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
};

module.exports = errorHandler;
