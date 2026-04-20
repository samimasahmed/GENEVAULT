/**
 * Centralized error handler middleware.
 * Routes call next(err) instead of manual try/catch responses.
 */
const multer = require("multer");

function errorHandler(err, req, res, next) {
  // Multer-specific errors
  if (err instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE: "File size exceeds the 10MB limit",
      LIMIT_FILE_COUNT: "Maximum 5 files per upload",
    };
    return res
      .status(400)
      .json({ msg: messages[err.code] || err.message });
  }

  // Application errors with explicit status (e.g. { status: 404 })
  if (err.status) {
    return res.status(err.status).json({ msg: err.message });
  }

  // Log unexpected errors
  console.error("Unhandled error:", err.message || err);

  res.status(500).json({ msg: "Server error" });
}

module.exports = errorHandler;
