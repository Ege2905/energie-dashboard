import { expect, it } from "vitest";
import { BREIT } from "./bodenszene.ts";
import { ohnePlatz } from "./pruefung.ts";

it("findet am Rechner in jeder Hauptstadt Platz für jede Stromquelle", () => {
  expect(ohnePlatz(BREIT)).toEqual([]);
}, 60_000);
