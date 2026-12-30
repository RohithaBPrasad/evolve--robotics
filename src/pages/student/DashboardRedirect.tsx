import { useEffect } from 'react';
import { useRouter } from '@/lib/useRouter';
// /student/dashboard redirects to the main dashboard at /student-dashboard
export default function StudentDashboardRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router?.replace('/student-dashboard');
  }, [router]);
  return null;
}
