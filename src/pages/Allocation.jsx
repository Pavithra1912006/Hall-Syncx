import React, { useEffect, useState } from 'react';
import api from '../api.js';
import toast from 'react-hot-toast';
import { ArrowPathIcon, TableCellsIcon, TrashIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const DEPT_COLORS = {
  CSE:   { bg: '#3b82f6', light: 'rgba(59,130,246,0.25)', text: '#93c5fd' },
  ECE:   { bg: '#a855f7', light: 'rgba(168,85,247,0.25)', text: '#d8b4fe' },
  MECH:  { bg: '#f97316', light: 'rgba(249,115,22,0.25)', text: '#fdba74' },
  IT:    { bg: '#22c55e', light: 'rgba(34,197,94,0.25)',  text: '#86efac' },
  CIVIL: { bg: '#eab308', light: 'rgba(234,179,8,0.25)',  text: '#fde047' },
  EEE:   { bg: '#ef4444', light: 'rgba(239,68,68,0.25)',  text: '#fca5a5' },
  MBA:   { bg: '#ec4899', light: 'rgba(236,72,153,0.25)', text: '#f9a8d4' },
  MCA:   { bg: '#06b6d4', light: 'rgba(6,182,212,0.25)',  text: '#67e8f9' },
};
const getDeptColor = d => DEPT_COLORS[d] || { bg: '#6366f1', light: 'rgba(99,102,241,0.25)', text: '#a5b4fc' };

const emptyForm = { hall_id: '', faculty_id: '', persons_per_bench: '2' };
const emptyRange = { reg_start: '', reg_end: '', exam_id: '' };

export default function Allocation() {
  const [halls, setHalls] = useState([]);
  const [hallStats, setHallStats] = useState({});
  const [exams, setExams] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [selectedHall, setSelectedHall] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [allocating, setAllocating] = useState(false);
  const [tooltip, setTooltip] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [ranges, setRanges] = useState([{ ...emptyRange }]);
  const [showForm, setShowForm] = useState(false);
  const [result, setResult] = useState(null);

  const fetchData = async () => {
    try {
      const [h, e, f, s] = await Promise.all([
        api.get('/halls'),
        api.get('/exams'),
        api.get('/faculty').catch(() => ({ data: [] })),
        api.get('/allocations/stats/summary').catch(() => ({ data: { hallStats: [] } })),
      ]);
      setHalls(h.data || []);
      setExams(e.data || []);
      setFaculty(f.data || []);
      const map = {};
      (s.data.hallStats || []).forEach(hs => {
        if (hs.id != null) map[Number(hs.id)] = { allocated: Number(hs.allocated), capacity: Number(hs.capacity) };
      });
      setHallStats(map);
    } catch (err) {
      console.error('fetchData error', err);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const loadSeats = async hall => {
    setSelectedHall(hall);
    setLoading(true);
    try {
      const { data } = await api.get(`/allocations/${hall.id}`);
      setSeats(data);
    } catch { setSeats([]); }
    finally { setLoading(false); }
  };

  const addRange = () => setRanges(r => [...r, { ...emptyRange }]);
  const removeRange = i => setRanges(r => r.filter((_, idx) => idx !== i));
  const updateRange = (i, k, v) => setRanges(r => r.map((row, idx) => idx === i ? { ...row, [k]: v } : row));

  const handleAllocate = async e => {
    e.preventDefault();
    if (!form.hall_id) { toast.error('Select a hall'); return; }
    if (!form.faculty_id) { toast.error('Select a faculty incharge'); return; }
    const valid = ranges.filter(r => r.reg_start && r.reg_end && r.exam_id);
    if (!valid.length) { toast.error('Fill register number range and select an exam'); return; }
    setAllocating(true); setResult(null);
    try {
      const { data } = await api.post('/allocations/allocate', {
        hall_id: parseInt(form.hall_id),
        ranges: valid.map(r => ({ reg_start: r.reg_start, reg_end: r.reg_end, exam_id: parseInt(r.exam_id) })),
        faculty_id: form.faculty_id ? parseInt(form.faculty_id) : undefined,
        persons_per_bench: parseInt(form.persons_per_bench) || 2,
      });
      setResult({ ok: true, data });
      toast.success(`✅ ${data.count} students allocated`, { duration: 4000 });
      await fetchData();
      const hall = halls.find(h => h.id === parseInt(form.hall_id));
      if (hall) loadSeats(hall);
    } catch (err) {
      const msg = err.response?.data?.error || 'Allocation failed';
      setResult({ ok: false, msg });
      toast.error(msg);
    }
    setAllocating(false);
  };

  const handleClear = async () => {
    if (!selectedHall || !window.confirm('Clear all allocations for this hall?')) return;
    await api.delete(`/allocations/${selectedHall.id}`);
    toast.success('Allocations cleared');
    setSeats([]);
    await fetchData();
  };

  const buildGrid = () => {
    if (!selectedHall) return [];
    const map = {};
    seats.forEach(s => { map[`${s.seat_row}-${s.seat_col}`] = s; });
    const grid = [];
    for (let r = 1; r <= selectedHall.rows; r++) {
      const row = [];
      for (let c = 1; c <= selectedHall.cols; c++) row.push(map[`${r}-${c}`] || null);
      grid.push(row);
    }
    return grid;
  };

  const grid = buildGrid();
  const deptSet = [...new Set(seats.map(s => s.dept))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Seat Allocation</h1>
          <p className="text-slate-400 text-sm mt-1">Allocate seats by register number range</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            {showForm ? 'Hide Form' : 'Allocate Seats'}
          </button>
          {selectedHall && (
            <button onClick={handleClear} className="btn-danger flex items-center gap-1.5">
              <TrashIcon className="w-4 h-4" />Clear Hall
            </button>
          )}
        </div>
      </div>

      {/* Allocation Form */}
      {showForm && (
        <div className="card p-6">
          <h2 className="text-white font-semibold mb-1">New Allocation</h2>
          <p className="text-slate-500 text-xs mb-5">Students are interleaved for mixed seating. Already-allocated students are skipped.</p>
          <form onSubmit={handleAllocate} className="space-y-5">

            {/* Step 1: Select Hall */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Step 1 — Select Hall <span className="text-red-400">*</span>
              </label>
              {halls.length === 0 ? (
                <p className="text-slate-500 text-sm">No halls found. <a href="/halls" className="text-indigo-400 underline">Add halls first</a>.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {halls.map(h => {
                    const st = hallStats[h.id];
                    const allocated = st ? st.allocated : 0;
                    const total = h.rows * h.cols;
                    const available = total - allocated;
                    const pct = total > 0 ? Math.round((allocated / total) * 100) : 0;
                    const selected = form.hall_id === String(h.id);
                    return (
                      <button type="button" key={h.id}
                        onClick={() => setForm(f => ({ ...f, hall_id: String(h.id) }))}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          selected ? 'border-indigo-500 bg-indigo-500/20 ring-1 ring-indigo-500' : 'border-white/10 bg-white/5 hover:border-indigo-400/50'
                        }`}>
                        <div className="flex items-start justify-between gap-1">
                          <p className="text-white text-xs font-semibold leading-tight">{h.name}</p>
                          {selected && <CheckCircleIcon className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-0.5" />}
                        </div>
                        {h.hall_number && <p className="text-slate-500 text-[10px]">#{h.hall_number}</p>}
                        <p className={`text-[11px] font-medium mt-1 ${available === 0 ? 'text-red-400' : 'text-green-400'}`}>
                          {available}/{total} seats free
                        </p>
                        <div className="mt-1.5 h-1 rounded-full bg-slate-700 overflow-hidden">
                          <div className="h-full rounded-full"
                            style={{ width: `${pct}%`, background: pct >= 90 ? '#ef4444' : pct >= 60 ? '#f97316' : '#22c55e' }} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
              {form.hall_id && (
                <p className="text-xs text-indigo-400 mt-2">
                  ✓ Selected: <strong>{halls.find(h => String(h.id) === form.hall_id)?.name}</strong>
                </p>
              )}
            </div>

            {/* Step 2: Persons per bench */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Step 2 — Persons per Bench <span className="text-red-400">*</span>
              </label>
              <select className="input-field w-48" value={form.persons_per_bench}
                onChange={e => setForm(f => ({ ...f, persons_per_bench: e.target.value }))}>
                <option value="1">1 per bench</option>
                <option value="2">2 per bench</option>
                <option value="3">3 per bench</option>
              </select>
            </div>

            {/* Step 3: Ranges + Exam */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Step 3 — Register Number Range & Exam Subject <span className="text-red-400">*</span>
              </label>
              <div className="space-y-3">
                {ranges.map((range, i) => (
                  <div key={i} className="p-4 rounded-xl border border-white/10 bg-slate-800/50 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-xs font-medium">Class {i + 1}</span>
                      {ranges.length > 1 && (
                        <button type="button" onClick={() => removeRange(i)} className="text-red-400 hover:text-red-300 text-xs">Remove</button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">Start Register No</label>
                        <input className="input-field font-mono" placeholder="e.g. CS2021A001"
                          value={range.reg_start} onChange={e => updateRange(i, 'reg_start', e.target.value)} required />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">End Register No</label>
                        <input className="input-field font-mono" placeholder="e.g. CS2021A030"
                          value={range.reg_end} onChange={e => updateRange(i, 'reg_end', e.target.value)} required />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Exam Subject <span className="text-red-400">*</span></label>
                      <select className="input-field" value={range.exam_id}
                        onChange={e => updateRange(i, 'exam_id', e.target.value)} required>
                        <option value="">— Select Exam Subject —</option>
                        {exams.length === 0 && <option disabled>No exams found. Add exams first.</option>}
                        {exams.map(ex => (
                          <option key={ex.id} value={ex.id}>
                            {ex.subject}{ex.subject_code ? ` (${ex.subject_code})` : ''} — {ex.dept} Y{ex.year}
                            {ex.section ? ` Sec ${ex.section}` : ''} · {ex.exam_date} · {ex.start_time}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" onClick={addRange}
                className="mt-2 text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                + Add Another Class
              </button>
            </div>

            {/* Step 4: Faculty (required) */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Step 4 — Faculty Incharge <span className="text-red-400">*</span>
              </label>
              <select className="input-field" value={form.faculty_id}
                onChange={e => setForm(f => ({ ...f, faculty_id: e.target.value }))} required>
                <option value="">— Select Faculty —</option>
                {faculty.map(f => (
                  <option key={f.id} value={f.id}>{f.name} ({f.faculty_id} · {f.dept})</option>
                ))}
              </select>
            </div>

            <div className="flex gap-3 pt-1">
              <button type="button" onClick={() => { setShowForm(false); setForm(emptyForm); setRanges([{ ...emptyRange }]); setResult(null); }}
                className="btn-secondary">Cancel</button>
              <button type="submit" disabled={allocating} className="btn-primary">
                {allocating
                  ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  : <ArrowPathIcon className="w-4 h-4" />}
                {allocating ? 'Allocating...' : 'Allocate Seats'}
              </button>
            </div>

            {result && (
              <div className={`text-xs p-3 rounded-lg border ${result.ok
                ? 'bg-green-500/10 border-green-500/20 text-green-300'
                : 'bg-red-500/10 border-red-500/20 text-red-300'}`}>
                {result.ok
                  ? `${result.data.count} students allocated${result.data.skipped_hall_full > 0 ? `, ${result.data.skipped_hall_full} skipped (hall full)` : ''}`
                  : result.msg}
              </div>
            )}
          </form>
        </div>
      )}

      {/* Hall View Cards */}
      <div>
        <p className="text-slate-400 text-sm mb-3">Click a hall to view its seating layout</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {halls.map(h => {
            const st = hallStats[h.id];
            const allocated = st ? st.allocated : 0;
            const total = h.rows * h.cols;
            const available = total - allocated;
            const pct = total > 0 ? Math.round((allocated / total) * 100) : 0;
            return (
              <button key={h.id} onClick={() => loadSeats(h)}
                className={`p-4 rounded-xl border text-left transition-all ${selectedHall?.id === h.id
                  ? 'border-indigo-500 bg-indigo-500/15 shadow-lg shadow-indigo-500/20'
                  : 'border-white/10 bg-white/5 hover:border-indigo-500/40'}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-white font-semibold text-sm">{h.name}</span>
                  {selectedHall?.id === h.id && <CheckCircleIcon className="w-4 h-4 text-indigo-400" />}
                </div>
                <p className="text-slate-400 text-xs">{h.rows} × {h.cols} = {total} seats</p>
                <p className="text-xs mt-0.5">
                  <span className={available === 0 ? 'text-red-400' : 'text-green-400'}>{available} available</span>
                  <span className="text-slate-600"> · {allocated} occupied</span>
                </p>
                <div className="mt-2 h-1.5 rounded-full bg-slate-700 overflow-hidden">
                  <div className="h-full rounded-full"
                    style={{ width: `${pct}%`, background: pct >= 90 ? '#ef4444' : pct >= 60 ? '#f97316' : '#22c55e' }} />
                </div>
              </button>
            );
          })}
          {halls.length === 0 && (
            <div className="col-span-4 text-center py-8 text-slate-500">
              <ExclamationTriangleIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
              No halls found. Add halls first.
            </div>
          )}
        </div>
      </div>

      {/* Seat Grid */}
      {selectedHall && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
            <div>
              <h2 className="text-white font-bold text-lg">{selectedHall.name} — Seating Layout</h2>
              <p className="text-slate-400 text-sm">{seats.length} / {selectedHall.rows * selectedHall.cols} seats occupied</p>
            </div>
            {deptSet.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {deptSet.map(dept => {
                  const c = getDeptColor(dept);
                  return (
                    <span key={dept} className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full"
                      style={{ background: c.light, color: c.text, border: `1px solid ${c.bg}40` }}>
                      <span className="w-2 h-2 rounded-full" style={{ background: c.bg }} />{dept}
                    </span>
                  );
                })}
                <span className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-slate-700/50 text-slate-400 border border-slate-600/30">
                  <span className="w-2 h-2 rounded-full bg-slate-600" />Empty
                </span>
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <span className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <div className="w-full py-2 px-6 rounded-xl mb-6 text-center text-sm font-semibold tracking-widest text-slate-300"
                style={{ background: 'linear-gradient(135deg,#1a2744,#0f1f3d)', border: '2px solid rgba(99,102,241,0.3)' }}>
                ◀ BLACKBOARD / FRONT ▶
              </div>
              <div className="overflow-x-auto pb-2">
                <div className="inline-block min-w-full">
                  {grid.map((row, ri) => (
                    <div key={ri} className="flex gap-2 mb-2 items-center">
                      <span className="text-slate-600 text-xs w-5 text-right flex-shrink-0">R{ri + 1}</span>
                      {row.map((seat, ci) => {
                        const c = seat ? getDeptColor(seat.dept) : null;
                        return (
                          <div key={ci} className="seat relative"
                            style={seat
                              ? { background: c.light, border: `1px solid ${c.bg}60`, color: c.text }
                              : { background: 'rgba(15,23,42,0.6)', border: '1px dashed rgba(71,85,105,0.4)', color: '#475569' }}
                            onMouseEnter={e => seat && setTooltip({ seat, x: e.clientX, y: e.clientY })}
                            onMouseLeave={() => setTooltip(null)}>
                            {seat ? (
                              <>
                                <span className="text-[8px] font-bold leading-none">{seat.dept}</span>
                                <span className="text-[7px] leading-none opacity-80 truncate w-full text-center px-0.5">{seat.name.split(' ')[0]}</span>
                                <span className="text-[6px] leading-none opacity-60">{seat.reg_no.slice(-4)}</span>
                              </>
                            ) : <span className="text-[10px]">—</span>}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
              {seats.length === 0 && (
                <div className="text-center py-10 text-slate-500">
                  <TableCellsIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">No seats allocated yet</p>
                  <p className="text-sm mt-1">Click "Allocate Seats" to get started</p>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Tooltip */}
      {tooltip && (
        <div className="fixed z-50 pointer-events-none px-3 py-2 rounded-xl text-xs shadow-xl"
          style={{ left: tooltip.x + 12, top: tooltip.y - 60, background: 'linear-gradient(135deg,#1e293b,#0f172a)', border: '1px solid rgba(99,102,241,0.4)', minWidth: 160 }}>
          <p className="text-white font-semibold">{tooltip.seat.name}</p>
          <p className="text-indigo-300 font-mono text-[10px]">{tooltip.seat.reg_no}</p>
          <div className="flex gap-2 mt-1 flex-wrap">
            <span className="badge text-[9px]" style={{ background: getDeptColor(tooltip.seat.dept).light, color: getDeptColor(tooltip.seat.dept).text }}>{tooltip.seat.dept}</span>
            <span className="badge bg-slate-700 text-slate-300 text-[9px]">Year {tooltip.seat.year}</span>
            {tooltip.seat.section && <span className="badge bg-teal-700/40 text-teal-300 text-[9px]">Sec {tooltip.seat.section}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
