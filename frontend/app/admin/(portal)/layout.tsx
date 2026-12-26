'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  MessageSquareQuote,
  Inbox,
  Settings,
  ExternalLink,
  LogOut,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';
import { useMockDb } from '@/lib/mock/store';
import { useFeedback } from '@/lib/mock/feedback';
import { api } from '@/lib/client/api';

const ADMIN_LINKS = [
  { label: 'Dashboard & Projects', href: '/admin', icon: LayoutDashboard },
  { label: 'Client Inquiries', href: '/admin/leads', icon: Inbox },
  { label: 'Testimonials', href: '/admin/testimonials', icon: MessageSquareQuote },
  { label: 'Site Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loadAdminData } = useMockDb();
  const { toast } = useFeedback();
  const [authorized, setAuthorized] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (pathname === '/admin/login') return;

    let cancelled = false;
    (async () => {
      try {
        await api.get('/api/admin/me');
        if (!cancelled) {
          setAuthorized(true);
          await loadAdminData();
        }
      } catch {
        if (!cancelled) {
          router.replace('/admin/login');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pathname, router, loadAdminData]);

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    try {
      await api.post('/api/admin/logout');
    } catch {
      // ignore
    }
    toast('Logged out of Admin Portal', 'info');
    router.push('/admin/login');
  };

  if (!authorized) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAF6F0' }}>
        <div style={{ textAlign: 'center', color: '#4a5568', fontSize: '0.9rem' }}>
          Checking administrator authorization...
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#FAF6F0', display: 'flex', flexDirection: 'column', fontFamily: "'Poppins', sans-serif" }}>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backgroundColor: '#F6F1EA',
          backdropFilter: 'blur(20px)',
          borderBottom: '2px solid #c9a84c',
          boxShadow: '0 2px 20px rgba(15, 30, 60, 0.06)',
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: '0.85rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link href="/admin" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo_transparent.png"
                alt="Studio Ikonic"
                style={{ height: '26px', width: 'auto' }}
              />
            </Link>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                backgroundColor: 'rgba(201, 168, 76, 0.16)',
                border: '1px solid #c9a84c',
                padding: '0.2rem 0.6rem',
                borderRadius: '9999px',
                fontSize: '0.68rem',
                fontWeight: 700,
                color: '#a07a2a',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              <ShieldCheck size={11} />
              <span>Admin Portal</span>
            </div>
          </div>

          <nav className="admin-desktop-nav" style={{ alignItems: 'center', gap: '1.5rem' }}>
            {ADMIN_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.86rem',
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? '#0f1e3c' : '#475569',
                    textDecoration: 'none',
                    padding: '0.4rem 0.6rem',
                    borderBottom: isActive ? '2px solid #0f1e3c' : '2px solid transparent',
                    transition: 'all 0.2s',
                  }}
                >
                  <link.icon size={15} color={isActive ? '#c9a84c' : '#718096'} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Link
              href="/"
              target="_blank"
              title="Open public website in new tab"
              className="admin-utility-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.45rem 0.75rem',
                borderRadius: '6px',
                backgroundColor: '#ffffff',
                border: '1px solid #cbd5e1',
                color: '#0f1e3c',
                fontSize: '0.78rem',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              <ExternalLink size={13} />
              <span className="hidden sm:inline">Live Site</span>
            </Link>

            <button
              onClick={handleLogout}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.45rem 0.75rem',
                borderRadius: '6px',
                backgroundColor: 'rgba(220, 53, 69, 0.1)',
                border: '1px solid rgba(220, 53, 69, 0.25)',
                color: '#dc2626',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <LogOut size={13} />
              <span className="hidden xs:inline">Logout</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="admin-mobile-menu-btn"
              aria-label="Toggle navigation menu"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#0f1e3c',
                padding: '4px',
                display: 'none',
              }}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            style={{
              padding: '1rem 1.25rem 1.5rem',
              backgroundColor: '#F6F1EA',
              borderTop: '1px solid rgba(201, 168, 76, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem',
              boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
            }}
          >
            {ADMIN_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.65rem 0.75rem',
                  borderRadius: '6px',
                  backgroundColor: pathname === link.href ? 'rgba(15, 30, 60, 0.08)' : 'transparent',
                  fontSize: '0.92rem',
                  fontWeight: pathname === link.href ? 700 : 600,
                  color: pathname === link.href ? '#0f1e3c' : '#475569',
                  textDecoration: 'none',
                }}
              >
                <link.icon size={17} color={pathname === link.href ? '#c9a84c' : '#718096'} />
                <span>{link.label}</span>
              </Link>
            ))}
          </div>
        )}
      </header>

      <main style={{ flex: 1, maxWidth: '1240px', width: '100%', margin: '0 auto', padding: 'clamp(1rem, 3vw, 2rem) clamp(1rem, 2.5vw, 1.5rem)' }}>
        {children}
      </main>

      <style>{`
        .admin-desktop-nav {
          display: flex;
        }
        @media (max-width: 860px) {
          .admin-desktop-nav {
            display: none !important;
          }
          .admin-mobile-menu-btn {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
}
