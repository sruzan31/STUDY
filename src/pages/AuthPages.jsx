import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from '../components/Layout.jsx';
import { supabase, supabaseConfigured } from '../supabase.js';

const roles = [
  { id: 'founder', label: 'Founder', desc: 'Build your startup profile, business plan, and discover investors.' },
  { id: 'investor', label: 'Investor', desc: 'Track startups, manage deal pipeline, and connect with founders.' },
  { id: 'student', label: 'Student / Aspiring Founder', desc: 'Explore internships, case studies, and startup learning paths.' },
  { id: 'developer', label: 'Developer / Professional', desc: 'Discover startup jobs, co-founder roles, and tech teams.' },
  { id: 'mentor', label: 'Mentor / Advisor', desc: 'Support founders and share domain expertise.' },
  { id: 'recruiter', label: 'Recruiter / Employer', desc: 'Post startup roles and track candidate applications.' },
  { id: 'incubator', label: 'Incubator / Accelerator', desc: 'Manage cohort programs and startup applications.' },
  { id: 'service_provider', label: 'Service Provider', desc: 'Offer legal, accounting, design, or engineering services.' },
  { id: 'company_rep', label: 'Company Representative', desc: 'Manage established company profile and partnerships.' },
];

export default function AuthPage({ mode = 'login' }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('founder');
  const [fullName, setFullName] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');

    if (mode === 'signup' && step === 1) {
      setStep(2);
      return;
    }

    if (!supabaseConfigured || !supabase) {
      localStorage.setItem('studlyf_preview_role', role);
      if (fullName.trim()) localStorage.setItem('studlyf_preview_name', fullName.trim());
      navigate('/dashboard');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'forgot-password') {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/login`,
        });
        if (resetErr) throw resetErr;
        setStatus('Password reset instructions sent to your email.');
      } else if (mode === 'signup') {
        const { error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, role, organisation },
          },
        });
        if (signUpErr) throw signUpErr;
        setStatus('Account created! Check your email to confirm your account.');
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
        if (signInErr) throw signInErr;
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication request failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="sl-auth-split">
      <div className="sl-auth-visual">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <BrandLogo />
          <Link to="/" style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ArrowLeft size={14} /> Back to Home
          </Link>
        </div>

        <div style={{ marginBlock: 'auto', paddingBlock: 32 }}>
          <div className="sl-auth-photo-frame">
            <img src="/images/founders/postman-founders.jpg" alt="Postman founders in Bengaluru" />
          </div>
          <h2 style={{ fontSize: 28, marginTop: 28, lineHeight: 1.2 }}>
            Connect with India’s founders, investors, and ecosystem builders.
          </h2>
          <p style={{ marginTop: 10, fontSize: 15 }}>
            Verified startup profiles, investor discovery, and curated opportunities across Bengaluru, Mumbai, Delhi NCR, Chennai, Hyderabad, and Pune.
          </p>
        </div>

        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          STUDY LIFE · Startup, Business & Investment Ecosystem
        </div>
      </div>

      <div className="sl-auth-panel">
        <div className="sl-auth-form-wrap">
          <div style={{ marginBottom: 24 }}>
            <span className="sl-eyebrow">
              {mode === 'login' ? 'Welcome Back' : mode === 'signup' ? `Step ${step} of 2 · Onboarding` : 'Account Recovery'}
            </span>
            <h1 style={{ fontSize: 30 }}>
              {mode === 'login' ? 'Sign in to STUDY LIFE' : mode === 'signup' ? 'Create your STUDY LIFE profile' : 'Reset your password'}
            </h1>
            <p style={{ marginTop: 8, fontSize: 14.5 }}>
              {mode === 'login'
                ? 'Access your personalised startup ecosystem workspace.'
                : mode === 'signup'
                  ? 'Select your role to tailor your dashboard and discovery experience.'
                  : 'Enter your email address to receive a password reset link.'}
            </p>
          </div>

          {!supabaseConfigured && (
            <div style={{ padding: '12px 14px', borderRadius: 12, background: 'var(--soft-blue)', border: '1px solid #d5e0ff', fontSize: 13, color: 'var(--text-primary)', marginBottom: 20 }}>
              <strong>Preview mode:</strong> Live Supabase auth is not configured in this environment. Submitting will open the interactive role-based preview dashboard.
            </div>
          )}

          {error && (
            <div style={{ padding: '12px 14px', borderRadius: 12, background: '#fef2f2', border: '1px solid #fecaca', fontSize: 13, color: '#991b1b', marginBottom: 18 }}>
              {error}
            </div>
          )}
          {status && (
            <div style={{ padding: '12px 14px', borderRadius: 12, background: 'var(--soft-blue)', border: '1px solid #d5e0ff', fontSize: 13, color: 'var(--blue)', marginBottom: 18 }}>
              {status}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {mode === 'signup' && step === 1 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                {roles.map((r) => {
                  const selected = role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id)}
                      style={{
                        textAlign: 'left',
                        padding: '14px 16px',
                        borderRadius: 12,
                        border: `1.5px solid ${selected ? 'var(--blue)' : 'var(--border)'}`,
                        background: selected ? 'var(--soft-blue)' : 'var(--bg-primary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--text-primary)' }}>{r.label}</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{r.desc}</div>
                      </div>
                      {selected && <CheckCircle2 size={18} color="var(--blue)" />}
                    </button>
                  );
                })}
                <button type="submit" className="sl-btn sl-btn-primary" style={{ marginTop: 8, width: '100%' }}>
                  Continue as {roles.find((r) => r.id === role)?.label} <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <>
                {mode === 'signup' && (
                  <>
                    <div className="sl-field">
                      <label htmlFor="full-name">Full name</label>
                      <input id="full-name" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Aarav Sharma" required />
                    </div>
                    <div className="sl-field">
                      <label htmlFor="org-name">Startup, fund, or university</label>
                      <input id="org-name" type="text" value={organisation} onChange={(e) => setOrganisation(e.target.value)} placeholder="Optional" />
                    </div>
                  </>
                )}

                <div className="sl-field">
                  <label htmlFor="email">Email address</label>
                  <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.in" required />
                </div>

                {mode !== 'forgot-password' && (
                  <div className="sl-field">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label htmlFor="password">Password</label>
                      {mode === 'login' && (
                        <Link to="/forgot-password" style={{ fontSize: 12.5, color: 'var(--blue)', fontWeight: 500 }}>
                          Forgot password?
                        </Link>
                      )}
                    </div>
                    <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required={supabaseConfigured} />
                  </div>
                )}

                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  {mode === 'signup' && (
                    <button type="button" className="sl-btn sl-btn-secondary" onClick={() => setStep(1)}>
                      Back
                    </button>
                  )}
                  <button type="submit" className="sl-btn sl-btn-primary" style={{ flex: 1 }} disabled={busy}>
                    {busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
                  </button>
                </div>
              </>
            )}
          </form>

          <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border)', fontSize: 13.5, color: 'var(--text-secondary)', textAlign: 'center' }}>
            {mode === 'login' ? (
              <>New to STUDY LIFE? <Link to="/signup" style={{ color: 'var(--blue)', fontWeight: 600 }}>Create an account</Link></>
            ) : (
              <>Already have an account? <Link to="/login" style={{ color: 'var(--blue)', fontWeight: 600 }}>Sign in</Link></>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
