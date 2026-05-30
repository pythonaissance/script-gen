import { describe, expect, it } from "vitest";
import {
  domainsForLevel,
  functionsForLevel,
  assertLevelCompatibility,
  LevelCompatibilityError,
} from "../src/domains.js";

describe("domain/function level gating", () => {
  it("A1 excludes B1+ domains", () => {
    const d = domainsForLevel("A1");
    expect(d).toContain("supermarket");
    expect(d).toContain("restaurant");
    expect(d).not.toContain("apartment");
    expect(d).not.toContain("immigration_office");
  });

  it("B2 includes immigration_office", () => {
    expect(domainsForLevel("B2")).toContain("immigration_office");
  });

  it("A1 excludes B1+ functions", () => {
    const f = functionsForLevel("A1");
    expect(f).toContain("buying");
    expect(f).not.toContain("explaining_problem");
    expect(f).not.toContain("complaining");
  });

  it("A2 adds asking_for_help but not explaining_problem", () => {
    const f = functionsForLevel("A2");
    expect(f).toContain("asking_for_help");
    expect(f).not.toContain("explaining_problem");
  });

  it("assertLevelCompatibility throws for too-advanced domain", () => {
    expect(() =>
      assertLevelCompatibility("A1", "immigration_office", ["buying"]),
    ).toThrow(LevelCompatibilityError);
  });

  it("assertLevelCompatibility throws for too-advanced function", () => {
    expect(() =>
      assertLevelCompatibility("A1", "supermarket", ["explaining_problem"]),
    ).toThrow(LevelCompatibilityError);
  });

  it("assertLevelCompatibility passes for valid combos", () => {
    expect(() =>
      assertLevelCompatibility("A1", "supermarket", ["buying", "asking_price"]),
    ).not.toThrow();
    expect(() =>
      assertLevelCompatibility("B1", "apartment", ["explaining_problem"]),
    ).not.toThrow();
  });
});
