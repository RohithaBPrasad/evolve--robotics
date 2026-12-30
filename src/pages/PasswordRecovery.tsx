import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, LockKeyhole, CheckCircle2 } from 'lucide-react';
import EvolveBrandLogo from '@/components/EvolveBrandLogo';
import { resetPassword, getFirebaseAuth } from '@/lib/firebase/auth';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  async function submit(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to send recovery email.'); }
    finally { setBusy(false); }
  }
  return <main className="min-h-screen flex items-center justify-center bg-[#f5eaf4] p-5"><section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl"><div className="mb-6 flex justify-center"><EvolveBrandLogo animate /></div>{sent ? <div className="text-center"><CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-green-600"/><h1 className="text-2xl font-bold">Check your email</h1><p className="mt-3 text-sm text-slate-600">If an account exists for {email}, Firebase will send a password recovery email. Check your spam folder too.</p><Link className="mt-6 inline-block font-semibold text-[#8c2c80]" to="/">Return to login</Link></div> : <><Link to="/" className="mb-5 inline-flex items-center gap-2 text-sm text-slate-500"><ArrowLeft size={16}/> Back to login</Link><h1 className="text-2xl font-bold text-slate-900">Forgot password?</h1><p className="mb-6 mt-2 text-sm text-slate-500">Enter the email address registered with Evolve Robotics.</p><form onSubmit={submit} className="space-y-4"><label className="block text-sm font-semibold">Email address<div className="relative mt-2"><Mail className="absolute left-3 top-3.5 text-slate-400" size={18}/><input className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3" type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></div></label>{error&&<p role="alert" className="text-sm text-red-600">{error}</p>}<button disabled={busy} className="w-full rounded-xl bg-[#8c2c80] py-3 font-semibold text-white disabled:opacity-60">{busy?'Sending…':'Send recovery link'}</button></form></>}</section></main>;
}

export function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e: FormEvent) {
    e.preventDefault(); setError('');
    if (password.length < 8) { setError('Use at least 8 characters for your new password.'); return; }
    if (password !== confirm) { setError('The passwords do not match.'); return; }
    setBusy(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const oobCode = params.get('oobCode');
      if (!oobCode) throw new Error('This recovery link is invalid or expired. Request a new password-reset email.');
      await verifyPasswordResetCode(getFirebaseAuth(), oobCode);
      await confirmPasswordReset(getFirebaseAuth(), oobCode, password);
      navigate('/', { replace: true, state: { passwordReset: true } });
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to update password.'); }
    finally { setBusy(false); }
  }
  return <main className="min-h-screen flex items-center justify-center bg-[#f5eaf4] p-5"><section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl"><div className="mb-6 flex justify-center"><EvolveBrandLogo animate /></div><LockKeyhole className="mb-3 h-10 w-10 text-[#8c2c80]"/><h1 className="text-2xl font-bold">Set a new password</h1><p className="mb-6 mt-2 text-sm text-slate-500">Choose a password with at least 8 characters.</p><form onSubmit={submit} className="space-y-4"><label className="block text-sm font-semibold">New password<input className="mt-2 w-full rounded-xl border border-slate-200 p-3" type="password" autoComplete="new-password" required value={password} onChange={e=>setPassword(e.target.value)} minLength={8}/></label><label className="block text-sm font-semibold">Confirm password<input className="mt-2 w-full rounded-xl border border-slate-200 p-3" type="password" autoComplete="new-password" required value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>{error&&<p role="alert" className="text-sm text-red-600">{error}</p>}<button disabled={busy} className="w-full rounded-xl bg-[#8c2c80] py-3 font-semibold text-white disabled:opacity-60">{busy?'Updating…':'Update password'}</button></form><p className="mt-5 text-xs text-slate-500">If this link has expired, return to login and request another recovery email.</p></section></main>;
}
