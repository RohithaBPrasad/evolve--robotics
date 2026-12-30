import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, PlayCircle, Lock, Download, Eye, Clock, FileText, ChevronRight, ChevronDown } from 'lucide-react';
import StudentLayout from '@/components/StudentLayout';
import { authStore } from '@/lib/authStore';
import { getStudentCourseId } from './studentData';
import { MODULES, MATERIALS, COURSES } from '@/lib/mockData';
import Icon from '@/components/ui/AppIcon';
// BACKEND INTEGRATION POINT: GET /api/courses/{courseId}/modules
export default function ModulesPage() {
  const [courseId, setCourseId] = useState('python-ai');
  const [expandedId, setExpandedId] = useState<string | null>('mod-pa-03');
  useEffect(() => {
    setCourseId(getStudentCourseId());
  }, []);
  const modules = MODULES.filter(m => m.courseId === courseId);
  const course = COURSES.find(c => c.id === courseId);
  const getModuleMaterials = (moduleId: string) => MATERIALS.filter(m => m.moduleId === moduleId);
  const statusConfig = {
    completed: { icon: CheckCircle2, color: 'text-success', bg: 'bg-success/10', badge: 'status-success', label: 'Completed' },
    'in-progress': { icon: PlayCircle, color: 'text-primary', bg: 'bg-primary/10', badge: 'bg-primary/10 text-primary', label: 'In Progress' },
    locked: { icon: Lock, color: 'text-muted-foreground', bg: 'bg-muted', badge: 'bg-muted text-muted-foreground', label: 'Locked' },
  };
  return (
    <StudentLayout>
      <div className="space-y-5">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
            <span>My Course</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium">Modules</span>
          </div>
          <h1 className="text-2xl font-extrabold text-foreground mb-1">Course Modules</h1>
          <p className="text-sm text-muted-foreground">{course?.name} · {modules.length} modules</p>
        </motion.div>
        {/* Progress summary */}
        <motion.div
          className="grid grid-cols-3 gap-4"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {[
            { id: 'ms-completed', label: 'Completed', count: modules.filter(m => m.status === 'completed').length, color: 'text-success', bg: 'bg-success/10' },
            { id: 'ms-inprogress', label: 'In Progress', count: modules.filter(m => m.status === 'in-progress').length, color: 'text-primary', bg: 'bg-primary/10' },
            { id: 'ms-locked', label: 'Upcoming', count: modules.filter(m => m.status === 'locked').length, color: 'text-muted-foreground', bg: 'bg-muted' },
          ].map(s => (
            <div key={s.id} className="glass-card rounded-xl p-4 text-center">
              <p className={`text-2xl font-extrabold ${s.color} font-tabular`}>{s.count}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </motion.div>
        {/* Module list */}
        <div className="space-y-3">
          {modules.map((mod, i) => {
            const config = statusConfig[mod.status];
            const Icon = config.icon;
            const isExpanded = expandedId === mod.id;
            const mats = getModuleMaterials(mod.id);
            return (
              <motion.div
                key={mod.id}
                className="glass-card rounded-2xl overflow-hidden"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.06 }}
              >
                {/* Module header */}
                <button
                  className="w-full flex items-center gap-4 p-5 hover:bg-muted/30 transition-colors text-left"
                  onClick={() => setExpandedId(isExpanded ? null : mod.id)}
                  disabled={mod.status === 'locked'}
                >
                  <div className={`w-12 h-12 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-5 h-5 ${config.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-bold text-muted-foreground font-tabular">
                        MODULE {String(mod.number).padStart(2, '0')}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold status-badge ${config.badge}`}>
                        {config.label}
                      </span>
                    </div>
                    <p className="font-bold text-foreground truncate">{mod.name}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {mod.duration}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <FileText className="w-3 h-3" />
                        {mod.materials} materials
                      </span>
                    </div>
                  </div>
                  {mod.status !== 'locked' && (
                    <motion.div
                      animate={{ rotate: isExpanded ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown className="w-5 h-5 text-muted-foreground" />
                    </motion.div>
                  )}
                </button>
                {/* Expanded content */}
                {isExpanded && mod.status !== 'locked' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="border-t border-border"
                  >
                    <div className="p-5 space-y-4">
                      <p className="text-sm text-muted-foreground">{mod.description}</p>
                      {/* Topics */}
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Topics Covered</p>
                        <div className="flex flex-wrap gap-2">
                          {mod.topics.map(topic => (
                            <span key={`topic-${mod.id}-${topic}`} className="text-xs px-2.5 py-1 bg-primary/8 text-primary border border-primary/15 rounded-full font-medium">
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                      {/* Materials */}
                      {mats.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Materials</p>
                          <div className="space-y-2">
                            {mats.map(mat => {
                              const typeColors: Record<string, string> = {
                                PDF: 'bg-red-50 text-red-600', PPTX: 'bg-orange-50 text-orange-600',
                                ZIP: 'bg-yellow-50 text-yellow-700', DOC: 'bg-blue-50 text-blue-600',
                              };
                              return (
                                <div key={mat.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl hover:bg-muted transition-colors">
                                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${typeColors[mat.type] || 'bg-muted text-muted-foreground'}`}>
                                    {mat.type}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-foreground truncate">{mat.name}</p>
                                    <p className="text-xs text-muted-foreground">{mat.size}</p>
                                  </div>
                                  <div className="flex gap-1.5">
                                    <button className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors" title="View">
                                      <Eye className="w-3.5 h-3.5" />
                                    </button>
                                    <button className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors" title="Download">
                                      <Download className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      <div className="flex gap-2 pt-1">
                        <button className="btn-primary px-4 py-2 text-xs flex items-center gap-1.5">
                          <PlayCircle className="w-3.5 h-3.5" />
                          Continue Module
                        </button>
                        <button className="btn-outline px-4 py-2 text-xs flex items-center gap-1.5">
                          <Download className="w-3.5 h-3.5" />
                          Download All
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </StudentLayout>
  );
}
