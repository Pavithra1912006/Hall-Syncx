import React, { useEffect, useState } from 'react';
import api from '../api.js';
import toast from 'react-hot-toast';
import { PlusIcon, PencilIcon, TrashIcon, BuildingOfficeIcon } from '@heroicons/react/24/outline';

const emptyForm = { rows: 5, cols: 6, block: '', hall_number: '' };

export default function Halls() {
  const [halls, setHalls] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchHalls = async () => { const { data } = await api.get('/halls'); setHalls(data); };
  useEffect(() => { fetchHalls(); }, []);

  const openAdd = () => { setForm(emptyForm); setEditId(null); setModal(true); };
  const openEdit = h => { setForm({ rows: h.rows, cols: h.cols, block: h.block || '', hall_number: h.hall_number || '' }); setEditId(h.id); setModal(true); };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) { await api.put(`/halls/${editId}`, form); toast.success('Hall updated'); }
      else { await api.post('/halls', form); toast.success('Hall added'); }
      setModal(false);
      fetchHalls();
    } catch (err) { toast.error(err.response?.data?.error || 'Error'); }
    finally { setLoading(false); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this hall? All allocations will be removed.')) return;
    await api.delete(`/halls/${id}`);
    toast.success('Hall deleted');
    fetchHalls();
  };

  const GridPreview = ({ rows, cols }) => {
    const maxShow = Math.min(rows, 6);
    const maxCols = Math.min(cols, 8);
    return (
      <div className="mt-3 space-y-1">
        {Array.from({ length: maxShow }).map((_, r) => (
          <div key={r} className="flex gap-1">
            {Array.from({ length: maxCols }).map((_, c) => (
              <div key={c} className="w-4 h-3 rounded-sm bg-indigo-500/30 border border-indigo-500/20" />
            ))}
            {cols > maxCols && <span className="text-slate-600 text-xs self-center">+{cols - maxCols}</span>}
          </div>
        ))}
        {rows > maxShow && <p className="text-slate-600 text-xs">+{rows - maxShow} more rows</p>}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Exam Halls</h1>
          <p className="text-slate-400 text-sm mt-1">{halls.length} halls configured</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><PlusIcon className="w-4 h-4" />Add Hall</button>
      </div>

      {halls.length === 0 ? (
        <div className="card p-16 text-center">
          <BuildingOfficeIcon className="w-16 h-16 mx-auto text-slate-600 mb-4" />
          <h3 className="text-white font-semibold text-lg mb-2">No Halls Yet</h3>
          <p className="text-slate-400 mb-6">Add your first exam hall to get started</p>
          <button onClick={openAdd} className="btn-primary mx-auto"><PlusIcon className="w-4 h-4" />Add Hall</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {halls.map(h => (
            <div key={h.id} className="card p-6">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-white font-bold text-lg">{h.block || ''}{h.block && h.hall_number ? ' - ' : ''}{h.hall_number || ''}</h3>
                  <p className="text-slate-400 text-sm">{h.rows} rows × {h.cols} columns</p>
                </div>
                <span className="badge bg-indigo-500/20 text-indigo-300 text-sm">{h.rows * h.cols} seats</span>
              </div>
              <GridPreview rows={h.rows} cols={h.cols} />
              <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
                <button onClick={() => openEdit(h)} className="btn-secondary flex-1 justify-center flex items-center gap-1.5"><PencilIcon className="w-3.5 h-3.5" />Edit</button>
                <button onClick={() => handleDelete(h.id)} className="btn-danger flex-1 flex items-center justify-center gap-1.5"><TrashIcon className="w-3.5 h-3.5" />Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal-box">
            <h2 className="text-xl font-bold text-white mb-6">{editId ? 'Edit Hall' : 'Add New Hall'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Block</label>
                  <input className="input-field" placeholder="e.g. Block 1" value={form.block} onChange={e => setForm({ ...form, block: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Hall Number</label>
                  <input className="input-field" placeholder="e.g. H101" value={form.hall_number} onChange={e => setForm({ ...form, hall_number: e.target.value })} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Rows</label>
                  <input type="number" min="1" max="20" className="input-field" value={form.rows} onChange={e => setForm({ ...form, rows: parseInt(e.target.value) })} required />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Columns</label>
                  <input type="number" min="1" max="20" className="input-field" value={form.cols} onChange={e => setForm({ ...form, cols: parseInt(e.target.value) })} required />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                <p className="text-indigo-300 text-sm font-medium">Total Capacity: {form.rows * form.cols} seats</p>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
                  {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (editId ? 'Update' : 'Add Hall')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
