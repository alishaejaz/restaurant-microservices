process.env.JWT_SECRET = "test-secret";
jest.mock("../src/models/Cart");
jest.mock("../src/models/Order");
jest.mock("../src/menuClient");
jest.mock("../src/userClient");

const request = require("supertest");
const jwt = require("jsonwebtoken");
const Cart = require("../src/models/Cart");
const Order = require("../src/models/Order");
const { getDishes } = require("../src/menuClient");
const { getUser } = require("../src/userClient");
const { buildOrder } = require("../src/pricing");
const app = require("../src/app");

const USER = "65a000000000000000000001";
const BIRYANI = "65a000000000000000000002";
const FRIES = "65a000000000000000000003";
const bearer = `Bearer ${jwt.sign({ id: USER }, "test-secret")}`;
const menu = new Map([
  [BIRYANI, { _id: BIRYANI, name: "Biryani", price: 650, isAvailable: true }],
  [FRIES, { _id: FRIES, name: "Fries", price: 280, isAvailable: false }],
]);

beforeEach(() => {
  jest.resetAllMocks();
  getDishes.mockResolvedValue(menu);
  getUser.mockResolvedValue({ name: "Sana", email: "sana@example.com", role: "customer" });
});

describe("order total", () => {
  test("is price times quantity, from the menu's prices", () => {
    const { totalPrice, items } = buildOrder([{ menuItem: BIRYANI, quantity: 3 }], menu);
    expect(totalPrice).toBe(1950);
    expect(items[0].name).toBe("Biryani");
  });

  test("refuses sold-out and deleted dishes", () => {
    expect(() => buildOrder([{ menuItem: FRIES, quantity: 1 }], menu)).toThrow("sold out");
    expect(() => buildOrder([{ menuItem: USER, quantity: 1 }], menu)).toThrow("no longer");
  });
});

describe("placing an order", () => {
  const place = (body) =>
    request(app).post("/api/orders/place-order").set("Authorization", bearer).send(body);

  test("needs a login", async () => {
    expect((await request(app).post("/api/orders/place-order")).status).toBe(401);
  });

  test("needs an address", async () => {
    expect((await place({ deliveryAddress: "  " })).status).toBe(400);
  });

  test("refuses an empty cart", async () => {
    Cart.findOne.mockResolvedValue({ items: [] });
    expect((await place({ deliveryAddress: "House 1" })).status).toBe(400);
  });

  test("saves the order and empties the cart", async () => {
    Cart.findOne.mockResolvedValue({ items: [{ menuItem: BIRYANI, quantity: 2 }] });
    Order.create.mockImplementation(async (order) => order);
    const res = await place({ deliveryAddress: "House 1" });
    expect(res.status).toBe(201);
    expect(res.body.order.totalPrice).toBe(1300);
    expect(res.body.order.customer.name).toBe("Sana");
    expect(Cart.updateOne).toHaveBeenCalledWith({ user: USER }, { $set: { items: [] } });
  });
});

test("the cart refuses a quantity below 1", async () => {
  const res = await request(app)
    .put("/api/cart/update")
    .set("Authorization", bearer)
    .send({ menuItemId: BIRYANI, quantity: 0 });
  expect(res.status).toBe(400);
});

test("customers cannot list everyone's orders", async () => {
  const res = await request(app).get("/api/orders").set("Authorization", bearer);
  expect(res.status).toBe(403);
});

test("health and metrics are available", async () => {
  expect((await request(app).get("/health")).body.service).toBe("order-service");
  expect((await request(app).get("/metrics")).text).toContain("http_request_duration_seconds");
});
