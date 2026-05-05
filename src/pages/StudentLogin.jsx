import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import toast from 'react-hot-toast'
import { LockClosedIcon, IdentificationIcon } from '@heroicons/react/24/outline'

export default function StudentLogin() {
  const [form, setForm] = useState({ reg_no: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { studentLogin } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async e => {
    e.preventDefault(); setLoading(true)
    try {
      await studentLogin(form.reg_no, form.password)
      navigate('/student/dashboard')
    } catch { toast.error('Invalid Register Number or password') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg,#020617 0%,#0f172a 50%,#0d2137 100%)' }}>
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
      <div className="relative z-10 w-full max-w-md px-6">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 mb-4 shadow-lg shadow-cyan-500/30">
            <img src="/logo.png" alt="HallSyncX" className="w-10 h-10 object-contain" onError={e => { e.target.style.display='none'; e.target.parentNode.innerHTML+='<span style="color:white;font-weight:800;font-size:22px">H</span>' }} />
          </div>
          <h1 className="text-3xl font-bold text-white">HallSyncX</h1>
          <p className="text-slate-400 mt-1">Student Portal</p>
        </div>
        <div className="glass rounded-2xl p-8 shadow-2xl">
          <h2 className="text-xl font-semibold text-white mb-6">Student Login</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Register Number</label>
              <div className="relative">
                <IdentificationIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                <input className="input-field with-icon" placeholder="CS2021001" value={form.reg_no} onChange={e => setForm({...form,reg_no:e.target.value})} required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Password</label>
              <div className="relative">
                <LockClosedIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                <input type="password" className="input-field with-icon" placeholder="••••••••" value={form.password} onChange={e => setForm({...form,password:e.target.value})} required />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2" style={{ background:'linear-gradient(135deg,#0891b2,#4f46e5)' }}>
              {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Sign In'}
            </button>
          </form>
          <p className="text-center text-slate-500 text-xs mt-4">Default password: <code className="text-indigo-300">password</code></p>
          <div className="flex justify-center gap-4 mt-4 text-xs text-slate-500">
            <Link to="/login" className="hover:text-indigo-400">Admin Login</Link>
            <span>·</span>
            <Link to="/faculty/login" className="hover:text-indigo-400">Faculty Login</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
