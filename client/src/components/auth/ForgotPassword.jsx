import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import BotanicalAuthLayout from './BotanicalAuthLayout';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sentMessage, setSentMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSentMessage('');

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      setSentMessage(
        data?.message ||
          'If an account with that email exists, password reset instructions have been sent.'
      );
    } catch (err) {
      setError(err.message || 'Unable to process request.');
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

      {sentMessage && (
        <div className="p-3 rounded-2xl bg-[#eef5f0] border border-[#d8e9de] text-[#1B4332] text-xs flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#40916C]" />
          <span>{sentMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="forgot-email"
            className="block text-xs font-medium text-[#6B7280] mb-1.5 pl-2"
          >
            Email
          </label>
          <input
            id="forgot-email"
            type="email"
            required
            autoComplete="email"
            placeholder="name@university.edu"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError('');
            }}
            className="w-full px-5 py-3 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-forest-100 transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white font-semibold text-sm transition-colors shadow-sm disabled:opacity-50"
        >
          {loading ? 'Sending...' : 'Send Reset Link'}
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
