import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email.trim(), password);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      setError(
        err.response?.status === 401
          ? 'Invalid email or password. Please try again.'
          : err.response?.data?.message || 'Unable to connect. Please check that the server is running.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand">
          <span className="brand-mark"><span /></span>
          <span className="brand-name">orbit<span>people</span></span>
        </div>

        <div className="login-brand-content">
          <span className="login-kicker">PEOPLE. CULTURE. PROGRESS.</span>
          <h1>Great teams<br />start with <em>people.</em></h1>
          <p>A thoughtful workspace to bring your people operations together.</p>
          <div className="login-feature">
            <span><ShieldCheck size={19} /></span>
            <div>
              <strong>One secure workspace</strong>
              <small>Role-based access for your organisation.</small>
            </div>
          </div>
        </div>

        <div className="login-brand-footer">© {new Date().getFullYear()} Orbit People</div>
        <div className="login-decoration login-decoration-one" />
        <div className="login-decoration login-decoration-two" />
      </section>

      <section className="login-form-panel">
        <div className="login-form-wrap">
          <div className="login-mobile-brand">
            <span className="brand-mark"><span /></span>
            <span className="brand-name">orbit<span>people</span></span>
          </div>

          <div className="login-heading">
            <span className="login-kicker">WELCOME BACK</span>
            <h2>Sign in to your workspace</h2>
            <p>Enter your account details to continue.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <label className="login-label" htmlFor="login-email">Email address</label>
            <div className="login-input-wrap">
              <Mail size={17} />
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                placeholder="name@company.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="login-password-heading">
              <label className="login-label" htmlFor="login-password">Password</label>
            </div>
            <div className="login-input-wrap">
              <LockKeyhole size={17} />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button
                type="button"
                className="login-eye"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {error && <div className="login-error" role="alert">{error}</div>}

            <button className="login-submit" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          <div className="login-security-note">
            <LockKeyhole size={14} />
            <span>Your connection is protected by secure authentication.</span>
          </div>
        </div>
      </section>
    </main>
  );
}
