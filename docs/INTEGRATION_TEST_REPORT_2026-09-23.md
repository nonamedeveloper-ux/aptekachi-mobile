# Aptekachi integration test report — 2026-09-23

## Scope

This report covers the Expo 57 mobile app in `C:\WorkDisk\secret\aptekachi`, the backend in `C:\WorkDisk\secret\aptekachi_v0`, and the API connection layer. Existing visual design was not changed.

## Passed

| Area | Check | Result |
|---|---|---|
| Mobile | `npm.cmd run typecheck` | PASS |
| Mobile API | Axios instance with JWT request interceptor | PASS (static/typechecked) |
| Mobile API | 401 access-token refresh and request retry path | PASS (static/typechecked) |
| Mobile auth | Login/register request mapping to `/api/v1/auth` | PASS (static/typechecked) |
| Mobile auth | Persisted token and `/auth/me` hydration | PASS (static/typechecked) |
| Mobile auth | Logout and refresh-token cleanup | PASS (static/typechecked) |
| Notifications | `node --test scripts/notifications.test.mjs` | PASS — 10 tests |
| UI validation | `node --experimental-strip-types --test scripts/design-validation.test.mjs` | PASS — 5 tests |
| Expo native bundle | Previous Android export completed; current web export did not emit metadata in this environment | NOT VERIFIED |
| Core Service | `npm.cmd run build` | PASS — TypeScript and Prisma Client generated |
| OCR Service | `npm.cmd run build` | PASS after enabling `skipLibCheck` for an upstream declaration issue |

## API connection implemented

- `src/api/client.ts` creates the Axios instance.
- `EXPO_PUBLIC_API_URL` is supported.
- Android emulator default is `http://10.0.2.2:3001/api/v1`.
- Physical Android devices must use the computer LAN IP in `.env`.
- Access JWT is added automatically to every request.
- A `401` response performs refresh-token rotation through `/auth/refresh`, stores the new pair, and retries the original request.
- Login/register, `/auth/me`, logout, and forgot-password are connected.
- Authenticated medicine creation also sends a schedule to `/api/v1/schedules`.

## Not fully verified yet

1. Live login/register was not completed because the Core Service was not persistently running during the test session. The service requires the database configured in its `.env` and must be reachable.
2. OCR runtime was not tested against Gemini because it requires a valid `GEMINI_API_KEY` and an uploaded image. Compilation passes.
3. Physical-device testing was not possible from this workspace. It requires an APK/development build, the device notification permission, and a LAN API URL.
4. The remaining backend modules (drug catalog, prescriptions, doses, family, interactions) have API routes in the backend but their existing demo screens still use local sample state. They need endpoint-specific UI mapping before they can be called production-connected.
5. Core Service has no automated test script (`npm test` currently exits with “no test specified”).

## Required run order

### Backend

```powershell
cd C:\WorkDisk\secret\aptekachi_v0\apps\core-service
npm install
npm run dev
```

The service listens on port `3001`. Its `/health` endpoint should return `{ "success": true, "message": "OK" }`.

### Mobile app

```powershell
cd C:\WorkDisk\secret\aptekachi
npm install
npm start
```

For a physical Android device, create `.env` with:

```env
EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_LAN_IP:3001/api/v1
```

Use a development/preview APK for native notification testing; Expo Go may not contain the Android notification channel provider.

## Files added or changed for integration

- `src/api/client.ts`
- `src/api/token-storage.ts`
- `src/api/auth.ts`
- `src/api/core.ts`
- `src/features/auth.tsx`
- `src/app/forgot-password.tsx`
- `src/app/(tabs)/profile.tsx`
- `src/app/add-medicine.tsx`
- `src/state/app-state.tsx`
- `.env.example`
- `C:\WorkDisk\secret\aptekachi_v0\apps\ocr-service\tsconfig.json`

## Final verdict

The mobile app typechecks and the authentication/API foundation is connected. Design validation passes; the latest web export did not complete in this environment. Core Service and OCR Service compile successfully. A full end-to-end verdict is blocked by live database/API credentials, device APK testing, and the remaining demo-only feature screens.
