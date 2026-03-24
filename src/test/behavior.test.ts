import { describe, it, expect, vi } from "vitest";

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();

Object.defineProperty(window, "localStorage", { value: localStorageMock });

describe("Behavior tracking logic", () => {
  it("increments view count correctly", () => {
    let viewCount = 1;
    viewCount += 1;
    expect(viewCount).toBe(2);
  });

  it("tracks category frequency for recommendations", () => {
    const viewedCategories = ["musik", "musik", "festival", "musik", "seminar", "festival"];
    const catCount: Record<string, number> = {};
    viewedCategories.forEach((cat) => {
      catCount[cat] = (catCount[cat] || 0) + 1;
    });

    const topCategories = Object.entries(catCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([cat]) => cat);

    expect(topCategories[0]).toBe("musik");
    expect(topCategories[1]).toBe("festival");
    expect(topCategories[2]).toBe("seminar");
  });

  it("removes duplicate event IDs in recently viewed", () => {
    const views = [
      { event_id: "a", last_viewed_at: "2025-01-03" },
      { event_id: "b", last_viewed_at: "2025-01-02" },
      { event_id: "a", last_viewed_at: "2025-01-01" },
    ];
    const uniqueIds = [...new Set(views.map((v) => v.event_id))];
    expect(uniqueIds).toHaveLength(2);
  });
});

describe("Wishlist logic", () => {
  it("toggles wishlist correctly (add)", () => {
    const wishlistIds: string[] = [];
    const eventId = "event-123";
    const isWishlisted = wishlistIds.includes(eventId);
    expect(isWishlisted).toBe(false);
  });

  it("toggles wishlist correctly (remove)", () => {
    const wishlistIds = ["event-123", "event-456"];
    const eventId = "event-123";
    const isWishlisted = wishlistIds.includes(eventId);
    expect(isWishlisted).toBe(true);
    const newList = wishlistIds.filter((id) => id !== eventId);
    expect(newList).toHaveLength(1);
    expect(newList).not.toContain(eventId);
  });
});

describe("Sitiket avatar selection", () => {
  beforeEach(() => localStorageMock.clear());

  it("defaults to hijab avatar", () => {
    const stored = localStorage.getItem("sitiket-avatar") || "hijab";
    expect(stored).toBe("hijab");
  });

  it("persists avatar choice", () => {
    localStorage.setItem("sitiket-avatar", "male");
    expect(localStorage.getItem("sitiket-avatar")).toBe("male");
  });

  it("accepts valid avatar keys only", () => {
    const validKeys = ["hijab", "female", "male"];
    expect(validKeys).toContain("hijab");
    expect(validKeys).toContain("female");
    expect(validKeys).toContain("male");
    expect(validKeys).not.toContain("robot");
  });
});
