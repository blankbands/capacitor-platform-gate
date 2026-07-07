// @vitest-environment node
import { describe, expect, it } from "vitest";
import { getPlatform, isAndroid, isIOS, isNativeApp, isWeb } from "./core.js";

describe("no window (server-side rendering)", () => {
  it("never throws and reports the web defaults", () => {
    expect(typeof window).toBe("undefined");

    expect(() => isNativeApp()).not.toThrow();
    expect(isNativeApp()).toBe(false);
    expect(isWeb()).toBe(true);
    expect(isIOS()).toBe(false);
    expect(isAndroid()).toBe(false);
    expect(getPlatform()).toBe("web");
  });
});
