# Migration status and hand-off

## Implemented in this package
- Firebase modular SDK initialization from `.env.local`.
- Firebase email/password login and custom-claim role validation for student, staff and admin login entry points.
- Firebase password reset email and reset flow.
- OTP page disabled and redirected to the main login.
- Firebase Auth sign-out for student/staff/admin flows.
- Staff resource upload to Cloud Storage and metadata in Firestore.
- Staff resource publish/unpublish and delete.
- Staff exam mark creation in Firestore.
- Student learning materials and published exam mark reads from Firestore.
- Firestore and Storage security-rule baselines.
- Callable Cloud Functions for admin role assignment, user disabling, registration review and payment review.
- Firebase Hosting, emulator and index configuration.

## Still requires completion before production
- Student registration and payment-proof upload: currently still relies on the original local demo persistence and does not provision a Firebase Auth account.
- Admin dashboard data and actions: current admin dashboard still reads/writes localStorage/mock records; migrate every admin section to Firestore and callable functions.
- Student dashboard, profile, modules/progress, payments, receipts, certificates, placement and announcements: migrate each screen to Firestore/Storage and server-verified ownership.
- Staff assignment enforcement: add staffAssignments documents and refine rules for each staff member's permitted courses.
- Add email delivery for registration invites/approval notifications and define password setup process.
- Implement trusted receipt/certificate PDF generation and payment gateway verification if required.
- Test all rules using Firebase Emulator Suite with student A, student B, staff, admin and unauthenticated test identities.

The project is therefore a Firebase-integrated migration build, not a fully production-complete portal yet. Firebase project credentials and the first admin role must be configured by the project owner.
