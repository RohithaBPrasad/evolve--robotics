import { getFirebaseAuth } from '@/lib/firebase/app';
import { onAuthStateChanged, signOut } from 'firebase/auth';
const ADMIN_SESSION_KEY = 'evolve_admin_session';
export function markAdminSession(email: string) { sessionStorage.setItem(ADMIN_SESSION_KEY, email); }
export function isAdminLoggedIn() { return Boolean(sessionStorage.getItem(ADMIN_SESSION_KEY)); }
export async function verifyAdminSession() {
  const auth = getFirebaseAuth();
  const user = auth.currentUser || await new Promise<import('firebase/auth').User | null>(resolve => {
    const unsubscribe = onAuthStateChanged(auth, value => { unsubscribe(); resolve(value); });
  });
  if (!user) return false;
  const token = await user.getIdTokenResult(true);
  return token.claims.role === 'admin';
}
export async function adminLogout() {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
  await signOut(getFirebaseAuth());
}
