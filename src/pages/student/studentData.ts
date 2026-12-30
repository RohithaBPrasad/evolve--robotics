import { authStore, RegistrationData } from '@/lib/authStore';
import { getStudentPayments, getStudentReceipts as getReceiptsForStudent, getCurrentRegistration, formatDate as portalFormatDate } from '@/lib/portalStore';

export interface StudentRegistration extends Partial<RegistrationData> {
  registrationDate?: string;
  adminStatus?: string;
  adminNote?: string;
  id?: string;
  qualificationCertificate?: string;
  governmentIdDocument?: string;
  certificateFileName?: string;
  certificateFileSize?: string;
  governmentIdFileName?: string;
  governmentIdFileSize?: string;
}

export function getStudentRegistration(): StudentRegistration {
  return getCurrentRegistration() as StudentRegistration;
}
export function getStudentCourseId(): string {
  const reg = getStudentRegistration();
  return reg.courseId || authStore.getCourseId() || '';
}
export function getStudentName(): string {
  const reg = getStudentRegistration();
  return reg.fullName || authStore.getStudentName() || 'Student';
}
export function formatDate(value?: string): string {
  return portalFormatDate(value);
}
export function getPaymentSubmissions(reg: StudentRegistration) {
  return getStudentPayments(reg);
}
export function getStudentReceipts(reg: StudentRegistration) {
  return getReceiptsForStudent(reg);
}
