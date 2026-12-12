import { useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Mail, Lock, Eye, EyeOff, User, ArrowLeft, Loader2, AlertCircle, CheckCircle,
  Bookmark, Bell, HeartHandshake, GraduationCap,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import Turnstile, { type TurnstileHandle } from '../components/Turnstile';
import toast from 'react-hot-toast';

/* ----------------------------- helpers ----------------------------- */

type Mode = 'signin' | 'signup' | 'forgot' | 'reset';

const modeFromPath = (pathname: string): Mode => {
  if (pathname.startsWith('/register')) return 'signup';
  if (pathname.startsWith('/forgot-password')) return 'forgot';
  if (pathname.startsWith('/reset-password')) return 'reset';
  return 'signin';
};

// only allow redirects to pages inside this website
const safeNext = (value: string | null) =>
  value && value.startsWith('/') && !value.startsWith('//') && !value.includes(':') ? value : '/dashboard';

const makeUsername = (email: string) => {
  const base = email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20) || 'user';
  return `${base}_${Math.floor(1000 + Math.random() * 9000)}`;
};

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const errorText = (err: any, fallback: string) => {
  if (!err?.response) return 'Cannot reach the server. Please check your internet and try again.';
  return err.response.data?.message || fallback;
};

const strength = (pw: string) => {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score++;
  return score; // 0 to 4
};

const GOOGLE_ERRORS: Record<string, string> = {
  google_failed: 'Google sign-in did not work. Please try again.',
  invalid_token: 'Google could not confirm your account. Please try again.',
};

// the public key for the human check; when it is empty the check is simply not shown
const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || '';

const inputCls =
  'w-full pl-11 pr-4 py-3 bg-white border border-secondary-200 rounded-xl text-sm text-secondary-900 placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-600 transition-colors';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function IconInput({
  icon: Icon, label, ...props
}: { icon: any; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-secondary-900 mb-1.5">{label}</span>
      <span className="relative block">
        <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
        <input {...props} className={inputCls} />
      </span>
    </label>
  );
}

/* ----------------------------- page ----------------------------- */

export default function AuthPage() {
  const { user, loading: authLoading, login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const mode = modeFromPath(location.pathname);
  const next = safeNext(params.get('next'));
  const resetToken = params.get('token') || '';
  const googleError = GOOGLE_ERRORS[params.get('error') || ''] || '';

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [humanToken, setHumanToken] = useState('');
  const [humanProblem, setHumanProblem] = useState('');
  const humanRef = useRef<TurnstileHandle>(null);
  const needsHuman = !!TURNSTILE_SITE_KEY && (mode === 'signin' || mode === 'signup' || mode === 'forgot');

  const switchMode = (to: string) => {
    setError('');
    setSentTo('');
    navigate(to, { replace: true });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  // a signed-in person never needs to see this page
  if (user && mode !== 'reset') return <Navigate to={next} replace />;

  const handleGoogle = () => {
    // goes through our own website address, so the sign-in cookie works everywhere
    window.location.href = '/api/v1/auth/google';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'signup') {
      if (!firstName.trim() || !lastName.trim()) return setError('Please enter your first and last name.');
      if (!isEmail(email.trim())) return setError('Please enter a valid email address.');
      if (password.length < 8) return setError('Your password must be at least 8 characters long.');
      if (!agree) return setError('Please accept the Terms of Service and Privacy Policy to continue.');
    } else if (mode === 'signin') {
      if (!isEmail(email.trim())) return setError('Please enter a valid email address.');
      if (!password) return setError('Please enter your password.');
    } else if (mode === 'forgot') {
      if (!isEmail(email.trim())) return setError('Please enter a valid email address.');
    } else if (mode === 'reset') {
      if (!resetToken) return setError('This reset link is not valid. Please request a new one.');
      if (password.length < 8) return setError('Your password must be at least 8 characters long.');
      if (password !== confirm) return setError('The two passwords do not match.');
    }
    if (needsHuman && !humanToken) return setError(humanProblem || 'Please tick the box to confirm you are human.');

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await login(email.trim(), password, humanToken);
        toast.success('Welcome back!');
      } else if (mode === 'signup') {
        await register({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          username: makeUsername(email.trim()),
          email: email.trim(),
          password,
          turnstileToken: humanToken,
        });
        toast.success('Your account is ready!');
      } else if (mode === 'forgot') {
        await api.post('/auth/forgot-password', { email: email.trim(), turnstileToken: humanToken });
        setSentTo(email.trim());
      } else {
        await api.post('/auth/reset-password', { token: resetToken, password });
        toast.success('Password updated. You can sign in now.');
        navigate('/login', { replace: true });
      }
    } catch (err: any) {
      console.error('Auth request failed', err?.response?.status, err?.response?.data);
      humanRef.current?.reset();
      setError(
        errorText(
          err,
          mode === 'signin' ? 'We could not sign you in.' : mode === 'signup' ? 'We could not create your account.' : 'Something went wrong.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const titles: Record<Mode, { h: string; p: string; btn: string }> = {
    signin: { h: 'Welcome back', p: 'Sign in to continue to your dashboard.', btn: 'Sign in' },
    signup: { h: 'Create your free account', p: 'Join Future Scholars and start finding opportunities.', btn: 'Create account' },
    forgot: { h: 'Forgot your password?', p: 'Enter your email and we will send you a link to reset it.', btn: 'Send reset link' },
    reset: { h: 'Choose a new password', p: 'Use at least 8 characters. Make it one only you know.', btn: 'Update password' },
  };

  const score = strength(password);
  const bars = ['bg-red-400', 'bg-amber-400', 'bg-lime-500', 'bg-emerald-500'];
  const showTabs = mode === 'signin' || mode === 'signup';

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr] bg-white">
      {/* brand panel */}
      <aside className="hidden lg:flex relative overflow-hidden bg-gradient-to-br from-primary-600 to-primary-800 text-white p-12 flex-col justify-between">
        <div aria-hidden className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        <div aria-hidden className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        <Link to="/" className="relative flex items-center gap-3 w-fit">
          <img src="/flogo.png" alt="Future Scholars" className="h-10 w-auto bg-white rounded-lg p-1" />
          <span className="text-xl font-bold">Future Scholars</span>
        </Link>

        <div className="relative max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">Your future starts with the right opportunity.</h2>
          <p className="text-white/80 mt-4 text-lg leading-relaxed">
            Scholarships, admissions, internships and jobs, explained clearly and in one place.
          </p>
          <ul className="mt-8 space-y-4">
            {[
              { icon: Bookmark, text: 'Save the opportunities you love and come back anytime' },
              { icon: Bell, text: 'Get notified when new opportunities are posted' },
              { icon: HeartHandshake, text: 'Ask our team for help with your application' },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0"><Icon className="w-5 h-5" /></span>
                <span className="text-white/90">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-white/60">Kigali, Rwanda</p>
      </aside>

      {/* form panel */}
      <main className="flex flex-col justify-center px-4 sm:px-10 py-10 bg-secondary-50 lg:bg-white">
        <div className="w-full max-w-md mx-auto">
          <div className="flex items-center justify-between mb-8">
            <Link to="/" className="lg:hidden flex items-center gap-2">
              <img src="/flogo.png" alt="" className="h-9 w-auto" />
              <span className="font-bold text-secondary-900">Future Scholars</span>
            </Link>
            <Link to="/" className="hidden lg:inline-flex items-center gap-2 text-sm text-secondary-500 hover:text-primary-600 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to website
            </Link>
            <Link to="/" className="lg:hidden text-sm text-secondary-500 hover:text-primary-600">Back to website</Link>
          </div>

          {showTabs && (
            <div role="tablist" className="grid grid-cols-2 bg-secondary-100 rounded-xl p-1 mb-8">
              {(['signin', 'signup'] as const).map((m) => (
                <button
                  key={m}
                  role="tab"
                  type="button"
                  aria-selected={mode === m}
                  onClick={() => switchMode(m === 'signin' ? '/login' : '/register')}
                  className={`py-2.5 rounded-lg text-sm font-bold transition-all ${mode === m ? 'bg-white text-primary-700 shadow-sm' : 'text-secondary-500 hover:text-secondary-900'}`}
                >
                  {m === 'signin' ? 'Sign in' : 'Create account'}
                </button>
              ))}
            </div>
          )}

          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary-900 tracking-tight">{titles[mode].h}</h1>
            <p className="text-secondary-500 mt-1.5 text-sm">{titles[mode].p}</p>
          </div>

          {(googleError || error) && (
            <div role="alert" className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-800 rounded-xl p-3.5 text-sm mb-5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" /> <span>{error || googleError}</span>
            </div>
          )}

          {mode === 'forgot' && sentTo ? (
            <div className="text-center bg-white rounded-2xl border border-secondary-100 p-8" role="status">
              <span className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4"><CheckCircle className="w-7 h-7" /></span>
              <h2 className="font-bold text-lg text-secondary-900">Check your email</h2>
              <p className="text-sm text-secondary-500 mt-2">If an account exists for <strong className="text-secondary-900">{sentTo}</strong>, we have sent a link to reset your password. It may take a minute to arrive. Please also check your spam folder.</p>
              <button onClick={() => switchMode('/login')} className="mt-6 text-primary-600 font-semibold hover:underline text-sm">Back to sign in</button>
            </div>
          ) : (
            <>
              {showTabs && (
                <>
                  <button
                    type="button"
                    onClick={handleGoogle}
                    className="w-full flex items-center justify-center gap-3 py-3 bg-white border border-secondary-200 rounded-xl text-sm font-semibold text-secondary-700 hover:bg-secondary-50 hover:border-secondary-300 transition-colors"
                  >
                    <GoogleIcon /> {mode === 'signin' ? 'Sign in with Google' : 'Sign up with Google'}
                  </button>
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-secondary-200" /></div>
                    <div className="relative flex justify-center text-xs"><span className="px-3 bg-secondary-50 lg:bg-white text-secondary-400">or use your email</span></div>
                  </div>
                </>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {mode === 'signup' && (
                  <div className="grid grid-cols-2 gap-3">
                    <IconInput icon={User} label="First name" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" placeholder="John" />
                    <IconInput icon={User} label="Last name" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" placeholder="Doe" />
                  </div>
                )}

                {mode !== 'reset' && (
                  <IconInput icon={Mail} label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" />
                )}

                {mode !== 'forgot' && (
                  <div>
                    <label className="block">
                      <span className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-semibold text-secondary-900">{mode === 'reset' ? 'New password' : 'Password'}</span>
                        {mode === 'signin' && (
                          <Link to="/forgot-password" className="text-xs font-semibold text-primary-600 hover:underline">Forgot password?</Link>
                        )}
                      </span>
                      <span className="relative block">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                          placeholder={mode === 'signin' ? 'Your password' : 'At least 8 characters'}
                          className={`${inputCls} pr-12`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-secondary-400 hover:text-secondary-700"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </span>
                    </label>
                    {(mode === 'signup' || mode === 'reset') && password && (
                      <div className="mt-2" aria-live="polite">
                        <div className="flex gap-1.5">
                          {[0, 1, 2, 3].map((i) => (
                            <span key={i} className={`h-1.5 flex-1 rounded-full ${i < score ? bars[Math.max(0, score - 1)] : 'bg-secondary-200'}`} />
                          ))}
                        </div>
                        <p className="text-xs text-secondary-500 mt-1">
                          {['Too weak', 'Weak', 'Fair', 'Good', 'Strong'][score]}. Use 8 or more characters with letters and numbers.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {mode === 'reset' && (
                  <IconInput icon={Lock} label="Confirm new password" type={showPassword ? 'text' : 'password'} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" placeholder="Type it again" />
                )}

                {mode === 'signup' && (
                  <label className="flex items-start gap-3 text-sm text-secondary-600 cursor-pointer select-none">
                    <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-600" />
                    <span>
                      I agree to the <Link to="/terms" target="_blank" className="text-primary-600 font-semibold hover:underline">Terms of Service</Link> and the <Link to="/privacy" target="_blank" className="text-primary-600 font-semibold hover:underline">Privacy Policy</Link>.
                    </span>
                  </label>
                )}

                {needsHuman && (
                  <div>
                    <Turnstile key={mode} ref={humanRef} siteKey={TURNSTILE_SITE_KEY} onToken={setHumanToken} onProblem={setHumanProblem} />
                    {humanProblem && !humanToken && <p className="text-xs text-red-600 mt-1.5">{humanProblem}</p>}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || (needsHuman && !humanToken)}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold shadow-sm transition-colors disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-5 h-5 animate-spin" />}
                  {submitting ? 'Please wait...' : titles[mode].btn}
                </button>
              </form>

              <p className="text-center text-sm text-secondary-500 mt-6">
                {mode === 'signin' && (<>New to Future Scholars? <button type="button" onClick={() => switchMode('/register')} className="text-primary-600 font-semibold hover:underline">Create an account</button></>)}
                {mode === 'signup' && (<>Already have an account? <button type="button" onClick={() => switchMode('/login')} className="text-primary-600 font-semibold hover:underline">Sign in</button></>)}
                {(mode === 'forgot' || mode === 'reset') && (<button type="button" onClick={() => switchMode('/login')} className="text-primary-600 font-semibold hover:underline">Back to sign in</button>)}
              </p>
            </>
          )}

          <p className="flex items-center justify-center gap-2 text-xs text-secondary-400 mt-10">
            <GraduationCap className="w-4 h-4" /> Future Scholars. Opening doors to education and opportunity.
          </p>
        </div>
      </main>
    </div>
  );
}