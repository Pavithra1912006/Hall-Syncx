import React, { useEffect, useState } from 'react'
import api from '../api.js'
import toast from 'react-hot-toast'
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'

const empty = { name:'', faculty_id:'', dept:'', email:'', phone:'' }

export default function Faculty() {
  const [faculty, setFaculty] = useState([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchFaculty = async () => {
    const { data } = await api.get('/faculty', { params: search ? { search } : {} })
    setFaculty(data)
  }
  useEffect(() => { fetchFaculty() }, [search])

  const openAdd = () => { setForm(empty); setEditId(null); setModal(true) }
  const openEdit = f => { setForm({ name:f.name, faculty_id:f.faculty_id, dept:f.dept, email:f.email, phone:f.phone||'' }); setEditId(f.id); setModal(true) }

  const handleSubmit = async e => {
    e.preventDefault(); setLoading(true)
    try {
      if (editId) { await api.put(`/faculty/${editId}`, form); toast.success('Faculty updated') }
      else { await api.post('/faculty', form); toast.success('Faculty added') }
      setModal(false); fetchFaculty()
    } catch (err) { toast.error(err.response?.data?.error || 'Error') }
    finally { setLoading(false) }
  }

  const handleDelete = async id => {
    if (!window.confirm('Delete this faculty?')) return
    await api.delete(`/faculty/${id}`); toast.success('Deleted'); fetchFaculty()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Faculty</h1>
          <p className="text-slate-400 text-sm mt-1">{faculty.length} faculty members</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><PlusIcon className="w-4 h-4" />Add Faculty</button>
      </div>

      <div className="card p-4">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
          <input className="input-field with-icon" placeholder="Search name or faculty ID..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table>
            <thead><tr><th>#</th><th>Name</th><th>Faculty ID</th><th>Department</th><th>Email</th><th>Phone</th><th>Actions</th></tr></thead>
            <tbody>
              {faculty.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-slate-500">No faculty found</td></tr>
              ) : faculty.map((f, i) => (
                <tr key={f.id}>
                  <td className="text-slate-500">{i+1}</td>
                  <td className="font-medium text-white">{f.name}</td>
                  <td className="font-mono text-indigo-300">{f.faculty_id}</td>
                  <td>{f.dept}</td>
                  <td className="text-slate-400 text-xs">{f.email}</td>
                  <td className="text-slate-400 text-xs">{f.phone||'—'}</td>
                  <td>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(f)} className="btn-secondary py-1.5 px-3"><PencilIcon className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDelete(f.id)} className="btn-danger py-1.5 px-3"><TrashIcon className="w-3.5 h-3.5" /></button>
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
            <h2 className="text-xl font-bold text-white mb-6">{editId ? 'Edit Faculty' : 'Add Faculty'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm text-slate-400 mb-1.5">Full Name</label><input className="input-field" value={form.name} onChange={e => setForm({...form,name:e.target.value})} required /></div>
                <div><label className="block text-sm text-slate-400 mb-1.5">Faculty ID</label><input className="input-field" placeholder="FAC001" value={form.faculty_id} onChange={e => setForm({...form,faculty_id:e.target.value})} required /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm text-slate-400 mb-1.5">Department</label>
                  <input className="input-field" placeholder="e.g. CSE" value={form.dept} onChange={e => setForm({...form,dept:e.target.value})} required />
                </div>
                <div><label className="block text-sm text-slate-400 mb-1.5">Phone</label><input className="input-field" value={form.phone} onChange={e => setForm({...form,phone:e.target.value})} /></div>
              </div>
              <div><label className="block text-sm text-slate-400 mb-1.5">Email</label><input type="email" className="input-field" value={form.email} onChange={e => setForm({...form,email:e.target.value})} required /></div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
                  {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (editId ? 'Update' : 'Add')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
