class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function notFound(req, res) {
  res.status(404).json({ success: false, message: "Route not found" });
}

// Express 5 sends every rejected async handler here.
function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;

  if (err.name === "ValidationError") status = 400;
  if (err.name === "CastError") {
    status = 400;
    message = "That id is not valid";
  }
  if (err.code === 11000) {
    status = 409;
    message = `That ${Object.keys(err.keyPattern || { value: 1 })[0]} is already in use`;
  }
  if (status >= 500) console.error(err);
  if (status === 500) message = "Something went wrong on the server";

  res.status(status).json({ success: false, message });
}

module.exports = { HttpError, notFound, errorHandler };
