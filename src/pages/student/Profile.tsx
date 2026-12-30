import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { User, Phone, Mail, Calendar, MapPin, GraduationCap, BookOpen, ChevronRight, FileText } from 'lucide-react';
import StudentLayout from '@/components/StudentLayout';
import { COURSES, MODULES } from '@/lib/mockData';
import { formatDate, getStudentCourseId, getStudentRegistration, getStudentName } from './studentData';

export default function ProfilePage() {
  const reg = getStudentRegistration();
  const studentName = getStudentName();
  const courseId = getStudentCourseId();
  const course = COURSES.find(c => c.id === courseId);
  const modules = MODULES.filter(m => m.courseId === courseId);
  const completedModules = modules.filter(m => m.status === 'completed').length;
  const progress = modules.length ? Math.round((completedModules / modules.length) * 100) : 0;
  const initials = studentName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  const personalFields = [
    { id: 'pf-name', icon: User, label: 'Full Name', value: reg.fullName },
    { id: 'pf-phone', icon: Phone, label: 'Phone Number', value: reg.phone ? `+91 ${reg.phone}` : undefined },
    { id: 'pf-email', icon: Mail, label: 'Email Address', value: reg.email },
    { id: 'pf-dob', icon: Calendar, label: 'Date of Birth', value: reg.dob },
    { id: 'pf-gender', icon: User, label: 'Gender', value: reg.gender },
    { id: 'pf-address', icon: MapPin, label: 'Address', value: reg.address ? `${reg.address}, ${reg.city || ''}, ${reg.state || ''} — ${reg.pinCode || ''}` : undefined },
  ];

  const educationFields = [
    { id: 'ef-qual', label: 'Highest Qualification', value: reg.qualification },
    { id: 'ef-degree', label: 'Degree / Course', value: reg.degree },
    { id: 'ef-inst', label: 'Institution / College', value: reg.institution },
    { id: 'ef-univ', label: 'University / Board', value: reg.university },
    { id: 'ef-year', label: 'Year of Completion', value: reg.yearOfCompletion },
    { id: 'ef-supply', label: 'Supply / Backlog', value: reg.supplyStatus },
  ];

  const enrollmentFields = [
    { id: 'enf-regid', label: 'Registration ID', value: reg.registrationId },
    { id: 'enf-course', label: 'Enrolled Course', value: course?.name || reg.courseId },
    { id: 'enf-mode', label: 'Learning Mode', value: reg.mode },
    { id: 'enf-duration', label: 'Course Duration', value: reg.duration },
    { id: 'enf-date', label: 'Registration Date', value: formatDate(reg.registrationDate || reg.paymentDate) },
    { id: 'enf-status', label: 'Status', value: reg.registrationStatus || 'Registered', isStatus: true },
  ];

  const certificate = useMemo(() => reg.certificateFileName ? `${reg.certificateFileName}${reg.certificateFileSize ? ` · ${reg.certificateFileSize}` : ''}` : '', [reg.certificateFileName, reg.certificateFileSize]);

  return (
    <StudentLayout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3"><span>Dashboard</span><ChevronRight className="w-3 h-3" /><span className="text-foreground font-medium">My Profile</span></div>
          <h1 className="text-2xl font-extrabold text-foreground mb-1">My Profile</h1>
          <p className="text-sm text-muted-foreground">Your personal, education, and enrollment information from registration.</p>
        </motion.div>

        <motion.div className="glass-card rounded-2xl p-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl overflow-hidden gradient-primary flex items-center justify-center text-white text-2xl font-extrabold flex-shrink-0">
              {reg.profilePhoto ? <img src={reg.profilePhoto} alt="Profile" className="w-full h-full object-cover" /> : initials || 'ST'}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-extrabold text-foreground mb-0.5">{studentName}</h2>
              <p className="text-sm text-muted-foreground mb-2">{course?.name || 'Course not selected'}</p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs px-2.5 py-1 bg-success/10 text-success rounded-full font-semibold">{reg.registrationStatus || 'Registered'}</span>
                {reg.registrationId && <span className="text-xs px-2.5 py-1 bg-primary/10 text-primary rounded-full font-semibold font-tabular">{reg.registrationId}</span>}
              </div>
            </div>
            <div className="text-right hidden sm:block"><p className="text-xs text-muted-foreground mb-1">Course Progress</p><p className="text-3xl font-extrabold text-primary font-tabular">{progress}%</p><p className="text-xs text-muted-foreground">{completedModules} modules done</p></div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div className="glass-card rounded-2xl p-5" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center"><User className="w-4 h-4 text-primary" /></div><h3 className="font-bold text-foreground">Personal Information</h3></div>
            <div className="space-y-4">{personalFields.map(f => f.value ? <div key={f.id} className="flex items-start gap-3"><div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 mt-0.5"><f.icon className="w-3.5 h-3.5 text-muted-foreground" /></div><div><p className="text-xs text-muted-foreground mb-0.5">{f.label}</p><p className="text-sm font-semibold text-foreground">{f.value}</p></div></div> : null)}</div>
          </motion.div>

          <div className="space-y-4">
            <motion.div className="glass-card rounded-2xl p-5" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center"><GraduationCap className="w-4 h-4 text-blue-600" /></div><h3 className="font-bold text-foreground">Education</h3></div>
              <div className="grid grid-cols-2 gap-3">{educationFields.map(f => f.value ? <div key={f.id}><p className="text-xs text-muted-foreground mb-0.5">{f.label}</p><p className="text-sm font-semibold text-foreground">{f.value}</p></div> : null)}</div>
              {certificate && <div className="mt-4 pt-3 border-t border-border flex items-center gap-2"><FileText className="w-4 h-4 text-primary" /><div><p className="text-xs text-muted-foreground">Qualification Certificate</p><p className="text-xs font-semibold truncate max-w-xs">{certificate}</p></div></div>}
            </motion.div>

            <motion.div className="glass-card rounded-2xl p-5" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center"><BookOpen className="w-4 h-4 text-emerald-600" /></div><h3 className="font-bold text-foreground">Enrollment Info</h3></div>
              <div className="space-y-3">{enrollmentFields.map(f => <div key={f.id} className="flex justify-between items-center gap-4"><p className="text-xs text-muted-foreground">{f.label}</p>{f.isStatus ? <span className="text-xs px-2.5 py-1 status-success rounded-full font-semibold">{f.value}</span> : <p className="text-xs font-semibold text-foreground font-tabular text-right">{f.value || '—'}</p>}</div>)}</div>
            </motion.div>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}
