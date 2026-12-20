import { describe, expect, test } from "vitest";
import { cartTotal, errorMessage, imageUrl, orderCode, rupees } from "../src/utils/format";

test("prices are shown in rupees", () => {
  expect(rupees(1450)).toBe("Rs.\u00a01,450");
  expect(rupees(undefined)).toBe("Rs.\u00a00");
});

test("the cart total is price times quantity", () => {
  const items = [
    { menuItem: { price: 650 }, quantity: 2 },
    { menuItem: { price: 280 }, quantity: 1 },
  ];
  expect(cartTotal(items)).toBe(1580);
  expect(cartTotal([])).toBe(0);
});

test("images can be file names or full links", () => {
  expect(imageUrl("biryani.jpg")).toBe("/images/biryani.jpg");
  expect(imageUrl("https://example.com/a.jpg")).toBe("https://example.com/a.jpg");
});

test("order codes are the last six characters of the id", () => {
  expect(orderCode("65a0000000000000000abcde")).toBe("#0ABCDE");
});

describe("error messages", () => {
  test("use the server's message when there is one", () => {
    expect(errorMessage({ response: { data: { message: "Sold out" } } })).toBe("Sold out");
  });
  test("explain when the server cannot be reached", () => {
    expect(errorMessage({})).toContain("Cannot reach the server");
  });
});
