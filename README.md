# capacitor-platform-gate

[![CI](https://github.com/blankbands/capacitor-platform-gate/actions/workflows/ci.yml/badge.svg)](https://github.com/blankbands/capacitor-platform-gate/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/capacitor-platform-gate.svg)](https://www.npmjs.com/package/capacitor-platform-gate)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

Tiny, zero-dependency utilities and React components for cleanly branching
UI and logic between [Capacitor](https://capacitorjs.com) native apps and
the web — no user-agent sniffing, no hard dependency on `@capacitor/core`.

## Features

- **Zero runtime dependencies.** Reads the `window.Capacitor` bridge object
  directly instead of importing `@capacitor/core`.
- **`getPlatform()`, `isNativeApp()`, `isIOS()`, `isAndroid()`, `isWeb()`** —
  simple framework-agnostic functions.
- **`usePlatform()`** React hook — SSR-safe, resolves after mount.
- **`<PlatformGate>`** component for declaratively rendering different UI
  per platform.
- **Fully typed**, with a separate `/react` subpath so non-React consumers
  never pull in React types or code.
- Handles the "Capacitor shell loading a remote URL" case correctly (see
  below).

## Quick start

```bash
npm install capacitor-platform-gate
```

```ts
import { isNativeApp, getPlatform } from "capacitor-platform-gate";

if (isNativeApp()) {
  console.log(`Running natively on ${getPlatform()}`);
}
```

```tsx
import { usePlatform, PlatformGate } from "capacitor-platform-gate/react";

function SubscribeButton() {
  const { isNative } = usePlatform();
  return isNative ? <p>Manage your subscription in the app store.</p> : <StripeCheckoutButton />;
}

function App() {
  return (
    <PlatformGate
      ios={<AppStoreSubscribeNotice />}
      android={<PlayStoreSubscribeNotice />}
      web={<StripeCheckoutButton />}
    />
  );
}
```

## Configuration

This package takes no configuration and needs no environment variables —
it's a pure client-side detection library.

| Export                 | Entry point                        | Description                                              |
| ----------------------- | ----------------------------------- | ---------------------------------------------------------- |
| `getPlatform()`         | `capacitor-platform-gate`           | Returns `'ios'`, `'android'`, or `'web'`                    |
| `isNativeApp()`         | `capacitor-platform-gate`           | `true` inside any native Capacitor shell                    |
| `isIOS()` / `isAndroid()` | `capacitor-platform-gate`         | Platform-specific checks                                    |
| `isWeb()`               | `capacitor-platform-gate`           | `true` outside a native shell                               |
| `usePlatform()`         | `capacitor-platform-gate/react`     | React hook version, SSR-safe, adds `isReady`                |
| `<PlatformGate>`        | `capacitor-platform-gate/react`     | Declarative per-platform rendering component                |

## Usage examples

### Gating a route to app-only content

```tsx
import { PlatformGate } from "capacitor-platform-gate/react";

function AccountSettingsPage() {
  return (
    <PlatformGate
      native={<PushNotificationPreferences />}
      web={<p>Push notifications are managed from the mobile app.</p>}
    />
  );
}
```

### Hiding payment UI on native (a common App Store guideline pattern)

App marketplace guidelines commonly require digital-goods purchases made
from inside the app to go through the platform's own in-app purchase
system rather than an external payment flow. A common pattern is to hide
your web payment UI entirely on native and direct users to manage billing
through the app store instead:

```tsx
import { usePlatform } from "capacitor-platform-gate/react";

function UpgradeButton() {
  const { isNative } = usePlatform();
  if (isNative) return <p>Upgrade from your account settings in the app store.</p>;
  return <CheckoutButton />;
}
```

## The `server.url` caveat

Capacitor apps can be configured to load a remote URL (via `server.url` in
`capacitor.config`) instead of bundling the web app locally. Detection
still works correctly in that mode: the native runtime injects
`window.Capacitor` into the WebView regardless of where the page's HTML
comes from, so `isNativeApp()` and friends behave identically whether your
app is bundled or loaded remotely. The one case this package **can't**
detect is a plain WebView that isn't using the Capacitor bridge at all
(e.g., an old Cordova app, or a bare `WKWebView`/`android.webkit.WebView`
with no Capacitor runtime) — there, `window.Capacitor` genuinely doesn't
exist, and every function here correctly reports `'web'`.

## Why not just check the user agent?

User-agent sniffing is fragile and increasingly unreliable:

- Many mobile browsers and in-app browsers share user-agent substrings
  with native WebViews, producing false positives.
- User agents are trivially spoofable and frequently frozen/truncated by
  browsers and privacy tools (user-agent reduction), so patterns that
  worked yesterday quietly stop matching.
- It tells you about the *browser engine*, not whether you're actually
  running inside your Capacitor app's native shell — a Capacitor app and a
  regular mobile browser can report near-identical user agents.

Reading `window.Capacitor.isNativePlatform()` instead asks the actual
runtime the question you care about, and it's the same source of truth
`@capacitor/core` itself uses internally.

## FAQ / Troubleshooting

**Do I need to install `@capacitor/core`?**
No. It's listed as an optional peer dependency purely so package managers
don't warn about a version mismatch if you do have it installed — this
package never imports it.

**`usePlatform()` returns `web` even in my native app — why?**
Check that you're not reading the value during the very first render; it's
only accurate after mount (`isReady: true`). If you need the value before
paint to avoid a flash, gate on `isReady` and render a loading state (or
nothing) until it flips.

**Does this work with Capacitor's Node/Electron target?**
This package only distinguishes `ios` / `android` / `web`, matching
`Capacitor.getPlatform()`'s own return type. Anything else the bridge
reports falls back to `'web'`.

**TypeScript can't find the `/react` subpath types.**
Make sure your `tsconfig.json` uses `"moduleResolution": "Bundler"` or
`"NodeNext"` — older `"node"` resolution doesn't understand `exports` map
subpaths.

## License

[MIT](./LICENSE)
