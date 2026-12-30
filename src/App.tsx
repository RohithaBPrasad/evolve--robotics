import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

import Landing from './pages/Landing';
import StudentRegistration from './pages/StudentRegistration';
import RegisterRedirect from './pages/RegisterRedirect';
import RegisterPaymentRedirect from './pages/RegisterPaymentRedirect';
import RegisterSuccess from './pages/RegisterSuccess';
import NotFound from './pages/NotFound';

import StudentDashboard from './pages/student/StudentDashboard';
import DashboardRedirect from './pages/student/DashboardRedirect';
import MyCourse from './pages/student/MyCourse';
import CourseIntroduction from './pages/student/CourseIntroduction';
import Materials from './pages/student/Materials';
import Modules from './pages/student/Modules';
import Payments from './pages/student/Payments';
import Placement from './pages/student/Placement';
import Profile from './pages/student/Profile';
import Receipts from './pages/student/Receipts';
import ReceiptDetail from './pages/student/ReceiptDetail';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import StaffDashboard from './pages/staff/StaffDashboard';
import { ForgotPassword, ResetPassword } from './pages/PasswordRecovery';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public */}
        <Route path="/" element={<Landing />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/staff" element={<StaffDashboard />} />
        <Route path="/staff/login" element={<StaffDashboard />} />
        <Route path="/login/otp" element={<Navigate to="/" replace />} />
        <Route path="/student-registration" element={<StudentRegistration />} />
        <Route path="/register" element={<RegisterRedirect />} />
        <Route path="/register/payment" element={<RegisterPaymentRedirect />} />
        <Route path="/register/success" element={<RegisterSuccess />} />

        {/* Admin portal */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />

        {/* Student portal */}
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/student/dashboard" element={<DashboardRedirect />} />
        <Route path="/student/course" element={<MyCourse />} />
        <Route path="/student/course/introduction" element={<CourseIntroduction />} />
        <Route path="/student/course/materials" element={<Materials />} />
        <Route path="/student/course/modules" element={<Modules />} />
        <Route path="/student/payments" element={<Payments />} />
        <Route path="/student/placement" element={<Placement />} />
        <Route path="/student/profile" element={<Profile />} />
        <Route path="/student/receipts" element={<Receipts />} />
        <Route path="/student/receipts/:id" element={<ReceiptDetail />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
