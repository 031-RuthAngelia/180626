import React, { useState } from 'react';
import { User, Company } from '../types';
import { User as UserIcon, BookOpen, Mail, MapPin, FileText, CheckCircle, Upload, Building, Cloud, HelpCircle, HardDrive, RefreshCw, AlertCircle, Trash2, ExternalLink, X } from 'lucide-react';
import { fetchGoogleDriveFiles, isGoogleClientConfigured } from '../lib/googleDrive';

interface UserProfileProps {
  user: User;
  company?: Company;
  onUpdateSiswa: (nama: string, jurusan: string, foto?: string, cv?: string) => void;
  onUpdatePerusahaan: (nama_pemilik: string, nama_perusahaan: string, email: string, alamat: string, deskripsi: string, logo?: string) => void;
  googleAccessToken?: string | null;
  onConnectGoogleDrive?: () => void;
  onDisconnectGoogleDrive?: () => void;
}

export default function UserProfile({ 
  user, 
  company, 
  onUpdateSiswa, 
  onUpdatePerusahaan,
  googleAccessToken,
  onConnectGoogleDrive,
  onDisconnectGoogleDrive
}: UserProfileProps) {
  // Google Drive state
  const [driveFiles, setDriveFiles] = useState<any[]>([]);
  const [isLoadingDrive, setIsLoadingDrive] = useState(false);
  const [showDriveModal, setShowDriveModal] = useState(false);
  const [driveError, setDriveError] = useState('');

  // Common states
  const [nama, setNama] = useState(user.nama);
  const [jurusan, setJurusan] = useState(user.jurusan || '');
  const [foto, setFoto] = useState(user.foto || '');
  const [cvFile, setCvFile] = useState(user.cv_file || '');

  // Company details state
  const [namaPerusahaan, setNamaPerusahaan] = useState(company?.nama_perusahaan || '');
  const [emailCompany, setEmailCompany] = useState(company?.email || user.email);
  const [alamat, setAlamat] = useState(company?.alamat || '');
  const [deskripsi, setDeskripsi] = useState(company?.deskripsi || '');
  const [logo, setLogo] = useState(company?.logo || '');

  const [notif, setNotif] = useState('');

  const handleSiswaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSiswa(nama, jurusan, foto, cvFile);
    setNotif('Profil Siswa berhasil diperbarui!');
    setTimeout(() => setNotif(''), 3000);
  };

  const handlePerusahaanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePerusahaan(nama, namaPerusahaan, emailCompany, alamat, deskripsi, logo);
    setNotif('Profil Perusahaan berhasil diperbarui!');
    setTimeout(() => setNotif(''), 3000);
  };

  const fakeUploadCV = () => {
    setCvFile('cv_ahmad_fauzi_2026.pdf');
  };

  const fakeUploadFoto = () => {
    setFoto('avatar_premium.png');
  };

  const fakeUploadLogo = () => {
    setLogo('corporate_logo_brand.png');
  };

                  const handleOpenDriveModal = async () => {
                    if (!googleAccessToken) {
                      if (onConnectGoogleDrive) onConnectGoogleDrive();
                      return;
                    }
                    
                    setShowDriveModal(true);
                    setIsLoadingDrive(true);
                    setDriveError('');
                    try {
                      const files = await fetchGoogleDriveFiles(googleAccessToken);
                      setDriveFiles(files);
                    } catch (err: any) {
                      setDriveError('Gagal memuat file dari Google Drive. Pastikan perizinan token masih berlaku.');
                      console.error(err);
                    } finally {
                      setIsLoadingDrive(false);
                    }
                  };

                  const handleSelectDriveFile = (file: any) => {
                    setCvFile(file.name);
                    setShowDriveModal(false);
                    setNotif(`Berhasil mengimpor "${file.name}" dari Google Drive!`);
                    setTimeout(() => setNotif(''), 3000);
                  };
                  
                  return (
                    <div className="space-y-6">
                      <div className="border-b border-slate-200 pb-4">
                        <h1 className="text-2xl font-bold text-slate-800">Profil Saya</h1>
                        <p className="text-slate-500 text-sm">Kelola informasi kredensial akun dan berkas pendukung PKL.</p>
                      </div>

                      {notif && (
                        <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-200 flex items-center gap-2 text-sm font-semibold animate-pulse">
                          <CheckCircle size={18} />
                          <span>{notif}</span>
                        </div>
                      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column Container */}
        <div className="space-y-6 h-fit">
          {/* Left Column: Avatar & Summary Info Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm text-center">
          <div className="relative inline-block mx-auto mb-4">
            {user.role === 'siswa' ? (
              foto ? (
                <div className="w-24 h-24 rounded-full border-4 border-slate-50 shadow-inner bg-blue-100 flex items-center justify-center text-slate-500 overflow-hidden font-extrabold text-2xl uppercase">
                  {nama.charAt(0)}
                </div>
              ) : (
                <div className="w-24 h-24 rounded-full bg-blue-500 text-white font-bold text-4xl flex items-center justify-center shadow-inner uppercase mx-auto">
                  {nama.charAt(0)}
                </div>
              )
            ) : (
              logo ? (
                <div className="w-24 h-24 rounded-2xl border-4 border-slate-50 shadow-sm bg-slate-800 flex items-center justify-center text-white overflow-hidden font-extrabold text-4xl uppercase">
                  {namaPerusahaan.charAt(0)}
                </div>
              ) : (
                <div className="w-24 h-24 font-bold text-4xl text-white bg-slate-800 flex items-center justify-center shadow-sm rounded-2xl uppercase mx-auto">
                  {namaPerusahaan.charAt(0) || 'C'}
                </div>
              )
            )}
          </div>

          <h3 className="font-extrabold text-slate-800 text-lg">{user.role === 'siswa' ? nama : namaPerusahaan || 'Lengkapi Profil'}</h3>
          <span className="inline-block px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold font-mono tracking-wider uppercase mt-1">
            {user.role === 'siswa' ? 'Siswa' : 'Mitra Industri'}
          </span>

          <div className="border-t border-slate-100 pt-5 mt-5 text-left space-y-4 text-xs text-slate-600 font-medium">
            <div>
              <p className="text-slate-400 font-bold uppercase tracking-wider mb-1">Email Kredensial</p>
              <p className="text-slate-700 flex items-center gap-1.5"><Mail size={14} className="text-slate-400" />{user.email}</p>
            </div>

            {user.role === 'siswa' ? (
              <>
                <div>
                  <p className="text-slate-400 font-bold uppercase tracking-wider mb-1">Jurusan Sekolah</p>
                  <p className="text-slate-700 flex items-center gap-1.5"><BookOpen size={14} className="text-slate-400" />{jurusan || 'Belum diisi'}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-bold uppercase tracking-wider mb-1">Berkas Kurikulum Vitae</p>
                  {cvFile ? (
                    <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200 mt-1 flex items-center justify-between text-emerald-800">
                      <span className="font-bold flex items-center gap-1"><FileText size={16} />{cvFile}</span>
                      <span className="text-[10px] bg-emerald-200 px-1.5 py-0.5 rounded-full font-bold">Terunggah</span>
                    </div>
                  ) : (
                    <p className="text-rose-500 font-bold">Belum ada CV terupload</p>
                  )}
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="text-slate-400 font-bold uppercase tracking-wider mb-1">Kontak Person (Owner)</p>
                  <p className="text-slate-700 flex items-center gap-1.5"><UserIcon size={14} className="text-slate-400" />{nama}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-bold uppercase tracking-wider mb-1">Alamat Kantor</p>
                  <p className="text-slate-700 flex items-start gap-1.5 leading-normal"><MapPin size={14} className="text-slate-400 mt-0.5 flex-shrink-0" />{alamat || 'Belum diisi'}</p>
                </div>
              </>
            )}
          </div>
          </div>

          {/* Google Drive Status Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Cloud size={18} className="text-blue-500 animate-pulse" />
                <h4 className="font-extrabold text-slate-800 text-sm">Google Drive</h4>
              </div>
              {googleAccessToken ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800 uppercase">
                  Connected
                </span>
              ) : (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black bg-rose-100 text-rose-800 uppercase">
                  Disconnected
                </span>
              )}
            </div>

            <p className="text-xs text-slate-500 leading-normal">
              {googleAccessToken 
                ? (googleAccessToken === 'DEMO_TOKEN' 
                    ? 'Berjalan di Mode Demonstrasi. Anda dapat menguji fungsionalitas penyimpanan awan secara interaktif.' 
                    : 'Berhasil dihubungkan ke Google Drive Anda untuk memudahkan pengelolaan berkas.')
                : 'Hubungkan ke akun Google Drive Anda untuk mengambil berkas CV langsung dari penyimpanan cloud.'}
            </p>

            {googleAccessToken ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleOpenDriveModal}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-2 px-3 rounded-lg text-xs transition flex items-center justify-center gap-1.5"
                >
                  <HardDrive size={14} />
                  <span>Pilih Berkas Aktif</span>
                </button>
                <button
                  type="button"
                  onClick={onDisconnectGoogleDrive}
                  className="w-full bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 hover:border-rose-100 font-bold py-2 px-3 rounded-lg text-xs transition"
                >
                  Disconnect Drive
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onConnectGoogleDrive}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-2 px-3 rounded-lg text-xs transition flex items-center justify-center gap-1.5"
                title="Buka Popup Google"
              >
                <Cloud size={14} />
                <span>Otorisasi & Hubungkan</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Update Forms */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-bold text-slate-800 text-lg mb-6 border-b border-slate-100 pb-3">Perbarui Informasi Profil</h2>

          {user.role === 'siswa' ? (
            <form onSubmit={handleSiswaSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="studentNama" className="text-xs font-bold text-slate-500 uppercase block mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    id="studentNama"
                    required
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="studentJurusan" className="text-xs font-bold text-slate-500 uppercase block mb-1">Jurusan Sekolah</label>
                  <input
                    type="text"
                    id="studentJurusan"
                    required
                    value={jurusan}
                    onChange={(e) => setJurusan(e.target.value)}
                    placeholder="Rekayasa Perangkat Lunak"
                    className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Pas Foto Profil</label>
                  <button
                    type="button"
                    onClick={fakeUploadFoto}
                    className="w-full flex items-center justify-center gap-1.5 px-4 py-3 border border-dashed border-slate-300 rounded-lg text-slate-600 hover:text-blue-600 hover:border-blue-300 transition text-sm font-semibold bg-slate-50"
                  >
                    <Upload size={16} />
                    <span>{foto ? 'Ganti Foto' : 'Pilih Foto Profil'}</span>
                  </button>
                  {foto && <p className="text-[10px] text-emerald-600 mt-1 font-semibold">Foto siap diupload: {foto}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Berkas CV (PDF max 5MB)</label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      onClick={fakeUploadCV}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-dashed border-slate-300 rounded-lg text-slate-600 hover:text-blue-600 hover:border-blue-300 transition text-xs font-bold bg-slate-50"
                    >
                      <FileText size={16} />
                      <span>{cvFile ? 'Ganti File (Lokal)' : 'Pilih File (Lokal)'}</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={handleOpenDriveModal}
                      className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border rounded-lg text-xs font-bold transition ${
                        googleAccessToken 
                          ? 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100' 
                          : 'border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100'
                      }`}
                    >
                      <Cloud size={16} className={googleAccessToken ? 'text-emerald-500 animate-pulse' : 'text-blue-500'} />
                      <span>{googleAccessToken ? 'Pilih dari Google Drive' : 'Hubungkan Drive'}</span>
                    </button>
                  </div>
                  {cvFile && (
                    <div className="flex items-center gap-2 mt-1.5">
                      <p className="text-[10px] text-emerald-600 font-semibold font-mono">CV terpilih: {cvFile}</p>
                      {cvFile.includes('_pdf') || cvFile.startsWith('CV_') || cvFile.includes('Portofolio') || cvFile.includes('Sertifikat') ? (
                        <span className="text-[9px] bg-indigo-100 text-indigo-800 font-black px-1.5 py-0.5 rounded uppercase">Google Drive</span>
                      ) : null}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 text-right">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-5 py-2.5 rounded-lg transition"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handlePerusahaanSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ownerNama" className="text-xs font-bold text-slate-500 uppercase block mb-1">Nama Kontak HR/Owner</label>
                  <input
                    type="text"
                    id="ownerNama"
                    required
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="corpNama" className="text-xs font-bold text-slate-500 uppercase block mb-1">Nama Perusahaan Resmi</label>
                  <input
                    type="text"
                    id="corpNama"
                    required
                    value={namaPerusahaan}
                    onChange={(e) => setNamaPerusahaan(e.target.value)}
                    className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="corpEmail" className="text-xs font-bold text-slate-500 uppercase block mb-1">Email Humas Rekrutmen</label>
                  <input
                    type="email"
                    id="corpEmail"
                    required
                    value={emailCompany}
                    onChange={(e) => setEmailCompany(e.target.value)}
                    className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Unggah Logo Corporate</label>
                  <button
                    type="button"
                    onClick={fakeUploadLogo}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 border border-dashed border-slate-300 rounded-lg text-slate-600 hover:text-blue-600 hover:border-blue-300 transition text-xs font-semibold bg-slate-50"
                  >
                    <Upload size={14} />
                    <span>{logo ? 'Ganti Logo' : 'Ganti Logo Perusahaan'}</span>
                  </button>
                  {logo && <p className="text-[10px] text-emerald-600 mt-1 font-semibold">Logo siap upload: {logo}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="corpAlamat" className="text-xs font-bold text-slate-500 uppercase block mb-1">Alamat Kantor Pusat</label>
                <input
                  type="text"
                  id="corpAlamat"
                  required
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
                />
              </div>

              <div>
                <label htmlFor="corpDeskripsi" className="text-xs font-bold text-slate-500 uppercase block mb-1">Profil Singkat Deskripsi Perusahaan</label>
                <textarea
                  id="corpDeskripsi"
                  rows={4}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Perusahaan kami memfokuskan pengembangan pada otomotif..."
                  className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
                ></textarea>
              </div>

              <div className="pt-4 border-t border-slate-100 text-right">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-5 py-2.5 rounded-lg transition"
                >
                  Simpan Perubahan Profil
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Google Drive File Explorer Modal */}
      {showDriveModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 overflow-hidden shadow-2xl flex flex-col max-h-[80vh] animate-in fade-in duration-200">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cloud className="text-blue-600 animate-bounce" size={22} />
                <div>
                  <h3 className="font-extrabold text-slate-800 text-base">Google Drive Explorer</h3>
                  <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider">Sumber Penyimpanan Awan</p>
                </div>
              </div>
              <button 
                onClick={() => setShowDriveModal(false)}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {!isGoogleClientConfigured() && (
                <div className="bg-amber-50 text-amber-800 p-3.5 rounded-xl border border-amber-200 flex items-start gap-2 text-[11px] leading-relaxed">
                  <AlertCircle size={16} className="mt-0.5 text-amber-600 flex-shrink-0" />
                  <div>
                    <span className="font-extrabold block">Mode Demonstrasi Aktif</span>
                    <span>Kunci kredensial VITE_GOOGLE_CLIENT_ID belum diset di secrets. Layanan disimulasikan menggunakan media penyimpanan internal Google Drive demo dengan penuh reaktifitas.</span>
                  </div>
                </div>
              )}

              {isLoadingDrive ? (
                <div className="py-12 text-center text-slate-500 space-y-2">
                  <RefreshCw className="animate-spin text-blue-600 mx-auto" size={24} />
                  <p className="text-xs font-bold">Menghubungkan ke API Google Drive...</p>
                </div>
              ) : driveError ? (
                <div className="bg-red-50 text-red-800 p-4 rounded-xl border border-red-200 flex items-start gap-2 text-xs">
                  <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
                  <p className="font-bold">{driveError}</p>
                </div>
              ) : driveFiles.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <HardDrive size={36} className="text-slate-300 mx-auto" />
                  <p className="font-bold text-slate-700 text-sm">Tidak ada berkas yang cocok</p>
                  <p className="text-slate-400 text-xs">Simpan berkas PDF atau Word di Drive terlebih dahulu.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Berkas Terdeteksi ({driveFiles.length})</p>
                  <div className="divide-y divide-slate-100 border border-slate-150 rounded-xl overflow-hidden bg-slate-50/50">
                    {driveFiles.map((file) => (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => handleSelectDriveFile(file)}
                        className="w-full p-3 text-left hover:bg-blue-50/60 transition flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`p-1.5 rounded-lg ${file.mimeType.includes('pdf') ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'}`}>
                            <FileText size={16} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-700 truncate">{file.name}</p>
                            <p className="text-[10px] text-slate-400 font-semibold">{file.size} • Diubah {file.modifiedTime}</p>
                          </div>
                        </div>
                        <div className="bg-blue-600 text-white font-extrabold px-3 py-1.5 rounded-lg hover:bg-blue-700 transition flex-shrink-0 text-[10px]">
                          Pilih
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span className="font-semibold">Izin: drive.readonly</span>
              <button 
                type="button"
                onClick={() => setShowDriveModal(false)}
                className="bg-white hover:bg-slate-100 border text-slate-700 font-bold px-3 py-1.5 rounded-lg transition"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
