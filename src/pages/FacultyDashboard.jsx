import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../api.js'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'
import { ArrowRightOnRectangleIcon, CalendarIcon, BuildingOfficeIcon, ClipboardDocumentListIcon, DocumentArrowDownIcon } from '@heroicons/react/24/outline'

export default function FacultyDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [exams, setExams] = useState([])
  const [selectedExam, setSelectedExam] = useState(null)
  const [allocations, setAllocations] = useState([])
  const [attendance, setAttendance] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/attendance/faculty/my-exams').then(r => setExams(r.data)).catch(() => {})
  }, [])

  const loadExam = async exam => {
    setSelectedExam(exam)
    if (!exam.hall_id) { setAllocations([]); return }
    const [allocRes, attRes] = await Promise.all([
      api.get(`/allocations/${exam.hall_id}`, { params: { exam_id: exam.id } }),
      api.get(`/attendance/${exam.id}`).catch(() => ({ data: [] }))
    ])
    setAllocations(allocRes.data)
    const map = {}
    attRes.data.forEach(a => { map[a.student_id] = a.status })
    setAttendance(map)
  }

  const toggle = id => setAttendance(p => ({ ...p, [id]: p[id] === 'present' ? 'absent' : 'present' }))

  const saveAttendance = async () => {
    setSaving(true)
    try {
      const records = allocations.map(a => ({ student_id: a.student_id, status: attendance[a.student_id] || 'absent' }))
      await api.post('/attendance/bulk-mark', { exam_id: selectedExam.id, hall_id: selectedExam.hall_id, records })
      toast.success('Attendance saved!')
    } catch (err) { toast.error('Error saving') }
    finally { setSaving(false) }
  }

  const downloadAttendance = () => {
    if (!selectedExam || allocations.length === 0) return
    const doc = new jsPDF()
    doc.setFontSize(16); doc.setFont('helvetica','bold')
    doc.text('ATTENDANCE SHEET', 105, 15, { align:'center' })
    doc.setFontSize(11); doc.setFont('helvetica','normal')
    doc.text(`Subject: ${selectedExam.subject} (${selectedExam.subject_code||''})`, 14, 28)
    doc.text(`Date: ${new Date(selectedExam.exam_date).toLocaleDateString('en-IN')}  |  Time: ${selectedExam.start_time} - ${selectedExam.end_time}`, 14, 35)
    doc.text(`Hall: ${selectedExam.hall_name||'—'}  |  Invigilator: ${user.name}`, 14, 42)
    let y = 55
    doc.setFontSize(9); doc.setFont('helvetica','bold')
    doc.text('#', 14, y); doc.text('Name', 22, y); doc.text('Reg No', 80, y); doc.text('Dept', 115, y); doc.text('Seat', 135, y); doc.text('Signature', 155, y); doc.text('Status', 185, y)
    doc.line(14, y+2, 200, y+2)
    y += 8; doc.setFont('helvetica','normal')
    allocations.forEach((s, i) => {
      if (y > 270) { doc.addPage(); y = 20 }
      const status = attendance[s.student_id] || 'absent'
      doc.text(String(i+1), 14, y)
      doc.text(s.name.slice(0,22), 22, y)
      doc.text(s.reg_no, 80, y)
      doc.text(s.dept, 115, y)
      doc.text(`R${s.seat_row}C${s.seat_col}`, 135, y)
      doc.rect(155, y-4, 25, 6)
      doc.setTextColor(status === 'present' ? 0 : 200, status === 'present' ? 150 : 0, 0)
      doc.text(status.toUpperCase(), 185, y)
      doc.setTextColor(0)
      y += 8
    })
    doc.save(`Attendance_${selectedExam.subject}_${selectedExam.exam_date}.pdf`)
  }

  const handleLogout = () => { logout(); navigate('/faculty/login') }

  return (
    <div className="min-h-screen" style={{ background:'linear-gradient(135deg,#020617,#0f172a)' }}>
      {/* Header */}
      <header className="glass border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="HallSyncX" className="w-8 h-8 object-contain" onError={e => e.target.style.display='none'} />
          <div>
            <h1 className="text-white font-bold text-sm">HallSyncX</h1>
            <p className="text-slate-500 text-xs">Faculty Portal</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-white text-sm font-medium">{user?.name}</p>
            <p className="text-slate-500 text-xs">{user?.dept} · {user?.faculty_id}</p>
          </div>
          <button onClick={handleLogout} className="btn-danger py-2 px-3 flex items-center gap-1.5 text-xs">
            <ArrowRightOnRectangleIcon className="w-4 h-4" />Logout
          </button>
        </div>
      </header>

      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Faculty Dashboard</h2>
          <p className="text-slate-400 text-sm mt-1">Select an exam to mark attendance</p>
        </div>

        {/* Exam Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {exams.map(e => (
            <button key={e.id} onClick={() => loadExam(e)}
              className={`p-5 rounded-xl border text-left transition-all ${selectedExam?.id === e.id ? 'border-purple-500 bg-purple-500/15' : 'border-white/10 bg-white/5 hover:border-purple-500/40'}`}>
              <div className="flex items-center gap-2 mb-2">
                <CalendarIcon className="w-4 h-4 text-purple-400" />
                <span className="text-white font-semibold text-sm">{e.subject}</span>
              </div>
              <p className="text-slate-400 text-xs">{e.dept} · Year {e.year}</p>
              <p className="text-slate-500 text-xs mt-1">{new Date(e.exam_date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})} · {e.start_time}</p>
              <div className="flex items-center gap-1 mt-2 text-slate-500 text-xs">
                <BuildingOfficeIcon className="w-3.5 h-3.5" />{e.hall_name||'No hall'}
              </div>
            </button>
          ))}
        </div>

        {/* Attendance Panel */}
        {selectedExam && allocations.length > 0 && (
          <div className="card p-6">
            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
              <div>
                <h3 className="text-white font-bold">{selectedExam.subject} — Attendance</h3>
                <p className="text-slate-400 text-sm">{allocations.length} students · Click row to toggle</p>
              </div>
              <div className="flex gap-2">
                <button onClick={downloadAttendance} className="btn-secondary flex items-center gap-1.5 text-xs">
                  <DocumentArrowDownIcon className="w-4 h-4" />Download Sheet
                </button>
                <button onClick={saveAttendance} disabled={saving} className="btn-primary" style={{ background:'linear-gradient(135deg,#7c3aed,#4f46e5)' }}>
                  {saving ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <ClipboardDocumentListIcon className="w-4 h-4" />}
                  Save
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table>
                <thead><tr><th>#</th><th>Name</th><th>Reg No</th><th>Seat</th><th>Status</th></tr></thead>
                <tbody>
                  {allocations.map((s, i) => {
                    const present = (attendance[s.student_id] || 'absent') === 'present'
                    return (
                      <tr key={s.student_id} className="cursor-pointer" onClick={() => toggle(s.student_id)}>
                        <td className="text-slate-500">{i+1}</td>
                        <td className="font-medium text-white">{s.name}</td>
                        <td className="font-mono text-indigo-300 text-xs">{s.reg_no}</td>
                        <td className="text-slate-400 text-xs">R{s.seat_row} C{s.seat_col}</td>
                        <td>
                          <span className={`badge ${present ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                            {present ? 'Present' : 'Absent'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
