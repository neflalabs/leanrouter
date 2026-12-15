import { afterEach, describe, expect, it, vi } from "vitest";

describe("shared one-second clock", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("uses one interval for all subscribers and stops when the last unsubscribes", async () => {
    const ticks = [];
    const setIntervalSpy = vi.fn((fn) => { ticks.push(fn); return 1; });
    const clearIntervalSpy = vi.fn();
    vi.stubGlobal("setInterval", setIntervalSpy);
    vi.stubGlobal("clearInterval", clearIntervalSpy);

    const { subscribeClock } = await import("../../src/shared/utils/clock.js");
    const a = vi.fn(), b = vi.fn(), c = vi.fn();
    const ua = subscribeClock(a);
    const ub = subscribeClock(b);
    const uc = subscribeClock(c);

    expect(setIntervalSpy).toHaveBeenCalledTimes(1);
    ticks[0]();
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(1);
    expect(c).toHaveBeenCalledTimes(1);

    ua(); ub(); uc();
    expect(clearIntervalSpy).toHaveBeenCalledTimes(1);
  });
});
