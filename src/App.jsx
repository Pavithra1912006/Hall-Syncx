import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Students from './pages/Students.jsx'
import Halls from './pages/Halls.jsx'
import Allocation from './pages/Allocation.jsx'
import Preview from './pages/Preview.jsx'
import Faculty from './pages/Faculty.jsx'
import Exams from './pages/Exams.jsx'
import Attendance from './pages/Attendance.jsx'
import BulkUpload from './pages/BulkUpload.jsx'
import FacultyLogin from './pages/FacultyLogin.jsx'
import FacultyDashboard from './pages/FacultyDashboard.jsx'
import StudentLogin from './pages/StudentLogin.jsx'
import StudentDashboard from './pages/StudentDashboard.jsx'

function Guard({ children, role }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>
  if (!user) return <Navigate to="/login" />
  if (role && user.role !== role) return <Navigate to="/login" />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#e2e8f0', border: '1px solid rgba(99,102,241,0.3)' } }} />
        <Routes>
          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/faculty/login" element={<FacultyLogin />} />
          <Route path="/student/login" element={<StudentLogin />} />

          {/* Admin */}
          <Route path="/" element={<Guard role="admin"><Layout /></Guard>}>
            <Route index element={<Dashboard />} />
            <Route path="students" element={<Students />} />
            <Route path="faculty" element={<Faculty />} />
            <Route path="halls" element={<Halls />} />
            <Route path="exams" element={<Exams />} />
            <Route path="allocation" element={<Allocation />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="preview" element={<Preview />} />
            <Route path="bulk-upload" element={<BulkUpload />} />
          </Route>

          {/* Faculty */}
          <Route path="/faculty/dashboard" element={<Guard role="faculty"><FacultyDashboard /></Guard>} />

          {/* Student */}
          <Route path="/student/dashboard" element={<Guard role="student"><StudentDashboard /></Guard>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
