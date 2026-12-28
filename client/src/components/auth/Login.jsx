import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  LogIn,
  UserPlus,
} from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState('');

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!email || !email.includes('@')) {
      setValidationError('Please enter a valid university email address.');
      return;
    }
    if (!password || password.length < 4) {
      setValidationError('Password must be at least 4 characters.');
      return;
    }

    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        addToast(`Welcome back, ${res.user.name}!`, 'success', 'Authenticated');
        navigate(from, { replace: true });
      }
    } catch (err) {
      setValidationError(err.message || 'Authentication failed. Please verify credentials.');
      addToast(err.message || 'Login failed. Please verify credentials.', 'error', 'Authentication Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 lg:p-8 bg-slate-50">
      <div className="relative w-full max-w-5xl rounded-3xl bg-white border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 lg:min-h-[480px]">
        
        {/* LEFT PANEL: Minimal Department Brand Identity (5 cols) */}
        <div className="lg:col-span-5 relative bg-gradient-to-br from-maroon-50 via-slate-50 to-white p-8 sm:p-10 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-slate-200">
          <div className="relative z-10 space-y-5">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-maroon-700 to-maroon-800 p-0.5 shadow-sm shrink-0">
                <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center text-2xl font-black text-maroon-700">
                  ⚡
                </div>
              </div>
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
                <span>SYNAPSE</span>
                <span className="px-2 py-0.5 rounded text-xs font-mono uppercase bg-maroon-100 text-maroon-800 border border-maroon-200 font-bold">
                  CSE 3D
                </span>
              </h1>
            </div>

            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
              Department Digital Twin & Lab Infrastructure
            </h2>
          </div>
        </div>

        {/* RIGHT PANEL: Sign-In Form (7 cols) */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center space-y-6 bg-white">
          
          {/* Sign In / Register Segmented Tab Switcher */}
          <div className="flex items-center p-1 rounded-2xl bg-slate-100 border border-slate-200">
            <Link
              to="/login"
              className="flex-1 py-2.5 rounded-xl font-bold text-sm text-center bg-white text-maroon-800 shadow-sm border border-slate-200/80 flex items-center justify-center space-x-2"
            >
              <LogIn className="w-4 h-4 text-maroon-700" />
              <span>Sign In</span>
            </Link>
            <Link
              to="/register"
              className="flex-1 py-2.5 rounded-xl font-semibold text-sm text-center text-slate-600 hover:text-slate-900 transition-colors flex items-center justify-center space-x-2"
            >
              <UserPlus className="w-4 h-4 text-slate-500" />
              <span>Register</span>
            </Link>
          </div>

          <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Sign In to Your Account
          </h3>

          {/* Validation Error Feedback */}
          {validationError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center space-x-2 animate-in fade-in">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                University Email
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="name@university.edu"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (validationError) setValidationError('');
                  }}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-maroon-600 focus:ring-2 focus:ring-maroon-100 transition-colors font-medium"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (validationError) setValidationError('');
                  }}
                  className="w-full pl-11 pr-11 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-maroon-600 focus:ring-2 focus:ring-maroon-100 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="p-1.5 text-slate-400 hover:text-slate-700 absolute right-3 top-2.5 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-maroon-700 hover:bg-maroon-800 text-white font-bold text-sm tracking-wide transition-all shadow-sm flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In to Lab Console'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Registration link */}
          <div className="pt-4 text-center text-sm border-t border-slate-200">
            <Link
              to="/register"
              className="text-maroon-700 hover:text-maroon-800 font-bold underline underline-offset-4"
            >
              Register Student / Staff Account
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
}
