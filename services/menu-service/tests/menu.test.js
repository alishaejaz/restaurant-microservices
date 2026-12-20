process.env.JWT_SECRET = "test-secret";
jest.mock("../src/models/MenuItem");
jest.mock("../src/models/Category");

const request = require("supertest");
const jwt = require("jsonwebtoken");
const MenuItem = require("../src/models/MenuItem");
const Category = require("../src/models/Category");
const app = require("../src/app");

const ID = "65a000000000000000000001";
const bearer = `Bearer ${jwt.sign({ id: ID }, "test-secret")}`;
const dish = { name: "Biryani", description: "Rice", price: 650, category: ID };

// Pretend to be user-service
const userServiceSays = (role) => {
  global.fetch = jest.fn(async () => ({ ok: true, status: 200, json: async () => ({ user: { role } }) }));
};

beforeEach(() => jest.resetAllMocks());

test("anyone can read the menu", async () => {
  MenuItem.find.mockReturnValue({ sort: () => ({ populate: async () => [dish] }) });
  const res = await request(app).get("/api/menu");
  expect(res.status).toBe(200);
  expect(res.body.count).toBe(1);
});

test("an unknown dish returns 404", async () => {
  MenuItem.findById.mockReturnValue({ populate: async () => null });
  expect((await request(app).get(`/api/menu/${ID}`)).status).toBe(404);
});

describe("adding a dish", () => {
  const add = () => request(app).post("/api/menu").set("Authorization", bearer).send(dish);

  test("needs a login", async () => {
    expect((await request(app).post("/api/menu").send(dish)).status).toBe(401);
  });

  test("is refused for customers", async () => {
    userServiceSays("customer");
    expect((await add()).status).toBe(403);
    expect(MenuItem.create).not.toHaveBeenCalled();
  });

  test("works for admins", async () => {
    userServiceSays("admin");
    MenuItem.create.mockResolvedValue(dish);
    expect((await add()).status).toBe(201);
  });

  test("returns 503 when user-service is down", async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error("connection refused"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    expect((await add()).status).toBe(503);
  });
});

test("a category that still has dishes cannot be deleted", async () => {
  userServiceSays("admin");
  MenuItem.countDocuments.mockResolvedValue(2);
  const res = await request(app).delete(`/api/categories/${ID}`).set("Authorization", bearer);
  expect(res.status).toBe(409);
  expect(Category.findByIdAndDelete).not.toHaveBeenCalled();
});

test("health and metrics are available", async () => {
  expect((await request(app).get("/health")).body.service).toBe("menu-service");
  expect((await request(app).get("/metrics")).text).toContain("http_request_duration_seconds");
});
