import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Fingerprint } from 'lucide-react';

const Login = () => {
  const { login, user } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  if (user) {
    return <Navigate to="/" />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email.trim(), password.trim());
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-transparent">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary-600/20 rounded-full blur-[100px] pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-panel p-8 relative z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-dark-900 border border-white/10 flex items-center justify-center text-primary-500 mb-4 shadow-[0_0_30px_rgba(14,165,233,0.3)]">
            <Fingerprint size={32} />
          </div>
          <h1 className="text-2xl font-bold text-white">System Access</h1>
          <p className="text-gray-400 text-sm mt-2">Initialize your credentials</p>
        </div>

        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-xl mb-6 text-center">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Comms Link (Email)</label>
            <input
              type="email"
              required
              className="w-full bg-dark-900 border border-white/10 rounded-xl p-3 text-white focus:ring-1 focus:ring-primary-500 outline-none placeholder-gray-600"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="admin@crm.pro"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Passcode</label>
            <input
              type="password"
              required
              className="w-full bg-dark-900 border border-white/10 rounded-xl p-3 text-white focus:ring-1 focus:ring-primary-500 outline-none"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white font-bold rounded-xl hover:from-primary-500 hover:to-purple-500 transition-all shadow-[0_0_20px_rgba(14,165,233,0.4)] mt-4"
          >
            Authenticate
          </button>

          <div className="text-center mt-6">
            <Link to="/signup" className="text-xs text-gray-400 hover:text-white transition-colors">
              Connection missing? <span className="text-primary-500 font-bold uppercase tracking-wider">Initialize Access</span>
            </Link>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default Login;
