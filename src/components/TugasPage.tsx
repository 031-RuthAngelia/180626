import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { 
  ClipboardList, 
  Plus, 
  Calendar, 
  Upload, 
  CheckCircle, 
  MessageSquare, 
  FileText, 
  Clock, 
  Sparkles, 
  FileCheck,
  TrendingUp,
  Image as ImageIcon,
  Check,
  Award
} from 'lucide-react';
import { getTranslation } from '../lib/translations';

interface TugasPageProps {
  role: 'siswa' | 'perusahaan';
  user: User;
  bahasa?: string;
}

interface TugasItem {
  id: number;
  judul: string;
  deskripsi: string;
  deadline: string;
  status: 'Pending' | 'In Progress' | 'Review' | 'Completed';
  targetSiswa?: string;
  fileSubmitted?: string;
  linkSubmitted?: string;
  nilai?: number;
  feedback?: string;
  tanggalKirim?: string;
  fotoKegiatan?: string;
}

export default function TugasPage({ role, user, bahasa = 'id' }: TugasPageProps) {
  // Load/store tasks in localStorage
  const [tugasList, setTugasList] = useState<TugasItem[]>(() => {
    const local = localStorage.getItem('magang_tugas');
    if (local) return JSON.parse(local);
    return [
      {
        id: 1,
        judul: 'Penyusunan Desain UI Dashboard PKL',
        deskripsi: 'Buat mockup dashboard aplikasi PKL Connect menggunakan Figma. Figma link dikumpul bersama pas foto screen layout.',
        deadline: '2026-06-20',
        status: 'Completed',
        targetSiswa: 'Ahmad Fauzi',
        fileSubmitted: 'figma_ui_pkl_dashboard.pdf',
        linkSubmitted: 'https://figma.com/file/mock-dashboard-pkl',
        nilai: 92,
        feedback: 'Desain sangat bersih, penggunaan warna sesuai corporate identity, layout rapi!',
        tanggalKirim: '2026-06-15',
        fotoKegiatan: 'figma_workspace.png'
      },
      {
        id: 2,
        judul: 'Integrasi Pemilihan Berkas di Google Drive',
        deskripsi: 'Gunakan OAuth 2.0 Implicit Flow client-side untuk menghubungkan Google Drive Explorer di profil siswa magang.',
        deadline: '2026-06-25',
        status: 'In Progress',
        targetSiswa: 'Ahmad Fauzi'
      },
      {
        id: 3,
        judul: 'Optimasi Database Query Indexing',
        deskripsi: 'Lakukan optimalisasi relasi query absensi dan input jurnal kegiatan siswa agar proses pemuatan data instan.',
        deadline: '2026-06-30',
        status: 'Pending',
        targetSiswa: 'Rizky Pratama'
      },
      {
        id: 4,
        judul: 'Refaktorisasi Keamanan Autentikasi Pengguna',
        deskripsi: 'Verifikasi keselarasan token sesi login dan amankan rute API admin dari celah serangan siber CSRF.',
        deadline: '2026-06-22',
        status: 'Review',
        targetSiswa: 'Ahmad Fauzi',
        fileSubmitted: 'security_report_auth.pdf',
        linkSubmitted: 'https://github.com/magang-user/secure-auth-auth',
        tanggalKirim: '2026-06-16'
      }
    ];
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('magang_tugas', JSON.stringify(tugasList));
  }, [tugasList]);

  // Student Actions states
  const [notif, setNotif] = useState('');
  const [selectedTaskForUpload, setSelectedTaskForUpload] = useState<number | null>(null);
  const [fileSub, setFileSub] = useState('');
  const [linkSub, setLinkSub] = useState('');
  const [fotoSub, setFotoSub] = useState('');

  // Handle task starting from Pending to In Progress
  const handleStartTask = (taskId: number) => {
    setTugasList(prev => prev.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          status: 'In Progress'
        };
      }
      return t;
    }));
    setNotif(bahasa === 'en' ? 'Task is now on progress!' : 'Projek berhasil dipindahkan ke status: On Progress!');
    setTimeout(() => setNotif(''), 3000);
  };

  // Perusahaan (Supervisor) Assign State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newJudul, setNewJudul] = useState('');
  const [newDeskripsi, setNewDeskripsi] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [newSiswaTarget, setNewSiswaTarget] = useState('Ahmad Fauzi');

  // Perusahaan (Supervisor) Grading State
  const [gradingTaskId, setGradingTaskId] = useState<number | null>(null);
  const [scoreInput, setScoreInput] = useState<number>(85);
  const [feedbackInput, setFeedbackInput] = useState('');

  // Handle task submission by pupil
  const handleSubmissionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskForUpload) return;

    setTugasList(prev => prev.map(t => {
      if (t.id === selectedTaskForUpload) {
        return {
          ...t,
          status: 'Review',
          fileSubmitted: fileSub || 'berkas_tugas_magang.pdf',
          linkSubmitted: linkSub || 'https://github.com/magang-user',
          fotoKegiatan: fotoSub || 'dokumentasi_task_complete.png',
          tanggalKirim: new Date().toISOString().substring(0, 10)
        };
      }
      return t;
    }));

    setNotif(bahasa === 'en' ? 'Project submitted successfully for company review!' : 'Hasil pekerjaan projek berhasil diserahkan! Status: Menunggu Review Perusahaan');
    setTimeout(() => setNotif(''), 3000);
    // Reset inputs
    setSelectedTaskForUpload(null);
    setFileSub('');
    setLinkSub('');
    setFotoSub('');
  };

  // Supervisor assigns new task
  const handleAssignTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJudul || !newDeskripsi || !newDeadline) {
      alert('Isi semua data tugas!');
      return;
    }

    const newTask: TugasItem = {
      id: tugasList.length > 0 ? Math.max(...tugasList.map(t => t.id)) + 1 : 1,
      judul: newJudul,
      deskripsi: newDeskripsi,
      deadline: newDeadline,
      status: 'Pending',
      targetSiswa: newSiswaTarget
    };

    setTugasList(prev => [...prev, newTask]);
    setNotif('Tugas baru berhasil dirilis untuk ' + newSiswaTarget);
    setTimeout(() => setNotif(''), 3000);

    // Reset Form
    setNewJudul('');
    setNewDeskripsi('');
    setNewDeadline('');
    setShowAddForm(false);
  };

  // Supervisor submits evaluation score & locks completed status
  const handleGradingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (gradingTaskId === null) return;

    setTugasList(prev => prev.map(t => {
      if (t.id === gradingTaskId) {
        return {
          ...t,
          status: 'Completed',
          nilai: scoreInput,
          feedback: feedbackInput
        };
      }
      return t;
    }));

    setNotif(bahasa === 'en' ? 'Task verification, grade and feedback recorded!' : 'Verifikasi & hasil penilaian sukses direkam! Status Tugas: Selesai.');
    setTimeout(() => setNotif(''), 3000);
    setGradingTaskId(null);
    setFeedbackInput('');
  };

  // Filter lists based on role
  const fitTugas = role === 'siswa' 
    ? tugasList.filter(t => t.targetSiswa === user.nama)
    : tugasList;

  // Compute metrics
  const totalTasks = fitTugas.length;
  const pendingTasks = fitTugas.filter(t => t.status === 'Pending').length;
  const progressTasks = fitTugas.filter(t => t.status === 'In Progress').length;
  const reviewTasks = fitTugas.filter(t => t.status === 'Review').length;
  const completedTasks = fitTugas.filter(t => t.status === 'Completed').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{getTranslation(bahasa, 'task.title')}</h1>
          <p className="text-slate-500 text-sm">{getTranslation(bahasa, 'task.sub')}</p>
        </div>
        {role === 'perusahaan' && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 px-3 rounded-lg transition flex items-center gap-1"
          >
            <Plus size={15} />
            <span>{showAddForm ? 'Batal Tambah' : 'Kirim Tugas Baru'}</span>
          </button>
        )}
      </div>

      {notif && (
        <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-200 flex items-center gap-2 text-sm font-semibold animate-pulse">
          <CheckCircle size={18} className="text-emerald-600" />
          <span>{notif}</span>
        </div>
      )}

      {/* Stats Summary Panel */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm text-center">
          <p className="text-[10px] text-slate-450 font-bold uppercase tracking-wider">Total Tugas</p>
          <p className="text-xl font-black text-slate-800 font-mono mt-0.5">{totalTasks}</p>
        </div>
        <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 shadow-sm text-center">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Tugas Dikasih</p>
          <p className="text-xl font-black text-slate-605 font-mono mt-0.5">{pendingTasks}</p>
        </div>
        <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-3.5 shadow-sm text-center">
          <p className="text-[10px] text-blue-500 font-bold uppercase tracking-wider">On Progress</p>
          <p className="text-xl font-black text-blue-600 font-mono mt-0.5">{progressTasks}</p>
        </div>
        <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-3.5 shadow-sm text-center">
          <p className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">Review Perusahaan</p>
          <p className="text-xl font-black text-amber-600 font-mono mt-0.5">{reviewTasks}</p>
        </div>
        <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3.5 shadow-sm text-center">
          <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">Selesai</p>
          <p className="text-xl font-black text-emerald-600 font-mono mt-0.5">{completedTasks}</p>
        </div>
      </div>

      {/* Assign Task From - Employer */}
      {role === 'perusahaan' && showAddForm && (
        <form onSubmit={handleAssignTask} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h2 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
            <ClipboardList className="text-blue-500" size={18} />
            <span>Formulir Pembagian Tugas Magang Baru</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Judul Penugasan</label>
              <input
                type="text"
                required
                value={newJudul}
                onChange={(e) => setNewJudul(e.target.value)}
                placeholder="Contoh: Membuat diagram alur CRUD database"
                className="px-3 py-2 w-full border rounded-lg text-xs text-slate-700 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Penerima Siswa Mandiri</label>
              <select
                value={newSiswaTarget}
                onChange={(e) => setNewSiswaTarget(e.target.value)}
                className="px-3 py-2 w-full border rounded-lg text-xs text-slate-700 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="Ahmad Fauzi">Ahmad Fauzi (Rekayasa Perangkat Lunak)</option>
                <option value="Rizky Pratama">Rizky Pratama (Teknik Komputer Jaringan)</option>
                <option value="Siti Rahma">Siti Rahma (Multimedia)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Deskripsi Petunjuk Kerja</label>
            <textarea
              required
              rows={3}
              value={newDeskripsi}
              onChange={(e) => setNewDeskripsi(e.target.value)}
              placeholder="Berikan langkah-langkah kerja yang terstruktur..."
              className="px-3 py-2 w-full border rounded-lg text-xs text-slate-700 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Batas Waktu Pengumpulan (Deadline)</label>
            <input
              type="date"
              required
              value={newDeadline}
              onChange={(e) => setNewDeadline(e.target.value)}
              className="px-3 py-2 w-full border rounded-lg text-xs text-slate-700 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="text-right">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-lg transition"
            >
              Rilis & Sebarkan Tugas
            </button>
          </div>
        </form>
      )}

      {/* Main Task Items Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Daftar Modul Tugas Kerja</h3>

          {fitTugas.length === 0 ? (
            <div className="bg-white border rounded-xl p-8 text-center text-slate-400 text-xs text-medium">
              Tidak ada penugasan magang aktif saat ini.
            </div>
          ) : (
            fitTugas.map((task) => (
              <div key={task.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 relative overflow-hidden hover:border-slate-300 transition duration-150">
                {/* Status Pill Badge */}
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-extrabold text-slate-800 text-sm">{task.judul}</h4>
                    {role === 'perusahaan' && (
                      <p className="text-[9px] text-indigo-600 font-bold uppercase mt-0.5">Siswa: {task.targetSiswa}</p>
                    )}
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide border ${
                    task.status === 'Completed' 
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                      : task.status === 'Review'
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : task.status === 'In Progress' 
                      ? 'bg-blue-100 text-blue-800 border-blue-200' 
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}>
                    {task.status === 'Pending' && 'Tugas Dikasih'}
                    {task.status === 'In Progress' && 'On Progress'}
                    {task.status === 'Review' && 'Review (Menunggu Verifikasi)'}
                    {task.status === 'Completed' && 'Selesai'}
                  </span>
                </div>

                <p className="text-slate-600 text-xs leading-relaxed">{task.deskripsi}</p>

                {/* Deadline & grading notes */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-[11px] text-slate-400 font-medium">
                  <span className="flex items-center gap-1 text-rose-500">
                    <Calendar size={13} />
                    <span>Deadline: {task.deadline}</span>
                  </span>

                  {task.nilai !== undefined ? (
                    <span className="flex items-center gap-1 text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-150 animate-bounce">
                      <Award size={13} />
                      <span>Nilai: {task.nilai}</span>
                    </span>
                  ) : (
                    <span className="text-slate-400 italic">Belum dinilai</span>
                  )}
                </div>

                {/* Submitted Files Evidence Panel */}
                {task.fileSubmitted && (
                  <div className="bg-slate-50 rounded-lg p-3 border border-slate-150 text-xs space-y-1.5 text-slate-600">
                    <div className="flex justify-between items-center">
                      <span className="font-bold flex items-center gap-1 text-slate-700">
                        <FileText size={13} className="text-slate-400" />
                        <span>{task.fileSubmitted}</span>
                      </span>
                      <span className="text-[9px] bg-slate-200 px-1 rounded font-mono">{task.tanggalKirim}</span>
                    </div>
                    {task.linkSubmitted && (
                      <p className="text-[10px] text-blue-600 truncate">Link: <a href={task.linkSubmitted} target="_blank" rel="noreferrer" className="underline">{task.linkSubmitted}</a></p>
                    )}
                  </div>
                )}

                {/* Feedback Note Display */}
                {task.feedback && (
                  <div className="bg-blue-50/50 rounded-lg p-3 border border-blue-100 text-[11px] text-blue-800 leading-relaxed">
                    <span className="font-black block uppercase tracking-wider text-[9px] text-blue-500 mb-1 flex items-center gap-1"><MessageSquare size={11}/> Catatan Evaluasi Hub Pembimbing:</span>
                    <p className="italic">"{task.feedback}"</p>
                  </div>
                )}

                {/* Submitting buttons for Pupil */}
                {role === 'siswa' && (
                  <div className="pt-2 text-right">
                    {task.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => handleStartTask(task.id)}
                        className="bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 ml-auto transition shadow-xs"
                      >
                        <Sparkles size={13} className="animate-pulse" />
                        <span>Mulai Kerjakan Projek</span>
                      </button>
                    )}
                    {task.status === 'In Progress' && (
                      <button
                        type="button"
                        onClick={() => { setSelectedTaskForUpload(task.id); setGradingTaskId(null); }}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 ml-auto transition shadow-xs"
                      >
                        <Upload size={13} />
                        <span>Kirim Hasil Pekerjaan</span>
                      </button>
                    )}
                    {task.status === 'Review' && (
                      <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded-lg border border-amber-100 inline-block font-semibold">
                        ⏱️ Review: Berkas Anda sedang diperiksa & diverifikasi Perusahaan
                      </div>
                    )}
                    {task.status === 'Completed' && (
                      <div className="text-xs text-emerald-605 bg-emerald-50 px-2 py-1.5 rounded-lg border border-emerald-100 inline-block font-bold">
                        🎉 Selamat! Tugas Selesai Diverifikasi
                      </div>
                    )}
                  </div>
                )}

                {/* Grading Action buttons for Employer Supervisor */}
                {role === 'perusahaan' && (
                  <div className="pt-2 text-right">
                    {task.status === 'Pending' && (
                      <span className="text-xs text-slate-400 italic">Status: Menunggu siswa memulai pengerjaan...</span>
                    )}
                    {task.status === 'In Progress' && (
                      <span className="text-xs text-blue-600 bg-blue-50 px-2.5 py-1.5 rounded-lg border border-blue-100 font-bold">
                        🔄 Sedang Dikerjakan (On Progress)
                      </span>
                    )}
                    {task.status === 'Review' && (
                      <button
                        type="button"
                        onClick={() => { setGradingTaskId(task.id); setSelectedTaskForUpload(null); }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 ml-auto transition shadow-xs"
                      >
                        <FileCheck size={13} />
                        <span>Beri Penilaian & Verifikasi Selesai</span>
                      </button>
                    )}
                    {task.status === 'Completed' && (
                      <span className="text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-100 font-bold inline-block">
                        ✅ Tugas Selesai & Terverifikasi
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Floating Actions/Sub-Forms Panel */}
        <div className="lg:col-span-1 space-y-6">
          {/* Student Upload Form modal-like anchor panel */}
          {role === 'siswa' && selectedTaskForUpload && (
            <form onSubmit={handleSubmissionSubmit} className="bg-white border-2 border-blue-500 rounded-xl p-5 shadow-md space-y-4 animate-in fade-in zoom-in duration-200">
              <div className="flex justify-between items-center border-b pb-2">
                <h4 className="font-extrabold text-slate-850 text-xs uppercase text-blue-600 flex items-center gap-1">
                  <Upload size={14} />
                  <span>Kirim Berkas Tugas</span>
                </h4>
                <button type="button" onClick={() => setSelectedTaskForUpload(null)} className="text-slate-400 text-xs font-bold hover:text-slate-600">Batal</button>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Nama File Dokumen</label>
                <input
                  type="text"
                  required
                  value={fileSub}
                  onChange={(e) => setFileSub(e.target.value)}
                  placeholder="figma_screens_ahmad.pdf"
                  className="px-2.5 py-1.5 w-full border text-xs text-slate-700 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Tautan Repository / Figma (Opsional)</label>
                <input
                  type="url"
                  value={linkSub}
                  onChange={(e) => setLinkSub(e.target.value)}
                  placeholder="https://github.com/..."
                  className="px-2.5 py-1.5 w-full border text-xs text-slate-700 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Simulasi Nama Gambar Foto Kegiatan Kerja</label>
                <input
                  type="text"
                  value={fotoSub}
                  onChange={(e) => setFotoSub(e.target.value)}
                  placeholder="desain_dashboard_figma.png"
                  className="px-2.5 py-1.5 w-full border text-xs text-slate-700 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-2 rounded-lg text-xs transition"
              >
                Konfirmasi Kirim Tugas
              </button>
            </form>
          )}

          {/* Supervisor Valuation grading form */}
          {role === 'perusahaan' && gradingTaskId && (
            <form onSubmit={handleGradingSubmit} className="bg-white border-2 border-emerald-500 rounded-xl p-5 shadow-md space-y-4 animate-in fade-in zoom-in duration-200">
              <div className="flex justify-between items-center border-b pb-2">
                <h4 className="font-extrabold text-slate-850 text-xs uppercase text-emerald-600 flex items-center gap-1">
                  <FileCheck size={14} />
                  <span>Grading Tugas & feedback</span>
                </h4>
                <button type="button" onClick={() => setGradingTaskId(null)} className="text-slate-400 text-xs font-bold hover:text-slate-600">Batal</button>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Skor Nilai Kerja (1-100)</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  required
                  value={scoreInput}
                  onChange={(e) => setScoreInput(parseInt(e.target.value) || 0)}
                  className="px-2.5 py-1.5 w-full border text-xs font-bold font-mono text-slate-700 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Catatan Koreksi (Umpan Balik)</label>
                <textarea
                  required
                  rows={3}
                  value={feedbackInput}
                  onChange={(e) => setFeedbackInput(e.target.value)}
                  placeholder="Sangat baik..."
                  className="px-2.5 py-1.5 w-full border text-xs text-slate-700 bg-white rounded-lg focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-2 rounded-lg text-xs transition"
              >
                Simpan Transkrip Nilas Tugas
              </button>
            </form>
          )}

          {/* Galeri Kegiatan (Album) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-800 text-xs flex items-center gap-2">
              <ImageIcon className="text-rose-500" size={17} />
              <span>Galeri Dokumentasi Kegiatan</span>
            </h3>
            <p className="text-[11px] text-slate-500 leading-normal">
              Foto bukti otentik pengerjaan tugas praktek magang siswa di tempat kerja terkait.
            </p>

            <div className="grid grid-cols-2 gap-2">
              {tugasList.filter(t => t.fotoKegiatan).map(t => (
                <div key={t.id} className="relative group rounded-lg overflow-hidden border border-slate-150 bg-slate-100 aspect-video flex items-center justify-center">
                  {/* Sample solid vector illustration representation mock */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-blue-100 to-indigo-100 flex flex-col items-center justify-center text-center p-2">
                    <span className="text-[9px] font-black text-indigo-700 truncate w-full px-1">{t.fotoKegiatan}</span>
                    <span className="text-[8px] bg-white text-slate-500 px-1 py-0.2 rounded mt-1 block">Tugas #{t.id}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
