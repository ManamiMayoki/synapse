import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import BotanicalAuthLayout from './BotanicalAuthLayout';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

const ROLES = [
  { id: 'student', label: 'Student' },
  { id: 'staff', label: 'Staff' },
  { id: 'admin', label: 'Admin' },
];

export default function Register() {
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!name.trim()) {
      setValidationError('Please enter your name.');
      return;
    }
    if (!email || !email.includes('@')) {
      setValidationError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setValidationError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });

      if (res.success) {
        addToast(`Account created for ${res.user.name}.`, 'success', 'Registered');
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setValidationError(err.message || 'Registration failed.');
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
            htmlFor="register-name"
            className="block text-xs font-medium text-[#6B7280] mb-1.5 pl-2"
          >
            Name
          </label>
          <input
            id="register-name"
            type="text"
            required
            autoComplete="name"
            placeholder="Full name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (validationError) setValidationError('');
            }}
            className="w-full px-5 py-3 rounded-full bg-white border border-[#E2E8E5] text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-forest-100 transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-xs font-medium text-[#6B7280] mb-1.5 pl-2"
          >
            Email
          </label>
          <input
            id="register-email"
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
          <label
            htmlFor="register-password"
            className="block text-xs font-medium text-[#6B7280] mb-1.5 pl-2"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              placeholder="At least 6 characters"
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

        <div>
          <span className="block text-xs font-medium text-[#6B7280] mb-1.5 pl-2">
            Role
          </span>
          <div className="grid grid-cols-3 gap-2">
            {ROLES.map((item) => {
              const selected = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRole(item.id)}
                  className={`py-2.5 rounded-full text-xs font-semibold border transition-all ${
                    selected
                      ? 'bg-[#1B4332] text-white border-[#1B4332] shadow-xs'
                      : 'bg-white text-[#6B7280] border-[#E2E8E5] hover:text-[#111827] hover:border-forest-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white font-semibold text-sm transition-colors shadow-sm disabled:opacity-50"
        >
          {loading ? 'Creating Account...' : 'Register'}
        </button>
      </form>

      <div className="pt-2 text-center text-xs text-[#6B7280]">
        <span>Already have an account? </span>
        <Link
          to="/login"
          className="text-[#1B4332] hover:text-[#2D4A3E] font-semibold underline underline-offset-4"
        >
          Sign In
        </Link>
      </div>
    </BotanicalAuthLayout>
  );
}
