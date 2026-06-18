import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { 
  Clock, 
  MapPin, 
  Camera, 
  Calendar, 
  CheckCircle, 
  XCircle, 
  FileText, 
  AlertTriangle, 
  Sparkles, 
  ThumbsUp, 
  FileUp, 
  Activity,
  Award
} from 'lucide-react';
import { getTranslation } from '../lib/translations';

interface AbsensiPageProps {
  role: 'siswa' | 'perusahaan';
  user: User;
  bahasa?: string;
}

interface AbsensiRecord {
  id: number;
  nama: string;
  jurusan: string;
  tanggal: string;
  checkIn: string;
  checkOut: string | null;
  status: 'Hadir' | 'Izin' | 'Sakit' | 'Cuti';
  gps: string;
  foto: string | null;
  keterangan?: string;
  approved: boolean;
}

interface IzinRequest {
  id: number;
  nama: string;
  jurusan: string;
  tipe: 'Izin' | 'Sakit' | 'Cuti';
  tanggalMulai: string;
  tanggalSelesai: string;
  alasan: string;
  suratPendukung: string | null;
  status: 'Pending' | 'Disetujui' | 'Ditolak';
}

export default function AbsensiPage({ role, user, bahasa = 'id' }: AbsensiPageProps) {
  // Load and store status in localStorage for persistent simulation
  const [absensiList, setAbsensiList] = useState<AbsensiRecord[]>(() => {
    const local = localStorage.getItem('magang_absensi');
    if (local) return JSON.parse(local);
    return [
      {
        id: 1,
        nama: 'Ahmad Fauzi',
        jurusan: 'Rekayasa Perangkat Lunak',
        tanggal: '2026-06-15',
        checkIn: '07:45',
        checkOut: '17:00',
        status: 'Hadir',
        gps: '-6.2088, 106.8456 (Gedung PT Solusi Teknologi Nusantara)',
        foto: 'selfie_ahmad_checkin.png',
        approved: true
      },
      {
        id: 2,
        nama: 'Ahmad Fauzi',
        jurusan: 'Rekayasa Perangkat Lunak',
        tanggal: '2026-06-14',
        checkIn: '07:58',
        checkOut: '17:05',
        status: 'Hadir',
        gps: '-6.2088, 106.8456 (Gedung PT Solusi Teknologi Nusantara)',
        foto: 'selfie_ahmad_checkin.png',
        approved: true
      },
      {
        id: 3,
        nama: 'Rizky Pratama',
        jurusan: 'Teknik Komputer Jaringan',
        tanggal: '2026-06-15',
        checkIn: '08:15',
        checkOut: null,
        status: 'Hadir',
        gps: '-6.2080, 106.8440 (Terlambat - Area Kantor)',
        foto: 'selfie_rizky.png',
        approved: true
      }
    ];
  });

  const [izinRequests, setIzinRequests] = useState<IzinRequest[]>(() => {
    const local = localStorage.getItem('magang_izin_requests');
    if (local) return JSON.parse(local);
    return [
      {
        id: 1,
        nama: 'Ahmad Fauzi',
        jurusan: 'Rekayasa Perangkat Lunak',
        tipe: 'Izin',
        tanggalMulai: '2026-06-12',
        tanggalSelesai: '2026-06-12',
        alasan: 'Menghadiri acara wisuda kakak kandung',
        suratPendukung: 'surat_undangan_wisuda.pdf',
        status: 'Disetujui'
      },
      {
        id: 2,
        nama: 'Siti Rahma',
        jurusan: 'Multimedia',
        tipe: 'Sakit',
        tanggalMulai: '2026-06-16',
        tanggalSelesai: '2026-06-17',
        alasan: 'Demam tinggi dan disarankan istirahat dokter',
        suratPendukung: 'surat_keterangan_sakit_klinik.pdf',
        status: 'Pending'
      }
    ];
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('magang_absensi', JSON.stringify(absensiList));
  }, [absensiList]);

  useEffect(() => {
    localStorage.setItem('magang_izin_requests', JSON.stringify(izinRequests));
  }, [izinRequests]);

  // Siswa Form Absen Input State
  const [fotoCaptured, setFotoCaptured] = useState<string | null>(null);
  const [gpsLocked, setGpsLocked] = useState<string>('');
  const [capturedTime, setCapturedTime] = useState<string>('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [isLockingGps, setIsLockingGps] = useState(false);
  const [absenSuccessMsg, setAbsenSuccessMsg] = useState('');

  // QR Absensi State (Beta 1.0)
  const [qrOverlayOpen, setQrOverlayOpen] = useState(false);
  const [officeQrOpen, setOfficeQrOpen] = useState(false);
  const [qrScanning, setQrScanning] = useState(false);

  const handleQRScanSimulation = () => {
    setQrScanning(true);
    setTimeout(() => {
      const currentTimeNow = new Date().toTimeString().substring(0, 5);
      const todayStr = new Date().toISOString().substring(0, 10);
      
      const newRecord: AbsensiRecord = {
        id: absensiList.length + 1,
        nama: user.nama,
        jurusan: user.jurusan || 'Rekayasa Perangkat Lunak',
        tanggal: todayStr,
        checkIn: currentTimeNow,
        checkOut: null,
        status: 'Hadir',
        gps: '-6.2088, 106.8456 (PT Solusi Teknologi Nusantara - QR Verified)',
        foto: 'qr_verification_snapshot.jpg',
        approved: true
      };

      setAbsensiList(prev => [newRecord, ...prev]);
      setGpsLocked('-6.2088, 106.8456 (PT Solusi Teknologi Nusantara - QR Verified)');
      setCapturedTime(new Date().toLocaleString('id-ID'));
      setFotoCaptured('qr_verification_snapshot.jpg');
      setAbsenSuccessMsg('Presensi QR Code Berhasil Diverifikasi Kantor pada ' + currentTimeNow);
      
      setQrScanning(false);
      setQrOverlayOpen(false);
      
      window.dispatchEvent(new CustomEvent('magang_notify', {
        detail: {
          title: 'Presensi QR Terbaca',
          message: `${user.nama} mencatat kehadiran via pemindaian kode QR Kantor!`
        }
      }));

      setTimeout(() => setAbsenSuccessMsg(''), 4000);
    }, 1500);
  };

  // Apply Form State
  const [selectedIzinType, setSelectedIzinType] = useState<'Izin' | 'Sakit' | 'Cuti'>('Izin');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalSelesai, setTanggalSelesai] = useState('');
  const [alasanIzin, setAlasanIzin] = useState('');
  const [fileSurat, setFileSurat] = useState<string | null>(null);
  const [izinSuccessMsg, setIzinSuccessMsg] = useState('');

  // Lock GPS function manually (if wanted, but photo does it automatically now)
  const handleLockGps = () => {
    setIsLockingGps(true);
    setTimeout(() => {
      // Simulate locking real position in Jakarta
      setGpsLocked('-6.2088, 106.8456 (PT Solusi Teknologi Nusantara - Kantor Pusat)');
      setIsLockingGps(false);
    }, 800);
  };

  // Mock taking a picture - Automatically triggers location discovery & captures live time-stamp!
  const handleCapturePhoto = () => {
    setIsCapturing(true);
    setIsLockingGps(true);

    const now = new Date();
    const localTimestampStr = now.toLocaleString('id-ID', { hour12: false });
    setCapturedTime(localTimestampStr);

    const fallbackLoc = () => {
      setGpsLocked('-6.2088, 106.8456 (PT Solusi Teknologi Nusantara - Kantor Pusat Gedung A)');
      setFotoCaptured(`selfie_absen_${Math.floor(Date.now() / 1000)}.jpg`);
      setIsCapturing(false);
      setIsLockingGps(false);
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude.toFixed(6);
          const lng = position.coords.longitude.toFixed(6);
          setTimeout(() => {
            setGpsLocked(`${lat}, ${lng} (Lokasi Otomatis via GPS Satelit)`);
            setFotoCaptured(`selfie_absen_${Math.floor(Date.now() / 1000)}.jpg`);
            setIsCapturing(false);
            setIsLockingGps(false);
          }, 1000);
        },
        (error) => {
          setTimeout(fallbackLoc, 1000);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      setTimeout(fallbackLoc, 1000);
    }
  };

  // Check current day statuses for siswa
  const todayStr = new Date().toISOString().substring(0, 10);
  const myAbsensiToday = absensiList.find(a => a.nama === user.nama && a.tanggal === todayStr);

  const handleCheckInSubmit = () => {
    if (!fotoCaptured) {
      alert('Mohon ambil foto selfie kehadiran terlebih dahulu! Ini akan secara otomatis merekam lokasi GPS dan timestamp pengerjaan.');
      return;
    }

    const finalGps = gpsLocked || '-6.2088, 106.8456 (PT Solusi Teknologi Nusantara - Kantor Pusat)';
    const currentTimeNow = new Date().toTimeString().substring(0, 5);
    
    const newRecord: AbsensiRecord = {
      id: absensiList.length + 1,
      nama: user.nama,
      jurusan: user.jurusan || 'Rekayasa Perangkat Lunak',
      tanggal: todayStr,
      checkIn: currentTimeNow,
      checkOut: null,
      status: 'Hadir',
      gps: finalGps,
      foto: fotoCaptured,
      approved: true
    };

    setAbsensiList(prev => [newRecord, ...prev]);
    setAbsenSuccessMsg('Check-In sukses dicatat otomatis bersama info lokasi & waktu!');

    // Dispatches a real-time event to update stats throughout the application instantly!
    window.dispatchEvent(new CustomEvent('magang_notify', {
      detail: {
        title: 'Presensi Masuk',
        message: `${user.nama} berhasil absen masuk pukul ${currentTimeNow} (Presensi Otomatis).`
      }
    }));

    setTimeout(() => setAbsenSuccessMsg(''), 4000);
  };

  const handleCheckOutSubmit = () => {
    if (!myAbsensiToday) return;

    const currentTimeNow = new Date().toTimeString().substring(0, 5);
    setAbsensiList(prev => prev.map(a => 
      (a.id === myAbsensiToday.id) 
        ? { ...a, checkOut: currentTimeNow } 
        : a
    ));
    setAbsenSuccessMsg('Check-Out berhasil dicatat pada pukul ' + currentTimeNow + '. Sampai jumpa besok!');
    setTimeout(() => setAbsenSuccessMsg(''), 4000);
  };

  // Student apply leave request
  const handleAddIzinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tanggalMulai || !tanggalSelesai || !alasanIzin) {
      alert('Mohon lengkapi semua isian formulir!');
      return;
    }

    const newReq: IzinRequest = {
      id: izinRequests.length + 1,
      nama: user.nama,
      jurusan: user.jurusan || 'Rekayasa Perangkat Lunak',
      tipe: selectedIzinType,
      tanggalMulai,
      tanggalSelesai,
      alasan: alasanIzin,
      suratPendukung: fileSurat || 'lampiran_surat_magang.pdf',
      status: 'Pending'
    };

    setIzinRequests(prev => [newReq, ...prev]);
    setIzinSuccessMsg('Pengajuan ' + selectedIzinType + ' Anda berhasil dikirim ke Pembimbing!');
    setTimeout(() => setIzinSuccessMsg(''), 4000);

    // Reset Form
    setTanggalMulai('');
    setTanggalSelesai('');
    setAlasanIzin('');
    setFileSurat(null);
  };

  // Supervisor Approvals
  const handleApproveIzin = (id: number) => {
    setIzinRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'Disetujui' } : r));
    // Automatically log leaving record in attendance data
    const requestItem = izinRequests.find(r => r.id === id);
    if (requestItem) {
      const newAttendance: AbsensiRecord = {
        id: absensiList.length + 1,
        nama: requestItem.nama,
        jurusan: requestItem.jurusan,
        tanggal: requestItem.tanggalMulai,
        checkIn: '-',
        checkOut: '-',
        status: requestItem.tipe,
        gps: 'Izin Disetujui Kantor',
        foto: null,
        keterangan: requestItem.alasan,
        approved: true
      };
      setAbsensiList(prev => [newAttendance, ...prev]);
    }
  };

  const handleRejectIzin = (id: number) => {
    setIzinRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'Ditolak' } : r));
  };

  // Filter records for logged-in Student
  const myAbsensiHistory = absensiList.filter(a => a.nama === user.nama);
  const myIzinRequests = izinRequests.filter(r => r.nama === user.nama);

  // Statistics summaries
  const countHadir = myAbsensiHistory.filter(a => a.status === 'Hadir').length;
  const countSakit = myAbsensiHistory.filter(a => a.status === 'Sakit').length;
  const countIzin = myAbsensiHistory.filter(a => a.status === 'Hzin' || a.status === 'Izin').length;
  const countAlfa = 0; // standard alpa simulation

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-slate-800">{getTranslation(bahasa, 'att.title')}</h1>
        <p className="text-slate-500 text-sm">{getTranslation(bahasa, 'att.sub')}</p>
      </div>

      {absenSuccessMsg && (
        <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-200 flex items-center gap-2 text-sm font-semibold animate-pulse">
          <CheckCircle size={18} className="text-emerald-600" />
          <span>{absenSuccessMsg}</span>
        </div>
      )}

      {role === 'siswa' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Check-In Check-Out Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <h2 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
                <Clock className="text-blue-500 animate-pulse" size={18} />
                <span>Gerbang Kehadiran Harian</span>
              </h2>

              {/* Status Ringkasan */}
              <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl text-center space-y-1">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Status Hari Ini</p>
                {myAbsensiToday ? (
                  <div className="space-y-2">
                    <span className="inline-flex px-3 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-full text-xs">
                      Sudah Check-In ({myAbsensiToday.checkIn})
                    </span>
                    {myAbsensiToday.checkOut ? (
                      <p className="text-xs text-indigo-700 font-bold block">
                        Sudah Check-Out pada pukul {myAbsensiToday.checkOut}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400 font-bold block">
                        Jangan lupa Check-Out saat selesai jam kerja.
                      </p>
                    )}
                  </div>
                ) : (
                  <span className="inline-flex px-3 py-1 bg-amber-100 text-amber-800 font-bold rounded-full text-xs">
                    Belum Absen Masuk
                  </span>
                )}
              </div>

              {/* GPS Locking Simulator */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase block">Verifikasi Lokasi (GPS)</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleLockGps}
                    disabled={isLockingGps || !!myAbsensiToday}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2 px-3 rounded-lg text-xs transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <MapPin size={14} className="text-rose-500" />
                    <span>{isLockingGps ? 'Mengunci Satelit...' : gpsLocked ? 'GPS Terbaca' : 'Kunci GPS Sekarang'}</span>
                  </button>
                </div>
                {gpsLocked && (
                  <p className="text-[10px] text-emerald-600 bg-emerald-50 p-2 rounded-lg border border-emerald-100 font-medium font-mono leading-normal leading-relaxed">
                    Locked: {gpsLocked}
                  </p>
                )}
              </div>

              {/* Camera Face Simulator */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase block">Bukti Foto Selfie Kehadiran</label>
                <button
                  type="button"
                  onClick={handleCapturePhoto}
                  disabled={isCapturing || !!myAbsensiToday}
                  className="w-full h-36 border-2 border-dashed border-slate-200 hover:border-blue-300 rounded-xl flex flex-col items-center justify-center bg-slate-50 hover:bg-blue-50/20 transition group text-slate-500 hover:text-blue-600 disabled:opacity-50 disabled:pointer-events-none"
                >
                  {isCapturing ? (
                    <div className="text-center space-y-1.5 animate-pulse">
                      <Camera className="animate-spin text-blue-500 mx-auto" size={24} />
                      <p className="text-[11px] font-bold">Membuka Kamera & Mengunci GPS...</p>
                    </div>
                  ) : fotoCaptured ? (
                    <div className="text-center space-y-1 p-2">
                      <CheckCircle className="text-emerald-500 mx-auto" size={24} />
                      <p className="text-[11px] font-bold text-slate-700 font-mono truncate max-w-[200px]">{fotoCaptured}</p>
                      {capturedTime && (
                        <p className="text-[9px] font-mono text-blue-600 font-extrabold flex items-center justify-center gap-1">
                          <span>🕒 {capturedTime}</span>
                        </p>
                      )}
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 font-black px-1.5 py-0.5 rounded uppercase mt-1 inline-block">Foto & Waktu Terintegrasi</span>
                    </div>
                  ) : (
                    <div className="text-center space-y-1.5">
                      <Camera className="mx-auto group-hover:scale-110 transition duration-150 text-indigo-505" size={24} />
                      <p className="text-[11px] font-bold text-slate-700">Ambil Foto Selfie Kerja</p>
                      <span className="text-[9px] text-slate-400">Verifikasi wajah + otomatis kunci lokasi & waktu</span>
                    </div>
                  )}
                </button>
              </div>

              {/* Buttons Submit */}
              {!myAbsensiToday ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleCheckInSubmit}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-2.5 px-4 rounded-lg text-xs transition"
                  >
                    Lakukan Check-In Sekarang
                  </button>

                  <div className="flex items-center my-1 text-[9px] text-slate-450 font-black uppercase tracking-wider justify-center gap-2">
                    <div className="w-10 h-px bg-slate-150"></div>
                    <span>Atau Cepat</span>
                    <div className="w-10 h-px bg-slate-150"></div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setQrOverlayOpen(true);
                    }}
                    className="w-full bg-[#EEF2FF] border border-indigo-200 hover:bg-indigo-100 text-indigo-750 font-bold py-2.5 px-4 rounded-lg text-xs transition flex items-center justify-center gap-1.5"
                  >
                    <Activity size={13} className="text-indigo-600 animate-pulse" />
                    <span>Absen via QR Code 📱</span>
                  </button>
                </div>
              ) : !myAbsensiToday.checkOut ? (
                <button
                  type="button"
                  onClick={handleCheckOutSubmit}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 px-4 rounded-lg text-xs transition"
                >
                  Lakukan Check-Out Sekarang
                </button>
              ) : (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center text-xs text-emerald-800 font-bold leading-normal">
                  Pencatatan kehadiran hari ini sudah rampung. Istirahatlah dengan cukup!
                </div>
              )}
            </div>

            {/* Rekap Presensi Rekomended */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">Rekapitulasi Kehadiran</h3>
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="bg-blue-50/50 p-2.5 rounded-lg border border-blue-100">
                  <span className="block text-xl font-black text-blue-600 font-mono">{countHadir}</span>
                  <span className="text-[9px] text-blue-500 font-bold">Hadir</span>
                </div>
                <div className="bg-amber-50/50 p-2.5 rounded-lg border border-amber-100">
                  <span className="block text-xl font-black text-amber-600 font-mono">{countIzin}</span>
                  <span className="text-[9px] text-amber-500 font-bold">Izin</span>
                </div>
                <div className="bg-rose-50/50 p-2.5 rounded-lg border border-rose-100">
                  <span className="block text-xl font-black text-rose-600 font-mono">{countSakit}</span>
                  <span className="text-[9px] text-rose-500 font-bold">Sakit</span>
                </div>
                <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-100">
                  <span className="block text-xl font-black text-slate-600 font-mono">{countAlfa}</span>
                  <span className="text-[9px] text-slate-500 font-bold">Alpa</span>
                </div>
              </div>
            </div>
          </div>

          {/* Form Pengajuan Izin/Cuti & History */}
          <div className="lg:col-span-2 space-y-6">
            {/* Form Izin */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <h2 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
                <FileText className="text-blue-500" size={18} />
                <span>Pengajuan Surat Izin / Cuti</span>
              </h2>

              {izinSuccessMsg && (
                <div className="bg-emerald-50 text-emerald-800 p-3 rounded-lg border border-emerald-100 text-xs font-semibold">
                  {izinSuccessMsg}
                </div>
              )}

              <form onSubmit={handleAddIzinSubmit} className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  {(['Izin', 'Sakit', 'Cuti'] as const).map((tipe) => (
                    <button
                      key={tipe}
                      type="button"
                      onClick={() => setSelectedIzinType(tipe)}
                      className={`py-2 px-3 rounded-lg border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                        selectedIzinType === tipe 
                          ? 'border-blue-500 bg-blue-50/50 text-blue-700' 
                          : 'border-slate-200 text-slate-600 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${
                        tipe === 'Izin' ? 'bg-amber-400' : tipe === 'Sakit' ? 'bg-rose-500' : 'bg-blue-500'
                      }`} />
                      <span>{tipe}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Tanggal Mulai</label>
                    <input
                      type="date"
                      required
                      value={tanggalMulai}
                      onChange={(e) => setTanggalMulai(e.target.value)}
                      className="px-3 py-1.5 w-full rounded-lg border border-slate-200 text-slate-700 bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Tanggal Selesai</label>
                    <input
                      type="date"
                      required
                      value={tanggalSelesai}
                      onChange={(e) => setTanggalSelesai(e.target.value)}
                      className="px-3 py-1.5 w-full rounded-lg border border-slate-200 text-slate-700 bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Alasan Pengajuan</label>
                  <textarea
                    required
                    rows={2}
                    value={alasanIzin}
                    onChange={(e) => setAlasanIzin(e.target.value)}
                    placeholder="Jelaskan alasan detail pengajuan duka/sakit/izin..."
                    className="px-3 py-1.5 w-full rounded-lg border border-slate-200 text-slate-700 bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Lampiran Surat Pendukung / Rekomendasi Dokter</label>
                  <button
                    type="button"
                    onClick={() => setFileSurat('surat_bukti_magang_2026.pdf')}
                    className="w-full flex items-center justify-center gap-1.5 py-2 border border-dashed border-slate-300 rounded-lg text-slate-600 bg-slate-50 text-xs font-bold hover:text-blue-600 hover:border-blue-300 transition"
                  >
                    <FileUp size={14} />
                    <span>{fileSurat ? 'Ganti File (' + fileSurat + ')' : 'Unggah File Dukungan (PDF/JPEG)'}</span>
                  </button>
                </div>

                <div className="text-right">
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-lg transition"
                  >
                    Kirim Surat Pengajuan
                  </button>
                </div>
              </form>
            </div>

            {/* Riwayat Absensi */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                  <Calendar size={15} className="text-slate-500" />
                  <span>Riwayat Presensi Aktif</span>
                </h3>
              </div>

              {myAbsensiHistory.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs font-medium">
                  Belum ada log absensi terdaftar.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {myAbsensiHistory.map((rec) => (
                    <div key={rec.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-extrabold text-slate-800">
                          {new Date(rec.tanggal).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">{rec.gps}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold block text-center ${
                          rec.status === 'Hadir' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {rec.status}
                        </span>
                        <div className="text-right bg-slate-50 rounded px-2.5 py-1 border border-slate-150">
                          <span className="block text-[10px] text-slate-400 font-medium">Jam Kerja</span>
                          <span className="font-bold text-slate-700 font-mono">{rec.checkIn} - {rec.checkOut || 'Aktif'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Status Izin Request List */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-200 bg-slate-50/50">
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Status Pengajuan Izin</h3>
              </div>

              {myIzinRequests.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs font-medium">
                  Tidak ada data riwayat pengajuan izin.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {myIzinRequests.map((req) => (
                    <div key={req.id} className="p-4 flex items-center justify-between text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-slate-700">{req.tanggalMulai} s/d {req.tanggalSelesai}</span>
                          <span className="px-2 py-0.5 rounded font-black text-[9px] bg-amber-50 border border-amber-200 text-amber-800">{req.tipe}</span>
                        </div>
                        <p className="text-slate-500 italic">" {req.alasan} "</p>
                      </div>
                      <div>
                        <span className={`inline-block px-2.5 py-1 rounded-full font-black text-[10px] ${
                          req.status === 'Disetujui' ? 'bg-emerald-100 text-emerald-800' : req.status === 'Ditolak' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {req.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Pembimbing / Company Supervisor view */
        <div className="space-y-6">
          {/* Corporate QR Code Console (Beta 1.0) */}
          <div className="bg-gradient-to-br from-[#1E293B] to-[#0F172A] text-white border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
                  <Activity size={18} className="animate-spin text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-extrabold text-[13px] text-white">Konsol QR Presensi Harian Secure</h3>
                  <span className="text-[9px] text-emerald-400 bg-emerald-950 px-1.5 py-0.2 rounded font-mono font-bold">STATUS: LIVE_BROADCASTING</span>
                </div>
              </div>
              <div className="text-[10px] text-slate-405 font-bold bg-slate-900 px-3 py-1 rounded-full border border-slate-800 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                <span>Diperbarui dalam 12 Detik (Anti-Kecurangan)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
              {/* QR Image Simulation box */}
              <div className="flex flex-col items-center bg-white p-4 rounded-xl border border-slate-200/55 max-w-[200px] mx-auto sm:mx-0">
                <div className="text-[10px] text-slate-500 font-black mb-1.5 font-mono">CODE: SE_STN_ABSENT2026</div>
                <div className="w-[140px] h-[140px] bg-indigo-50/40 border-4 border-indigo-950 flex flex-col items-center justify-center relative p-2.5">
                  {/* Fake QR pattern using blocks */}
                  <div className="w-full h-full flex flex-wrap gap-[3px]">
                    {Array.from({ length: 49 }).map((_, i) => (
                      <div 
                        key={i} 
                        className={`w-3.5 h-3.5 rounded-sm transition duration-750 ${
                          i % 3 === 0 || i % 7 === 0 || i < 12 || i > 38 ? 'bg-indigo-950' : 'bg-transparent'
                        }`} 
                      />
                    ))}
                  </div>
                  {/* Scan overlay icon inside pattern */}
                  <div className="absolute inset-0 m-auto w-10 h-10 bg-white border border-slate-250 rounded-lg flex items-center justify-center shadow">
                    <Activity size={18} className="text-indigo-650 animate-pulse" />
                  </div>
                </div>
                <div className="text-[9px] text-slate-400 font-extrabold font-sans mt-2 text-center">PINDAI VIA APLIKASI SISWA</div>
              </div>

              {/* Instructions and summary metrics */}
              <div className="sm:col-span-2 space-y-3.5 text-xs">
                <h4 className="font-bold text-indigo-300">Bagaimana Cara Kerja Presensi QR Code?</h4>
                <ol className="list-decimal pl-4 text-slate-300 space-y-1.5 leading-relaxed text-[11px]">
                  <li>Tampilkan layar dashboard presensi ini di monitor utama resepsionis kantor atau layar proyektor koordinasi harian.</li>
                  <li>Siswa praktikan membuka aplikasi di perangkat mobile mereka dan mengetuk tombol <strong>"Absen via QR Code"</strong>.</li>
                  <li>Kamera perangkat akan membaca token harian terenkripsi ini, memvalidasi koordinat radius GPS, dan mengunggah presensi instan.</li>
                </ol>
                
                <div className="pt-2 flex flex-wrap gap-2">
                  <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-300 font-bold px-3 py-1.5 rounded-lg">
                    Koordinat Geofence: <strong>-6.2088, 106.8456</strong> (Radius 100 Meter)
                  </span>
                  <span className="text-[10px] bg-slate-900 border border-slate-850 text-emerald-400 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1">
                    <CheckCircle size={10} />
                    <span>Enkripsi Secure SHA-256</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Approval of Izin Requests Section */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
                <AlertTriangle className="text-amber-500 animate-pulse" size={18} />
                <span>Butuh Persetujuan Izin / Sakit / Cuti Siswa</span>
              </h2>
            </div>

            {izinRequests.filter(r => r.status === 'Pending').length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs bg-slate-50/50">
                Semua pengajuan cuti/izin sudah diproses! Tidak ada tangguhan baru.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {izinRequests.filter(r => r.status === 'Pending').map((req) => (
                  <div key={req.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                    <div className="space-y-1 md:max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-800 text-sm">{req.nama}</span>
                        <span className="text-slate-400 font-mono">({req.jurusan})</span>
                        <span className="px-2 py-0.5 rounded-full font-extrabold bg-blue-100 text-blue-800 text-[9px] uppercase">{req.tipe}</span>
                      </div>
                      <p className="text-slate-500 font-bold">Periode Kehadiran: {req.tanggalMulai} s/d {req.tanggalSelesai}</p>
                      <p className="text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-150 leading-relaxed italic">" Alasan: {req.alasan} "</p>
                      {req.suratPendukung && (
                        <p className="text-blue-600 text-[10px] font-bold flex items-center gap-1 mt-1">
                          <FileText size={12} />
                          <span>Lampir berkas: {req.suratPendukung}</span>
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleApproveIzin(req.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded-lg flex items-center gap-1 transition shadow-xs"
                      >
                        <ThumbsUp size={13} />
                        <span>Setujui</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRejectIzin(req.id)}
                        className="bg-white hover:bg-rose-55 border hover:text-rose-600 border-slate-200 text-slate-600 font-bold py-1.5 px-3 rounded-lg transition"
                      >
                        Tolak
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Overall Attendance Tracking Log */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Activity size={16} className="text-blue-500" />
                <span>Log Aktivitas Kehadiran Siswa Aktif</span>
              </h3>
              <p className="text-[10px] font-bold text-slate-400 font-mono uppercase">Laporan Real-Time</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px] text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100 uppercase text-[10px] tracking-wider">
                    <th className="p-4 pl-6">Tanggal</th>
                    <th className="p-4">Nama Siswa</th>
                    <th className="p-4">Jurusan</th>
                    <th className="p-4">Check-In</th>
                    <th className="p-4">Check-Out</th>
                    <th className="p-4">Tipe Kehadiran</th>
                    <th className="p-4">Bukti Lampiran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {absensiList.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50/50">
                      <td className="p-4 pl-6 font-bold text-slate-700">{rec.tanggal}</td>
                      <td className="p-4 font-black text-slate-800">{rec.nama}</td>
                      <td className="p-4 text-slate-500">{rec.jurusan}</td>
                      <td className="p-4 font-mono font-bold text-blue-600">{rec.checkIn}</td>
                      <td className="p-4 font-mono font-bold text-indigo-600">{rec.checkOut || 'Aktif'}</td>
                      <td className="p-4">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black ${
                          rec.status === 'Hadir' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {rec.status}
                        </span>
                      </td>
                      <td className="p-4 text-slate-400 italic font-mono text-[10px]">
                        {rec.foto ? <span className="text-emerald-600 font-bold flex items-center gap-1"><Camera size={12}/> {rec.foto}</span> : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
