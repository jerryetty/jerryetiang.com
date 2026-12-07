import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ShieldAlert, KeyRound } from 'lucide-react';
import { useAuth } from '../../lib/auth/AuthContext';
import { UserRole } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { FormField } from '../../components/ui/FormField';
import { TextInput } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';

export const AdminLoginPage: React.FC = () => {
  const { login, verifyMfa, pendingMfaUser } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'mfa' | 'reset_request' | 'reset_confirm'>('login');
  const [email, setEmail] = useState('admin@jerryetiang.example');
  const [password, setPassword] = useState('demo-passphrase');
  const [mfaCode, setMfaCode] = useState('123456');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: React.FormEvent, roleHint?: UserRole) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = await login(email, roleHint);
      if (result === 'mfa_required') {
        setMode('mfa');
      } else {
        navigate('/admin/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const ok = await verifyMfa(mfaCode);
    if (!ok) {
      setError('Enter a valid 6-digit verification code.');
      return;
    }
    navigate('/admin/dashboard');
  };

  const handleQuickRole = async (demoEmail: string, role: UserRole) => {
    setEmail(demoEmail);
    setError(null);
    const result = await login(demoEmail, role);
    if (result === 'mfa_required') {
      setMode('mfa');
    } else {
      navigate('/admin/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-6 py-12">
      <SeoHead title="CMS Sign In — Dr. Jerry R. Etiang" description="Authenticated CMS access." noindex />

      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="text-xs font-medium text-blue-700 hover:underline">
            ← Return to Public Site
          </Link>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold text-slate-900">
            CMS Administration
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Dr. Jerry R. Etiang — Content & Commerce Portal
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
          {error && <Alert tone="error" title="Authentication error" description={error} />}
          {notice && <Alert tone="success" title="Recovery notice" description={notice} />}

          {mode === 'login' && (
            <form onSubmit={(e) => handleLogin(e)} className="space-y-4">
              <FormField label="Email Address" htmlFor="cms-email" required>
                <TextInput
                  id="cms-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </FormField>

              <FormField label="Passphrase" htmlFor="cms-password" required>
                <TextInput
                  id="cms-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </FormField>

              <Button type="submit" className="w-full" loading={busy}>
                <Lock className="h-4 w-4" aria-hidden="true" />
                Sign In
              </Button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode('reset_request');
                  }}
                  className="text-blue-700 hover:underline"
                >
                  Forgot passphrase?
                </button>
                <span className="text-slate-500">Memory-only session</span>
              </div>
            </form>
          )}

          {mode === 'mfa' && (
            <form onSubmit={handleMfa} className="space-y-4">
              <div className="flex items-start gap-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-md p-3">
                <KeyRound className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Multi-factor verification required for <strong>{pendingMfaUser?.email}</strong>. Enter any 6-digit code in demo mode (e.g. 123456).
                </span>
              </div>
              <FormField label="6-Digit Authenticator Code" htmlFor="cms-mfa" required>
                <TextInput
                  id="cms-mfa"
                  inputMode="numeric"
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                />
              </FormField>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setMode('login')}>
                  Back
                </Button>
                <Button type="submit" className="flex-1">
                  Verify & Continue
                </Button>
              </div>
            </form>
          )}

          {mode === 'reset_request' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setNotice('Single-use expiring reset token issued (demo token: rst_expiring_demo).');
                setMode('reset_confirm');
              }}
              className="space-y-4"
            >
              <FormField label="Account Email" htmlFor="rst-email" required>
                <TextInput
                  id="rst-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </FormField>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setMode('login')}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  Request Reset Link
                </Button>
              </div>
            </form>
          )}

          {mode === 'reset_confirm' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!resetToken.trim() || newPassword.length < 8) {
                  setError('Provide the expiring token and a new passphrase of at least 8 characters.');
                  return;
                }
                setError(null);
                setNotice('Passphrase updated. You may now sign in.');
                setMode('login');
              }}
              className="space-y-4"
            >
              <FormField label="Single-Use Reset Token" htmlFor="rst-token" required>
                <TextInput
                  id="rst-token"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="rst_expiring_demo"
                />
              </FormField>
              <FormField label="New Passphrase (min 8 chars)" htmlFor="rst-pass" required>
                <TextInput
                  id="rst-pass"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </FormField>
              <Button type="submit" className="w-full">
                Confirm Passphrase Reset
              </Button>
            </form>
          )}

          <div className="border-t border-slate-200 pt-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              Role-Based Access Preview Accounts
            </p>
            <div className="grid grid-cols-1 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleQuickRole('admin@jerryetiang.example', 'administrator')}
              >
                Administrator (Full Access + MFA)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleQuickRole('editor@jerryetiang.example', 'editor')}
              >
                Editor (Content Drafts, No Publish/Users/Orders)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleQuickRole('store@jerryetiang.example', 'store_manager')}
              >
                Store Manager (Products, Orders, Media Only)
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
