import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import BotanicalAuthLayout from './BotanicalAuthLayout';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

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
      setValidationError('Please enter a valid email address.');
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
        addToast(`Welcome back, ${res.user.name}.`, 'success', 'Signed In');
        navigate(from, { replace: true });
      }
    } catch (err) {
      setValidationError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <BotanicalAuthLayout>
      {validationError && (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{validationError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-medium text-[#6B7280] mb-1.5 pl-2"
          >
            Email
          </label>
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
            className="w-full px-5 py-3 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-forest-100 transition-colors"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5 px-2">
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-[#6B7280]"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[#1B4332] hover:text-[#2D4A3E] underline underline-offset-4"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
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
              className="w-full pl-5 pr-12 py-3 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-forest-100 transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="p-1.5 text-[#6B7280] hover:text-[#111827] absolute right-3.5 top-2.5 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white font-semibold text-sm transition-colors shadow-sm disabled:opacity-50"
        >
          {loading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>

      <div className="pt-2 text-center text-xs text-[#6B7280]">
        <span>Don&apos;t have an account? </span>
        <Link
          to="/register"
          className="text-[#1B4332] hover:text-[#2D4A3E] font-semibold underline underline-offset-4"
        >
          Register
        </Link>
      </div>
    </BotanicalAuthLayout>
  );
}
