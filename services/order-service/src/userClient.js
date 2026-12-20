// Service-to-service call: this service -> user-service
const { HttpError } = require("./errors");

const USER_SERVICE_URL = process.env.USER_SERVICE_URL || "http://localhost:5001";

exports.getUser = async (id) => {
  let response;
  try {
    response = await fetch(`${USER_SERVICE_URL}/internal/users/${id}`, {
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new HttpError(503, "The account service is not reachable. Try again in a moment.");
  }
  if (response.status === 404) throw new HttpError(401, "This account no longer exists");
  if (!response.ok) throw new HttpError(503, "The account service is not responding");
  return (await response.json()).user;
};
