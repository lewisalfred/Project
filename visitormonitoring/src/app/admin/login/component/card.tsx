'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';

const LoginCard = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      if (data.user) {
        router.replace('/admin/dashboard');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      // Authenticate with Supabase using email and password
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password
      });

      if (error) {
        throw new Error('Invalid email or password');
      }

      // Store session info in localStorage
      if (data.session && data.user) {
        localStorage.setItem('adminAuth', JSON.stringify({
          token: data.session.access_token,
          email: data.user.email,
          userId: data.user.id
        }));
      }

      return { user: data.user };
    } catch (err: any) {
      throw new Error(err.message || 'Login failed');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)' }}>
      <div className="container-fluid">
        <div className="row pt-4 ps-4 align-items-center">
          <div className="col-auto">
            <Image src="/backgrounds/passlogo.png" alt="GrandPass Logo" width={48} height={48} />
          </div>
          <div className="col-auto">
            <span style={{ fontWeight: 700, fontSize: 28, color: '#f4d03f', letterSpacing: 1 }}>GrandPass</span>
          </div>
        </div>
      </div>
      <div className="d-flex flex-column align-items-center justify-content-center" style={{ minHeight: '80vh' }}>
        <h2 className="fw-bold mt-4" style={{ color: '#fff', textAlign: 'center' }}>Sign in as an Admin!</h2>
        <div className="mb-2" style={{ color: '#e0e0e0', textAlign: 'center', fontWeight: 500 }}>
          Enter your <span style={{ color: '#f4d03f' }}>email</span> and <span style={{ color: '#f4d03f' }}>password</span>
        </div>
          <div className="card shadow-lg p-4 mt-2 position-relative" style={{ borderRadius: 18, maxWidth: 320, width: '100%', background: '#fff', minHeight: 300, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <form onSubmit={handleSubmit} style={{ flex: 1, marginBottom: 20 }}>
            <div className="mb-3">
              <div className="input-group">
                <span className="input-group-text bg-light border-0"><i className="bi bi-envelope" style={{ color: '#2a5298' }}></i></span>
                <input
                  type="email"
                  className="form-control border-0 bg-light"
                  placeholder="Email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  style={{ fontWeight: 500 }}
                />
              </div>
            </div>
            <div className="mb-3">
              <div className="input-group">
                <span className="input-group-text bg-light border-0"><i className="bi bi-lock" style={{ color: '#2a5298' }}></i></span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control border-0 bg-light"
                  placeholder="Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  style={{ fontWeight: 500 }}
                />
                <button
                  type="button"
                  className="btn btn-link px-2"
                  tabIndex={-1}
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{ color: '#2a5298' }}
                >
                  <Image
                    src={showPassword ? '/icons/eyeopen.png' : '/icons/eyeclose.png'}
                    alt={showPassword ? 'Hide password' : 'Show password'}
                    width={22}
                    height={22}
                  />
                </button>
              </div>
            </div>
            <div className="mb-3 d-flex align-items-center">
              <input type="checkbox" className="form-check-input me-2" id="rememberMe" />
              <label htmlFor="rememberMe" className="form-check-label" style={{ fontSize: 14 }}>Remember my password</label>
            </div>
            {error && <div className="alert alert-danger d-flex align-items-center py-2" role="alert" style={{ fontSize: 14 }}><i className="bi bi-exclamation-triangle-fill me-2"></i>{error}</div>}
            <button type="submit" disabled={loading} className="btn w-100 fw-bold py-2" style={{ background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)', color: '#1e3c72', fontSize: 17, borderRadius: 7, boxShadow: '0 2px 8px rgba(212, 175, 55, 0.3)', opacity: loading ? 0.6 : 1 }}>{loading ? 'Logging in...' : 'Login'}</button>
          </form>
          <div style={{ position: 'absolute', right: 10, bottom: 6, fontWeight: 700, color: '#222', opacity: 0.5, fontSize: 13, letterSpacing: 1, zIndex: 2, lineHeight: 1 }}>ADMIN</div>
        </div>
      </div>
    </div>
  );
};

export default LoginCard;