'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-client';
import { SiteSettings } from '@/types';
import { AlertCircle, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, KeyRound, CheckCircle2 } from 'lucide-react';
import { OtpVerification } from '@/components/auth/OtpVerification';
import { getAppUrl, getDashboardUrl, parseSiteDomain, getBaseSiteUrl } from '@/lib/urls';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, loginWithGoogle, sendSignInOtp, isLoading: isAuthLoading } = useAuth();

  // Settings & Logo state from centralized CMS configuration
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [logoImgError, setLogoImgError] = useState(false);

  // Form states
  const [authMode, setAuthMode] = useState<'password' | 'otp'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);

  useEffect(() => {
    if (searchParams.get('verified') === 'true') {
      setVerifiedSuccess(true);
    }
  }, [searchParams]);

  // Read contextual 'from' parameter and validate against known dashboard sources only
  const rawFrom = searchParams.get('from')?.toLowerCase().trim();
  const validFrom: 'author' | 'editor' | 'admin' | null =
    rawFrom === 'author' || rawFrom === 'editor' || rawFrom === 'admin'
      ? rawFrom
      : null;

  /**
   * Post-login redirect logic taking into account the authenticated user's REAL role
   * and optional preserved return destination (returnUrl / callbackUrl).
   * Note: The 'from' parameter is strictly contextual information and is never
   * used as a source of authorization or an arbitrary redirect URL.
   */
  const navigatePostLogin = (userRole?: string) => {
    const role = String(userRole || '').toUpperCase();

    // 1. Extract requested return destination from query parameters (for preserved web paths like /account/profile)
    const callbackUrl =
      searchParams.get('returnUrl') ||
      searchParams.get('callbackUrl') ||
      searchParams.get('redirect');

    // 2. Determine destination strictly based on REAL server authenticated role
    let destination = getDashboardUrl(role);

    // 3. If an explicit destination was requested, validate permissions
    if (callbackUrl) {
      try {
        if (callbackUrl.startsWith('http://') || callbackUrl.startsWith('https://')) {
          const target = new URL(callbackUrl);
          const { apexHost: targetApex } = parseSiteDomain(target.origin);
          const { apexHost: currentApex } = parseSiteDomain(getBaseSiteUrl());

          // Allow redirection to own apex domain and its subdomains or localhost
          const isOwnDomain =
            targetApex === currentApex ||
            target.hostname === 'localhost' ||
            target.hostname === '127.0.0.1';

          if (isOwnDomain) {
            const isTargetAdmin =
              target.hostname.startsWith('admin.') ||
              target.port === '3001' ||
              target.pathname.startsWith('/admin');
            const isTargetEditor =
              target.hostname.startsWith('editor.') ||
              target.port === '3003' ||
              target.pathname.startsWith('/editor');
            const isTargetAuthor =
              target.hostname.startsWith('author.') ||
              target.port === '3002' ||
              target.pathname.startsWith('/author');

            if (isTargetAdmin) {
              if (role === 'ADMIN' || role === 'SUPERADMIN') {
                destination = callbackUrl;
              } else {
                destination = getDashboardUrl(role);
              }
            } else if (isTargetEditor) {
              if (role === 'EDITOR' || role === 'ADMIN' || role === 'SUPERADMIN') {
                destination = callbackUrl;
              } else {
                destination = getDashboardUrl(role);
              }
            } else if (isTargetAuthor) {
              if (role === 'AUTHOR' || role === 'EDITOR' || role === 'ADMIN' || role === 'SUPERADMIN') {
                destination = callbackUrl;
              } else {
                destination = getDashboardUrl(role);
              }
            } else {
              // Public web destination
              destination = callbackUrl;
            }
          }
        } else if (
          callbackUrl.startsWith('/') &&
          !callbackUrl.startsWith('//') &&
          callbackUrl !== '/sign-in' &&
          callbackUrl !== '/login'
        ) {
          if (callbackUrl.startsWith('/admin')) {
            if (role === 'ADMIN' || role === 'SUPERADMIN') {
              destination = getAppUrl('admin', callbackUrl);
            } else {
              destination = getDashboardUrl(role);
            }
          } else if (callbackUrl.startsWith('/editor')) {
            if (role === 'EDITOR' || role === 'ADMIN' || role === 'SUPERADMIN') {
              destination = getAppUrl('editor', callbackUrl);
            } else {
              destination = getDashboardUrl(role);
            }
          } else if (callbackUrl.startsWith('/author') && (callbackUrl === '/author' || callbackUrl.startsWith('/author/posts') || callbackUrl.startsWith('/author/settings'))) {
            if (role === 'AUTHOR' || role === 'EDITOR' || role === 'ADMIN' || role === 'SUPERADMIN') {
              destination = getAppUrl('author', callbackUrl);
            } else {
              destination = getDashboardUrl(role);
            }
          } else {
            // Web internal route (e.g. /account/profile, /article/xyz)
            destination = callbackUrl;
          }
        }
      } catch {
        destination = getDashboardUrl(role);
      }
    }

    // 4. Perform atomic navigation
    if (destination.startsWith('http')) {
      window.location.href = destination;
    } else {
      router.push(destination);
      setTimeout(() => {
        if (window.location.pathname === '/sign-in' || window.location.pathname === '/login') {
          window.location.href = destination;
        }
      }, 300);
    }
  };

  // Fetch centralized site settings for header logo synchronization
  useEffect(() => {
    let isMounted = true;
    async function loadSettings() {
      try {
        const res = await fetch('/api/settings');
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data) {
            setSettings(data);
          }
        }
      } catch (err) {
        console.warn('Failed to load site settings for logo:', err);
      }
    }
    loadSettings();
    return () => {
      isMounted = false;
    };
  }, []);

  // Initialize Google Identity Services (GIS) One Tap / Account Picker
  useEffect(() => {
    let isMounted = true;
    async function initGisPrompt() {
      try {
        const configRes = await fetch('/api/auth/google/config');
        if (!configRes.ok) return;
        const configData = await configRes.json();
        const clientId = configData?.clientId || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
        if (!clientId || !isMounted) return;

        // Load GIS script if not already present
        if (typeof window !== 'undefined' && !(window as any).google?.accounts?.id) {
          await new Promise<void>((resolve) => {
            const existing = document.getElementById('google-identity-services-script');
            if (existing) {
              if ((window as any).google?.accounts) return resolve();
              existing.addEventListener('load', () => resolve());
              existing.addEventListener('error', () => resolve());
              return;
            }
            const script = document.createElement('script');
            script.id = 'google-identity-services-script';
            script.src = 'https://accounts.google.com/gsi/client';
            script.async = true;
            script.defer = true;
            script.onload = () => resolve();
            script.onerror = () => resolve();
            document.head.appendChild(script);
          });
        }

        if (!isMounted || !(window as any).google?.accounts?.id) return;

        (window as any).google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response: any) => {
            if (response?.credential) {
              setIsSubmitting(true);
              try {
                const res = await fetch('/api/auth/google', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ credential: response.credential }),
                });
                const data = await res.json().catch(() => ({ error: 'Authentication failed' }));
                if (res.ok && data?.success && data?.user) {
                  navigatePostLogin(data.user.role);
                } else {
                  setError(data?.error || 'Failed to authenticate with Google');
                }
              } catch (err: any) {
                setError(err?.message || 'Google authentication failed');
              } finally {
                setIsSubmitting(false);
              }
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
          itp_support: true,
        });

        // Prompt Google Account Picker One Tap
        (window as any).google.accounts.id.prompt();
      } catch (err) {
        console.warn('GIS initialization notice:', err);
      }
    }

    initGisPrompt();
    return () => {
      isMounted = false;
    };
  }, []);

  // Determine site logo source matching the site header logic
  const logoSrc =
    !logoImgError && settings
      ? settings.logoPrimary ||
        settings.logoMobile ||
        settings.logo_url ||
        (settings.logo && settings.logo !== '/logo.svg' ? settings.logo : '')
      : '';

  const siteTitle = settings?.siteTitle || settings?.siteName || 'NayaAndaaz';

  // Handle Email + Password Sign In submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setUnverifiedEmail(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please enter your email address');
      return;
    }

    if (!password) {
      setError('Please enter your password');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await login(cleanEmail, password);

      if (res.success && res.user) {
        navigatePostLogin(res.user.role);
      } else if (res.unverified) {
        setUnverifiedEmail(cleanEmail);
        setError('Your email is not yet verified. Please enter the verification code to activate your account.');
      } else {
        setError(res.error || 'Invalid email or password. Please try again.');
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred during sign in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Send Instant OTP Code submission
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please enter your email address');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await sendSignInOtp(cleanEmail);
      if (res.success) {
        setIsOtpSent(true);
      } else {
        setError(res.error || 'Failed to send sign-in code.');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to send verification code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Google OAuth popup login handler
  const handleGoogleSignIn = async () => {
    setError(null);
    try {
      const callbackUrl =
        searchParams.get('returnUrl') ||
        searchParams.get('callbackUrl') ||
        searchParams.get('redirect') ||
        '/';

      const res = await loginWithGoogle(callbackUrl);
      if (res.success && res.user) {
        navigatePostLogin(res.user.role);
      } else if (!res.success && res.error) {
        setError(res.error);
      }
    } catch (err: any) {
      setError(err?.message || 'Google Sign-In failed.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-stone-50">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-2xl shadow-sm border border-stone-200">
        {/* Header Logo & Title */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center justify-center mb-4 group" id="login-brand-logo">
            {logoSrc ? (
              <img
                src={logoSrc}
                alt={siteTitle}
                onError={() => setLogoImgError(true)}
                className="h-auto max-h-12 sm:max-h-14 lg:max-h-16 w-auto max-w-[240px] sm:max-w-[280px] object-contain hover:opacity-95 transition"
              />
            ) : (
              <span className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-stone-900 group-hover:text-pink-600 transition">
                Naya<span className="text-pink-600">Andaaz</span>
              </span>
            )}
          </Link>

          {/* Contextual Portal Badge */}
          {validFrom && (
            <div className="flex justify-center mb-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-700 border border-stone-200">
                <span className="w-1.5 h-1.5 rounded-full bg-pink-600 animate-pulse" />
                <span>
                  {validFrom === 'admin'
                    ? 'Admin Portal'
                    : validFrom === 'editor'
                    ? 'Editor Portal'
                    : 'Author Portal'}
                </span>
              </span>
            </div>
          )}

          <h2 className="text-xl font-bold text-stone-900 tracking-tight">Sign in to your account</h2>
          <p className="mt-2 text-sm text-stone-600">
            Or{' '}
            <Link href="/sign-up" className="font-medium text-pink-600 hover:text-pink-500 transition">
              create a new account
            </Link>
          </p>
        </div>

        {/* Verification Success Toast */}
        {verifiedSuccess && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-xl flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Email verified successfully! You can now log in below.</span>
          </div>
        )}

        {/* Unverified Account Inline Verification Flow */}
        {unverifiedEmail ? (
          <div className="space-y-4">
            <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 text-sm rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-950">Email Verification Required</p>
                <p className="mt-1 text-xs text-amber-800 leading-relaxed">
                  We sent a 6-digit confirmation code to{' '}
                  <span className="font-medium text-amber-950 underline">{unverifiedEmail}</span>.
                  Enter the code below to verify your account and continue.
                </p>
              </div>
            </div>

            <OtpVerification
              email={unverifiedEmail}
              purpose="signup"
              onSuccess={(data) => {
                setUnverifiedEmail(null);
                navigatePostLogin(data?.user?.role);
              }}
              onCancel={() => {
                setUnverifiedEmail(null);
                setError(null);
              }}
            />
          </div>
        ) : isOtpSent ? (
          /* Instant Sign-In OTP Code Verification */
          <div className="space-y-4">
            <div className="p-4 bg-pink-50 border border-pink-200 text-pink-900 text-sm rounded-xl flex items-start gap-3">
              <KeyRound className="w-5 h-5 text-pink-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-pink-950">Sign-In Code Sent</p>
                <p className="mt-1 text-xs text-pink-800 leading-relaxed">
                  Enter the 6-digit one-time passcode sent to{' '}
                  <span className="font-medium text-pink-950 underline">{email}</span>.
                </p>
              </div>
            </div>

            <OtpVerification
              email={email}
              purpose="signin"
              onSuccess={(data) => {
                setIsOtpSent(false);
                navigatePostLogin(data?.user?.role);
              }}
              onCancel={() => {
                setIsOtpSent(false);
                setError(null);
              }}
            />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Google OAuth One-Click Button */}
            <div>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSubmitting || isAuthLoading}
                className="w-full flex items-center justify-center gap-3 px-4 py-2.5 border border-stone-300 rounded-xl bg-white text-sm font-medium text-stone-700 hover:bg-stone-50 hover:border-stone-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                id="google-signin-btn"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
            </div>

            {/* Visual Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-stone-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-3 text-stone-500 font-medium tracking-wider">
                  or sign in with email
                </span>
              </div>
            </div>

            {/* Auth Mode Tabs (Password vs Instant Code) */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-stone-100 rounded-xl border border-stone-200">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('password');
                  setError(null);
                }}
                className={`py-1.5 text-xs font-semibold rounded-lg transition ${
                  authMode === 'password'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Password
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('otp');
                  setError(null);
                }}
                className={`py-1.5 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-1.5 ${
                  authMode === 'otp'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Instant Code (OTP)</span>
              </button>
            </div>

            {/* Error Message Box */}
            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-xl flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Mode 1: Password Form */}
            {authMode === 'password' ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      autoComplete="email"
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-stone-50 border border-stone-300 rounded-xl text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition placeholder:text-stone-400"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
                      Password
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-xs font-medium text-pink-600 hover:text-pink-500 transition"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="w-full pl-10 pr-10 py-2.5 text-sm bg-stone-50 border border-stone-300 rounded-xl text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition placeholder:text-stone-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition"
                      tabIndex={-1}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || isAuthLoading}
                  className="w-full py-2.5 px-4 bg-pink-600 hover:bg-pink-700 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow transition duration-150 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                  id="submit-login-btn"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              /* Mode 2: Instant OTP Request Form */
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      autoComplete="email"
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-stone-50 border border-stone-300 rounded-xl text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition placeholder:text-stone-400"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-stone-500">
                    We will send a 6-digit one-time code to your email. No password required.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || isAuthLoading}
                  className="w-full py-2.5 px-4 bg-pink-600 hover:bg-pink-700 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow transition duration-150 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                  id="send-otp-btn"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending Code...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Instant Sign-In Code</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-pink-600 animate-spin" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
