import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, FileText, Mic, Code2, Users, Building2, MapPin, Clock, ChevronRight, ExternalLink, CheckCircle2 } from 'lucide-react';
import StudentLayout from '@/components/StudentLayout';
import { PLACEMENT_OPPORTUNITIES } from '@/lib/mockData';
import { toast } from 'sonner';
// BACKEND INTEGRATION POINT: GET /api/placement/opportunities
const assistanceItems = [
  { id: 'pa-resume', icon: FileText, title: 'Resume Building', desc: 'Get your resume reviewed and optimized by our placement team.', color: 'bg-blue-50 text-blue-600' },
  { id: 'pa-interview', icon: Mic, title: 'Interview Preparation', desc: 'HR and technical interview coaching sessions.', color: 'bg-purple-50 text-purple-600' },
  { id: 'pa-mock', icon: Users, title: 'Mock Interviews', desc: 'Practice interviews with industry professionals.', color: 'bg-primary/10 text-primary' },
  { id: 'pa-technical', icon: Code2, title: 'Technical Training', desc: 'DSA, system design, and coding interview prep.', color: 'bg-emerald-50 text-emerald-600' },
  { id: 'pa-guidance', icon: Building2, title: 'Industry Guidance', desc: 'Mentorship from working professionals in AI & tech.', color: 'bg-amber-50 text-amber-600' },
];
const statusConfig = {
  Open: { label: 'Open', class: 'status-success' },
  Closed: { label: 'Closed', class: 'status-failed' },
  Applied: { label: 'Applied', class: 'bg-blue-50 text-blue-700' },
};
export default function PlacementPage() {
  const [applied, setApplied] = useState<string[]>([]);
  const handleApply = (jobId: string, company: string) => {
    setApplied(prev => [...prev, jobId]);
    toast.success(`Application submitted for ${company}!`);
  };
  return (
    <StudentLayout>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
            <span>Dashboard</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium">Placement Cell</span>
          </div>
          <h1 className="text-2xl font-extrabold text-foreground mb-1">Placement Cell</h1>
          <p className="text-sm text-muted-foreground">Career support, opportunities, and placement assistance for Evolve Robotics graduates.</p>
        </motion.div>
        {/* Hero banner */}
        <motion.div
          className="rounded-2xl gradient-primary p-6 sm:p-8 relative overflow-hidden"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="absolute right-0 top-0 w-48 h-full opacity-10">
            <svg viewBox="0 0 100 200" className="w-full h-full"><circle cx="80" cy="40" r="60" fill="white" /><circle cx="20" cy="160" r="50" fill="white" /></svg>
          </div>
          <div className="relative z-10">
            <p className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-2">Evolve Robotics</p>
            <h2 className="text-2xl font-extrabold text-white mb-2">87% Placement Rate</h2>
            <p className="text-white/80 text-sm mb-4 max-w-md">Our placement cell actively connects students with top AI, robotics, and tech companies across India.</p>
            <div className="flex flex-wrap gap-4">
              {[
                { id: 'ps-partners', label: 'Industry Partners', value: '40+' },
                { id: 'ps-placed', label: 'Students Placed', value: '2,100+' },
                { id: 'ps-ctc', label: 'Avg. CTC', value: '₹5.2 LPA' },
              ].map(s => (
                <div key={s.id} className="bg-white/10 rounded-xl px-4 py-2.5 text-center">
                  <p className="text-white font-extrabold text-lg font-tabular">{s.value}</p>
                  <p className="text-white/60 text-xs">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
        {/* Placement Assistance */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <h2 className="section-title mb-4">Placement Assistance</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
            {assistanceItems.map((item, i) => (
              <motion.div
                key={item.id}
                className="glass-card rounded-xl p-4 card-hover cursor-pointer group"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.05 }}
              >
                <div className={`w-10 h-10 rounded-xl ${item.color} flex items-center justify-center mb-3 transition-transform group-hover:scale-110`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <p className="font-semibold text-foreground text-sm mb-1">{item.title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
        {/* Opportunities */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title mb-0">Placement Opportunities</h2>
            <span className="text-xs text-muted-foreground font-tabular">{PLACEMENT_OPPORTUNITIES.filter(o => o.status === 'Open').length} open positions</span>
          </div>
          <div className="space-y-4">
            {PLACEMENT_OPPORTUNITIES.map((job, i) => {
              const isApplied = applied.includes(job.id) || job.status === 'Applied';
              const sConfig = statusConfig[isApplied ? 'Applied' : job.status as keyof typeof statusConfig];
              return (
                <motion.div
                  key={job.id}
                  className="glass-card rounded-2xl p-5 card-hover"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.07 }}
                >
                  <div className="flex items-start gap-4">
                    {/* Company logo */}
                    <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center text-white text-sm font-extrabold flex-shrink-0">
                      {job.logo}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <h3 className="font-bold text-foreground">{job.role}</h3>
                          <p className="text-sm text-muted-foreground">{job.company}</p>
                        </div>
                        <span className={`status-badge ${sConfig.class} flex-shrink-0 text-xs`}>
                          {isApplied ? <CheckCircle2 className="w-3 h-3" /> : null}
                          {isApplied ? 'Applied' : sConfig.label}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{job.description}</p>
                      <div className="flex flex-wrap gap-3 mb-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-3 h-3" />
                          {job.ctc}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Apply by {job.deadline}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">
                          <span className="font-medium text-foreground">Eligibility:</span> {job.eligibility}
                        </p>
                        {!isApplied && job.status === 'Open' && (
                          <motion.button
                            onClick={() => handleApply(job.id, job.company)}
                            className="btn-primary px-4 py-2 text-xs flex items-center gap-1.5 flex-shrink-0"
                            whileTap={{ scale: 0.97 }}
                          >
                            Apply Now
                            <ExternalLink className="w-3 h-3" />
                          </motion.button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </StudentLayout>
  );
}
