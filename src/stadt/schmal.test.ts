import { expect, it } from "vitest";
import { SCHMAL } from "./bodenszene.ts";
import { ohnePlatz } from "./pruefung.ts";

it("findet am Handy in jeder Hauptstadt Platz für jede Stromquelle", () => {
  expect(ohnePlatz(SCHMAL)).toEqual([]);
}, 60_000);
