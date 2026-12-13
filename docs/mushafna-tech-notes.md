# Mushafna tech setup — notes reused for Dabr

_Source: "Mushafna tech setup — notes for Dabr" (from the Mushafna project chat, 12 Dec 2026; read from branch `claude/project-thread-cjp02b`, app v1.6.2). Saved here as a reference for building Dabr. Section 0 is Dabr-specific; sections 1–7 summarize the Mushafna notes._

---

## 0. What this means for Dabr (assistant's notes, 2026-12-12)

**Reuse as-is**
- Expo SDK 58 / React Native 0.88 / React 19 / TypeScript strict, **Expo Router** (file-based), **dev build** (not Expo Go).
- **Thin screens, logic in plain TS modules with Jest tests** — matches Dabr's basket engine (decision 46).
- **Own UI kit, no UI library**, own typed `strings.ts` for Arabic/English (with Arabic plural helper).
- **RTL approach from day 1:** force native LTR with the `withLeftToRight` plugin, set `direction` per screen root, test on an Arabic-language phone and Android with Bold font + large text. Arabic line height ≥1.7×, `overflow: 'visible'` on Arabic text, `writingDirection` on mixed Arabic/English text (product names will mix constantly in Dabr).
- **https links (universal links / App Links), not custom schemes** — custom-scheme links aren't clickable in WhatsApp. Directly relevant to Dabr's shared list pages (decision 30).
- Supabase client setup (PKCE, AsyncStorage, foreground-only refresh, crypto polyfill), Apple + **native Google sign-in from the start**, `signOut({ scope: 'local' })`, Site URL set to the real domain immediately.
- RLS written fast from the start (`(select auth.uid())`, index filtered columns).
- EAS config (`appVersionSource: remote`, `autoIncrement`), `usesNonExemptEncryption: false`, store text in `store.config.json`.
- Problem reports to a Supabase table early (named in the privacy policy).
- Keep `main` current: merge each release and tag it.

**Different for Dabr**
- **Dabr needs server-side code; Mushafna has none.** Mushafna's server logic is all Postgres (RLS + RPC). Dabr runs price collectors, the basket engine, and the AI layer, and **the AI provider's API key must never be in the app**. So Dabr needs Supabase Edge Functions and/or a separate backend service for collectors and scheduled jobs. To decide when building.
- **Sign-in may not be needed at launch** for Dabr's core use (onboarding is location only, decision 29). Memory across devices and repeat lists need an account eventually; anonymous sessions could work first. To decide.
- Numbers: Mushafna uses Western digits in the UI. Dabr shows lots of prices; decide Western vs Arabic-Indic digits for Arabic users (input must accept both, like Mushafna's `parseNumber`).

**Plan for early**
- **Google Play personal account rule:** closed test with 12 testers for 14 days before production. Fits the soft-launch plan, but needs to be scheduled (especially if timing launch before Ramadan, decision 43).
- **Seller name:** an Individual Apple account shows the legal name; an **Organization account (company + D-U-N-S)** is needed to show a company name.
- **Supabase Pro** (backups) before launch; plan Expo build credits.
- Google OAuth consent screen published early; ask for a higher token limit before a launch spike.

---

## 1. Expo SDK and navigation
- Expo SDK 58 (`expo ~58.0.21`), React Native 0.88.1, React 19.3.0, TypeScript ~6.0.3 (strict).
- Expo Router ~58.0.28, routes in `src/app`, entry `"main": "expo-router/entry"`. Stack + `(tabs)` group; no separate React Navigation setup.
- Development build (`expo-dev-client`), not Expo Go, because of native modules.

## 2. Folder structure
```
app.json eas.json store.config.json
locales/ar.json, en.json      # native app name + permission text per language
plugins/                      # own Expo config plugins
assets/
src/
  app/        # Expo Router screens
  backend/    # config.ts, supabase.ts, sync, diagnostics
  state/      # React Context providers; storage.ts (AsyncStorage JSON)
  i18n/       # strings.ts: typed Arabic + English copy
  ui/         # own component kit (kit.tsx, theme.ts, icons.tsx, sheets)
  tracking/   # pure TS engine, unit tested
  <feature modules>/
supabase/migrations/0001..0007.sql   # schema, RLS, RPC
supabase/tests/                      # SQL tests on local Postgres
scripts/ site/ docs/
```
Rule that worked: screens stay thin; logic in plain TS modules with Jest tests (`jest-expo`).

## 3. Main libraries
| Area | Choice | Why |
|---|---|---|
| UI | No UI library; own `ui/kit.tsx` + `theme.ts` | Full control of Arabic layout; no RTL fights |
| State | React Context providers | Small app; no Redux/Zustand |
| Forms | Plain TextInput | Few inputs |
| Storage | AsyncStorage 2.2.0 (+ JSON helpers), expo-filesystem | Simple; per-account keys |
| i18n | Own typed `strings.ts`, no i18next | Type-safe keys; Arabic plural helper `arCount` |
| Icons | Hand-drawn react-native-svg 15.16.0 | Few icons, exact style |
| Fonts | IBM Plex Sans Arabic (Arabic UI), Instrument Sans (English UI) | Loaded with `useFonts` before first screen |
| Backend | @supabase/supabase-js ^2.118.0 + react-native-url-polyfill | |
| Sign-in | expo-apple-authentication ~58.0.2, @react-native-google-signin/google-signin ^17.0.0, expo-web-browser (fallback) | |
| Other | expo-audio, expo-notifications (local only), expo-crypto, expo-splash-screen | |

## 4. Arabic and right-to-left
- **Don't use native RTL (`I18nManager`).** Native layout forced LTR on every phone; each screen root sets `direction: rtl ? 'rtl' : 'ltr'`. Parts that must stay LTR set it themselves. Switches language instantly, no restart.
- One UI font per language; Arabic min line height 1.7× (English 1.35×) so diacritics aren't cut.
- `writingDirection` on Text where Arabic and Latin mix.
- Western digits in UI; input accepts both (`parseNumber`).
- App name per language via `locales/ar.json`.

**Problems and fixes**
1. Adding `locales/ar.json` made iOS switch RN to RTL on Arabic phones (Android always does) → whole app mirrored, pager blank. Fix: `plugins/withLeftToRight.js`:
   - iOS `AppDelegate.swift`, first line of `didFinishLaunchingWithOptions`: `UserDefaults.standard.set(false, forKey: "RCTI18nUtil_allowRTL")`
   - Android `MainApplication.kt`, after `super.onCreate()`: `I18nUtil.instance.allowRTL(this, false)`
2. Android "Bold font" setting cut off labels → `plugins/withNoBoldAdjust.js` sets `fontWeightAdjustment = 0` in `MainActivity.attachBaseContext`.
3. Android clipped Arabic letters at edges (Text `overflow: hidden` default) → `overflow: 'visible'` on Arabic text.
4. Android drew `color: 'transparent'` text black → use opacity.
5. Horizontal FlatList pager lost pages in RTL → paging ScrollView mounting only ±2 pages; never pass a changing `contentOffset` prop.

## 5. Supabase
```ts
import 'react-native-url-polyfill/auto';
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true,
          detectSessionInUrl: false, flowType: 'pkce' },
});
AppState.addEventListener('change', (s) =>
  s === 'active' ? supabase.auth.startAutoRefresh() : supabase.auth.stopAutoRefresh());
```
- PKCE needs Web Crypto: polyfill `crypto.getRandomValues` and `crypto.subtle.digest` from expo-crypto.
- Env: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Only the public anon key in the app; security via RLS. Service-role key and DB password never in the repo.
- No Edge Functions: server logic = RLS + RPC functions, private schema for helpers, Realtime for live updates, numbered SQL migrations.
- **Apple sign-in:** native sheet → `signInWithIdToken({ provider: 'apple', token, nonce: rawNonce })` with SHA-256-hashed nonce; Client IDs = bundle id (+ `host.exp.Exponent` for Expo Go). Name only given on first sign-in — save it then.
- **Google sign-in (native on iOS):**
  1. Google Cloud OAuth consent screen: External, basic scopes, home page + privacy URLs, **Publish app**.
  2. Web OAuth client (redirect `https://<ref>.supabase.co/auth/v1/callback`); id + secret into Supabase → Auth → Google.
  3. iOS OAuth client for the bundle id.
  4. Supabase Google Client IDs = `<web id>,<ios id>`; **Skip nonce checks ON**.
  5. app.json plugin: `["@react-native-google-signin/google-signin", { "iosUrlScheme": "com.googleusercontent.apps.<IOS_CLIENT_ID_PREFIX>" }]`
  6. `GoogleSignin.configure({ iosClientId, webClientId }); const res = await GoogleSignin.signIn(); await supabase.auth.signInWithIdToken({ provider: 'google', token: res.data.idToken });`
  7. Android uses web flow (`signInWithOAuth` + `WebBrowser.openAuthSessionAsync` + `exchangeCodeForSession`); native Android needs an Android OAuth client with the Play App Signing SHA-1.
  8. Supabase URL Configuration: Redirect URLs `<scheme>://**`, `exp://**`, `exps://**`; Site URL = real website.
- Sign-out: `signOut({ scope: 'local' })` (default `global` signs out every device).

## 6. Build and release
```json
{
  "cli": { "version": ">= 16.0.0", "appVersionSource": "remote" },
  "build": {
    "development": { "developmentClient": true, "distribution": "internal", "ios": { "resourceClass": "m-medium" } },
    "preview": { "distribution": "internal", "android": { "buildType": "apk" } },
    "production": { "autoIncrement": true, "android": { "buildType": "app-bundle" } },
    "simulator": { "extends": "development", "ios": { "simulator": true } }
  },
  "submit": { "production": {
    "ios": { "ascAppId": "<APP_STORE_CONNECT_APP_ID>" },
    "android": { "track": "internal", "releaseStatus": "draft" } } }
}
```
- EAS counts build numbers; only bump `version` in app.json. Store text in `store.config.json`, pushed with `eas metadata:push`.
- app.json: iOS `usesNonExemptEncryption: false` (skips export question), `associatedDomains` for universal links, `supportsTablet: true` means iPad screenshots required; Android `intentFilters` with `autoVerify` for https links, `blockedPermissions`, `predictiveBackGestureEnabled: false`; `locales` for ar/en.
- Own config plugins: `withLeftToRight`, `withNoBoldAdjust`, `withKeepRules` (R8 keep rules), `withLocalNotificationsOnly`.
- **No store rejections.** What broke instead: app size over 200 MB (Play asset pack fix); Android crash after splash from R8 removing a class (keep rules); App Store Connect rejects emoji in release notes; Google Play personal accounts need a 12-tester, 14-day closed test, ID + address check, 9:16 screenshots, a public delete-account web page; EAS iOS pod install sometimes hit GitHub rate limits (retry or set `GITHUB_TOKEN`).

## 7. Lessons for a new project
1. Keep `main` current; merge each release and tag it.
2. Decide RTL on day 1 (plugin + per-screen direction); test on an Arabic-language phone and Android with Bold font + large text.
3. Publish the Google OAuth consent screen early; request a higher daily token limit before a launch spike.
4. Native Google sign-in from the start.
5. Set Supabase Site URL to the real site immediately.
6. Fast RLS from the start: `(select auth.uid())`, index filtered columns; Auth DB connections as a percentage.
7. `signOut({ scope: 'local' })`.
8. Watch app size early.
9. Avoid FlatList for heavy horizontal pagers.
10. Add problem reports early (`app_issues` table), named in the privacy policy.
11. Dev build, not Expo Go + tunnel.
12. Plan Expo build credits.
13. One studio support email; Organization Apple account (company + D-U-N-S) for a company seller name.
14. Supabase Free has no backups; move to Pro before a launch push.
