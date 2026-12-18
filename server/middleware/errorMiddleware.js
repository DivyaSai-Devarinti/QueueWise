function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, req, res, next) {
  console.error(error);
  if (error.code === 11000) return res.status(409).json({ message: "A record with these details already exists." });
  const status = error.statusCode || (error.name === "ValidationError" ? 400 : 500);
  res.status(status).json({ message: status === 500 ? "Something went wrong. Please try again." : error.message });
}

module.exports = { notFound, errorHandler };
