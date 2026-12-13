
 
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
  MailIcon,
  LockIcon,
  UserIcon,
  ArrowRightIcon,
} from 'lucide-react';

import LoginLeft from '../components/LoginLeft';
import api from '../api/api';
import { useAppContext } from '../context/AppContext.jsx';

const AuthPage = ({ mode }) => {
  const isLogin = mode === 'login';

  const navigate = useNavigate();
  const { login, register } = useAppContext();

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      setLoading(true);

      if (isLogin) {
        await login(email, password);
      } else {
        await register(name, email, password);
      }

      navigate('/', { replace: true });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex text-zinc-900 font-sans overflow-hidden">

      {/* Left panel - Branding */}
      <LoginLeft />

      {/* Right panel - Authentication form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 sm:px-10 relative">

        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-red-100/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-amber-100/40 rounded-full blur-3xl pointer-events-none" />

        <div className="relative w-full max-w-sm animate-in fade-in slide-in-from-bottom-4 duration-700">

          {/* Heading */}
          <div className="mb-10">

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-50 border border-red-100 mb-5">
              <span className="size-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[10px] font-bold tracking-widest text-red-600 uppercase">
                Builder AI Platform
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900 mb-3">
              {isLogin ? 'Welcome back.' : 'Create your account.'}
            </h1>

            <p className="text-sm text-zinc-400 leading-relaxed">
              {isLogin
                ? 'Enter your credentials to access your website builder.'
                : 'Get started by entering your registration details.'}
            </p>

          </div>

          {/* Error message */}
          {error && (
            <div className="mb-6 p-3.5 border border-red-200 bg-red-50 text-red-600 text-xs rounded-xl flex items-start gap-2 animate-in fade-in duration-300">
              <span className="font-bold">!</span>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-7">

            {/* Full name */}
            {!isLogin && (
              <div className="group">
                <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-3">
                  Full Name
                </label>

                <div className="flex items-center gap-3 border-b border-zinc-200 focus-within:border-red-500 transition-colors duration-300">
                  <UserIcon size={17} className="text-zinc-300 group-focus-within:text-red-500 transition-colors" />

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                    placeholder="Enter your full name"
                    className="w-full py-3 text-sm text-zinc-900 bg-transparent outline-none placeholder:text-zinc-300"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div className="group">
              <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-3">
                Email Address
              </label>

              <div className="flex items-center gap-3 border-b border-zinc-200 focus-within:border-red-500 transition-colors duration-300">
                <MailIcon size={17} className="text-zinc-300 group-focus-within:text-red-500 transition-colors" />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="example@email.com"
                  className="w-full py-3 text-sm text-zinc-900 bg-transparent outline-none placeholder:text-zinc-300"
                />
              </div>
            </div>

            {/* Password */}
            <div className="group">
              <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-3">
                Password
              </label>

              <div className="flex items-center gap-3 border-b border-zinc-200 focus-within:border-red-500 transition-colors duration-300">
                <LockIcon size={17} className="text-zinc-300 group-focus-within:text-red-500 transition-colors" />

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  placeholder="Enter your password"
                  className="w-full py-3 text-sm text-zinc-900 bg-transparent outline-none placeholder:text-zinc-300"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-zinc-300 hover:text-zinc-700 transition-colors cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword
                    ? <EyeOffIcon size={17} />
                    : <EyeIcon size={17} />
                  }
                </button>
              </div>

              {!isLogin && (
                <p className="text-[10px] text-zinc-400 mt-2">
                  Password must contain at least 6 characters.
                </p>
              )}
            </div>

            {/* Forgot password */}
            {isLogin && (
              <div className="flex justify-end -mt-3">
                <button
                  type="button"
                  className="text-xs font-medium text-zinc-400 hover:text-red-600 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full py-3.5 px-5 overflow-hidden rounded-xl bg-gradient-to-br from-red-600 to-amber-600 text-white font-semibold text-sm shadow-lg shadow-red-200/60 hover:shadow-xl hover:shadow-red-200/80 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <Loader2Icon size={17} className="animate-spin" />
                    Please wait...
                  </>
                ) : (
                  <>
                    {isLogin ? 'Sign in to your account' : 'Create your account'}
                    <ArrowRightIcon size={17} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
            </button>

          </form>

          {/* Switch login/register */}
          <div className="mt-9 pt-6 border-t border-zinc-100">
            <p className="text-sm text-center text-zinc-400">
              {isLogin
                ? "New to BuilderAI?"
                : "Already have an account?"
              }

              {' '}

              <Link
                to={isLogin ? '/register' : '/login'}
                className="text-zinc-900 font-semibold hover:text-red-600 transition-colors"
              >
                {isLogin ? 'Create an account' : 'Sign in here'}
              </Link>
            </p>
          </div>

          {/* Footer */}
          <p className="text-[10px] text-zinc-300 text-center mt-10">
            © {new Date().getFullYear()} BuilderAI. All rights reserved.
          </p>

        </div>
      </div>
    </div>
  );
};

export default AuthPage;
