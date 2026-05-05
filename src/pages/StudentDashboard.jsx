import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../api.js'
import jsPDF from 'jspdf'
import { ArrowRightOnRectangleIcon, MapPinIcon, CalendarIcon, ClockIcon, DocumentArrowDownIcon, QrCodeIcon } from '@heroicons/react/24/outline'

export default function StudentDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [seats, setSeats] = useState([])
  const [attendance, setAttendance] = useState({})
  const [qrData, setQrData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/students/my/seat'),
      api.get('/attendance/my').catch(() => ({ data: [] }))
    ]).then(([seatRes, attRes]) => {
      setSeats(seatRes.data)
      const map = {}
      attRes.data.forEach(a => { map[a.exam_id] = a.status })
      setAttendance(map)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const loadQR = async seat => {
    try {
      const { data } = await api.get(`/allocations/qr/${user.id}/${seat.hall_id || 1}`)
      setQrData(data)
    } catch { }
  }

  const downloadHallTicket = (seat) => {
    const doc = new jsPDF()
    // Header
    doc.setFillColor(79, 70, 229)
    doc.rect(0, 0, 210, 35, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(20); doc.setFont('helvetica','bold')
    doc.text('HALL TICKET', 105, 15, { align:'center' })
    doc.setFontSize(10); doc.setFont('helvetica','normal')
    doc.text('HallSyncX — Exam Management System', 105, 24, { align:'center' })

    // Student Info
    doc.setTextColor(30, 41, 59)
    doc.setFontSize(13); doc.setFont('helvetica','bold')
    doc.text('Student Details', 14, 48)
    doc.setFontSize(10); doc.setFont('helvetica','normal')
    const info = [
      ['Name', user.name],
      ['Register No', user.reg_no],
      ['Department', user.dept],
      ['Year', `Year ${user.year}`],
    ]
    info.forEach(([k, v], i) => {
      doc.setFont('helvetica','bold'); doc.text(`${k}:`, 14, 58 + i*8)
      doc.setFont('helvetica','normal'); doc.text(v || '—', 60, 58 + i*8)
    })

    // Exam Info
    doc.setFontSize(13); doc.setFont('helvetica','bold')
    doc.text('Exam Details', 14, 100)
    doc.setFontSize(10)
    const examInfo = [
      ['Subject', seat.subject || '—'],
      ['Subject Code', seat.subject_code || '—'],
      ['Date', seat.exam_date ? new Date(seat.exam_date).toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'}) : '—'],
      ['Time', seat.start_time ? `${seat.start_time} – ${seat.end_time}` : '—'],
      ['Hall', seat.hall_name || '—'],
      ['Seat', `Row ${seat.seat_row}, Column ${seat.seat_col}`],
    ]
    examInfo.forEach(([k, v], i) => {
      doc.setFont('helvetica','bold'); doc.text(`${k}:`, 14, 110 + i*8)
      doc.setFont('helvetica','normal'); doc.text(v, 60, 110 + i*8)
    })

    // QR placeholder
    if (qrData?.qr) {
      doc.addImage(qrData.qr, 'PNG', 150, 48, 45, 45)
      doc.setFontSize(8); doc.setTextColor(100)
      doc.text('Scan for verification', 172.5, 97, { align:'center' })
    }

    // Instructions
    doc.setFillColor(241, 245, 249)
    doc.rect(14, 165, 182, 40, 'F')
    doc.setTextColor(71, 85, 105); doc.setFontSize(9); doc.setFont('helvetica','bold')
    doc.text('Instructions:', 18, 173)
    doc.setFont('helvetica','normal')
    const instructions = ['1. Bring this hall ticket to the exam hall.','2. Arrive 15 minutes before the exam.','3. No electronic devices allowed.','4. Show this ticket to the invigilator.']
    instructions.forEach((t, i) => doc.text(t, 18, 180 + i*6))

    doc.save(`HallTicket_${user.reg_no}.pdf`)
  }

  const handleLogout = () => { logout(); navigate('/student/login') }

  return (
    <div className="min-h-screen" style={{ background:'linear-gradient(135deg,#020617,#0f172a)' }}>
      <header className="glass border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="HallSyncX" className="w-8 h-8 object-contain" onError={e => e.target.style.display='none'} />
          <div>
            <h1 className="text-white font-bold text-sm">HallSyncX</h1>
            <p className="text-slate-500 text-xs">Student Portal</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-white text-sm font-medium">{user?.name}</p>
            <p className="text-slate-500 text-xs">{user?.reg_no} · {user?.dept}</p>
          </div>
          <button onClick={handleLogout} className="btn-danger py-2 px-3 flex items-center gap-1.5 text-xs">
            <ArrowRightOnRectangleIcon className="w-4 h-4" />Logout
          </button>
        </div>
      </header>

      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white">My Exam Seats</h2>
          <p className="text-slate-400 text-sm mt-1">Your allocated seats and exam schedule</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <span className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : seats.length === 0 ? (
          <div className="card p-16 text-center">
            <MapPinIcon className="w-16 h-16 mx-auto text-slate-600 mb-4" />
            <h3 className="text-white font-semibold text-lg mb-2">No Seat Allocated Yet</h3>
            <p className="text-slate-400">Your seat has not been allocated. Please check back later.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {seats.map((seat, i) => (
              <div key={i} className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="badge bg-cyan-500/20 text-cyan-300">Seat Allocated</span>
                  {attendance[seat.exam_id] === 'present'
                    ? <span className="badge bg-green-500/20 text-green-300">✓ Present</span>
                    : attendance[seat.exam_id] === 'absent'
                    ? <span className="badge bg-red-500/20 text-red-300">✗ Absent</span>
                    : <span className="badge bg-slate-500/20 text-slate-400">Not Marked</span>}
                </div>
                {seat.subject && (
                  <div className="mb-4 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                    <p className="text-indigo-300 font-semibold">{seat.subject}</p>
                    {seat.subject_code && <p className="text-indigo-400 text-xs">{seat.subject_code}</p>}
                  </div>
                )}
                <div className="space-y-2">
                  {[
                    { icon: MapPinIcon, label: 'Hall', value: seat.hall_name },
                    { icon: MapPinIcon, label: 'Seat', value: `Row ${seat.seat_row}, Col ${seat.seat_col}` },
                    { icon: CalendarIcon, label: 'Date', value: seat.exam_date ? new Date(seat.exam_date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '—' },
                    { icon: ClockIcon, label: 'Time', value: seat.start_time ? `${seat.start_time} – ${seat.end_time}` : '—' },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-center gap-2 text-sm">
                      <Icon className="w-4 h-4 text-slate-500 flex-shrink-0" />
                      <span className="text-slate-400">{label}:</span>
                      <span className="text-white font-medium">{value || '—'}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
                  <button onClick={() => { loadQR(seat); }} className="btn-secondary flex-1 flex items-center justify-center gap-1.5 text-xs">
                    <QrCodeIcon className="w-4 h-4" />QR Code
                  </button>
                  <button onClick={() => downloadHallTicket(seat)} className="btn-primary flex-1 justify-center text-xs">
                    <DocumentArrowDownIcon className="w-4 h-4" />Hall Ticket
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* QR Modal */}
        {qrData && (
          <div className="modal-overlay" onClick={() => setQrData(null)}>
            <div className="modal-box text-center">
              <h2 className="text-xl font-bold text-white mb-4">QR Verification Code</h2>
              <img src={qrData.qr} alt="QR Code" className="mx-auto rounded-xl mb-4" style={{ width:200, height:200 }} />
              <p className="text-white font-semibold">{qrData.data?.name}</p>
              <p className="text-indigo-300 font-mono text-sm">{qrData.data?.reg_no}</p>
              <p className="text-slate-400 text-sm mt-1">{qrData.data?.hall_name} · Seat R{qrData.data?.seat_row}C{qrData.data?.seat_col}</p>
              <button onClick={() => setQrData(null)} className="btn-secondary mt-4 w-full justify-center">Close</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
