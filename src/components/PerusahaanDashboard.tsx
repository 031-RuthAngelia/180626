import React from 'react';
import { Internship, Application } from '../types';
import { 
  FolderOpen, 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle,
  ArrowRight
} from 'lucide-react';

interface PerusahaanDashboardProps {
  lowonganList: Internship[];
  applications: Application[];
  onNavigate: (page: string) => void;
  namaPerusahaan: string;
}

export default function PerusahaanDashboard({ lowonganList, applications, onNavigate, namaPerusahaan }: PerusahaanDashboardProps) {
  // Stats counts
  const totalLowongan = lowonganList.length;
  const totalPelamar = applications.length;
  const totalPending = applications.filter(a => a.status === 'pending').length;
  const totalAccepted = applications.filter(a => a.status === 'accepted').length;
  const totalRejected = applications.filter(a => a.status === 'rejected').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Dashboard Perusahaan</h1>
          <p className="text-slate-500 text-xs sm:text-sm">Instansi: <span className="font-semibold text-blue-600">{namaPerusahaan || 'Lengkapi Profil Perusahaan'}</span></p>
        </div>
        <div className="text-xs sm:text-sm font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full font-mono w-fit">
          Tanggal: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {/* Total lowongan */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Lowongan Aktif Saya</p>
            <div className="flex items-center justify-between mt-2">
              <h3 className="text-2xl sm:text-3xl font-black text-slate-800">{totalLowongan}</h3>
              <div className="bg-blue-50 text-blue-600 p-2 sm:p-2.5 rounded-lg">
                <FolderOpen className="w-5 h-5 sm:w-6 sm:h-6" size={22} />
              </div>
            </div>
          </div>
          <button 
            onClick={() => onNavigate('lowongan_saya')}
            className="text-xs text-blue-600 hover:text-blue-800 font-semibold mt-3 sm:mt-4 flex items-center gap-1 text-left w-fit self-start"
          >
            Kelola Lowongan <ArrowRight className="w-3.5 h-3.5" size={14} />
          </button>
        </div>

        {/* Total pelamar */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Pelamar Masuk</p>
            <div className="flex items-center justify-between mt-2">
              <h3 className="text-2xl sm:text-3xl font-black text-slate-800">{totalPelamar}</h3>
              <div className="bg-indigo-50 text-indigo-600 p-2 sm:p-2.5 rounded-lg">
                <Users className="w-5 h-5 sm:w-6 sm:h-6" size={22} />
              </div>
            </div>
          </div>
          <button 
            onClick={() => onNavigate('pelamar')}
            className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold mt-3 sm:mt-4 flex items-center gap-1 text-left w-fit self-start"
          >
            Kelola Pelamar <ArrowRight className="w-3.5 h-3.5" size={14} />
          </button>
        </div>

        {/* Belum diproses */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Sedang Ditinjau (Pending)</p>
            <div className="flex items-center justify-between mt-2">
              <h3 className="text-2xl sm:text-3xl font-black text-slate-800">{totalPending}</h3>
              <div className="bg-warning/10 text-amber-600 p-2 sm:p-2.5 rounded-lg">
                <Clock className="w-5 h-5 sm:w-6 sm:h-6" size={22} />
              </div>
            </div>
          </div>
          <button 
            onClick={() => onNavigate('pelamar')}
            className="text-xs text-amber-600 hover:text-amber-800 font-semibold mt-3 sm:mt-4 flex items-center gap-1 text-left w-fit self-start"
          >
            Proses Sekarang <ArrowRight className="w-3.5 h-3.5" size={14} />
          </button>
        </div>
      </div>

      {/* Decision Boxes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Accepted box */}
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3 sm:gap-5">
          <div className="bg-emerald-500 text-white font-black text-2xl sm:text-3xl px-4 py-3 sm:px-5 sm:py-4 rounded-xl shadow-sm flex-shrink-0">
            {totalAccepted}
          </div>
          <div className="min-w-0">
            <h4 className="font-bold text-slate-800 flex items-center gap-1.5 mb-1 text-sm sm:text-base truncate">
              <CheckCircle size={16} className="text-emerald-500 flex-shrink-0" />
              <span className="truncate">Siswa Diterima Magang</span>
            </h4>
            <p className="text-slate-500 text-[11px] sm:text-xs leading-normal">Kirim instruksi PKL berikutnya atau hubungi via email resmi.</p>
          </div>
        </div>

        {/* Rejected box */}
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3 sm:gap-5">
          <div className="bg-rose-500 text-white font-black text-2xl sm:text-3xl px-4 py-3 sm:px-5 sm:py-4 rounded-xl shadow-sm flex-shrink-0">
            {totalRejected}
          </div>
          <div className="min-w-0">
            <h4 className="font-bold text-slate-800 flex items-center gap-1.5 mb-1 text-sm sm:text-base truncate">
              <XCircle size={16} className="text-rose-500 flex-shrink-0" />
              <span className="truncate">Pelamar Ditolak</span>
            </h4>
            <p className="text-slate-500 text-[11px] sm:text-xs leading-normal">Semua riwayat lamaran yang ditolak tetap diarsipkan dengan aman.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
