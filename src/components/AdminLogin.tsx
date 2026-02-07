import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const AdminLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError('');

    const { error } = await signIn(email, password);

    if (error) {
      setLoginError(error.message);
      setIsLoading(false);
    } else {
      navigate('/admin');
    }
  };

  return (
    <div className="min-h-screen bg-brand-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md border border-brand-100">
        <div className="text-center mb-10">
          <div className="mx-auto w-20 h-20 bg-brand-500 rounded-3xl flex items-center justify-center mb-6 shadow-lg -rotate-3 hover:rotate-0 transition-transform duration-300">
            <Lock className="h-10 w-10 text-brand-dark" />
          </div>
          <h1 className="text-3xl font-extrabold text-brand-dark tracking-tight">Admin Portal</h1>
          <p className="text-brand-900/40 mt-2 font-bold uppercase text-xs tracking-widest">Authorized Access Only</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="mb-6">
            <label className="block text-xs font-black text-brand-dark/50 uppercase tracking-widest mb-2">Internal ID</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 bg-brand-50 border-2 border-brand-100 rounded-2xl focus:ring-4 focus:ring-brand-500/20 focus:border-brand-500 transition-all duration-300 font-bold"
              placeholder="id@r-haws.internal"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-xs font-black text-brand-dark/50 uppercase tracking-widest mb-2">Security Key</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-4 bg-brand-50 border-2 border-brand-100 rounded-2xl focus:ring-4 focus:ring-brand-500/20 focus:border-brand-500 transition-all duration-300 font-bold pr-14"
                placeholder="········"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {loginError && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{loginError}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-brand-dark text-brand-500 py-5 rounded-2xl hover:bg-brand-900 transition-all duration-300 font-black text-xl shadow-xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'INITIATING...' : 'ACCESS DASHBOARD'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/')}
            className="text-gray-600 hover:text-gray-800 text-sm"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
