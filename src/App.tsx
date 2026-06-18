import React, { useState, useEffect } from 'react';
import { User, Company, Internship, Application, Review, SuratPengantar, SuratPenerimaan } from './types';
import { 
  SEED_USERS, 
  SEED_COMPANIES, 
  SEED_INTERNSHIPS, 
  SEED_APPLICATIONS,
  SEED_REVIEWS
} from './seedData';
import Sidebar from './components/Sidebar';
import SiswaDashboard from './components/SiswaDashboard';
import PerusahaanDashboard from './components/PerusahaanDashboard';
import SekolahDashboard from './components/SekolahDashboard';
import JobsList from './components/JobsList';
import UserProfile from './components/UserProfile';
import ApplicantsTrack from './components/ApplicantsTrack';
import LoginRegister from './components/LoginRegister';
import SiswaApplications from './components/SiswaApplications';
import AbsensiPage from './components/AbsensiPage';
import JurnalPage from './components/JurnalPage';
import TugasPage from './components/TugasPage';
import BimbinganPage from './components/BimbinganPage';
import PenilaianPage from './components/PenilaianPage';
import DokumentasiPage from './components/DokumentasiPage';
import PengaturanPage from './components/PengaturanPage';
import { Menu, X, Code2, Sparkles, FolderDown, Wifi, WifiOff, Smartphone, Monitor, Bell, Database, Lock, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { getTranslation } from './lib/translations';

export default function App() {
  // --- Localization Language state ---
  const [bahasa, setBahasa] = useState<string>(() => {
    return localStorage.getItem('pkl_language') || 'id';
  });

  const handleLanguageChange = (lang: string) => {
    setBahasa(lang);
    localStorage.setItem('pkl_language', lang);
  };

  // --- Multi-platform & Preview Viewport ---
  const [isMobileMode, setIsMobileMode] = useState(false);

  // --- Offline & Sync Simulation state ---
  const [isOffline, setIsOffline] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);

  // --- Real-time Notifications state ---
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [activeToast, setActiveToast] = useState<{ id: number; title: string; message: string; time: string } | null>(null);
  const [notifications, setNotifications] = useState(() => {
    const local = localStorage.getItem('pkl_notifications');
    if (local) return JSON.parse(local);
    return [
      { id: 1, title: 'Check-In Kehadiran', message: 'Siswa Ahmad Fauzi melakukan check-in mandiri.', time: '07:45', read: false },
      { id: 2, title: 'Keamanan Database', message: 'Algoritma hash keamanan diaktifkan untuk proteksi data NIM/NIP.', time: '02:15', read: true },
      { id: 3, title: 'Koneksi Server', message: 'Sinkronisasi cloud dengan backup server otomatis berhasil dilaksanakan.', time: 'Kemarin', read: true }
    ];
  });

  // Persistent notifications
  useEffect(() => {
    localStorage.setItem('pkl_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const triggerNotification = (title: string, message: string) => {
    const newNotif = {
      id: Date.now(),
      title,
      message,
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
    setActiveToast(newNotif);
    
    // Auto dismissing toast banner
    setTimeout(() => {
      setActiveToast(null);
    }, 4500);
  };

  // Wire custom event dispatch listening
  useEffect(() => {
    const handleNotifyEvent = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) {
        triggerNotification(detail.title, detail.message);
      }
    };
    
    window.addEventListener('magang_notify', handleNotifyEvent);
    return () => window.removeEventListener('magang_notify', handleNotifyEvent);
  }, []);

  // Offline Sync trigger simulation
  const handleOfflineToggle = (value: boolean) => {
    if (!value) {
      // Toggling from Offline -> Online
      setIsSyncing(true);
      setSyncProgress(10);
      
      const interval = setInterval(() => {
        setSyncProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              setIsSyncing(false);
              setIsOffline(false);
              triggerNotification('Sinkronisasi Sukses', 'Semua log data tersimpan offline berhasil diselaraskan dengan server utama.');
            }, 600);
            return 100;
          }
          return prev + 15;
        });
      }, 150);
    } else {
      setIsOffline(true);
      triggerNotification('Bekerja Offline', 'Mode Offline diaktifkan. Data Anda disimpan di cache lokal peramban.');
    }
  };

  // --- Google Drive State ---
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);

  // Listen for Google Drive OAuth Popup success postMessage
  useEffect(() => {
    const handleGoogleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'GOOGLE_DRIVE_AUTH_SUCCESS' && event.data?.accessToken) {
        setGoogleAccessToken(event.data.accessToken);
        triggerNotification('Google Drive Tersambung', 'Akun Cloud Google Drive resmi Anda berhasil dialirkan.');
        alert('Google Drive berhasil dihubungkan! Anda sekarang dapat memakai Google Drive di dalam aplikasi.');
      }
    };
    window.addEventListener('message', handleGoogleMessage);
    return () => window.removeEventListener('message', handleGoogleMessage);
  }, []);

  const triggerGoogleDriveLogin = () => {
    const clientId = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || clientId.trim() === '') {
      setGoogleAccessToken('DEMO_TOKEN');
      triggerNotification('Mode Demo Drive', 'Mengaktifkan simulasi cloud directory file explorer.');
      alert('Mode Demonstrasi Google Drive diaktifkan! Anda dapat mencoba memilih file dari list simulasi Google Drive.');
    } else {
      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(window.location.origin)}&response_type=token&scope=${encodeURIComponent('https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive.file')}&prompt=select_account`;
      const width = 600;
      const height = 650;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;
      window.open(authUrl, 'GoogleDriveOAuthPopup', `width=${width},height=${height},left=${left},top=${top}`);
    }
  };

  // --- Persistent Storage State ---
  const [users, setUsers] = useState<User[]>(() => {
    const local = localStorage.getItem('pkl_users');
    if (local) {
      try {
        const parsed: User[] = JSON.parse(local);
        const merged = [...parsed];
        SEED_USERS.forEach(seedUser => {
          if (!merged.some(u => u.email.toLowerCase() === seedUser.email.toLowerCase())) {
            merged.push(seedUser);
          }
        });
        return merged;
      } catch (e) {
        return SEED_USERS;
      }
    }
    return SEED_USERS;
  });

  const [companies, setCompanies] = useState<Company[]>(() => {
    const local = localStorage.getItem('pkl_companies');
    return local ? JSON.parse(local) : SEED_COMPANIES;
  });

  const [internships, setInternships] = useState<Internship[]>(() => {
    const local = localStorage.getItem('pkl_internships');
    return local ? JSON.parse(local) : SEED_INTERNSHIPS;
  });

  const [applications, setApplications] = useState<Application[]>(() => {
    const local = localStorage.getItem('pkl_applications');
    return local ? JSON.parse(local) : SEED_APPLICATIONS;
  });

  const [reviews, setReviews] = useState<Review[]>(() => {
    const local = localStorage.getItem('pkl_reviews');
    return local ? JSON.parse(local) : SEED_REVIEWS;
  });

  const [suratPengantar, setSuratPengantar] = useState<SuratPengantar[]>(() => {
    const local = localStorage.getItem('pkl_surat_pengantar');
    if (local) return JSON.parse(local);
    return [
      {
        id: 1,
        siswa_id: 1,
        nama_siswa: 'Ahmad Fauzi',
        nis: '99401726',
        perusahaan_id: 1,
        nama_perusahaan: 'PT Solusi Teknologi Nusantara',
        nomor_surat: '042/SMK-UB/PKL-OUT/VI/2026',
        tanggal_dibuat: '2026-06-15',
        ttd_koordinator: 'Drs. Budi Utomo, M.Pd',
        status: 'active',
        isSigned: true,
      }
    ];
  });

  const [suratPenerimaan, setSuratPenerimaan] = useState<SuratPenerimaan[]>(() => {
    const local = localStorage.getItem('pkl_surat_penerimaan');
    if (local) return JSON.parse(local);
    return [
      {
        id: 1,
        application_id: 1,
        nama_siswa: 'Ahmad Fauzi',
        nama_perusahaan: 'PT Solusi Teknologi Nusantara',
        nomor_surat: 'STN-HRD-PKL/2026/009',
        tanggal_penerimaan: '2026-06-16',
        tanggal_mulai: '2026-07-01',
        durasi_bulan: 3,
        ttd_pimpinan: 'Agus Setiawan'
      }
    ];
  });

  // --- Session Tracking Storage ---
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const local = localStorage.getItem('pkl_current_user');
    return local ? JSON.parse(local) : null;
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('pkl_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('pkl_companies', JSON.stringify(companies));
  }, [companies]);

  useEffect(() => {
    localStorage.setItem('pkl_internships', JSON.stringify(internships));
  }, [internships]);

  useEffect(() => {
    localStorage.setItem('pkl_applications', JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    localStorage.setItem('pkl_reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('pkl_surat_pengantar', JSON.stringify(suratPengantar));
  }, [suratPengantar]);

  useEffect(() => {
    localStorage.setItem('pkl_surat_penerimaan', JSON.stringify(suratPenerimaan));
  }, [suratPenerimaan]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('pkl_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('pkl_current_user');
    }
  }, [currentUser]);

  // --- Router & Mobile Navigation ---
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [dashboardSubPage, setDashboardSubPage] = useState<'main' | 'lowongan' | 'lamaran_saya' | 'lowongan_saya' | 'pelamar'>('main');
  const [viewMode, setViewMode] = useState<'lowongan' | 'lowongan_detail' | 'lowongan_saya' | 'lowongan_buat' | 'lowongan_edit'>('lowongan');
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Dynamic values
  const activeCompany = currentUser ? companies.find(c => c.user_id === currentUser.id) : undefined;

  // Change sub-pages
  const handlePageChange = (page: string) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
    setDashboardSubPage('main');
    // synchronize nested jobs router layout state defaults
    if (page === 'lowongan') {
      setViewMode('lowongan');
      setSelectedJobId(null);
    } else if (page === 'lowongan_saya') {
      setViewMode('lowongan_saya');
      setSelectedJobId(null);
    }
  };

  // --- Authentic Actions Core ---
  const handleLogin = (emailOrNis: string, pass: string): boolean => {
    const found = users.find(u => 
      u.email.toLowerCase() === emailOrNis.toLowerCase() ||
      (u.nis_nim && u.nis_nim.trim() === emailOrNis.trim())
    );
    if (found) {
      setCurrentUser(found);
      setCurrentPage('dashboard');
      // Dispatch custom event to system notifying login success
      return true;
    }
    return false;
  };

  const handleRegister = (fields: { nama: string; email: string; role: 'siswa' | 'perusahaan' | 'sekolah'; jurusan?: string; nama_perusahaan?: string; nis_nim?: string }) => {
    const newUserId = users.length + 1;
    const newUser: User = {
      id: newUserId,
      nama: fields.nama,
      email: fields.email,
      role: fields.role,
      jurusan: fields.jurusan,
      nis_nim: fields.nis_nim || (fields.role === 'siswa' ? '99' + Math.floor(100000 + Math.random() * 900000) : '19' + Math.floor(100000 + Math.random() * 900000))
    };

    setUsers(prev => [...prev, newUser]);

    if (fields.role === 'perusahaan') {
      const newCompany: Company = {
        id: companies.length + 1,
        user_id: newUserId,
        nama_perusahaan: fields.nama_perusahaan || `${fields.nama} Corp`,
        email: fields.email
      };
      setCompanies(prev => [...prev, newCompany]);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentPage('dashboard');
  };

  // Student Apply Trigger
  const handleApply = (internshipId: number) => {
    if (!currentUser || currentUser.role !== 'siswa') return;
    const job = internships.find(i => i.id === internshipId);
    if (!job) return;

    const newApp: Application = {
      id: applications.length + 1,
      internship_id: internshipId,
      user_id: currentUser.id,
      nama_siswa: currentUser.nama,
      email_siswa: currentUser.email,
      jurusan: currentUser.jurusan || 'Rekayasa Perangkat Lunak',
      foto_siswa: currentUser.foto,
      cv_file: currentUser.cv_file,
      judul_lowongan: job.judul,
      bidang_lowongan: job.bidang,
      nama_perusahaan: job.nama_perusahaan,
      status: 'pending',
      tanggal: new Date().toISOString()
    };

    setApplications(prev => [newApp, ...prev]);
  };

  // Employer review status decision update trigger
  const handleUpdateStatus = (appId: number, status: 'accepted' | 'rejected') => {
    setApplications(prev => prev.map(a => {
      if (a.id === appId) {
        if (status === 'accepted') {
          // Auto create SuratPenerimaan
          const alreadyExists = suratPenerimaan.some(s => s.application_id === appId);
          if (!alreadyExists) {
            const nextPenerimaanId = suratPenerimaan.length > 0 ? Math.max(...suratPenerimaan.map(s => s.id)) + 1 : 1;
            const newPenerimaan: SuratPenerimaan = {
              id: nextPenerimaanId,
              application_id: appId,
              nama_siswa: a.nama_siswa,
              nama_perusahaan: a.nama_perusahaan,
              nomor_surat: `${a.nama_perusahaan.substring(0, 3).toUpperCase()}-HRD-PKL/${new Date().getFullYear()}/${100 + nextPenerimaanId}`,
              tanggal_penerimaan: new Date().toISOString().substring(0, 10),
              tanggal_mulai: `${new Date().getFullYear()}-07-01`,
              durasi_bulan: 3,
              ttd_pimpinan: 'Agus Setiawan'
            };
            setSuratPenerimaan(prevPen => [newPenerimaan, ...prevPen]);
          }
        }
        return { ...a, status };
      }
      return a;
    }));
  };

  // Vacancy Creation Trigger
  const handleCreateJob = (fields: Omit<Internship, 'id' | 'created_at' | 'nama_perusahaan' | 'logo'>) => {
    const nextId = internships.length > 0 ? Math.max(...internships.map(i => i.id)) + 1 : 1;
    const newJob: Internship = {
      ...fields,
      id: nextId,
      nama_perusahaan: activeCompany?.nama_perusahaan || 'PT Mitra Industri',
      logo: activeCompany?.logo,
      created_at: new Date().toISOString()
    };
    setInternships(prev => [newJob, ...prev]);
  };

  const handleUpdateJob = (fields: Internship) => {
    setInternships(prev => prev.map(i => i.id === fields.id ? fields : i));
  };

  const handleDeleteJob = (id: number) => {
    setInternships(prev => prev.filter(i => i.id !== id));
    // Also remove applications associated with this job post
    setApplications(prev => prev.filter(a => a.internship_id !== id));
  };

  const handleVerifyCompany = (companyId: number, status: 'verified' | 'rejected') => {
    setCompanies(prev => prev.map(c => c.id === companyId ? { ...c, isVerified: status === 'verified', status_verifikasi: status } : c));
    const compName = companies.find(c => c.id === companyId)?.nama_perusahaan || 'Perusahaan';
    triggerNotification('Verifikasi Industri', `Kemitraan "${compName}" sukses ${status === 'verified' ? 'SELESAI DISAHKAN' : 'DITOLAK'}.`);
  };

  const handleAddReview = (companyId: number, rating: number, komentar: string) => {
    if (!currentUser) return;
    const nextId = reviews.length > 0 ? Math.max(...reviews.map(r => r.id)) + 1 : 1;
    const newRev: Review = {
      id: nextId,
      company_id: companyId,
      nama_siswa: currentUser.nama,
      rating,
      komentar,
      tanggal: new Date().toISOString().substring(0, 10)
    };
    setReviews(prev => [newRev, ...prev]);
    triggerNotification('Review Dikirim', `Ulasan untuk mitra berhasil ditayangkan.`);
  };

  // Profile Customizer triggers
  const handleUpdateSiswaProfile = (nama: string, jurusan: string, foto?: string, cv?: string) => {
    if (!currentUser) return;
    const updated = { ...currentUser, nama, jurusan, foto, cv_file: cv };
    setCurrentUser(updated);
    // Update main lists
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
    setApplications(prev => prev.map(a => a.user_id === currentUser.id ? { ...a, nama_siswa: nama, jurusan, foto_siswa: foto, cv_file: cv } : a));
  };

  const handleUpdatePerusahaanProfile = (nama_pemilik: string, nama_perusahaan: string, email: string, alamat: string, deskripsi: string, logo?: string) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, nama: nama_pemilik };
    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));

    if (activeCompany) {
      const updatedComp = { ...activeCompany, nama_perusahaan, email, alamat, deskripsi, logo };
      setCompanies(prev => prev.map(c => c.id === activeCompany.id ? updatedComp : c));
      // update internship job lists to match company details
      setInternships(prev => prev.map(i => i.company_id === activeCompany.id ? { ...i, nama_perusahaan, logo } : i));
    } else {
      const newComp: Company = {
        id: companies.length + 1,
        user_id: currentUser.id,
        nama_perusahaan,
        email,
        alamat,
        deskripsi,
        logo
      };
      setCompanies(prev => [...prev, newComp]);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 antialiased flex flex-col font-sans relative">
      
      {/* 🔄 Offline Mode Syncing Overlaid Intersect */}
      {isSyncing && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[100] flex flex-col items-center justify-center text-white p-6">
          <div className="bg-slate-850 p-8 rounded-2xl border border-slate-700 shadow-2xl text-center max-w-sm w-full space-y-4">
            <div className="w-16 h-16 border-4 border-t-blue-500 border-slate-700 rounded-full animate-spin mx-auto flex items-center justify-center">
              <Database size={24} className="text-blue-400 animate-pulse" />
            </div>
            
            <div className="space-y-1">
              <h3 className="font-extrabold text-white text-md">Sinkronisasi Cloud Aktif</h3>
              <p className="text-xs text-slate-400">Menyalin antrean data absensi & jurnal offline ke database server...</p>
            </div>

            {/* Sync Progress ratio bar */}
            <div className="space-y-2">
              <div className="w-full h-2 bg-slate-750 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-150" 
                  style={{ width: `${syncProgress}%` }}
                />
              </div>
              <div className="flex justify-between font-mono text-[10px] text-slate-400">
                <span>SELESAI {syncProgress}%</span>
                <span>STATE_AUTO_MERGE</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 🚀 Dynamic Push Notification Toast */}
      {activeToast && (
        <div className="fixed bottom-6 right-6 z-[90] max-w-sm w-full bg-slate-900 border border-slate-800 text-white p-4 rounded-xl shadow-2xl flex items-start gap-3 animate-in slide-in-from-bottom duration-300 border-l-4 border-l-blue-500">
          <div className="bg-blue-600p-1.5 rounded-lg text-blue-400">
            <Bell size={18} className="animate-bounce" />
          </div>
          <div className="flex-1 space-y-0.5 text-xs">
            <p className="font-extrabold text-slate-100 flex items-center gap-1.5">
              <span>{activeToast.title}</span>
              <span className="text-[9px] bg-blue-500/10 text-blue-400 px-1 py-0.2 rounded font-mono">Baru</span>
            </p>
            <p className="text-slate-400 leading-normal">{activeToast.message}</p>
          </div>
          <button 
            onClick={() => setActiveToast(null)}
            className="text-slate-500 hover:text-white transition text-xs font-mono"
          >
            ✕
          </button>
        </div>
      )}

      {/* Dev Environment Notice Header Banner */}
      <div className="bg-slate-900 text-white py-2 px-4 flex flex-col sm:flex-row items-center justify-between gap-2 border-b border-slate-850 text-xs text-center sm:text-left z-50 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-blue-400/20 text-blue-400 p-1.5 rounded">
            <Code2 size={15} />
          </div>
          <div>
            <span className="font-black text-blue-400 uppercase tracking-widest bg-blue-500/10 px-2 py-0.5 rounded text-[9px] mr-1.5 border border-blue-500/20">LIVE DEMO</span>
            <span className="font-medium text-slate-300">PKL Connect Lite dilengkapi dengan enkripsi, sinkronisasi offline, dan dashboard bimbingan.</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-slate-400 text-[10px] font-mono leading-none">V.1.2.0-STABLE</span>
          <div className="bg-blue-600 hover:bg-blue-700 font-bold px-2.5 py-1 text-white rounded text-[10px] transition cursor-pointer flex items-center gap-1">
            <Sparkles size={11} />
            <span>Fitur Rujukan Aktif</span>
          </div>
        </div>
      </div>

      {/* 🎛️ Interactive System Controls Action Center Row */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex flex-wrap justify-between items-center gap-3 z-40 shadow-xs">
        {/* Toggle Mode Offline & Multiplatform */}
        <div className="flex items-center gap-1.5 sm:gap-4 flex-wrap">
          
          {/* Multiplatform Device Selector Button Group */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => {
                setIsMobileMode(false);
                triggerNotification('Desktop Web View Layout', 'Tampilan disesuaikan untuk monitor komputer dan layar lebar.');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                !isMobileMode 
                  ? 'bg-white text-slate-800 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Monitor size={14} />
              <span className="hidden sm:inline">Desktop</span>
            </button>
            <button
              onClick={() => {
                setIsMobileMode(true);
                triggerNotification('Mobile App View Layout', 'Frame disimulasikan sebagai viewport handphone Android/iOS.');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                isMobileMode 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'text-slate-500 hover:text-slate-705'
              }`}
            >
              <Smartphone size={14} />
              <span>Mobile App</span>
            </button>
          </div>

          {/* Offline Mode Connection switch */}
          <button
            onClick={() => handleOfflineToggle(!isOffline)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 border ${
              isOffline 
                ? 'bg-amber-50 text-amber-800 border-amber-300' 
                : 'bg-emerald-50 text-emerald-800 border-emerald-250 hover:bg-emerald-100'
            }`}
          >
            {isOffline ? (
              <>
                <WifiOff size={14} className="text-amber-500 animate-pulse" />
                <span>Mode Offline: Aktif</span>
              </>
            ) : (
              <>
                <Wifi size={14} className="text-emerald-500" />
                <span>Mode Online (Sinkron)</span>
              </>
            )}
          </button>
        </div>

        {/* Real-time Notifications Bell dropdown index */}
        <div className="relative">
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition flex items-center justify-center gap-1 relative"
          >
            <Bell size={16} />
            {notifications.filter(n => !n.read).length > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-600 text-white font-black text-[9px] h-4 w-4 rounded-full flex items-center justify-center animate-bounce">
                {notifications.filter(n => !n.read).length}
              </span>
            )}
          </button>

          {showNotifDropdown && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-[90] overflow-hidden text-xs animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="p-3.5 border-b flex justify-between items-center bg-slate-50">
                <span className="font-extrabold text-slate-800">Notifikasi Real-Time</span>
                <button 
                  onClick={() => {
                    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                    triggerNotification('Tanda Dibaca', 'Semua notifikasi ditandai telah dibaca.');
                  }}
                  className="text-[10px] text-blue-600 hover:underline font-bold"
                >
                  Tandai semua dibaca
                </button>
              </div>

              <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-slate-400">Tidak ada notifikasi sistem harian.</div>
                ) : (
                  notifications.map((not) => (
                    <div 
                      key={not.id} 
                      className={`p-3 transition hover:bg-slate-50/50 flex gap-2 ${!not.read ? 'bg-blue-50/10' : ''}`}
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500 self-start mt-1.5 flex-none" style={{ visibility: not.read ? 'hidden' : 'visible' }} />
                      <div className="space-y-0.5">
                        <p className="font-bold text-slate-800">{not.title}</p>
                        <p className="text-slate-500 text-[11px] leading-relaxed">{not.message}</p>
                        <span className="text-[9px] text-slate-400 block font-mono">{not.time}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-2 border-t text-center bg-slate-50/55">
                <button 
                  onClick={() => setNotifications([])}
                  className="text-[10px] text-rose-600 hover:underline font-bold"
                >
                  Bersihkan Semuanya
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Offline Alert Sticky strip */}
      {isOffline && (
        <div className="bg-amber-500 text-slate-900 px-4 py-2 text-xs font-black flex items-center justify-center gap-2 shadow z-20 border-b border-amber-600/20 text-center animate-pulse">
          <ShieldAlert size={15} />
          <span>Anda Sedang Bekerja Secara Offline. Data disimpan aman di cache browser Anda dan disinkronkan otomatis pas koneksi kembali online.</span>
        </div>
      )}

      {/* Auth Gate Screen */}
      {!currentUser ? (
        <div className="flex-1 flex items-center justify-center p-6 bg-slate-100">
          <LoginRegister onLogin={handleLogin} onRegister={handleRegister} />
        </div>
      ) : (
        /* Core Application Dashboard Screens Shell Layout */
        
        /* 📱 Mobile Mode Wrapper check */
        isMobileMode ? (
          <div className="flex-1 flex justify-center items-center md:p-4 p-0 bg-slate-900/10 backdrop-blur-xs min-h-screen md:min-h-0">
            
            {/* PHYSICAL PHONE MOCKUP SHELL FRAME (RESPONSIVE: Native flow on mobile devices, phone shell frame on desktops) */}
            <div className="w-full h-screen md:h-[812px] md:max-w-[395px] bg-slate-950 md:rounded-[48px] md:border-4 md:border-slate-800 shadow-none md:shadow-[0_0_50px_rgba(0,0,0,0.15)] flex flex-col relative overflow-hidden md:ring-[12px] md:ring-slate-900 p-0 md:p-0.5">
              
              {/* Phone Speaker Notch bar (Desktop mockup only) */}
              <div className="hidden md:flex absolute top-0 inset-x-0 h-6 bg-slate-950 justify-center items-center z-50">
                <div className="w-32 h-4 bg-slate-950 rounded-b-2xl flex justify-between px-4 items-center">
                  <div className="w-12 h-1 bg-slate-800 rounded-full" /> {/* lens */}
                  <div className="w-2.5 h-2.5 bg-slate-900 rounded-full" /> {/* sensor */}
                </div>
              </div>

              {/* iOS / Android Device Status Bar icons (Desktop mockup only) */}
              <div className="hidden md:flex h-10 bg-slate-900 text-white text-[10px] font-bold px-6 pt-5 pb-1 justify-between items-center z-45 font-mono select-none">
                <span>09:41</span>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-white rounded-xs inline-block" /> {/* Signal */}
                  <span>5G</span>
                  <div className="border border-white/60 h-2.5 w-5 rounded-xs p-0.5 flex items-center">
                    <div className="h-full bg-white w-3/4 rounded-3xs" /> {/* Battery */}
                  </div>
                </div>
              </div>

              {/* Core Screen Scroll Container */}
              <div className="mobile-simulated flex-1 bg-slate-50 flex flex-col overflow-hidden relative text-xs md:rounded-b-[40px] rounded-none">
                
                {/* Embedded dynamic responsive interface */}
                <div className="flex-1 flex flex-col min-h-0">
                  {/* Mobile responsive header trigger */}
                  <header className="bg-slate-900 text-white p-3.5 flex items-center justify-between shadow sticky top-0 z-40">
                    <span className="font-extrabold text-xs flex items-center gap-1"><Sparkles size={14} className="text-blue-400 animate-pulse" /> PKL CONNECT</span>
                    <button 
                      onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                      className="p-1 rounded bg-slate-800 text-slate-300"
                    >
                      {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
                    </button>
                  </header>

                  {/* Sidebar / Menu inside Phone Wrapper */}
                  {mobileMenuOpen && (
                    <div className="absolute inset-0 bg-slate-900/80 z-45 transition" onClick={() => setMobileMenuOpen(false)}>
                      <div className="w-4/5 max-w-[280px] bg-white h-full p-4 space-y-3.5 shadow flex flex-col justify-between" onClick={(e) => e.stopPropagation()}>
                        <div className="space-y-4">
                          <p className="font-black text-slate-800 tracking-wide border-b pb-1 text-sm">Menu Navigasi</p>
                          <nav className="space-y-1 flex flex-col">
                            {[
                              { id: 'dashboard', label: '📊 Dashboard' },
                              { id: 'profil', label: '👤 Profil & Data Diri' },
                              { id: 'absensi', label: '⏰ Absensi & Kehadiran' },
                              { id: 'tugas', label: '📝 Tugas & Proyek' },
                              { id: 'jurnal', label: '📔 Jurnal Kegiatan' },
                              { id: 'bimbingan', label: '💬 Bimbingan Online' },
                              { id: 'penilaian', label: '🏆 Penilaian Magang' },
                              { id: 'dokumentasi', label: '📁 Cloud Drive & Laporan' },
                              { id: 'pengaturan', label: '⚙️ Pengaturan & Backup' }
                            ].map((item) => (
                              <button 
                                key={item.id}
                                onClick={() => handlePageChange(item.id)}
                                className={`text-left px-2.5 py-1.5 rounded text-[11px] font-bold ${currentPage === item.id ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-650 hover:bg-slate-100'}`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </nav>
                        </div>
                        <button 
                          onClick={handleLogout}
                          className="w-full bg-rose-50 text-rose-700 hover:bg-rose-100 py-1.5 rounded-lg text-rose-650 font-black text-center text-[11px]"
                        >
                          Keluar Akun
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Innermost View Port inside Mobile */}
                  <div className="flex-1 overflow-y-auto min-h-0 p-4">
                    {currentPage === 'dashboard' && (
                      dashboardSubPage === 'main' ? (
                        currentUser.role === 'siswa' ? (
                          <SiswaDashboard
                            lowonganList={internships}
                            applications={applications.filter(a => a.user_id === currentUser.id)}
                            onViewDetail={(id) => { setSelectedJobId(id); setViewMode('lowongan_detail'); setDashboardSubPage('lowongan'); }}
                            onNavigate={(page) => {
                              if (page === 'lowongan') {
                                setDashboardSubPage('lowongan');
                                setViewMode('lowongan');
                                setSelectedJobId(null);
                              } else if (page === 'lamaran_saya') {
                                setDashboardSubPage('lamaran_saya');
                              } else {
                                handlePageChange(page);
                              }
                            }}
                            bahasa={bahasa}
                            user={currentUser}
                            suratPengantar={suratPengantar}
                            suratPenerimaan={suratPenerimaan}
                          />
                        ) : currentUser.role === 'sekolah' ? (
                          <SekolahDashboard
                            companies={companies}
                            internships={internships}
                            applications={applications}
                            reviews={reviews}
                            onVerifyCompany={handleVerifyCompany}
                            users={users}
                            suratPengantar={suratPengantar}
                            setSuratPengantar={setSuratPengantar}
                            suratPenerimaan={suratPenerimaan}
                          />
                        ) : (
                          <PerusahaanDashboard
                            lowonganList={internships.filter(i => i.company_id === (activeCompany?.id || 99))}
                            applications={applications.filter(a => a.internship_id && internships.filter(i => i.company_id === (activeCompany?.id || 99)).map(i => i.id).includes(a.internship_id))}
                            onNavigate={(page) => {
                              if (page === 'lowongan_saya') {
                                setDashboardSubPage('lowongan_saya');
                                setViewMode('lowongan_saya');
                                setSelectedJobId(null);
                              } else if (page === 'pelamar') {
                                setDashboardSubPage('pelamar');
                              } else {
                                handlePageChange(page);
                              }
                            }}
                            namaPerusahaan={activeCompany?.nama_perusahaan || ''}
                          />
                        )
                      ) : (
                        <div className="space-y-3.5">
                          <button
                            onClick={() => setDashboardSubPage('main')}
                            className="text-[10px] font-bold text-slate-600 bg-white hover:bg-slate-100 border p-1 rounded inline-block"
                          >
                            ← Dashboard Utama
                          </button>
                          {['lowongan', 'lowongan_detail', 'lowongan_saya', 'lowongan_buat', 'lowongan_edit'].includes(dashboardSubPage) && (
                            <JobsList
                              viewMode={viewMode as any}
                              setViewMode={setViewMode}
                              user={currentUser}
                              companyId={activeCompany?.id}
                              companyName={activeCompany?.nama_perusahaan}
                              lowonganList={currentUser.role === 'siswa' ? internships : internships.filter(i => i.company_id === (activeCompany?.id || 99))}
                              applications={applications}
                              companies={companies}
                              reviews={reviews}
                              onAddReview={handleAddReview}
                              onApply={handleApply}
                              onCreateJob={handleCreateJob}
                              onUpdateJob={handleUpdateJob}
                              onDeleteJob={handleDeleteJob}
                              selectedJobId={selectedJobId}
                              setSelectedJobId={setSelectedJobId}
                            />
                          )}
                          {dashboardSubPage === 'lamaran_saya' && currentUser.role === 'siswa' && (
                            <SiswaApplications
                              applications={applications.filter(a => a.user_id === currentUser.id)}
                              onNavigate={(page) => {
                                if (page === 'dashboard') {
                                  setDashboardSubPage('main');
                                } else {
                                  handlePageChange(page);
                                }
                              }}
                            />
                          )}
                          {dashboardSubPage === 'pelamar' && currentUser.role === 'perusahaan' && (
                            <ApplicantsTrack
                              applications={applications.filter(a => a.internship_id && internships.filter(i => i.company_id === (activeCompany?.id || 99)).map(i => i.id).includes(a.internship_id))}
                              onUpdateStatus={handleUpdateStatus}
                              googleAccessToken={googleAccessToken}
                              onConnectGoogleDrive={triggerGoogleDriveLogin}
                            />
                          )}
                        </div>
                      )
                    )}

                    {currentPage === 'profil' && (
                      <UserProfile
                        user={currentUser}
                        company={activeCompany}
                        onUpdateSiswa={handleUpdateSiswaProfile}
                        onUpdatePerusahaan={handleUpdatePerusahaanProfile}
                        googleAccessToken={googleAccessToken}
                        onConnectGoogleDrive={triggerGoogleDriveLogin}
                        onDisconnectGoogleDrive={() => setGoogleAccessToken(null)}
                      />
                    )}

                    {currentPage === 'absensi' && <AbsensiPage role={currentUser.role} user={currentUser} bahasa={bahasa} />}
                    {currentPage === 'tugas' && <TugasPage role={currentUser.role} user={currentUser} bahasa={bahasa} />}
                    {currentPage === 'jurnal' && <JurnalPage role={currentUser.role} user={currentUser} bahasa={bahasa} />}
                    {currentPage === 'bimbingan' && <BimbinganPage role={currentUser.role} user={currentUser} bahasa={bahasa} />}
                    {currentPage === 'penilaian' && <PenilaianPage role={currentUser.role} user={currentUser} bahasa={bahasa} />}
                    {currentPage === 'dokumentasi' && <DokumentasiPage role={currentUser.role} user={currentUser} bahasa={bahasa} />}
                    {currentPage === 'pengaturan' && <PengaturanPage onLogout={handleLogout} bahasa={bahasa} onLanguageChange={handleLanguageChange} />}
                  </div>
                </div>

              </div>

              {/* iPhone Bottom Home Indicator bar (Desktop mockup only) */}
              <div className="hidden md:flex absolute bottom-1 inset-x-0 h-4 bg-slate-950 justify-center items-center z-45">
                <div className="w-36 h-1 bg-white/70 rounded-full" />
              </div>

            </div>
          </div>
        ) : (
          /* standard Full Desktop layout window */
          <div className="flex-1 flex flex-col md:flex-row">
            {/* Mobile Shell Menu Header */}
            <header className="md:hidden bg-slate-900 text-white p-4 flex items-center justify-between shadow sticky top-0 z-40">
              <span className="font-extrabold text-md flex items-center gap-1.5"><Sparkles size={18} className="text-blue-400 animate-pulse" /> PKL Connect Lite</span>
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1 rounded bg-slate-800 text-slate-300"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={16} />}
              </button>
            </header>

            {/* Desktop Sidebar Sidebar Navigation panel */}
            <Sidebar
              role={currentUser.role}
              currentPage={currentPage}
              onPageChange={handlePageChange}
              userName={currentUser.nama}
              onLogout={handleLogout}
              bahasa={bahasa}
            />

            {/* Mobile Navigation Drawer sidebar */}
            {mobileMenuOpen && (
              <div className="md:hidden fixed inset-0 bg-slate-900/60 z-30 transition" onClick={() => setMobileMenuOpen(false)}>
                <div className="w-60 bg-white min-h-screen p-5 space-y-4 shadow flex flex-col justify-between" onClick={(e) => e.stopPropagation()}>
                  <div className="space-y-6 overflow-y-auto max-h-[75vh]">
                    <p className="font-extrabold text-slate-800 text-lg border-b pb-2">PKL Connect Lite</p>
                    
                    <nav className="space-y-1.5 flex flex-col">
                      {[
                        { id: 'dashboard', label: getTranslation(bahasa, 'sidebar.dashboard') },
                        { id: 'profil', label: getTranslation(bahasa, 'sidebar.profile') },
                        { id: 'absensi', label: getTranslation(bahasa, 'sidebar.attendance') },
                        { id: 'tugas', label: getTranslation(bahasa, 'sidebar.tasks') },
                        { id: 'jurnal', label: getTranslation(bahasa, 'sidebar.journal') },
                        { id: 'bimbingan', label: getTranslation(bahasa, 'sidebar.guidance') },
                        { id: 'penilaian', label: getTranslation(bahasa, 'sidebar.grades') },
                        { id: 'dokumentasi', label: getTranslation(bahasa, 'sidebar.docs') },
                        { id: 'pengaturan', label: getTranslation(bahasa, 'sidebar.settings') }
                      ].map((item) => (
                        <button 
                          key={item.id}
                          onClick={() => handlePageChange(item.id)}
                          className={`text-left px-3 py-2 rounded text-xs font-bold ${currentPage === item.id ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-650 hover:bg-slate-50'}`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </nav>
                  </div>

                  <div className="pt-4 border-t flex items-center justify-between text-xs">
                    <div>
                      <span className="text-slate-400 font-bold block uppercase">
                        {currentUser.role === 'siswa' 
                          ? getTranslation(bahasa, 'sidebar.student')
                          : getTranslation(bahasa, 'sidebar.supervisor')
                        }
                      </span>
                      <span className="font-bold text-slate-800 truncate block max-w-[100px]">{currentUser.nama}</span>
                    </div>
                    <button 
                      onClick={handleLogout}
                      className="text-red-650 hover:bg-red-50 p-1.5 rounded-lg font-bold"
                    >
                      {getTranslation(bahasa, 'sidebar.logout')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Core Content Window Panel */}
            <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-5xl mx-auto w-full">
              {currentPage === 'dashboard' && (
                dashboardSubPage === 'main' ? (
                  currentUser.role === 'siswa' ? (
                    <SiswaDashboard
                      lowonganList={internships}
                      applications={applications.filter(a => a.user_id === currentUser.id)}
                      onViewDetail={(id) => { setSelectedJobId(id); setViewMode('lowongan_detail'); setDashboardSubPage('lowongan'); }}
                      onNavigate={(page) => {
                        if (page === 'lowongan') {
                          setDashboardSubPage('lowongan');
                          setViewMode('lowongan');
                          setSelectedJobId(null);
                        } else if (page === 'lamaran_saya') {
                          setDashboardSubPage('lamaran_saya');
                        } else {
                          handlePageChange(page);
                        }
                      }}
                      bahasa={bahasa}
                      user={currentUser}
                      suratPengantar={suratPengantar}
                      suratPenerimaan={suratPenerimaan}
                    />
                  ) : currentUser.role === 'sekolah' ? (
                    <SekolahDashboard
                      companies={companies}
                      internships={internships}
                      applications={applications}
                      reviews={reviews}
                      onVerifyCompany={handleVerifyCompany}
                      users={users}
                      suratPengantar={suratPengantar}
                      setSuratPengantar={setSuratPengantar}
                      suratPenerimaan={suratPenerimaan}
                    />
                  ) : (
                    <PerusahaanDashboard
                      lowonganList={internships.filter(i => i.company_id === (activeCompany?.id || 99))}
                      applications={applications.filter(a => a.internship_id && internships.filter(i => i.company_id === (activeCompany?.id || 99)).map(i => i.id).includes(a.internship_id))}
                      onNavigate={(page) => {
                        if (page === 'lowongan_saya') {
                          setDashboardSubPage('lowongan_saya');
                          setViewMode('lowongan_saya');
                          setSelectedJobId(null);
                        } else if (page === 'pelamar') {
                          setDashboardSubPage('pelamar');
                        } else {
                          handlePageChange(page);
                        }
                      }}
                      namaPerusahaan={activeCompany?.nama_perusahaan || ''}
                    />
                  )
                ) : (
                  <div className="space-y-4">
                    <div className="mb-2">
                      <button
                        onClick={() => setDashboardSubPage('main')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-705 bg-white hover:bg-slate-100 border transition shadow-xs"
                      >
                        ← Kembali ke Dashboard Utama
                      </button>
                    </div>

                    {['lowongan', 'lowongan_detail', 'lowongan_saya', 'lowongan_buat', 'lowongan_edit'].includes(dashboardSubPage) && (
                      <JobsList
                        viewMode={viewMode as any}
                        setViewMode={setViewMode}
                        user={currentUser}
                        companyId={activeCompany?.id}
                        companyName={activeCompany?.nama_perusahaan}
                        lowonganList={currentUser.role === 'siswa' ? internships : internships.filter(i => i.company_id === (activeCompany?.id || 99))}
                        applications={applications}
                        companies={companies}
                        reviews={reviews}
                        onAddReview={handleAddReview}
                        onApply={handleApply}
                        onCreateJob={handleCreateJob}
                        onUpdateJob={handleUpdateJob}
                        onDeleteJob={handleDeleteJob}
                        selectedJobId={selectedJobId}
                        setSelectedJobId={setSelectedJobId}
                      />
                    )}

                    {dashboardSubPage === 'lamaran_saya' && currentUser.role === 'siswa' && (
                      <SiswaApplications
                        applications={applications.filter(a => a.user_id === currentUser.id)}
                        onNavigate={(page) => {
                          if (page === 'dashboard') {
                            setDashboardSubPage('main');
                          } else {
                            handlePageChange(page);
                          }
                        }}
                      />
                    )}

                    {dashboardSubPage === 'pelamar' && currentUser.role === 'perusahaan' && (
                      <ApplicantsTrack
                        applications={applications.filter(a => a.internship_id && internships.filter(i => i.company_id === (activeCompany?.id || 99)).map(i => i.id).includes(a.internship_id))}
                        onUpdateStatus={handleUpdateStatus}
                        googleAccessToken={googleAccessToken}
                        onConnectGoogleDrive={triggerGoogleDriveLogin}
                      />
                    )}
                  </div>
                )
              )}

              {currentPage === 'profil' && (
                <UserProfile
                  user={currentUser}
                  company={activeCompany}
                  onUpdateSiswa={handleUpdateSiswaProfile}
                  onUpdatePerusahaan={handleUpdatePerusahaanProfile}
                  googleAccessToken={googleAccessToken}
                  onConnectGoogleDrive={triggerGoogleDriveLogin}
                  onDisconnectGoogleDrive={() => setGoogleAccessToken(null)}
                />
              )}

              {currentPage === 'absensi' && (
                <AbsensiPage
                  role={currentUser.role}
                  user={currentUser}
                  bahasa={bahasa}
                />
              )}

              {currentPage === 'tugas' && (
                <TugasPage
                  role={currentUser.role}
                  user={currentUser}
                  bahasa={bahasa}
                />
              )}

              {currentPage === 'jurnal' && (
                <JurnalPage
                  role={currentUser.role}
                  user={currentUser}
                  bahasa={bahasa}
                />
              )}

              {currentPage === 'bimbingan' && (
                <BimbinganPage
                  role={currentUser.role}
                  user={currentUser}
                  bahasa={bahasa}
                />
              )}

              {currentPage === 'penilaian' && (
                <PenilaianPage
                  role={currentUser.role}
                  user={currentUser}
                  bahasa={bahasa}
                />
              )}

              {currentPage === 'dokumentasi' && (
                <DokumentasiPage
                  role={currentUser.role}
                  user={currentUser}
                  bahasa={bahasa}
                />
              )}

              {currentPage === 'pengaturan' && (
                <PengaturanPage
                  onLogout={handleLogout}
                  bahasa={bahasa}
                  onLanguageChange={handleLanguageChange}
                />
              )}
            </main>
          </div>
        )
      )}
    </div>
  );
}
