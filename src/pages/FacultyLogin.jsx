import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import toast from 'react-hot-toast'
import { LockClosedIcon, IdentificationIcon } from '@heroicons/react/24/outline'

export default function FacultyLogin() {
  const [form, setForm] = useState({ faculty_id: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { facultyLogin } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async e => {
    e.preventDefault(); setLoading(true)
    try {
      await facultyLogin(form.faculty_id, form.password)
      navigate('/faculty/dashboard')
    } catch { toast.error('Invalid Faculty ID or password') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg,#020617 0%,#0f172a 50%,#1a2744 100%)' }}>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
      <div className="relative z-10 w-full max-w-md px-6">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 mb-4 shadow-lg shadow-purple-500/30">
            <img src="/logo.png" alt="HallSyncX" className="w-10 h-10 object-contain" onError={e => { e.target.style.display='none'; e.target.parentNode.innerHTML+='<span style="color:white;font-weight:800;font-size:22px">H</span>' }} />
          </div>
          <h1 className="text-3xl font-bold text-white">HallSyncX</h1>
          <p className="text-slate-400 mt-1">Faculty Portal</p>
        </div>
        <div className="glass rounded-2xl p-8 shadow-2xl">
          <h2 className="text-xl font-semibold text-white mb-6">Faculty Login</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Faculty ID</label>
              <div className="relative">
                <IdentificationIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                <input className="input-field with-icon" placeholder="FAC001" value={form.faculty_id} onChange={e => setForm({...form,faculty_id:e.target.value})} required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Password</label>
              <div className="relative">
                <LockClosedIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                <input type="password" className="input-field with-icon" placeholder="••••••••" value={form.password} onChange={e => setForm({...form,password:e.target.value})} required />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2" style={{ background:'linear-gradient(135deg,#7c3aed,#4f46e5)' }}>
              {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Sign In'}
            </button>
          </form>
          <p className="text-center text-slate-500 text-xs mt-4">Default password: <code className="text-indigo-300">password</code></p>
          <div className="flex justify-center gap-4 mt-4 text-xs text-slate-500">
            <Link to="/login" className="hover:text-indigo-400">Admin Login</Link>
            <span>·</span>
            <Link to="/student/login" className="hover:text-indigo-400">Student Login</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
