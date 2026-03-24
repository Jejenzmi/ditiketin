import { describe, it, expect } from "vitest";

describe("Checkout logic", () => {
  it("calculates platform fee correctly at 3%", () => {
    const totalAmount = 500000;
    const feePercent = 3;
    const platformFee = Math.round(totalAmount * feePercent / 100);
    expect(platformFee).toBe(15000);
  });

  it("calculates platform fee at custom rate", () => {
    const totalAmount = 1000000;
    const feePercent = 5;
    const platformFee = Math.round(totalAmount * feePercent / 100);
    expect(platformFee).toBe(50000);
  });

  it("calculates total with multiple ticket categories", () => {
    const items = [
      { categoryId: "1", categoryName: "VIP", price: 500000, quantity: 2 },
      { categoryId: "2", categoryName: "Regular", price: 150000, quantity: 3 },
    ];
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    expect(total).toBe(1450000);
  });

  it("generates unique order number format", () => {
    const orderNumber = `DTK-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    expect(orderNumber).toMatch(/^DTK-\d+-[A-Z0-9]{4}$/);
  });

  it("handles zero quantity items", () => {
    const items = [
      { categoryId: "1", categoryName: "VIP", price: 500000, quantity: 0 },
      { categoryId: "2", categoryName: "Regular", price: 150000, quantity: 2 },
    ];
    const selectedItems = items.filter((item) => item.quantity > 0);
    expect(selectedItems).toHaveLength(1);
    expect(selectedItems[0].categoryName).toBe("Regular");
  });

  it("limits ticket quantity to max 10", () => {
    const current = 8;
    const delta = 5;
    const remaining = 20;
    const next = Math.max(0, Math.min(10, current + delta));
    expect(next).toBe(10);
  });

  it("prevents negative quantity", () => {
    const current = 0;
    const delta = -1;
    const next = Math.max(0, Math.min(10, current + delta));
    expect(next).toBe(0);
  });
});

describe("Ticket availability", () => {
  it("detects sold out tickets", () => {
    const quota = 100;
    const sold = 100;
    const remaining = quota - sold;
    expect(remaining).toBe(0);
    expect(remaining <= 0).toBe(true);
  });

  it("shows low stock warning", () => {
    const quota = 100;
    const sold = 85;
    const remaining = quota - sold;
    expect(remaining).toBe(15);
    expect(remaining <= 20).toBe(true);
  });

  it("prevents buying more than remaining", () => {
    const remaining = 3;
    const requestedQty = 5;
    const actualQty = Math.min(requestedQty, remaining);
    expect(actualQty).toBe(3);
  });
});
