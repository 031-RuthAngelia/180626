import React, { useState, useEffect, useRef } from 'react';
import { User } from '../types';
import { 
  MessageSquare, 
  Send, 
  Users, 
  Calendar, 
  Clock, 
  CheckCircle, 
  Plus, 
  Briefcase, 
  MessageCircle, 
  Sparkles,
  HelpCircle,
  PhoneCall
} from 'lucide-react';
import { getTranslation } from '../lib/translations';

interface BimbinganPageProps {
  role: 'siswa' | 'perusahaan';
  user: User;
  bahasa?: string;
}

interface ChatMessage {
  id: number;
  sender: string;
  senderRole: 'siswa' | 'perusahaan';
  message: string;
  time: string;
}

interface ForumTopic {
  id: number;
  author: string;
  title: string;
  body: string;
  likes: number;
  replies: number;
  date: string;
}

interface Appointment {
  id: number;
  siswaNama: string;
  pembimbingNama: string;
  tanggal: string;
  jam: string;
  topik: string;
  status: 'Pending' | 'Disetujui' | 'Batal';
}

export default function BimbinganPage({ role, user, bahasa = 'id' }: BimbinganPageProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'forum' | 'jadwal'>('chat');

  // Load state from localStorage
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const local = localStorage.getItem('magang_chat_messages');
    if (local) return JSON.parse(local);
    return [
      {
        id: 1,
        sender: 'Pak Irwan (Supervisor)',
        senderRole: 'perusahaan',
        message: 'Halo Ahmad Fauzi! Bagaimana kemajuan pengerjaan integrasi Google Drive Anda hari ini? Apakah mendapati kesulitan?',
        time: 'Pukul 09:12'
      },
      {
        id: 2,
        sender: 'Ahmad Fauzi',
        senderRole: 'siswa',
        message: 'Halo Pak Irwan! Penerapan Drive berjalan lancar, sekarang beralih ke validasi file ekspor PDF.',
        time: 'Pukul 09:30'
      }
    ];
  });

  const [forumTopics, setForumTopics] = useState<ForumTopic[]>(() => {
    const local = localStorage.getItem('magang_forum_topics');
    if (local) return JSON.parse(local);
    return [
      {
        id: 1,
        author: 'Rizky Pratama',
        title: 'Bagaimana konfigurasi vite.config pembatasan port 3000?',
        body: 'Halo teman-teman, apakah ada yang tahu cara setup strict port bind di Vite agar selalu mengarah ke port 3000 dan host 0.0.0.0?',
        likes: 8,
        replies: 3,
        date: '2026-06-15'
      },
      {
        id: 2,
        author: 'Ahmad Fauzi',
        title: 'Tips sukses ekspor file ke folder Google Drive di Iframe Sandbox',
        body: 'Rekan-rekan, pastikan window.open dilindungi try/catch atau fallback modal jika browser memblokir trigger pop-up authorization token OAuth Google.',
        likes: 12,
        replies: 5,
        date: '2026-06-14'
      }
    ];
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const local = localStorage.getItem('magang_appointments');
    if (local) return JSON.parse(local);
    return [
      {
        id: 1,
        siswaNama: 'Ahmad Fauzi',
        pembimbingNama: 'Pak Irwan (Supervisor)',
        tanggal: '2026-06-18',
        jam: '10:00',
        topik: 'Demo & presentasi progres tengah periode magang',
        status: 'Disetujui'
      },
      {
        id: 2,
        siswaNama: 'Siti Rahma',
        pembimbingNama: 'Pak Irwan (Supervisor)',
        tanggal: '2026-06-21',
        jam: '14:00',
        topik: 'Konsultasi laporan video presentasi produk',
        status: 'Pending'
      }
    ];
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('magang_chat_messages', JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    localStorage.setItem('magang_forum_topics', JSON.stringify(forumTopics));
  }, [forumTopics]);

  useEffect(() => {
    localStorage.setItem('magang_appointments', JSON.stringify(appointments));
  }, [appointments]);

  // Bottom scroll target
  const chatBottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, activeTab]);

  // Chat Input State
  const [typedMessage, setTypedMessage] = useState('');
  // Scheduling Topic Input state
  const [scTanggal, setScTanggal] = useState('');
  const [scJam, setScJam] = useState('');
  const [scTopik, setScTopik] = useState('');
  // forum thread input state
  const [forumTitle, setForumTitle] = useState('');
  const [forumBody, setForumBody] = useState('');
  const [showForumForm, setShowForumForm] = useState(false);

  const [notif, setNotif] = useState('');

  // Handle send message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;

    const myNewMessage: ChatMessage = {
      id: chatMessages.length + 1,
      sender: user.nama,
      senderRole: role,
      message: typedMessage,
      time: 'Pukul ' + new Date().toTimeString().substring(0, 5)
    };

    setChatMessages(prev => [...prev, myNewMessage]);
    setTypedMessage('');

    // Trigger Supervisor Simulated Autoreply if Student text is sent
    if (role === 'siswa') {
      setTimeout(() => {
        const replyMsg: ChatMessage = {
          id: Date.now(),
          sender: 'Pak Irwan (Supervisor)',
          senderRole: 'perusahaan',
          message: 'Terima kasih atas kabarnya Ahmad Fauzi. Saya sedang menilik log harian Anda. Pertahankan dedikasi Anda!',
          time: 'Pukul ' + new Date().toTimeString().substring(0, 5)
        };
        setChatMessages(prev => [...prev, replyMsg]);
      }, 1500);
    }
  };

  // Submit Schedule Consultation
  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scTanggal || !scJam || !scTopik) {
      alert('Isi data konsultasi secara lengkap!');
      return;
    }

    const newApp: Appointment = {
      id: appointments.length + 1,
      siswaNama: user.nama,
      pembimbingNama: 'Pak Irwan (Supervisor)',
      tanggal: scTanggal,
      jam: scJam,
      topik: scTopik,
      status: 'Pending'
    };

    setAppointments(prev => [newApp, ...prev]);
    setNotif('Jadwal konsultasi berhasil draf & diajukan!');
    setTimeout(() => setNotif(''), 3000);

    setScTanggal('');
    setScJam('');
    setScTopik('');
  };

  // Submit Forum Thread
  const handleForumSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forumTitle || !forumBody) return;

    const newTopic: ForumTopic = {
      id: forumTopics.length + 1,
      author: user.nama,
      title: forumTitle,
      body: forumBody,
      likes: 0,
      replies: 0,
      date: new Date().toISOString().substring(0, 10)
    };

    setForumTopics(prev => [newTopic, ...prev]);
    setNotif('Topik diskusi anyar berhasil disiarkan!');
    setTimeout(() => setNotif(''), 3000);

    setForumTitle('');
    setForumBody('');
    setShowForumForm(false);
  };

  // Supervisor Approves Schedule
  const handleApproveAppointment = (id: number) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'Disetujui' } : a));
    setNotif('Jadwal konsultasi siswa disetujui kantor!');
    setTimeout(() => setNotif(''), 2000);
  };

  const handleCancelAppointment = (id: number) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'Batal' } : a));
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-slate-800">{getTranslation(bahasa, 'guid.title')}</h1>
        <p className="text-slate-500 text-sm">{getTranslation(bahasa, 'guid.sub')}</p>
      </div>

      {notif && (
        <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-250 text-sm font-semibold animate-pulse">
          <span>{notif}</span>
        </div>
      )}

      {/* Sub-navigation tabs */}
      <div className="flex border-b border-slate-200 gap-1 text-xs font-bold bg-white p-1 rounded-xl">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex-1 py-2 px-3 rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'chat' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <MessageSquare size={14} />
          <span>Chat Pembimbing</span>
        </button>
        <button
          onClick={() => setActiveTab('forum')}
          className={`flex-1 py-2 px-3 rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'forum' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Users size={14} />
          <span>Forum Diskusi Internal</span>
        </button>
        <button
          onClick={() => setActiveTab('jadwal')}
          className={`flex-1 py-2 px-3 rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'jadwal' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Calendar size={14} />
          <span>Jadwal Konsultasi</span>
        </button>
      </div>

      {/* CHAT TAB SCREEN */}
      {activeTab === 'chat' && (
        <div className="bg-white border rounded-xl overflow-hidden shadow-sm flex flex-col h-[480px]">
          {/* Chat header */}
          <div className="p-4 border-b bg-slate-50/50 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="font-extrabold text-slate-700 text-xs uppercase">Saluran Komunikasi Langsung</span>
            </div>
            <button
              onClick={() => alert('Menghubungkan panggilan telepon suara ke Pembimbing...')}
              className="text-blue-600 hover:bg-blue-100 px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1 transition"
            >
              <PhoneCall size={12} />
              <span>Hubungi Pembimbing</span>
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-10/40">
            {chatMessages.map((msg) => {
              const isSenderMe = msg.sender === user.nama;
              return (
                <div 
                  key={msg.id} 
                  className={`flex flex-col max-w-[80%] ${isSenderMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                >
                  <span className="text-[9px] text-slate-400 font-bold block mb-1">{msg.sender} • {msg.time}</span>
                  <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                    isSenderMe 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-150'
                  }`}>
                    {msg.message}
                  </div>
                </div>
              );
            })}
            <div ref={chatBottomRef} />
          </div>

          {/* Chat Input form footer */}
          <form onSubmit={handleSendMessage} className="p-3 border-t bg-slate-50 flex gap-2">
            <input
              type="text"
              value={typedMessage}
              onChange={(e) => setTypedMessage(e.target.value)}
              placeholder="Ketik pesan konsultasi Anda di sini..."
              className="flex-1 px-3 py-2 border rounded-xl text-xs text-slate-700 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-2 flex items-center justify-center transition"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      {/* FORUM TAB SCREEN */}
      {activeTab === 'forum' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Utas Obrolan Internal</h3>
            <button
              onClick={() => setShowForumForm(!showForumForm)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[11px] py-1.5 px-3 rounded-lg transition flex items-center gap-1"
            >
              <Plus size={13} />
              <span>{showForumForm ? 'Batal Mengirim' : 'Buat Topik Baru'}</span>
            </button>
          </div>

          {/* Forum Write Thread form */}
          {showForumForm && (
            <form onSubmit={handleForumSubmit} className="bg-white rounded-xl border border-blue-200 p-5 shadow-sm space-y-4">
              <h4 className="font-bold text-slate-800 text-sm">Buka Diskusi Baru</h4>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Judul Topik</label>
                <input
                  type="text"
                  required
                  value={forumTitle}
                  onChange={(e) => setForumTitle(e.target.value)}
                  placeholder="Contoh: Kesulitan setting path PDF"
                  className="px-3 py-1.5 w-full border rounded-lg text-xs bg-white text-slate-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Pesan / Konten Detail</label>
                <textarea
                  required
                  rows={3}
                  value={forumBody}
                  onChange={(e) => setForumBody(e.target.value)}
                  placeholder="Ceritakan kendala atau sharing info secara transparan..."
                  className="px-3 py-1.5 w-full border rounded-lg text-xs bg-white text-slate-700 focus:outline-none"
                />
              </div>

              <div className="text-right">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-1.5 rounded-lg transition"
                >
                  Sebarkan Sekarang
                </button>
              </div>
            </form>
          )}

          {/* Topics List */}
          <div className="divide-y divide-slate-100 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            {forumTopics.map((topic) => (
              <div key={topic.id} className="p-5 hover:bg-slate-50/50 transition space-y-2 text-xs">
                <div className="flex justify-between items-start">
                  <h4 className="font-extrabold text-slate-800 text-sm hover:text-blue-600 transition cursor-pointer">{topic.title}</h4>
                  <span className="text-[10px] text-slate-400 font-mono">{topic.date}</span>
                </div>
                <p className="text-slate-650 leading-relaxed">{topic.body}</p>
                <div className="flex items-center gap-4 text-[11px] font-bold text-slate-400 pt-1.5 mt-2">
                  <span>Oleh: {topic.author}</span>
                  <button onClick={() => alert('Menyukai postingan!')} className="hover:text-blue-600 flex items-center gap-1 transition">
                    <span>👍 {topic.likes}</span>
                  </button>
                  <span className="flex items-center gap-1"><MessageCircle size={13} /> {topic.replies} balasan</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SCHEDULE CONSULTATION TAB SCREEN */}
      {activeTab === 'jadwal' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Schedule Form siswa */}
          {role === 'siswa' && (
            <form onSubmit={handleScheduleSubmit} className="bg-white border rounded-xl p-5 shadow-sm space-y-4 h-fit">
              <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-widest flex items-center gap-1.5"><Clock size={15} className="text-blue-500" /><span>Daftarkan Jadwal</span></h3>
              <p className="text-[11px] text-slate-400 leading-normal mb-2">Ajukan pertemuan video call atau konsultasi tatap muka langsung di kantor pembimbing.</p>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Pilih Tanggal</label>
                <input
                  type="date"
                  required
                  value={scTanggal}
                  onChange={(e) => setScTanggal(e.target.value)}
                  className="px-3 py-1.5 w-full border text-slate-700 bg-white rounded-lg text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Pilih Waktu (Jam)</label>
                <input
                  type="time"
                  required
                  value={scJam}
                  onChange={(e) => setScJam(e.target.value)}
                  className="px-3 py-1.5 w-full border text-slate-700 bg-white rounded-lg text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Topik Utama Pembahasan</label>
                <textarea
                  required
                  rows={2}
                  value={scTopik}
                  onChange={(e) => setScTopik(e.target.value)}
                  placeholder="Review mockup draf 2 atau konsultasi kelayakan laporan pkl..."
                  className="px-3 py-1.5 w-full border text-slate-700 bg-white rounded-lg text-xs focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs transition"
              >
                Booking Jadwal Konsultasi
              </button>
            </form>
          )}

          {/* List of Consultations */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Timeline Pertemuan Bimbingan</h3>

            {appointments.length === 0 ? (
              <div className="bg-white border rounded-xl p-8 text-center text-slate-400 text-xs">
                Belum ada draf konsultasi yang terjadwalkan.
              </div>
            ) : (
              appointments.map((app) => (
                <div key={app.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3 relative hover:border-slate-300 transition text-xs">
                  <div className="flex justify-between items-center border-b pb-2">
                    <span className="font-extrabold text-slate-850 block">{app.tanggal} • {app.jam} WIB</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                      app.status === 'Disetujui' ? 'bg-emerald-100 text-emerald-800' : app.status === 'Batal' ? 'bg-slate-100 text-slate-500' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {app.status}
                    </span>
                  </div>

                  <div className="space-y-1.5 font-medium text-slate-600">
                    <p className="text-slate-800 font-extrabold text-sm">"{app.topik}"</p>
                    <p>Pembimbing: {app.pembimbingNama}</p>
                    {role === 'perusahaan' && <p className="text-blue-600 font-bold">Siswa: {app.siswaNama}</p>}
                  </div>

                  {/* Supervisor decisions */}
                  {role === 'perusahaan' && app.status === 'Pending' && (
                    <div className="pt-2 flex justify-end gap-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleCancelAppointment(app.id)}
                        className="bg-slate-10 loop transition text-slate-500 hover:bg-rose-50 hover:text-rose-600 font-bold text-xs px-2.5 py-1 rounded"
                      >
                        Tolak
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApproveAppointment(app.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-3 py-1 rounded transition flex items-center gap-1 shadow-inner"
                      >
                        <CheckCircle size={12} />
                        <span>Setujui</span>
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
