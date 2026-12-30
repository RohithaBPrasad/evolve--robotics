import React from 'react';
import { motion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import EvolveLogoMark from '@/components/EvolveLogoMark';
import { COURSES } from '@/lib/mockData';

/**
 * Registration success page.
 * The original Next.js source dump did not include this file even though the
 * registration flow redirects to /register/success, so this is a clean
 * replacement that reads the same query params the registration page sends.
 */
export default function RegisterSuccess() {
  const [params] = useSearchParams();
  const regId = params.get('regId') || 'EVOLVE-2026-0001';
  const name = params.get('name') || '';
  const phone = params.get('phone') || '';
  const amount = Number(params.get('amount') || 0);
  const course = COURSES.find(c => c.id === params.get('courseId'));

  const rows: { label: string; value: string }[] = [
    { label: 'Registration ID', value: regId },
    ...(name ? [{ label: 'Name', value: name }] : []),
    ...(phone ? [{ label: 'Phone', value: `+91 ${phone}` }] : []),
    ...(course ? [{ label: 'Course', value: course.name }] : []),
    ...(amount ? [{ label: 'Amount Paid', value: `₹${amount.toLocaleString('en-IN')}` }] : []),
  ];

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center mb-8"><img src="/evolve-logo.png" alt="Evolve Robotics" className="w-[420px] h-auto object-contain"/></div>

        <motion.div
          className="glass-card rounded-2xl p-8 text-center"
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-1">Registration Successful!</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Welcome aboard{name ? `, ${name}` : ''}. Your seat is confirmed.
          </p>

          <div className="text-left bg-purple-50 border border-purple-100 rounded-xl divide-y divide-purple-100 mb-6">
            {rows.map(r => (
              <div key={r.label} className="flex justify-between gap-4 px-4 py-3 text-sm">
                <span className="text-muted-foreground">{r.label}</span>
                <span className="font-semibold text-foreground text-right">{r.value}</span>
              </div>
            ))}
          </div>

          <Link
            to="/"
            className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2 text-sm transition-colors"
          >
            Go to Login
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
