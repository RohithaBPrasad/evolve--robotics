// FRONTEND DATA LAYER
// BACKEND INTEGRATION POINT:
// Replace these localStorage functions with API calls when the backend is connected.
// The UI should continue consuming the same shapes so the pages do not need to change.
import { authStore, RegistrationData } from '@/lib/authStore';

export interface RegistrationRecord extends Partial<RegistrationData> {
  id: string;
  registrationDate?: string;
  documents?: {
    profilePhoto?: { name: string; size: string; dataUrl?: string };
    qualificationCertificate?: { name: string; size: string; dataUrl?: string };
    governmentId?: { name: string; size: string; dataUrl?: string };
  };
  adminStatus?: 'Pending Review' | 'Approved' | 'Rejected';
  adminNote?: string;
}

export interface PaymentSubmission {
  id: string;
  registrationId: string;
  paymentId?: string;
  name: string;
  email: string;
  phone: string;
  course: string;
  courseId: string;
  mode: string;
  duration: string;
  amount: number;
  screenshot?: string;
  submittedAt: string;
  status: 'Pending Review' | 'Approved' | 'Rejected';
  receiptId?: string;
  emailStatus?: 'Queued' | 'Sent';
  reviewedAt?: string;
  reviewNote?: string;
}

export interface ReceiptRecord {
  id: string;
  paymentId: string;
  registrationId?: string;
  studentName?: string;
  email?: string;
  phone?: string;
  amount: number;
  course?: string;
  courseId?: string;
  duration?: string;
  mode?: string;
  transactionId?: string;
  method?: string;
  createdAt: string;
  emailStatus?: 'Queued' | 'Sent';
}

const KEYS = {
  registrations: 'evolve_registrations',
  payments: 'evolve_payment_submissions',
  receipts: 'evolve_receipts',
  announcements: 'evolve_announcements',
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const value = JSON.parse(localStorage.getItem(key) || '');
    return value ?? fallback;
  } catch {
    return fallback;
  }
}
function write<T>(key: string, value: T) {
  if (typeof window !== 'undefined') localStorage.setItem(key, JSON.stringify(value));
}

export function getRegistrations(): RegistrationRecord[] {
  return read<RegistrationRecord[]>(KEYS.registrations, []);
}

export function getRegistrationById(id?: string): RegistrationRecord | undefined {
  if (!id) return undefined;
  return getRegistrations().find(r => r.id === id);
}

export function getCurrentRegistration(): RegistrationRecord {
  const reg = authStore.getRegistration() as RegistrationRecord;

  return {
    ...reg,
    id: reg.registrationId || 'current',
  };
}
export function saveRegistrationRecord(data: Partial<RegistrationRecord>) {
  const current = getCurrentRegistration();
  const id = data.id || data.registrationId || current.id;
  const merged: RegistrationRecord = {
    ...current,
    ...data,
    id,
    registrationId: data.registrationId || current.registrationId || id,
    registrationDate: data.registrationDate || current.registrationDate || new Date().toISOString(),
  };
  const list = getRegistrations();
  const index = list.findIndex(r =>
    r.id === id ||
    (!!merged.email && r.email === merged.email) ||
    (!!merged.phone && r.phone === merged.phone)
  );
  if (index >= 0) list[index] = merged;
  else list.unshift(merged);
  write(KEYS.registrations, list);
  authStore.saveRegistration(merged);
  return merged;
}

export function getPayments(): PaymentSubmission[] {
  return read<PaymentSubmission[]>(KEYS.payments, []);
}
export function savePayments(items: PaymentSubmission[]) {
  write(KEYS.payments, items);
}
export function getStudentPayments(reg: Partial<RegistrationData>) {
  return getPayments().filter(p =>
    (!!reg.registrationId && p.registrationId === reg.registrationId) ||
    (!!reg.email && p.email === reg.email) ||
    (!!reg.phone && p.phone === reg.phone)
  );
}

export function getReceipts(): ReceiptRecord[] {
  return read<ReceiptRecord[]>(KEYS.receipts, []);
}
export function saveReceipts(items: ReceiptRecord[]) {
  write(KEYS.receipts, items);
}
export function getStudentReceipts(reg: Partial<RegistrationData>) {
  return getReceipts().filter(r =>
    (!!reg.registrationId && r.registrationId === reg.registrationId) ||
    (!!reg.email && r.email === reg.email) ||
    (!!reg.phone && r.phone === reg.phone)
  );
}

export function getAnnouncements() {
  return read<any[]>(KEYS.announcements, []);
}
export function saveAnnouncements(items: any[]) {
  write(KEYS.announcements, items);
}

export function formatDate(value?: string) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-IN');
}
export function formatDateTime(value?: string) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('en-IN');
}
