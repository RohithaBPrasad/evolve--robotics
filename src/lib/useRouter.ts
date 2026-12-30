import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

/** Small wrapper so pages keep the same router.push / replace / back API. */
export function useRouter() {
  const navigate = useNavigate();
  const push = useCallback((to: string) => navigate(to), [navigate]);
  const replace = useCallback((to: string) => navigate(to, { replace: true }), [navigate]);
  const back = useCallback(() => navigate(-1), [navigate]);
  return useMemo(() => ({ push, replace, back }), [push, replace, back]);
}
