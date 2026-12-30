import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Clock, Monitor, Layers, PlayCircle, FileText, ArrowRight, CheckCircle2, Lock, ChevronRight } from 'lucide-react';
import StudentLayout from '@/components/StudentLayout';
import { COURSES, MODULES, MATERIALS } from '@/lib/mockData';
import { getStudentCourseId, getStudentRegistration } from './studentData';

export default function MyCoursePage() {
  const reg = getStudentRegistration();
  const courseId = getStudentCourseId();
  const course = COURSES.find(c => c.id === courseId);
  const modules = MODULES.filter(m => m.courseId === courseId);
  const materials = MATERIALS.filter(m => m.courseId === courseId);
  const completedCount = modules.filter(m => m.status === 'completed').length;
  const progress = modules.length ? Math.round((completedCount / modules.length) * 100) : 0;
  const courseFee = reg.duration === '6 Months' ? 55000 : reg.duration === '3 Months' ? 30000 : 0;
  const navCards = [
    { id: 'nav-intro', href: '/student/course/introduction', label: 'Course Introduction', desc: 'PPT-style slide presentation', icon: PlayCircle, count: '12 slides' },
    { id: 'nav-modules', href: '/student/course/modules', label: 'Course Modules', desc: 'All learning modules', icon: Layers, count: `${modules.length} modules` },
    { id: 'nav-materials', href: '/student/course/materials', label: 'Learning Materials', desc: 'PDFs, slides & resources', icon: FileText, count: `${materials.length} files` },
  ];
  return (
    <StudentLayout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4"><span>Dashboard</span><ChevronRight className="w-3 h-3" /><span className="text-foreground font-medium">My Course</span></div>
          <h1 className="text-2xl font-extrabold text-foreground mb-1">My Course</h1>
          <p className="text-muted-foreground text-sm">Your registered course, selected learning mode, duration, and learning materials.</p>
        </motion.div>
        <motion.div className="rounded-2xl overflow-hidden border border-border shadow-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="gradient-primary p-6 relative overflow-hidden"><div className="absolute right-0 top-0 w-48 h-full opacity-10"><svg viewBox="0 0 100 200" className="w-full h-full"><circle cx="80" cy="40" r="60" fill="white" /><circle cx="20" cy="160" r="50" fill="white" /></svg></div>
            <div className="relative z-10"><span className="text-xs font-semibold bg-white/20 text-white px-2.5 py-1 rounded-full mb-3 inline-block">{course?.category || 'Course'}</span><h2 className="text-xl sm:text-2xl font-extrabold text-white mb-2">{course?.name || reg.courseId}</h2><p className="text-white/75 text-sm mb-4 max-w-xl">{course?.description}</p>
              <div className="flex flex-wrap gap-4"><div className="flex items-center gap-1.5 text-white/80 text-sm"><Clock className="w-4 h-4" /><span>{reg.duration || '—'}</span></div><div className="flex items-center gap-1.5 text-white/80 text-sm"><Monitor className="w-4 h-4" /><span>{reg.mode || '—'}</span></div><div className="flex items-center gap-1.5 text-white/80 text-sm"><Layers className="w-4 h-4" /><span>{modules.length} Modules</span></div></div>
            </div>
          </div>
          <div className="bg-white p-5 border-t border-border"><div className="flex flex-wrap items-center justify-between gap-3 mb-2"><p className="text-sm font-semibold">Course Progress</p><p className="text-sm font-bold text-primary">{progress}%</p></div><div className="h-3 bg-muted rounded-full overflow-hidden mb-2"><motion.div className="progress-bar-fill h-full" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1 }} /></div><p className="text-xs text-muted-foreground">{completedCount} of {modules.length} modules completed</p></div>
        </motion.div>
        {course && <div className="grid sm:grid-cols-3 gap-3"><div className="glass-card rounded-xl p-4"><p className="text-xs text-muted-foreground">Course Fee</p><p className="font-bold text-primary mt-1">₹{courseFee.toLocaleString('en-IN')} <span className="text-xs font-normal text-muted-foreground">+ GST</span></p></div><div className="glass-card rounded-xl p-4"><p className="text-xs text-muted-foreground">Learning Mode</p><p className="font-bold mt-1">{reg.mode || '—'}</p></div><div className="glass-card rounded-xl p-4"><p className="text-xs text-muted-foreground">Duration</p><p className="font-bold mt-1">{reg.duration || '—'}</p></div></div>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">{navCards.map((card, i) => <motion.div key={card.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15 + i*.08 }}><Link to={card.href}><div className="glass-card rounded-2xl p-5 card-hover cursor-pointer group h-full"><div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4"><card.icon className="w-6 h-6 text-primary" /></div><h3 className="font-bold mb-1">{card.label}</h3><p className="text-xs text-muted-foreground mb-3">{card.desc}</p><div className="flex items-center justify-between"><span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-full">{card.count}</span><ArrowRight className="w-4 h-4 text-muted-foreground" /></div></div></Link></motion.div>)}</div>
        <motion.div className="glass-card rounded-2xl p-5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><div className="flex items-center justify-between mb-4"><h3 className="section-title text-sm mb-0">All Modules</h3><Link to="/student/course/modules" className="text-xs text-primary font-semibold">View Details →</Link></div><div className="space-y-2">{modules.map(mod => <div key={mod.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50"><div className={`w-9 h-9 rounded-xl flex items-center justify-center ${mod.status==='completed'?'bg-success/10':mod.status==='in-progress'?'bg-primary/10':'bg-muted'}`}>{mod.status==='completed'?<CheckCircle2 className="w-4 h-4 text-success"/>:mod.status==='in-progress'?<PlayCircle className="w-4 h-4 text-primary"/>:<Lock className="w-4 h-4 text-muted-foreground"/>}</div><div className="flex-1 min-w-0"><p className="text-sm font-semibold truncate">Module {String(mod.number).padStart(2,'0')} — {mod.name}</p><p className="text-xs text-muted-foreground">{mod.duration} · {mod.materials} materials</p></div><span className="text-xs px-2.5 py-1 rounded-full font-semibold">{mod.status==='completed'?'Completed':mod.status==='in-progress'?'In Progress':'Locked'}</span></div>)}</div></motion.div>
      </div>
    </StudentLayout>
  );
}
