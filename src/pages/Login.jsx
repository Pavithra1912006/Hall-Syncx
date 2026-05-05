import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { AcademicCapIcon, LockClosedIcon, UserIcon } from '@heroicons/react/24/outline';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.username, form.password);
      navigate('/');
    } catch {
      toast.error('Invalid credentials. Try admin / admin123');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #020617 0%, #0f172a 50%, #1e1b4b 100%)' }}>
      {/* Background orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-md px-6">
        {/* Logo */}
        <div className="text-center mb-8">
          {/* ✏️ LOGIN PAGE LOGO — swap /logo.png with your image */}
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 mb-4 shadow-lg shadow-indigo-500/30">
            <img src="/logo.png" alt="HallSyncX" className="w-10 h-10 object-contain" onError={e => { e.target.style.display='none'; e.target.parentNode.innerHTML+='<span style="color:white;font-weight:800;font-size:22px">H</span>'; }} />
          </div>
          <h1 className="text-3xl font-bold text-white">HallSyncX</h1>
          <p className="text-slate-400 mt-1">Exam Seat Allocation System</p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-8 shadow-2xl">
          <h2 className="text-xl font-semibold text-white mb-6">Admin Login</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Username</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                <input className="input-field with-icon" placeholder="admin" value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })} required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Password</label>
              <div className="relative">
                <LockClosedIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                <input type="password" className="input-field with-icon" placeholder="••••••••" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })} required />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2">
              {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Sign In'}
            </button>
          </form>
          <p className="text-center text-slate-500 text-xs mt-4">Default: <code className="text-indigo-300">admin</code> / <code className="text-indigo-300">admin123</code></p>
          <div className="flex justify-center gap-4 mt-3 text-xs text-slate-500">
            <Link to="/faculty/login" className="hover:text-indigo-400">Faculty Login</Link>
            <span>·</span>
            <Link to="/student/login" className="hover:text-indigo-400">Student Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
