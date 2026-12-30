// BACKEND INTEGRATION POINT: Replace localStorage mock with real JWT/session authentication
export interface RegistrationData {
  // Personal
  fullName: string;
  phone: string;
  email: string;
  dob: string;
  gender: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  profilePhoto?: string;
  // Education
  qualification: string;
  degree: string;
  institution: string;
  university: string;
  yearOfCompletion: string;
  // Course
  courseId: string;
  mode?: string;
  duration?: string;
  supplyStatus?: 'No' | 'Yes' | '';
  // Payment
  paymentStatus: 'pending' | 'success' | 'failed';
  registrationStatus: 'incomplete' | 'completed';
  registrationId?: string;
  paymentId?: string;
  transactionId?: string;
  paymentDate?: string;
  paymentAmount?: number;
  paymentScreenshot?: string;
  registrationDate?: string;
  certificateFileName?: string;
  certificateFileSize?: string;
  governmentIdFileName?: string;
  governmentIdFileSize?: string;
  governmentId?: string;
  qualificationCertificate?: string;
  governmentIdDocument?: string;
  profilePhotoName?: string;
  profilePhotoSize?: string;
}
const STORAGE_KEYS = {
  LOGGED_IN: 'evolve_mockLoggedIn',
  STUDENT_ID: 'evolve_studentId',
  COURSE_ID: 'evolve_courseId',
  STUDENT_NAME: 'evolve_studentName',
  STUDENT_PHONE: 'evolve_studentPhone',
  REGISTRATION: 'evolve_registration',
};
export const authStore = {
  login(studentId: string, courseId: string, name: string, phone: string) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.LOGGED_IN, 'true');
    localStorage.setItem(STORAGE_KEYS.STUDENT_ID, studentId);
    localStorage.setItem(STORAGE_KEYS.COURSE_ID, courseId);
    localStorage.setItem(STORAGE_KEYS.STUDENT_NAME, name);
    localStorage.setItem(STORAGE_KEYS.STUDENT_PHONE, phone);
  },
  loginFromRegistration(registration?: Partial<RegistrationData>) {
    const reg = registration || this.getRegistration();
    this.login(
      reg.registrationId || reg.phone || '',
      reg.courseId || '',
      reg.fullName || '',
      reg.phone || '',
    );
    this.saveRegistration(reg);
  },
  logout() {
    if (typeof window === 'undefined') return;
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  },
  isLoggedIn(): boolean {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(STORAGE_KEYS.LOGGED_IN) === 'true';
  },
  getStudentId(): string {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem(STORAGE_KEYS.STUDENT_ID) || '';
  },
  getCourseId(): string {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem(STORAGE_KEYS.COURSE_ID) || '';
  },
  getStudentName(): string {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem(STORAGE_KEYS.STUDENT_NAME) || '';
  },
  getStudentPhone(): string {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem(STORAGE_KEYS.STUDENT_PHONE) || '';
  },
  saveRegistration(data: Partial<RegistrationData>) {
    if (typeof window === 'undefined') return;
    const existing = this.getRegistration();
    localStorage.setItem(STORAGE_KEYS.REGISTRATION, JSON.stringify({ ...existing, ...data }));
  },
  getRegistration(): Partial<RegistrationData> {
    if (typeof window === 'undefined') return {};
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.REGISTRATION) || '{}');
    } catch {
      return {};
    }
  },
  clearRegistration() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.REGISTRATION);
  },
};
