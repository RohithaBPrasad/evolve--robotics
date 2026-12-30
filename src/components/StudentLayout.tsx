import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from '@/lib/useRouter';
import { useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, User, Briefcase, CreditCard,
  Receipt, LogOut, Menu, X, Bell, ChevronDown, Settings,
  GraduationCap
} from 'lucide-react';
import EvolveLogoMark from '@/components/EvolveLogoMark';
import { authStore } from '@/lib/authStore';
import { signOutUser, getFirebaseAuth } from '@/lib/firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { COURSES } from '@/lib/mockData';
import { getCurrentRegistration, getAnnouncements } from '@/lib/portalStore';
import Icon from '@/components/ui/AppIcon';
const NAV_ITEMS = [
  { id: 'nav-dashboard', href: '/student-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'nav-course', href: '/student/course', label: 'My Course', icon: BookOpen },
  { id: 'nav-profile', href: '/student/profile', label: 'My Profile', icon: User },
  { id: 'nav-placement', href: '/student/placement', label: 'Placement Cell', icon: Briefcase },
  { id: 'nav-payments', href: '/student/payments', label: 'Payments', icon: CreditCard },
  { id: 'nav-receipts', href: '/student/receipts', label: 'Receipts', icon: Receipt },
];
interface StudentLayoutProps {
  children: React.ReactNode;
}
export default function StudentLayout({ children }: StudentLayoutProps) {
  const router = useRouter();
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [courseId, setCourseId] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [registrationMode, setRegistrationMode] = useState('');
  const [registrationDuration, setRegistrationDuration] = useState('');
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(getFirebaseAuth(), async user => {
      if (!user) { authStore.logout(); router.replace('/'); return; }
      try {
        const token = await user.getIdTokenResult();
        if (token.claims.role !== 'student') { router.replace('/'); return; }
        const registration = getCurrentRegistration();
        setStudentName(registration.fullName || user.displayName || authStore.getStudentName());
        setCourseId(registration.courseId || authStore.getCourseId());
        setProfilePhoto(registration.profilePhoto || '');
        setRegistrationMode(registration.mode || '');
        setRegistrationDuration(registration.duration || '');
      } catch { router.replace('/'); }
    });
    return unsubscribe;
  }, [router]);
  const course = COURSES.find(c => c.id === courseId);
  const initials = studentName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const handleLogout = async () => {
    try { await signOutUser(); } finally { authStore.logout(); router.push('/'); }
  };
  const publishedAnnouncements = getAnnouncements().slice(0, 5);
  const notifications = publishedAnnouncements.length
    ? publishedAnnouncements.map((a: any, index: number) => ({
        id: a.id || `announcement-${index}`,
        text: a.title || a.message || 'New portal announcement',
        time: a.createdAt ? new Date(a.createdAt).toLocaleDateString('en-IN') : 'Recently',
        unread: index < 2,
      }))
    : [
        { id: 'notif-1', text: 'Welcome to your Evolve Robotics student portal', time: 'Now', unread: true },
      ];
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="fixed inset-0 bg-black/40 z-30 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>
      {/* Sidebar */}
      <motion.aside
        className={`fixed lg:relative z-40 h-full bg-white border-r border-border flex flex-col transition-all duration-300 ${sidebarOpen ? 'left-0' : '-left-64 lg:left-0'}`}
        style={{ width: 240 }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
          {/* <EvolveLogoMark size={36} animate={false} /> */}
          <img src="/logo.png" alt="Evolve Robotics" className="w-10 h-10 object-contain flex-shrink-0"/>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-foreground text-sm leading-tight truncate">Evolve Robotics</p>
            <p className="text-xs text-muted-foreground leading-tight">Student Portal</p>
          </div>
          <button className="lg:hidden p-1 rounded-lg hover:bg-muted" onClick={() => setSidebarOpen(false)}>
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
        {/* Course badge */}
        {course && (
          <div className="mx-4 mt-4 p-3 bg-primary/5 border border-primary/15 rounded-xl">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <GraduationCap className="w-3.5 h-3.5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-primary truncate">{course.name}</p>
                <p className="text-xs text-muted-foreground">{registrationDuration || course.duration}{registrationMode ? ` · ${registrationMode}` : ''}</p>
              </div>
            </div>
          </div>
        )}
        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-2">Navigation</p>
          {NAV_ITEMS.map(item => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                to={item.href}
                className={`sidebar-item ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
                {item.id === 'nav-receipts' && (
                  <span className="ml-auto text-xs bg-primary/10 text-primary font-semibold px-1.5 py-0.5 rounded-full">1</span>
                )}
              </Link>
            );
          })}
        </nav>
        {/* Logout */}
        <div className="px-3 py-4 border-t border-border">
          <button
            onClick={handleLogout}
            className="sidebar-item w-full text-error hover:bg-error/5 hover:text-error"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </motion.aside>
      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-border flex items-center justify-between px-4 lg:px-6 flex-shrink-0 z-10">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-xl hover:bg-muted transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5 text-muted-foreground" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-foreground">Evolve Student Portal</p>
              <p className="text-xs text-muted-foreground">Academic Year 2026</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative">
              <button
                className="relative p-2 rounded-xl hover:bg-muted transition-colors"
                onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
              >
                <Bell className="w-5 h-5 text-muted-foreground" />
                {notifications.some(n => n.unread) && <span className="notification-dot" />}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    className="absolute right-0 top-12 w-72 bg-white border border-border rounded-2xl shadow-card-hover z-50 overflow-hidden"
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                  >
                    <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                      <p className="font-semibold text-sm text-foreground">Notifications</p>
                      <span className="text-xs text-primary font-medium">{notifications.filter(n => n.unread).length} new</span>
                    </div>
                    {notifications.map(n => (
                      <div key={n.id} className={`px-4 py-3 border-b border-border last:border-0 hover:bg-muted/50 cursor-pointer transition-colors ${n.unread ? 'bg-primary/3' : ''}`}>
                        <div className="flex items-start gap-2">
                          {n.unread && <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />}
                          <div className="flex-1">
                            <p className="text-xs font-medium text-foreground">{n.text}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{n.time}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {/* Profile */}
            <div className="relative">
              <button
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-muted transition-colors"
                onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
              >
                <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center text-white text-xs font-bold overflow-hidden">
                  {profilePhoto ? <img src={profilePhoto} alt="" className="w-full h-full object-cover" /> : (initials || 'ST')}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-foreground leading-tight">{studentName || 'Student'}</p>
                  <p className="text-xs text-muted-foreground leading-tight">Student</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground hidden sm:block" />
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    className="absolute right-0 top-12 w-48 bg-white border border-border rounded-2xl shadow-card-hover z-50 overflow-hidden"
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Link to="/student/profile" className="flex items-center gap-2 px-4 py-3 hover:bg-muted/50 text-sm text-foreground transition-colors border-b border-border" onClick={() => setProfileOpen(false)}>
                      <User className="w-4 h-4 text-muted-foreground" />
                      My Profile
                    </Link>
                    <Link to="/student/payments" className="flex items-center gap-2 px-4 py-3 hover:bg-muted/50 text-sm text-foreground transition-colors border-b border-border" onClick={() => setProfileOpen(false)}>
                      <Settings className="w-4 h-4 text-muted-foreground" />
                      Payments
                    </Link>
                    <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-3 hover:bg-error/5 text-sm text-error transition-colors">
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>
        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-screen-2xl mx-auto px-4 lg:px-8 py-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
