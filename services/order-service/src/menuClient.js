// Service-to-service call: order-service -> menu-service
const { HttpError } = require("./errors");

const MENU_SERVICE_URL = process.env.MENU_SERVICE_URL || "http://localhost:5002";

// Returns a Map of dish id -> dish
exports.getDishes = async (ids) => {
  if (!ids.length) return new Map();
  let response;
  try {
    response = await fetch(`${MENU_SERVICE_URL}/internal/menu?ids=${ids.join(",")}`, {
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new HttpError(503, "The menu service is not reachable. Try again in a moment.");
  }
  if (!response.ok) throw new HttpError(503, "The menu service is not responding");
  const { menuItems } = await response.json();
  return new Map(menuItems.map((dish) => [String(dish._id), dish]));
};
