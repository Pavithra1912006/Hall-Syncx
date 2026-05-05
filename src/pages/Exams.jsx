import React, { useEffect, useState } from 'react'
import api from '../api.js'
import toast from 'react-hot-toast'
import { PlusIcon, PencilIcon, TrashIcon, CalendarIcon } from '@heroicons/react/24/outline'

const YEARS = [1,2,3,4]
const empty = { subject:'', subject_code:'', dept:'CSE', year:1, section:'', exam_date:'', start_time:'09:00', end_time:'12:00' }

export default function Exams() {
  const [exams, setExams] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(false)

  const today = new Date().toISOString().split('T')[0]

  const fetchAll = async () => {
    const { data } = await api.get('/exams')
    setExams(data.filter(e => e.exam_date?.split('T')[0] >= today))
  }
  useEffect(() => { fetchAll() }, [])

  const openAdd = () => { setForm(empty); setEditId(null); setModal(true) }
  const openEdit = e => {
    setForm({ subject:e.subject, subject_code:e.subject_code||'', dept:e.dept, year:e.year, section:e.section||'', exam_date:e.exam_date?.split('T')[0]||'', start_time:e.start_time, end_time:e.end_time })
    setEditId(e.id); setModal(true)
  }

  const handleSubmit = async ev => {
    ev.preventDefault(); setLoading(true)
    try {
      if (editId) { await api.put(`/exams/${editId}`, form); toast.success('Exam updated') }
      else { await api.post('/exams', form); toast.success('Exam added') }
      setModal(false); fetchAll()
    } catch (err) { toast.error(err.response?.data?.error || 'Error') }
    finally { setLoading(false) }
  }

  const handleDelete = async id => {
    if (!window.confirm('Delete this exam?')) return
    await api.delete(`/exams/${id}`); toast.success('Deleted'); fetchAll()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Exams</h1>
          <p className="text-slate-400 text-sm mt-1">{exams.length} exams scheduled</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><PlusIcon className="w-4 h-4" />Schedule Exam</button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table>
            <thead><tr><th>#</th><th>Subject</th><th>Code</th><th>Dept</th><th>Year</th><th>Section</th><th>Date</th><th>Time</th><th>Actions</th></tr></thead>
            <tbody>
              {exams.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-12 text-slate-500">
                  <CalendarIcon className="w-10 h-10 mx-auto mb-2 opacity-30" />No exams scheduled
                </td></tr>
              ) : exams.map((e, i) => (
                <tr key={e.id}>
                  <td className="text-slate-500">{i+1}</td>
                  <td className="font-medium text-white">{e.subject}</td>
                  <td className="font-mono text-indigo-300 text-xs">{e.subject_code||'—'}</td>
                  <td><span className="badge bg-indigo-500/20 text-indigo-300">{e.dept}</span></td>
                  <td><span className="badge bg-slate-500/20 text-slate-300">Y{e.year}</span></td>
                  <td><span className="badge bg-teal-500/20 text-teal-300">{e.section||'—'}</span></td>
                  <td className="text-slate-300 text-sm">{new Date(e.exam_date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</td>
                  <td className="text-slate-400 text-xs">{e.start_time} – {e.end_time}</td>
                  <td>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(e)} className="btn-secondary py-1.5 px-3"><PencilIcon className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDelete(e.id)} className="btn-danger py-1.5 px-3"><TrashIcon className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal-box">
            <h2 className="text-xl font-bold text-white mb-6">{editId ? 'Edit Exam' : 'Schedule Exam'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm text-slate-400 mb-1.5">Subject</label><input className="input-field" value={form.subject} onChange={e => setForm({...form,subject:e.target.value})} required /></div>
                <div><label className="block text-sm text-slate-400 mb-1.5">Subject Code</label><input className="input-field" placeholder="CS301" value={form.subject_code} onChange={e => setForm({...form,subject_code:e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="block text-sm text-slate-400 mb-1.5">Department</label>
                  <input className="input-field" placeholder="e.g. CSE" value={form.dept} onChange={e => setForm({...form,dept:e.target.value})} required />
                </div>
                <div><label className="block text-sm text-slate-400 mb-1.5">Year</label>
                  <select className="input-field" value={form.year} onChange={e => setForm({...form,year:parseInt(e.target.value)})}>
                    {YEARS.map(y => <option key={y} value={y}>Year {y}</option>)}
                  </select>
                </div>
                <div><label className="block text-sm text-slate-400 mb-1.5">Section</label>
                  <input className="input-field" placeholder="e.g. A" value={form.section} onChange={e => setForm({...form,section:e.target.value})} />
                </div>
              </div>
              <div><label className="block text-sm text-slate-400 mb-1.5">Exam Date</label><input type="date" className="input-field" min={today} value={form.exam_date} onChange={e => setForm({...form,exam_date:e.target.value})} required /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm text-slate-400 mb-1.5">Start Time</label><input type="time" className="input-field" value={form.start_time} onChange={e => setForm({...form,start_time:e.target.value})} required /></div>
                <div><label className="block text-sm text-slate-400 mb-1.5">End Time</label><input type="time" className="input-field" value={form.end_time} onChange={e => setForm({...form,end_time:e.target.value})} required /></div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
                  {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (editId ? 'Update' : 'Schedule')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
