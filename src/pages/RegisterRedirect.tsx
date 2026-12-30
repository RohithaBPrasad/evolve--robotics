import { useEffect } from 'react';
import { useRouter } from '@/lib/useRouter';
// /register redirects to the registration page at /student-registration
export default function RegisterRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router?.replace('/student-registration');
  }, [router]);
  return null;
}
