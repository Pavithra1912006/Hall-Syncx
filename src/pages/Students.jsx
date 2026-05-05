import React, { useEffect, useState, useCallback } from 'react';
import api from '../api.js';
import toast from 'react-hot-toast';
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';

const YEARS = [1, 2, 3, 4];
const DEPT_COLORS = { CSE: 'bg-blue-500/20 text-blue-300', ECE: 'bg-purple-500/20 text-purple-300', MECH: 'bg-orange-500/20 text-orange-300', IT: 'bg-green-500/20 text-green-300', CIVIL: 'bg-yellow-500/20 text-yellow-300', EEE: 'bg-red-500/20 text-red-300', MBA: 'bg-pink-500/20 text-pink-300', MCA: 'bg-cyan-500/20 text-cyan-300' };

const emptyForm = { name: '', reg_no: '', dept: 'CSE', year: 1, section: '' };

export default function Students() {
  const [students, setStudents] = useState([]);
  const [allDepts, setAllDepts] = useState([]);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/students/depts').then(({ data }) => setAllDepts(data));
  }, []);

  const fetchStudents = useCallback(async () => {
    const params = {};
    if (search) params.search = search;
    if (filterDept) params.dept = filterDept;
    if (filterYear) params.year = filterYear;
    const { data } = await api.get('/students', { params });
    setStudents(data);
  }, [search, filterDept, filterYear]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const openAdd = () => { setForm(emptyForm); setEditId(null); setModal(true); };
  const openEdit = s => { setForm({ name: s.name, reg_no: s.reg_no, dept: s.dept, year: s.year, section: s.section || '' }); setEditId(s.id); setModal(true); };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) { await api.put(`/students/${editId}`, form); toast.success('Student updated'); }
      else { await api.post('/students', form); toast.success('Student added'); }
      setModal(false);
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error saving student');
    } finally { setLoading(false); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this student?')) return;
    await api.delete(`/students/${id}`);
    toast.success('Student deleted');
    fetchStudents();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Students</h1>
          <p className="text-slate-400 text-sm mt-1">{students.length} students registered</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><PlusIcon className="w-4 h-4" />Add Student</button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
          <input className="input-field with-icon" placeholder="Search name or reg no..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <FunnelIcon className="w-4 h-4 text-slate-500" />
          <select className="input-field w-36" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
            <option value="">All Depts</option>
            {allDepts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select className="input-field w-28" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
            <option value="">All Years</option>
            {YEARS.map(y => <option key={y} value={y}>Year {y}</option>)}
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table>
            <thead><tr>
              <th>#</th><th>Name</th><th>Reg No</th><th>Department</th><th>Year</th><th>Section</th><th>Actions</th>
            </tr></thead>
            <tbody>
              {students.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-slate-500">No students found</td></tr>
              ) : students.map((s, i) => (
                <tr key={s.id}>
                  <td className="text-slate-500">{i + 1}</td>
                  <td className="font-medium text-white">{s.name}</td>
                  <td className="font-mono text-indigo-300">{s.reg_no}</td>
                  <td><span className={`badge ${DEPT_COLORS[s.dept] || 'bg-slate-500/20 text-slate-300'}`}>{s.dept}</span></td>
                  <td><span className="badge bg-slate-500/20 text-slate-300">Year {s.year}</span></td>
                  <td><span className="badge bg-teal-500/20 text-teal-300">{s.section || '—'}</span></td>
                  <td>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(s)} className="btn-secondary py-1.5 px-3"><PencilIcon className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDelete(s.id)} className="btn-danger py-1.5 px-3"><TrashIcon className="w-3.5 h-3.5" /></button>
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
            <h2 className="text-xl font-bold text-white mb-6">{editId ? 'Edit Student' : 'Add New Student'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1.5">Full Name</label>
                <input className="input-field" placeholder="Enter full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1.5">Register Number</label>
                <input className="input-field" placeholder="e.g. CS2021001" value={form.reg_no} onChange={e => setForm({ ...form, reg_no: e.target.value })} required />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Department</label>
                  <input className="input-field" placeholder="e.g. CSE" value={form.dept} onChange={e => setForm({ ...form, dept: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Year</label>
                  <select className="input-field" value={form.year} onChange={e => setForm({ ...form, year: parseInt(e.target.value) })}>
                    {YEARS.map(y => <option key={y} value={y}>Year {y}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Section</label>
                  <input className="input-field" placeholder="e.g. A" value={form.section} onChange={e => setForm({ ...form, section: e.target.value })} />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
                  {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (editId ? 'Update' : 'Add Student')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
