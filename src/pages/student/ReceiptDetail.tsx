import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Mail, Receipt } from 'lucide-react';
import StudentLayout from '@/components/StudentLayout';
import { COURSES } from '@/lib/mockData';
import { getPaymentSubmissions, getStudentRegistration, getStudentReceipts } from './studentData';

export default function ReceiptDetail() {
  const { id } = useParams();
  const reg = getStudentRegistration();
  const generated = getStudentReceipts(reg).find((r:any) => r.paymentId === id || r.id === id);
  const submitted = getPaymentSubmissions(reg).find((p:any) => p.id === id || p.receiptId === id);
  const course = COURSES.find(c => c.name === generated?.course) || COURSES.find(c => c.id === (submitted?.courseId || reg.courseId));
  const amount = Number(generated?.amount ?? submitted?.amount ?? reg.paymentAmount ?? 0);
  const receiptId = generated?.id || submitted?.receiptId || submitted?.id || reg.paymentId || '—';
  const status = generated ? 'Approved' : submitted?.status || reg.paymentStatus || 'Pending';
  const date = generated?.createdAt || submitted?.submittedAt || reg.paymentDate;
  return <StudentLayout><div className="max-w-3xl mx-auto"><Link to="/student/payments" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-5"><ArrowLeft className="w-4 h-4"/>Back to Payments</Link><div className="bg-white rounded-3xl border border-border overflow-hidden shadow-sm"><div className="gradient-primary text-white p-7"><div className="flex justify-between items-start"><div><p className="text-white/70 text-xs uppercase tracking-widest">Evolve Robotics</p><h1 className="text-2xl font-extrabold mt-1">Payment Receipt</h1></div><Receipt className="w-10 h-10 text-white/80"/></div><p className="text-white/70 text-xs mt-6">Receipt No. {receiptId}</p></div><div className="p-7 space-y-6"><div className="grid sm:grid-cols-2 gap-5"><div><p className="text-xs text-muted-foreground">Student</p><p className="font-semibold mt-1">{reg.fullName || 'Student'}</p><p className="text-xs text-muted-foreground mt-1">{reg.email || '—'}</p><p className="text-xs text-muted-foreground mt-1">+91 {reg.phone || '—'}</p></div><div><p className="text-xs text-muted-foreground">Course</p><p className="font-semibold mt-1">{course?.name || submitted?.course || '—'}</p><p className="text-xs text-muted-foreground mt-1">{submitted?.duration || reg.duration || '—'} · {submitted?.mode || reg.mode || '—'}</p></div></div><div className="border-t border-border pt-5 space-y-3"><div className="flex justify-between text-sm"><span>Registration ID</span><b>{reg.registrationId || '—'}</b></div><div className="flex justify-between text-sm"><span>Payment amount</span><b>₹{amount.toLocaleString('en-IN')}</b></div><div className="flex justify-between text-sm"><span>Payment date</span><b>{date ? new Date(date).toLocaleDateString('en-IN') : '—'}</b></div><div className="flex justify-between text-sm"><span>Status</span><b className="text-primary">{status}</b></div></div><div className="rounded-2xl bg-brand-soft border border-brand-soft p-4 flex gap-3"><Mail className="w-5 h-5 text-primary shrink-0"/><div><p className="font-semibold text-sm">Receipt email</p><p className="text-xs text-muted-foreground mt-1">The receipt is associated with your registered email: {reg.email || '—'}.</p></div></div><button onClick={()=>window.print()} className="btn-primary px-5 py-2.5 flex items-center gap-2"><Download className="w-4 h-4"/>Print / Save Receipt</button></div></div></div></StudentLayout>;
}
