import { afterEach, describe, expect, it } from "vitest";
import { getPlatform, isAndroid, isIOS, isNativeApp, isWeb } from "./core.js";

type CapacitorGlobal = typeof window & {
  Capacitor?: { isNativePlatform?: () => boolean; getPlatform?: () => string };
};

function setBridge(bridge?: { isNativePlatform?: () => boolean; getPlatform?: () => string }) {
  (window as CapacitorGlobal).Capacitor = bridge;
}

afterEach(() => {
  setBridge(undefined);
});

describe("no Capacitor bridge present (plain web app)", () => {
  it("reports web for every check", () => {
    expect(isNativeApp()).toBe(false);
    expect(isWeb()).toBe(true);
    expect(isIOS()).toBe(false);
    expect(isAndroid()).toBe(false);
    expect(getPlatform()).toBe("web");
  });
});

describe("Capacitor bridge present on iOS", () => {
  it("reports native + ios", () => {
    setBridge({ isNativePlatform: () => true, getPlatform: () => "ios" });

    expect(isNativeApp()).toBe(true);
    expect(isWeb()).toBe(false);
    expect(isIOS()).toBe(true);
    expect(isAndroid()).toBe(false);
    expect(getPlatform()).toBe("ios");
  });
});

describe("Capacitor bridge present on Android", () => {
  it("reports native + android", () => {
    setBridge({ isNativePlatform: () => true, getPlatform: () => "android" });

    expect(isNativeApp()).toBe(true);
    expect(isWeb()).toBe(false);
    expect(isIOS()).toBe(false);
    expect(isAndroid()).toBe(true);
    expect(getPlatform()).toBe("android");
  });
});

describe("Capacitor bridge present but running in its own web platform mode", () => {
  it("reports web even though the bridge object exists", () => {
    // @capacitor/core reports platform 'web' with isNativePlatform() false
    // when a Capacitor project is opened in a regular browser tab.
    setBridge({ isNativePlatform: () => false, getPlatform: () => "web" });

    expect(isNativeApp()).toBe(false);
    expect(isWeb()).toBe(true);
    expect(isIOS()).toBe(false);
    expect(isAndroid()).toBe(false);
    expect(getPlatform()).toBe("web");
  });
});

describe("malformed bridge (partial implementation)", () => {
  it("falls back safely when getPlatform is missing", () => {
    setBridge({ isNativePlatform: () => true });

    expect(isNativeApp()).toBe(true);
    expect(getPlatform()).toBe("web");
    expect(isIOS()).toBe(false);
    expect(isAndroid()).toBe(false);
  });
});
