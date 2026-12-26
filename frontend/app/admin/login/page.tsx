'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Loader2, ArrowLeft, AlertCircle } from 'lucide-react';
import { useFeedback } from '@/lib/mock/feedback';
import { api } from '@/lib/client/api';

export default function AdminLoginPage() {
  const router = useRouter();
  const { toast } = useFeedback();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    try {
      await api.post('/api/admin/login', {
        email: email.trim() || undefined,
        password,
      });
      toast('Signed in to Admin Portal', 'success');
      router.push('/admin');
    } catch (err: any) {
      const msg = err.message || 'Invalid credentials. Please try again.';
      setErrorMessage(msg);
      toast(msg, 'error', 'Authentication Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#FAF6F0',
        backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(201, 168, 76, 0.14) 0%, transparent 60%)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '2rem 1rem',
        position: 'relative',
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <div className="login-back-btn-wrap">
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.45rem 0.9rem',
            borderRadius: '8px',
            backgroundColor: '#F6F1EA',
            border: '1px solid rgba(201, 168, 76, 0.35)',
            color: '#0f1e3c',
            fontSize: '0.8rem',
            fontWeight: 600,
            textDecoration: 'none',
            transition: 'all 0.2s',
          }}
        >
          <ArrowLeft size={14} /> Back to Website
        </Link>
      </div>

      <div style={{ maxWidth: '460px', width: '100%', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo_transparent.png"
            alt="Studio Ikonic"
            style={{ height: '32px', width: 'auto', margin: '0 auto 0.75rem' }}
          />
          <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 600 }}>
            Luxury Interior Studio
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            overflow: 'hidden',
            boxShadow: '0 15px 40px rgba(0, 0, 0, 0.08)',
            border: '1px solid rgba(201, 168, 76, 0.25)',
          }}
        >
          <div
            style={{
              backgroundColor: '#F6F1EA',
              borderBottom: '3px solid #c9a84c',
              padding: '1.5rem',
              textAlign: 'center',
            }}
          >
            <h3
              style={{
                margin: 0,
                color: '#0f1e3c',
                fontFamily: "'Playfair Display', serif",
                fontSize: '1.45rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.6rem',
              }}
            >
              <Lock size={22} color="#c9a84c" /> Admin Access
            </h3>
          </div>

          <div className="login-card-body" style={{ padding: '2rem' }}>
            {errorMessage && (
              <div
                style={{
                  marginBottom: '1.25rem',
                  padding: '0.85rem 1rem',
                  borderRadius: '8px',
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#991b1b',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <AlertCircle size={16} color="#dc2626" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: '0.4rem' }}>
                  Admin Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@iconicdesign.in"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    border: '1.5px solid #e2d8c5',
                    fontSize: '0.95rem',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: '0.4rem' }}>
                  Admin Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    border: '1.5px solid #e2d8c5',
                    fontSize: '0.95rem',
                    outline: 'none',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '0.85rem',
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #0f1e3c 0%, #162444 100%)',
                  color: '#ffffff',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '1rem',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 4px 14px rgba(15, 30, 60, 0.25)',
                }}
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Signing in...
                  </>
                ) : (
                  'Login to Dashboard'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      <style>{`
        .login-back-btn-wrap {
          position: absolute;
          top: 1.5rem;
          left: 1.5rem;
          z-index: 10;
        }
        @media (max-width: 540px) {
          .login-back-btn-wrap {
            position: static;
            margin: 0 auto 1.5rem;
            max-width: 460px;
            width: 100%;
          }
          .login-card-body {
            padding: 1.5rem 1.25rem !important;
          }
        }
      `}</style>
    </div>
  );
}
