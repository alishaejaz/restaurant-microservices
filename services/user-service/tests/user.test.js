process.env.JWT_SECRET = "test-secret";
jest.mock("../src/models/User");

const request = require("supertest");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");
const { createToken } = require("../src/auth");
const app = require("../src/app");

const ID = "65a000000000000000000001";
const customer = { _id: ID, name: "Sana", email: "sana@example.com", role: "customer" };
const bearer = `Bearer ${createToken(ID)}`;

beforeEach(() => jest.resetAllMocks());

describe("register", () => {
  test("creates an account and never returns the password", async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockImplementation(async (data) => ({ _id: ID, role: "customer", ...data }));

    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Sana", email: "sana@example.com", password: "secret1" });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.password).toBeUndefined();
    expect(User.create.mock.calls[0][0].password).not.toBe("secret1"); // stored hashed
  });

  test("rejects an email that is already registered", async () => {
    User.findOne.mockResolvedValue(customer);
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Sana", email: "sana@example.com", password: "secret1" });
    expect(res.status).toBe(409);
  });

  test("rejects missing fields and short passwords", async () => {
    expect((await request(app).post("/api/auth/register").send({})).status).toBe(400);
    const short = { name: "Sana", email: "sana@example.com", password: "123" };
    expect((await request(app).post("/api/auth/register").send(short)).status).toBe(400);
  });
});

describe("login", () => {
  const withPassword = async (plain) => {
    const user = { ...customer, password: await bcrypt.hash(plain, 4) };
    User.findOne.mockReturnValue({ select: async () => user });
  };

  test("returns a token for the right password", async () => {
    await withPassword("secret1");
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "sana@example.com", password: "secret1" });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
  });

  test("refuses the wrong password", async () => {
    await withPassword("secret1");
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "sana@example.com", password: "wrong" });
    expect(res.status).toBe(401);
  });
});

describe("access control", () => {
  test("the user list needs a token", async () => {
    expect((await request(app).get("/api/users")).status).toBe(401);
  });

  test("the user list refuses customers", async () => {
    User.findById.mockResolvedValue(customer);
    const res = await request(app).get("/api/users").set("Authorization", bearer);
    expect(res.status).toBe(403);
  });

  test("an admin cannot delete their own account", async () => {
    User.findById.mockResolvedValue({ ...customer, role: "admin" });
    const res = await request(app).delete(`/api/users/${ID}`).set("Authorization", bearer);
    expect(res.status).toBe(400);
    expect(User.findByIdAndDelete).not.toHaveBeenCalled();
  });
});

test("health and metrics are available", async () => {
  expect((await request(app).get("/health")).body.service).toBe("user-service");
  expect((await request(app).get("/metrics")).text).toContain("http_request_duration_seconds");
});
test("fails on purpose", () => expect(1).toBe(2));
