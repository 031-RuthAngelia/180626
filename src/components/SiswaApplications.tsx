import React from 'react';
import { Application } from '../types';
import { FileText, Clock, CheckCircle2, XCircle, Search, Calendar } from 'lucide-react';

interface SiswaApplicationsProps {
  applications: Application[];
  onNavigate: (page: string) => void;
}

export default function SiswaApplications({ applications, onNavigate }: SiswaApplicationsProps) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Status Lamaran Saya</h1>
          <p className="text-slate-500 text-sm">Pantau kelulusan seleksi internship Anda di sini.</p>
        </div>
        <button
          onClick={() => onNavigate('lowongan')}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-4 py-2.5 rounded-lg transition"
        >
          Cari Lowongan Lainnya
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="font-bold text-slate-800 text-md">Riwayat Pengajuan Lamaran</h2>
        </div>

        {applications.length === 0 ? (
          <div className="p-12 text-center">
            <img 
              src="https://illustrations.popsy.co/blue/notes.svg" 
              alt="No submissions" 
              className="h-36 mx-auto mb-4"
            />
            <h4 className="font-bold text-slate-800 text-base">Belum Ada Lamaran Terkirim</h4>
            <p className="text-slate-500 text-sm max-w-sm mx-auto mt-1">Anda belum melamar posisi PKL apa pun. Temukan posisi impian Anda dan kirim lamaran sekarang!</p>
            <button
              onClick={() => onNavigate('lowongan')}
              className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition"
            >
              Cari Posisi Magang
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase text-slate-500">
                  <th className="p-4 pl-6">No.</th>
                  <th className="p-4">Perusahaan</th>
                  <th className="p-4">Posisi Lowongan</th>
                  <th className="p-4">Bidang</th>
                  <th className="p-4">Tanggal Lamar</th>
                  <th className="p-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {applications.map((app, index) => (
                  <tr key={app.id} className="hover:bg-slate-50/50">
                    <td className="p-4 pl-6 text-slate-400 font-medium font-mono">{index + 1}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 font-extrabold flex items-center justify-center text-[10px] uppercase">
                          {app.nama_perusahaan.charAt(0)}
                        </div>
                        <span className="font-bold text-slate-800">{app.nama_perusahaan}</span>
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-slate-700">{app.judul_lowongan}</td>
                    <td className="p-4">
                      <span className="inline-block px-2.5 py-1 text-xs rounded-full bg-slate-100 text-slate-600 font-medium">
                        {app.bidang_lowongan}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-xs text-slate-500 whitespace-nowrap">
                      <span className="flex items-center gap-1"><Calendar size={12} />{new Date(app.tanggal).toLocaleDateString('id-ID')}</span>
                    </td>
                    <td className="p-4 text-center whitespace-nowrap">
                      {app.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-full">
                          <Clock size={12} />
                          <span>Pending</span>
                        </span>
                      )}
                      {app.status === 'accepted' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full">
                          <CheckCircle2 size={12} />
                          <span>Diterima</span>
                        </span>
                      )}
                      {app.status === 'rejected' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-full">
                          <XCircle size={12} />
                          <span>Ditolak</span>
                        </span>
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
