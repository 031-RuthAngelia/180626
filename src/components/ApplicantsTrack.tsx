import React, { useState } from 'react';
import { Application } from '../types';
import { Check, X, FileText, Mail, Calendar, User, FileClock, Filter, Cloud } from 'lucide-react';
import { uploadFileToGoogleDrive } from '../lib/googleDrive';

interface ApplicantsTrackProps {
  applications: Application[];
  onUpdateStatus: (id: number, status: 'accepted' | 'rejected') => void;
  googleAccessToken?: string | null;
  onConnectGoogleDrive?: () => void;
}

type TabType = 'all' | 'pending' | 'accepted' | 'rejected';

export default function ApplicantsTrack({ 
  applications, 
  onUpdateStatus,
  googleAccessToken,
  onConnectGoogleDrive
}: ApplicantsTrackProps) {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [isExporting, setIsExporting] = useState(false);

  const filteredApps = applications.filter(app => {
    if (activeTab === 'all') return true;
    return app.status === activeTab;
  });

  const handleExportToDrive = async () => {
    if (!googleAccessToken) return;
    
    setIsExporting(true);
    try {
      // Generate standard comma separated spreadsheet string
      const headers = 'ID Lamaran,Nama Siswa,Email Siswa,Jurusan,Pekerjaan,Perusahaan,Status,Tanggal\n';
      const rows = applications.map(app => 
        `"${app.id}","${app.nama_siswa}","${app.email_siswa}","${app.jurusan}","${app.judul_lowongan}","${app.nama_perusahaan}","${app.status}","${new Date(app.tanggal).toLocaleDateString('id-ID')}"`
      ).join('\n');
      const csvStr = headers + rows;
      
      const dateStr = new Date().toISOString().substring(0, 10);
      const filename = `PKL_Connect_Pelamar_${dateStr}.csv`;
      
      await uploadFileToGoogleDrive(googleAccessToken, filename, csvStr);
      alert(`Berhasil mengekspor daftar pelamar ke Google Drive!\nNama file: ${filename}\n(File CSV tersimpan dengan aman di Google Drive Anda)`);
    } catch (err: any) {
      alert('Gagal mengekspor berkas ke Google Drive. Mohon periksa kembali izin token.');
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-slate-800">Manajemen Pelamar PKL</h1>
        <p className="text-slate-500 text-sm">Review dan proses berkas pelamar siswa sekolah mitra.</p>
      </div>

      {/* Tabs Layout */}
      <div className="bg-slate-100 p-1.5 rounded-xl border border-slate-200 flex flex-wrap gap-1 w-fit">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
            activeTab === 'all'
              ? 'bg-white text-slate-800 shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Semua Pelamar ({applications.length})
        </button>
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
            activeTab === 'pending'
              ? 'bg-amber-500 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-amber-200 animate-ping"></span>
          <span>Pending ({applications.filter(a => a.status === 'pending').length})</span>
        </button>
        <button
          onClick={() => setActiveTab('accepted')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
            activeTab === 'accepted'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Diterima ({applications.filter(a => a.status === 'accepted').length})
        </button>
        <button
          onClick={() => setActiveTab('rejected')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
            activeTab === 'rejected'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Ditolak ({applications.filter(a => a.status === 'rejected').length})
        </button>
      </div>

      {/* Table Card */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="font-bold text-slate-800 text-md flex items-center gap-2">
            <Filter size={18} className="text-blue-500" />
            <span>Riwayat Berkas Pelamar</span>
          </h2>

          <div className="flex items-center gap-2">
            {googleAccessToken ? (
              <button
                type="button"
                onClick={handleExportToDrive}
                disabled={isExporting}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-emerald-200 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-bold hover:bg-emerald-100 transition duration-150 disabled:opacity-50"
              >
                <Cloud size={14} className="text-emerald-500 animate-pulse" />
                <span>{isExporting ? 'Mengekspor...' : 'Ekspor ke Google Drive (.csv)'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onConnectGoogleDrive}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-blue-200 bg-blue-50/50 text-blue-800 rounded-lg text-xs font-bold hover:bg-blue-100/50 transition duration-150"
              >
                <Cloud size={14} className="text-blue-500" />
                <span>Hubungkan Drive untuk Ekspor</span>
              </button>
            )}
          </div>
        </div>

        {filteredApps.length === 0 ? (
          <div className="p-12 text-center">
            <img 
              src="https://illustrations.popsy.co/blue/customer-support.svg" 
              alt="No applicants matching" 
              className="h-32 mx-auto mb-4"
            />
            <h4 className="font-bold text-slate-800 text-base">Tidak Ada Record Pelamar</h4>
            <p className="text-slate-500 text-sm max-w-sm mx-auto mt-1">Belum ada berkas pelamar dengan kriteria status ini di sistem rekrutmen Anda.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase text-slate-500">
                  <th className="p-4 pl-6">Siswa</th>
                  <th className="p-4">Jurusan</th>
                  <th className="p-4">Melamar Posisi</th>
                  <th className="p-4">Berkas CV</th>
                  <th className="p-4">Tanggal Lamar</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 pr-6 text-right">Aksi Perekrutan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/50">
                    {/* User profile detail block */}
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 font-black flex items-center justify-center uppercase text-sm">
                          {app.nama_siswa.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{app.nama_siswa}</p>
                          <p className="text-xs text-slate-400 font-medium flex items-center gap-1 mt-0.5"><Mail size={12} />{app.email_siswa}</p>
                        </div>
                      </div>
                    </td>

                    {/* School major */}
                    <td className="p-4 font-semibold text-slate-600 text-xs">{app.jurusan}</td>

                    {/* Assigned Position job */}
                    <td className="p-4">
                      <p className="font-black text-blue-600 text-xs uppercase">{app.judul_lowongan}</p>
                      <p className="text-[10px] text-slate-400 font-semibold">{app.nama_perusahaan}</p>
                    </td>

                    {/* Curriculums */}
                    <td className="p-4">
                      {app.cv_file ? (
                        <a 
                          href="#"
                          onClick={(e) => { e.preventDefault(); alert(`Membuka berkas simulasi: ${app.cv_file}\n(XAMPP production akan langsung membuka berkas aslinya)`); }}
                          className="inline-flex items-center gap-1 text-xs text-red-600 font-bold bg-rose-50 border border-rose-100 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition"
                        >
                          <FileText size={14} />
                          <span>PDF CV</span>
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400 italic">No CV available</span>
                      )}
                    </td>

                    {/* Applied Dates */}
                    <td className="p-4 text-xs font-mono text-slate-500 whitespace-nowrap">
                      <span className="flex items-center gap-1"><Calendar size={12} />{new Date(app.tanggal).toLocaleDateString('id-ID')}</span>
                    </td>

                    {/* Status Badge */}
                    <td className="p-4 text-center">
                      {app.status === 'pending' && (
                        <span className="inline-block px-2.5 py-1 text-[10px] font-black uppercase text-amber-700 bg-amber-100 border border-amber-200 rounded-full">
                          Pending
                        </span>
                      )}
                      {app.status === 'accepted' && (
                        <span className="inline-block px-2.5 py-1 text-[10px] font-black uppercase text-emerald-700 bg-emerald-100 border border-emerald-200 rounded-full">
                          Diterima
                        </span>
                      )}
                      {app.status === 'rejected' && (
                        <span className="inline-block px-2.5 py-1 text-[10px] font-black uppercase text-rose-700 bg-rose-100 border border-rose-200 rounded-full">
                          Ditolak
                        </span>
                      )}
                    </td>

                    {/* Decision CTA Actions */}
                    <td className="p-4 pr-6 text-right whitespace-nowrap">
                      {app.status === 'pending' ? (
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <button
                            onClick={() => onUpdateStatus(app.id, 'accepted')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition"
                            title="Terima Siswa"
                          >
                            <Check size={14} />
                            <span>Terima</span>
                          </button>
                          <button
                            onClick={() => onUpdateStatus(app.id, 'rejected')}
                            className="bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 hover:border-rose-200 font-bold text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition"
                            title="Tolak Siswa"
                          >
                            <X size={14} />
                            <span>Tolak</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400 font-mono text-xs italic">Selesai</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
