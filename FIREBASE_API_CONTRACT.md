# Firebase data contract

The client uses Firebase Authentication custom claims for role authorization. Supported claims:

- `role: "student"`
- `role: "staff"`
- `role: "admin"`

Firestore collection names and primary fields:

- `users/{uid}` — `email`, `displayName`, `role`, `status`
- `studentProfiles/{uid}` — student profile and assigned `courseId`
- `staffProfiles/{uid}` — staff profile
- `courses/{courseId}` — `name`, `code`, active status
- `courseMaterials/{materialId}` — `courseId`, `title`, `resourceType`, `storagePath`, `published`, `createdBy`
- `examMarks/{markId}` — `studentUid`, `courseId`, `examTitle`, `marksObtained`, `maxMarks`, `published`, `createdBy`
- `registrations/{registrationId}` — application details and review state
- `payments/{paymentId}` — payment proof path and review state
- `receipts/{receiptId}` and `certificates/{certificateId}` — issued documents
- `staffAssignments/{uid}` — staff course scope
- `auditLogs/{id}` — server-generated audit events

All financial amounts should be stored as integer paise. File contents belong in Cloud Storage; Firestore documents should store Storage paths and metadata only. Passwords must remain exclusively in Firebase Authentication. No OTP login contract exists.
