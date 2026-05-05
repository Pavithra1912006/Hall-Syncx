import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import api from '../api.js'
import { UserGroupIcon, BuildingOfficeIcon, TableCellsIcon, CalendarIcon, UserIcon, ArrowRightIcon, PlusIcon } from '@heroicons/react/24/outline'

const COLORS = ['#6366f1','#a855f7','#f97316','#22c55e','#eab308','#ef4444','#ec4899','#06b6d4']

export default function Dashboard() {
  const [stats, setStats] = useState({ totalStudents:0, totalHalls:0, allocatedHalls:0, totalFaculty:0, totalExams:0, deptStats:[], yearStats:[], hallStats:[] })

  useEffect(() => {
    api.get('/allocations/stats/summary').then(r => setStats(r.data)).catch(() => {})
  }, [])

  const statCards = [
    { label: 'Students',       value: stats.totalStudents,  icon: UserGroupIcon,      color: 'from-blue-500 to-cyan-500',    bg: 'bg-blue-500/10',   link: '/students' },
    { label: 'Faculty',        value: stats.totalFaculty,   icon: UserIcon,           color: 'from-violet-500 to-purple-500',bg: 'bg-violet-500/10', link: '/faculty' },
    { label: 'Exam Halls',     value: stats.totalHalls,     icon: BuildingOfficeIcon, color: 'from-purple-500 to-pink-500',  bg: 'bg-purple-500/10', link: '/halls' },
    { label: 'Exams Scheduled',value: stats.totalExams,     icon: CalendarIcon,       color: 'from-orange-500 to-amber-500', bg: 'bg-orange-500/10', link: '/exams' },
    { label: 'Seats Allocated', value: stats.totalAllocated ?? stats.allocatedHalls, icon: TableCellsIcon, color: 'from-green-500 to-emerald-500', bg: 'bg-green-500/10', link: '/allocation' },
  ]

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg,#1e1b4b 0%,#312e81 50%,#4c1d95 100%)' }}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200&q=80")', backgroundSize:'cover', backgroundPosition:'center' }} />
        <div className="relative p-8">
          <span className="badge bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 mb-3 inline-block">Exam Management System</span>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome to HallSyncX</h1>
          <p className="text-slate-300 mb-5">Automate exam hall seating with intelligent department-based allocation.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/allocation" className="btn-primary"><TableCellsIcon className="w-4 h-4" />Generate Seating Plan</Link>
            <Link to="/students" className="btn-secondary"><PlusIcon className="w-4 h-4" />Add Students</Link>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map(({ label, value, icon: Icon, bg, link }) => (
          <Link key={label} to={link} className="stat-card group">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
              <Icon className="w-5 h-5 text-indigo-400" />
            </div>
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-slate-400 text-xs mt-1">{label}</p>
            <div className="flex items-center gap-1 mt-2 text-indigo-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
              View <ArrowRightIcon className="w-3 h-3" />
            </div>
          </Link>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Dept Bar Chart */}
        <div className="card p-6">
          <h2 className="text-white font-semibold mb-4">Students by Department</h2>
          {stats.deptStats.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.deptStats} margin={{ top:5, right:10, left:-20, bottom:5 }}>
                <XAxis dataKey="dept" tick={{ fill:'#94a3b8', fontSize:11 }} />
                <YAxis tick={{ fill:'#94a3b8', fontSize:11 }} />
                <Tooltip contentStyle={{ background:'#1e293b', border:'1px solid rgba(99,102,241,0.3)', borderRadius:8, color:'#e2e8f0' }} />
                <Bar dataKey="count" radius={[4,4,0,0]}>
                  {stats.deptStats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Year Pie Chart */}
        <div className="card p-6">
          <h2 className="text-white font-semibold mb-4">Students by Year</h2>
          {stats.yearStats.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={stats.yearStats.map(y => ({ ...y, year: `Year ${y.year}`, count: parseInt(y.count) }))}
                  dataKey="count" nameKey="year" cx="50%" cy="50%" outerRadius={80}
                  label={({ year, percent }) => `${year} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                  {stats.yearStats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background:'#1e293b', border:'1px solid rgba(99,102,241,0.3)', borderRadius:8, color:'#e2e8f0' }} />
                <Legend wrapperStyle={{ color:'#94a3b8', fontSize:12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Hall Usage */}
      {stats.hallStats.length > 0 && (
        <div className="card p-6">
          <h2 className="text-white font-semibold mb-4">Hall Seat Usage</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={stats.hallStats} margin={{ top:5, right:10, left:-20, bottom:5 }}>
              <XAxis dataKey="name" tick={{ fill:'#94a3b8', fontSize:11 }} />
              <YAxis tick={{ fill:'#94a3b8', fontSize:11 }} />
              <Tooltip contentStyle={{ background:'#1e293b', border:'1px solid rgba(99,102,241,0.3)', borderRadius:8, color:'#e2e8f0' }} />
              <Legend wrapperStyle={{ color:'#94a3b8', fontSize:12 }} />
              <Bar dataKey="allocated" name="Allocated" fill="#6366f1" radius={[4,4,0,0]} />
              <Bar dataKey="capacity"  name="Capacity"  fill="#1e293b" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
