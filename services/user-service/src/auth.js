const jwt = require("jsonwebtoken");
const User = require("./models/User");
const { HttpError } = require("./errors");

exports.createToken = (id) =>
  jwt.sign({ id: String(id) }, process.env.JWT_SECRET, { expiresIn: "7d" });

exports.protect = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) throw new HttpError(401, "Please log in first");
  let id;
  try {
    id = jwt.verify(token, process.env.JWT_SECRET).id;
  } catch {
    throw new HttpError(401, "Your session has expired. Please log in again.");
  }
  req.user = await User.findById(id);
  if (!req.user) throw new HttpError(401, "This account no longer exists");
  next();
};

exports.admin = (req, res, next) => {
  if (req.user.role !== "admin") throw new HttpError(403, "Only admins can do this");
  next();
};
