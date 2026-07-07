import { useEffect, useState, type ReactNode } from "react";
import { getPlatform, isNativeApp, type Platform } from "./core.js";

export interface PlatformState {
  /** Resolved platform. Always `'web'` until `isReady` flips to `true`. */
  platform: Platform;
  isNative: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  isWeb: boolean;
  /**
   * `false` during server-side rendering and the first client render (the
   * Capacitor bridge is a `window` global, so it can't be read until after
   * mount). Gate any behavior that must never flash the wrong UI on this
   * instead of on `platform` alone.
   */
  isReady: boolean;
}

const SSR_STATE: PlatformState = {
  platform: "web",
  isNative: false,
  isIOS: false,
  isAndroid: false,
  isWeb: true,
  isReady: false,
};

function resolveState(): PlatformState {
  const platform = getPlatform();
  const isNative = isNativeApp();
  return {
    platform,
    isNative,
    isIOS: isNative && platform === "ios",
    isAndroid: isNative && platform === "android",
    isWeb: !isNative,
    isReady: true,
  };
}

/**
 * React hook for the current platform. SSR-safe: returns the `web` default
 * with `isReady: false` on the server and during the first client render,
 * then resolves the real platform in a `useEffect` after mount.
 */
export function usePlatform(): PlatformState {
  const [state, setState] = useState<PlatformState>(SSR_STATE);

  useEffect(() => {
    setState(resolveState());
  }, []);

  return state;
}

export interface PlatformGateProps {
  /** Rendered on any native platform (iOS or Android) unless a more specific prop matches. */
  native?: ReactNode;
  /** Rendered on the web, and as the SSR/pre-mount fallback. */
  web?: ReactNode;
  /** Rendered specifically on iOS. Takes priority over `native`. */
  ios?: ReactNode;
  /** Rendered specifically on Android. Takes priority over `native`. */
  android?: ReactNode;
  /** Fallback used when no prop matches the resolved platform. */
  children?: ReactNode;
}

/**
 * Declaratively renders different children depending on platform.
 *
 * Precedence: `ios`/`android` > `native` > `web` > `children`. Before mount
 * (and during SSR) it always renders as if on the web, so there's no
 * hydration mismatch — the native-only branch only appears after the
 * platform is confirmed client-side.
 *
 * @example
 * ```tsx
 * <PlatformGate native={<AppStorePaymentNotice />} web={<CheckoutButton />} />
 * ```
 */
export function PlatformGate({
  native,
  web,
  ios,
  android,
  children,
}: PlatformGateProps): ReactNode {
  const state = usePlatform();

  if (!state.isReady) {
    return web ?? children ?? null;
  }

  if (state.isIOS && ios !== undefined) return ios;
  if (state.isAndroid && android !== undefined) return android;
  if (state.isNative && native !== undefined) return native;
  if (state.isWeb && web !== undefined) return web;
  return children ?? null;
}
