# Loop on NitroUI

Loop is the KeepSnappy Reference app ported to NitroUI 0.3.0 for iOS. It has a seeded feed, post details, profiles, search, chats and settings. The fixture data and media live in the app, so you can explore it offline.

## Run on an iOS simulator

With Bun, Node.js 24.8 or later, Xcode and a booted iOS simulator installed, run the following from the project root.

```sh
bun install --frozen-lockfile
bun run typecheck
bun run nitro-ui ios --device "<booted simulator UDID>" --release
```

With the app installed, run the tab navigation smoke flow using `maestro test .maestro/tabs.yaml`.

## KeepSnappy

[keepsnappy.yml](keepsnappy.yml) selects the iOS simulator and the [Maestro flow](.maestro/tabs.yaml) for the published KeepSnappy CLI. The published React Native SDK supports Expo and Metro. A published NitroUI integration is still needed to capture named React render times from this checkout.

[The NitroUI opt-in patch](patches/nitro-ui-renderer@0.3.0.patch) lets a profiling client register its DevTools hook during an active Release capture.

An instrumented build ran the full 37-step Loop journey. KeepSnappy raised no false alarm in the unchanged A/A control. Its three runs returned **No change**, with 27 of 30 places judged. [Release A/A verdict](https://keepsnappy.com/s/nsf3t33cOCfWVron7nDjVQ)

The chat loading change in [PR #1](https://github.com/KeepSnappy/nitroui-showcase/pull/1) received **Worse** on the first tap to open a conversation. During a background fetch, the changed screen removes its message list and mounts it again. The unchanged build mounted 50 message bubbles per run. The changed build mounted 319 in each of three runs. [Release verdict](https://keepsnappy.com/s/PeNVRTLSB9ALFLoR8u97QQ)

The two other examples received **No change**. [Comment text](https://github.com/KeepSnappy/nitroui-showcase/pull/2) · [Profile tabs](https://github.com/KeepSnappy/nitroui-showcase/pull/3)

## License

The app and fixtures use the [MIT license](LICENSE). The iOS scaffold and renderer patch are based on [NitroUI by Margelo](https://github.com/margelo/nitro-ui). Its [MIT notice](licenses/NitroUI-MIT.txt) is included.
