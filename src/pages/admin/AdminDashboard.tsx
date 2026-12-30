import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3, BookOpen, CreditCard, FileBadge2, GraduationCap, LogOut, Menu,
  Megaphone, PackageOpen, Receipt, Settings, ShieldCheck, Target, UserCog,
  UserPlus, Users, X, Bell, CheckCircle2, Upload, PanelLeftClose, PanelLeftOpen,
  Search, Filter, Eye, FileText, MapPin, Phone, Mail, CalendarDays, Download,
  Check, Ban, Clock3, ChevronRight, Award, Briefcase, Activity, RefreshCw,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import EvolveBrandLogo from '@/components/EvolveBrandLogo';
import EvolveLogoMark from '@/components/EvolveLogoMark';
import { adminLogout, verifyAdminSession } from '@/lib/adminAuth';
import { getFirebaseAuth } from '@/lib/firebase/app';
import { COURSES, MODULES, MATERIALS } from '@/lib/mockData';
import {
  formatDate, formatDateTime, getPayments, getReceipts, getRegistrations,
  savePayments, saveReceipts, saveRegistrationRecord,
  saveAnnouncements, getAnnouncements,
  RegistrationRecord, PaymentSubmission, ReceiptRecord,
} from '@/lib/portalStore';
import { toast } from 'sonner';

type Section =
  | 'dashboard' | 'students' | 'registrations' | 'courses' | 'content'
  | 'payments' | 'certificates' | 'placement' | 'progress' | 'announcements'
  | 'profile' | 'settings';

const qrKey = 'evolve_payment_qr';
const certKey = 'evolve_certificates';
const sidebarWidthKey = 'evolve_admin_sidebar_width';
const sidebarCollapsedKey = 'evolve_admin_sidebar_collapsed';

const nav: [Section, string, any][] = [
  ['dashboard', 'Dashboard', BarChart3],
  ['students', 'Students', Users],
  ['registrations', 'Registrations', UserPlus],
  ['courses', 'Courses', BookOpen],
  ['content', 'Course Content', PackageOpen],
  ['payments', 'Payments', CreditCard],
  ['certificates', 'Certificates', FileBadge2],
  ['placement', 'Placement', Target],
  ['progress', 'Student Progress', GraduationCap],
  ['announcements', 'Announcements', Megaphone],
  ['profile', 'Admin Profile', UserCog],
  ['settings', 'Settings', Settings],
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '');
    return value ?? fallback;
  } catch {
    return fallback;
  }
}
function writeJson<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getCourse(reg?: RegistrationRecord) {
  return COURSES.find(c => c.id === reg?.courseId);
}
function feeForDuration(duration?: string) {
  if (duration === '3 Months') return 30000;
  if (duration === '6 Months') return 55000;
  return 0;
}

function StatCard({ label, value, icon: Icon, sub, onClick }: {
  label: string; value: string | number; icon: any; sub: string; onClick?: () => void;
}) {
  return (
    <button onClick={onClick} className="bg-white rounded-2xl border border-border p-5 text-left card-hover w-full">
      <div className="w-11 h-11 rounded-xl bg-brand-soft flex items-center justify-center">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <p className="text-2xl font-extrabold mt-5">{value}</p>
      <p className="text-sm text-muted-foreground mt-1">{label}</p>
      <p className="text-xs text-primary mt-2">{sub}</p>
    </button>
  );
}

function StatusBadge({ status }: { status?: string }) {
  const tone =
    status === 'Approved' || status === 'Active' || status === 'Completed' || status === 'Issued'
      ? 'bg-emerald-50 text-emerald-700'
      : status === 'Rejected' || status === 'Blocked'
        ? 'bg-red-50 text-red-700'
        : 'bg-amber-50 text-amber-700';
  return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${tone}`}>
    {status === 'Approved' || status === 'Active' || status === 'Issued' ? <CheckCircle2 className="w-3 h-3" /> : <Clock3 className="w-3 h-3" />}
    {status || 'Pending'}
  </span>;
}

function EmptyState({ icon: Icon, title, text }: { icon: any; title: string; text: string }) {
  return <div className="bg-white rounded-2xl border border-dashed border-border p-12 text-center">
    <Icon className="w-10 h-10 text-primary mx-auto mb-3" />
    <h3 className="font-bold">{title}</h3>
    <p className="text-sm text-muted-foreground mt-1 max-w-lg mx-auto">{text}</p>
  </div>;
}

function Field({ label, value }: { label: string; value?: React.ReactNode }) {
  return <div>
    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
    <p className="text-sm font-semibold mt-1 break-words">{value || '—'}</p>
  </div>;
}

function RegistrationDetails({ registration, onClose }: { registration: RegistrationRecord; onClose: () => void }) {
  const course = getCourse(registration);
  const docs = registration.documents || {};
  return (
    <div className="fixed inset-0 z-[80] bg-black/40 flex items-center justify-center p-4" onMouseDown={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[92vh] overflow-hidden" onMouseDown={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <div>
            <p className="text-xs text-primary font-bold uppercase tracking-widest">Student Registration</p>
            <h2 className="text-xl font-extrabold mt-1">{registration.fullName || 'Student'}</h2>
            <p className="text-xs text-muted-foreground mt-1">{registration.registrationId || registration.id}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-muted"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 lg:p-7 overflow-y-auto max-h-[calc(92vh-86px)] space-y-6">
          <div className="grid md:grid-cols-[auto_1fr] gap-5">
            <div className="w-28 h-28 rounded-2xl bg-brand-soft border border-primary/10 overflow-hidden flex items-center justify-center">
              {registration.profilePhoto ? <img src={registration.profilePhoto} alt="" className="w-full h-full object-cover" /> : <Users className="w-10 h-10 text-primary/50" />}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <Field label="Status" value={<StatusBadge status={registration.adminStatus || registration.registrationStatus} />} />
              <Field label="Course" value={course?.name} />
              <Field label="Mode" value={registration.mode} />
              <Field label="Duration" value={registration.duration} />
              <Field label="Registration ID" value={registration.registrationId} />
              <Field label="Registration Date" value={formatDate(registration.registrationDate || registration.paymentDate)} />
              <Field label="Registration Fee" value={registration.paymentAmount ? `₹${registration.paymentAmount.toLocaleString('en-IN')}` : '₹2,000'} />
              <Field label="Payment Status" value={registration.paymentStatus} />
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-border p-5">
              <h3 className="font-bold mb-4 flex items-center gap-2"><UserCog className="w-4 h-4 text-primary" />Personal Information</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Full Name" value={registration.fullName} />
                <Field label="Phone" value={registration.phone && `+91 ${registration.phone}`} />
                <Field label="Email" value={registration.email} />
                <Field label="Date of Birth" value={registration.dob} />
                <Field label="Gender" value={registration.gender} />
                <Field label="PIN Code" value={registration.pinCode} />
                <Field label="City" value={registration.city} />
                <Field label="State" value={registration.state} />
                <div className="sm:col-span-2"><Field label="Address" value={registration.address} /></div>
              </div>
            </div>
            <div className="rounded-2xl border border-border p-5">
              <h3 className="font-bold mb-4 flex items-center gap-2"><GraduationCap className="w-4 h-4 text-primary" />Education</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Qualification" value={registration.qualification} />
                <Field label="Degree / Program" value={registration.degree} />
                <Field label="Institution" value={registration.institution} />
                <Field label="University" value={registration.university} />
                <Field label="Year of Completion" value={registration.yearOfCompletion} />
                <Field label="Supply / Arrear" value={registration.supplyStatus} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border p-5">
            <h3 className="font-bold mb-4 flex items-center gap-2"><FileText className="w-4 h-4 text-primary" />Documents</h3>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                ['Profile Photo', docs.profilePhoto || (registration.profilePhoto ? { dataUrl: registration.profilePhoto, name: registration.profilePhotoName, size: registration.profilePhotoSize } : undefined)],
                ['Qualification Certificate', docs.qualificationCertificate || (registration.qualificationCertificate ? { dataUrl: registration.qualificationCertificate, name: registration.certificateFileName, size: registration.certificateFileSize } : undefined)],
                ['Government ID', docs.governmentId || (registration.governmentIdDocument ? { dataUrl: registration.governmentIdDocument, name: registration.governmentIdFileName, size: registration.governmentIdFileSize } : undefined)],
              ].map(([label, doc]: any) => (
                <div key={label as string} className="rounded-xl bg-brand-soft/50 p-4">
                  <p className="text-xs font-semibold text-muted-foreground">{label as string}</p>
                  <p className="text-sm font-semibold mt-2 truncate">{doc?.name || 'Not uploaded'}</p>
                  <p className="text-xs text-muted-foreground mt-1">{doc?.size || ''}</p>
                  {doc?.dataUrl && <a href={doc.dataUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary font-semibold mt-3"><Eye className="w-3.5 h-3.5" />View document</a>}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-primary/15 bg-brand-soft p-5">
            <h3 className="font-bold mb-2">Selected Course & Fee</h3>
            <div className="grid sm:grid-cols-4 gap-4">
              <Field label="Course" value={course?.name} />
              <Field label="Mode" value={registration.mode} />
              <Field label="Duration" value={registration.duration} />
              <Field label="Course Fee" value={`₹${feeForDuration(registration.duration).toLocaleString('en-IN')} + GST`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [section, setSection] = useState<Section>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [payments, setPayments] = useState<PaymentSubmission[]>([]);
  const [receipts, setReceipts] = useState<ReceiptRecord[]>([]);
  const [selectedRegistration, setSelectedRegistration] = useState<RegistrationRecord | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [announcement, setAnnouncement] = useState('');
  const [announcementCourse, setAnnouncementCourse] = useState('All Students');
  const [qr, setQr] = useState(() => localStorage.getItem(qrKey) || '');
  const [sidebarWidth, setSidebarWidth] = useState(() => Number(localStorage.getItem(sidebarWidthKey) || 280));
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem(sidebarCollapsedKey) === '1');
  const [resizing, setResizing] = useState(false);
  const [screenshot, setScreenshot] = useState<string | null>(null);

  const refresh = () => {
    setRegistrations(getRegistrations());
    setPayments(getPayments());
    setReceipts(getReceipts());
  };

  useEffect(() => {
    let active = true;
    void verifyAdminSession().then(ok => {
      if (!active) return;
      if (!ok) navigate('/admin/login', { replace: true });
      else refresh();
    }).catch(() => navigate('/admin/login', { replace: true }));
    return () => { active = false; };
  }, [navigate]);

  useEffect(() => {
    if (!resizing) return;
    const move = (e: MouseEvent) => setSidebarWidth(Math.min(380, Math.max(230, e.clientX)));
    const up = () => setResizing(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
  }, [resizing]);

  useEffect(() => {
    localStorage.setItem(sidebarWidthKey, String(sidebarWidth));
    localStorage.setItem(sidebarCollapsedKey, sidebarCollapsed ? '1' : '0');
  }, [sidebarWidth, sidebarCollapsed]);

  const pendingPayments = payments.filter(p => p.status === 'Pending Review');
  const pendingRegistrations = registrations.filter(r => (r.adminStatus || r.registrationStatus) === 'Pending Review');
  const approvedStudents = registrations.filter(r => (r.adminStatus || r.registrationStatus) === 'Approved');
  const activeCount = registrations.filter(r => r.paymentStatus === 'success' || r.adminStatus === 'Approved').length;

  const filteredStudents = useMemo(() => registrations.filter(r => {
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || [r.fullName, r.email, r.phone, r.registrationId, getCourse(r)?.name].some(v => String(v || '').toLowerCase().includes(q));
    const status = r.adminStatus || r.registrationStatus || 'Pending Review';
    const matchesStatus = statusFilter === 'All' || status === statusFilter;
    const matchesPayment = paymentFilter === 'All' || r.paymentStatus === paymentFilter;
    return matchesSearch && matchesStatus && matchesPayment;
  }), [registrations, search, statusFilter, paymentFilter]);

  const logout = async () => {
    await adminLogout();
    navigate('/admin/login', { replace: true });
  };
  const go = (s: Section) => {
    setSection(s);
    setMobileOpen(false);
  };

  const approvePayment = (payment: PaymentSubmission) => {
    const receiptId = `REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const reviewedAt = new Date().toISOString();
    const nextPayments = payments.map(p => p.id === payment.id
      ? { ...p, status: 'Approved' as const, receiptId, emailStatus: 'Queued' as const, reviewedAt }
      : p);
    setPayments(nextPayments);
    savePayments(nextPayments);

    const registration = registrations.find(r => r.registrationId === payment.registrationId || r.email === payment.email);
    if (registration) {
      const updated = {
        ...registration,
        paymentStatus: 'success' as const,
        registrationStatus: 'completed' as const,
        adminStatus: 'Approved' as const,
        adminNote: 'Registration payment verified by administrator.',
      };
      saveRegistrationRecord(updated);
      setRegistrations(getRegistrations());
    }

    const receipt: ReceiptRecord = {
      id: receiptId,
      paymentId: payment.id,
      registrationId: payment.registrationId,
      studentName: payment.name,
      email: payment.email,
      phone: payment.phone,
      amount: payment.amount,
      course: payment.course,
      courseId: payment.courseId,
      duration: payment.duration,
      mode: payment.mode,
      method: 'UPI / QR',
      createdAt: reviewedAt,
      emailStatus: 'Queued',
    };
    const nextReceipts = [receipt, ...receipts.filter(r => r.paymentId !== payment.id)];
    setReceipts(nextReceipts);
    saveReceipts(nextReceipts);
    toast.success(`Payment approved. Receipt ${receiptId} generated and email queued.`);
  };

  const rejectPayment = (payment: PaymentSubmission) => {
    const note = window.prompt('Optional rejection reason:', 'Payment proof could not be verified.');
    const next = payments.map(p => p.id === payment.id
      ? { ...p, status: 'Rejected' as const, reviewedAt: new Date().toISOString(), reviewNote: note || '' }
      : p);
    setPayments(next);
    savePayments(next);
    const registration = registrations.find(r => r.registrationId === payment.registrationId || r.email === payment.email);
    if (registration) {
      saveRegistrationRecord({
        ...registration,
        paymentStatus: 'failed',
        adminStatus: 'Rejected',
        adminNote: note || 'Payment proof rejected.',
      });
      setRegistrations(getRegistrations());
    }
    toast.info('Payment marked as rejected.');
  };

  const approveRegistration = (registration: RegistrationRecord) => {
    saveRegistrationRecord({
      ...registration,
      adminStatus: 'Approved',
      adminNote: 'Registration details reviewed by administrator.',
    });
    setRegistrations(getRegistrations());
    toast.success(`${registration.fullName || 'Student'} registration approved.`);
  };

  const rejectRegistration = (registration: RegistrationRecord) => {
    const note = window.prompt('Optional rejection reason:', 'Please correct the registration details.');
    saveRegistrationRecord({
      ...registration,
      adminStatus: 'Rejected',
      adminNote: note || 'Registration rejected by administrator.',
    });
    setRegistrations(getRegistrations());
    toast.info('Registration rejected.');
  };

  const issueCertificate = (registration: RegistrationRecord) => {
    const existing = readJson<any[]>(certKey, []);
    if (existing.some(c => c.registrationId === registration.registrationId)) {
      toast.info('Certificate already issued for this student.');
      return;
    }
    const certificate = {
      id: `CERT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      registrationId: registration.registrationId,
      studentName: registration.fullName,
      course: getCourse(registration)?.name,
      issuedAt: new Date().toISOString(),
      status: 'Issued',
    };
    writeJson(certKey, [certificate, ...existing]);
    toast.success(`Certificate ${certificate.id} issued.`);
  };

  const publishAnnouncement = () => {
    if (!announcement.trim()) return;
    const items = getAnnouncements();
    saveAnnouncements([{
      id: `ANN-${Date.now()}`,
      title: announcement.trim(),
      message: announcement.trim(),
      audience: announcementCourse,
      createdAt: new Date().toISOString(),
    }, ...items]);
    setAnnouncement('');
    toast.success(`Announcement published to ${announcementCourse}.`);
  };

  const uploadQr = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const value = String(reader.result || '');
      setQr(value);
      localStorage.setItem(qrKey, value);
      toast.success('Payment QR updated.');
    };
    reader.readAsDataURL(file);
  };

  const menu = useMemo(() => nav.map(([id, label, Icon]) => (
    <button
      key={id}
      title={sidebarCollapsed ? label : undefined}
      onClick={() => go(id)}
      className={`sidebar-item w-full text-left ${section === id ? 'active' : ''} ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span className={sidebarCollapsed ? 'hidden' : 'block'}>{label}</span>
      {id === 'payments' && pendingPayments.length > 0 && !sidebarCollapsed && (
        <span className="ml-auto bg-primary text-white text-[10px] rounded-full px-2 py-0.5">{pendingPayments.length}</span>
      )}
      {id === 'registrations' && pendingRegistrations.length > 0 && !sidebarCollapsed && (
        <span className="ml-auto bg-amber-500 text-white text-[10px] rounded-full px-2 py-0.5">{pendingRegistrations.length}</span>
      )}
    </button>
  )), [section, sidebarCollapsed, pendingPayments.length, pendingRegistrations.length]);

  return (
    <div className="min-h-screen bg-brand-soft flex">
      <aside
        style={{ '--admin-sidebar-width': `${sidebarCollapsed ? 82 : sidebarWidth}px` } as React.CSSProperties}
        className={`admin-sidebar fixed lg:static z-40 inset-y-0 left-0 bg-white border-r border-border flex flex-col transition-[transform,width] duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className={`h-20 px-4 flex items-center border-b border-border ${sidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
          {sidebarCollapsed ? <img  src="/logo.png" alt="Evolve Admin" className="h-10 w-10 object-contain"/> : <EvolveBrandLogo className="justify-start" />}
          <div className="flex items-center gap-1">
            {!sidebarCollapsed && <button title="Collapse sidebar" className="hidden lg:flex p-2 rounded-lg text-muted-foreground hover:bg-brand-soft hover:text-primary" onClick={() => setSidebarCollapsed(true)}><PanelLeftClose className="w-4 h-4" /></button>}
            {sidebarCollapsed && <button title="Expand sidebar" className="hidden lg:flex p-2 rounded-lg text-primary hover:bg-brand-soft" onClick={() => setSidebarCollapsed(false)}><PanelLeftOpen className="w-4 h-4" /></button>}
            <button className="lg:hidden p-2 rounded-lg" onClick={() => setMobileOpen(false)}><X className="w-5 h-5" /></button>
          </div>
        </div>
        {!sidebarCollapsed && <div className="px-5 py-2 text-[10px] uppercase tracking-[0.2em] text-primary font-bold">Administrator Portal</div>}
        <nav className={`p-4 space-y-1 flex-1 overflow-y-auto ${sidebarCollapsed ? 'px-3' : ''}`}>{menu}</nav>
        <div className={`p-4 border-t border-border ${sidebarCollapsed ? 'px-3' : ''}`}>
          <button title={sidebarCollapsed ? 'Logout' : undefined} onClick={logout} className={`sidebar-item w-full text-left text-red-500 hover:bg-red-50 ${sidebarCollapsed ? 'justify-center px-2' : ''}`}><LogOut className="w-4 h-4 shrink-0" /><span className={sidebarCollapsed ? 'hidden' : 'block'}>Logout</span></button>
        </div>
        <div onMouseDown={() => setResizing(true)} className={`admin-sidebar-resizer hidden lg:block ${resizing ? 'resizing' : ''}`} title="Drag to resize sidebar" />
      </aside>

      {mobileOpen && <button aria-label="Close menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-black/20 lg:hidden" />}

      <main className="flex-1 min-w-0">
        <header className="h-20 bg-white border-b border-border px-5 lg:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-2 rounded-lg hover:bg-brand-soft" onClick={() => setMobileOpen(true)}><Menu className="w-5 h-5" /></button>
            <div>
              <h1 className="text-xl font-bold">{nav.find(n => n[0] === section)?.[1]}</h1>
              <p className="text-xs text-muted-foreground">Evolve Robotics administration</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={refresh} title="Refresh data" className="p-2 rounded-xl hover:bg-brand-soft"><RefreshCw className="w-4 h-4 text-muted-foreground" /></button>
            <button onClick={() => go('payments')} className="relative p-2 rounded-xl bg-brand-soft"><Bell className="w-5 h-5 text-primary" />{pendingPayments.length > 0 && <span className="absolute -top-1 -right-1 min-w-4 h-4 rounded-full bg-primary text-white text-[9px] px-1 flex items-center justify-center">{pendingPayments.length}</span>}</button>
            <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-brand-soft text-primary text-xs font-semibold"><ShieldCheck className="w-4 h-4" />Admin access</div>
            <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center"> <img src="/logo.png" alt="Evolve Admin" className="w-full h-full object-contain"/> </div>
          </div>
        </header>

        <section className="p-5 lg:p-8">
          {section === 'dashboard' && (
            <div className="space-y-7">
              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard label="Total Registrations" value={registrations.length} sub="All submitted applications" icon={Users} onClick={() => go('registrations')} />
                <StatCard label="Approved Students" value={activeCount} sub="Ready for student access" icon={GraduationCap} onClick={() => go('students')} />
                <StatCard label="New Registrations" value={registrations.filter(r => r.registrationDate && new Date(r.registrationDate).getMonth() === new Date().getMonth()).length} sub="Current month" icon={UserPlus} onClick={() => go('registrations')} />
                <StatCard label="Payment Reviews" value={pendingPayments.length} sub="Require admin action" icon={CreditCard} onClick={() => go('payments')} />
              </div>

              <div className="grid xl:grid-cols-[1.55fr_1fr] gap-5">
                <div className="bg-white rounded-2xl border border-border overflow-hidden">
                  <div className="p-5 border-b border-border flex items-center justify-between">
                    <div><h2 className="font-bold">Recent Registrations</h2><p className="text-xs text-muted-foreground mt-1">Latest student applications</p></div>
                    <button onClick={() => go('registrations')} className="text-xs font-semibold text-primary">View all</button>
                  </div>
                  {registrations.length === 0 ? <div className="p-10 text-center text-sm text-muted-foreground">No registrations yet. Once a student completes registration, the record will appear here.</div> :
                    <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-brand-soft/60"><tr><th className="text-left p-4">Student</th><th className="text-left p-4">Course</th><th className="text-left p-4">Submitted</th><th className="text-left p-4">Status</th></tr></thead>
                      <tbody>{registrations.slice(0, 6).map(r => <tr key={r.id} className="border-t border-border hover:bg-brand-soft/30 cursor-pointer" onClick={() => setSelectedRegistration(r)}>
                        <td className="p-4 font-semibold">{r.fullName || '—'}<span className="block text-xs font-normal text-muted-foreground">{r.phone}</span></td>
                        <td className="p-4 text-muted-foreground">{getCourse(r)?.name || r.courseId}</td>
                        <td className="p-4 text-xs text-muted-foreground">{formatDate(r.registrationDate || r.paymentDate)}</td>
                        <td className="p-4"><StatusBadge status={r.adminStatus || r.registrationStatus} /></td>
                      </tr>)}</tbody></table></div>}
                </div>

                <div className="bg-white rounded-2xl border border-border p-5">
                  <h2 className="font-bold">Action Center</h2>
                  <p className="text-xs text-muted-foreground mt-1 mb-5">Items that need administrator attention</p>
                  <div className="space-y-2">
                    <button onClick={() => go('payments')} className="w-full p-3 rounded-xl bg-brand-soft flex items-center gap-3 text-left"><CreditCard className="w-4 h-4 text-primary" /><span className="flex-1 text-sm font-semibold">Payment proofs to review</span><b className="text-primary">{pendingPayments.length}</b><ChevronRight className="w-4 h-4" /></button>
                    <button onClick={() => go('registrations')} className="w-full p-3 rounded-xl bg-brand-soft flex items-center gap-3 text-left"><UserPlus className="w-4 h-4 text-primary" /><span className="flex-1 text-sm font-semibold">Registrations to review</span><b className="text-primary">{pendingRegistrations.length}</b><ChevronRight className="w-4 h-4" /></button>
                    <button onClick={() => go('certificates')} className="w-full p-3 rounded-xl bg-brand-soft flex items-center gap-3 text-left"><Award className="w-4 h-4 text-primary" /><span className="flex-1 text-sm font-semibold">Certificate-ready students</span><b className="text-primary">{approvedStudents.length}</b><ChevronRight className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-border p-5"><Activity className="w-5 h-5 text-primary" /><p className="text-2xl font-extrabold mt-4">{COURSES.length}</p><p className="text-sm text-muted-foreground">Course programs</p></div>
                <div className="bg-white rounded-2xl border border-border p-5"><PackageOpen className="w-5 h-5 text-primary" /><p className="text-2xl font-extrabold mt-4">{MODULES.length}</p><p className="text-sm text-muted-foreground">Learning modules</p></div>
                <div className="bg-white rounded-2xl border border-border p-5"><FileText className="w-5 h-5 text-primary" /><p className="text-2xl font-extrabold mt-4">{MATERIALS.length}</p><p className="text-sm text-muted-foreground">Learning materials</p></div>
              </div>
            </div>
          )}

          {section === 'students' && (
            <div className="space-y-5">
              <div><h2 className="text-2xl font-extrabold">Students</h2><p className="text-sm text-muted-foreground mt-1">Search, inspect and manage registered student records.</p></div>
              <div className="bg-white rounded-2xl border border-border p-4 flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><input value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-10" placeholder="Search by name, phone, email, registration ID or course" /></div>
                <div className="relative"><Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input-field pl-10 min-w-48"><option>All</option><option>Pending Review</option><option>Approved</option><option>Rejected</option></select></div>
                <select value={paymentFilter} onChange={e => setPaymentFilter(e.target.value)} className="input-field min-w-44"><option value="All">All Payments</option><option value="pending">Pending</option><option value="success">Successful</option><option value="failed">Failed</option></select>
              </div>
              {filteredStudents.length === 0 ? <EmptyState icon={Users} title="No student records found" text="Student records will appear automatically when registrations are completed." /> :
                <div className="bg-white rounded-2xl border border-border overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-brand-soft/60"><tr><th className="text-left p-4">Student</th><th className="text-left p-4">Contact</th><th className="text-left p-4">Course</th><th className="text-left p-4">Enrollment</th><th className="text-left p-4">Payment</th><th className="p-4"></th></tr></thead><tbody>
                  {filteredStudents.map(r => <tr key={r.id} className="border-t border-border hover:bg-brand-soft/30">
                    <td className="p-4"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-brand-soft overflow-hidden flex items-center justify-center text-primary font-bold">{r.profilePhoto ? <img src={r.profilePhoto} alt="" className="w-full h-full object-cover" /> : (r.fullName || 'S').slice(0, 1)}</div><div><p className="font-semibold">{r.fullName || '—'}</p><p className="text-xs text-muted-foreground">{r.registrationId || r.id}</p></div></div></td>
                    <td className="p-4"><p>{r.phone}</p><p className="text-xs text-muted-foreground">{r.email}</p></td>
                    <td className="p-4"><p className="font-medium">{getCourse(r)?.name || r.courseId}</p><p className="text-xs text-muted-foreground">{r.duration} · {r.mode}</p></td>
                    <td className="p-4"><StatusBadge status={r.adminStatus || r.registrationStatus} /><p className="text-xs text-muted-foreground mt-1">{formatDate(r.registrationDate)}</p></td>
                    <td className="p-4"><StatusBadge status={r.paymentStatus === 'success' ? 'Approved' : r.paymentStatus === 'failed' ? 'Rejected' : 'Pending'} /></td>
                    <td className="p-4 text-right"><button onClick={() => setSelectedRegistration(r)} className="btn-outline px-3 py-2 text-xs inline-flex items-center gap-1"><Eye className="w-3.5 h-3.5" />View</button></td>
                  </tr>)}
                </tbody></table></div></div>}
            </div>
          )}

          {section === 'registrations' && (
            <div className="space-y-5">
              <div><h2 className="text-2xl font-extrabold">Registrations</h2><p className="text-sm text-muted-foreground mt-1">Verify personal details, education, documents and course selections before approval.</p></div>
              {registrations.length === 0 ? <EmptyState icon={UserPlus} title="No registrations yet" text="Completed student registrations will be listed here." /> :
                <div className="grid gap-4">{registrations.map(r => <div key={r.id} className="bg-white rounded-2xl border border-border p-5">
                  <div className="flex flex-col xl:flex-row xl:items-center gap-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0"><div className="w-12 h-12 rounded-xl bg-brand-soft overflow-hidden flex items-center justify-center text-primary font-bold">{r.profilePhoto ? <img src={r.profilePhoto} alt="" className="w-full h-full object-cover" /> : (r.fullName || 'S').slice(0, 1)}</div><div className="min-w-0"><p className="font-bold truncate">{r.fullName || 'Student'}</p><p className="text-xs text-muted-foreground">{r.email} · {r.phone}</p><p className="text-xs text-muted-foreground mt-1">{getCourse(r)?.name || r.courseId} · {r.duration} · {r.mode}</p></div></div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 xl:w-[520px]"><Field label="Registration ID" value={r.registrationId} /><Field label="Submitted" value={formatDate(r.registrationDate || r.paymentDate)} /><Field label="Payment" value={<StatusBadge status={r.paymentStatus === 'success' ? 'Approved' : r.paymentStatus === 'failed' ? 'Rejected' : 'Pending'} />} /><Field label="Review" value={<StatusBadge status={r.adminStatus || r.registrationStatus} />} /></div>
                    <div className="flex gap-2"><button onClick={() => setSelectedRegistration(r)} className="btn-outline px-3 py-2 text-xs flex items-center gap-1"><Eye className="w-3.5 h-3.5" />Details</button>{(r.adminStatus || r.registrationStatus) !== 'Approved' && <button onClick={() => approveRegistration(r)} className="btn-primary px-3 py-2 text-xs flex items-center gap-1"><Check className="w-3.5 h-3.5" />Approve</button>}{(r.adminStatus || r.registrationStatus) !== 'Rejected' && <button onClick={() => rejectRegistration(r)} className="btn-outline px-3 py-2 text-xs text-red-600"><Ban className="w-3.5 h-3.5" /></button>}</div>
                  </div>
                </div>)}</div>}
            </div>
          )}

          {section === 'courses' && (
            <div className="space-y-5">
              <div><h2 className="text-2xl font-extrabold">Courses</h2><p className="text-sm text-muted-foreground mt-1">Course catalogue and registration pricing.</p></div>
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{COURSES.map(c => {
                const enrolled = registrations.filter(r => r.courseId === c.id).length;
                return <div key={c.id} className="rounded-2xl border border-border p-5 bg-white">
                  <div className="w-10 h-10 rounded-xl bg-brand-soft flex items-center justify-center"><BookOpen className="w-5 h-5 text-primary" /></div>
                  <h3 className="font-bold mt-4">{c.name}</h3><p className="text-xs text-muted-foreground mt-1">{c.category}</p>
                  <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{c.description}</p>
                  <div className="mt-4 space-y-2 text-sm"><div className="flex justify-between"><span>3 Months</span><b>₹30,000 + GST</b></div><div className="flex justify-between"><span>6 Months</span><b>₹55,000 + GST</b></div><div className="flex justify-between"><span>Registration</span><b>₹2,000</b></div></div>
                  <div className="mt-4 pt-4 border-t border-border flex justify-between text-xs"><span className="text-muted-foreground">Registered students</span><b className="text-primary">{enrolled}</b></div>
                </div>;
              })}</div>
            </div>
          )}

          {section === 'content' && (
            <div className="space-y-5">
              <div><h2 className="text-2xl font-extrabold">Course Content</h2><p className="text-sm text-muted-foreground mt-1">Current frontend catalogue; backend can replace these collections with admin-managed content.</p></div>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-border p-5"><PackageOpen className="w-5 h-5 text-primary" /><p className="text-2xl font-extrabold mt-4">{MODULES.length}</p><p className="text-sm font-semibold">Modules</p><p className="text-xs text-muted-foreground mt-1">Across all courses</p></div>
                <div className="bg-white rounded-2xl border border-border p-5"><FileText className="w-5 h-5 text-primary" /><p className="text-2xl font-extrabold mt-4">{MATERIALS.length}</p><p className="text-sm font-semibold">Materials</p><p className="text-xs text-muted-foreground mt-1">PDF, PPT and documents</p></div>
                <div className="bg-white rounded-2xl border border-border p-5"><Activity className="w-5 h-5 text-primary" /><p className="text-2xl font-extrabold mt-4">{COURSES.length}</p><p className="text-sm font-semibold">Programs</p><p className="text-xs text-muted-foreground mt-1">Published courses</p></div>
              </div>
              <div className="grid lg:grid-cols-2 gap-4">{COURSES.map(c => <div key={c.id} className="bg-white rounded-2xl border border-border p-5"><h3 className="font-bold">{c.name}</h3><div className="mt-4 space-y-2">{MODULES.filter(m => m.courseId === c.id).map(m => <div key={m.id} className="flex items-center gap-3 p-3 rounded-xl bg-brand-soft/50"><div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-xs font-bold text-primary">{m.number}</div><div className="flex-1"><p className="text-sm font-semibold">{m.name}</p><p className="text-xs text-muted-foreground">{m.duration} · {m.materials} materials</p></div><ChevronRight className="w-4 h-4 text-muted-foreground" /></div>)}</div></div>)}</div>
            </div>
          )}

          {section === 'payments' && (
            <div className="space-y-5">
              <div><h2 className="text-2xl font-extrabold">Payments & Receipts</h2><p className="text-sm text-muted-foreground mt-1">Verify registration-fee screenshots, approve payments and generate official receipts.</p></div>
              {payments.length === 0 ? <EmptyState icon={CreditCard} title="No payment submissions" text="Payment proof uploads will appear here for verification." /> :
                <div className="space-y-3">{payments.map(p => <div key={p.id} className="bg-white border border-border rounded-2xl p-5">
                  <div className="flex flex-col xl:flex-row xl:items-center gap-4">
                    <div className="flex-1 min-w-0"><div className="flex items-center gap-2 flex-wrap"><b>{p.name}</b><StatusBadge status={p.status} /></div><p className="text-xs text-muted-foreground mt-1">{p.email} · {p.phone}</p><p className="text-sm mt-2">{p.course} · {p.duration} · {p.mode}</p><p className="text-xs text-muted-foreground mt-1">{p.paymentId || p.id} · Submitted {formatDateTime(p.submittedAt)}</p><p className="font-bold text-primary mt-1">₹{p.amount.toLocaleString('en-IN')}</p></div>
                    {p.screenshot && <button onClick={() => setScreenshot(p.screenshot || null)} className="relative w-24 h-24 rounded-xl overflow-hidden border shrink-0 group"><img src={p.screenshot} alt="Payment proof" className="w-full h-full object-cover" /><span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white"><Eye className="w-5 h-5" /></span></button>}
                    <div className="flex flex-wrap gap-2">{p.status === 'Pending Review' && <><button onClick={() => approvePayment(p)} className="btn-primary px-4 py-2 text-xs flex gap-2 items-center"><Receipt className="w-4 h-4" />Approve & Generate Receipt</button><button onClick={() => rejectPayment(p)} className="btn-outline px-4 py-2 text-xs text-red-600"><Ban className="w-4 h-4" />Reject</button></>}{p.status === 'Approved' && <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1"><CheckCircle2 className="w-4 h-4" />Receipt {p.receiptId} · Email queued</span>}{p.status === 'Rejected' && <span className="text-xs text-red-600 font-semibold">Rejected {p.reviewNote ? `· ${p.reviewNote}` : ''}</span>}</div>
                  </div>
                </div>)}</div>}
            </div>
          )}

          {section === 'certificates' && (
            <div className="space-y-5">
              <div><h2 className="text-2xl font-extrabold">Certificates</h2><p className="text-sm text-muted-foreground mt-1">Issue certificates to approved students. Backend can later generate signed PDF certificates.</p></div>
              {approvedStudents.length === 0 ? <EmptyState icon={Award} title="No certificate-ready students" text="Approve a student registration first." /> :
                <div className="grid lg:grid-cols-2 gap-4">{approvedStudents.map(r => {
                  const certs = readJson<any[]>(certKey, []);
                  const cert = certs.find(c => c.registrationId === r.registrationId);
                  return <div key={r.id} className="bg-white rounded-2xl border border-border p-5 flex items-center gap-4"><div className="w-12 h-12 rounded-xl bg-brand-soft flex items-center justify-center"><Award className="w-5 h-5 text-primary" /></div><div className="flex-1 min-w-0"><p className="font-bold">{r.fullName}</p><p className="text-xs text-muted-foreground">{getCourse(r)?.name}</p><p className="text-xs text-muted-foreground">{cert ? `${cert.id} · ${formatDate(cert.issuedAt)}` : 'Not issued'}</p></div>{cert ? <StatusBadge status="Issued" /> : <button onClick={() => issueCertificate(r)} className="btn-primary px-3 py-2 text-xs flex items-center gap-1"><Award className="w-3.5 h-3.5" />Issue</button>}</div>;
                })}</div>}
            </div>
          )}

          {section === 'placement' && (
            <div className="space-y-5">
              <div><h2 className="text-2xl font-extrabold">Placement</h2><p className="text-sm text-muted-foreground mt-1">Placement opportunities currently available in the portal catalogue.</p></div>
              <div className="grid lg:grid-cols-2 gap-4">{['AI/ML Engineer', 'Data Analyst', 'GenAI Developer', 'Embedded AI Engineer'].map((role, i) => <div key={role} className="bg-white rounded-2xl border border-border p-5"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-brand-soft flex items-center justify-center"><Briefcase className="w-5 h-5 text-primary" /></div><div><h3 className="font-bold">{role}</h3><p className="text-xs text-muted-foreground">Placement opportunity #{i + 1}</p></div><StatusBadge status="Active" /></div><div className="grid grid-cols-2 gap-4 mt-5"><Field label="Eligibility" value="Course completion / assessment" /><Field label="Location" value="India / Hybrid" /></div></div>)}</div>
              <div className="bg-brand-soft rounded-2xl p-5 border border-primary/10"><p className="font-semibold">Backend-ready placement management</p><p className="text-xs text-muted-foreground mt-1">When the backend is connected, this section can store companies, roles, applications, interview stages, outcomes and offer details without changing the student-facing navigation.</p></div>
            </div>
          )}

          {section === 'progress' && (
            <div className="space-y-5">
              <div><h2 className="text-2xl font-extrabold">Student Progress</h2><p className="text-sm text-muted-foreground mt-1">Course-level progress based on the current module catalogue; backend can persist individual completion.</p></div>
              {registrations.length === 0 ? <EmptyState icon={GraduationCap} title="No students yet" text="Student progress will appear after registration." /> :
                <div className="grid lg:grid-cols-2 gap-4">{registrations.map(r => {
                  const mods = MODULES.filter(m => m.courseId === r.courseId);
                  const completed = mods.filter(m => m.status === 'completed').length;
                  const progress = mods.length ? Math.round((completed / mods.length) * 100) : 0;
                  return <div key={r.id} className="bg-white rounded-2xl border border-border p-5"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-brand-soft flex items-center justify-center font-bold text-primary">{(r.fullName || 'S').slice(0, 1)}</div><div className="flex-1"><p className="font-bold">{r.fullName}</p><p className="text-xs text-muted-foreground">{getCourse(r)?.name}</p></div><b className="text-primary">{progress}%</b></div><div className="h-2 bg-muted rounded-full mt-4 overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }} /></div><div className="flex justify-between text-xs text-muted-foreground mt-2"><span>{completed}/{mods.length} modules completed</span><span>{r.duration}</span></div></div>;
                })}</div>}
            </div>
          )}

          {section === 'announcements' && (
            <div className="space-y-5">
              <div><h2 className="text-2xl font-extrabold">Announcements</h2><p className="text-sm text-muted-foreground mt-1">Publish updates that appear in the student portal notification area.</p></div>
              <div className="bg-white rounded-2xl border border-border p-5 space-y-4">
                <textarea value={announcement} onChange={e => setAnnouncement(e.target.value)} className="input-field min-h-32" placeholder="Write an announcement for students..." />
                <div className="flex flex-col sm:flex-row gap-3"><select value={announcementCourse} onChange={e => setAnnouncementCourse(e.target.value)} className="input-field sm:max-w-xs"><option>All Students</option>{COURSES.map(c => <option key={c.id}>{c.name}</option>)}</select><button onClick={publishAnnouncement} className="btn-primary px-5 py-2.5 flex items-center justify-center gap-2"><Megaphone className="w-4 h-4" />Publish Announcement</button></div>
              </div>
              <div className="space-y-3">{getAnnouncements().slice(0, 10).map((a: any) => <div key={a.id} className="bg-white rounded-2xl border border-border p-4"><div className="flex items-center justify-between gap-3"><p className="font-semibold">{a.title}</p><span className="text-xs bg-brand-soft text-primary px-2 py-1 rounded-full">{a.audience}</span></div><p className="text-xs text-muted-foreground mt-2">{formatDateTime(a.createdAt)}</p></div>)}</div>
            </div>
          )}

          {section === 'profile' && (
            <div className="space-y-5">
              <div><h2 className="text-2xl font-extrabold">Admin Profile</h2><p className="text-sm text-muted-foreground mt-1">Current administrator account.</p></div>
              <div className="bg-white rounded-2xl border border-border p-6 grid md:grid-cols-2 gap-5"><Field label="Name" value="Evolve Robotics Admin" /><Field label="Email" value={getFirebaseAuth().currentUser?.email || "Signed-in administrator"} /><Field label="Role" value="Super Admin" /><Field label="Portal Access" value="Full student, payment and content administration" /></div>
            </div>
          )}

          {section === 'settings' && (
            <div className="space-y-5">
              <div><h2 className="text-2xl font-extrabold">System Settings</h2><p className="text-sm text-muted-foreground mt-1">Configure values used by the current frontend. Backend storage will replace local browser storage.</p></div>
              <div className="bg-white rounded-2xl border border-border p-5">
                <h3 className="font-bold flex items-center gap-2"><CreditCard className="w-5 h-5 text-primary" />Payment QR Code</h3>
                <p className="text-xs text-muted-foreground mt-1 mb-4">Students see this QR on the registration payment step.</p>
                <div className="flex flex-col md:flex-row gap-6 items-start">{qr ? <img src={qr} alt="Payment QR" className="w-48 h-48 object-contain border rounded-2xl p-2" /> : <div className="w-48 h-48 rounded-2xl border-2 border-dashed flex items-center justify-center text-center text-xs text-muted-foreground p-4">No payment QR configured.</div>}<div><label className="btn-outline px-4 py-2.5 text-sm flex items-center gap-2 cursor-pointer"><Upload className="w-4 h-4" />Upload QR<input type="file" accept="image/*" className="hidden" onChange={e => uploadQr(e.target.files?.[0])} /></label><p className="text-xs text-muted-foreground mt-3 max-w-sm">Demo stores the QR in browser storage. Backend should store the QR securely and expose it to registration.</p></div></div>
              </div>
              <div className="bg-brand-soft rounded-2xl p-5 border border-primary/10"><p className="font-bold">Firebase deployment status</p><p className="mt-3 text-sm text-muted-foreground">Authentication and staff learning-content workflows use Firebase. Complete the remaining student registration, payments, receipts, certificates and admin data migration before production deployment. See FIREBASE_MIGRATION_STATUS.md.</p></div>
            </div>
          )}
        </section>
      </main>

      {selectedRegistration && <RegistrationDetails registration={selectedRegistration} onClose={() => setSelectedRegistration(null)} />}
      {screenshot && (
        <div className="fixed inset-0 z-[90] bg-black/70 flex items-center justify-center p-5" onClick={() => setScreenshot(null)}>
          <div className="relative max-w-3xl max-h-[90vh]"><button onClick={() => setScreenshot(null)} className="absolute -right-3 -top-3 bg-white rounded-full p-2 shadow"><X className="w-5 h-5" /></button><img src={screenshot} alt="Payment proof" className="max-w-full max-h-[88vh] rounded-2xl object-contain bg-white" /></div>
        </div>
      )}
    </div>
  );
}
