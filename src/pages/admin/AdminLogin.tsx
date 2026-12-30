import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import EvolveBrandLogo from '@/components/EvolveBrandLogo';
import { markAdminSession, isAdminLoggedIn } from '@/lib/adminAuth';
import { signIn } from '@/lib/firebase/auth';
import { toast } from 'sonner';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAdminLoggedIn()) navigate('/admin/dashboard', { replace: true });
  }, [navigate]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { user, role } = await signIn(email, password);
      if (role !== 'admin') throw new Error('This account does not have administrator access.');
      markAdminSession(user.email || email);
      toast.success('Admin login successful');
      navigate('/admin/dashboard', { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to sign in.');
    } finally { setBusy(false); }
  };

  return (
    <main className="min-h-screen gradient-hero flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full bg-brand/20 blur-3xl" />
      <div className="absolute -bottom-40 -left-40 w-[520px] h-[520px] rounded-full bg-purple-700/15 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative z-10 w-full max-w-md"
      >
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to student portal
        </Link>

        <div className="glass-card rounded-3xl p-8 shadow-glass">
          <div className="flex flex-col items-center text-center mb-7">
            <EvolveBrandLogo className="w-74" animate />
            <p className="text-xs tracking-[0.2em] uppercase text-primary font-semibold mt-1">Admin Portal</p>
          </div>

          <div className="rounded-2xl bg-primary/5 border border-primary/15 p-4 mb-6 flex gap-3">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm text-foreground">Authorized access only</p>
              <p className="text-xs text-muted-foreground mt-1">Use your Evolve Robotics administrator credentials.</p>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-5">
            <div>
              <label className="label-text block mb-2">Admin Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your admin email"
                className="input-field"
                autoComplete="username"
                required
              />
            </div>

            <div>
              <label className="label-text block mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pr-12"
                  autoComplete="current-password"
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && <p className="error-text">{error}</p>}

            <button disabled={busy} type="submit" className="btn-primary w-full py-3.5 flex items-center justify-center gap-2">
              <LockKeyhole className="w-4 h-4" /> Sign in to Admin Dashboard
            </button>
          </form>


        </div>
      </motion.div>
    </main>
  );
}
