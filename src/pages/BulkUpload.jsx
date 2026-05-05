import React, { useState, useRef } from 'react'
import api from '../api.js'
import toast from 'react-hot-toast'
import { ArrowUpTrayIcon, DocumentTextIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline'

const TYPES = [
  {
    key: 'students',
    label: 'Students',
    endpoint: '/upload/students',
    columns: 'name, reg_no, dept, year, section, email, phone',
    example: 'Arjun Kumar,CS2021001,CSE,1,A,arjun@college.edu,9876543210\nPriya Sharma,EC2021002,ECE,2,B,priya@college.edu,9876543211',
    notes: 'section, email, phone are optional • section can be any value (A, B, 1, etc.) • Duplicate reg_no will be skipped',
  },
  {
    key: 'faculty',
    label: 'Faculty',
    endpoint: '/upload/faculty',
    columns: 'name, faculty_id, dept, email, phone',
    example: 'Dr. Ramesh Kumar,FAC001,CSE,ramesh@college.edu,9000000001\nProf. Sunita Rao,FAC002,ECE,sunita@college.edu,9000000002',
    notes: 'phone is optional • Duplicate faculty_id will be updated',
  },
  {
    key: 'halls',
    label: 'Halls',
    endpoint: '/upload/halls',
    columns: 'name, rows, cols, block, hall_number',
    example: 'Hall A,5,6,Block 1,H101\nHall B,4,5,Block 2,H201',
    notes: 'block and hall_number are optional',
  },
  {
    key: 'exams',
    label: 'Exam Schedule',
    endpoint: '/upload/exams',
    columns: 'subject, subject_code, dept, year, section, exam_date, start_time, end_time',
    example: 'Data Structures,CS301,CSE,3,A,2025-06-10,09:00,12:00\nCircuit Theory,EC201,ECE,2,B,2025-06-11,09:00,12:00',
    notes: 'subject_code and section are optional • section can be any value • exam_date format: YYYY-MM-DD',
  },
]

export default function BulkUpload() {
  const [activeType, setActiveType] = useState('students')
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [drag, setDrag] = useState(false)
  const inputRef = useRef()

  const current = TYPES.find(t => t.key === activeType)

  const switchType = key => { setActiveType(key); setFile(null); setResult(null) }

  const handleFile = f => {
    if (!f) return
    setFile(f); setResult(null)
  }

  const handleUpload = async () => {
    if (!file) return
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      // Do NOT set Content-Type manually — let axios set it with the correct boundary
      const { data } = await api.post(current.endpoint, fd)
      setResult(data)
      if (data.success > 0) toast.success(`${data.success} ${current.label.toLowerCase()} uploaded!`)
      if (data.errors.length > 0) toast.error(`${data.errors.length} rows had errors`)
    } catch (err) {
      const status = err.response?.status
      const msg = err.response?.data?.error || err.response?.data?.message || err.message || 'Upload failed'
      toast.error(`${status ? `[${status}] ` : ''}${msg}`)
    }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Bulk Upload</h1>
        <p className="text-slate-400 text-sm mt-1">Upload data via CSV files</p>
      </div>

      {/* Type Tabs */}
      <div className="flex gap-2 flex-wrap">
        {TYPES.map(t => (
          <button key={t.key} onClick={() => switchType(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeType === t.key
                ? 'bg-indigo-600 text-white'
                : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white border border-white/10'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* CSV Format */}
      <div className="card p-5">
        <h2 className="text-white font-semibold mb-3">CSV Format — {current.label}</h2>
        <div className="bg-slate-900 rounded-xl p-4 font-mono text-xs text-green-400 overflow-x-auto">
          <p className="text-slate-500 mb-1"># Required columns:</p>
          <p>{current.columns}</p>
          <p className="text-slate-500 mt-2 mb-1"># Example rows:</p>
          {current.example.split('\n').map((line, i) => <p key={i}>{line}</p>)}
        </div>
        <p className="text-slate-500 text-xs mt-3">{current.notes}</p>
      </div>

      {/* Drop Zone */}
      <div
        className={`card p-10 text-center border-2 border-dashed transition-all cursor-pointer ${drag ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/10 hover:border-indigo-500/40'}`}
        onDragOver={e => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]) }}
        onClick={() => inputRef.current.click()}>
        <input ref={inputRef} type="file" accept=".csv,.tsv,.txt,.xls,.xlsx" className="hidden" onChange={e => handleFile(e.target.files[0])} />
        <ArrowUpTrayIcon className="w-12 h-12 mx-auto text-slate-500 mb-3" />
        {file ? (
          <div>
            <p className="text-white font-medium flex items-center justify-center gap-2"><DocumentTextIcon className="w-5 h-5 text-indigo-400" />{file.name}</p>
            <p className="text-slate-400 text-sm mt-1">{(file.size/1024).toFixed(1)} KB</p>
          </div>
        ) : (
          <div>
            <p className="text-white font-medium">Drop CSV file here or click to browse</p>
            <p className="text-slate-500 text-sm mt-1">Max file size: 20MB</p>
          </div>
        )}
      </div>

      {file && (
        <button onClick={handleUpload} disabled={loading} className="btn-primary">
          {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <ArrowUpTrayIcon className="w-4 h-4" />}
          {loading ? 'Uploading...' : `Upload ${current.label}`}
        </button>
      )}

      {/* Results */}
      {result && (
        <div className="card p-6 space-y-4">
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500/10 border border-green-500/20">
              <CheckCircleIcon className="w-5 h-5 text-green-400" />
              <div><p className="text-green-400 font-bold">{result.success}</p><p className="text-green-600 text-xs">Uploaded</p></div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20">
              <XCircleIcon className="w-5 h-5 text-red-400" />
              <div><p className="text-red-400 font-bold">{result.errors.length}</p><p className="text-red-600 text-xs">Errors</p></div>
            </div>
          </div>
          {result.errors.length > 0 && (
            <div>
              <h3 className="text-white font-medium mb-2">Error Details</h3>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {result.errors.map((e, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs p-2 rounded-lg bg-red-500/10 border border-red-500/20">
                    <XCircleIcon className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <span className="text-red-300">Row {e.row}{e.reg_no ? ` (${e.reg_no})` : e.faculty_id ? ` (${e.faculty_id})` : ''}: {e.error}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
