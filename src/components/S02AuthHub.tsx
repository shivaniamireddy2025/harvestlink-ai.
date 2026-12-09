import React, {useState} from 'react';
import {Eye, EyeOff, MailCheck, ShieldCheck} from 'lucide-react';
import {useApp} from '../context/AppContext';

export function S02AuthHub() {
  const {loginWithEmail, loginDemoUser, registerAccount, navigate, pushToast} = useApp();

  const [mode, setMode] = useState<'login' | 'signup' | 'forgot' | 'otp'>('login');
  const [role, setRole] = useState<'buyer' | 'farmer'>('buyer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [farmName, setFarmName] = useState('');
  const [city, setCity] = useState('Austin, TX');
  const [postalCode, setPostalCode] = useState('78704');
  const [tosAccepted, setTosAccepted] = useState(true);
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    setLoading(true);
    const res = await loginWithEmail(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Sign in failed.');
      return;
    }
    navigate('S01');
  };

  const handleSignupStart = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2) {
      setError('Full name is required.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (role === 'farmer' && farmName.trim().length < 3) {
      setError('Please enter your farm or producer name.');
      return;
    }
    if (!tosAccepted) {
      setError('Please accept the Terms of Service and Privacy Policy.');
      return;
    }
    setMode('otp');
    pushToast('info', `Simulated OTP sent to ${email}. Enter any 6 digits (e.g. 123456).`);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError('Enter a valid 6-digit numeric verification code.');
      return;
    }
    setLoading(true);
    const res = await registerAccount({
      fullName,
      email,
      password,
      role,
      farmName,
      city,
      postalCode,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Registration failed.');
      return;
    }
    navigate(role === 'farmer' ? 'S06' : 'S01');
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter your registered email address.');
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    setLoading(false);
    setResetSent(true);
    pushToast('success', `Simulated password reset link sent to ${email}.`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 pb-24 md:pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl overflow-hidden">
        {/* Left: Brand Context & Quick Demo Logins */}
        <div className="lg:col-span-5 bg-[#F1EFE9] dark:bg-[#1B261F] p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
              Direct Regional Farm Network
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
              Connect directly with regional growers.
            </h1>
            <p className="text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
              Sign in as a buyer to reserve seasonal harvests and rescue surplus boxes, or switch to a verified farm or admin workspace to test full role capabilities.
            </p>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-[#E5E2DC] dark:border-[#28382E]">
            <p className="text-xs font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
              Instant Role Testing (Simulated Auth)
            </p>
            <button
              type="button"
              onClick={() => loginDemoUser('u_buyer_1')}
              className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] hover:border-[#1B4332] transition-colors"
            >
              <p className="text-xs font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                Buyer Pro · Marcus Chen
              </p>
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E] font-mono-num">
                marcus@localtable.org
              </p>
            </button>
            <button
              type="button"
              onClick={() => loginDemoUser('u_farmer_1')}
              className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] hover:border-[#1B4332] transition-colors"
            >
              <p className="text-xs font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                Farmer Pro · Elena Rossi (Green Valley)
              </p>
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E] font-mono-num">
                elena@greenvalley.farm
              </p>
            </button>
            <button
              type="button"
              onClick={() => loginDemoUser('u_admin_1')}
              className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] hover:border-[#1B4332] transition-colors"
            >
              <p className="text-xs font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                Platform Admin · Priya Nair
              </p>
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E] font-mono-num">
                admin@harvestlink.ai
              </p>
            </button>
          </div>
        </div>

        {/* Right: Tabbed Form */}
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
          {(mode === 'login' || mode === 'signup') && (
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F1EFE9] dark:bg-[#1E2B23] w-fit">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`px-4 py-1.5 text-sm font-medium rounded-md ${
                  mode === 'login'
                    ? 'bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-white shadow-sm'
                    : 'text-[#57534E] dark:text-[#A8A29E]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`px-4 py-1.5 text-sm font-medium rounded-md ${
                  mode === 'signup'
                    ? 'bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-white shadow-sm'
                    : 'text-[#57534E] dark:text-[#A8A29E]'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#57534E] dark:text-[#A8A29E] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError('');
                      setResetSent(false);
                    }}
                    className="text-xs font-medium text-[#1B4332] dark:text-[#52B788] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password (min 6 chars)"
                    className="w-full px-3.5 py-2.5 pr-10 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#57534E]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p role="alert" className="text-xs text-[#DC2626] font-medium">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511] hover:bg-[#2D6A4F] disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>

              <button
                type="button"
                onClick={() => loginDemoUser('u_buyer_1')}
                className="w-full py-2.5 rounded-lg text-sm font-medium border border-[#E5E2DC] dark:border-[#28382E] hover:border-[#1B4332]"
              >
                Continue with Google (Simulated OAuth)
              </button>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignupStart} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('buyer')}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    role === 'buyer'
                      ? 'border-[#1B4332] bg-[#1B4332]/5 dark:border-[#52B788]'
                      : 'border-[#E5E2DC] dark:border-[#28382E]'
                  }`}
                >
                  <p className="text-sm font-semibold">I am a Buyer</p>
                  <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Order fresh local food</p>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('farmer')}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    role === 'farmer'
                      ? 'border-[#1B4332] bg-[#1B4332]/5 dark:border-[#52B788]'
                      : 'border-[#E5E2DC] dark:border-[#28382E]'
                  }`}
                >
                  <p className="text-sm font-semibold">I am a Farmer</p>
                  <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">List harvests & rescue surplus</p>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#57534E] dark:text-[#A8A29E] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#57534E] dark:text-[#A8A29E] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                  />
                </div>
              </div>

              {role === 'farmer' && (
                <div>
                  <label className="block text-xs font-medium text-[#57534E] dark:text-[#A8A29E] mb-1">
                    Farm or Cooperative Name
                  </label>
                  <input
                    type="text"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    placeholder="Sunrise Organic Acres"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#57534E] dark:text-[#A8A29E] mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#57534E] dark:text-[#A8A29E] mb-1">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#57534E] dark:text-[#A8A29E] mb-1">
                  Password (min 8 characters)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[#57534E] dark:text-[#A8A29E]">
                <input
                  type="checkbox"
                  checked={tosAccepted}
                  onChange={(e) => setTosAccepted(e.target.checked)}
                />
                <span>I agree to HarvestLink AI Terms of Service and Privacy Policy.</span>
              </label>

              {error && (
                <p role="alert" className="text-xs text-[#DC2626] font-medium">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]"
              >
                <MailCheck className="w-4 h-4" />
                <span>Send Verification OTP</span>
              </button>
            </form>
          )}

          {mode === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <h2 className="font-display text-xl font-semibold">Verify Your Email</h2>
              <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">
                Simulated 6-digit OTP sent to <span className="font-mono-num">{email}</span>. Enter any 6 digits (e.g.{' '}
                <span className="font-mono-num font-semibold">123456</span>).
              </p>
              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
                className="w-full px-4 py-3 text-center text-lg tracking-widest font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
              />
              {error && (
                <p role="alert" className="text-xs text-[#DC2626] font-medium">
                  {error}
                </p>
              )}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="px-4 py-2.5 rounded-lg text-sm border border-[#E5E2DC] dark:border-[#28382E]"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{loading ? 'Verifying...' : 'Verify & Activate'}</span>
                </button>
              </div>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <h2 className="font-display text-xl font-semibold">Reset Password</h2>
              <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">
                Enter your email address to receive a simulated password recovery link.
              </p>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
              />
              {error && (
                <p role="alert" className="text-xs text-[#DC2626]">
                  {error}
                </p>
              )}
              {resetSent && (
                <p className="text-xs text-[#16A34A] font-medium">
                  Recovery instructions sent. Check your simulated inbox or sign in with a demo account.
                </p>
              )}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="px-4 py-2.5 rounded-lg text-sm border border-[#E5E2DC] dark:border-[#28382E]"
                >
                  Back to Sign In
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]"
                >
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
