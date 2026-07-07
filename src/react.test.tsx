import { act, render, renderHook, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PlatformGate, usePlatform } from "./react.js";

type CapacitorGlobal = typeof window & {
  Capacitor?: { isNativePlatform?: () => boolean; getPlatform?: () => string };
};

function setBridge(bridge?: { isNativePlatform?: () => boolean; getPlatform?: () => string }) {
  (window as CapacitorGlobal).Capacitor = bridge;
}

afterEach(() => {
  setBridge(undefined);
});

describe("usePlatform", () => {
  it("resolves to web when no bridge is present", async () => {
    const { result } = renderHook(() => usePlatform());

    await act(async () => {});

    expect(result.current).toMatchObject({
      platform: "web",
      isNative: false,
      isWeb: true,
      isReady: true,
    });
  });

  it("resolves to ios after mount when the bridge reports ios", async () => {
    setBridge({ isNativePlatform: () => true, getPlatform: () => "ios" });

    const { result } = renderHook(() => usePlatform());

    await act(async () => {});

    expect(result.current).toMatchObject({
      platform: "ios",
      isNative: true,
      isIOS: true,
      isReady: true,
    });
  });
});

describe("PlatformGate", () => {
  it("renders the ios branch on a native iOS platform", async () => {
    setBridge({ isNativePlatform: () => true, getPlatform: () => "ios" });

    render(
      <PlatformGate
        ios={<span>ios content</span>}
        android={<span>android content</span>}
        web={<span>web content</span>}
      />,
    );

    await act(async () => {});

    expect(screen.getByText("ios content")).toBeDefined();
    expect(screen.queryByText("web content")).toBeNull();
  });

  it("renders the native branch when only native is provided on android", async () => {
    setBridge({ isNativePlatform: () => true, getPlatform: () => "android" });

    render(<PlatformGate native={<span>native content</span>} web={<span>web content</span>} />);

    await act(async () => {});

    expect(screen.getByText("native content")).toBeDefined();
  });

  it("renders the web branch on plain web", async () => {
    render(<PlatformGate native={<span>native content</span>} web={<span>web content</span>} />);

    await act(async () => {});

    expect(screen.getByText("web content")).toBeDefined();
  });

  it("falls back to children when no branch matches", async () => {
    render(
      <PlatformGate native={<span>native content</span>}>
        <span>fallback content</span>
      </PlatformGate>,
    );

    await act(async () => {});

    expect(screen.getByText("fallback content")).toBeDefined();
  });
});
