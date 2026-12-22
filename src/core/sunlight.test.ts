import { expect, it } from "vitest";
import { sunlight } from "./sunlight";

it("projects matching panes from both windows in the same direction", () => {
  for (const center of [304, 974]) {
    expect(sunlight(center - 16 + 35, 372)).toBe(true);
    expect(sunlight(center + 35, 372)).toBe(false);
    expect(sunlight(center - 48 + 52, 408)).toBe(true);
    expect(sunlight(center + 52, 408)).toBe(false);
    expect(sunlight(center, 290)).toBe(false);
  }
});
it("blocks the right patch at the display and its cast shadow", () => {
  expect(sunlight(387, 372)).toBe(true);
  expect(sunlight(1057, 372)).toBe(false);
  expect(sunlight(403, 408)).toBe(true);
  expect(sunlight(1073, 408)).toBe(false);
});
