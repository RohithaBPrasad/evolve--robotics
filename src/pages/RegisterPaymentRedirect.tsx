import { useEffect } from 'react';
import { useRouter } from '@/lib/useRouter';
// Payment is handled inline within the registration stepper (Step 6)
// This route redirects back to registration
export default function PaymentRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router?.replace('/student-registration');
  }, [router]);
  return null;
}
