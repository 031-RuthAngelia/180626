import React, { useState } from 'react';
import { Internship, Application, User, SuratPengantar, SuratPenerimaan } from '../types';
import { 
  Building, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  MapPin, 
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
  FileCheck,
  ClipboardList,
  Award,
  UploadCloud,
  FileCode,
  ThumbsUp,
  Printer,
  Copy,
  Check,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { getTranslation } from '../lib/translations';

interface SiswaDashboardProps {
  lowonganList: Internship[];
  applications: Application[];
  onViewDetail: (id: number) => void;
  onNavigate: (page: string) => void;
  bahasa?: string;
  user?: User;
  suratPengantar?: SuratPengantar[];
  suratPenerimaan?: SuratPenerimaan[];
}

export default function SiswaDashboard({ 
  lowonganList, 
  applications, 
  onViewDetail, 
  onNavigate, 
  bahasa = 'id',
  user,
  suratPengantar = [],
  suratPenerimaan = []
}: SiswaDashboardProps) {

  const [activeTab, setActiveTab] = useState<'positions' | 'worklog' | 'cvchecker' | 'laporan' | 'documents'>('positions');

  // --- 1. LOCAL ABSENSI STATE CALCULATOR (Log Jam Kerja) ---
  const absensiCache = localStorage.getItem('magang_absensi');
  const studentAbsensi = absensiCache 
    ? JSON.parse(absensiCache).filter((a: any) => a.nama === (user?.nama || 'Ahmad Fauzi'))
    : [
        { tanggal: '2026-06-15', checkIn: '07:45', checkOut: '17:00', status: 'Hadir' },
        { tanggal: '2026-06-14', checkIn: '07:58', checkOut: '17:05', status: 'Hadir' }
      ];

  // Helper to parse checkIn/checkOut difference to hours
  const getElapsedHours = (checkIn: string, checkOut: string | null): number => {
    if (!checkOut) return 4; 
    try {
      const [inH, inM] = checkIn.split(':').map(Number);
      const [outH, outM] = checkOut.split(':').map(Number);
      const diffMins = (outH * 60 + outM) - (inH * 60 + inM);
      const workMins = diffMins > 300 ? diffMins - 60 : diffMins; // Lunch break subtraction
      return Math.max(0, Math.round((workMins / 60) * 10) / 10);
    } catch {
      return 8;
    }
  };

  const cumulativeHours = studentAbsensi.reduce((sum: number, entry: any) => {
    if (entry.status === 'Hadir') {
      return sum + getElapsedHours(entry.checkIn, entry.checkOut);
    }
    return sum;
  }, 0);

  const targetHours = 500;
  const progressPercent = Math.min(Math.round((cumulativeHours / targetHours) * 100), 100);

  // --- 2. AI CV CHECKER ---
  const [cvText, setCvText] = useState('');
  const [cvTargetRole, setCvTargetRole] = useState('Frontend Web Developer');
  const [isAnalyzingCV, setIsAnalyzingCV] = useState(false);
  const [cvFeedback, setCvFeedback] = useState<any | null>(null);
  const [cvError, setCvError] = useState('');

  const handleAnalyzeCV = async () => {
    if (!cvText.trim()) {
      setCvError('Masukkan draf teks resume / CV Anda terlebih dahulu.');
      return;
    }
    setCvError('');
    setIsAnalyzingCV(true);
    try {
      const res = await fetch('/api/gemini/cv-checker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cvText, targetRole: cvTargetRole })
      });
      const data = await res.json();
      if (res.ok) {
        setCvFeedback(data);
      } else {
        setCvError(data.error || 'Gagal mengevaluasi CV. Silakan coba kembali.');
      }
    } catch {
      setCvError('Terjadi kesalahan jaringan saat mencoba terhubung ke AI.');
    } finally {
      setIsAnalyzingCV(false);
    }
  };

  // --- 3. AI LAPORAN PKL ---
  const [laporanSchool, setLaporanSchool] = useState('SMK Negeri Unggulan 1 Jakarta');
  const [laporanCompany, setLaporanCompany] = useState(applications.find(a => a.status === 'accepted')?.nama_perusahaan || 'PT Solusi Teknologi Nusantara');
  const [laporanJurusan, setLaporanJurusan] = useState(user?.jurusan || 'Rekayasa Perangkat Lunak');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [generatedReport, setGeneratedReport] = useState('');
  const [reportError, setReportError] = useState('');
  const [isEditingReport, setIsEditingReport] = useState(false);

  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    setReportError('');
    try {
      // Mock some logical journal logs from cached entries or default values
      const journals = studentAbsensi.map((a: any) => ({
        tanggal: a.tanggal,
        aktivitas: `Melaksanakan tugas harian di divisi IT, menguji komponen UI, serta berkoordinasi menggunakan Git.`,
        solusi: `Berhasil menyelesaikan penulisan modul dengan parameter teruji.`
      }));

      const res = await fetch('/api/gemini/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: user?.nama || 'Ahmad Fauzi',
          schoolName: laporanSchool,
          companyName: laporanCompany,
          department: laporanJurusan,
          journalSummaries: journals
        })
      });
      const data = await res.json();
      if (res.ok) {
        setGeneratedReport(data.report);
      } else {
        setReportError(data.error || 'Gagal merancang draf laporan PKL.');
      }
    } catch {
      setReportError('Gagal berkomunikasi dengan server AI.');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // --- 4. SIGNED DOCUMENT MOCKUPS (Surat Pengantar & Surat Penerimaan) ---
  const [viewingDoc, setViewingDoc] = useState<{ type: 'pengantar' | 'penerimaan', data: any } | null>(null);

  // Filter lists for CURRENT student
  const myPengantar = suratPengantar.filter(s => s.nama_siswa.toLowerCase() === (user?.nama || 'Ahmad Fauzi').toLowerCase());
  const myPenerimaan = suratPenerimaan.filter(s => s.nama_siswa.toLowerCase() === (user?.nama || 'Ahmad Fauzi').toLowerCase());

  // Metrics counts
  const totalLowongan = lowonganList.length;
  const totalApplications = applications.length;
  const totalAccepted = applications.filter(a => a.status === 'accepted').length;
  const totalRejected = applications.filter(a => a.status === 'rejected').length;

  const latestInternships = [...lowonganList]
    .sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  const formattedDate = bahasa === 'en'
    ? new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
    : new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="space-y-6">
      {/* Upper Profile Greeting */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="bg-sky-500/10 text-sky-700 font-extrabold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-sky-400/20">
            Siswa Magang • {user?.jurusan || 'Rekayasa Perangkat Lunak'}
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 mt-1">
            Halo, {user?.nama || 'Rekan Siswa'}!
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Kelola berkas, lacak absensi harian, dan evaluasi kesiapan kerja menggunakan asisten AI.
          </p>
        </div>
        <div className="text-xs font-mono text-slate-600 bg-slate-100 px-3.5 py-1.5 rounded-xl border border-slate-200 w-fit">
          📅 {formattedDate}
        </div>
      </div>

      {/* Internal Navigation Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto whitespace-nowrap scrollbar-none gap-1">
        <button
          onClick={() => setActiveTab('positions')}
          className={`px-4 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-1.5 ${
            activeTab === 'positions' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-750'
          }`}
        >
          <Building size={15} />
          <span>Lamaran & Posisi</span>
        </button>
        <button
          onClick={() => setActiveTab('worklog')}
          className={`px-4 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-1.5 ${
            activeTab === 'worklog' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-750'
          }`}
        >
          <Clock size={15} />
          <span>Log Jam Kerja</span>
          {cumulativeHours > 0 && (
            <span className="bg-blue-600 text-white text-[9px] px-1.5 py-0.5 rounded-full font-mono font-extrabold">
              {cumulativeHours}h
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('cvchecker')}
          className={`px-4 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-1.5 ${
            activeTab === 'cvchecker' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-750'
          }`}
        >
          <Sparkles size={15} className="text-amber-500" />
          <span>AI CV Optimizer</span>
        </button>
        <button
          onClick={() => setActiveTab('laporan')}
          className={`px-4 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-1.5 ${
            activeTab === 'laporan' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-750'
          }`}
        >
          <BookOpen size={15} className="text-violet-500" />
          <span>AI Laporan PKL</span>
        </button>
        <button
          onClick={() => setActiveTab('documents')}
          className={`px-4 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-1.5 ${
            activeTab === 'documents' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-750'
          }`}
        >
          <FileCheck size={15} className="text-emerald-500" />
          <span>Surat Resmi</span>
          {(myPengantar.length + myPenerimaan.length) > 0 && (
            <span className="bg-emerald-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-mono">
              {myPengantar.length + myPenerimaan.length}
            </span>
          )}
        </button>
      </div>

      {/* --- TAB 1: POSITIONS & SUMMARY --- */}
      {activeTab === 'positions' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white p-4 rounded-xl border border-slate-205 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Lowongan</p>
                <div className="flex items-center justify-between mt-1">
                  <h3 className="text-2xl font-black text-slate-800">{totalLowongan}0</h3>
                  <div className="bg-blue-50 text-blue-600 p-2 rounded-xl">
                    <Building size={16} />
                  </div>
                </div>
              </div>
              <button onClick={() => onNavigate('lowongan')} className="text-[10px] text-blue-600 hover:text-blue-800 font-black mt-3 flex items-center gap-1">
                Cari Lowongan <ArrowRight size={12} />
              </button>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-205 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Lamaran Terkirim</p>
                <div className="flex items-center justify-between mt-1">
                  <h3 className="text-2xl font-black text-slate-800">{totalApplications}</h3>
                  <div className="bg-cyan-50 text-cyan-600 p-2 rounded-xl">
                    <FileText size={16} />
                  </div>
                </div>
              </div>
              <button onClick={() => onNavigate('lamaran_saya')} className="text-[10px] text-cyan-600 hover:text-cyan-800 font-black mt-3 flex items-center gap-1">
                Lacak Status <ArrowRight size={12} />
              </button>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-205 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Diterima</p>
                <div className="flex items-center justify-between mt-1">
                  <h3 className="text-2xl font-black text-slate-805">{totalAccepted}</h3>
                  <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl">
                    <CheckCircle2 size={16} />
                  </div>
                </div>
              </div>
              <p className="text-[9px] text-emerald-700 font-extrabold mt-3">SIAP MEMULAI MAGANG</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-205 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Ditolak</p>
                <div className="flex items-center justify-between mt-1">
                  <h3 className="text-2xl font-black text-slate-805">{totalRejected}</h3>
                  <div className="bg-rose-50 text-rose-600 p-2 rounded-xl">
                    <XCircle size={16} />
                  </div>
                </div>
              </div>
              <p className="text-[9px] text-slate-450 font-bold mt-3">Peluang lain menanti</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden animate-fade-in">
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="font-extrabold text-slate-800 text-xs flex items-center gap-1.5">
                <TrendingUp size={15} className="text-red-500" />
                <span>Rekomendasi Lowongan PKL Aktif</span>
              </h2>
              <button onClick={() => onNavigate('lowongan')} className="text-[10px] text-blue-600 hover:text-blue-800 font-bold">
                Semua Lowongan
              </button>
            </div>

            {latestInternships.length === 0 ? (
              <div className="p-8 text-center text-slate-450 text-xs">Belum ada lowongan terdaftar.</div>
            ) : (
              <div className="divide-y divide-slate-100 overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[500px]">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase">
                    <tr>
                      <th className="p-3 pl-5">Perusahaan</th>
                      <th className="p-3">Posisi</th>
                      <th className="p-3">Bidang Keahlian</th>
                      <th className="p-3">Lokasi</th>
                      <th className="p-3 text-right pr-5">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {latestInternships.map((job) => (
                      <tr key={job.id} className="hover:bg-slate-50/20">
                        <td className="p-3 pl-5 font-bold text-slate-800">{job.nama_perusahaan}</td>
                        <td className="p-3 font-semibold text-slate-700">{job.judul}</td>
                        <td className="p-3">
                          <span className="bg-slate-100 px-2.5 py-0.5 rounded-full text-slate-600 font-bold text-[10px]">{job.bidang}</span>
                        </td>
                        <td className="p-3 text-slate-500 truncate flex items-center gap-0.5 mt-2.5">
                          <MapPin size={11} className="text-red-400" />
                          <span>{job.lokasi}</span>
                        </td>
                        <td className="p-3 text-right pr-5">
                          <button onClick={() => onViewDetail(job.id)} className="bg-blue-600 text-white text-[10px] leading-none px-2.5 py-1.5 rounded font-black hover:bg-blue-750">
                            Apply / Detail
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- TAB 2: LOG WORK HOURS (Log Jam Kerja) --- */}
      {activeTab === 'worklog' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Hour summary metric */}
            <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-5 rounded-2xl shadow-md border border-slate-800 flex flex-col justify-between">
              <div>
                <span className="bg-indigo-500/35 text-indigo-200 text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded">
                  Target Kelulusan PKL
                </span>
                <p className="text-[10px] text-slate-300 mt-2 font-semibold">Total Pengumpulan Sesi Mandiri</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-black">{cumulativeHours}</span>
                  <span className="text-xs text-indigo-300">/ {targetHours} Jam Kerja</span>
                </div>
              </div>
              <div className="space-y-2 mt-4 pt-4 border-t border-indigo-900/40">
                <div className="flex justify-between text-[11px] font-bold">
                  <span>Persentase Tercapai</span>
                  <span className="font-mono text-indigo-300">{progressPercent}%</span>
                </div>
                <div className="w-full bg-indigo-950 h-2.5 rounded-full border border-indigo-700/20 overflow-hidden">
                  <div className="bg-sky-400 h-full rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }} />
                </div>
                <p className="text-[9px] text-slate-350 leading-relaxed italic">
                  *Siswa kejuruan diwajibkan mengumpulkan akumulasi 500 jam kehadiran kerja efektif di perusahaan industri mitra.
                </p>
              </div>
            </div>

            {/* Attendance breakdown circles */}
            <div className="md:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 flex flex-col justify-between">
              <div>
                <h3 className="font-black text-slate-800 text-xs uppercase text-slate-450 tracking-wider">Statistik Kehadiran Saya</h3>
                <div className="grid grid-cols-3 gap-3 mt-4 text-center">
                  <div className="bg-slate-50 p-3.5 rounded-xl border">
                    <p className="text-[20px] font-black text-slate-850">{studentAbsensi.length}</p>
                    <p className="text-[9px] text-slate-400 font-extrabold uppercase">Hari Masuk</p>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-xl border">
                    <p className="text-[20px] font-black text-emerald-600">{(studentAbsensi.filter((a: any) => a.approved).length / Math.max(1, studentAbsensi.length) * 100).toFixed(0)}%</p>
                    <p className="text-[9px] text-slate-400 font-extrabold uppercase">Rasio Sah</p>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-xl border">
                    <p className="text-[20px] font-black text-blue-600">{(cumulativeHours / Math.max(1, studentAbsensi.length)).toFixed(1)}h</p>
                    <p className="text-[9px] text-slate-400 font-extrabold uppercase">Rata-rata/Hari</p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50/40 p-3 rounded-xl border border-blue-100 flex items-start gap-2.5 text-[11px] mt-4">
                <Award size={15} className="text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-black text-blue-900 leading-snug">Metode Kalibrasi Jam Kerja</p>
                  <p className="text-slate-600 text-[10px] mt-0.5 leading-relaxed">
                    Sistem otomatis menghitung durasi selisih antara waktu tap CHECK-IN dan CHECK-OUT, dikurangi 1 jam istirahat opsional jika durasi kerja terdeteksi melebihi 5 jam operasional.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border p-5 rounded-2xl">
            <h3 className="font-bold text-slate-800 text-xs mb-3 flex items-center gap-1.5 uppercase">
              <ClipboardList size={15} className="text-indigo-500" />
              <span>Log Bukti Riwayat Jam Kerja</span>
            </h3>

            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {studentAbsensi.length === 0 ? (
                <p className="text-slate-400 text-center py-6 text-xs italic">Belum ada jam kerja tercatat. Isilah absensi di tab Absensi.</p>
              ) : (
                studentAbsensi.map((a: any, i: number) => {
                  const hours = getElapsedHours(a.checkIn, a.checkOut);
                  return (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-700">{a.tanggal}</span>
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-black uppercase">
                            {a.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-450 mt-1">Tap: {a.checkIn} s/d {a.checkOut || 'Aktif'} • Istirahat: 1 Jam</p>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-black text-slate-800 font-mono">+{hours} JP</span>
                        <p className="text-[9px] text-slate-400 font-bold">Jam Pelajaran PKL</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 3: AI CV OPTIMIZER --- */}
      {activeTab === 'cvchecker' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-amber-500/10 via-amber-600/5 to-transparent p-4 rounded-xl border border-amber-500/20 flex gap-3 text-xs leading-relaxed">
            <Sparkles size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-900">Asisten Penilai & Penguji CV PKL (ATS-Verified)</p>
              <p className="text-slate-600 text-[11px] mt-0.5">
                Jangan biarkan CV lamaran Anda diabaikan perusahaan mitra! Salin draf teks CV Anda di form bawah, masukkan posisi target (misal: Mobile Developer, Admin Kantor), dan dapatkan evaluasi kecocokan instan langsung dari parser AI.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-white p-4 rounded-xl border shadow-xs space-y-4">
              <h3 className="font-bold text-xs uppercase text-slate-600 border-b pb-2">Konfigurasi Peninjau</h3>
              
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Target Posisi PKL</label>
                <input 
                  type="text" 
                  value={cvTargetRole}
                  onChange={e => setCvTargetRole(e.target.value)}
                  placeholder="Contoh: Web Developer, UI Designer"
                  className="w-full text-xs p-2 bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase">Teks CV / Resume</label>
                <textarea 
                  rows={10}
                  value={cvText}
                  onChange={e => setCvText(e.target.value)}
                  placeholder="Ketikkan atau salin isi teks CV Anda (Pengalaman, Skill, Pendidikan, Projek, dll)..."
                  className="w-full text-xs p-2.5 bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
                <span className="text-[9px] text-slate-400 block tracking-tight">Ketikkan minimal 50 kata agar AI mendapatkan informasi komprehensif.</span>
              </div>

              {cvError && (
                <div className="p-3 bg-rose-50 text-rose-700 text-[11px] font-bold rounded-lg border border-rose-200">
                  ⚠️ {cvError}
                </div>
              )}

              <button
                onClick={handleAnalyzeCV}
                disabled={isAnalyzingCV}
                className="w-full bg-blue-600 hover:bg-blue-750 text-white font-black py-2 rounded-xl text-xs flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                {isAnalyzingCV ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span>Menganalisis Parameter...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={14} className="text-amber-300" />
                    <span>Uji Kelayakan CV Saya</span>
                  </>
                )}
              </button>
            </div>

            <div className="lg:col-span-2 bg-white p-5 rounded-xl border shadow-xs">
              {!cvFeedback ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 text-xs text-slate-400 min-h-[300px]">
                  <UploadCloud size={32} className="text-slate-305 mb-2" />
                  <p className="font-bold text-slate-600 text-sm">Menunggu Unggahan & Analisis</p>
                  <p className="max-w-[280px] mt-1">Masukkan teks CV Anda di kolom samping dan klik tombol analisis untuk mereview poin kelemahan dan ATS scoring.</p>
                </div>
              ) : (
                <div className="space-y-5 text-xs animate-fade-in">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4">
                    <div>
                      <h4 className="text-sm font-black text-slate-800">Laporan Kelayakan CV PKL</h4>
                      <p className="text-[10px] text-slate-400 mt-1">Hasil kalkulasi otomatis terhadap tolok ukur ATS untuk jabatan <strong className="text-blue-600">{cvTargetRole}</strong></p>
                    </div>

                    <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-1.5 rounded-2xl border">
                      <span className="text-[10px] text-slate-450 uppercase font-bold">Skor ATS:</span>
                      <span className={`text-xl font-black font-mono ${cvFeedback.score >= 80 ? 'text-emerald-600' : cvFeedback.score >= 60 ? 'text-amber-500' : 'text-rose-600'}`}>
                        {cvFeedback.score}/100
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-3.5 bg-emerald-50/50 border border-emerald-100 rounded-xl space-y-1.5">
                      <h5 className="font-black text-[10px] uppercase text-emerald-800 tracking-wider flex items-center gap-1">
                        <CheckCircle2 size={13} />
                        <span>Kelebihan Utama (Kekuatan)</span>
                      </h5>
                      <ul className="space-y-1 text-slate-750 font-medium pl-1.5 leading-snug list-disc">
                        {cvFeedback.positives.map((p: string, idx: number) => (
                          <li key={idx}>{p}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-3.5 bg-rose-50/50 border border-rose-100 rounded-xl space-y-1.5">
                      <h5 className="font-black text-[10px] uppercase text-rose-800 tracking-wider flex items-center gap-1">
                        <XCircle size={13} />
                        <span>Area Kekurangan (Perbaikan)</span>
                      </h5>
                      <ul className="space-y-1 text-slate-755 font-medium pl-1.5 leading-snug list-disc">
                        {cvFeedback.negatives.map((n: string, idx: number) => (
                          <li key={idx}>{n}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 border rounded-xl space-y-2">
                    <h5 className="font-black text-[10px] uppercase text-slate-600 tracking-wider flex items-center gap-1">
                      <Award size={13} className="text-amber-500" />
                      <span>Rekomendasi Taktis AI Peningkat Kelayakan</span>
                    </h5>
                    <ul className="space-y-2 text-slate-700 pl-4 list-decimal leading-relaxed">
                      {cvFeedback.recommendations.map((rec: string, idx: number) => (
                        <li key={idx} className="font-medium">{rec}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <h5 className="font-black text-[10px] uppercase text-slate-500 tracking-wider">Kata Kunci ATS Penting Yang Harus Ditambahkan:</h5>
                    <div className="flex flex-wrap gap-1.5">
                      {cvFeedback.atsKeywords.map((kw: string, idx: number) => (
                        <span key={idx} className="bg-blue-50 text-blue-800 px-2 py-1 rounded font-mono text-[10px] font-bold border border-blue-105">
                          #{kw}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 4: AI LAPORAN PKL --- */}
      {activeTab === 'laporan' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-violet-500/10 to-indigo-500/5 p-4 rounded-2xl border border-violet-500/20 flex gap-3 text-xs leading-relaxed">
            <BookOpen size={16} className="text-violet-600 flex-shrink-0 mt-0.5 animate-pulse" />
            <div>
              <p className="font-bold text-violet-900">Perancang Otomatis Laporan Akademik PKL (AI-Generated Draft)</p>
              <p className="text-slate-650 text-[11px] mt-0.5">
                Tulis laporan magang ratusan halaman tidak perlu memakan waktu berminggu-minggu lagi. AI kami akan mendeteksi seluruh ringkasan jurnal kehadiran harian Anda, digabungkan dengan data kemitraan, lalu menyusun naskah akademis resmi mulai dari pendahuluan s/d kesimpulan!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-white p-4 rounded-xl border shadow-xs space-y-4">
              <h3 className="font-bold text-xs uppercase text-slate-600 border-b pb-2">Informasi Sampul Laporan</h3>
              
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500">NAMA PENYUSUN</label>
                <input 
                  type="text" 
                  value={user?.nama || 'Ahmad Fauzi'}
                  disabled
                  className="w-full text-xs p-2 bg-slate-100 border rounded-lg text-slate-500 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500">KOMPETENSI KEAHLIAN / JURUSAN</label>
                <input 
                  type="text" 
                  value={laporanJurusan}
                  onChange={e => setLaporanJurusan(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500">NAMA SEKOLAH / INSTANSI PENDIDIKAN</label>
                <input 
                  type="text" 
                  value={laporanSchool}
                  onChange={e => setLaporanSchool(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500">NAMA MITRA INDUSTRI PKL</label>
                <input 
                  type="text" 
                  value={laporanCompany}
                  onChange={e => setLaporanCompany(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {reportError && (
                <div className="p-3 bg-rose-50 text-rose-700 text-[11px] font-bold rounded-lg border">
                  {reportError}
                </div>
              )}

              <button
                onClick={handleGenerateReport}
                disabled={isGeneratingReport}
                className="w-full bg-violet-600 hover:bg-violet-750 text-white font-black py-2 rounded-xl text-xs flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                {isGeneratingReport ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span>Merancang Bab Utama...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={14} className="text-violet-250 animate-pulse text-amber-300" />
                    <span>Susun Draft Laporan PKL</span>
                  </>
                )}
              </button>
            </div>

            <div className="lg:col-span-2 bg-white p-5 rounded-xl border shadow-xs min-h-[350px]">
              {!generatedReport ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 text-xs text-slate-400">
                  <FileCode size={36} className="text-slate-300 mb-2" />
                  <p className="font-bold text-slate-600 text-sm">Drafting Laporan Belum Dimulai</p>
                  <p className="max-w-[280px] mt-1">AI akan memproses seluruh log kehadiran harian dan data instansi Anda untuk mengonversi menjadi draf Bab I, II, III dan IV yang akademis.</p>
                </div>
              ) : (
                <div className="space-y-4 text-xs animate-fade-in h-full flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center border-b pb-3.5 mb-4">
                      <div>
                        <h4 className="text-sm font-black text-slate-800">Draf Laporan Hasil Generasi AI</h4>
                        <span className="text-[10px] text-slate-400 font-mono">Format: Academic Markdown Formal</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button 
                          onClick={() => setIsEditingReport(!isEditingReport)}
                          className="px-2.5 py-1 text-[10px] bg-slate-100 hover:bg-slate-200 border rounded font-black text-slate-700"
                        >
                          {isEditingReport ? 'Kembalikan Preview' : 'Edit Isi Teks'}
                        </button>
                        <button 
                          onClick={() => window.print()}
                          className="px-3 py-1 text-[10px] bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded font-black flex items-center gap-1"
                        >
                          <Printer size={12} />
                          <span>Cetak Laporan</span>
                        </button>
                      </div>
                    </div>

                    {isEditingReport ? (
                      <textarea
                        rows={16}
                        value={generatedReport}
                        onChange={e => setGeneratedReport(e.target.value)}
                        className="w-full text-xs p-3.5 bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-slate-700 leading-relaxed"
                      />
                    ) : (
                      <div className="bg-slate-50 border rounded-xl p-5 max-h-[400px] overflow-y-auto leading-relaxed text-slate-705 whitespace-pre-line font-serif text-[12px]">
                        {generatedReport}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 p-3.5 bg-emerald-50 text-emerald-805 border border-emerald-100 rounded-xl text-[11px] leading-relaxed flex items-center gap-2">
                    <ThumbsUp size={16} className="text-emerald-500 shrink-0" />
                    <span>Draf laporan di atas siap dicetak untuk ditinjau oleh guru pembimbing PKL dan koordinator Hubin sekolah!</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 5: LEGAL SIGNED DOCUMENTS (Surat Resmi) --- */}
      {activeTab === 'documents' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* School cover letters collection */}
            <div className="bg-white p-5 rounded-2xl border shadow-sm space-y-4">
              <div>
                <h3 className="font-black text-slate-800 text-sm leading-none flex items-center gap-1.5">
                  <FileText size={16} className="text-blue-500" />
                  <span>Surat Pengantar Sekolah (Permohonan PKL)</span>
                </h3>
                <p className="text-slate-500 text-[11px] mt-1.5">Diterbitkan oleh sekolah secara resmi untuk memohon izin pengajuan tempat magang.</p>
              </div>

              <div className="divide-y divide-slate-100 text-xs">
                {myPengantar.length === 0 ? (
                  <p className="text-slate-400 py-6 text-center italic">Sekolah belum menerbitkan surat pengantar resmi untuk Anda saat ini.</p>
                ) : (
                  myPengantar.map(doc => (
                    <div key={doc.id} className="py-3 flex justify-between items-center gap-3">
                      <div>
                        <p className="font-extrabold text-slate-805">{doc.nomor_surat}</p>
                        <p className="text-[10px] text-slate-400 font-medium">Mitra Tujuan: {doc.nama_perusahaan} • {doc.tanggal_dibuat}</p>
                      </div>
                      
                      <button
                        onClick={() => setViewingDoc({ type: 'pengantar', data: doc })}
                        className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-extrabold text-[10px] px-3 py-1.5 rounded-lg border border-blue-200 transition"
                      >
                        Lihat / Print
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Corporate partner acceptance letters collection */}
            <div className="bg-white p-5 rounded-2xl border shadow-sm space-y-4">
              <div>
                <h3 className="font-black text-slate-800 text-sm leading-none flex items-center gap-1.5">
                  <FileCheck size={16} className="text-emerald-500" />
                  <span>Surat Penerimaan PKL Resmi (Industri)</span>
                </h3>
                <p className="text-slate-500 text-[11px] mt-1.5">Konfirmasi tertulis resmi dari mitra bahwa Anda telah disetujui mengisi slot kuota magang.</p>
              </div>

              <div className="divide-y divide-slate-100 text-xs text-slate-650">
                {myPenerimaan.length === 0 ? (
                  <p className="text-slate-400 py-6 text-center italic">Perusahaan belum menerbitkan bukti konfirmasi penerimaan surat bermeterai.</p>
                ) : (
                  myPenerimaan.map(doc => (
                    <div key={doc.id} className="py-3 flex justify-between items-center gap-3">
                      <div>
                        <p className="font-extrabold text-slate-805">{doc.nomor_surat}</p>
                        <p className="text-[10px] text-slate-400 font-medium">Diterbitkan oleh: {doc.nama_perusahaan} • Mulai: {doc.tanggal_mulai}</p>
                      </div>
                      
                      <button
                        onClick={() => setViewingDoc({ type: 'penerimaan', data: doc })}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-extrabold text-[10px] px-3 py-1.5 rounded-lg border border-emerald-200 transition"
                      >
                        Lihat / Print
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* Modal / Inline Letterhead Paper Mockup for Print */}
          {viewingDoc && (
            <div className="p-6 bg-slate-900/50 backdrop-blur-xs fixed inset-0 flex items-center justify-center z-50 overflow-y-auto">
              <div className="bg-white max-w-2xl w-full p-8 rounded-2xl shadow-xl border border-slate-200 relative animate-fade-in text-slate-800 text-xs leading-relaxed font-serif max-h-[85vh] overflow-y-auto">
                
                {/* Close Button */}
                <button
                  onClick={() => setViewingDoc(null)}
                  className="absolute right-4 top-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black p-1.5 rounded-full font-sans leading-none text-xs"
                >
                  ✕
                </button>

                {viewingDoc.type === 'pengantar' ? (
                  // --- SMK LETTERHEAD ---
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 border-b-4 border-double border-slate-900 pb-3 text-center sm:text-left">
                      <div className="w-14 h-14 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-black font-sans text-xl shadow-inner break-words shrink-0">
                        SMK
                      </div>
                      <div className="flex-1 font-sans">
                        <h2 className="text-sm font-black tracking-tight text-slate-900 uppercase">Yayasan Pendidikan Kejuruan Terpadu</h2>
                        <h1 className="text-[15px] font-black text-blue-900 leading-snug uppercase">SMK NEGERI UNGULAN INDONESIA PKL CONNECT</h1>
                        <p className="text-[11px] text-slate-400">Jl. Teknologi Unggulan No. 12 Sky Center Lantai 4, Jakarta Pusat • Telp: (021) 500-111</p>
                      </div>
                    </div>

                    <div className="text-right italic font-sans text-[11px]">Jakarta, {viewingDoc.data.tanggal_dibuat}</div>

                    <div className="font-sans space-y-0.5">
                      <p><strong>Nomor:</strong> {viewingDoc.data.nomor_surat}</p>
                      <p><strong>Lampiran:</strong> 1 Berkas CV Lengkap</p>
                      <p><strong>Perihal:</strong> Permohonan Izin Praktik Kerja Lapangan (PKL) Mandiri</p>
                    </div>

                    <div className="space-y-3">
                      <p>Kepada Yth,<br />
                      <strong>Bapak/Ibu Pimpinan HRD Recruitment</strong><br />
                      di <strong>{viewingDoc.data.nama_perusahaan}</strong></p>

                      <p>Dengan hormat,</p>
                      <p>Dalam rangka mensinergikan program pengajaran vokasi Sekolah Menengah Kejuruan (SMK) dengan ketatnya standart operasional di ekosistem dunia kerja nyata, maka kami bermaksud merekomendasikan siswa berprestasi di sekolah kami untuk diizinkan melaksanakan program Praktik Kerja Lapangan (PKL) di instansi Bapak/Ibu.</p>
                      
                      <p>Adapun siswa pendaftar kejuruan tersebut adalah:</p>
                      <table className="w-fit ml-4 font-sans text-[11px] space-y-1">
                        <tr>
                          <td className="w-24 py-0.5 text-slate-500 font-bold">NAMA SISWA:</td>
                          <td className="font-extrabold pr-4">{viewingDoc.data.nama_siswa}</td>
                        </tr>
                        <tr>
                          <td className="w-24 py-0.5 text-slate-500 font-bold">NOMOR INDUK:</td>
                          <td className="font-mono">{viewingDoc.data.nis}</td>
                        </tr>
                        <tr>
                          <td className="w-24 py-0.5 text-slate-500 font-bold">JURUSAN:</td>
                          <td>Rekayasa Perangkat Lunak</td>
                        </tr>
                      </table>

                      <p>Besar harapan kami agar siswa tersebut dapat diterima dan diberikan bimbingan teknis sesuai target kurikulum keahlian terkait selama jangka waktu pelatihan berlangsung.</p>
                      <p>Demikian surat permohonan ini kami sampaikan, atas kerja sama dan bantuan yang diberikan diucapkan terima kasih banyak.</p>
                    </div>

                    <div className="flex justify-between items-end pt-5 font-sans">
                      <div className="text-center">
                        <p className="text-[10px] text-slate-400 font-bold">Metode Keamanan Digital</p>
                        <div className="w-16 h-16 bg-slate-100 border p-1 rounded mx-auto mt-1 flex items-center justify-center font-mono text-[8px] select-none text-slate-400">
                          QR SECURE VERIFIED
                        </div>
                      </div>
                      <div className="text-center w-48 border-t border-dashed pt-2 space-y-5">
                        <p className="leading-none text-[11px]">Hormat Kami,<br /><strong>Koordinator Hubungan Industri</strong></p>
                        <span className="inline-block bg-blue-105 text-blue-700 font-black border border-blue-200 text-[10px] px-2 py-0.5 rounded italic whitespace-nowrap leading-none select-none">
                          SIGNED SECURELY: {viewingDoc.data.ttd_koordinator}
                        </span>
                        <p className="font-bold underline leading-none">{viewingDoc.data.ttd_koordinator}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  // --- CORPORATION LETTERHEAD ---
                  <div className="space-y-4 font-sans">
                    <div className="flex items-center gap-4 border-b-2 border-slate-800 pb-3 text-center sm:text-left">
                      <div className="w-10 h-10 bg-indigo-900 text-white rounded-full flex items-center justify-center font-black text-md shadow-inner uppercase shrink-0">
                        {viewingDoc.data.nama_perusahaan.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">{viewingDoc.data.nama_perusahaan}</h2>
                        <p className="text-[10px] text-slate-400 leading-none mt-1">Divisi Hubungan Kepegawaian & Internship Corporate Division</p>
                      </div>
                    </div>

                    <div className="text-right text-[11px] italic">Jakarta, {viewingDoc.data.tanggal_penerimaan}</div>

                    <div className="space-y-0.5 font-medium leading-relaxed">
                      <p><strong>Nomor Surat:</strong> {viewingDoc.data.nomor_surat}</p>
                      <p><strong>Perihal:</strong> Surat Keterangan Penerimaan PKL Resmi</p>
                    </div>

                    <div className="space-y-3 font-serif">
                      <p>Kepada Yth,<br />
                      <strong>Kepala Sekolah SMK Negeri Unggulan Indonesia</strong><br />
                      Kanal PKL Connect Lite</p>

                      <p>Dengan hormat,</p>
                      <p>Merujuk pada surat pengajuan permohonan Praktik Kerja Lapangan (PKL) mandiri nomor {viewingDoc.data.nomor_surat.replace('HRD', 'SMK')} yang dikirimkan oleh pihak sekolah, dengan ini kami sampaikan bahwa kami telah selesai melakukan seleksi administrasi portofolio serta CV pendaftar.</p>
                      
                      <p>Mendukung hal tersebut, kami secara sah memutuskan menerima dan menyetujui siswa tersebut di bawah ini:</p>
                      
                      <table className="w-fit ml-4 font-sans text-[11px] space-y-1">
                        <tr>
                          <td className="w-24 py-0.5 text-slate-500 font-bold">NAMA SISWA:</td>
                          <td className="font-extrabold pr-4">{viewingDoc.data.nama_siswa}</td>
                        </tr>
                        <tr>
                          <td className="w-24 py-0.5 text-slate-500 font-bold">TEMPAT PKL:</td>
                          <td>{viewingDoc.data.nama_perusahaan} (HQ Division Office)</td>
                        </tr>
                        <tr>
                          <td className="w-24 py-0.5 text-slate-500 font-bold">DURASI KERJA:</td>
                          <td className="font-bold">{viewingDoc.data.durasi_bulan} Bulan Kehadiran Efektif</td>
                        </tr>
                        <tr>
                          <td className="w-24 py-0.5 text-slate-500 font-bold">TANGGAL MULAI:</td>
                          <td className="font-mono text-blue-650 font-extrabold">{viewingDoc.data.tanggal_mulai}</td>
                        </tr>
                      </table>

                      <p>Siswa bersangkutan berkewajiban mentaati seluruh tata tertib integritas kerja, peraturan K3, serta SOP rahasia industri perusahaan yang berlaku selama menjalani bimbingan.</p>
                      <p>Demikian surat keterangan penerimaan ini kami sampaikan secara resmi agar dapat dipergunakan sebagaimana mestinya.</p>
                    </div>

                    <div className="flex justify-between items-end pt-5 font-sans">
                      <div className="text-center">
                        <p className="text-[10px] text-slate-400 font-bold">Keabsahan Digital</p>
                        <div className="bg-slate-100 p-2 border rounded font-mono text-[8px] select-none text-slate-400 uppercase">
                          BARCODE ID: STN-PKL-{viewingDoc.data.id}
                        </div>
                      </div>
                      <div className="text-center w-48 border-t border-dashed pt-2 space-y-5">
                        <p className="leading-none text-[11px]">Hormat Kami,<br /><strong>HRD Manager PT Solusi Tekno</strong></p>
                        <span className="inline-block bg-emerald-105 text-emerald-700 font-black border border-emerald-200 text-[10px] px-2 py-0.5 rounded italic whitespace-nowrap leading-none select-none">
                          AUTHORIZED OFFICIAL SIGN
                        </span>
                        <p className="font-bold underline leading-none">{viewingDoc.data.ttd_pimpinan}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Print button at bottom */}
                <div className="mt-6 border-t pt-4 flex justify-end gap-2 font-sans">
                  <button
                    onClick={() => window.print()}
                    className="bg-slate-900 hover:bg-slate-950 text-white font-extrabold text-[11px] px-4 py-2 rounded-lg flex items-center gap-1 shadow-sm"
                  >
                    <Printer size={13} />
                    <span>Cetak Lembar Surat</span>
                  </button>
                  <button
                    onClick={() => setViewingDoc(null)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-705 font-bold text-[11px] px-3 py-2 rounded-lg"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
