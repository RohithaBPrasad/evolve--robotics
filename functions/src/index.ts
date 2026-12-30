import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
initializeApp();
const db = getFirestore();
function requireAdmin(request: { auth?: { uid: string; token: Record<string, unknown> } | null }) {
  if (!request.auth || request.auth.token.role !== 'admin') throw new HttpsError('permission-denied','Administrator access is required.');
  return request.auth.uid;
}
export const setUserRole = onCall(async (request) => {
  const actorUid = requireAdmin(request);
  const uid = String(request.data?.uid || '');
  const role = String(request.data?.role || '');
  if (!uid || !['student','staff','admin'].includes(role)) throw new HttpsError('invalid-argument','A valid uid and role are required.');
  await getAuth().setCustomUserClaims(uid, { role });
  await db.collection('users').doc(uid).set({ role, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  await db.collection('auditLogs').add({ actorUid, action:'set_user_role', targetUid:uid, role, createdAt:FieldValue.serverTimestamp() });
  return { success:true };
});
export const disableUserAccount = onCall(async (request) => {
  const actorUid = requireAdmin(request);
  const uid = String(request.data?.uid || '');
  if (!uid) throw new HttpsError('invalid-argument','A uid is required.');
  await getAuth().updateUser(uid,{disabled:true});
  await db.collection('users').doc(uid).set({status:'disabled',updatedAt:FieldValue.serverTimestamp()},{merge:true});
  await db.collection('auditLogs').add({actorUid,action:'disable_user',targetUid:uid,createdAt:FieldValue.serverTimestamp()});
  return {success:true};
});
export const reviewRegistration = onCall(async (request) => {
  const actorUid = requireAdmin(request);
  const id = String(request.data?.registrationId || '');
  const status = String(request.data?.status || '');
  const note = String(request.data?.note || '');
  if (!id || !['approved','rejected'].includes(status)) throw new HttpsError('invalid-argument','Invalid registration review.');
  await db.collection('registrations').doc(id).update({registrationStatus:status,adminNote:note,reviewedBy:actorUid,reviewedAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});
  await db.collection('auditLogs').add({actorUid,action:'review_registration',targetId:id,status,createdAt:FieldValue.serverTimestamp()});
  return {success:true};
});
export const reviewPayment = onCall(async (request) => {
  const actorUid = requireAdmin(request);
  const id = String(request.data?.paymentId || '');
  const status = String(request.data?.status || '');
  const note = String(request.data?.note || '');
  if (!id || !['approved','rejected'].includes(status)) throw new HttpsError('invalid-argument','Invalid payment review.');
  await db.runTransaction(async tx => {
    const paymentRef = db.collection('payments').doc(id);
    const snap = await tx.get(paymentRef);
    if (!snap.exists) throw new HttpsError('not-found','Payment not found.');
    if (snap.data()?.status !== 'pending') throw new HttpsError('failed-precondition','Payment has already been reviewed.');
    tx.update(paymentRef,{status,reviewNote:note,reviewedBy:actorUid,reviewedAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});
    tx.create(db.collection('auditLogs').doc(),{actorUid,action:'review_payment',targetId:id,status,createdAt:FieldValue.serverTimestamp()});
  });
  return {success:true};
});
