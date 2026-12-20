const jwt = require("jsonwebtoken");
const { HttpError } = require("./errors");
const { getUser } = require("./userClient");

// Must be logged in
exports.protect = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) throw new HttpError(401, "Please log in first");
  try {
    req.user = { id: jwt.verify(token, process.env.JWT_SECRET).id };
  } catch {
    throw new HttpError(401, "Your session has expired. Please log in again.");
  }
  next();
};

// Must be an admin right now, so ask user-service instead of trusting the token
exports.admin = async (req, res, next) => {
  const user = await getUser(req.user.id);
  if (user.role !== "admin") throw new HttpError(403, "Only admins can do this");
  next();
};
