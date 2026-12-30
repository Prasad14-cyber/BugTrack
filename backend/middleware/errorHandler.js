/**
 * Middleware for unknown API routes (404).
 */
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

/**
 * Centralized error-handling middleware.
 * Formats Mongoose validation, cast, and duplicate key errors cleanly.
 */
const errorHandler = (err, req, res, next) => {
  console.error('Server Error:', err);

  // Mongoose validation error (e.g., missing required field or invalid enum)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join('. '),
      errors: messages,
    });
  }

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}`,
    });
  }

  // Duplicate unique field (e.g., bugId)
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A bug with that identifier already exists. Please try again.',
    });
  }

  // Malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload in request body',
    });
  }

  if (err.status === 413) {
    return res.status(413).json({
      success: false,
      message: 'Request payload is too large',
    });
  }

  if (
    err.name === 'MongoNetworkError'
    || err.name === 'MongoServerSelectionError'
    || err.name === 'MongooseServerSelectionError'
    || err.name === 'MongoTimeoutError'
    || err.name === 'MongoNetworkTimeoutError'
    || err.name === 'DisconnectedError'
  ) {
    return res.status(503).json({
      success: false,
      message: 'Database temporarily unavailable. Please try again.',
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500
      ? 'Internal server error'
      : (err.message || 'Request failed'),
  });
};

module.exports = { notFound, errorHandler };
