import React, { useEffect, useState } from 'react'
import api from '../api.js'
import { CheckCircleIcon, XCircleIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline'

export default function Attendance() {
  const [exams, setExams] = useState([])
  const [halls, setHalls] = useState([])
  const [selectedExam, setSelectedExam] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [hallId, setHallId] = useState(null)

  useEffect(() => {
    Promise.all([api.get('/exams'), api.get('/halls')])
      .then(([e, h]) => { setExams(e.data); setHalls(h.data) })
  }, [])

  const loadExam = async exam => {
    setSelectedExam(exam)
    setAttendance([])
    setHallId(null)
    try {
      const results = await Promise.all(
        halls.map(h => api.get(`/allocations/${h.id}`, { params: { exam_id: exam.id } })
          .then(r => ({ hall: h, data: r.data }))
          .catch(() => ({ hall: h, data: [] }))
        )
      )
      const found = results.find(r => r.data.length > 0)
      if (found) {
        setHallId(found.hall.id)
        const attRes = await api.get(`/attendance/${exam.id}`).catch(() => ({ data: [] }))
        setAttendance(attRes.data)
      }
    } catch (err) { console.error(err) }
  }

  const presentCount = attendance.filter(a => a.status === 'present').length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Attendance</h1>
        <p className="text-slate-400 text-sm mt-1">View exam attendance records</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {exams.length === 0 && (
          <div className="col-span-3 text-center py-8 text-slate-500">No exams scheduled yet.</div>
        )}
        {exams.map(e => (
          <button key={e.id} onClick={() => loadExam(e)}
            className={`p-4 rounded-xl border text-left transition-all ${selectedExam?.id === e.id
              ? 'border-indigo-500 bg-indigo-500/15' : 'border-white/10 bg-white/5 hover:border-indigo-500/40'}`}>
            <p className="text-white font-semibold text-sm">{e.subject}</p>
            <p className="text-slate-400 text-xs mt-1">
              {e.dept} · Year {e.year}{e.section ? ` · Sec ${e.section}` : ''} · {e.exam_date}
            </p>
            <p className="text-slate-500 text-xs mt-0.5">{e.start_time} – {e.end_time}</p>
          </button>
        ))}
      </div>

      {selectedExam && (
        <div className="card p-6">
          {attendance.length === 0 ? (
            <div className="text-center py-10 text-slate-500">
              <ClipboardDocumentListIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No attendance records for this exam yet</p>
              <p className="text-sm mt-1">Faculty must mark attendance first</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
                <div>
                  <h2 className="text-white font-bold">{selectedExam.subject}</h2>
                  <p className="text-slate-400 text-sm">
                    {attendance.length} students · Hall: {halls.find(h => h.id === hallId)?.name || '—'}
                  </p>
                </div>
                <div className="flex gap-3">
                  <div className="text-center px-4 py-2 rounded-xl bg-green-500/10 border border-green-500/20">
                    <p className="text-green-400 font-bold text-lg">{presentCount}</p>
                    <p className="text-green-500 text-xs">Present</p>
                  </div>
                  <div className="text-center px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20">
                    <p className="text-red-400 font-bold text-lg">{attendance.length - presentCount}</p>
                    <p className="text-red-500 text-xs">Absent</p>
                  </div>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table>
                  <thead><tr><th>#</th><th>Name</th><th>Reg No</th><th>Dept</th><th>Status</th><th>Marked At</th></tr></thead>
                  <tbody>
                    {attendance.map((a, i) => (
                      <tr key={a.student_id}>
                        <td className="text-slate-500">{i + 1}</td>
                        <td className="font-medium text-white">{a.name}</td>
                        <td className="font-mono text-indigo-300 text-xs">{a.reg_no}</td>
                        <td><span className="badge bg-indigo-500/20 text-indigo-300">{a.dept}</span></td>
                        <td>
                          {a.status === 'present'
                            ? <span className="flex items-center gap-1 text-green-400 text-sm font-medium"><CheckCircleIcon className="w-4 h-4" />Present</span>
                            : <span className="flex items-center gap-1 text-red-400 text-sm font-medium"><XCircleIcon className="w-4 h-4" />Absent</span>}
                        </td>
                        <td className="text-slate-500 text-xs">{a.marked_at ? new Date(a.marked_at).toLocaleString('en-IN') : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
