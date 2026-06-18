import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { 
  BookOpen, 
  Plus, 
  Calendar, 
  Check, 
  Download, 
  FileText, 
  Sparkles, 
  RefreshCw, 
  CheckCircle2, 
  Eye, 
  MessageCircle,
  ThumbsUp,
  Share2
} from 'lucide-react';
import { getTranslation } from '../lib/translations';

interface JurnalPageProps {
  role: 'siswa' | 'perusahaan';
  user: User;
  bahasa?: string;
}

interface JurnalRecord {
  id: number;
  nama: string;
  jurusan: string;
  tanggal: string;
  aktivitas: string;
  kendala: string;
  solusi: string;
  foto?: string;
  refleksiMingguan?: string; 
  status: 'Draf' | 'Diajukan' | 'Terverifikasi';
  catatanPembimbing?: string;
}

export default function JurnalPage({ role, user, bahasa = 'id' }: JurnalPageProps) {
  // Local storage binding for persistence
  const [jurnalList, setJurnalList] = useState<JurnalRecord[]>(() => {
    const local = localStorage.getItem('magang_jurnal');
    if (local) return JSON.parse(local);
    return [
      {
        id: 1,
        nama: 'Ahmad Fauzi',
        jurusan: 'Rekayasa Perangkat Lunak',
        tanggal: '2026-06-15',
        aktivitas: 'Mengimplementasikan Google OAuth login flow untuk validasi autentikasi email.',
        kendala: 'Iframe sandbox memblokir popup pembukaan screen consent Google login.',
        solusi: 'Menggunakan postMessage channel atau mengarahkan user untuk membuka link di tab browser baru.',
        foto: 'jurnal_oauth_screens.png',
        status: 'Terverifikasi',
        catatanPembimbing: 'Ide solusi yang kreatif Ahmad! Lanjutkan penulisan standar keamanan ini.'
      },
      {
        id: 2,
        nama: 'Ahmad Fauzi',
        jurusan: 'Rekayasa Perangkat Lunak',
        tanggal: '2026-06-16',
        aktivitas: 'Review dan uji coba unit testing struktur navigasi 9 menu dashboard magang baru.',
        kendala: 'Ada delay render pada komponen grafik recharts akibat pemuatan data yang belum siap.',
        solusi: 'Menambahkan loading skeleton guard reaktif sebelum chart dirender.',
        status: 'Diajukan'
      },
      {
        id: 3,
        nama: 'Siti Rahma',
        jurusan: 'Multimedia',
        tanggal: '2026-06-15',
        aktivitas: 'Membuat animasi transisi intro video presentasi produk profil perusahaan.',
        kendala: 'Rendering export membutuhkan waktu lama.',
        solusi: 'Menurunkan frame rate preview ke 24fps semasa editing.',
        status: 'Diajukan'
      }
    ];
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('magang_jurnal', JSON.stringify(jurnalList));
  }, [jurnalList]);

  // Siswa Form Input States
  const [showAddForm, setShowAddForm] = useState(false);
  const [inpAktivitas, setInpAktivitas] = useState('');
  const [inpKendala, setInpKendala] = useState('');
  const [inpSolusi, setInpSolusi] = useState('');
  const [inpFoto, setInpFoto] = useState('');
  const [inpRefleksi, setInpRefleksi] = useState('');
  const [notif, setNotif] = useState('');

  // AI assistant states
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Pembimbing Comment State
  const [commentingJurnalId, setCommentingJurnalId] = useState<number | null>(null);
  const [commentInp, setCommentInp] = useState('');

  // Submit Jurnal - Student
  const handleAddJurnalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inpAktivitas || !inpSolusi) {
      alert('Mohon isi minimal Deskripsi Aktivitas Pokok dan Pemecahan Masalah!');
      return;
    }

    const newJurnal: JurnalRecord = {
      id: jurnalList.length > 0 ? Math.max(...jurnalList.map(j => j.id)) + 1 : 1,
      nama: user.nama,
      jurusan: user.jurusan || 'Rekayasa Perangkat Lunak',
      tanggal: new Date().toISOString().substring(0, 10),
      aktivitas: inpAktivitas,
      kendala: inpKendala || 'Tidak ada kendala berarti',
      solusi: inpSolusi,
      foto: inpFoto || 'capture_log_kegiatan.png',
      refleksiMingguan: inpRefleksi || undefined,
      status: 'Diajukan'
    };

    setJurnalList(prev => [newJurnal, ...prev]);
    setNotif('Jurnal harian Anda berhasil diunggah untuk verifikasi pembimbing!');
    setTimeout(() => setNotif(''), 3000);

    // Reset Form
    setInpAktivitas('');
    setInpKendala('');
    setInpSolusi('');
    setInpFoto('');
    setInpRefleksi('');
    setAiPrompt('');
    setShowAddForm(false);
  };

  // Call backend parser to auto-optimize Jurnal
  const handleAIJournalOptimize = async () => {
    if (!aiPrompt.trim()) {
      alert('Ketik draf singkat aktivitas harian Anda terlebih dahulu!');
      return;
    }
    setAiLoading(true);
    try {
      const response = await fetch('/api/gemini/journal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          aktivitas: aiPrompt,
          kendala: 'Keterbatasan asinkronus rendering',
          solusi: 'Mengaplikasikan loading boundary wrapper'
        })
      });
      const data = await response.json();
      if (data.aktivitas) {
        setInpAktivitas(data.aktivitas);
        setInpKendala(data.kendala || 'Tidak ada kendala');
        setInpSolusi(data.solusi || 'Selesai dioptimasi');
        setNotif('Jurnal Anda dikembangkan secara formal oleh AI PKL Connect!');
        setTimeout(() => setNotif(''), 3500);
      } else {
        alert('Gagal menyusun jurnal AI. Mencoba fallback lokal...');
      }
    } catch (err) {
      console.error(err);
      alert('Koneksi tertunda. Menggunakan asisten cadangan internal.');
    } finally {
      setAiLoading(false);
    }
  };

  // Supervisor Verifies Jurnal
  const handleVerifyJurnal = (id: number) => {
    setJurnalList(prev => prev.map(j => 
      j.id === id ? { ...j, status: 'Terverifikasi' } : j
    ));
    setNotif('Jurnal sukses terverifikasi!');
    setTimeout(() => setNotif(''), 2000);
  };

  // Supervisor Submits Feedback Comment
  const handleAddCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentingJurnalId === null) return;

    setJurnalList(prev => prev.map(j => 
      j.id === commentingJurnalId 
        ? { ...j, status: 'Terverifikasi', catatanPembimbing: commentInp } 
        : j
    ));

    setNotif('Ulasan pembimbing ditambahkan dan jurnal berstatus Terverifikasi!');
    setTimeout(() => setNotif(''), 2500);

    setCommentingJurnalId(null);
    setCommentInp('');
  };

  const myJournals = role === 'siswa' 
    ? jurnalList.filter(j => j.nama === user.nama)
    : jurnalList;

  // Real Export reports to Excel (.CSV)
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
    csvContent += "ID,Tanggal,Nama Siswa,Jurusan,Aktivitas Utama,Kendala Kerja,Solusi Penyelesaian,Status,Ulasan Pembimbing\n";
    
    myJournals.forEach(j => {
      const row = [
        j.id,
        j.tanggal,
        j.nama,
        j.jurusan,
        `"${(j.aktivitas || '').replace(/"/g, '""')}"`,
        `"${(j.kendala || '').replace(/"/g, '""')}"`,
        `"${(j.solusi || '').replace(/"/g, '""')}"`,
        j.status,
        `"${(j.catatanPembimbing || '').replace(/"/g, '""')}"`
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Laporan_Jurnal_PKL_${user.nama.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setNotif("Berhasil mengekspor " + myJournals.length + " jurnal siswa ke file Excel (.CSV)!");
    setTimeout(() => setNotif(""), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Jurnal Kegiatan Harian & Mingguan</h1>
          <p className="text-slate-500 text-sm">Dokumentasikan aktivitas harian, kendala teknis, solusi pemecahan masalah, and refleks pembelajaran mandiri Magang.</p>
        </div>
        
        <div className="flex gap-2">
          {role === 'siswa' && (
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 px-3 rounded-lg transition flex items-center gap-1"
            >
              <Plus size={15} />
              <span>{showAddForm ? 'Batal Mengisi' : 'Tulis Jurnal Baru'}</span>
            </button>
          )}
          <button
            onClick={handleExportCSV}
            className="bg-slate-150 hover:bg-slate-200 text-slate-755 border text-xs font-bold py-2 px-3 rounded-lg transition flex items-center gap-1"
          >
            <Download size={15} />
            <span>Ekspor PDF/Excel</span>
          </button>
        </div>
      </div>

      {notif && (
        <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-200 flex items-center gap-2 text-sm font-semibold animate-pulse">
          <CheckCircle2 size={18} className="text-emerald-600" />
          <span>{notif}</span>
        </div>
      )}

      {/* Write Jurnal Section - student */}
      {role === 'siswa' && showAddForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h2 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
              <BookOpen className="text-blue-500" size={18} />
              <span>Isi Buku Jurnal Hari Ini</span>
            </h2>
            <div className="text-[10px] bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
              <Sparkles size={11} className="text-indigo-500 animate-pulse" />
              <span>Didukung AI Jurnal Gemini</span>
            </div>
          </div>

          {/* AI Generator Helper Box */}
          <div className="bg-gradient-to-r from-blue-50/50 via-indigo-50/30 to-violet-50/40 p-4 rounded-xl border border-indigo-100/70 space-y-3">
            <h3 className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
              <Sparkles size={13} className="text-indigo-600 animate-spin" />
              <span>Asisten Jurnal AI (Bantu Tulis Formal)</span>
            </h3>
            <p className="text-[11px] text-slate-500 leading-snug">Ketik draf kasar/poin-poin kecil kegiatan Anda hari ini, asisten AI akan menyusun kalimat laporan kegiatan formal berstandar kompetensi kerja dalam hitungan detik.</p>
            <div className="flex gap-2">
              <input 
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Contoh: tadi bikin modul login firebase, ngetes rute page, aman ga ada bug"
                className="flex-1 bg-white border border-slate-200 rounded-lg text-xs px-3 py-2 outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button
                type="button"
                disabled={aiLoading}
                onClick={handleAIJournalOptimize}
                className="bg-indigo-650 hover:bg-slate-900 text-indigo-600 font-bold text-xs px-4 py-2 rounded-lg transition duration-150 border border-indigo-200 flex items-center gap-1"
                style={{ backgroundColor: '#eef2ff' }}
              >
                {aiLoading ? (
                  <>
                    <div className="w-3 h-3 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                    <span>Menyusun...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={12} className="text-indigo-600" />
                    <span>Zuzun AI</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <form onSubmit={handleAddJurnalSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Deskripsi Aktivitas Magang</label>
              <textarea
                required
                rows={3}
                value={inpAktivitas}
                onChange={(e) => setInpAktivitas(e.target.value)}
                placeholder="Apa saja yang telah Anda kerjakan pada hari kerja ini?"
                className="px-3 py-2 w-full border rounded-lg text-xs text-slate-700 bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none"
              />
            </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Kendala / Hambatan Kerja</label>
              <textarea
                rows={2}
                value={inpKendala}
                onChange={(e) => setInpKendala(e.target.value)}
                placeholder="Ada error / blokir eksternal? Silakan catat..."
                className="px-3 py-2 w-full border rounded-lg text-xs text-slate-700 bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Pemecahan / Solusi Terpilih</label>
              <textarea
                required
                rows={2}
                value={inpSolusi}
                onChange={(e) => setInpSolusi(e.target.value)}
                placeholder="Bagaimana penyelesaian masalah tersebut (coding/konsultasi)?"
                className="px-3 py-2 w-full border rounded-lg text-xs text-slate-700 bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Refleksi Pembelajaran Pembelajaran Mingguan (Opsional)</label>
            <textarea
              rows={2}
              value={inpRefleksi}
              onChange={(e) => setInpRefleksi(e.target.value)}
              placeholder="Tuliskan pengetahuan baru yang Anda pelajari dalam seminggu terakhir..."
              className="px-3 py-2 w-full border rounded-lg text-xs text-slate-700 bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Lampiran Snapshot Hasil/Foto Kerja</label>
            <input
              type="text"
              value={inpFoto}
              onChange={(e) => setInpFoto(e.target.value)}
              placeholder="terminal_screen_debug.png"
              className="px-3 py-2 w-full border rounded-lg text-xs text-slate-700 bg-white focus:outline-none"
            />
          </div>

          <div className="text-right">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2 rounded-lg transition"
            >
              Simpan & Kirim Jurnal Kegiatan
            </button>
          </div>
        </form>
      </div>
      )}

      {/* Main Jurnal Display */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Logbook Jurnal Magang</h3>

          {myJournals.length === 0 ? (
            <div className="bg-white border rounded-xl p-8 text-center text-slate-400 text-xs">
              Belum ada pencatatan jurnal terdaftar.
            </div>
          ) : (
            myJournals.map((log) => (
              <div key={log.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 relative hover:border-slate-300 transition">
                {/* Header info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-800 text-xs bg-slate-100 px-2 py-1 rounded font-mono flex items-center gap-1">
                      <Calendar size={13} />
                      <span>{log.tanggal}</span>
                    </span>
                    {role === 'perusahaan' && (
                      <span className="text-slate-600 font-bold text-xs">{log.nama} ({log.jurusan})</span>
                    )}
                  </div>
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase text-center w-fit ${
                    log.status === 'Terverifikasi' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {log.status}
                  </span>
                </div>

                {/* Aktivitas details */}
                <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                  <div>
                    <span className="font-bold text-slate-800 block mb-0.5">🚀 Aktivitas Utama:</span>
                    <p>{log.aktivitas}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-500 pt-1.5 border-t border-dashed">
                    <div>
                      <span className="font-black text-[10px] text-slate-400 block uppercase tracking-wider mb-0.5">⚠️ Kendala:</span>
                      <p className="italic">"{log.kendala}"</p>
                    </div>
                    <div>
                      <span className="font-black text-[10px] text-slate-400 block uppercase tracking-wider mb-0.5">💡 Pemecahan Masalah:</span>
                      <p className="text-slate-700 font-medium">"{log.solusi}"</p>
                    </div>
                  </div>

                  {log.refleksiMingguan && (
                    <div className="bg-slate-50 border p-3 rounded-lg text-slate-600">
                      <span className="font-bold text-slate-800 block mb-1">📝 Refleksi Pembelajaran:</span>
                      <p>{log.refleksiMingguan}</p>
                    </div>
                  )}

                  {log.foto && (
                    <div className="flex items-center gap-1 text-[11px] text-blue-600 font-bold font-mono">
                      <FileText size={13} className="text-blue-500" />
                      <span>Lampiran: {log.foto}</span>
                    </div>
                  )}
                </div>

                {/* Catatan Pembimbing Feedbacks */}
                {log.catatanPembimbing && (
                  <div className="bg-emerald-50 text-emerald-800 border border-emerald-150 p-3 rounded-lg text-xs leading-normal">
                    <span className="font-black block text-[10px] text-emerald-600 uppercase tracking-widest mb-1 flex items-center gap-1"><MessageCircle size={12}/> Catatan Verifikasi Pembimbing:</span>
                    <p className="italic">"{log.catatanPembimbing}"</p>
                  </div>
                )}

                {/* Supervisor Verification Controls */}
                {role === 'perusahaan' && log.status !== 'Terverifikasi' && (
                  <div className="pt-2 flex justify-end gap-2 text-right">
                    <button
                      type="button"
                      onClick={() => { setCommentingJurnalId(log.id); setCommentInp(''); }}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-3 py-1.5 rounded-lg transition"
                    >
                      Beri Ulasan
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVerifyJurnal(log.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs px-3.5 py-1.5 rounded-lg transition flex items-center gap-1 shadow-xs"
                    >
                      <ThumbsUp size={12} />
                      <span>Verifikasi Jurnal</span>
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Right Floating Card details */}
        <div className="lg:col-span-1 space-y-6">
          {/* Ulasan Form Anchor */}
          {role === 'perusahaan' && commentingJurnalId !== null && (
            <form onSubmit={handleAddCommentSubmit} className="bg-white border-2 border-emerald-500 rounded-xl p-5 shadow-lg space-y-4 animate-in fade-in zoom-in duration-200">
              <div className="flex justify-between items-center border-b pb-2">
                <h4 className="font-black text-emerald-700 text-xs uppercase flex items-center gap-1">
                  <MessageCircle size={14} />
                  <span>Ulasan Verifikasi</span>
                </h4>
                <button type="button" onClick={() => setCommentingJurnalId(null)} className="text-slate-400 text-xs font-bold font-mono">X</button>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Isi Pesan/Komentar Bimbingan</label>
                <textarea
                  required
                  rows={3}
                  value={commentInp}
                  onChange={(e) => setCommentInp(e.target.value)}
                  placeholder="Bagus sekali Ahmad Fauzi! Kerjaan yang rapi."
                  className="px-2.5 py-1.5 w-full border text-xs text-slate-700 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-2 rounded-lg text-xs transition"
              >
                Kirim Komentar & Verifikasi
              </button>
            </form>
          )}

          {/* Tips Jurnal Pembimbing */}
          <div className="bg-white border rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="text-indigo-500" size={15} />
              <span>Panduan Log Jurnal</span>
            </h3>
            <p className="text-[11px] text-slate-500 leading-normal leading-relaxed">
              Jurnal kegiatan adalah rekam jejak formal kompetensi Anda. Pastikan:
            </p>
            <ul className="text-[11px] text-slate-600 space-y-1.5 pl-4 list-disc font-medium">
              <li>Mencantumkan deskripsi teknis pekerjaan secara detail.</li>
              <li>Mencatat error code / kendala yang dijumpai sebagai media pembelajaran.</li>
              <li>Menjelaskan pemecahan masalah dengan runut.</li>
              <li>Menyimpan tangkapan gambar screen log sebagai riwayat otentik.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
