import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

export default function LoginPage() {
  const { login, register } = useAuth();
  const [tab, setTab] = useState('login');
  const [role, setRole] = useState('patient');

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    name: '', email: '', password: '', phone: '',
    // patient
    dob: '', gender: '', bloodGroup: '', address: '', emergencyContact: '',
    // doctor
    specialization: '', qualification: '', hospital: '', experience: '', licenseNo: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const setL = (k, v) => setLoginForm(p => ({ ...p, [k]: v }));
  const setR = (k, v) => setRegisterForm(p => ({ ...p, [k]: v }));

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(loginForm.email, loginForm.password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({ ...registerForm, role });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="login-bg__blob login-bg__blob--1" />
        <div className="login-bg__blob login-bg__blob--2" />
      </div>

      {/* Left panel */}
      <div className="login-left">
        <div className="login-brand">
          <div className="login-brand__icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <span>MediCare<b>Connect</b></span>
        </div>

        <div className="login-hero">
          <h1>Smarter Healthcare,<br /><em>Built on Compassion</em></h1>
          <p>
            A unified platform connecting patients and doctors through intelligent support,
            real-time communication, and AI-powered assistance.
          </p>
        </div>

        <div className="login-features">
          {[
            { icon: '🏥', title: 'Patient Dashboards', desc: 'Track health, upload reports, manage reminders' },
            { icon: '👨‍⚕️', title: 'Doctor Portals', desc: 'Manage patients, write prescriptions, view reports' },
            { icon: '🤖', title: 'AI Health Assistant', desc: '24/7 intelligent support powered by Claude AI' },
            { icon: '🔒', title: 'Secure & Private', desc: 'Your health data is encrypted and protected' },
          ].map((f, i) => (
            <div key={i} className="login-feature">
              <span className="login-feature__icon">{f.icon}</span>
              <div>
                <div className="login-feature__title">{f.title}</div>
                <div className="login-feature__desc">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="login-right">
        <div className="login-card">
          {/* Tabs */}
          <div className="login-tabs">
            <button
              className={tab === 'login' ? 'active' : ''}
              onClick={() => { setTab('login'); setError(''); }}
            >
              Sign In
            </button>
            <button
              className={tab === 'register' ? 'active' : ''}
              onClick={() => { setTab('register'); setError(''); }}
            >
              Register
            </button>
          </div>

          {/* ── LOGIN ── */}
          {tab === 'login' && (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={loginForm.email}
                  onChange={e => setL('email', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={loginForm.password}
                  onChange={e => setL('password', e.target.value)}
                  required
                />
              </div>
              {error && <div className="login-error">{error}</div>}
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                style={{ width: '100%', justifyContent: 'center' }}
                disabled={loading}
              >
                {loading ? <><span className="spinner" /> Signing in...</> : 'Sign In →'}
              </button>
              <p style={{ textAlign: 'center', marginTop: 16, fontSize: '.84rem', color: 'var(--ink-300)' }}>
                Don't have an account?{' '}
                <button type="button" onClick={() => setTab('register')}
                  style={{ background: 'none', border: 'none', color: 'var(--teal)', fontWeight: 700, cursor: 'pointer', fontSize: '.84rem' }}>
                  Register here
                </button>
              </p>
            </form>
          )}

          {/* ── REGISTER ── */}
          {tab === 'register' && (
            <form onSubmit={handleRegister}>
              {/* Role selector */}
              <div style={{ marginBottom: 22 }}>
                <div style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 10 }}>
                  I am registering as
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => setRole('patient')}
                    style={{
                      padding: '12px',
                      border: `2px solid ${role === 'patient' ? 'var(--teal)' : 'var(--border)'}`,
                      borderRadius: 'var(--r-md)',
                      background: role === 'patient' ? 'var(--teal-50)' : 'var(--surface)',
                      cursor: 'pointer',
                      transition: 'var(--tr)',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>🏥</div>
                    <div style={{ fontWeight: 700, fontSize: '.88rem', color: role === 'patient' ? 'var(--teal)' : 'var(--ink)' }}>Patient</div>
                    <div style={{ fontSize: '.72rem', color: 'var(--ink-300)', marginTop: 2 }}>Seeking healthcare</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('doctor')}
                    style={{
                      padding: '12px',
                      border: `2px solid ${role === 'doctor' ? 'var(--gold)' : 'var(--border)'}`,
                      borderRadius: 'var(--r-md)',
                      background: role === 'doctor' ? '#fdf4e0' : 'var(--surface)',
                      cursor: 'pointer',
                      transition: 'var(--tr)',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>👨‍⚕️</div>
                    <div style={{ fontWeight: 700, fontSize: '.88rem', color: role === 'doctor' ? 'var(--gold)' : 'var(--ink)' }}>Doctor</div>
                    <div style={{ fontSize: '.72rem', color: 'var(--ink-300)', marginTop: 2 }}>Providing healthcare</div>
                  </button>
                </div>
              </div>

              {/* Common fields */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 14px' }}>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Full Name *</label>
                  <input type="text" placeholder={role === 'doctor' ? 'Dr. John Smith' : 'Your full name'}
                    value={registerForm.name} onChange={e => setR('name', e.target.value)} required />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Email Address *</label>
                  <input type="email" placeholder="you@example.com"
                    value={registerForm.email} onChange={e => setR('email', e.target.value)} required />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Password * (min. 6 characters)</label>
                  <input type="password" placeholder="Create a strong password"
                    value={registerForm.password} onChange={e => setR('password', e.target.value)} required minLength={6} />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Phone Number</label>
                  <input type="tel" placeholder="+91 XXXXX XXXXX"
                    value={registerForm.phone} onChange={e => setR('phone', e.target.value)} />
                </div>

                {/* Patient-specific fields */}
                {role === 'patient' && (
                  <>
                    <div className="form-group">
                      <label>Date of Birth</label>
                      <input type="date" value={registerForm.dob} onChange={e => setR('dob', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Gender</label>
                      <select value={registerForm.gender} onChange={e => setR('gender', e.target.value)}>
                        <option value="">Select</option>
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                        <option>Prefer not to say</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Blood Group</label>
                      <select value={registerForm.bloodGroup} onChange={e => setR('bloodGroup', e.target.value)}>
                        <option value="">Select</option>
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(b => (
                          <option key={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Emergency Contact</label>
                      <input type="text" placeholder="Name & phone"
                        value={registerForm.emergencyContact} onChange={e => setR('emergencyContact', e.target.value)} />
                    </div>
                    <div className="form-group" style={{ gridColumn: '1/-1' }}>
                      <label>Address</label>
                      <input type="text" placeholder="City, State"
                        value={registerForm.address} onChange={e => setR('address', e.target.value)} />
                    </div>
                  </>
                )}

                {/* Doctor-specific fields */}
                {role === 'doctor' && (
                  <>
                    <div className="form-group" style={{ gridColumn: '1/-1' }}>
                      <label>Specialization *</label>
                      <input type="text" placeholder="e.g. General Physician, Cardiologist"
                        value={registerForm.specialization} onChange={e => setR('specialization', e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label>Qualification *</label>
                      <input type="text" placeholder="e.g. MBBS, MD"
                        value={registerForm.qualification} onChange={e => setR('qualification', e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label>Hospital / Clinic</label>
                      <input type="text" placeholder="Hospital name"
                        value={registerForm.hospital} onChange={e => setR('hospital', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Years of Experience</label>
                      <input type="text" placeholder="e.g. 5 years"
                        value={registerForm.experience} onChange={e => setR('experience', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Medical License No.</label>
                      <input type="text" placeholder="License number"
                        value={registerForm.licenseNo} onChange={e => setR('licenseNo', e.target.value)} />
                    </div>
                  </>
                )}
              </div>

              {error && <div className="login-error">{error}</div>}

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  background: role === 'doctor'
                    ? 'linear-gradient(135deg,#9a7420,var(--gold))'
                    : undefined,
                }}
                disabled={loading}
              >
                {loading
                  ? <><span className="spinner" /> Creating account...</>
                  : `Create ${role === 'doctor' ? 'Doctor' : 'Patient'} Account →`}
              </button>

              <p style={{ textAlign: 'center', marginTop: 16, fontSize: '.84rem', color: 'var(--ink-300)' }}>
                Already have an account?{' '}
                <button type="button" onClick={() => setTab('login')}
                  style={{ background: 'none', border: 'none', color: 'var(--teal)', fontWeight: 700, cursor: 'pointer', fontSize: '.84rem' }}>
                  Sign in here
                </button>
              </p>
            </form>
          )}

          <div className="login-footer-note">
            By continuing, you agree to our{' '}
            <a href="#!">Terms of Service</a> and <a href="#!">Privacy Policy</a>
          </div>
        </div>
      </div>
    </div>
  );
}