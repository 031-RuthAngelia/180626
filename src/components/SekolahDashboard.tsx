import React, { useState } from 'react';
import { Company, Internship, Application, Review, User, SuratPengantar, SuratPenerimaan } from '../types';
import { 
  Building, 
  ShieldCheck, 
  UserCheck, 
  CheckCircle, 
  XCircle, 
  Award, 
  Clock, 
  Check, 
  X, 
  Star,
  Users,
  LineChart,
  BarChart as BarChartIcon,
  Briefcase,
  Layers,
  Search,
  MessageSquare,
  Sparkles,
  FileText,
  FileCheck,
  Printer,
  Plus,
  Send,
  PieChart as PieChartIcon
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  CartesianGrid, 
  AreaChart, 
  Area 
} from 'recharts';

interface SekolahDashboardProps {
  companies: Company[];
  internships: Internship[];
  applications: Application[];
  reviews: Review[];
  onVerifyCompany: (id: number, status: 'verified' | 'rejected') => void;
  users: User[];
  // New coordinated states
  suratPengantar: SuratPengantar[];
  setSuratPengantar: React.Dispatch<React.SetStateAction<SuratPengantar[]>>;
  suratPenerimaan: SuratPenerimaan[];
}

export default function SekolahDashboard({
  companies,
  internships,
  applications,
  reviews,
  onVerifyCompany,
  users,
  suratPengantar,
  setSuratPengantar,
  suratPenerimaan
}: SekolahDashboardProps) {

  const [tab, setTab] = useState<'analytics' | 'worklogs' | 'letters' | 'acceptance' | 'verification' | 'reviews'>('analytics');
  const [verifySearch, setVerifySearch] = useState('');

  // 1. Calculations & Metrics
  const totalStudents = users.filter(u => u.role === 'siswa').length;
  const acceptedApps = applications.filter(a => a.status === 'accepted');
  const placedStudentsCount = Array.from(new Set(acceptedApps.map(a => a.user_id))).length;
  
  // Placement Rate
  const placementRate = totalStudents > 0 ? Math.round((placedStudentsCount / totalStudents) * 100) : 0;
  
  // Verification count
  const verifiedCount = companies.filter(c => c.isVerified || c.status_verifikasi === 'verified').length;
  const pendingCount = companies.filter(c => !c.status_verifikasi || c.status_verifikasi === 'pending').length;

  // Average Rating
  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  // Overall Attendance Rate Sim
  const checkInRate = 95;

  // --- RECHARTS CHART PRE-SEED DATA ---
  const CHART_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  // Distribution of students placed vs looking for internship per Jurusan
  const placementByJurusan = [
    { name: 'RPL', Terisi: placedStudentsCount, Total: totalStudents },
    { name: 'TKJ', Terisi: Math.min(6, placedStudentsCount), Total: totalStudents - 1 },
    { name: 'Multimedia', Terisi: Math.min(3, placedStudentsCount - 1), Total: Math.max(1, totalStudents - 2) },
  ];

  // Cumulative monthly hours logged
  const monthlyHoursLogged = [
    { name: 'Januari', Jam: 240 },
    { name: 'Februari', Jam: 450 },
    { name: 'Maret', Jam: 580 },
    { name: 'April', Jam: 760 },
    { name: 'Mei', Jam: 910 },
    { name: 'Juni', Jam: 1240 },
  ];

  const studentRatioData = [
    { name: 'Ditempatkan (Placed)', value: placedStudentsCount },
    { name: 'Mencari Tempat (Seeking)', value: Math.max(0, totalStudents - placedStudentsCount) },
  ];

  // --- LOG JAM KERJA MONITOR ---
  // Calculates real-time worklog hours completed by each student
  const absensiCache = localStorage.getItem('magang_absensi');
  const allAbsensiList = absensiCache ? JSON.parse(absensiCache) : [
    { nama: 'Ahmad Fauzi', tanggal: '2026-06-15', checkIn: '07:45', checkOut: '17:00', status: 'Hadir' },
    { nama: 'Ahmad Fauzi', tanggal: '2026-06-14', checkIn: '07:58', checkOut: '17:05', status: 'Hadir' }
  ];

  const getHours = (checkIn: string, checkOut: string | null): number => {
    if (!checkOut) return 4;
    try {
      const [inH, inM] = checkIn.split(':').map(Number);
      const [outH, outM] = checkOut.split(':').map(Number);
      const diffMins = (outH * 60 + outM) - (inH * 60 + inM);
      const netMins = diffMins > 300 ? diffMins - 60 : diffMins; 
      return Math.max(0, Math.round((netMins / 60) * 10) / 10);
    } catch {
      return 8;
    }
  };

  // Compile totals per student
  const studentsLogsSummary = users.filter(u => u.role === 'siswa').map(student => {
    const studentCheckins = allAbsensiList.filter((a: any) => a.nama === student.nama && a.status === 'Hadir');
    const totalHrs = studentCheckins.reduce((s: number, a: any) => s + getHours(a.checkIn, a.checkOut), 0);
    const placement = applications.find(a => a.user_id === student.id && a.status === 'accepted')?.nama_perusahaan || 'Belum Ditempatkan';
    return {
      id: student.id,
      nama: student.nama,
      jurusan: student.jurusan || 'RPL',
      kelas: 'XII-RPL-1',
      totalHrs,
      attendanceCount: studentCheckins.length,
      placement
    };
  });

  // --- AUTOMATED COVER LETTER GENERATION FORM STATE ---
  const [showLetterForm, setShowLetterForm] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<number | ''>('');
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | ''>('');
  const [customLetterNum, setCustomLetterNum] = useState(`0${suratPengantar.length + 43}/SMK-UB/PKL-OUT/VI/2026`);
  const [successMsg, setSuccessMsg] = useState('');

  const handleCreateCoverLetter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedCompanyId) {
      alert('Pilih siswa dan perusahaan terlebih dahulu.');
      return;
    }

    const studentObj = users.find(u => u.id === Number(selectedStudentId));
    const companyObj = companies.find(c => c.id === Number(selectedCompanyId));
    
    if (studentObj && companyObj) {
      const nextId = suratPengantar.length > 0 ? Math.max(...suratPengantar.map(s => s.id)) + 1 : 1;
      const newLetter: SuratPengantar = {
        id: nextId,
        siswa_id: studentObj.id,
        nama_siswa: studentObj.nama,
        nis: studentObj.nis_nim || '994028' + nextId,
        perusahaan_id: companyObj.id,
        nama_perusahaan: companyObj.nama_perusahaan,
        nomor_surat: customLetterNum,
        tanggal_dibuat: new Date().toISOString().substring(0, 10),
        ttd_koordinator: 'Drs. Budi Utomo, M.Pd',
        status: 'active',
        isSigned: true,
      };

      setSuratPengantar(prev => [newLetter, ...prev]);
      setSuccessMsg(`Berhasil menandatangani secara digital & mengirimkan surat ${customLetterNum} untuk ${studentObj.nama}!`);
      setSelectedStudentId('');
      setSelectedCompanyId('');
      setCustomLetterNum(`0${suratPengantar.length + 44}/SMK-UB/PKL-OUT/VI/2026`);
      
      setTimeout(() => setSuccessMsg(''), 5000);
    }
  };

  // Previewing letters and printing
  const [previewLetter, setPreviewLetter] = useState<any | null>(null);

  // Filter verification list
  const filteredVerifications = companies.filter(c => 
    c.nama_perusahaan.toLowerCase().includes(verifySearch.toLowerCase()) ||
    (c.email && c.email.toLowerCase().includes(verifySearch.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Upper header block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-4 sm:p-6 rounded-xl sm:rounded-2xl text-white shadow-md">
        <div>
          <span className="bg-indigo-500/20 text-indigo-300 font-extrabold text-[10px] uppercase font-mono tracking-widest px-2.5 py-1 rounded-full border border-indigo-400/20">
            Sistem Hubin & Koordinasi Sekolah (PKL CONNECT)
          </span>
          <h1 className="text-xl sm:text-2xl font-black mt-2 tracking-tight">Kanal Hubungan Industri (Hubin)</h1>
          <p className="text-slate-300 text-xs mt-1 font-medium leading-relaxed">
            Sahkan mitra, terbitkan surat pengantar otomatis, verifikasi tanda penerimaan industri, dan awasi pencapaian jam kerja siswa.
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-white/10 px-3.5 py-2 rounded-xl text-xs font-mono backdrop-blur-md border border-white/5 w-fit shrink-0">
          <Sparkles size={14} className="text-amber-400" />
          <span>Status: Admin Terverifikasi</span>
        </div>
      </div>

      {/* Tabs navigation row */}
      <div className="flex border-b border-slate-200 overflow-x-auto whitespace-nowrap scrollbar-none gap-1">
        <button
          onClick={() => setTab('analytics')}
          className={`px-4 sm:px-5 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-2 flex-shrink-0 ${
            tab === 'analytics' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <PieChartIcon size={16} />
          <span>Dashboard & Analitik AI</span>
        </button>
        <button
          onClick={() => setTab('worklogs')}
          className={`px-4 sm:px-5 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-2 flex-shrink-0 relative ${
            tab === 'worklogs' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Clock size={16} />
          <span>Log Jam Kerja Siswa</span>
        </button>
        <button
          onClick={() => setTab('letters')}
          className={`px-4 sm:px-5 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-2 flex-shrink-0 relative ${
            tab === 'letters' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <FileText size={16} className="text-blue-500" />
          <span>Surat Pengantar Otomatis</span>
          {suratPengantar.length > 0 && (
            <span className="bg-blue-605 text-blue-600 bg-blue-100 font-extrabold text-[9px] px-1.5 py-0.2 rounded-full leading-none font-mono">
              {suratPengantar.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab('acceptance')}
          className={`px-4 sm:px-5 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-2 flex-shrink-0 relative ${
            tab === 'acceptance' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <FileCheck size={16} className="text-emerald-500" />
          <span>Surat Penerimaan PKL</span>
          {suratPenerimaan.length > 0 && (
            <span className="bg-emerald-100 text-emerald-800 font-extrabold text-[9px] px-1.5 py-0.2 rounded-full leading-none font-mono">
              {suratPenerimaan.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab('verification')}
          className={`px-4 sm:px-5 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-2 relative flex-shrink-0 ${
            tab === 'verification' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <ShieldCheck size={16} />
          <span>Verifikasi Mitra Industri</span>
          {pendingCount > 0 && (
            <span className="bg-amber-500 text-white font-extrabold text-[9px] px-1.5 py-0.2 rounded-full leading-none font-mono">
              {pendingCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab('reviews')}
          className={`px-4 sm:px-5 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-2 flex-shrink-0 ${
            tab === 'reviews' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Star size={16} />
          <span>Ulasan & Rating PKL</span>
        </button>
      </div>

      {/* RENDER CHOSEN TAB */}

      {/* TAB 1: ANALYTICS & STATS DASHBOARD */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Tingkat Penempatan</p>
                <div className="flex items-end justify-between mt-2">
                  <div>
                    <h3 className="text-2xl font-black text-slate-800">{placementRate}%</h3>
                    <p className="text-[10px] text-slate-400 font-bold mt-1">
                      {placedStudentsCount} dari {totalStudents} Siswa Terdaftar
                    </p>
                  </div>
                  <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-xl">
                    <UserCheck size={20} />
                  </div>
                </div>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-4">
                <div className="bg-indigo-600 h-full rounded-full transition-all" style={{ width: `${placementRate}%` }} />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Mitra Terdaftar</p>
                <div className="flex items-end justify-between mt-2">
                  <div>
                    <h3 className="text-2xl font-black text-slate-800">
                      {verifiedCount} <span className="text-xs text-slate-400 font-extrabold">Aktif</span>
                    </h3>
                    <p className="text-[10px] text-slate-400 font-medium mt-1">
                      {pendingCount} Verifikasi Tertunda
                    </p>
                  </div>
                  <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-xl">
                    <ShieldCheck size={20} />
                  </div>
                </div>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-4">
                <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: `${companies.length > 0 ? (verifiedCount / companies.length) * 100 : 0}%` }} />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Presensi Harian</p>
                <div className="flex items-end justify-between mt-2">
                  <div>
                    <h3 className="text-2xl font-black text-slate-800">{checkInRate}%</h3>
                    <p className="text-[10px] text-slate-400 font-bold mt-1">Melampaui Target Kelulusan</p>
                  </div>
                  <div className="bg-sky-50 text-sky-600 p-2.5 rounded-xl">
                    <Clock size={20} />
                  </div>
                </div>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-4">
                <div className="bg-sky-500 h-full rounded-full transition-all" style={{ width: `${checkInRate}%` }} />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Tingkat Kepuasan</p>
                <div className="flex items-end justify-between mt-2">
                  <div>
                    <h3 className="text-2xl font-black text-slate-800 flex items-center gap-1 text-slate-750">
                      ⭐ {avgRating}
                    </h3>
                    <p className="text-[10px] text-slate-400 font-medium mt-1">Evaluasi Hasil Industri</p>
                  </div>
                  <div className="bg-amber-50 text-amber-500 p-2.5 rounded-xl">
                    <Star size={20} fill="currentColor" />
                  </div>
                </div>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-4">
                <div className="bg-amber-500 h-full rounded-full transition-all" style={{ width: `${(parseFloat(avgRating) / 5) * 100}%` }} />
              </div>
            </div>
          </div>

          {/* D3 RECHARTS COMPLEX GRAPHS ROW */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Chart 1: Placement status bar chart */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-5 border shadow-sm space-y-4">
              <div>
                <h4 className="font-extrabold text-slate-805 text-xs uppercase text-slate-450 tracking-wider">Status Penempatan Berdasarkan Kompetensi Keahlian (Jurusan)</h4>
                <p className="text-[11px] text-slate-400 mt-1">Perbandingan jumlah siswa yang terdaftar versus yang telah ditempatkan di mitra industri.</p>
              </div>

              <div className="h-64 pr-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={placementByJurusan} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 'bold' }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #E2E8F0' }} />
                    <Legend wrapperStyle={{ fontSize: 10, fontWeight: 'bold' }} />
                    <Bar dataKey="Terisi" fill="#2563EB" name="Siswa Terisi Kuota PKL" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Total" fill="#CBD5E1" name="Kuota Terdaftar Sekolah" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Student Ratio Doughnut / Pie Chart */}
            <div className="bg-white rounded-2xl p-5 border shadow-sm space-y-4">
              <div>
                <h4 className="font-extrabold text-slate-805 text-xs uppercase text-slate-450 tracking-wider">Proporsi Penempatan</h4>
                <p className="text-[11px] text-slate-400 mt-1">Persentase siswa magang terarah.</p>
              </div>

              <div className="h-52 flex items-center justify-center relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={studentRatioData}
                      cx="55%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      <Cell fill="#3B82F6" />
                      <Cell fill="#E2E8F0" />
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
                {/* Visual center labels */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-2">
                  <span className="text-xl font-black font-mono text-slate-850">{placementRate}%</span>
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase uppercase">Ditempatkan</span>
                </div>
              </div>

              <div className="flex justify-center gap-4 text-[10px] font-bold">
                <div className="flex items-center gap-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span>Diterima ({placedStudentsCount})</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                  <span>Mencari ({totalStudents - placedStudentsCount})</span>
                </div>
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Chart 3: Area chart showing monthly working hour logs cumulative */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-5 border shadow-sm space-y-4">
              <div>
                <h4 className="font-extrabold text-slate-805 text-xs uppercase text-slate-450 tracking-wider">Akumulasi Jam Kerja Efektif di Sistem (Jam Pelajaran)</h4>
                <p className="text-[11px] text-slate-400 mt-1">Tren grafik kuantum penyerapan kerja kurikulum vokasi SMK per bulan magang.</p>
              </div>

              <div className="h-60 pr-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyHoursLogged} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorJam" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                    <YAxis tick={{ fontSize: 9 }} />
                    <Tooltip contentStyle={{ fontSize: 11 }} />
                    <Area type="monotone" dataKey="Jam" stroke="#10B981" fillOpacity={1} fill="url(#colorJam)" name="Total Jam Berjalan" strokeWidth={2.5} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right block: Vacancy quota fills list */}
            <div className="bg-white rounded-2xl p-5 border shadow-sm space-y-4">
              <h3 className="font-extrabold text-slate-808 text-xs uppercase text-slate-450 tracking-wider flex items-center gap-1.5">
                <Layers size={14} className="text-blue-500" />
                <span>Kuota Slot Lowongan Industri</span>
              </h3>
              
              <div className="space-y-3.5 max-h-[240px] overflow-y-auto pr-1">
                {internships.map(intern => {
                  const filled = applications.filter(a => a.internship_id === intern.id && a.status === 'accepted').length;
                  const limit = intern.kuota || 5;
                  const percent = Math.min((filled / limit) * 100, 100);
                  
                  return (
                    <div key={intern.id} className="space-y-1 text-xs">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-slate-800 leading-none truncate max-w-[140px]">{intern.judul}</p>
                          <span className="text-[9px] text-slate-400 font-bold">{intern.nama_perusahaan}</span>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-slate-500">{filled} / {limit} Slot</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border">
                        <div className={`h-full rounded-full transition-all ${percent >= 100 ? 'bg-rose-500' : 'bg-blue-600'}`} style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: STUDENT WORKLOGS MONITORING */}
      {tab === 'worklogs' && (
        <div className="bg-white border rounded-2xl p-5 shadow-sm space-y-4 animate-fade-in">
          <div>
            <h2 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
              <Clock size={16} className="text-blue-600" />
              <span>Monitoring Riwayat Akumulasi Jam Kerja Siswa (Target 500 Jam)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Tinjauan progres jam pelajaran (JP) efektif kerja lapangan yang dicatatkan secara mandiri oleh setiap siswa.</p>
          </div>

          <div className="border rounded-xl overflow-hidden overflow-x-auto min-w-[550px]">
            <table className="w-full text-left text-xs min-w-full">
              <thead className="bg-slate-50 border-b text-slate-500 uppercase font-black font-mono">
                <tr>
                  <th className="p-3 pl-5">Nama Siswa</th>
                  <th className="p-3">Jurusan</th>
                  <th className="p-3">Tempat Penempatan PKL</th>
                  <th className="p-3">Sesi Tap Hadir</th>
                  <th className="p-3">Sertifikasi JP Kerja</th>
                  <th className="p-3 text-right pr-5">Progres Batas (500 JP)</th>
                </tr>
              </thead>
              <tbody className="divide-y font-medium text-slate-700">
                {studentsLogsSummary.map(student => {
                  const percentPct = Math.min(Math.round((student.totalHrs / 500) * 100), 100);
                  return (
                    <tr key={student.id} className="hover:bg-slate-50/20">
                      <td className="p-3 pl-5 font-bold text-slate-800">
                        {student.nama}
                        <span className="block text-[9px] text-slate-400 font-normal">Siswa Mandiri</span>
                      </td>
                      <td className="p-3 text-slate-500">{student.jurusan}</td>
                      <td className="p-3 font-semibold text-indigo-650">{student.placement}</td>
                      <td className="p-3 font-mono font-bold text-slate-500">{student.attendanceCount} Absen</td>
                      <td className="p-3">
                        <span className="text-sm font-black text-slate-850 font-mono">+{student.totalHrs} JP</span>
                      </td>
                      <td className="p-3 pr-5 text-right w-48">
                        <div className="flex items-center gap-2 justify-end">
                          <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden border">
                            <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: `${percentPct}%` }} />
                          </div>
                          <span className="text-[10px] font-mono font-bold">{percentPct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: AUTOMATED COVER LETTER GENERATION */}
      {tab === 'letters' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex justify-between items-center border-b pb-3">
            <div>
              <h2 className="font-extrabold text-slate-805 text-sm uppercase flex items-center gap-1.5">
                <FileText size={16} className="text-blue-500" />
                <span>Dokumen Surat Pengantar Sekolah (Seksi Hubin)</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Terbitkan secara otomatis berkas cover letter digital bermeterai digital legal sekolah.</p>
            </div>

            <button
              onClick={() => setShowLetterForm(!showLetterForm)}
              className="bg-blue-600 hover:bg-blue-750 text-white font-black text-xs px-3.5 py-1.5 rounded-xl transition flex items-center gap-1 shadow-sm"
            >
              <Plus size={14} />
              <span>{showLetterForm ? 'Tutup Form input' : 'Terbitkan Surat Baru'}</span>
            </button>
          </div>

          {successMsg && (
            <div className="p-4 bg-emerald-50 text-emerald-805 border border-emerald-200 rounded-xl text-xs font-bold leading-normal">
              🏆 {successMsg}
            </div>
          )}

          {showLetterForm && (
            <form onSubmit={handleCreateCoverLetter} className="bg-white p-5 rounded-2xl border border-blue-100 shadow-md space-y-4 max-w-xl">
              <h3 className="font-black text-xs text-blue-900 uppercase">Buat Dokumen Surat Pengantar Baru</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 text-xs">
                  <label className="text-[10px] font-black text-slate-500">PILIH SISWA MAGANG</label>
                  <select 
                    value={selectedStudentId}
                    onChange={e => setSelectedStudentId(e.target.value ? Number(e.target.value) : '')}
                    className="w-full text-xs p-2 bg-slate-50 border rounded-lg focus:outline-none"
                    required
                  >
                    <option value="">-- Pilih Siswa Kejuruan --</option>
                    {users.filter(u => u.role === 'siswa').map(stud => (
                      <option key={stud.id} value={stud.id}>{stud.nama} ({stud.jurusan})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1 text-xs">
                  <label className="text-[10px] font-black text-slate-500">PILIH MITRA TUJUAN</label>
                  <select 
                    value={selectedCompanyId}
                    onChange={e => setSelectedCompanyId(e.target.value ? Number(e.target.value) : '')}
                    className="w-full text-xs p-2 bg-slate-50 border rounded-lg focus:outline-none"
                    required
                  >
                    <option value="">-- Pilih Instansi Mitra --</option>
                    {companies.map(comp => (
                      <option key={comp.id} value={comp.id}>{comp.nama_perusahaan}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <label className="text-[10px] font-black text-slate-500">NOMOR SURAT RESMI SEKOLAH</label>
                <input 
                  type="text" 
                  value={customLetterNum}
                  onChange={e => setCustomLetterNum(e.target.value)}
                  placeholder="Nomor Surat Resmi..."
                  className="w-full text-xs p-2 bg-slate-50 border rounded-lg focus:outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-750 text-white font-black text-xs px-4 py-2 rounded-lg flex items-center gap-1"
              >
                <Send size={13} />
                <span>Sahkan & Hubungkan Digital Signature</span>
              </button>
            </form>
          )}

          <div className="bg-white border rounded-2xl p-5 shadow-xs">
            <h3 className="font-extrabold text-slate-805 text-xs uppercase mb-3 text-slate-500">Daftar Arsip Surat Pengantar Aktif</h3>
            <div className="divide-y divide-slate-100">
              {suratPengantar.length === 0 ? (
                <p className="text-center py-6 text-slate-400 text-xs italic">Belum ada surat pengantar resmi yang diterbitkan.</p>
              ) : (
                suratPengantar.map(letter => (
                  <div key={letter.id} className="py-3 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-extrabold text-blue-900 block">{letter.nomor_surat}</span>
                      <p className="text-slate-550 text-[10px] mt-1">Siswa: <strong className="text-slate-700">{letter.nama_siswa}</strong> (NIS: {letter.nis}) • Tujuan: <strong className="text-slate-800">{letter.nama_perusahaan}</strong></p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="bg-emerald-50 text-emerald-700 text-[9px] px-2 py-0.5 rounded font-black border border-emerald-100 uppercase select-none">
                        TANDATANGANI
                      </span>
                      <button
                        onClick={() => setPreviewLetter({ type: 'pengantar', data: letter })}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold px-3 py-1.5 rounded-lg border text-[10px]"
                      >
                        Print Preview
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ACCEPTANCE LETTERS */}
      {tab === 'acceptance' && (
        <div className="bg-white border rounded-2xl p-5 shadow-sm space-y-4 animate-fade-in">
          <div>
            <h2 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
              <FileCheck size={16} className="text-emerald-500" />
              <span>Verifikasi Bukti Keterangan Surat Penerimaan Mitra Industri (PKL)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Surat resmi yang diunggah atau dikonfirmasi oleh industri sebagai komitmen penyediaan penempatan magang resmi.</p>
          </div>

          <div className="divide-y">
            {suratPenerimaan.length === 0 ? (
              <p className="text-center py-8 text-slate-450 text-xs italic">Belum ada laporan penerimaan magang masuk dari industri.</p>
            ) : (
              suratPenerimaan.map(item => (
                <div key={item.id} className="py-3.5 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-mono font-bold text-slate-500 text-[10px] bg-slate-100 px-1.5 py-0.5 rounded mr-1.5">{item.nomor_surat}</span>
                    <strong className="text-slate-700 text-sm">{item.nama_siswa}</strong>
                    <p className="text-[10px] text-slate-400 mt-1">Ditempatkan di: <strong className="text-emerald-600 font-extrabold">{item.nama_perusahaan}</strong> • Mulai: {item.tanggal_mulai} • Masa Bakti: {item.durasi_bulan} Bulan</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-50 text-emerald-800 text-[9px] font-black px-2 py-1 rounded-md border border-emerald-100 uppercase">
                      DISETUJUI MITRA
                    </span>
                    <button 
                      onClick={() => setPreviewLetter({ type: 'penerimaan', data: item })}
                      className="bg-slate-100 hover:bg-slate-200 border text-slate-605 font-bold p-1.5 rounded-lg text-[10px]"
                    >
                      Buka Dokumen
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 5: COMPANY VERIFICATION */}
      {tab === 'verification' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm animate-fade-in">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4">
            <div>
              <h2 className="font-extrabold text-slate-800 text-md">Verifikasi Akun & Kemitraan Industri</h2>
              <p className="text-xs text-slate-500">Mengesahkan akun perusahaan/industri agar diijinkan memasang kuota lowongan resmi.</p>
            </div>
            
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Cari nama perusahaan..."
                value={verifySearch}
                onChange={e => setVerifySearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs w-full bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredVerifications.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                Tidak ada perusahaan mitra yang sesuai kriteria pencarian.
              </div>
            ) : (
              filteredVerifications.map((comp) => {
                const status = comp.status_verifikasi || (comp.isVerified ? 'verified' : 'pending');
                return (
                  <div key={comp.id} className="py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                    <div className="flex items-center gap-3">
                      {comp.logo ? (
                        <img src={comp.logo} alt="Logo" className="w-10 h-10 rounded-full border bg-slate-50 object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-extrabold text-xs flex items-center justify-center shadow-inner uppercase">
                          {comp.nama_perusahaan.charAt(0)}
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-extrabold text-slate-808 text-sm leading-none">{comp.nama_perusahaan}</h4>
                          {status === 'verified' && (
                            <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 font-black text-[9px] px-2 py-0.2 rounded-full flex items-center gap-0.5">
                              <CheckCircle size={10} className="fill-emerald-100" />
                              <span>Terverifikasi</span>
                            </span>
                          )}
                          {status === 'rejected' && (
                            <span className="bg-rose-50 text-rose-700 border border-rose-100 font-black text-[9px] px-2 py-0.2 rounded-full">
                              Ditolak
                            </span>
                          )}
                          {status === 'pending' && (
                            <span className="bg-amber-50 text-amber-500 border border-amber-100 font-extrabold text-[9px] px-2 py-0.2 rounded-full">
                              Menunggu Verifikasi
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">{comp.alamat || 'Alamat Belum Lengkap'} • {comp.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {status !== 'verified' && (
                        <button
                          onClick={() => onVerifyCompany(comp.id, 'verified')}
                          className="bg-emerald-50 hover:bg-emerald-105 text-emerald-800 font-bold px-3 py-1.5 rounded-lg border border-emerald-200 transition flex items-center gap-1 text-[11px]"
                        >
                          <Check size={13} />
                          <span>Sahkan</span>
                        </button>
                      )}
                      {status !== 'rejected' && (
                        <button
                          onClick={() => onVerifyCompany(comp.id, 'rejected')}
                          className="bg-rose-50 hover:bg-rose-105 text-rose-800 font-bold px-3 py-1.5 rounded-lg border border-rose-200 transition flex items-center gap-1 text-[11px]"
                        >
                          <X size={13} />
                          <span>Tolak</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 6: STUDENT REVIEWS */}
      {tab === 'reviews' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm animate-fade-in">
          <div>
            <h2 className="font-extrabold text-slate-800 text-sm">Review & Rating Pengalaman PKL Siswa</h2>
            <p className="text-xs text-slate-500 mt-0.5">Ulasan dan laporan jujur dari para siswa magang terhadap instansi industri mitra.</p>
          </div>

          <div className="space-y-4 divide-y divide-slate-100">
            {reviews.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs text-slate-400 italic">
                Belum ada rating & ulasan PKL terbit saat ini.
              </div>
            ) : (
              reviews.map((rev) => {
                const cmp = companies.find(c => c.id === rev.company_id);
                return (
                  <div key={rev.id} className="pt-4 first:pt-0 text-xs">
                    <div className="flex justify-between items-start text-slate-700">
                      <div>
                        {/* Star rendering representation */}
                        <div className="flex items-center gap-1 text-amber-500">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              size={13} 
                              fill={i < rev.rating ? 'currentColor' : 'none'} 
                              className={i < rev.rating ? '' : 'text-slate-200'}
                            />
                          ))}
                          <span className="font-bold text-slate-805 ml-1 font-mono">({rev.rating}.0)</span>
                        </div>
                        
                        <p className="text-[10px] text-slate-450 mt-1">
                          Siswa: <strong className="text-slate-700 font-extrabold">{rev.nama_siswa}</strong> untuk <strong className="text-blue-600 font-extrabold">{cmp?.nama_perusahaan || 'Perusahaan'}</strong>
                        </p>
                      </div>
                      <span className="text-[9px] text-slate-400 font-mono font-bold">{rev.tanggal}</span>
                    </div>

                    <p className="text-slate-600 mt-2 bg-slate-50 p-2.5 rounded-xl border italic leading-relaxed">
                      "{rev.komentar}"
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* POPUP DOCUMENT PREVIEW */}
      {previewLetter && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-6 z-50 overflow-y-auto">
          <div className="bg-white max-w-2xl w-full p-8 rounded-2xl border relative text-slate-800 leading-normal text-xs font-serif max-h-[85vh] overflow-y-auto shadow-2xl">
            {/* Close */}
            <button 
              onClick={() => setPreviewLetter(null)} 
              className="absolute right-4 top-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black p-1 rounded-full text-[10px] leading-none"
            >
              ✕
            </button>

            {previewLetter.type === 'pengantar' ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 border-b-4 border-double pb-3 border-slate-900 text-center sm:text-left">
                  <div className="w-14 h-14 bg-indigo-150 text-indigo-805 rounded-full flex items-center justify-center font-bold text-lg shadow-inner shrink-0">SMK</div>
                  <div className="flex-1 font-sans">
                    <h2 className="text-xs font-extrabold uppercase leading-none">Yayasan Pendidikan Kejuruan Terpadu</h2>
                    <h1 className="text-[14px] font-black uppercase tracking-tight text-blue-900 mt-1">SMK NEGERI UNGULAN INDONESIA</h1>
                    <p className="text-[10px] text-slate-400 mt-1">Jl. Teknologi Unggulan No. 12 Sky Center, Jakarta Pusat • Telp: (021) 500-111</p>
                  </div>
                </div>

                <div className="text-right text-[11px] font-sans">Jakarta, {previewLetter.data.tanggal_dibuat}</div>

                <div className="font-sans space-y-0.5 leading-relaxed">
                  <p><strong>Nomor:</strong> {previewLetter.data.nomor_surat}</p>
                  <p><strong>Lampiran:</strong> 1 Berkas CV Resume Siswa</p>
                  <p><strong>Perihal:</strong> Permohonan Izin Magang Industri Resmi</p>
                </div>

                <div className="space-y-3">
                  <p>Kepada Yth,<br /><strong>Bapak/Ibu Pimpinan HRD</strong><br />di <strong>{previewLetter.data.nama_perusahaan}</strong></p>
                  <p>Dengan hormat,</p>
                  <p>Melalui surat ini kami sampaikan permohonan izin keikutsertaan program magang mandiri siswa kami:</p>
                  
                  <table className="w-fit ml-4 font-sans text-[11px]">
                    <tr>
                      <td className="w-24 py-0.5 text-slate-500">NAMA SISWA:</td>
                      <td className="font-bold">{previewLetter.data.nama_siswa}</td>
                    </tr>
                    <tr>
                      <td className="w-24 py-0.5 text-slate-500">NOMOR INDUK:</td>
                      <td className="font-mono">{previewLetter.data.nis}</td>
                    </tr>
                  </table>

                  <p>Kerja sama Anda sangat kami apresiasi untuk mendidik generasi muda bertalenta tinggi.</p>
                </div>

                <div className="flex justify-between items-end pt-5 font-sans">
                  <button onClick={() => window.print()} className="bg-slate-900 text-white font-extrabold text-[10px] px-3 py-1.5 rounded flex items-center gap-1 leading-none shadow">
                    <Printer size={12} />
                    <span>Cetak Surat</span>
                  </button>

                  <div className="text-center w-40 border-t border-dashed pt-2">
                    <p className="text-[10px]">Hormat Kami,<br /><strong>Koor Hubin</strong></p>
                    <span className="inline-block text-[8px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-bold italic mt-2 border">AUTHORIZED SECURITY</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3 border-b-2 pb-3 border-slate-700 text-center sm:text-left">
                  <div className="w-10 h-10 bg-indigo-900 text-white rounded-full flex items-center justify-center font-black shrink-0 uppercase">{previewLetter.data.nama_perusahaan.charAt(0)}</div>
                  <div className="flex-1 font-sans">
                    <h2 className="text-[13px] font-black text-slate-800 uppercase leading-none">{previewLetter.data.nama_perusahaan}</h2>
                    <p className="text-[10px] text-slate-400 mt-1">Industrial Corporate Partnership & Recruitment division</p>
                  </div>
                </div>

                <div className="text-right text-[11px] font-sans">Jakarta, {previewLetter.data.tanggal_penerimaan}</div>

                <div className="font-sans space-y-0.5 leading-relaxed">
                  <p><strong>Nomor:</strong> {previewLetter.data.nomor_surat}</p>
                  <p><strong>Perihal:</strong> Surat Penerimaan Magang</p>
                </div>

                <div className="space-y-3 font-serif">
                  <p>Dengan hormat,<br />Kami konfirmasikan bahwa siswa berikut:</p>
                  <p className="font-sans font-bold text-center text-sm py-1 border bg-slate-50 rounded-xl">{previewLetter.data.nama_siswa}</p>
                  <p>Telah **DITERIMA** melaksanakan Praktik Kerja Lapangan (PKL) di **{previewLetter.data.nama_perusahaan}** mulai tanggal **{previewLetter.data.tanggal_mulai}** selama durasi {previewLetter.data.durasi_bulan} bulan.</p>
                </div>

                <div className="flex justify-between items-end pt-5 font-sans">
                  <button onClick={() => window.print()} className="bg-slate-900 text-white font-extrabold text-[10px] px-3 py-1.5 rounded flex items-center gap-1 leading-none shadow">
                    <Printer size={12} />
                    <span>Cetak Lembar</span>
                  </button>

                  <div className="text-center w-40 border-t border-dashed pt-2">
                    <p className="text-[10px]">Tertanda,<br /><strong>HRD Manager</strong></p>
                    <span className="inline-block text-[8px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-bold italic mt-2 border">STAMP DIGITAL SIGN</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
