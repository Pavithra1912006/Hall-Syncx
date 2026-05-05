import React, { useEffect, useState } from 'react';
import api from '../api.js';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  DocumentArrowDownIcon, EyeIcon, BuildingOfficeIcon,
  PrinterIcon, CheckBadgeIcon
} from '@heroicons/react/24/outline';

const DEPT_COLORS = {
  CSE: '#3b82f6', ECE: '#a855f7', MECH: '#f97316',
  IT: '#22c55e', CIVIL: '#eab308', EEE: '#ef4444',
  MBA: '#ec4899', MCA: '#06b6d4',
};
const getDeptColor = d => DEPT_COLORS[d] || '#6366f1';

// hex to rgb helper
const hexToRgb = hex => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
};

export default function Preview() {
  const [halls, setHalls] = useState([]);
  const [selectedHall, setSelectedHall] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get('/halls').then(r => setHalls(r.data)); }, []);

  const loadSeats = async hall => {
    setSelectedHall(hall);
    setLoading(true);
    try {
      const { data } = await api.get(`/allocations/${hall.id}`);
      setSeats(data);
    } catch { setSeats([]); }
    finally { setLoading(false); }
  };

  const buildGrid = () => {
    if (!selectedHall) return [];
    const map = {};
    seats.forEach(s => { map[`${s.seat_row}-${s.seat_col}`] = s; });
    const grid = [];
    for (let r = 1; r <= selectedHall.rows; r++) {
      const row = [];
      for (let c = 1; c <= selectedHall.cols; c++) {
        row.push(map[`${r}-${c}`] || null);
      }
      grid.push(row);
    }
    return grid;
  };

  const exportPDF = () => {
    if (!selectedHall || seats.length === 0) {
      toast.error('No allocation data to export');
      return;
    }
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

    // Header
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 297, 297, 'F');
    doc.setFillColor(30, 27, 75);
    doc.rect(0, 0, 297, 22, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('HALL PLAN PRO — EXAM SEATING ARRANGEMENT', 148.5, 10, { align: 'center' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(165, 180, 252);
    doc.text(`Hall: ${selectedHall.name}   |   ${selectedHall.rows} Rows × ${selectedHall.cols} Cols   |   ${seats.length} Students Allocated`, 148.5, 17, { align: 'center' });

    // Table
    const tableData = seats.map((s, i) => [
      i + 1,
      s.name,
      s.reg_no,
      s.dept,
      `Year ${s.year}`,
      `Row ${s.seat_row}, Col ${s.seat_col}`,
    ]);

    autoTable(doc, {
      startY: 26,
      head: [['#', 'Student Name', 'Register No', 'Department', 'Year', 'Seat Position']],
      body: tableData,
      theme: 'grid',
      styles: { fontSize: 9, cellPadding: 3, textColor: [30, 41, 59], fillColor: [248, 250, 252] },
      headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold', fontSize: 9 },
      alternateRowStyles: { fillColor: [241, 245, 249] },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 55 },
        2: { cellWidth: 35 },
        3: { cellWidth: 25, halign: 'center' },
        4: { cellWidth: 20, halign: 'center' },
        5: { cellWidth: 40, halign: 'center' },
      },
      didParseCell: data => {
        if (data.section === 'body' && data.column.index === 3) {
          const dept = data.cell.raw;
          const color = hexToRgb(getDeptColor(dept));
          data.cell.styles.textColor = color;
          data.cell.styles.fontStyle = 'bold';
        }
      },
    });

    // Grid layout page
    doc.addPage('landscape');
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 297, 210, 'F');
    doc.setFillColor(30, 27, 75);
    doc.rect(0, 0, 297, 14, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`${selectedHall.name} — Visual Seat Layout`, 148.5, 9, { align: 'center' });

    // Blackboard
    doc.setFillColor(26, 39, 68);
    doc.roundedRect(40, 17, 217, 8, 2, 2, 'F');
    doc.setTextColor(165, 180, 252);
    doc.setFontSize(8);
    doc.text('◀  BLACKBOARD / FRONT  ▶', 148.5, 22.5, { align: 'center' });

    const startX = 14;
    const startY = 30;
    const cellW = Math.min(Math.floor(269 / selectedHall.cols), 28);
    const cellH = Math.min(Math.floor(170 / selectedHall.rows), 16);
    const grid = buildGrid();

    grid.forEach((row, ri) => {
      row.forEach((seat, ci) => {
        const x = startX + ci * (cellW + 1);
        const y = startY + ri * (cellH + 1);
        if (seat) {
          const [r, g, b] = hexToRgb(getDeptColor(seat.dept));
          doc.setFillColor(r, g, b);
          doc.setDrawColor(r, g, b);
          doc.roundedRect(x, y, cellW, cellH, 1, 1, 'FD');
          doc.setTextColor(255, 255, 255);
          doc.setFontSize(5);
          doc.setFont('helvetica', 'bold');
          doc.text(seat.dept, x + cellW / 2, y + cellH / 2 - 1.5, { align: 'center' });
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(4);
          doc.text(seat.name.split(' ')[0].slice(0, 8), x + cellW / 2, y + cellH / 2 + 1.5, { align: 'center' });
        } else {
          doc.setFillColor(30, 41, 59);
          doc.setDrawColor(51, 65, 85);
          doc.roundedRect(x, y, cellW, cellH, 1, 1, 'FD');
        }
      });
    });

    // Legend
    const depts = [...new Set(seats.map(s => s.dept))];
    let lx = startX;
    const ly = startY + selectedHall.rows * (cellH + 1) + 4;
    doc.setFontSize(6);
    depts.forEach(dept => {
      const [r, g, b] = hexToRgb(getDeptColor(dept));
      doc.setFillColor(r, g, b);
      doc.rect(lx, ly, 5, 4, 'F');
      doc.setTextColor(200, 200, 200);
      doc.text(dept, lx + 6, ly + 3);
      lx += 22;
    });

    doc.save(`HallSyncX_${selectedHall.name.replace(/\s+/g, '_')}.pdf`);
    toast.success('PDF exported successfully!');
  };

  const grid = buildGrid();
  const deptSet = [...new Set(seats.map(s => s.dept))];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Preview & Export</h1>
          <p className="text-slate-400 text-sm mt-1">Review seating plans and download as PDF</p>
        </div>
        {selectedHall && seats.length > 0 && (
          <button onClick={exportPDF} className="btn-primary">
            <DocumentArrowDownIcon className="w-4 h-4" />Export PDF
          </button>
        )}
      </div>

      {/* Hall Selector */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {halls.map(h => (
          <button key={h.id} onClick={() => loadSeats(h)}
            className={`p-5 rounded-xl border text-left transition-all ${
              selectedHall?.id === h.id
                ? 'border-indigo-500 bg-indigo-500/15 shadow-lg shadow-indigo-500/20'
                : 'border-white/10 bg-white/5 hover:border-indigo-500/40'
            }`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${selectedHall?.id === h.id ? 'bg-indigo-500' : 'bg-white/10'}`}>
                <BuildingOfficeIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold">{h.name}</p>
                <p className="text-slate-400 text-xs">{h.rows * h.cols} total seats</p>
              </div>
              {selectedHall?.id === h.id && <CheckBadgeIcon className="w-5 h-5 text-indigo-400 ml-auto" />}
            </div>
          </button>
        ))}
      </div>

      {/* Preview Panel */}
      {selectedHall && (
        <div className="card p-6">
          {/* Stats bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-5 border-b border-white/5">
            <div>
              <h2 className="text-white font-bold text-xl">{selectedHall.name}</h2>
              <p className="text-slate-400 text-sm mt-0.5">
                {seats.length} allocated · {selectedHall.rows * selectedHall.cols - seats.length} empty
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {[
                { label: 'Total Seats', value: selectedHall.rows * selectedHall.cols },
                { label: 'Occupied', value: seats.length },
                { label: 'Departments', value: deptSet.length },
              ].map(({ label, value }) => (
                <div key={label} className="text-center px-4 py-2 rounded-xl bg-white/5 border border-white/5">
                  <p className="text-white font-bold text-lg">{value}</p>
                  <p className="text-slate-500 text-xs">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <span className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : seats.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <EyeIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No allocation found for this hall</p>
              <p className="text-sm mt-1">Go to Seat Allocation page to generate a plan first</p>
            </div>
          ) : (
            <>
              {/* Legend */}
              <div className="flex flex-wrap gap-2 mb-5">
                {deptSet.map(dept => (
                  <span key={dept} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full"
                    style={{ background: `${getDeptColor(dept)}25`, color: getDeptColor(dept), border: `1px solid ${getDeptColor(dept)}40` }}>
                    <span className="w-2 h-2 rounded-full" style={{ background: getDeptColor(dept) }} />
                    {dept}
                  </span>
                ))}
              </div>

              {/* Blackboard */}
              <div className="w-full py-2 rounded-xl mb-4 text-center text-sm font-semibold tracking-widest text-slate-300"
                style={{ background: 'linear-gradient(135deg,#1a2744,#0f1f3d)', border: '2px solid rgba(99,102,241,0.3)' }}>
                ◀ BLACKBOARD / FRONT ▶
              </div>

              {/* Seat Grid */}
              <div className="overflow-x-auto">
                <div className="inline-block min-w-full">
                  {grid.map((row, ri) => (
                    <div key={ri} className="flex gap-1.5 mb-1.5 items-center">
                      <span className="text-slate-600 text-xs w-6 text-right flex-shrink-0">R{ri + 1}</span>
                      {row.map((seat, ci) => (
                        <div key={ci} title={seat ? `${seat.name} | ${seat.reg_no} | ${seat.dept} | Year ${seat.year}` : 'Empty'}
                          className="w-14 h-14 rounded-lg flex flex-col items-center justify-center text-center p-1 transition-all hover:scale-105 cursor-default"
                          style={seat ? {
                            background: `${getDeptColor(seat.dept)}22`,
                            border: `1px solid ${getDeptColor(seat.dept)}50`,
                            color: getDeptColor(seat.dept),
                          } : {
                            background: 'rgba(30,41,59,0.5)',
                            border: '1px dashed rgba(71,85,105,0.4)',
                            color: '#475569',
                          }}>
                          {seat ? (
                            <>
                              <span className="text-[8px] font-bold leading-none">{seat.dept}</span>
                              <span className="text-[7px] leading-none mt-0.5 opacity-90 truncate w-full px-0.5">{seat.name.split(' ')[0]}</span>
                              <span className="text-[6px] leading-none mt-0.5 opacity-60">{seat.reg_no.slice(-4)}</span>
                            </>
                          ) : <span className="text-[10px]">—</span>}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Table View */}
              <div className="mt-8 pt-6 border-t border-white/5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-semibold">Allocation List</h3>
                  <button onClick={exportPDF} className="btn-secondary flex items-center gap-1.5 text-xs">
                    <PrinterIcon className="w-3.5 h-3.5" />Print / Export PDF
                  </button>
                </div>
                <div className="overflow-x-auto rounded-xl border border-white/5">
                  <table>
                    <thead><tr>
                      <th>#</th><th>Name</th><th>Reg No</th><th>Dept</th><th>Year</th><th>Seat</th>
                    </tr></thead>
                    <tbody>
                      {seats.map((s, i) => (
                        <tr key={i}>
                          <td className="text-slate-500">{i + 1}</td>
                          <td className="text-white font-medium">{s.name}</td>
                          <td className="font-mono text-indigo-300 text-xs">{s.reg_no}</td>
                          <td>
                            <span className="badge text-xs font-bold px-2 py-0.5 rounded-full"
                              style={{ background: `${getDeptColor(s.dept)}20`, color: getDeptColor(s.dept), border: `1px solid ${getDeptColor(s.dept)}40` }}>
                              {s.dept}
                            </span>
                          </td>
                          <td><span className="badge bg-slate-700/50 text-slate-300 text-xs">Y{s.year}</span></td>
                          <td className="text-slate-300 text-xs font-mono">R{s.seat_row} C{s.seat_col}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
