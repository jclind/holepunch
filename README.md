# Holepunch

One-tap pothole reporting PWA. React + Vite + TypeScript, Firebase (Auth + Firestore + Storage), deployed to Netlify.

## Quick start

```bash
cp .env.example .env.local      # fill from Firebase console -> Project settings -> Web app
npm install
npm run dev
```

Open the dev URL on your phone (over LAN) or in Chrome devtools with mobile + geolocation override.

## Firebase setup

1. Create a Firebase project.
2. Enable **Auth** -> Anonymous, and Google (for the upgrade flow).
3. Enable **Firestore** in production mode and paste `firestore.rules` into the Rules tab.
4. Enable **Storage** and paste `storage.rules` into its Rules tab.
5. Add a Web app, copy the config into `.env.local`.

## Deploy to Netlify

1. Push to GitHub.
2. New site from Git -> pick the repo. Build command and publish dir come from `netlify.toml`.
3. Add the `VITE_FIREBASE_*` env vars in Site settings -> Build & deploy -> Environment.
4. (Optional) set `VITE_DEFAULT_REPORT_EMAIL` for the default mailto recipient.
5. In Firebase Auth -> Settings -> Authorized domains, add your Netlify domain.

## Project layout

```
src/
  firebase.ts            init for app/auth/db/storage
  types.ts               Report, Severity, etc.
  hooks/useAuth.ts       anonymous sign-in + Google upgrade
  hooks/useReports.ts    Firestore CRUD + live subscription
  lib/geo.ts             getCurrentLocation + Nominatim reverseGeocode
  lib/format.ts          email body builder, severity labels
  components/            ReportButton, SeverityPicker, ReportList, ReportDetail
  submitters/            EmailSubmitter (mailto), Open311Submitter (stub)
```

Firestore path: `users/{uid}/reports/{reportId}`. Storage path: `users/{uid}/reports/{reportId}/photo.{ext}`.

## Open311 (later)

`submitters/Open311Submitter.ts` is a configurable stub. Once you know your jurisdiction's endpoint and pothole `service_code`, instantiate it and add it to the detail screen alongside `EmailSubmitter`.

## Verification checklist

- `npm run dev`, override geolocation in devtools, tap **Report Pothole** -> coords + reverse-geocoded address appear -> save -> row shows in list.
- Firebase console -> Firestore -> `users/{uid}/reports` shows the doc.
- Open detail -> **Email report** opens mail with prefilled subject/body.
- Add a photo -> uploads to Storage and renders in detail.
- **Sign in with Google** links the anonymous account; same `uid` retains the report list.
- `npm run build && npm run preview` -> "Add to Home Screen" on a real phone, confirm standalone launch.
