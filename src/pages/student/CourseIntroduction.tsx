import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, Maximize2, Minimize2,
  Download, BookOpen, X
} from 'lucide-react';
import StudentLayout from '@/components/StudentLayout';
import { authStore } from '@/lib/authStore';
import { getStudentCourseId } from './studentData';
import { COURSE_INTRO_SLIDES, COURSES, Slide } from '@/lib/mockData';
const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 80 : -80, opacity: 0, scale: 0.97 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -80 : 80, opacity: 0, scale: 0.97 }),
};
function SlideContent({ slide }: { slide: Slide }) {
  const gradients: Record<string, string> = {
    '#1A1A2E': 'from-[#1A1A2E] to-[#2D1B69]',
    '#2D1B69': 'from-[#2D1B69] to-[#312E81]',
    '#1E1B4B': 'from-[#1E1B4B] to-[#1A1A2E]',
    '#312E81': 'from-[#312E81] to-[#2D1B69]',
  };
  const gradClass = gradients[slide.bgColor] || 'from-[#1A1A2E] to-[#2D1B69]';
  return (
    <div className={`w-full h-full bg-gradient-to-br ${gradClass} flex flex-col items-center justify-center p-8 sm:p-12 relative overflow-hidden min-h-[420px] rounded-2xl`}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-2xl">
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #b75eaa, transparent)' }} />
        <div className="absolute -bottom-20 -left-20 w-48 h-48 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #8c2c80, transparent)' }} />
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>
      <div className="relative z-10 text-center max-w-2xl w-full">
        {slide.type === 'title' && (
          <>
            <motion.div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mx-auto mb-6" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}>
              <BookOpen className="w-8 h-8 text-white" />
            </motion.div>
            <motion.p className="text-white/60 text-sm font-medium mb-2 tracking-widest uppercase" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>{slide.subtitle}</motion.p>
            <motion.h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>{slide.title}</motion.h2>
            {slide.content.map((line, i) => (
              <motion.p key={`tl-${i}`} className="text-white/70 text-base" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.1 }}>{line}</motion.p>
            ))}
          </>
        )}
        {(slide.type === 'content' || slide.type === 'summary') && (
          <>
            <motion.p className="text-white/50 text-xs font-semibold tracking-widest uppercase mb-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{slide.subtitle}</motion.p>
            <motion.h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-6" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>{slide.title}</motion.h2>
            <div className="space-y-3 text-left">
              {slide.content.map((item, i) => (
                <motion.div key={`ci-${i}`} className="flex items-start gap-3" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.1 }}>
                  <div className="w-5 h-5 rounded-full bg-primary/60 border border-primary/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  </div>
                  <p className="text-white/85 text-sm sm:text-base leading-relaxed">{item}</p>
                </motion.div>
              ))}
            </div>
          </>
        )}
        {slide.type === 'highlight' && (
          <>
            <motion.p className="text-white/50 text-xs font-semibold tracking-widest uppercase mb-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{slide.subtitle}</motion.p>
            <motion.h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-6" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>{slide.title}</motion.h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {slide.content.map((item, i) => (
                <motion.div key={`hi-${i}`} className="bg-white/10 border border-white/15 rounded-xl p-3 text-left" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 + i * 0.08 }}>
                  <p className="text-white/90 text-sm font-medium">{item}</p>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
export default function CourseIntroductionPage() {
  const [courseId, setCourseId] = useState('python-ai');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  useEffect(() => {
    setCourseId(getStudentCourseId());
  }, []);
  const slides = COURSE_INTRO_SLIDES.filter(s => s.courseId === courseId);
  const course = COURSES.find(c => c.id === courseId);
  const total = slides.length;
  const slide = slides[currentSlide];
  const goNext = useCallback(() => {
    if (currentSlide < total - 1) { setDirection(1); setCurrentSlide(p => p + 1); }
  }, [currentSlide, total]);
  const goPrev = useCallback(() => {
    if (currentSlide > 0) { setDirection(-1); setCurrentSlide(p => p - 1); }
  }, [currentSlide]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [goNext, goPrev]);
  if (!slide) return null;
  const Controls = () => (
    <div className="mt-4 flex items-center justify-between gap-4 flex-wrap">
      <div className="flex gap-1.5 flex-wrap">
        {slides.map((_, i) => (
          <button
            key={`dot-${i}`}
            onClick={() => { setDirection(i > currentSlide ? 1 : -1); setCurrentSlide(i); }}
            className={`rounded-full transition-all duration-200 ${i === currentSlide ? 'w-5 h-2 bg-primary' : 'w-2 h-2 bg-border hover:bg-primary/40'}`}
          />
        ))}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground font-tabular">{String(currentSlide + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
        <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors px-3 py-2 rounded-xl hover:bg-primary/5 border border-border">
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Download</span>
        </button>
        <button
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors px-3 py-2 rounded-xl hover:bg-primary/5 border border-border"
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
        </button>
      </div>
    </div>
  );
  const SlideArea = () => (
    <div className="relative overflow-hidden rounded-2xl">
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={`slide-frame-${currentSlide}`}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
        >
          <SlideContent slide={slide} />
        </motion.div>
      </AnimatePresence>
      <div className="absolute top-4 right-4 bg-black/40 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full z-10 font-tabular">
        {String(currentSlide + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </div>
      <button onClick={goPrev} disabled={currentSlide === 0} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-black/30 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/50 disabled:opacity-30 disabled:cursor-not-allowed transition-all z-10">
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button onClick={goNext} disabled={currentSlide === total - 1} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-black/30 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/50 disabled:opacity-30 disabled:cursor-not-allowed transition-all z-10">
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
  if (isFullscreen) {
    return (
      <div className="fixed inset-0 bg-black z-50 flex flex-col p-4">
        <div className="flex items-center justify-between mb-4">
          <p className="text-white text-sm font-semibold">{course?.name} — Introduction</p>
          <button onClick={() => setIsFullscreen(false)} className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 flex flex-col">
          <SlideArea />
          <Controls />
        </div>
      </div>
    );
  }
  return (
    <StudentLayout>
      <div className="space-y-5">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
            <span>My Course</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium">Introduction</span>
          </div>
          <h1 className="text-2xl font-extrabold text-foreground mb-1">{course?.name}</h1>
          <p className="text-sm text-muted-foreground">Course Introduction — {total} slides · Use ← → arrow keys to navigate</p>
        </motion.div>
        <motion.div className="glass-card rounded-2xl p-4 sm:p-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <SlideArea />
          <Controls />
        </motion.div>
        <motion.div className="glass-card rounded-2xl p-5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h3 className="section-title text-sm mb-3">All Slides</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => { setDirection(i > currentSlide ? 1 : -1); setCurrentSlide(i); }}
                className={`text-left p-3 rounded-xl border transition-all text-xs ${i === currentSlide ? 'border-primary bg-primary/5 text-primary font-semibold' : 'border-border hover:border-primary/40 hover:bg-muted/50 text-foreground'}`}
              >
                <span className="font-tabular text-muted-foreground block mb-0.5">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-medium truncate block">{s.title}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </StudentLayout>
  );
}
