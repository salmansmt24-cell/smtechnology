# LaunchDeck

A responsive personal web-app launcher built with Next.js and prepared for an Android Capacitor shell.

## Current starter features
- Add and organize web apps by category
- Search and filter saved apps
- Open an app in an embedded preview where the target website permits framing
- Open blocked sites in a separate browser tab
- Local browser storage for the first prototype
- PWA manifest and Capacitor Android configuration

## Important limitation
A website can prevent iframe embedding using CSP `frame-ancestors` or `X-Frame-Options`. LaunchDeck cannot bypass those protections. Use the external-open action for such sites. Only add apps and content you are authorized to access.

## Web
- Node.js 20+
- `npm install`
- `npm run dev`

## Android packaging (after the web app URL is deployed)
1. Set `server.url` in `capacitor.config.ts` to the real Vercel production URL.
2. Run `npm install`.
3. Run `npx cap add android` once.
4. Run `npx cap sync android`.
5. Run `npx cap open android` and build a signed APK in Android Studio.

The current prototype stores apps locally in the browser. Shared accounts, database sync, and admin roles are planned for the next backend phase.
