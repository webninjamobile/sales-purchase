import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../../shared/components/Button';
import { Card } from '../../shared/components/Card';
import { Input } from '../../shared/components/Input';
import { useAuthStore } from './authStore';

const demoAccounts = [
  { label: 'Admin', email: 'admin@app.com', password: 'password' },
  { label: 'Sales Staff', email: 'sales@app.com', password: 'password' },
  { label: 'Purchasing Staff', email: 'purchasing@app.com', password: 'password' },
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [email, setEmail] = useState('admin@app.com');
  const [password, setPassword] = useState('password');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (!email.trim()) nextErrors.email = 'Email is required.';
    if (!password.trim()) nextErrors.password = 'Password is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const ok = login(email, password);
    if (!ok) {
      toast.error('Invalid credentials');
      return;
    }

    toast.success(remember ? 'Session saved' : 'Logged in');
    if (email === 'sales@app.com') navigate('/pos');
    else if (email === 'purchasing@app.com') navigate('/purchase-orders');
    else navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-slate-900 flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.22),_transparent_30%),radial-gradient(circle_at_bottom_left,_rgba(34,197,94,0.16),_transparent_28%)]" />
      <div className="relative grid lg:grid-cols-[1.1fr_0.9fr] gap-8 max-w-6xl w-full items-stretch">
        <div className="hidden lg:flex flex-col justify-between rounded-[28px] border border-white/10 bg-white/5 backdrop-blur-xl p-10 text-white">
          <div>
            <div className="inline-flex items-center gap-3 rounded-full bg-white/10 px-4 py-2 text-sm font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Demo-ready ERP workspace
            </div>
            <h1 className="mt-8 text-5xl font-bold leading-tight">
              Sales, purchasing, invoicing, and inventory in one operational console.
            </h1>
            <p className="mt-6 max-w-xl text-base text-slate-300 leading-7">
              The interface follows the same visual direction as the reference POS app, but expands it into a full sales and purchases management system with realistic dashboard and transactional flows.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {demoAccounts.map((account) => (
              <div key={account.email} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{account.label}</p>
                <p className="mt-3 text-sm font-semibold text-white">{account.email}</p>
                <p className="text-sm text-slate-300">{account.password}</p>
              </div>
            ))}
          </div>
        </div>

        <Card className="relative self-center max-w-md w-full mx-auto border-white/20 shadow-2xl shadow-black/20">
          <div className="mb-8">
            <p className="text-sm font-medium text-primary-600">Meridian ERP</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">Welcome back</h2>
            <p className="mt-2 text-sm text-gray-500">Sign in to access dashboard, POS, and purchasing operations.</p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={errors.email}
              icon={<Mail className="w-4 h-4" />}
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={errors.password}
              icon={<Lock className="w-4 h-4" />}
            />

            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              Remember me
            </label>

            <Button type="submit" className="w-full" size="lg">
              Login
            </Button>
          </form>

          <div className="mt-8 rounded-2xl bg-gray-50 p-4 border border-gray-200">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">Quick access</p>
            <div className="mt-3 grid gap-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => {
                    setEmail(account.email);
                    setPassword(account.password);
                  }}
                  className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-left text-sm hover:border-primary-300 hover:bg-primary-50 transition-colors"
                >
                  <span className="font-medium text-gray-900">{account.label}</span>
                  <span className="ml-2 text-gray-500">{account.email}</span>
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
