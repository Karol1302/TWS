import { describe, expect, it } from "vitest";
import { fixPolishOrphans } from "./text";

describe("fixPolishOrphans", () => {
  it("binds single-letter Polish conjunctions and prepositions with nbsp", () => {
    expect(fixPolishOrphans("Tradycja w siodle i na szlaku")).toBe(
      "Tradycja w\u00A0siodle i\u00A0na szlaku",
    );
  });

  it("handles consecutive single-letter words and uppercase letters", () => {
    expect(fixPolishOrphans("A w domu o świcie z uśmiechem U nas")).toBe(
      "A\u00A0w\u00A0domu o\u00A0świcie z\u00A0uśmiechem U\u00A0nas",
    );
  });

  it("does not alter longer words or words ending with those letters", () => {
    expect(fixPolishOrphans("Na szlaku do Andrychowa")).toBe("Na szlaku do Andrychowa");
  });
});
