import { describe, it, expect } from "bun:test";
import {
  createStore,
  addSapCollection,
  getCollectionsByTap,
  ruleOf86YieldLiters,
} from "../src/index.ts";

describe("maple-tap public API", () => {
  it("createStore returns empty collections and boilSessions arrays", () => {
    const store = createStore();
    expect(store.collections).toEqual([]);
    expect(store.boilSessions).toEqual([]);
  });

  it("addSapCollection appends collection with auto-generated unique id", () => {
    let store = createStore();
    store = addSapCollection(store, {
      date: "2024-03-15",
      tapId: "tap-1",
      volumeLiters: 10,
      brix: 2.5,
    });
    store = addSapCollection(store, {
      date: "2024-03-16",
      tapId: "tap-2",
      volumeLiters: 20,
      brix: 2.0,
    });

    expect(store.collections).toHaveLength(2);
    expect(store.collections[0].id).toBeDefined();
    expect(typeof store.collections[0].id).toBe("string");
    expect(store.collections[0].id.length).toBeGreaterThan(0);
    expect(store.collections[0].id).not.toBe(store.collections[1].id);
    expect(store.collections[0].tapId).toBe("tap-1");
    expect(store.collections[1].tapId).toBe("tap-2");
  });

  it("ruleOf86YieldLiters returns correct theoretical yield for known Brix and volume values", () => {
    const yieldLiters = ruleOf86YieldLiters(100, 2.0);
    expect(yieldLiters).toBeCloseTo(3.0303030303030303, 10);
  });

  it("addSapCollection throws RangeError for invalid brix values", () => {
    const store = createStore();
    const invalidCollection = {
      date: "2024-03-15",
      tapId: "tap-1",
      volumeLiters: 10,
      brix: -1,
    };
    expect(() => addSapCollection(store, invalidCollection)).toThrow(RangeError);
  });

  it("getCollectionsByTap filters collections by tap identifier", () => {
    let store = createStore();
    store = addSapCollection(store, {
      date: "2024-03-15",
      tapId: "tap-a",
      volumeLiters: 10,
      brix: 2.0,
    });
    store = addSapCollection(store, {
      date: "2024-03-15",
      tapId: "tap-b",
      volumeLiters: 20,
      brix: 2.5,
    });
    store = addSapCollection(store, {
      date: "2024-03-16",
      tapId: "tap-a",
      volumeLiters: 15,
      brix: 2.2,
    });

    const tapACollections = getCollectionsByTap(store, "tap-a");
    expect(tapACollections).toHaveLength(2);
    expect(tapACollections.every((c) => c.tapId === "tap-a")).toBe(true);
  });
});