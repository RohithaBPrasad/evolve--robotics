# EVOLVE ROBOTICS PORTAL --- FIREBASE MIGRATION PROJECT NOTES

## 1. Project objective

Convert the existing **Evolve Robotics Portal** into a fully
Firebase-backed application while retaining the current React + Vite +
TypeScript interface and the existing student experience.

The application has three separate role-based workspaces:

1.  **Student**
2.  **Staff**
3.  **Admin**

All three workspaces must use Firebase Authentication, Cloud Firestore,
Cloud Storage, Cloud Functions and Firebase Hosting. Remove the current
mixture of localStorage/demo data and Supabase calls after the Firebase
implementation is complete.

### Important login requirement

-   Use **email + password** login for students, staff and admins.
-   Do not use OTP, SMS verification codes, magic links or phone-number
    OTP as the login method.
-   The login screen must show only an email field, a password field, a
    Sign In button and a Forgot Password link.
-   Do not display, prefill, hard-code or expose any user's password or
    OTP on the login page.
-   Passwords must be managed only by Firebase Authentication. Never
    store plaintext passwords in Firestore or frontend code.
-   A newly registered student can be provisioned with an account
    through a secure registration flow. Do not show an automatically
    generated password to other users or store it in application
    documents.

## 2. Existing application baseline reviewed

The uploaded project is a React + Vite + TypeScript application using
React Router and Tailwind CSS.

Existing routes and screens include:

-   Public landing/login page.
-   Student registration flow with personal information, education
    information, course selection, document uploads, review and payment.
-   Student dashboard, course, course introduction, modules, learning
    materials, payments, placement, profile and receipts.
-   Staff workspace for course resources and exam marks.
-   Admin login and dashboard.

The current admin navigation includes:

-   Dashboard
-   Students
-   Registrations
-   Courses
-   Course Content
-   Payments
-   Certificates
-   Placement
-   Student Progress
-   Announcements
-   Admin Profile
-   Settings

The current staff workspace includes course/resource management and
student exam-mark entry. The student materials page reads published
learning resources and published exam results.

### Existing technical state to replace

-   `src/lib/portalStore.ts` stores registrations, payments, receipts
    and announcements in browser localStorage.
-   `src/lib/authStore.ts` and `src/lib/adminAuth.ts` contain existing
    client-side/session or demo authentication behaviour that must be
    reviewed and replaced with Firebase Auth.
-   `src/lib/supabase.ts`, `src/lib/supabase/auth.ts` and
    `src/lib/supabase/queries.ts` are Supabase integration code.
-   `src/pages/staff/StaffDashboard.tsx` currently signs in with
    Supabase email/password and reads Supabase tables and Storage.
-   Supabase SQL migrations and setup documents are included in the ZIP.
    They are useful as a feature/data reference, but must not be used as
    the production backend after migration.
-   Some screens still use mock/static data from `src/lib/mockData.ts`
    and `src/pages/student/studentData.ts`. Decide which values are
    permanent course catalogue content and which must become Firestore
    data. Do not silently leave demo data in production.

The current ZIP is a frontend and partial Supabase integration
foundation, not a finished Firebase application. The Firebase work must
include the actual database rules, storage rules, server-side privileged
operations, authentication, deployment and end-to-end testing.

## 3. Required Firebase services

  -----------------------------------------------------------------------
  Firebase service                    Responsibility
  ----------------------------------- -----------------------------------
  Firebase Authentication             Email/password sign-in, sign-out,
                                      password reset, session persistence

  Cloud Firestore                     Profiles, roles, registrations,
                                      courses, payments, receipts,
                                      learning content, progress,
                                      announcements, placement and audit
                                      records

  Cloud Storage                       Student documents, payment proofs,
                                      course resources, certificates,
                                      receipt PDFs and profile photos

  Cloud Functions for Firebase        Secure registration provisioning,
                                      role assignment, payment review,
                                      receipt generation, certificate
                                      generation, audit logging and
                                      privileged admin operations

  Firebase Hosting                    Host the production React/Vite
                                      portal and configure SPA route
                                      rewrites

  Firebase App Check                  Reduce abuse of supported
                                      client-facing Firebase services

  Firebase Emulator Suite             Local development and security-rule
                                      testing
  -----------------------------------------------------------------------

Use the modular Firebase Web SDK in the React application. Keep Firebase
Admin SDK usage inside Cloud Functions or other trusted server
environments only.

## 4. Role-based access and login

### 4.1 Common sign-in flow

1.  User opens the portal login page.
2.  User enters email and password.
3.  Firebase Authentication `signInWithEmailAndPassword()` authenticates
    the account.
4.  Application obtains the signed-in Firebase user and ID token claims.
5.  Application loads the user's role and profile.
6.  Route the user to the correct workspace:
    -   `student` → student dashboard
    -   `staff` → staff workspace
    -   `admin` → admin dashboard
7.  If the account is disabled, missing a role, or not authorized, show
    a safe error and do not render protected data.
8.  Sign out must call Firebase `signOut()` and clear in-memory
    application state.

The login form must not contain an OTP field, password text, demo
credentials or a visible default password.

### 4.2 Role storage

Use Firebase Authentication custom claims for authoritative role checks:

-   `role: "student"`
-   `role: "staff"`
-   `role: "admin"`

Set or change claims only from a trusted Cloud Function or a controlled
Admin SDK script. Never allow a browser client to assign its own role.

A Firestore `users/{uid}` document can store profile details and a
display copy of the role for UI convenience. Security rules and
privileged functions must trust the verified custom claim, not a role
value supplied by the client.

### 4.3 Student account creation

-   Student completes the existing registration form.
-   Validate required details and documents.
-   Create/provision the Firebase Authentication account through a
    secure flow.
-   Associate the student's Firestore profile and registration with the
    Firebase Auth UID.
-   Send an account setup or password-reset email where appropriate; do
    not send or expose a plaintext password.
-   If account creation and registration creation span multiple
    operations, make the workflow retry-safe and clean up incomplete
    records.
-   Do not grant student access to protected course content until the
    registration/payment approval rules for the business are satisfied.

### 4.4 Staff and admin provisioning

-   Staff and admin accounts are created by an authorized administrator
    through a secure admin workflow or trusted script.
-   Admin assigns the role using a privileged Cloud Function/Admin SDK.
-   Staff cannot promote themselves or other users.
-   Only admin can manage staff accounts, role assignments and high-risk
    settings.
-   Include account disable/suspension handling.

### 4.5 Password recovery

Use Firebase Authentication password reset email
(`sendPasswordResetEmail`). The reset page must not request or display
an OTP or existing password. Show a neutral confirmation message to
avoid revealing whether an email address has an account.

## 5. Student module --- preserve the current student experience

Keep the existing student page layout, navigation, branding and visual
design. Replace its data source and actions with Firebase. Do not
redesign the student portal unless a change is required for a working
Firebase flow.

### Student pages and required behaviour

#### A. Student login

-   Email field.
-   Password field (masked).
-   Sign In.
-   Forgot Password.
-   No OTP or default credentials displayed.
-   Redirect to the student dashboard after role verification.

#### B. Student registration

Retain the current multi-step registration experience:

1.  Personal information
2.  Education information
3.  Course selection
4.  Document upload
5.  Review application
6.  Payment submission

Persist registration data in Firestore and uploaded files in Cloud
Storage. Store Storage paths and metadata in Firestore, not base64 file
contents.

Fields visible in the current registration/profile flow include name,
phone, email, date of birth, gender, address, city, state, PIN code,
qualification, degree/program, institution, university, year of
completion, supply/backlog status, selected course, learning mode,
duration and uploaded documents.

Validate all fields and file types/sizes on the client for usability and
again in trusted server logic where relevant.

#### C. Student dashboard

-   Preserve the current dashboard cards, progress summaries,
    announcements and payment status.
-   Load the signed-in student's registration, course, learning
    progress, announcements and payment summary from Firestore.
-   Show only records belonging to the authenticated UID.

#### D. My Course

-   Show the student's enrolled course, course description, mode and
    duration.
-   Provide links to Course Introduction, Course Modules and Learning
    Materials.
-   Load the course assigned to the student, not an arbitrary course
    selected in the browser.

#### E. Course Introduction

-   Preserve the current slide/presentation-style course introduction.
-   If content is editable, load it from a course introduction document
    in Firestore or a managed content collection.

#### F. Course Modules

-   Show all modules for the student's enrolled course.
-   Show Completed, In Progress and Locked/Upcoming states.
-   Save completion/progress updates to Firestore.
-   Prevent students from editing another student's progress.
-   Calculate progress from trusted module/progress records rather than
    accepting an arbitrary percentage from the client.

#### G. Learning Materials

-   Show only published resources assigned to the student's course.
-   Retain search and resource-type filtering.
-   Support syllabus, classwork, notes, exam paper and other resource
    types.
-   Open/download files using authorized Storage access or short-lived
    download URLs.
-   Show exam marks only after staff publishes them.

#### H. Payments

-   Show payment submissions, amount, submission date and verification
    status.
-   Allow the student to submit payment proof and transaction reference.
-   Upload payment screenshot to a private Storage location.
-   Student cannot approve a payment or change its amount/status.
-   Display admin review notes where appropriate.

#### I. Receipts

-   List receipts generated for the student's approved payments.
-   Provide receipt detail and PDF download.
-   Receipt number and PDF must be generated by a trusted backend
    function.
-   A student may access only their own receipts.

#### J. Placement

-   Show placement assistance information and published placement
    opportunities.
-   If application tracking is supported, save the student's own
    applications in Firestore.
-   Admin controls published opportunities and placement content.

#### K. Profile

-   Display personal, education and enrollment details.
-   Allow only explicitly permitted profile fields to be edited.
-   Keep registration approval, payment status, assigned course and role
    read-only for students.

## 6. Staff module

Staff uses the same email/password Firebase Authentication system, but
the account must have the `staff` role.

### Staff dashboard

-   Staff workspace landing page and signed-in staff identity.
-   Summary counts for courses, resources and student accounts, limited
    to authorized scope.
-   Sign out.

### Course/resource management

Retain the current staff resource workflow:

-   Select an authorized course.
-   Enter title and description.
-   Choose resource type: syllabus, classwork, notes, exam paper or
    other.
-   Enter optional module name.
-   Upload a file.
-   Set published/unpublished state.
-   View existing resources.
-   Publish/unpublish a resource.
-   Delete a resource and its Storage object safely.

Store file objects in a private Cloud Storage bucket/path and metadata
in Firestore. Save `createdBy`, timestamps, course ID and publication
status.

### Exam marks

-   Select a student assigned to an authorized course.
-   Enter exam title, marks obtained, maximum marks and optional
    remarks.
-   Validate that maximum marks are positive and obtained marks are
    between zero and maximum.
-   Save marks with `published: false` by default unless the staff
    member explicitly chooses to publish.
-   Staff may publish marks for students/courses they are assigned to.
-   Students see only their own published marks.
-   Record the staff UID and timestamps.

### Staff permissions

Staff may manage learning resources and marks within assigned courses.
Staff must not: - Create admin accounts or change user roles. -
Approve/reject registrations unless that permission is explicitly
added. - Approve/reject payments or issue financial receipts. - Change
global payment settings. - Read unrelated student private documents. -
Access data outside assigned courses.

If staff course assignment is required, create a `staffAssignments`
collection and enforce it in Firestore rules and Cloud Functions.

## 7. Admin module

Admin uses email/password Firebase Authentication and must have the
`admin` custom claim.

### A. Admin dashboard

-   Overall portal summary.
-   Student count.
-   Pending registrations.
-   Payment review counts and totals.
-   Course/content counts.
-   Progress and placement summary.
-   Recent activity/audit information.

### B. Students

-   Search and view student records.
-   View profile, education, enrollment and account status.
-   View registration status and payment summary.
-   Restrict access to private documents and show them only through
    authorized, short-lived access.

### C. Registrations

-   List registrations and filter by pending/approved/rejected.
-   View full application details and uploaded documents.
-   Approve or reject a registration.
-   Add admin review notes.
-   Record reviewer UID and review timestamp.
-   Approval/rejection must run through a trusted Cloud Function and
    create an audit log.

### D. Courses

-   Create, edit, activate/deactivate courses.
-   Manage course code, name, description and other catalogue details.
-   Avoid deleting a course that has active student enrollments; prefer
    deactivation.

### E. Course Content

-   Manage modules, course introduction and learning resources.
-   Upload, edit, publish, unpublish and remove content.
-   Assign content to a course and module.
-   Staff may manage permitted resources; admin has global content
    oversight.

### F. Payments

-   View submitted payment proofs.
-   Review transaction references and screenshots.
-   Approve/reject payments and add review notes.
-   Never trust an amount supplied by the browser; calculate expected
    fees from server-controlled course/fee configuration.
-   On approval, generate a unique receipt and PDF through a trusted
    backend function.
-   Prevent duplicate approval and duplicate receipt creation with
    idempotent operations.
-   Record reviewer and audit history.

### G. Certificates

-   View eligible students.
-   Generate and issue certificates using a trusted backend process.
-   Store generated certificate PDF in Cloud Storage.
-   Store certificate metadata and status in Firestore.
-   Ensure only eligible students can receive certificates.
-   Students can view/download only their own issued certificates.

### H. Placement

-   Create and manage placement opportunities and assistance content.
-   Publish/unpublish opportunities.
-   View placement/application records if enabled.
-   Restrict student personal information to authorized admin workflows.

### I. Student Progress

-   View progress by course, student and module.
-   Filter completed/in-progress/locked states.
-   Do not allow the dashboard to fabricate or directly overwrite
    progress totals without validated underlying records.

### J. Announcements

-   Create, edit, publish and unpublish announcements.
-   Store author and timestamps.
-   Students read published announcements only.

### K. Admin Profile

-   Display admin profile information.
-   Allow safe profile edits without changing the role.

### L. Settings

-   Manage payment QR image and other portal configuration.
-   Store QR images in Cloud Storage and configuration metadata in
    Firestore.
-   Restrict all settings changes to admin.
-   Do not put secrets or service credentials in client-readable
    settings.

## 8. Suggested Firestore data model

Use document IDs based on Firebase Auth UIDs where appropriate. Use
server timestamps for audit fields. This is a proposed Firebase model
based on the existing screens and Supabase schema; confirm exact fields
and fee rules with the project owner before production.

  ---------------------------------------------------------------------------------------------
  Collection                 Document ID / example       Purpose
  -------------------------- --------------------------- --------------------------------------
  `users`                    `{uid}`                     Profile, email, display name, role
                                                         display copy, account status

  `studentProfiles`          `{uid}`                     Student personal, education and
                                                         profile details

  `staffProfiles`            `{uid}`                     Staff profile details

  `courses`                  `{courseId}`                Course catalogue and active status

  `courseModules`            `{moduleId}`                Course module definitions, order and
                                                         content

  `registrations`            `{registrationId}`          Application, course selection,
                                                         documents paths and approval state

  `payments`                 `{paymentId}`               Amount, transaction reference, proof
                                                         path and review state

  `receipts`                 `{receiptId}`               Unique receipt number, payment link,
                                                         PDF path and issue date

  `certificates`             `{certificateId}`           Certificate issue data, student/course
                                                         reference and PDF path

  `courseMaterials`          `{materialId}`              Resource metadata, Storage path, type,
                                                         course and published state

  `examMarks`                `{markId}`                  Student/course/exam marks, remarks and
                                                         published state

  `studentProgress`          `{uid_courseId_moduleId}`   Completion state and timestamps
                             or generated ID             

  `announcements`            `{announcementId}`          Title, body, publication state and
                                                         author

  `placementOpportunities`   `{opportunityId}`           Role/company/description/application
                                                         URL and publication state

  `placementApplications`    `{applicationId}`           Student application state, if
                                                         application tracking is required

  `staffAssignments`         `{assignmentId}`            Staff UID and authorized course IDs

  `portalSettings`           fixed document IDs          Non-secret portal settings such as
                                                         payment QR Storage path

  `auditLogs`                generated ID                Actor, action, entity, timestamp and
                                                         safe metadata
  ---------------------------------------------------------------------------------------------

### Recommended document fields

**`users/{uid}`** - `uid` - `email` - `displayName` - `role` (display
copy only; custom claim is authoritative) - `status` (`active` /
`disabled`) - `createdAt` - `updatedAt`

**`registrations/{registrationId}`** - `userId` - `fullName`, `phone`,
`email` - `dob`, `gender`, `address`, `city`, `state`, `pinCode` -
`qualification`, `degree`, `institution`, `university`,
`yearOfCompletion`, `supplyStatus` - `courseId`, `mode`,
`durationMonths` - `registrationFeePaise`, `courseFeePaise`,
`gstPaise` - `documentPaths` (Storage paths only) - `registrationStatus`
(`pending`, `approved`, `rejected`) - `adminNote` - `reviewedBy`,
`reviewedAt` - `createdAt`, `updatedAt`

**`payments/{paymentId}`** - `registrationId`, `studentUid` -
`amountPaise` - `transactionId` - `screenshotPath` - `status`
(`pending`, `approved`, `rejected`) - `reviewNote` - `reviewedBy`,
`reviewedAt` - `createdAt`, `updatedAt`

**`courseMaterials/{materialId}`** - `courseId`, `title`,
`description` - `resourceType`, `moduleName` - `storagePath` -
`published` - `createdBy`, `createdAt`, `updatedAt`

**`examMarks/{markId}`** - `studentUid`, `courseId`, `examTitle` -
`marksObtained`, `maxMarks`, `remarks` - `published` - `createdBy`,
`createdAt`, `updatedAt`

Use integer paise for currency to avoid floating-point errors. Keep a
single authoritative fee configuration and calculate payable amounts on
the server.

## 9. Cloud Storage folder structure

Use private storage by default. Example logical paths:

-   `student-documents/{uid}/profile-photo/{file}`
-   `student-documents/{uid}/qualification/{file}`
-   `student-documents/{uid}/government-id/{file}`
-   `payment-proofs/{uid}/{paymentId}/{file}`
-   `course-content/{courseId}/{materialId}/{file}`
-   `receipts/{uid}/{receiptId}.pdf`
-   `certificates/{uid}/{certificateId}.pdf`
-   `portal-assets/payment-qr/{file}`

Rules: - Validate authenticated UID, role, file size and MIME type. -
Students can upload/read only their own permitted files. - Staff can
upload course content only for assigned courses. - Admin can access
files needed for administration. - Student documents and payment proofs
must not be publicly readable. - Use authorized Firebase Storage SDK
access or short-lived signed URLs where appropriate. - Delete the
Storage object when its owning record is deleted, using a trusted
backend workflow. - Do not store base64 files in Firestore or
localStorage.

## 10. Security rules and authorization requirements

Create and test both `firestore.rules` and `storage.rules`.

### Firestore rules principles

-   Deny access by default.
-   Require `request.auth != null` for protected data.
-   Use `request.auth.token.role` custom claims for role checks.
-   A student can read their own profile, registration, payments,
    receipts, marks and progress only.
-   A student can read published course materials, announcements,
    placement opportunities and marks for their own account/course only.
-   A student cannot change role, approval state, payment status, fee
    amount, receipt number or certificate issue status.
-   Staff can read/write only course content and marks within their
    assigned courses.
-   Staff cannot access admin settings, role assignment, global
    financial approval or unrestricted private documents.
-   Admin can access administrative records needed for the portal.
-   Sensitive state transitions should use Cloud Functions rather than
    broad direct client writes.
-   Validate allowed fields and data types on every client write.
-   Keep audit logs immutable to normal clients.

### Cloud Functions must enforce

-   Caller authentication.
-   Role/custom-claim authorization.
-   Course assignment checks for staff.
-   Ownership checks for student requests.
-   Input validation and fee calculations.
-   Idempotency for payment approval, receipt creation and certificate
    issuance.
-   Audit logging for privileged actions.

Never put Firebase Admin credentials, service account JSON, private API
keys or unrestricted server secrets in the React application.

## 11. Cloud Functions to implement

Suggested callable/HTTP functions:

1.  `createStudentAccount` --- secure student account provisioning and
    profile/registration linking.
2.  `setUserRole` --- admin-only role assignment and custom-claim
    update.
3.  `disableUserAccount` --- admin-only account suspension.
4.  `reviewRegistration` --- admin approve/reject with note and audit
    log.
5.  `submitPayment` --- validate payment submission and metadata.
6.  `reviewPayment` --- admin approve/reject payment with idempotency.
7.  `generateReceipt` --- create unique receipt record and PDF after
    approval.
8.  `issueCertificate` --- validate eligibility and create certificate
    PDF.
9.  `publishCourseMaterial` --- validate staff assignment and
    publication action if not safely handled by rules.
10. `saveExamMark` --- validate staff course assignment and marks.
11. `publishExamMark` --- publish marks to the student's portal.
12. `deleteCourseMaterial` --- delete metadata and Storage file safely.
13. `updatePortalSettings` --- admin-only settings update.
14. `writeAuditLog` --- shared trusted audit helper, not an unrestricted
    public endpoint.

Use transactions/batched writes for related Firestore changes. For
long-running PDF/email work, use task queues or background functions as
appropriate. Configure secrets using Firebase Functions secrets, not
frontend environment variables.

## 12. Frontend implementation plan

### Phase 1 --- Firebase foundation

-   Create Firebase project and register web app.
-   Enable Email/Password provider in Authentication.
-   Add Firebase SDK and environment configuration.
-   Initialize `auth`, `firestore`, `storage`, `functions` in a central
    Firebase module.
-   Add Auth context/provider and role-aware route guards.
-   Add Firebase Emulator Suite configuration.

### Phase 2 --- Authentication and role setup

-   Implement common email/password login.
-   Implement password reset email flow.
-   Implement session persistence and sign-out.
-   Implement role-based redirects.
-   Create trusted admin provisioning process.
-   Test student/staff/admin route restrictions.

### Phase 3 --- Student registration and student portal

-   Migrate registration form persistence to Firestore.
-   Move document uploads to Cloud Storage.
-   Connect student dashboard, course, introduction, modules, materials,
    payments, placement, profile and receipts.
-   Remove localStorage as the source of truth.
-   Preserve existing student page design and behaviour.

### Phase 4 --- Staff portal

-   Connect staff course list and course assignments.
-   Implement resource upload/publish/unpublish/delete.
-   Implement exam marks and publish flow.
-   Enforce staff-only and assigned-course access.

### Phase 5 --- Admin portal

-   Connect dashboard statistics and lists.
-   Implement student and registration review.
-   Implement courses and content administration.
-   Implement payment review and receipt generation.
-   Implement certificates, placement, progress, announcements, profile
    and settings.
-   Add audit history.

### Phase 6 --- Security, migration and deployment

-   Write Firestore and Storage rules.
-   Test with Emulator Suite using student, staff, admin and
    unauthenticated identities.
-   Migrate any required existing data from localStorage/Supabase only
    after mapping and validation.
-   Do not copy passwords from the old system.
-   Deploy Cloud Functions, rules, indexes and Hosting.
-   Test production flows on desktop and mobile.

## 13. Suggested source-code organization

``` text
src/
  app/
    App.tsx
    routes/
    guards/
  contexts/
    AuthProvider.tsx
  lib/
    firebase/
      app.ts
      auth.ts
      firestore.ts
      storage.ts
      functions.ts
    services/
      authService.ts
      studentService.ts
      registrationService.ts
      staffService.ts
      adminService.ts
      paymentService.ts
      courseService.ts
      receiptService.ts
  pages/
    admin/
    staff/
    student/
  components/
  types/
    user.ts
    registration.ts
    payment.ts
    course.ts
    content.ts
functions/
  src/
    auth/
    registrations/
    payments/
    receipts/
    certificates/
    admin/
    shared/
firestore.rules
firestore.indexes.json
storage.rules
firebase.json
```

The exact folder structure can be adapted to the current project. Avoid
rewriting all UI components simply to change the backend.

## 14. Migration and data handling

-   Inventory every localStorage key and every mock-data source before
    switching.
-   Map old registration/payment/receipt/material/mark/announcement data
    to the proposed Firestore collections.
-   Decide whether existing Supabase records need to be exported and
    imported.
-   Preserve stable registration IDs and receipt numbers where
    legally/business appropriate.
-   Upload existing file assets to Storage and replace base64/data URLs
    with Storage paths.
-   Never migrate plaintext passwords or OTPs.
-   Validate record counts, relationships, file accessibility and
    ownership after migration.
-   Keep a secured backup/export before any production cutover.
-   Remove Supabase dependencies, environment variables, SQL setup
    references and Supabase imports only after Firebase parity is
    verified.
-   Remove demo login credentials and mock production records.

## 15. Required testing checklist

### Authentication

-   [ ] Student can sign in with email/password.
-   [ ] Staff can sign in with email/password.
-   [ ] Admin can sign in with email/password.
-   [ ] Incorrect credentials show a safe error.
-   [ ] No OTP login UI or OTP requirement exists.
-   [ ] Password field is masked and never prefilled.
-   [ ] Forgot Password sends Firebase reset email.
-   [ ] Disabled users cannot access protected pages.
-   [ ] Role redirects are correct.
-   [ ] Sign out clears access and returns to login.

### Student

-   [ ] Registration data persists after refresh and re-login.
-   [ ] Documents upload to private Storage.
-   [ ] Student sees only their own data.
-   [ ] Course/modules/materials match the student's enrollment.
-   [ ] Only published resources and marks are visible.
-   [ ] Student cannot edit marks, payment approval or registration
    status.
-   [ ] Payment proof uploads and appears in payment history.
-   [ ] Receipt is available only after approved payment.
-   [ ] Student can download only their own receipt/certificate.

### Staff

-   [ ] Staff sees only assigned courses.
-   [ ] Staff can upload and manage permitted resources.
-   [ ] Resource publication state updates correctly.
-   [ ] Staff can enter valid exam marks.
-   [ ] Unpublished marks are hidden from students.
-   [ ] Staff cannot approve payments or assign roles.

### Admin

-   [ ] Admin dashboard values match Firestore records.
-   [ ] Admin can review registrations and record notes.
-   [ ] Admin can approve/reject payments.
-   [ ] Approved payment creates exactly one receipt.
-   [ ] Admin can manage courses and content.
-   [ ] Certificate generation and access are restricted.
-   [ ] Announcements and placement opportunities publish correctly.
-   [ ] Settings and role management are admin-only.
-   [ ] Privileged actions create audit logs.

### Security and deployment

-   [ ] Unauthenticated users cannot read protected collections/files.
-   [ ] Student A cannot read Student B's data.
-   [ ] Staff cannot access unassigned course data.
-   [ ] Client cannot set its own custom claims.
-   [ ] Firestore and Storage rules pass emulator tests.
-   [ ] No service account key or Admin SDK credential exists in
    frontend bundle.
-   [ ] Production Hosting routes work after refresh.
-   [ ] Mobile and desktop layouts remain usable.

## 16. Acceptance criteria

The Firebase migration is complete only when:

1.  All three roles---Student, Staff and Admin---authenticate using
    email and password.
2.  No OTP is part of the login experience.
3.  The student UI remains recognizably the same as the current uploaded
    project.
4.  All operational data is loaded from and saved to Firebase, not
    browser localStorage or mock data.
5.  Staff and admin permissions are enforced by server-verified roles
    and security rules.
6.  Documents and resources are stored in Firebase Storage with private
    access.
7.  Payment approval, receipts and certificates use trusted backend
    logic.
8.  Firestore and Storage rules are tested against unauthorized access.
9.  Firebase Hosting deployment and production smoke tests are
    successful.

## 17. Important implementation notes and assumptions

-   The existing project contains a Supabase setup guide and partial
    Supabase integration. This document specifies a **Firebase
    replacement**, not a continuation of Supabase.
-   The current staff screen supports course resources and exam marks;
    preserve those functions.
-   The current admin navigation lists the modules above; implement all
    of them even if some current screens still rely on mock/local data.
-   The exact course catalogue, fee schedule, GST rules, registration
    approval policy, certificate eligibility and placement workflow must
    be confirmed with the project owner before production. Do not invent
    business rules during migration.
-   Firebase Authentication manages credentials. Firestore stores
    profile and application data, never passwords.
