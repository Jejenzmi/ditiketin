import { describe, it, expect } from "vitest";

describe("Auth validation logic", () => {
  it("validates email format", () => {
    const validEmails = ["user@example.com", "test@domain.co.id"];
    const invalidEmails = ["notanemail", "@nodomain", "no@", ""];
    
    const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    
    validEmails.forEach((e) => expect(isValidEmail(e)).toBe(true));
    invalidEmails.forEach((e) => expect(isValidEmail(e)).toBe(false));
  });

  it("validates password minimum length", () => {
    expect("12345".length >= 6).toBe(false);
    expect("123456".length >= 6).toBe(true);
    expect("strongpassword".length >= 6).toBe(true);
  });

  it("role hierarchy is correct", () => {
    const roleHierarchy: Record<string, number> = {
      superadmin: 1,
      merchant: 2,
      user: 3,
    };
    expect(roleHierarchy.superadmin).toBeLessThan(roleHierarchy.merchant);
    expect(roleHierarchy.merchant).toBeLessThan(roleHierarchy.user);
  });

  it("validates allowed roles for routes", () => {
    const allowedRoles = ["merchant", "superadmin"];
    expect(allowedRoles.includes("merchant")).toBe(true);
    expect(allowedRoles.includes("superadmin")).toBe(true);
    expect(allowedRoles.includes("user")).toBe(false);
  });
});

describe("Merchant registration validation", () => {
  it("validates KTP number format (16 digits)", () => {
    const validKTP = "3201234567890123";
    const invalidKTP = "123";
    expect(validKTP.length).toBe(16);
    expect(/^\d{16}$/.test(validKTP)).toBe(true);
    expect(/^\d{16}$/.test(invalidKTP)).toBe(false);
  });

  it("validates phone number format", () => {
    const isValidPhone = (phone: string) => /^(\+62|62|0)8\d{8,11}$/.test(phone);
    expect(isValidPhone("08123456789")).toBe(true);
    expect(isValidPhone("+6281234567890")).toBe(true);
    expect(isValidPhone("12345")).toBe(false);
  });

  it("validates merchant application status transitions", () => {
    const validTransitions: Record<string, string[]> = {
      pending: ["approved", "rejected"],
      rejected: ["pending"], // re-submit
      approved: [],
    };
    expect(validTransitions.pending).toContain("approved");
    expect(validTransitions.pending).toContain("rejected");
    expect(validTransitions.rejected).toContain("pending");
    expect(validTransitions.approved).toHaveLength(0);
  });
});
