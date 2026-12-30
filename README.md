# Evolve Robotics Portal — Firebase Edition

This repository is the Firebase migration build of the supplied Evolve Robotics React/Vite portal. Existing page styling and route structure are retained. Firebase email/password authentication, Firebase-backed staff learning-resource and exam-mark workflows, Firebase Storage uploads, Firestore/Storage rules, callable admin functions and Firebase Hosting configuration are included.

## Requirements

- Node.js 20+
- A Firebase project with billing enabled where required by the Firebase products you choose
- Firebase CLI (`npm install -g firebase-tools`)

## 1. Configure Firebase

1. Create a Firebase project in the Firebase Console.
2. Add a Web App and copy its SDK configuration.
3. Enable **Authentication → Sign-in method → Email/Password**.
4. Create the Cloud Firestore database.
5. Enable Firebase Storage.
6. Copy `.env.example` to `.env.local` and fill in the six Firebase Web App values.
7. Do not add a service-account JSON file or Admin SDK credential to the frontend.

## 2. Install and run

```bash
npm install
npm run dev
```

## 3. Create the first administrator

Custom claims are not assignable from the browser. Use a trusted machine with a Firebase Admin SDK service account (never commit this key). Install the Admin SDK in a separate secure admin environment and set the initial role claim:

```js
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import serviceAccount from './service-account.json' with { type: 'json' };

initializeApp({ credential: cert(serviceAccount) });
await getAuth().setCustomUserClaims('FIREBASE_AUTH_UID', { role: 'admin' });
```

Create the user first under Firebase Authentication → Users. Replace `FIREBASE_AUTH_UID` with that user's UID. Staff and students must also be provisioned with `role: 'staff'` or `role: 'student'`. After changing claims, sign out and sign in again.

## 4. Deploy Firebase backend

```bash
firebase login
firebase use --add
cd functions
npm install
npm run build
cd ..
firebase deploy --only firestore:rules,firestore:indexes,storage,functions,hosting
```

`firebase.json` configures SPA rewrites and local emulators. Run `firebase emulators:start` for local backend development.

## 5. Roles and login

All three roles sign in with Firebase Authentication email/password. No OTP is used. The role is read from a Firebase Auth custom claim (`role`) and is verified after sign-in. Password recovery uses Firebase's password-reset email.

- `/` — student login
- `/staff` — staff workspace
- `/admin/login` — admin login

Do not create users with date of birth as their password. Firebase Authentication should manage passwords; never store plaintext passwords in Firestore.

## 6. Included Firebase collections

The rules and code use `users`, `studentProfiles`, `staffProfiles`, `courses`, `courseMaterials`, `examMarks`, `registrations`, `payments`, `receipts`, `certificates`, `announcements`, `placementOpportunities`, `staffAssignments`, `portalSettings`, and `auditLogs`.

## Important implementation status — read before production

The uploaded original portal contained a mixture of localStorage/demo data and a partial Supabase integration. This migration removes the Supabase client and converts the main login/recovery flows, staff resource upload/publication/deletion, staff marks entry, and student learning-material/marks reading to Firebase.

**This is not yet a complete production migration of every original screen.** The existing admin dashboard's registration/payment/certificate/placement/settings workflows and several student registration, profile, progress, payment, receipt, announcement and placement screens still contain local/mock data paths. Student registration does not yet create a Firebase Auth account or persist its complete registration/payment workflow to Firestore. Those flows require project-specific business decisions and further integration before production. The Firebase rules are a baseline and must be reviewed/tested against your final course assignment and enrollment policy.

Do not use real student personal documents or payment proofs until the remaining flows have been migrated and the security rules have been tested in the Emulator Suite. Do not treat a browser-only UI restriction as authorization.

## Build

```bash
npm run typecheck
npm run build
```

If Firestore reports a missing composite index, follow the Firebase Console link in the error or deploy `firestore.indexes.json`.
