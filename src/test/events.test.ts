import { describe, it, expect } from "vitest";
import { formatPrice, formatDate, formatDateShort, formatTime, categoryLabels } from "@/lib/events";

describe("formatPrice", () => {
  it("formats IDR currency correctly", () => {
    expect(formatPrice(100000)).toContain("100.000");
  });

  it("handles zero", () => {
    expect(formatPrice(0)).toContain("0");
  });

  it("handles large amounts", () => {
    expect(formatPrice(1500000)).toContain("1.500.000");
  });
});

describe("formatDate", () => {
  it("formats date in Indonesian locale", () => {
    const result = formatDate("2025-12-25T10:00:00Z");
    expect(result).toBeTruthy();
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(5);
  });
});

describe("formatDateShort", () => {
  it("returns short format with day, month, year", () => {
    const result = formatDateShort("2025-06-15T10:00:00Z");
    expect(result).toMatch(/\d{2}/);
  });
});

describe("formatTime", () => {
  it("returns time in HH:MM format", () => {
    const result = formatTime("2025-06-15T14:30:00Z");
    expect(result).toBeTruthy();
    expect(result).toMatch(/\d{2}[.:]\d{2}/);
  });
});

describe("categoryLabels", () => {
  it("has all expected categories", () => {
    expect(categoryLabels.musik).toBe("Musik");
    expect(categoryLabels.olahraga).toBe("Olahraga");
    expect(categoryLabels.seminar).toBe("Seminar");
    expect(categoryLabels.festival).toBe("Festival");
    expect(categoryLabels.teater).toBe("Teater");
    expect(categoryLabels.konferensi).toBe("Konferensi");
    expect(categoryLabels.lainnya).toBe("Lainnya");
  });

  it("has 7 categories total", () => {
    expect(Object.keys(categoryLabels)).toHaveLength(7);
  });
});
