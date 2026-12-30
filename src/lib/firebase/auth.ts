import {
  signInWithEmailAndPassword, sendPasswordResetEmail, signOut,
  onAuthStateChanged, User, createUserWithEmailAndPassword,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getFirebaseAuth, getDb } from './app';

export type UserRole = 'student' | 'staff' | 'admin';
export async function signIn(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(getFirebaseAuth(), email.trim().toLowerCase(), password);
  const token = await credential.user.getIdTokenResult(true);
  const role = token.claims.role as UserRole | undefined;
  if (!role || !['student','staff','admin'].includes(role)) {
    await signOut(getFirebaseAuth());
    throw new Error('This account has no portal role. Please contact the administrator.');
  }
  return { user: credential.user, role };
}
export async function signOutUser() { await signOut(getFirebaseAuth()); }
export async function resetPassword(email: string) {
  await sendPasswordResetEmail(getFirebaseAuth(), email.trim().toLowerCase());
}
export async function currentRole(user: User) {
  const token = await user.getIdTokenResult();
  return token.claims.role as UserRole | undefined;
}
export async function saveUserProfile(uid: string, data: Record<string, unknown>) {
  await setDoc(doc(getDb(), 'users', uid), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}
export async function getUserProfile(uid: string) {
  const snap = await getDoc(doc(getDb(), 'users', uid));
  return snap.exists() ? snap.data() : null;
}
export { onAuthStateChanged, getFirebaseAuth };
