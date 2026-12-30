import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, LockKeyhole, ArrowRight, ShieldCheck, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useRouter } from '@/lib/useRouter';
import EvolveBrandLogo from '@/components/EvolveBrandLogo';
import { signIn, getUserProfile } from '@/lib/firebase/auth';
import { authStore } from '@/lib/authStore';
import { toast } from 'sonner';

export default function LandingPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault(); setError('');
    if (!email.trim() || !password) { setError('Enter your registered email and password.'); return; }
    setLoading(true);
    try {
      const { user, role } = await signIn(email, password);
      const profile = await getUserProfile(user.uid);
      if (role === 'admin') { router.push('/admin/dashboard'); return; }
      if (role === 'staff') { router.push('/staff'); return; }
      authStore.login(user.uid, String(profile?.courseId || ''), String(profile?.displayName || user.displayName || email.split('@')[0]), String(profile?.phone || ''));
      authStore.saveRegistration({
        registrationId: String(profile?.registrationId || ''),
        fullName: String(profile?.displayName || user.displayName || ''),
        email: user.email || email,
        phone: String(profile?.phone || ''),
        courseId: String(profile?.courseId || ''),
        registrationStatus: 'completed',
        paymentStatus: 'pending',
      });
      toast.success('Welcome back. You are signed in.');
      router.push('/student-dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in. Check your email and password.');
    } finally { setLoading(false); }
  }

  return <div className="min-h-screen bg-[#f5eaf4] relative overflow-hidden flex flex-col">
    <video className="absolute inset-0 w-full h-full object-cover" autoPlay muted loop playsInline aria-hidden="true"><source src="/login-background.mp4" type="video/mp4" /></video>
    <div className="absolute inset-0 bg-[#f5eaf4]/80 backdrop-blur-[2px]" />
    <header className="relative z-10 flex items-center justify-between px-6 py-5 lg:px-12"><EvolveBrandLogo className="shrink-0" animate /><button onClick={() => router.push('/staff')} className="inline-flex items-center gap-2 rounded-full border border-[#8c2c80]/25 bg-white/80 px-4 py-2 text-sm font-semibold text-[#8c2c80] hover:bg-[#8c2c80] hover:text-white"><ShieldCheck size={16}/> Staff Portal</button><button onClick={() => router.push('/admin/login')} className="ml-2 inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white">Admin</button></header>
    <main className="relative z-10 flex-1 flex items-center justify-center px-5 py-8"><div className="grid w-full max-w-5xl items-center gap-12 lg:grid-cols-2">
      <motion.section initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} className="hidden lg:block"><p className="mb-4 inline-flex rounded-full border border-[#8c2c80]/20 bg-white/70 px-4 py-2 text-sm font-semibold text-[#8c2c80]">Secure Student Portal</p><h1 className="text-5xl font-extrabold leading-tight text-slate-900">Learn. Build.<br/><span className="text-[#8c2c80]">Evolve.</span></h1><p className="mt-5 max-w-md text-lg leading-8 text-slate-600">Your learning materials, course progress, payment records and placement support — all in one place.</p></motion.section>
      <motion.section initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.35}} className="mx-auto w-full max-w-md rounded-3xl border border-white/70 bg-white/95 p-7 shadow-2xl sm:p-9">
        <div className="mb-7 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8c2c80]/10 text-[#8c2c80]"><LockKeyhole size={27}/></div><h2 className="text-2xl font-bold text-slate-900">Log in</h2><p className="mt-2 text-sm text-slate-500">Sign in with your registered email address and password.</p></div>
        <form onSubmit={handleLogin} className="space-y-5">
          <div><label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label><div className="relative"><Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18}/><input id="email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="student@example.com" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 outline-none transition focus:border-[#8c2c80] focus:ring-4 focus:ring-[#8c2c80]/10"/></div></div>
          <div><label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">Password</label><div className="relative"><LockKeyhole className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18}/><input id="password" type={showPassword?'text':'password'} autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-12 outline-none transition focus:border-[#8c2c80] focus:ring-4 focus:ring-[#8c2c80]/10"/><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?'Hide password':'Show password'} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div><p className="mt-2 text-xs text-slate-500">Use the password you created for your Evolve Robotics account.</p><button type="button" onClick={()=>router.push('/forgot-password')} className="mt-3 text-sm font-semibold text-[#8c2c80] hover:underline">Forgot password?</button></div>
          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          <button disabled={loading} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#8c2c80] px-4 py-3.5 font-semibold text-white shadow-lg shadow-[#8c2c80]/20 transition hover:bg-[#74236a] disabled:cursor-not-allowed disabled:opacity-60">{loading?'Signing in…': 'Log in'} {!loading&&<ArrowRight size={18}/>}</button>
        </form>
        <div className="my-6 flex items-center gap-3"><div className="h-px flex-1 bg-slate-200"/><span className="text-xs text-slate-400">NEW TO EVOLVE?</span><div className="h-px flex-1 bg-slate-200"/></div>
        <button onClick={()=>router.push('/student-registration')} className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#8c2c80]/25 px-4 py-3 font-semibold text-[#8c2c80] transition hover:bg-[#8c2c80]/5"><UserPlus size={17}/> Create account</button>
        <p className="mt-6 text-center text-xs leading-5 text-slate-400">By continuing, you agree to use this portal for your own student account only.</p>
      </motion.section>
    </div></main>
    <footer className="relative z-10 py-4 text-center text-xs text-slate-500">© {new Date().getFullYear()} Evolve Robotics · deeply rooted</footer>
  </div>;
}
