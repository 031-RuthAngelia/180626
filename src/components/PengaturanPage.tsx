import React, { useState } from 'react';
import { 
  Bell, 
  Lock, 
  ShieldCheck, 
  HelpCircle, 
  Info, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp,
  Globe2
} from 'lucide-react';
import { getTranslation } from '../lib/translations';

interface PengaturanPageProps {
  onLogout: () => void;
  bahasa: string;
  onLanguageChange: (lang: string) => void;
}

export default function PengaturanPage({ onLogout, bahasa, onLanguageChange }: PengaturanPageProps) {
  // States
  const [notif, setNotif] = useState('');
  
  // States for Accordions
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // States for form inputs
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifPush, setNotifPush] = useState(true);
  const [notifWa, setNotifWa] = useState(false);

  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confPass, setConfPass] = useState('');

  const handleSaveNotifications = (e: React.FormEvent) => {
    e.preventDefault();
    setNotif(getTranslation(bahasa, 'set.success_pref'));
    setTimeout(() => setNotif(''), 3000);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPass || !newPass || !confPass) {
      alert(bahasa === 'en' ? 'Please complete all password fields!' : 'Mohon lengkapi seluruh kolom kata sandi!');
      return;
    }
    if (newPass !== confPass) {
      alert(bahasa === 'en' ? 'Confirm new password does not match!' : 'Konfirmasi kata sandi baru tidak cocok!');
      return;
    }

    setNotif(getTranslation(bahasa, 'set.success_pass'));
    setTimeout(() => setNotif(''), 3000);
    setOldPass('');
    setNewPass('');
    setConfPass('');
  };

  const handleLanguageSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onLanguageChange(e.target.value);
    const msg = e.target.value === 'en' ? 'Language modified successfully!' : 'Bahasa berhasil diubah!';
    setNotif(msg);
    setTimeout(() => setNotif(''), 2000);
  };

  const faqs = bahasa === 'en' ? [
    {
      q: 'How do I log attendance using GPS?',
      a: 'Open the "Attendance & Logs" menu in the sidebar, then click "Lock Geofence GPS" to connect to the office coordinates. Next, take a capture selfie of your face at work and click Clock-In.'
    },
    {
      q: 'Why is the Google Drive popup blocked when opened?',
      a: 'Some browsers prevent OAuth popups inside iframe sandboxes. Connect your Google Drive directly from your profile settings or make sure to allow popups in your browser address bar.'
    },
    {
      q: 'How do I download/print my industrial certificate?',
      a: 'Ensure your final thesis report is uploaded and marked as "Approved" by your industry supervisor. Once grades are finalized, the certificate print option in the document list will automatically unlock.'
    }
  ] : [
    {
      q: 'Bagaimana cara melakukan absensi dengan GPS?',
      a: 'Buka menu "Absensi & Kehadiran" di sidebar, lalu klik opsi "Kunci GPS Sekarang" untuk menautkan satelit koordinat kantor. Selanjutnya, ambil selfie foto kerja wajah Anda lalu klik Check-In.'
    },
    {
      q: 'Kenapa popup Google Drive terblokir saat dibuka?',
      a: 'Beberapa web browser melarang inisiasi popup OAuth di iframe sandbox. Hubungkan Drive Anda langsung dari menu profil mandiri, atau pastikan mengizinkan pop-up blocker di menu URL bar.'
    },
    {
      q: 'Bagaimana cara mendapatkan sertifikat prakerin?',
      a: 'Pastikan laporan kerja akhir Anda diunggah dan sudah disetujui (Approved) pembimbing industrinya. Setelah nilai terbit, tombol cetak di menu Dokumentasi akan otomatis aktif.'
    }
  ];

  const toggleFaq = (index: number) => {
    if (openFaq === index) setOpenFaq(null);
    else setOpenFaq(index);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-slate-800">{getTranslation(bahasa, 'set.title')}</h1>
        <p className="text-slate-500 text-sm">{getTranslation(bahasa, 'set.sub')}</p>
      </div>

      {notif && (
        <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-200 flex items-center gap-2 text-sm font-semibold animate-pulse animate-in fade-in duration-200">
          <CheckCircle2 size={18} className="text-emerald-600" />
          <span>{notif}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        {/* Notifications and Localization Card */}
        <div className="space-y-6">
          <form onSubmit={handleSaveNotifications} className="bg-white border rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
              <Bell className="text-blue-500 animate-pulse" size={18} />
              <span>{getTranslation(bahasa, 'set.notif_title')}</span>
            </h2>
            <p className="text-slate-400 text-[11px] leading-relaxed mb-3">{getTranslation(bahasa, 'set.notif_desc')}</p>

            <div className="space-y-3 font-semibold text-slate-700">
              <label htmlFor="notifEmailCheck" className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  id="notifEmailCheck"
                  type="checkbox"
                  checked={notifEmail}
                  onChange={(e) => setNotifEmail(e.target.checked)}
                  className="rounded border-slate-350 focus:ring-0 text-blue-600"
                />
                <span>{getTranslation(bahasa, 'set.notif_email')}</span>
              </label>

              <label htmlFor="notifPushCheck" className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  id="notifPushCheck"
                  type="checkbox"
                  checked={notifPush}
                  onChange={(e) => setNotifPush(e.target.checked)}
                  className="rounded border-slate-350 focus:ring-0 text-blue-600"
                />
                <span>{getTranslation(bahasa, 'set.notif_push')}</span>
              </label>

              <label htmlFor="notifWaCheck" className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  id="notifWaCheck"
                  type="checkbox"
                  checked={notifWa}
                  onChange={(e) => setNotifWa(e.target.checked)}
                  className="rounded border-slate-350 focus:ring-0 text-blue-600"
                />
                <span>{getTranslation(bahasa, 'set.notif_wa')}</span>
              </label>
            </div>

            <div className="pt-2 border-t text-right">
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-4 rounded-lg transition">
                {getTranslation(bahasa, 'set.save_preference')}
              </button>
            </div>
          </form>

          {/* Localization language dropdown */}
          <div className="bg-white border rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="font-extrabold text-slate-808 text-sm flex items-center gap-2">
              <Globe2 className="text-indigo-505 animate-pulse" size={17} />
              <span>{getTranslation(bahasa, 'set.lang_title')}</span>
            </h3>

            <div className="flex items-center gap-2.5">
              <label htmlFor="langSelect" className="text-slate-400 font-bold block whitespace-nowrap">{getTranslation(bahasa, 'set.lang_active')}</label>
              <select
                id="langSelect"
                value={bahasa}
                onChange={handleLanguageSelect}
                className="px-3 py-1.5 border rounded-lg bg-white text-slate-700 font-bold text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="id">Bahasa Indonesia (ID)</option>
                <option value="en">English (US/UK)</option>
              </select>
            </div>
          </div>

          {/* FAQ Area */}
          <div className="bg-white border rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="font-extrabold text-slate-808 text-sm flex items-center gap-2"><HelpCircle size={17} className="text-blue-500" /><span>{getTranslation(bahasa, 'set.help_faq')}</span></h3>
            
            <div className="space-y-2 pt-1">
              {faqs.map((faq, idx) => (
                <div key={idx} className="border border-slate-100 rounded-lg overflow-hidden bg-slate-50/50">
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full p-3 text-left font-bold text-slate-705 bg-slate-50 hover:bg-slate-100/15 transition flex justify-between items-center text-xs"
                  >
                    <span>{faq.q}</span>
                    {openFaq === idx ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  {openFaq === idx && (
                    <div className="p-3 text-slate-600 leading-relaxed border-t bg-white">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Change password, About and Logout */}
        <div className="space-y-6">
          <form onSubmit={handleChangePassword} className="bg-white border rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="font-extrabold text-slate-808 text-sm flex items-center gap-2">
              <Lock className="text-blue-500" size={18} />
              <span>{getTranslation(bahasa, 'set.security_title')}</span>
            </h2>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">{getTranslation(bahasa, 'set.old_pass')}</label>
              <input
                type="password"
                required
                value={oldPass}
                onChange={(e) => setOldPass(e.target.value)}
                placeholder="••••••••"
                className="px-3 py-1.5 w-full border rounded-lg text-xs bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">{getTranslation(bahasa, 'set.new_pass')}</label>
              <input
                type="password"
                required
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder={bahasa === 'en' ? '•••••••• (minimum 8 characters)' : '•••••••• (minimal 8 karakter)'}
                className="px-3 py-1.5 w-full border rounded-lg text-xs bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">{getTranslation(bahasa, 'set.conf_pass')}</label>
              <input
                type="password"
                required
                value={confPass}
                onChange={(e) => setConfPass(e.target.value)}
                placeholder="••••••••"
                className="px-3 py-1.5 w-full border rounded-lg text-xs bg-white text-slate-705 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="text-right">
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-4 rounded-lg transition">
                {getTranslation(bahasa, 'set.change_btn')}
              </button>
            </div>
          </form>

          {/* About us */}
          <div className="bg-white border rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-2"><Info size={18} className="text-indigo-500" /><span>{getTranslation(bahasa, 'set.about_title')}</span></h3>
            
            <div className="text-slate-500 leading-normal space-y-2">
              <p>
                {getTranslation(bahasa, 'set.about_desc')}
              </p>
              <p className="font-mono text-[10px] text-slate-400">
                Created securely within Google AI Studio Cloud Run platform using elegant React SPA architecture under strictly managed client controls.
              </p>
            </div>
          </div>

          {/* Secure Logout Action */}
          <div className="bg-slate-900 text-white border border-slate-900 rounded-xl p-5 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <h4 className="font-extrabold text-sm flex items-center gap-1.5">
                <ShieldCheck className="text-emerald-400" size={17} />
                <span>{getTranslation(bahasa, 'set.logout_box')}</span>
              </h4>
              <p className="text-[10px] text-slate-400">{getTranslation(bahasa, 'set.logout_desc')}</p>
            </div>

            <button
              onClick={onLogout}
              className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs py-2 px-4 rounded-lg transition shadow-sm"
            >
              {getTranslation(bahasa, 'set.logout_btn')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
