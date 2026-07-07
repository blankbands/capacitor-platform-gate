/**
 * Framework-agnostic platform detection.
 *
 * Deliberately does not import `@capacitor/core`. Capacitor's native runtime
 * injects a `window.Capacitor` bridge object into the WebView before any of
 * your JS runs, and that's the same object `@capacitor/core` itself reads
 * from internally. Reading it directly here means this package has zero
 * runtime dependencies and never throws in projects that don't have
 * `@capacitor/core` installed at all (a plain web app, for instance) — the
 * detection functions simply report "web" in that case.
 */

export type Platform = "ios" | "android" | "web";

interface CapacitorBridge {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
}

interface WindowWithCapacitor {
  Capacitor?: CapacitorBridge;
}

function getBridge(): CapacitorBridge | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as WindowWithCapacitor).Capacitor;
}

/**
 * True when running inside a Capacitor native shell (iOS or Android),
 * false on the web — including when a Capacitor app's WebView is pointed at
 * a remote `server.url` (see the README's "remote server.url" caveat): the
 * bridge object is still injected by the native runtime in that mode, so
 * this keeps working the same way.
 */
export function isNativeApp(): boolean {
  return getBridge()?.isNativePlatform?.() ?? false;
}

/** Resolved platform: `'ios'`, `'android'`, or `'web'` (the SSR-safe default). */
export function getPlatform(): Platform {
  const reported = getBridge()?.getPlatform?.();
  if (reported === "ios" || reported === "android") return reported;
  return "web";
}

/** True only inside the native iOS shell. */
export function isIOS(): boolean {
  return isNativeApp() && getPlatform() === "ios";
}

/** True only inside the native Android shell. */
export function isAndroid(): boolean {
  return isNativeApp() && getPlatform() === "android";
}

/** True whenever {@link isNativeApp} is false — a plain browser tab. */
export function isWeb(): boolean {
  return !isNativeApp();
}
