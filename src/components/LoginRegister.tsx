import React, { useState } from 'react';
import { User } from '../types';
import { Briefcase, User as UserIcon, BookOpen, Mail, Lock, Building, ArrowRight, UserPlus2, ShieldCheck } from 'lucide-react';

interface LoginRegisterProps {
  onLogin: (emailOrNis: string, pass: string) => boolean;
  onRegister: (fields: { nama: string; email: string; role: 'siswa' | 'perusahaan' | 'sekolah'; jurusan?: string; nama_perusahaan?: string; nis_nim?: string }) => void;
}

export default function LoginRegister({ onLogin, onRegister }: LoginRegisterProps) {
  const [activeForm, setActiveForm] = useState<'login' | 'register'>('login');
  
  // Login input states
  const [loginEmailOrNis, setLoginEmailOrNis] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register input states
  const [regRole, setRegRole] = useState<'siswa' | 'perusahaan' | 'sekolah'>('siswa');
  const [regNama, setRegNama] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regNisNim, setRegNisNim] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regJurusan, setRegJurusan] = useState('');
  const [regNamaPerusahaan, setRegNamaPerusahaan] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!loginEmailOrNis || !loginPassword) {
      setErrorMsg('Email/NISN dan password wajib diisi.');
      return;
    }

    const success = onLogin(loginEmailOrNis, loginPassword);
    if (!success) {
      setErrorMsg('Kredensial atau password yang Anda masukkan salah.');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!regNama || !regEmail || !regPassword) {
      setErrorMsg('Mohon lengkapi semua field utama.');
      return;
    }

    if (regPassword.length < 6) {
      setErrorMsg('Password minimal 6 karakter.');
      return;
    }

    if (regRole === 'siswa' && !regJurusan) {
      setErrorMsg('Jurusan wajib diisi untuk siswa.');
      return;
    }

    if (regRole === 'siswa' && !regNisNim) {
      setErrorMsg('NIS / NIM wajib diisi untuk siswa.');
      return;
    }

    if (regRole === 'perusahaan' && !regNamaPerusahaan) {
      setErrorMsg('Nama perusahaan wajib diisi.');
      return;
    }

    onRegister({
      nama: regNama,
      email: regEmail,
      role: regRole,
      jurusan: regRole === 'siswa' ? regJurusan : undefined,
      nama_perusahaan: regRole === 'perusahaan' ? regNamaPerusahaan : undefined,
      nis_nim: regNisNim || undefined
    });

    setSuccessMsg('Registrasi berhasil! Silakan masuk dengan kredensial baru Anda.');
    
    // Clear forms and toggle
    setRegNama('');
    setRegEmail('');
    setRegNisNim('');
    setRegPassword('');
    setRegJurusan('');
    setRegNamaPerusahaan('');
    setLoginEmailOrNis(regEmail);
    setActiveForm('login');
  };

  return (
    <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-8 space-y-6">
      {/* Brand representation */}
      <div className="text-center">
        <div className="bg-blue-600 text-white p-3 rounded-2xl inline-flex shadow-md mb-3">
          <Briefcase size={28} />
        </div>
        <h1 className="text-2xl font-black text-slate-800">PKL Connect Lite</h1>
        <p className="text-slate-400 text-xs mt-1">Platform Pencarian & Pengajuan Tempat PKL</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 font-semibold text-sm">
        <button
          onClick={() => { setActiveForm('login'); setErrorMsg(''); setSuccessMsg(''); }}
          className={`flex-1 text-center pb-3 focus:outline-none transition ${
            activeForm === 'login'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          Masuk
        </button>
        <button
          onClick={() => { setActiveForm('register'); setErrorMsg(''); setSuccessMsg(''); }}
          className={`flex-1 text-center pb-3 focus:outline-none transition ${
            activeForm === 'register'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          Daftar Akun
        </button>
      </div>

      {/* Notifications */}
      {errorMsg && (
        <div className="bg-rose-50 text-rose-800 border border-rose-200 p-3.5 rounded-xl text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-3.5 rounded-xl text-xs font-semibold">
          {successMsg}
        </div>
      )}

      {/* Forms switcher container */}
      {activeForm === 'login' ? (
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label htmlFor="loginEmailOrNis" className="text-xs font-bold text-slate-500 uppercase block mb-1">Alamat Email atau NIS / NIM / NIP</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                id="loginEmailOrNis"
                type="text"
                required
                value={loginEmailOrNis}
                onChange={(e) => setLoginEmailOrNis(e.target.value)}
                placeholder="ahmad@siswa.com atau NIS '99401726'"
                className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="loginPassword" className="text-xs font-bold text-slate-500 uppercase block mb-1">Password Masuk</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                id="loginPassword"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-sm transition mt-6 flex justify-center items-center gap-1"
          >
            Masuk <ArrowRight size={16} />
          </button>
        </form>
      ) : (
        <form onSubmit={handleRegisterSubmit} className="space-y-4">
          <div>
            <label htmlFor="regRole" className="text-xs font-bold text-slate-500 uppercase block mb-1">Daftar Sebagai</label>
            <select
              id="regRole"
              value={regRole}
              onChange={(e) => setRegRole(e.target.value as any)}
              className="px-3 py-2.5 w-full rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-705"
            >
              <option value="siswa">Siswa (Mencari PKL)</option>
              <option value="perusahaan">Perusahaan / Mitra Industri / Supervisor</option>
              <option value="sekolah">Sekolah / Guru Pembimbing / Koordinator Hubin</option>
            </select>
          </div>

          <div>
            <label htmlFor="regNama" className="text-xs font-bold text-slate-500 uppercase block mb-1">
              {regRole === 'siswa' ? 'Nama Lengkap Siswa' : regRole === 'sekolah' ? 'Nama Lengkap Guru / Hubin' : 'Nama Lengkap Owner / Supervisor'}
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                id="regNama"
                type="text"
                required
                value={regNama}
                onChange={(e) => setRegNama(e.target.value)}
                placeholder={regRole === 'siswa' ? 'Ahmad Fauzi' : regRole === 'sekolah' ? 'Drs. Budi Utomo, M.Pd' : 'Agus Setiawan'}
                className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="regNisNim" className="text-xs font-bold text-slate-500 uppercase block mb-1">
              {regRole === 'siswa' ? 'Nomor Induk Siswa (NIS/NIM)' : 'Nomor Induk Pegawai (NIP) / ID Guru'}
            </label>
            <div className="relative">
              <ShieldCheck className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                id="regNisNim"
                type="text"
                required
                value={regNisNim}
                onChange={(e) => setRegNisNim(e.target.value)}
                placeholder={regRole === 'siswa' ? 'Contoh: 99401726' : 'Contoh: 19850912'}
                className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-505 text-slate-705 bg-white"
              />
            </div>
          </div>

          {regRole === 'siswa' ? (
            <div>
              <label htmlFor="regJurusan" className="text-xs font-bold text-slate-500 uppercase block mb-1">Jurusan Sekolah</label>
              <div className="relative">
                <BookOpen className="absolute left-3 top-3 text-slate-400" size={16} />
                <input
                  id="regJurusan"
                  type="text"
                  required={regRole === 'siswa'}
                  value={regJurusan}
                  onChange={(e) => setRegJurusan(e.target.value)}
                  placeholder="Rekayasa Perangkat Lunak"
                  className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
                />
              </div>
            </div>
          ) : regRole === 'sekolah' ? (
            <div>
              <label htmlFor="regNamaPerusahaan" className="text-xs font-bold text-slate-500 uppercase block mb-1">Nama Sekolah / Lembaga</label>
              <div className="relative">
                <Building className="absolute left-3 top-3 text-slate-400" size={16} />
                <input
                  id="regNamaPerusahaan"
                  type="text"
                  required={regRole === 'sekolah'}
                  value={regNamaPerusahaan}
                  onChange={(e) => setRegNamaPerusahaan(e.target.value)}
                  placeholder="SMKN 1 Jakarta"
                  className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
                />
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="regNamaPerusahaan" className="text-xs font-bold text-slate-500 uppercase block mb-1">Nama Perusahaan Resmi</label>
              <div className="relative">
                <Building className="absolute left-3 top-3 text-slate-400" size={16} />
                <input
                  id="regNamaPerusahaan"
                  type="text"
                  required={regRole === 'perusahaan'}
                  value={regNamaPerusahaan}
                  onChange={(e) => setRegNamaPerusahaan(e.target.value)}
                  placeholder="PT Solusi Digital Indonesia"
                  className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="regEmail" className="text-xs font-bold text-slate-500 uppercase block mb-1">Alamat Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                id="regEmail"
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="budi@siswa.com"
                className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="regPassword" className="text-xs font-bold text-slate-500 uppercase block mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                id="regPassword"
                type="password"
                required
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-sm transition mt-6 flex justify-center items-center gap-1.5"
          >
            <UserPlus2 size={16} />
            Daftar Akun Baru
          </button>
        </form>
      )}

      {/* Info notice about demo seed users */}
      <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-[11px] text-slate-500 space-y-1.5">
        <p className="font-bold flex items-center gap-1 text-slate-600">
          <ShieldCheck size={14} className="text-blue-500" />
          Kredensial Pengujian (Demo):
        </p>
        <div className="grid grid-cols-3 gap-2 mt-1 font-mono text-[9px] leading-snug">
          <div className="bg-white p-1 rounded border border-slate-100">
            <span className="font-black text-blue-600 uppercase block">1. Siswa</span>
            Email: <span className="font-bold">ahmad@siswa.com</span><br />
            NIS: <span className="underline">99401726</span><br />
            Pass: <span className="font-semibold">123456</span>
          </div>
          <div className="bg-white p-1 rounded border border-slate-100">
            <span className="font-black text-purple-600 uppercase block">2. Industri</span>
            Email: <span className="font-bold">agus@perusahaan.com</span><br />
            NIP: <span className="underline">19720815</span><br />
            Pass: <span className="font-semibold">123456</span>
          </div>
          <div className="bg-white p-1 rounded border border-slate-100">
            <span className="font-black text-emerald-600 uppercase block">3. Sekolah</span>
            Email: <span className="font-bold">sekolah@sekolah.com</span><br />
            NIP: <span className="underline">19850912</span><br />
            Pass: <span className="font-semibold">123456</span>
          </div>
        </div>
      </div>
    </div>
  );
}
