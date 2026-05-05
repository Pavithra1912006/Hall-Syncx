import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import {
  HomeIcon, UserGroupIcon, BuildingOfficeIcon, TableCellsIcon,
  DocumentArrowDownIcon, ArrowRightOnRectangleIcon, Bars3Icon,
  XMarkIcon, AcademicCapIcon, UserIcon, CalendarIcon,
  ClipboardDocumentListIcon, ArrowUpTrayIcon
} from '@heroicons/react/24/outline'

const navItems = [
  { to: '/',             icon: HomeIcon,                   label: 'Dashboard' },
  { to: '/students',     icon: UserGroupIcon,              label: 'Students' },
  { to: '/faculty',      icon: UserIcon,                   label: 'Faculty' },
  { to: '/halls',        icon: BuildingOfficeIcon,         label: 'Halls' },
  { to: '/exams',        icon: CalendarIcon,               label: 'Exams' },
  { to: '/allocation',   icon: TableCellsIcon,             label: 'Seat Allocation' },
  { to: '/attendance',   icon: ClipboardDocumentListIcon,  label: 'Attendance' },
  { to: '/bulk-upload',  icon: ArrowUpTrayIcon,            label: 'Bulk Upload' },
  { to: '/preview',      icon: DocumentArrowDownIcon,      label: 'Preview & Export' },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const handleLogout = () => { logout(); navigate('/login') }

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center overflow-hidden flex-shrink-0">
            <img src="/logo.png" alt="HallSyncX" className="w-full h-full object-contain"
              onError={e => { e.target.style.display='none'; e.target.parentNode.innerHTML='<span style="color:white;font-weight:800;font-size:14px">H</span>' }} />
          </div>
          <div>
            <h1 className="text-white font-bold text-sm">HallSyncX</h1>
            <p className="text-slate-500 text-xs">Seat Allocation System</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'} onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon className="w-4 h-4 flex-shrink-0" />{label}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-white/5">
        <div className="flex items-center gap-3 mb-2 px-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {user?.username?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-medium truncate">{user?.username}</p>
            <p className="text-slate-500 text-xs">Administrator</p>
          </div>
        </div>
        <button onClick={handleLogout} className="nav-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
          <ArrowRightOnRectangleIcon className="w-4 h-4" />Logout
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="hidden lg:flex flex-col w-60 glass border-r border-white/5 flex-shrink-0">
        <Sidebar />
      </aside>
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-60 glass flex flex-col z-10">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 text-slate-400"><XMarkIcon className="w-5 h-5" /></button>
            <Sidebar />
          </aside>
        </div>
      )}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="glass border-b border-white/5 px-6 py-4 flex items-center justify-between lg:hidden">
          <button onClick={() => setSidebarOpen(true)} className="text-slate-400"><Bars3Icon className="w-6 h-6" /></button>
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="HallSyncX" className="w-6 h-6 object-contain" onError={e => e.target.style.display='none'} />
            <span className="text-white font-bold text-sm">HallSyncX</span>
          </div>
          <div className="w-6" />
        </header>
        <main className="flex-1 overflow-y-auto p-6"><Outlet /></main>
      </div>
    </div>
  )
}
