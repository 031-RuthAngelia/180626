import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { 
  FileText, 
  Upload, 
  Download, 
  Video, 
  ExternalLink, 
  CheckCircle, 
  Camera, 
  Sparkles, 
  BookOpen, 
  Award, 
  Printer,
  X,
  Folder,
  ChevronRight,
  Search,
  Trash2,
  HardDrive,
  FileSpreadsheet,
  FileDown,
  Plus,
  FolderPlus,
  File
} from 'lucide-react';
import { getTranslation } from '../lib/translations';

interface DokumentasiPageProps {
  role: 'siswa' | 'perusahaan';
  user: User;
  bahasa?: string;
}

interface LaporanRecord {
  id: number;
  tipe: 'Laporan Mingguan' | 'Laporan Bulanan' | 'Laporan Akhir';
  namaSiswa: string;
  jurusan: string;
  deskripsi: string;
  fileName: string;
  fileSize: string;
  videoLink?: string;
  tanggalUpload: string;
  status: 'Pending' | 'Disetujui' | 'Revisi';
  catatanRevisi?: string;
}

interface CloudFile {
  id: number;
  folderId: string;
  name: string;
  size: string;
  type: 'pdf' | 'png' | 'docx' | 'xlsx' | 'zip';
  uploadedBy: string;
  uploadedDate: string;
}

interface CloudFolder {
  id: string;
  name: string;
  description: string;
  iconColor: string;
}

export default function DokumentasiPage({ role, user, bahasa = 'id' }: DokumentasiPageProps) {
  // Persistence binding for Reports
  const [laporanList, setLaporanList] = useState<LaporanRecord[]>(() => {
    const local = localStorage.getItem('magang_laporan');
    if (local) return JSON.parse(local);
    return [
      {
        id: 1,
        tipe: 'Laporan Mingguan',
        namaSiswa: 'Ahmad Fauzi',
        jurusan: 'Rekayasa Perangkat Lunak',
        deskripsi: 'Minggu ke-1: Pembuatan rancangan arsitektur login & integrasi oauth token.',
        fileName: 'Laporan_Ahmad_Minggu_1.pdf',
        fileSize: '1.2 MB',
        tanggalUpload: '2026-06-12',
        status: 'Disetujui'
      },
      {
        id: 2,
        tipe: 'Laporan Bulanan',
        namaSiswa: 'Ahmad Fauzi',
        jurusan: 'Rekayasa Perangkat Lunak',
        deskripsi: 'Bulan ke-1: Dokumen progress rekapitulasi absensi & pengaplikasian checklist menu.',
        fileName: 'Laporan_Bulanan_Ahmad_1.pdf',
        fileSize: '3.4 MB',
        videoLink: 'https://youtube.com/watch?v=mock-demo-pkl',
        tanggalUpload: '2026-06-15',
        status: 'Pending'
      }
    ];
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('magang_laporan', JSON.stringify(laporanList));
  }, [laporanList]);

  // Cloud folders list
  const defaultFolders: CloudFolder[] = [
    { id: 'laporan', name: 'Laporan PKL', description: 'Arsip resmi PDF laporan berkala', iconColor: 'text-blue-500' },
    { id: 'jurnal', name: 'Jurnal Kegiatan', description: 'Rekaman log harian yang diekspor', iconColor: 'text-amber-500' },
    { id: 'foto', name: 'Dokumentasi Visual', description: 'Galeri foto serah terima & kegiatan', iconColor: 'text-emerald-500' },
    { id: 'sertifikat', name: 'Sertifikat & Penilaian', description: 'Penghargaan dan transkrip kelulusan', iconColor: 'text-purple-500' }
  ];

  const [folders, setFolders] = useState<CloudFolder[]>(() => {
    const local = localStorage.getItem('pkl_cloud_folders');
    return local ? JSON.parse(local) : defaultFolders;
  });

  // Cloud Files repository state
  const defaultFiles: CloudFile[] = [
    { id: 1, folderId: 'laporan', name: 'Laporan_Mingguan_Ke-1_Fauzi.pdf', size: '1.2 MB', type: 'pdf', uploadedBy: 'Ahmad Fauzi', uploadedDate: '2026-06-12' },
    { id: 2, folderId: 'laporan', name: 'Laporan_Bulanan_Juni.pdf', size: '3.4 MB', type: 'pdf', uploadedBy: 'Ahmad Fauzi', uploadedDate: '2026-06-15' },
    { id: 3, folderId: 'jurnal', name: 'Ekspor_Jurnal_Harian_Ahmad_Fauzi.xlsx', size: '142 KB', type: 'xlsx', uploadedBy: 'Ahmad Fauzi', uploadedDate: '2026-06-14' },
    { id: 4, folderId: 'foto', name: 'Foto_Presentasi_Proyek_Akhir.png', size: '2.8 MB', type: 'png', uploadedBy: 'Ahmad Fauzi', uploadedDate: '2026-06-16' },
    { id: 5, folderId: 'sertifikat', name: 'Surat_Keterangan_Selesai_PKL.pdf', size: '840 KB', type: 'pdf', uploadedBy: 'Agus Setiawan', uploadedDate: '2026-06-15' }
  ];

  const [files, setFiles] = useState<CloudFile[]>(() => {
    const local = localStorage.getItem('pkl_cloud_files');
    return local ? JSON.parse(local) : defaultFiles;
  });

  useEffect(() => {
    localStorage.setItem('pkl_cloud_folders', JSON.stringify(folders));
  }, [folders]);

  useEffect(() => {
    localStorage.setItem('pkl_cloud_files', JSON.stringify(files));
  }, [files]);

  // States for Cloud explorer
  const [activeTab, setActiveTab] = useState<'laporan' | 'drive'>('laporan');
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [showAddFolderInput, setShowAddFolderInput] = useState(false);

  // Cloud file upload simulated inputs
  const [newFileName, setNewFileName] = useState('');
  const [newFileType, setNewFileType] = useState<'pdf' | 'png' | 'docx' | 'xlsx' | 'zip'>('pdf');
  const [newFileSize, setNewFileSize] = useState('1.5 MB');
  const [showAddFileInput, setShowAddFileInput] = useState(false);

  // Alerts feedback
  const [notif, setNotif] = useState('');
  const triggerPageAlert = (msg: string) => {
    setNotif(msg);
    setTimeout(() => setNotif(''), 3000);
  };

  // Student upload report form
  const [selectedLaporanType, setSelectedLaporanType] = useState<'Laporan Mingguan' | 'Laporan Bulanan' | 'Laporan Akhir'>('Laporan Mingguan');
  const [inpDesc, setInpDesc] = useState('');
  const [inpFileName, setInpFileName] = useState('');
  const [inpVideo, setInpVideo] = useState('');

  // Supervisor Review state
  const [reviewingLaporanId, setReviewingLaporanId] = useState<number | null>(null);
  const [revisiText, setRevisiText] = useState('');

  // Certificate view state
  const [showCertificate, setShowCertificate] = useState(false);

  // AI PKL Report Generator States
  const [showReportGenerator, setShowReportGenerator] = useState(false);
  const [reportGenLoading, setReportGenLoading] = useState(false);
  const [generatedReport, setGeneratedReport] = useState('');
  const [schoolNameInput, setSchoolNameInput] = useState('SMK Negeri 1 Jakarta');

  const handleGenerateAIReport = async () => {
    setReportGenLoading(true);
    setGeneratedReport('');
    try {
      const localJurnals = localStorage.getItem('magang_jurnal');
      const parsedJournals = localJurnals ? JSON.parse(localJurnals).filter((j: any) => j.nama === user.nama) : [];
      const journalSummaries = parsedJournals.map((j: any) => ({
        tanggal: j.tanggal,
        aktivitas: j.aktivitas,
        solusi: j.solusi
      }));

      const response = await fetch('/api/gemini/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          studentName: user.nama,
          schoolName: schoolNameInput,
          companyName: 'PT Solusi Teknologi Nusantara',
          department: user.jurusan || 'Rekayasa Perangkat Lunak',
          journalSummaries: journalSummaries.slice(0, 10)
        })
      });
      const data = await response.json();
      if (data.report) {
        setGeneratedReport(data.report);
      } else {
        alert('Gagal membuat laporan PKL. Sistem sibuk.');
      }
    } catch (err) {
      console.error(err);
      alert('Sambungan gagal. Menjalankan fallback dokumen offline...');
    } finally {
      setReportGenLoading(false);
    }
  };

  // Stats calculate
  const totalStorageUsed = files.reduce((acc, current) => {
    const num = parseFloat(current.size.split(' ')[0]);
    if (current.size.includes('KB')) {
      return acc + (num / 1024);
    }
    return acc + num;
  }, 0);

  const handleUploadReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inpDesc || !inpFileName) {
      alert('Mohon isi semua form laporan!');
      return;
    }

    const currentFormattedDate = new Date().toISOString().substring(0, 10);
    const newLap: LaporanRecord = {
      id: laporanList.length > 0 ? Math.max(...laporanList.map(l => l.id)) + 1 : 1,
      tipe: selectedLaporanType,
      namaSiswa: user.nama,
      jurusan: user.jurusan || 'Rekayasa Perangkat Lunak',
      deskripsi: inpDesc,
      fileName: inpFileName,
      fileSize: '1.8 MB',
      videoLink: inpVideo || undefined,
      tanggalUpload: currentFormattedDate,
      status: 'Pending'
    };

    setLaporanList(prev => [newLap, ...prev]);

    // Also auto-inject the file record into the cloud "laporan" folder for unified drive persistence!
    const newDriveFile: CloudFile = {
      id: files.length > 0 ? Math.max(...files.map(f => f.id)) + 1 : 1,
      folderId: 'laporan',
      name: inpFileName.endsWith('.pdf') ? inpFileName : inpFileName + '.pdf',
      size: '1.8 MB',
      type: 'pdf',
      uploadedBy: user.nama,
      uploadedDate: currentFormattedDate
    };
    setFiles(prev => [newDriveFile, ...prev]);

    triggerPageAlert('Laporan magang dan salinan berkas Cloud Drive berhasil diperbarui!');
    
    // Dispatch system-wide real-time notification
    window.dispatchEvent(new CustomEvent('magang_notify', {
      detail: {
        title: 'Laporan Diunggah',
        message: `${user.nama} mengajukan ${selectedLaporanType} baru ke Pembimbing.`
      }
    }));

    setInpDesc('');
    setInpFileName('');
    setInpVideo('');
  };

  // Supervisor Actions
  const handleApproveLaporan = (id: number, studentName: string) => {
    setLaporanList(prev => prev.map(l => l.id === id ? { ...l, status: 'Disetujui', catatanRevisi: undefined } : l));
    triggerPageAlert('Laporan berhasil disetujui!');
    
    window.dispatchEvent(new CustomEvent('magang_notify', {
      detail: {
        title: 'Laporan Disetujui',
        message: `Laporan magang atas nama ${studentName} berhasil disetujui.`
      }
    }));
  };

  const handleRevisiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewingLaporanId === null) return;

    const targeted = laporanList.find(l => l.id === reviewingLaporanId);
    setLaporanList(prev => prev.map(l => 
      l.id === reviewingLaporanId 
        ? { ...l, status: 'Revisi', catatanRevisi: revisiText } 
        : l
    ));

    triggerPageAlert('Laporan ditandai butuh revisi.');

    window.dispatchEvent(new CustomEvent('magang_notify', {
      detail: {
        title: 'Minta Revisi Laporan',
        message: `Permintaan revisi dikirim kepada ${targeted?.namaSiswa || 'Siswa'}.`
      }
    }));

    setReviewingLaporanId(null);
    setRevisiText('');
  };

  // Helper actions for Cloud Storage Drive
  const handleAddFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    const newId = newFolderName.toLowerCase().replace(/\s+/g, '-');
    const exits = folders.find(f => f.id === newId);
    if (exits) {
      alert('Folder dengan karakter nama sejenis sudah eksis!');
      return;
    }

    const newFolder: CloudFolder = {
      id: newId,
      name: newFolderName,
      description: 'Folder buatan pengguna di portal awan',
      iconColor: 'text-blue-500'
    };

    setFolders(prev => [...prev, newFolder]);
    setNewFolderName('');
    setShowAddFolderInput(false);
    triggerPageAlert(`Folder "${newFolder.name}" sukses dibuat!`);
  };

  const handleAddFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;

    const extAndIcon = newFileType;
    const finalName = newFileName.includes('.') ? newFileName : `${newFileName}.${extAndIcon}`;

    const newF: CloudFile = {
      id: files.length > 0 ? Math.max(...files.map(f => f.id)) + 1 : 1,
      folderId: currentFolderId || 'laporan',
      name: finalName,
      size: newFileSize,
      type: extAndIcon,
      uploadedBy: user.nama,
      uploadedDate: new Date().toISOString().substring(0, 10)
    };

    setFiles(prev => [newF, ...prev]);
    setNewFileName('');
    setShowAddFileInput(false);
    triggerPageAlert(`Berkas "${newF.name}" berhasil diunggah!`);
    
    window.dispatchEvent(new CustomEvent('magang_notify', {
      detail: {
        title: 'Cloud Berkas Masuk',
        message: `${user.nama} menyimpan file "${newF.name}" di folder Cloud.`
      }
    }));
  };

  const handleDeleteFile = (id: number, name: string) => {
    if (!confirm(`Konfirmasi untuk menghapus berkas "${name}" secara permanen?`)) return;
    setFiles(prev => prev.filter(f => f.id !== id));
    triggerPageAlert(`Berkas "${name}" berhasil dihapus.`);
  };

  // --- Dynamic Spreadsheets CSV Generator ---
  const handleExportCSV = () => {
    const headers = ['ID Berkas', 'Nama Dokumen', 'Kategori Folder', 'Tipe Berkas', 'Ukuran', 'Kontributor', 'Tanggal Simpan'];
    const rows = files.map(f => [
      f.id,
      f.name,
      f.folderId,
      f.type.toUpperCase(),
      f.size,
      f.uploadedBy,
      f.uploadedDate
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Rekap_Cloud_Drive_Magang_${user.nama.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    triggerPageAlert('Rekapitulasi arsip berhasil diekspor ke Microsoft Excel / CSV!');
  };

  // Filter listings based on folder and search keyword
  const filteredFiles = files.filter(f => {
    const matchesFolder = currentFolderId ? f.folderId === currentFolderId : true;
    const matchesKeyword = f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           f.uploadedBy.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFolder && matchesKeyword;
  });

  const myLaporan = role === 'siswa'
    ? laporanList.filter(l => l.namaSiswa === user.nama)
    : laporanList;

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{getTranslation(bahasa, 'doc.title')}</h1>
          <p className="text-slate-500 text-sm">{getTranslation(bahasa, 'doc.sub')}</p>
        </div>

        {/* Dynamic Nav Sub-Tabs Switch button group */}
        <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200 self-start">
          <button
            onClick={() => setActiveTab('laporan')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'laporan' 
                ? 'bg-white text-slate-800 shadow-sm' 
                : 'text-slate-500 hover:text-slate-805'
            }`}
          >
            📋 Laporan Resmi Magang
          </button>
          <button
            onClick={() => setActiveTab('drive')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'drive' 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-slate-505 hover:text-slate-805'
            }`}
          >
            <HardDrive size={13} />
            <span>📁 Interactive Cloud Drive</span>
          </button>
        </div>
      </div>

      {notif && (
        <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-250 text-xs font-bold animate-pulse">
          <span>{notif}</span>
        </div>
      )}

      {/* RENDER TAB 1: LAPORAN REGULER MAGANG */}
      {activeTab === 'laporan' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left instructions desk */}
          <div className="space-y-6 lg:col-span-1">
            
            {/* Certificate Award Widget */}
            <div className="bg-gradient-to-br from-indigo-950 to-purple-850 text-white rounded-2xl p-5 border border-indigo-800 shadow-lg space-y-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-yellow-500/20 text-yellow-400 rounded-xl">
                  <Award className="animate-spin" size={20} />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-white">Sertifikat Kelulusan PKL</h3>
                  <span className="text-[10px] text-indigo-300 font-mono">STATUS: VALID_TO_RELEASE</span>
                </div>
              </div>
              
              <p className="text-[11px] text-indigo-200 leading-normal">
                Unduh sertifikat kelulusan prakerin berstandar industri setelah proses penilaian dan verifikasi dokumen disetujui instansi.
              </p>
              
              <button
                type="button"
                onClick={() => setShowCertificate(true)}
                className="w-full bg-white hover:bg-indigo-50 text-indigo-950 font-black text-xs py-2.5 px-3 rounded-xl transition shadow-md flex items-center justify-center gap-1.5"
              >
                <Printer size={14} />
                <span>Cetak Sertifikat Digital</span>
              </button>
            </div>

            {/* AI Report Generator Widget Card */}
            {role === 'siswa' && (
              <div className="bg-gradient-to-br from-[#EEF2FF] to-[#E0E7FF] text-slate-800 rounded-2xl p-5 border border-indigo-200/50 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-indigo-600/10 text-indigo-700 rounded-xl">
                    <Sparkles size={20} className="animate-pulse text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-indigo-950">AI Generator Laporan PKL</h3>
                    <span className="text-[10px] text-indigo-600 font-bold">VERSI 1.0 OUTLINE GENERATOR</span>
                  </div>
                </div>
                
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Susun draf rincian BAB Pendahuluan, profil industri, bab pembahasan kegiatan, kesimpulan, & saran akhir secara otomatis berbasis histori jurnal harian Anda.
                </p>
                
                <button
                  type="button"
                  onClick={() => {
                    setShowReportGenerator(true);
                    setGeneratedReport('');
                  }}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs py-2.5 px-3 rounded-xl transition shadow flex items-center justify-center gap-1.5"
                >
                  <Sparkles size={14} />
                  <span>Susun Laporan PKL AI ⚡</span>
                </button>
              </div>
            )}

            {/* Submit Laporan Form - Student */}
            {role === 'siswa' && (
              <form onSubmit={handleUploadReport} className="bg-white border rounded-2xl p-5 shadow-sm space-y-4 text-xs">
                <h3 className="font-extrabold text-slate-805 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b pb-2">
                  <Upload size={14} className="text-blue-500" />
                  <span>Serahkan Dokumen Laporan</span>
                </h3>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Periode Laporan</label>
                  <select
                    value={selectedLaporanType}
                    onChange={(e) => setSelectedLaporanType(e.target.value as any)}
                    className="px-2.5 py-2 w-full border font-bold text-slate-700 bg-white rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  >
                    <option value="Laporan Mingguan">Laporan Mingguan</option>
                    <option value="Laporan Bulanan">Laporan Bulanan</option>
                    <option value="Laporan Akhir">Laporan Akhir Magang (Final)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Judul / Nama File Laporan</label>
                  <input
                    type="text"
                    required
                    value={inpFileName}
                    onChange={(e) => setInpFileName(e.target.value)}
                    placeholder="Contoh: Laporan_Akhir_Minggu_1.pdf"
                    className="px-3 py-2 w-full border text-slate-705 bg-white rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Tautan Video Presentasi Proyek (Opsional)</label>
                  <input
                    type="url"
                    value={inpVideo}
                    onChange={(e) => setInpVideo(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="px-3 py-2 w-full border text-slate-705 bg-white rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Rangkuman Aktivitas Singkat</label>
                  <textarea
                    required
                    rows={3}
                    value={inpDesc}
                    onChange={(e) => setInpDesc(e.target.value)}
                    placeholder="Tuliskan pencapaian utama dan rincian logis selama waktu penyusunan berkas..."
                    className="px-3 py-2 w-full border text-slate-705 bg-white rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-2.5 rounded-xl transition text-xs shadow-inner"
                >
                  Unggah Berkas Laporan Magang
                </button>
              </form>
            )}

            {/* Official Report writing guide guidelines */}
            <div className="bg-white border rounded-2xl p-5 shadow-sm space-y-4 text-xs">
              <h3 className="font-extrabold text-slate-805 text-xs flex items-center gap-1.5 border-b pb-2">
                <BookOpen size={15} className="text-blue-500" />
                <span>Pedoman Penulisan Laporan</span>
              </h3>
              <p className="text-slate-400 text-[11px] leading-relaxed">Persyaratan administrasi kelulusan mengharuskan format dokumen seragam sesuai standar di bawah:</p>
              
              <div className="space-y-2">
                <button 
                  onClick={() => alert('Panduan format margin, bab pembahasan, dan font berhasil dibuka.')}
                  className="w-full p-2.5 rounded-xl border hover:border-blue-400 bg-slate-50 hover:bg-blue-50/10 transition font-bold text-slate-705 flex justify-between items-center text-left"
                >
                  <span className="truncate">📃 Buku Panduan Laporan Akhir.pdf</span>
                  <Download size={13} className="text-slate-400 flex-none ml-1" />
                </button>
                <button 
                  onClick={() => alert('Download template outline docx sukses.')}
                  className="w-full p-2.5 rounded-xl border hover:border-blue-400 bg-slate-50 hover:bg-blue-50/10 transition font-bold text-slate-705 flex justify-between items-center text-left"
                >
                  <span className="truncate">📃 Outline Laporan Mingguan.docx</span>
                  <Download size={13} className="text-slate-400 flex-none ml-1" />
                </button>
              </div>
            </div>
          </div>

          {/* Right lists of submitted documents */}
          <div className="lg:col-span-2 space-y-6">
            
            <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
              <div className="p-5 border-b bg-slate-55/80 flex justify-between items-center">
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Arsip Penyerahan Laporan PKL</h3>
                <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-mono font-bold">Total {myLaporan.length} Laporan</span>
              </div>

              {myLaporan.length === 0 ? (
                <div className="p-10 text-center text-slate-450 text-xs">Belum ada lampiran arsip berkas laporan masuk yang didata.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {myLaporan.map((lap) => (
                    <div key={lap.id} className="p-5 space-y-3.5 text-xs">
                      
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2 border-slate-50">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-800 text-sm">{lap.tipe}</span>
                            <span className="text-[10px] text-slate-400 font-mono">({lap.tanggalUpload})</span>
                          </div>
                          {role === 'perusahaan' && (
                            <p className="text-[10px] text-blue-600 font-bold">Siswa: {lap.namaSiswa} ({lap.jurusan})</p>
                          )}
                        </div>

                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase text-center w-fit ${
                          lap.status === 'Disetujui' ? 'bg-emerald-100 text-emerald-800' : lap.status === 'Revisi' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {lap.status}
                        </span>
                      </div>

                      <div className="space-y-2 bg-slate-50 text-slate-700 p-3.5 rounded-xl border border-slate-100">
                        <p className="text-slate-800 font-semibold italic">"{lap.deskripsi}"</p>
                        
                        <div className="flex flex-wrap items-center justify-between border-t border-slate-200/50 pt-2 mt-2 text-[11px] text-slate-450 gap-2">
                          <span className="flex items-center gap-1 font-bold text-slate-600">📁 File: <span className="underline">{lap.fileName}</span> <span className="text-[9px] font-mono">({lap.fileSize})</span></span>
                          {lap.videoLink && (
                            <a href={lap.videoLink} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-rose-650 hover:underline hover:text-rose-700 font-bold">
                              <Video size={13} className="text-red-500 animate-pulse" />
                              <span>Lihat Video Presentasi Project →</span>
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Revisi instruction field if any */}
                      {lap.catatanRevisi && (
                        <div className="bg-rose-50 text-rose-800 p-3 rounded-xl border border-rose-200/40 text-[11px] leading-relaxed">
                          <span className="font-bold text-[10px] text-rose-600 block mb-0.5">⚠️ Arahan Perbaikan dari Pembimbing/Supervisor:</span>
                          <p className="italic">"{lap.catatanRevisi}"</p>
                        </div>
                      )}

                      {/* Actions for Supervisor context */}
                      {role === 'perusahaan' && lap.status === 'Pending' && (
                        <div className="flex justify-end gap-2 text-right pt-2 border-t border-slate-50">
                          <button
                            type="button"
                            onClick={() => { setReviewingLaporanId(lap.id); setRevisiText(''); }}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-1.5 px-3 rounded-lg"
                          >
                            Tulis Revisi
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApproveLaporan(lap.id, lap.namaSiswa)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-black py-1.5 px-3.5 rounded-lg shadow-sm"
                          >
                            Setujui Laporan
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Review Input Box for supervisor */}
            {role === 'perusahaan' && reviewingLaporanId && (
              <form onSubmit={handleRevisiSubmit} className="bg-white border-2 border-rose-500 rounded-2xl p-5 shadow-lg space-y-3.5 text-xs animate-in slide-in-from-top-4 duration-200">
                <div className="flex justify-between items-center border-b pb-2">
                  <h4 className="font-extrabold text-rose-700 uppercase tracking-wide">Instruksi Catatan Revisi Laporan</h4>
                  <button type="button" onClick={() => setReviewingLaporanId(null)} className="text-slate-400 font-mono font-bold hover:text-slate-600">✕</button>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Catatan korektif perbaikan laporan:</label>
                  <textarea
                    required
                    rows={3}
                    value={revisiText}
                    onChange={(e) => setRevisiText(e.target.value)}
                    placeholder="Sebutkan bab atau rincian lampiran yang salah. Contoh: Bab Pendahuluan perlu melampirkan minimal 3 screenshot integrasi API..."
                    className="px-3 py-2 w-full border rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-black py-2 rounded-xl transition">
                    Kirim Minta Revisi
                  </button>
                  <button type="button" onClick={() => setReviewingLaporanId(null)} className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold">
                    Batal
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* RENDER TAB 2: INTERACTIVE CLOUD STORAGE DRIVE EXPLORER */}
      {activeTab === 'drive' && (
        <div className="space-y-6">
          
          {/* Top Control widgets: Storage meter, Search bar, Actions buttons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            
            {/* Storage Meter progress card */}
            <div className="bg-white border rounded-2xl p-4 shadow-xs flex items-center gap-3">
              <div className="bg-blue-50 text-blue-600 p-3 rounded-xl flex-none">
                <HardDrive size={22} className="animate-pulse" />
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex justify-between text-[11px] font-bold text-slate-500">
                  <span>Penyimpanan Cloud</span>
                  <span className="font-mono">{totalStorageUsed.toFixed(1)} MB / 100 MB</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-600 rounded-full transition-all duration-300" 
                    style={{ width: `${Math.min((totalStorageUsed / 100) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Real Search bar filter */}
            <div className="relative md:col-span-1">
              <Search className="absolute left-3 top-3.5 text-slate-400" size={15} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari file dokumen magang..."
                className="pl-9 pr-4 py-2.5 w-full bg-white border border-slate-205 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-sans"
              />
            </div>

            {/* Quick backup / spreadsheet CSV exporter */}
            <div className="flex gap-2">
              <button
                onClick={handleExportCSV}
                className="flex-1 bg-white hover:bg-slate-50 border border-slate-250 text-slate-700 font-black text-xs py-2.5 px-3 rounded-xl transition flex justify-center items-center gap-1.5 shadow-xs"
              >
                <FileSpreadsheet size={15} className="text-emerald-600" />
                <span>Export Rekap Excel (CSV)</span>
              </button>
              
              <button
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('magang_notify', { detail: { title: 'Arsip Diunduh', message: 'Arsip Laporan final berhasil disimpan lokal.' } }));
                  alert('Menyiapkan kompresi file zip seluruh isi direktori PKL Drive Anda...');
                }}
                className="bg-slate-900 hover:bg-slate-800 text-white font-black text-xs py-2.5 px-3.5 rounded-xl transition flex justify-center items-center gap-1.5"
              >
                <FileDown size={14} />
                <span>Backup ZIP</span>
              </button>
            </div>
          </div>

          {/* Folder Hierarchy Breadcrumbs Navigation */}
          <div className="bg-slate-100 rounded-xl p-3 border border-slate-200 flex items-center gap-1.5 text-xs font-bold font-sans">
            <button
              onClick={() => setCurrentFolderId(null)}
              className={`hover:text-blue-600 transition ${currentFolderId === null ? 'text-blue-600' : 'text-slate-500'}`}
            >
              ☁️ Cloud Drive Home
            </button>
            {currentFolderId && (
              <>
                <ChevronRight size={14} className="text-slate-400" />
                <span className="text-slate-800 font-black">
                  {folders.find(f => f.id === currentFolderId)?.name || currentFolderId}
                </span>
                <button
                  onClick={() => setCurrentFolderId(null)}
                  className="text-[10px] bg-slate-200 hover:bg-slate-300 px-1 py-0.5 rounded text-slate-650 ml-auto"
                >
                  ← Kembali ke Atas
                </button>
              </>
            )}
          </div>

          {/* Core directories / Grid system */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Folder panel column (Desktop view list) */}
            <div className="space-y-4 md:col-span-1">
              <div className="flex justify-between items-center pb-1 border-b">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Daftar Direktori ({folders.length})</span>
                
                {/* Plus folder switch btn */}
                <button
                  onClick={() => setShowAddFolderInput(!showAddFolderInput)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-550 transition flex items-center justify-center"
                >
                  <FolderPlus size={14} className="text-blue-600" />
                </button>
              </div>

              {/* Add folder simulated drawer form */}
              {showAddFolderInput && (
                <form onSubmit={handleAddFolder} className="p-3 bg-white border border-blue-200 rounded-xl space-y-2 animate-in slide-in-from-top-1 duration-100">
                  <input
                    type="text"
                    required
                    maxLength={20}
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="Nama Folder Baru..."
                    className="px-2 py-1.5 bg-white border rounded-lg text-xs text-slate-800 w-full focus:outline-none"
                  />
                  <div className="flex gap-2.5">
                    <button type="submit" className="flex-1 bg-blue-600 text-white font-bold py-1 rounded text-[10px] transition">Buat</button>
                    <button type="button" onClick={() => setShowAddFolderInput(false)} className="px-2 py-1 bg-slate-100 text-slate-500 rounded text-[10px]">Batal</button>
                  </div>
                </form>
              )}

              {/* Folders navigation list */}
              <div className="space-y-2">
                <div 
                  onClick={() => setCurrentFolderId(null)}
                  className={`p-3 rounded-xl border transition flex items-center gap-3 cursor-pointer select-none text-xs font-bold ${
                    currentFolderId === null 
                      ? 'bg-blue-50/40 border-blue-200 text-blue-700' 
                      : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <Folder size={16} className={currentFolderId === null ? 'text-blue-600' : 'text-slate-400'} />
                  <div className="flex-1 min-w-0">
                    <p className="truncate">Semua Berkas (Arsip Induk)</p>
                  </div>
                </div>

                {folders.map(dir => (
                  <div 
                    key={dir.id}
                    onClick={() => setCurrentFolderId(dir.id)}
                    className={`p-3 rounded-xl border transition flex items-center gap-3 cursor-pointer select-none text-xs font-bold ${
                      currentFolderId === dir.id 
                        ? 'bg-blue-50/40 border-blue-200 text-blue-700' 
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <Folder size={16} className={dir.iconColor} />
                    <div className="flex-1 min-w-0">
                      <p className="truncate">{dir.name}</p>
                      <p className="text-[9px] text-slate-400 truncate leading-tight font-normal">{dir.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Grid files item list panel */}
            <div className="space-y-4 md:col-span-3">
              
              <div className="flex justify-between items-center border-b pb-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Daftar Berkas Dokumen ({filteredFiles.length})</span>
                
                {/* Upload File button context filter */}
                <button
                  onClick={() => setShowAddFileInput(!showAddFileInput)}
                  className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10px] rounded-lg transition flex items-center gap-1.5"
                >
                  <Plus size={11} />
                  <span>Simpan Berkas Baru</span>
                </button>
              </div>

              {/* Upload File Input drawer simulated */}
              {showAddFileInput && (
                <form onSubmit={handleAddFile} className="p-4 bg-white border border-blue-200 rounded-2xl shadow-sm space-y-3 animate-in slide-in-from-top-2 duration-150">
                  <h4 className="font-extrabold text-slate-800 text-xs">Simpan File ke Folder: <span className="text-blue-600 font-black uppercase font-mono">{currentFolderId || 'laporan'}</span></h4>
                  
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Nama Judul Berkas</label>
                      <input
                        type="text"
                        required
                        value={newFileName}
                        onChange={(e) => setNewFileName(e.target.value)}
                        placeholder="Contoh: Lampiran_MoU_Kemitraan"
                        className="px-3 py-1.5 border bg-white rounded-xl w-full text-slate-800 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Kategori Tipe File</label>
                      <select
                        value={newFileType}
                        onChange={(e) => setNewFileType(e.target.value as any)}
                        className="px-2 py-1.5 border bg-white rounded-xl w-full text-slate-800 focus:outline-none text-[11px] font-bold"
                      >
                        <option value="pdf">Document PDF (.pdf)</option>
                        <option value="docx">Word Document (.docx)</option>
                        <option value="xlsx">Excel Spreadsheet (.xlsx)</option>
                        <option value="png">Gambar Foto PNG (.png)</option>
                        <option value="zip">Arsip ZIP (.zip)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Perkiraan Ukuran (Size)</label>
                      <input
                        type="text"
                        required
                        value={newFileSize}
                        onChange={(e) => setNewFileSize(e.target.value)}
                        placeholder="Contoh: 1.5 MB"
                        className="px-3 py-1.5 border bg-white rounded-xl w-full text-slate-800 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-end gap-2 text-xs">
                      <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-2 rounded-xl transition">Submit Upload</button>
                      <button type="button" onClick={() => setShowAddFileInput(false)} className="px-3 py-2 bg-slate-150 rounded-xl text-slate-500 font-bold">Batalkan</button>
                    </div>
                  </div>
                </form>
              )}

              {/* Iterating Files View Grid / List panel */}
              {filteredFiles.length === 0 ? (
                <div className="bg-white border rounded-2xl p-10 text-center text-slate-400 text-xs">Tidak ada file yang terdaftar di direktori folder ini.</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-sans">
                  {filteredFiles.map((file) => (
                    <div 
                      key={file.id} 
                      className="bg-white border rounded-xl p-3.5 hover:border-blue-400 shadow-xs transition flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex gap-2 min-w-0">
                          <div className={`p-2 rounded-lg ${
                            file.type === 'pdf' ? 'bg-red-50 text-red-600' :
                            file.type === 'xlsx' ? 'bg-emerald-50 text-emerald-600' :
                            file.type === 'docx' ? 'bg-blue-50 text-blue-600' :
                            file.type === 'png' ? 'bg-orange-50 text-orange-600' : 'bg-slate-50 text-slate-600'
                          } flex-none`}>
                            <FileText size={16} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-extrabold text-slate-800 truncate" title={file.name}>{file.name}</p>
                            <span className="text-[9px] text-slate-400 block font-mono">{file.uploadedDate} | {file.size}</span>
                          </div>
                        </div>

                        {/* Delete controls */}
                        <button
                          onClick={() => handleDeleteFile(file.id, file.name)}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-50 transition"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between border-t pt-2 mt-2 text-[10px] text-slate-400">
                        <span>Oleh: <span className="font-semibold text-slate-600">{file.uploadedBy}</span></span>
                        
                        {/* Simulation single download link click */}
                        <button
                          onClick={() => {
                            window.dispatchEvent(new CustomEvent('magang_notify', { detail: { title: 'File Diunduh', message: `File "${file.name}" berhasil diunduh.` } }));
                            alert(`Melakukan pengunduhan data berkas "${file.name}" secara lokal...`);
                          }}
                          className="text-blue-600 hover:underline font-bold flex items-center gap-0.5"
                        >
                          <Download size={11} />
                          <span>Unduh</span>
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </div>

          </div>

        </div>
      )}

      {/* PRINTABLE OFFICIAL CERTIFICATE VIEW DIALOG */}
      {showCertificate && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-350 p-8 shadow-2xl relative flex flex-col space-y-6 mx-auto my-6 animate-in fade-in zoom-in duration-250">
            
            {/* Close Button */}
            <button 
              onClick={() => setShowCertificate(false)}
              className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 text-slate-500 p-2 rounded-full transition"
            >
              <X size={18} />
            </button>

            {/* Certificate Frame layout */}
            <div className="border-[14px] border-double border-indigo-950 p-6 space-y-6 text-center text-slate-800 bg-[#FCFBF7]">
              
              {/* Header */}
              <div className="space-y-1">
                <h4 className="font-serif font-black text-indigo-950 tracking-[4px] uppercase text-xs">Sertifikat Kelulusan Resmi</h4>
                <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider font-sans">Corporate Internship Programme Certificate</p>
                <div className="w-20 h-0.5 bg-indigo-950 mx-auto mt-2" />
              </div>

              {/* Body message content */}
              <div className="space-y-4">
                <p className="text-xs font-serif italic text-slate-600 mt-4">Dengan bangga mempersembahkan penghargaan tertinggi kepada:</p>
                <h2 className="font-serif font-black text-2xl text-indigo-950 italic underline tracking-wide">{user.nama}</h2>
                <p className="text-xs font-mono text-slate-600">NIS/NIM ID: 99401726 ({user.jurusan || 'Rekayasa Perangkat Lunak'})</p>
                
                <p className="text-xs leading-relaxed max-w-lg mx-auto font-sans font-medium text-slate-700 mt-6">
                  Atas dedikasi, kedisiplinan murni, and kompetensi luar biasa yang ditunjukkan selama mengikuti program magang prakerin industri (PKL) digital di <strong>PT Solusi Teknologi Nusantara</strong> dengan hasil evaluasi akhir yang memuaskan.
                </p>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-4 pt-8 text-[11px]">
                <div className="space-y-1.5">
                  <span className="text-slate-400 block font-mono">Kepala Humas Industri</span>
                  <div className="h-8 border-b border-dashed border-slate-300 w-24 mx-auto" />
                  <span className="font-extrabold text-indigo-900 block">Irwan Budiman, S.T.</span>
                </div>
                <div className="space-y-1.5">
                  <span className="text-slate-400 block font-mono">Direktur Utama PT STN</span>
                  <div className="h-8 border-b border-dashed border-slate-300 w-24 mx-auto" />
                  <span className="font-extrabold text-indigo-900 block">Prof. Hermawan Adi</span>
                </div>
              </div>

              {/* Stamp and reference */}
              <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-[9px] text-slate-400 font-mono">
                <span>Ref-ID: PKL-CN/2026-904</span>
                <span className="font-bold flex items-center gap-0.5 bg-emerald-50 text-emerald-800 px-1 py-0.2 rounded border border-emerald-200"><CheckCircle size={10}/> Terverifikasi Cloud</span>
              </div>
            </div>

            {/* Print Action Controls */}
            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 bg-indigo-950 hover:bg-slate-900 text-white font-extrabold py-2.5 rounded-lg text-xs transition flex items-center justify-center gap-1.5"
              >
                <Printer size={14} />
                <span>Cetak / Simpan PDF</span>
              </button>
              <button
                onClick={() => setShowCertificate(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-lg text-xs transition"
              >
                Tutup Jendela
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI PKL REPORT GENERATOR DIALOG MODAL */}
      {showReportGenerator && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-2xl relative flex flex-col space-y-5 p-6 animate-in fade-in duration-200">
            
            {/* Close */}
            <button 
              onClick={() => setShowReportGenerator(false)}
              className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 text-slate-500 p-1.5 rounded-full transition"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-2 border-b pb-3">
              <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
                <Sparkles size={18} className="animate-pulse" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-800">AI Generator Laporan Akhir PKL</h3>
                <p className="text-[11px] text-slate-400">Penyusunan outline tugas akhir berbasis histori Buku Jurnal harian secara asinkronus</p>
              </div>
            </div>

            {/* Profile configuration */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div>
                <span className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Nama Siswa Praktikan</span>
                <span className="font-extrabold text-slate-700">{user.nama}</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Kompetensi Keahlian</span>
                <span className="font-extrabold text-slate-750">{user.jurusan || 'Rekayasa Perangkat Lunak'}</span>
              </div>
              <div>
                <label className="text-[9px] text-slate-450 font-bold uppercase block mb-1">Nama Sekolah / Instansi</label>
                <input 
                  type="text"
                  value={schoolNameInput}
                  onChange={(e) => setSchoolNameInput(e.target.value)}
                  className="bg-white border rounded px-2 py-1 w-full text-xs font-bold text-slate-705 outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Editor & output space */}
            <div className="flex-1 min-h-[300px] max-h-[450px] overflow-y-auto border border-slate-100 rounded-xl p-4 bg-[#FDFDFD] space-y-4">
              {reportGenLoading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-3">
                  <div className="relative">
                    <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    <Sparkles size={16} className="absolute inset-0 m-auto text-indigo-600 animate-pulse" />
                  </div>
                  <p className="text-xs font-extrabold text-slate-700">Gemini sedang menyusun draf Laporan Akhir Anda...</p>
                  <span className="text-[10px] text-slate-400">Merangkum histori logbook mingguan & kurikulum capaian magang</span>
                </div>
              ) : generatedReport ? (
                <div className="text-xs text-slate-700 leading-relaxed font-sans space-y-4 whitespace-pre-wrap">
                  {generatedReport}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 space-y-3 text-center">
                  <BookOpen size={40} className="text-slate-300" />
                  <div className="space-y-1">
                    <p className="text-xs font-extrabold text-slate-700">Draf Laporan Belum Disusun</p>
                    <p className="text-[11px] text-slate-400 max-w-md">Klik tombol di bawah untuk menyusun draf dokumen laporan PKL lengkap, rapi, dan sesuai dengan standar tata bahasa formal di industri.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Actions button group bar */}
            <div className="flex gap-2.5 pt-2 border-t">
              <button
                type="button"
                disabled={reportGenLoading}
                onClick={handleGenerateAIReport}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-305 text-white font-extrabold py-2 px-3 rounded-lg text-xs transition flex items-center justify-center gap-1.5"
              >
                <Sparkles size={14} />
                <span>{generatedReport ? 'Susun Ulang Laporan' : '⚡ Susun Laporan Akhir Sekarang'}</span>
              </button>

              {generatedReport && (
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([generatedReport], { type: 'text/markdown;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.setAttribute("download", `Laporan_Akhir_PKL_${user.nama.replace(/\s+/g, '_')}.md`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    triggerPageAlert("File Rencana Laporan (.md) berhasil diunduh ke perangkat Anda!");
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg text-xs transition flex items-center gap-1"
                >
                  <Download size={13} />
                  <span>Download File Markdown (.md)</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowReportGenerator(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2 px-4 rounded-lg text-xs transition"
              >
                Keluar
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
