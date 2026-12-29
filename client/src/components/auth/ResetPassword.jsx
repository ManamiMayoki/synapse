import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import BotanicalAuthLayout from './BotanicalAuthLayout';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token.trim()) {
      setError('Reset token is required.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', {
        token: token.trim(),
        password,
      });
      if (data?.success) {
        addToast(data.message || 'Password updated.', 'success', 'Password Reset');
        navigate('/login', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid or expired reset token.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <BotanicalAuthLayout>
      {error && (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="reset-token"
            className="block text-xs font-medium text-[#6B7280] mb-1.5 pl-2"
          >
            Reset Token
          </label>
          <input
            id="reset-token"
            type="text"
            required
            placeholder="Paste reset token"
            value={token}
            onChange={(e) => {
              setToken(e.target.value);
              if (error) setError('');
            }}
            className="w-full px-5 py-3 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-forest-100 transition-colors font-mono"
          />
        </div>

        <div>
          <label
            htmlFor="reset-password"
            className="block text-xs font-medium text-[#6B7280] mb-1.5 pl-2"
          >
            New Password
          </label>
          <div className="relative">
            <input
              id="reset-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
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
          {loading ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>

      <div className="pt-2 text-center text-xs text-[#6B7280]">
        <Link
          to="/login"
          className="text-[#1B4332] hover:text-[#2D4A3E] font-semibold underline underline-offset-4"
        >
          Back to Sign In
        </Link>
      </div>
    </BotanicalAuthLayout>
  );
}
