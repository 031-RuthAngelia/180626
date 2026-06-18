import React, { useState } from 'react';
import { Internship, Application, User, Company, Review } from '../types';
import { 
  Search, 
  MapPin, 
  FolderIcon, 
  Clock, 
  Plus, 
  Edit3, 
  Trash2, 
  ChevronLeft, 
  Building,
  CheckCircle,
  AlertCircle,
  Star,
  Users,
  ShieldCheck,
  Send
} from 'lucide-react';

interface JobsListProps {
  viewMode: 'lowongan' | 'lowongan_detail' | 'lowongan_saya' | 'lowongan_buat' | 'lowongan_edit';
  setViewMode: (mode: any) => void;
  user: User;
  companyId?: number;
  companyName?: string;
  lowonganList: Internship[];
  applications: Application[];
  onApply: (internshipId: number) => void;
  onCreateJob: (job: Omit<Internship, 'id' | 'created_at' | 'nama_perusahaan' | 'logo' | 'kuota'> & { kuota: number }) => void;
  onUpdateJob: (job: Internship) => void;
  onDeleteJob: (id: number) => void;
  selectedJobId: number | null;
  setSelectedJobId: (id: number | null) => void;
  companies?: Company[];
  reviews?: Review[];
  onAddReview?: (companyId: number, rating: number, comment: string) => void;
}

export default function JobsList({
  viewMode,
  setViewMode,
  user,
  companyId,
  companyName,
  lowonganList,
  applications,
  onApply,
  onCreateJob,
  onUpdateJob,
  onDeleteJob,
  selectedJobId,
  setSelectedJobId,
  companies = [],
  reviews = [],
  onAddReview
}: JobsListProps) {
  // Search parameters
  const [keyword, setKeyword] = useState('');
  const [selectedBidang, setSelectedBidang] = useState('');

  // Forms for Create / Edit
  const [formJudul, setFormJudul] = useState('');
  const [formBidang, setFormBidang] = useState('IT / Software');
  const [formLokasi, setFormLokasi] = useState('');
  const [formDeskripsi, setFormDeskripsi] = useState('');
  const [formKuota, setFormKuota] = useState(5);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');

  // Selected Internship detail object
  const activeDetail = lowonganList.find(j => j.id === selectedJobId);

  // Set initial form states for editing
  const enterEditMode = (job: Internship) => {
    setSelectedJobId(job.id);
    setFormJudul(job.judul);
    setFormBidang(job.bidang);
    setFormLokasi(job.lokasi);
    setFormDeskripsi(job.deskripsi);
    setFormKuota(job.kuota || 5);
    setViewMode('lowongan_edit');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formJudul || !formLokasi || !formDeskripsi) return;
    onCreateJob({
      company_id: companyId || 99,
      judul: formJudul,
      bidang: formBidang,
      lokasi: formLokasi,
      deskripsi: formDeskripsi,
      kuota: Number(formKuota)
    });
    // Reset forms
    setFormJudul('');
    setFormLokasi('');
    setFormDeskripsi('');
    setFormKuota(5);
    setViewMode('lowongan_saya');
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJobId || !formJudul || !formLokasi || !formDeskripsi) return;
    onUpdateJob({
      id: selectedJobId,
      company_id: companyId || 99,
      nama_perusahaan: companyName || 'PT Solusi Teknologi',
      judul: formJudul,
      bidang: formBidang,
      lokasi: formLokasi,
      deskripsi: formDeskripsi,
      kuota: Number(formKuota),
      created_at: activeDetail?.created_at || new Date().toISOString()
    });
    // Reset forms
    setFormJudul('');
    setFormLokasi('');
    setFormDeskripsi('');
    setFormKuota(5);
    setSelectedJobId(null);
    setViewMode('lowongan_saya');
  };

  // Filter listings
  const filteredJobs = lowonganList.filter(job => {
    const matchesKeyword = 
      job.judul.toLowerCase().includes(keyword.toLowerCase()) ||
      job.deskripsi.toLowerCase().includes(keyword.toLowerCase()) ||
      job.nama_perusahaan.toLowerCase().includes(keyword.toLowerCase());
    
    const matchesBidang = selectedBidang === '' || job.bidang === selectedBidang;
    
    return matchesKeyword && matchesBidang;
  });

  const fieldsOfStudy = Array.from(new Set(lowonganList.map(j => j.bidang)));

  // Render view states
  switch (viewMode) {
    // -------------------------------------------------------------
    // 1. SISWA VIEW: CARI LOWONGAN
    // -------------------------------------------------------------
    case 'lowongan':
      return (
        <div className="space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h1 className="text-2xl font-bold text-slate-800">Cari Tempat PKL</h1>
            <p className="text-slate-500 text-sm">Temukan instansi magang tepercaya sesuai bakat Anda.</p>
          </div>

          {/* Filtering Box */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Cari Kata Kunci</label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Nama posisi, keterampilan, perusahaan..."
                    className="pl-10 pr-4 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Bidang Kerja</label>
                <select
                  value={selectedBidang}
                  onChange={(e) => setSelectedBidang(e.target.value)}
                  className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-700"
                >
                  <option value="">Semua Bidang</option>
                  {fieldsOfStudy.map(bid => (
                    <option key={bid} value={bid}>{bid}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-end gap-2">
                <button 
                  onClick={() => { setKeyword(''); setSelectedBidang(''); }}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-sm font-semibold w-full transition"
                >
                  Reset Filter
                </button>
              </div>
            </div>
          </div>

          {/* Results Grid */}
          {filteredJobs.length === 0 ? (
            <div className="bg-white p-12 rounded-xl border border-slate-200 shadow-sm text-center">
              <img 
                src="https://illustrations.popsy.co/blue/searching.svg" 
                alt="No positions" 
                className="h-40 mx-auto mb-4"
              />
              <h3 className="font-bold text-slate-800 text-lg">Pencarian Tidak Ditemukan</h3>
              <p className="text-slate-500 text-sm max-w-sm mx-auto mt-1">Kami tidak menemukan lowongan yang sesuai kriteria. Cobalah kata kunci lainnya.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredJobs.map(job => {
                // Find company and calculate its verification state
                const companyObj = companies?.find(c => c.id === job.company_id || c.nama_perusahaan.trim().toLowerCase() === job.nama_perusahaan.trim().toLowerCase());
                const isCompanyVerified = companyObj ? (companyObj.isVerified || companyObj.status_verifikasi === 'verified') : false;

                // Calculate ratings
                const companyReviews = reviews.filter(r => r.company_id === job.company_id || r.company_id === companyObj?.id);
                const avgCompanyRating = companyReviews.length > 0 
                  ? (companyReviews.reduce((sum, r) => sum + r.rating, 0) / companyReviews.length).toFixed(1) 
                  : null;

                // Calculate slot quota fill ratios
                const filledSlots = applications.filter(a => a.internship_id === job.id && a.status === 'accepted').length;
                const totalSlots = job.kuota || 5;
                const isFull = filledSlots >= totalSlots;

                return (
                  <div key={job.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col p-5 relative overflow-hidden">
                    {isCompanyVerified && (
                      <div className="absolute top-0 right-0 bg-emerald-500 text-white font-extrabold text-[9px] px-2.5 py-0.6 rounded-bl-lg flex items-center gap-0.5 shadow-xs">
                        <ShieldCheck size={11} />
                        <span>VERIFIED</span>
                      </div>
                    )}

                    <div className="flex justify-between items-start mb-3">
                      <span className="inline-block px-2.5 py-1 text-xs rounded-full bg-blue-50 text-blue-600 font-bold">
                        {job.bidang}
                      </span>
                      <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                        <Clock size={12} />
                        <span>{new Date(job.created_at).toLocaleDateString('id-ID')}</span>
                      </span>
                    </div>

                    <h3 className="font-extrabold text-slate-800 text-lg line-clamp-1 pr-12">{job.judul}</h3>
                    
                    <div className="flex items-center gap-2 mt-2 mb-2">
                      {job.logo ? (
                        <img src={job.logo} alt="Logo" className="w-5 h-5 rounded-full border object-cover" />
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 font-extrabold text-[8px] flex items-center justify-center uppercase shadow-inner">
                          {job.nama_perusahaan.charAt(0)}
                        </div>
                      )}
                      <span className="text-xs text-slate-500 font-medium">{job.nama_perusahaan}</span>
                    </div>

                    {/* Display averages ratings and dynamic quota occupancy */}
                    <div className="flex items-center justify-between text-[11px] mb-4 text-slate-550 border-b border-rose-50/10 pb-2">
                      {avgCompanyRating ? (
                        <span className="text-amber-500 font-black flex items-center gap-1">
                          ★ <span className="text-slate-600">{avgCompanyRating} / 5</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[10px]">Belum ada ulasan</span>
                      )}

                      <span className={`font-mono px-2 py-0.5 rounded text-[10px] font-black ${isFull ? 'bg-rose-50 text-rose-750 border border-rose-100' : 'bg-slate-100 text-slate-605'}`}>
                        {isFull ? '🔥 KUOTA PENUH' : `${filledSlots} / ${totalSlots} KUOTA`}
                      </span>
                    </div>

                    <p className="text-sm text-slate-500 line-clamp-3 mb-6 flex-1">
                      {job.deskripsi}
                    </p>

                    <div className="border-t border-slate-100 pt-3 mt-auto flex items-center justify-between text-xs">
                      <span className="text-slate-600 flex items-center gap-1 font-medium">
                        <MapPin size={14} className="text-rose-500" />
                        <span>{job.lokasi}</span>
                      </span>
                      <button
                        onClick={() => { setSelectedJobId(job.id); setViewMode('lowongan_detail'); }}
                        className="text-blue-600 hover:text-blue-800 font-bold bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg transition"
                      >
                        Detail Lowongan
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );

    // -------------------------------------------------------------
    // 2. SISWA VIEW: DETAIL LOWONGAN
    // -------------------------------------------------------------
    case 'lowongan_detail':
      if (!activeDetail) return null;
      const isApplied = applications.some(a => a.internship_id === activeDetail.id && a.user_id === user.id);
      
      const compObj = companies?.find(c => c.id === activeDetail.company_id || c.nama_perusahaan.trim().toLowerCase() === activeDetail.nama_perusahaan.trim().toLowerCase());
      const isVerified = compObj ? (compObj.isVerified || compObj.status_verifikasi === 'verified') : false;

      // Calculate totals quota capacities 
      const detailFilledSlots = applications.filter(a => a.internship_id === activeDetail.id && a.status === 'accepted').length;
      const detailTotalSlots = activeDetail.kuota || 5;
      const detailIsFull = detailFilledSlots >= detailTotalSlots;

      // Calculate reviews
      const detailReviews = reviews.filter(r => r.company_id === activeDetail.company_id || r.company_id === compObj?.id);
      const detailAvgRating = detailReviews.length > 0 
        ? (detailReviews.reduce((sum, r) => sum + r.rating, 0) / detailReviews.length).toFixed(1)
        : null;

      const handleReviewSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;
        if (onAddReview) {
          onAddReview(compObj?.id || activeDetail.company_id, newRating, newComment);
          setNewComment('');
          setNewRating(5);
        }
      };

      return (
        <div className="space-y-6">
          <button 
            onClick={() => { setSelectedJobId(null); setViewMode('lowongan'); }}
            className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-semibold text-sm transition"
          >
            <ChevronLeft size={16} />
            <span>Kembali ke Pencarian</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Description card */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="inline-block px-2.5 py-1 text-xs rounded-full bg-blue-50 text-blue-600 font-bold">
                        {activeDetail.bidang}
                      </span>
                      {isVerified && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-full bg-emerald-50 text-emerald-600 font-bold border border-emerald-200">
                          <ShieldCheck size={13} />
                          <span>Terverifikasi Sekolah</span>
                        </span>
                      )}
                    </div>
                    <h1 className="text-2xl font-black text-slate-800">{activeDetail.judul}</h1>
                    <p className="text-slate-500 text-sm flex items-center gap-1 mt-1 font-medium">
                      <MapPin size={16} className="text-rose-500" />
                      <span>{activeDetail.lokasi}</span>
                    </p>
                  </div>
                  <div className="text-xs text-slate-400 font-mono hidden sm:block">
                    Diposting: {new Date(activeDetail.created_at).toLocaleDateString('id-ID')}
                  </div>
                </div>

                <hr className="border-slate-100" />

                <div>
                  <h3 className="font-extrabold text-slate-800 text-md mb-3">Deskripsi Pekerjaan & Kualifikasi</h3>
                  <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-line font-medium mb-6">
                    {activeDetail.deskripsi}
                  </div>
                </div>
              </div>

              {/* JURNAL & ULASAN RATING MITRA */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
                <div className="flex justify-between items-center border-b border-slate-150 pb-3">
                  <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-2">
                    <Star className="text-amber-500 fill-amber-500" size={18} />
                    <span>Ulasan & Rating Industri ({detailReviews.length})</span>
                  </h3>
                  {detailAvgRating && (
                    <span className="font-mono font-black text-slate-800 bg-amber-50 text-amber-700 px-3 py-1 rounded-full border border-amber-200 text-xs">
                      ★ {detailAvgRating} / 5.0
                    </span>
                  )}
                </div>

                {/* List of reviews */}
                <div className="space-y-4">
                  {detailReviews.length === 0 ? (
                    <p className="text-xs text-slate-400 italic text-center py-4 bg-slate-50 rounded-lg">Belum ada ulasan siswa untuk industri ini. Jadilah yang pertama memberikan penilaian!</p>
                  ) : (
                    detailReviews.map(rev => (
                      <div key={rev.id} className="p-3.5 bg-slate-50/50 rounded-xl border border-slate-100 space-y-1.5 hover:bg-slate-100/30 transition">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-750 text-xs flex items-center gap-1 font-sans">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                            {rev.nama_siswa}
                          </span>
                          <span className="text-amber-500 font-extrabold text-xs">
                            {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                          </span>
                        </div>
                        <p className="text-slate-600 text-xs leading-relaxed font-semibold">"{rev.komentar}"</p>
                        <p className="text-[10px] text-slate-400 font-mono text-right">{new Date(rev.tanggal).toLocaleDateString('id-ID')}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Submit review form */}
                {user.role === 'siswa' && (
                  <form onSubmit={handleReviewSubmit} className="pt-4 border-t border-slate-100 space-y-3">
                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Tulis Ulasan Anda</h4>
                    <p className="text-[11px] text-slate-400 leading-snug">Bagikan pengalaman Anda magang di perusahaan ini untuk membantu rekan siswa lainnya.</p>
                    
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-bold text-slate-600">Rating Bintang:</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(starNum => (
                          <button
                            type="button"
                            key={starNum}
                            onClick={() => setNewRating(starNum)}
                            className="text-amber-400 hover:scale-110 transition/all duration-150"
                          >
                            <Star size={20} className={starNum <= newRating ? 'fill-amber-500 text-amber-500' : 'text-slate-300'} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Tulis ulasan Anda disini..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        className="flex-1 min-w-0 bg-slate-50 border border-slate-200 rounded-lg text-xs px-3 py-2.5 focus:ring-1 focus:ring-blue-500 outline-none font-medium"
                      />
                      <button
                        type="submit"
                        className="bg-slate-900 text-white font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 hover:bg-slate-800 transition"
                      >
                        <Send size={12} />
                        <span>Kirim</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Application Control & Company Info Card */}
            <div className="space-y-6">
              {/* Profile card and logo */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 text-center relative overflow-hidden">
                {isVerified && (
                  <div className="absolute top-0 right-0 bg-emerald-500 text-white font-black text-[9px] px-2 py-0.5 rounded-bl-lg">
                    TERVERIFIKASI
                  </div>
                )}
                
                {activeDetail.logo ? (
                  <img src={activeDetail.logo} alt="Logo" className="w-16 h-16 rounded-xl border mx-auto mb-3 object-cover shadow-sm bg-slate-50" />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-blue-600 text-white font-black text-3xl flex items-center justify-center mx-auto mb-3 uppercase shadow-md">
                    {activeDetail.nama_perusahaan.charAt(0)}
                  </div>
                )}
                <h3 className="font-extrabold text-slate-800 text-md">{activeDetail.nama_perusahaan}</h3>
                <p className="text-slate-400 text-xs mb-4">Mitra Institusi Industri Resmi</p>
                
                <div className="border-t border-slate-100 pt-3 text-left space-y-2 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <Users size={14} className="text-slate-400" />
                    <strong>Kuota Magang:</strong>
                  </p>
                  <div className="pl-5 font-mono text-slate-850 font-bold">
                    {detailFilledSlots} / {detailTotalSlots} Slot Terisi 
                    {detailIsFull ? (
                      <span className="text-rose-600 block text-[10px] uppercase font-black font-sans leading-none mt-1">⚠️ Kuota Penuh</span>
                    ) : (
                      <span className="text-emerald-600 block text-[10px] uppercase font-black font-sans leading-none mt-1">✓ Tersedia {detailTotalSlots - detailFilledSlots} Slot</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              {user.role === 'siswa' && (
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
                  <h4 className="font-extrabold text-slate-800 text-md">Status Lamaran Anda</h4>
                  
                  {isApplied ? (
                    <div className="space-y-2">
                      <button disabled className="w-full bg-emerald-600 text-white font-bold py-2.5 rounded-lg flex items-center justify-center gap-1.5 opacity-90 text-sm">
                        <CheckCircle size={18} />
                        <span>Anda Sudah Melamar</span>
                      </button>
                      <div className="bg-blue-50 text-blue-600 p-3 rounded-lg flex items-start gap-2 text-xs">
                        <AlertCircle size={16} className="mt-0.5 flex-shrink-0 text-blue-500" />
                        <p className="leading-snug">Lamaran Anda terkirim secara offline ke dashboard perusahaan. Pantau menu Lamaran Saya secara berkala.</p>
                      </div>
                    </div>
                  ) : detailIsFull ? (
                    <div className="space-y-2">
                      <button disabled className="w-full bg-slate-200 text-slate-400 font-black py-2.5 rounded-lg text-sm cursor-not-allowed border border-dashed border-slate-300">
                        Kuota Magang Penuh
                      </button>
                      <div className="bg-rose-50 text-rose-600 p-3 rounded-lg flex items-start gap-2 text-xs">
                        <AlertCircle size={16} className="mt-0.5 flex-shrink-0 text-rose-500" />
                        <p className="leading-snug font-medium">Batas pendaftaran program PKL industri partner telah tercapai maksimal kuota {activeDetail.kuota || 5} orang siswa.</p>
                      </div>
                    </div>
                  ) : (
                    <div>
                      {user.cv_file ? (
                        <button
                          onClick={() => { onApply(activeDetail.id); }}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition text-sm flex items-center justify-center gap-1"
                        >
                          Kirim Lamaran Magang (Sisa {detailTotalSlots - detailFilledSlots} Slot)
                        </button>
                      ) : (
                        <div className="space-y-3">
                          <button disabled className="w-full bg-slate-300 text-slate-500 font-bold py-2.5 rounded-lg text-sm cursor-not-allowed">
                            Kirim Lamaran Magang
                          </button>
                          <div className="bg-amber-50 rounded-lg p-3 border border-amber-200 flex items-start gap-2 text-xs text-amber-700">
                            <AlertCircle size={16} className="mt-0.5 flex-shrink-0 text-amber-500" />
                            <div>
                              <p className="font-bold">CV Kosong</p>
                              <p className="leading-snug mt-0.5">Wajib upload file CV berformat PDF di menu Profil Saya agar dapat melamar.</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      );

    // -------------------------------------------------------------
    // 3. PERUSAHAAN VIEW: LOWONGAN SAYA (LIST)
    // -------------------------------------------------------------
    case 'lowongan_saya':
      return (
        <div className="space-y-6">
          <div className="flex justify-between items-center border-b border-slate-200 pb-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Lowongan Terdaftar</h1>
              <p className="text-slate-500 text-sm">Kelola daftar lowongan PKL yang telah Anda tayangkan.</p>
            </div>
            <button
              onClick={() => { setViewMode('lowongan_buat'); }}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition"
            >
              <Plus size={18} />
              <span>Buat Lowongan</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-bold text-slate-800 text-md">Lowongan Aktif Anda</h2>
            </div>

            {lowonganList.length === 0 ? (
              <div className="p-12 text-center">
                <img 
                  src="https://illustrations.popsy.co/blue/job-application.svg" 
                  alt="No vacancies" 
                  className="h-36 mx-auto mb-4"
                />
                <h4 className="font-bold text-slate-800 text-base">Belum Ada Lowongan</h4>
                <p className="text-slate-500 text-sm max-w-sm mx-auto mt-1">Anda belum menerbitkan lowongan pekerjaan. Mulai temukan bakat terbaik sekolah dengan mempublikasikannya sekarang.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase border-b border-slate-100">
                      <th className="p-4 pl-6">No.</th>
                      <th className="p-4">Nama Posisi</th>
                      <th className="p-4">Bidang</th>
                      <th className="p-4">Lokasi</th>
                      <th className="p-4">Tanggal Buat</th>
                      <th className="p-4 pr-6 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                    {lowonganList.map((job, index) => (
                      <tr key={job.id} className="hover:bg-slate-50/50">
                        <td className="p-4 pl-6 text-slate-400 font-medium font-mono">{index + 1}</td>
                        <td className="p-4 font-bold text-slate-800">{job.judul}</td>
                        <td className="p-4">
                          <span className="inline-block px-2.5 py-1 text-xs rounded-full bg-slate-100 text-slate-600 font-medium">
                            {job.bidang}
                          </span>
                        </td>
                        <td className="p-4 text-slate-600 flex items-center gap-1 mt-2.5">
                          <MapPin size={14} className="text-rose-500" />
                          <span>{job.lokasi}</span>
                        </td>
                        <td className="p-4 font-mono text-xs">{new Date(job.created_at).toLocaleDateString('id-ID')}</td>
                        <td className="p-4 pr-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => enterEditMode(job)}
                              className="text-slate-500 hover:text-blue-600 p-1.5 rounded hover:bg-slate-100 transition"
                              title="Edit Lowongan"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button
                              onClick={() => { if (confirm('Hapus lowongan ini secara permanen?')) onDeleteJob(job.id); }}
                              className="text-slate-500 hover:text-red-600 p-1.5 rounded hover:bg-slate-100 transition"
                              title="Hapus Lowongan"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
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

    // -------------------------------------------------------------
    // 4. PERUSAHAAN VIEW: BUAT LOWONGAN
    // -------------------------------------------------------------
    case 'lowongan_buat':
      return (
        <div className="space-y-6">
          <div className="border-b border-slate-200 pb-4 flex items-center gap-3">
            <button 
              onClick={() => { setViewMode('lowongan_saya'); }}
              className="text-slate-500 hover:text-slate-800 p-1 rounded-lg hover:bg-slate-100 transition"
            >
              <ChevronLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Buat Lowongan</h1>
              <p className="text-slate-500 text-sm">Kemukakan posisi magang baru.</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 max-w-2xl">
            <form onSubmit={handleCreateSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="formJudul" className="text-xs font-bold text-slate-500 uppercase block mb-1">Judul / Posisi Kerja</label>
                  <input
                    type="text"
                    id="formJudul"
                    required
                    value={formJudul}
                    onChange={(e) => setFormJudul(e.target.value)}
                    placeholder="Web Developer Intern, Staff Finance..."
                    className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-700 bg-white"
                  />
                </div>

                <div>
                  <label htmlFor="formBidang" className="text-xs font-bold text-slate-500 uppercase block mb-1">Bidang Kerja</label>
                  <select
                    id="formBidang"
                    required
                    value={formBidang}
                    onChange={(e) => setFormBidang(e.target.value)}
                    className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-705"
                  >
                    <option value="IT / Software">IT / Software</option>
                    <option value="Design & Kreatif">Design & Kreatif</option>
                    <option value="Administrasi / Kantor">Administrasi / Kantor</option>
                    <option value="Perekonomian / Akuntansi">Perekonomian / Akuntansi</option>
                    <option value="Teknik & Otomotif">Teknik & Otomotif</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="formLokasi" className="text-xs font-bold text-slate-500 uppercase block mb-1">Lokasi Kerja</label>
                <input
                  type="text"
                  id="formLokasi"
                  required
                  value={formLokasi}
                  onChange={(e) => setFormLokasi(e.target.value)}
                  placeholder="Bandung, Jawa Barat (Hybrid)"
                  className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-700 bg-white"
                />
              </div>

              <div>
                <label htmlFor="formKuotaInput" className="text-xs font-bold text-slate-500 uppercase block mb-1">Kuota Lowongan Pekerjaan (Siswa)</label>
                <input
                  type="number"
                  id="formKuotaInput"
                  required
                  min={1}
                  max={50}
                  value={formKuota}
                  onChange={(e) => setFormKuota(Number(e.target.value))}
                  className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-700 bg-white"
                />
              </div>

              <div>
                <label htmlFor="formDeskripsi" className="text-xs font-bold text-slate-500 uppercase block mb-1">Deskripsi & Syarat Kualifikasi</label>
                <textarea
                  id="formDeskripsi"
                  required
                  rows={8}
                  value={formDeskripsi}
                  onChange={(e) => setFormDeskripsi(e.target.value)}
                  placeholder="Deskripsikan pekerjaan, lingkup tugas, kriteria keahlian..."
                  className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-700 bg-white"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setViewMode('lowongan_saya')}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm text-white font-semibold transition"
                >
                  Publikasikan Lowongan
                </button>
              </div>
            </form>
          </div>
        </div>
      );

    // -------------------------------------------------------------
    // 5. PERUSAHAAN VIEW: EDIT LOWONGAN
    // -------------------------------------------------------------
    case 'lowongan_edit':
      return (
        <div className="space-y-6">
          <div className="border-b border-slate-200 pb-4 flex items-center gap-3">
            <button 
              onClick={() => { setViewMode('lowongan_saya'); }}
              className="text-slate-500 hover:text-slate-800 p-1 rounded-lg hover:bg-slate-100 transition"
            >
              <ChevronLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Edit Informasi Lowongan</h1>
              <p className="text-slate-500 text-sm">Sesuaikan aspek-aspek lowongan magang/PKL Anda.</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 max-w-2xl">
            <form onSubmit={handleUpdateSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="editJudul" className="text-xs font-bold text-slate-500 uppercase block mb-1">Judul / Posisi Kerja</label>
                  <input
                    type="text"
                    id="editJudul"
                    required
                    value={formJudul}
                    onChange={(e) => setFormJudul(e.target.value)}
                    placeholder="Web Developer Intern..."
                    className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-700 bg-white"
                  />
                </div>

                <div>
                  <label htmlFor="editBidang" className="text-xs font-bold text-slate-500 uppercase block mb-1">Bidang Kerja</label>
                  <select
                    id="editBidang"
                    required
                    value={formBidang}
                    onChange={(e) => setFormBidang(e.target.value)}
                    className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-705"
                  >
                    <option value="IT / Software">IT / Software</option>
                    <option value="Design & Kreatif">Design & Kreatif</option>
                    <option value="Administrasi / Kantor">Administrasi / Kantor</option>
                    <option value="Perekonomian / Akuntansi">Perekonomian / Akuntansi</option>
                    <option value="Teknik & Otomotif">Teknik & Otomotif</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="editLokasi" className="text-xs font-bold text-slate-500 uppercase block mb-1">Lokasi Kerja</label>
                <input
                  type="text"
                  id="editLokasi"
                  required
                  value={formLokasi}
                  onChange={(e) => setFormLokasi(e.target.value)}
                  placeholder="Bandung, Jawa Barat (Hybrid)"
                  className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-700 bg-white"
                />
              </div>

              <div>
                <label htmlFor="editKuotaInput" className="text-xs font-bold text-slate-500 uppercase block mb-1">Kuota Lowongan Pekerjaan (Siswa)</label>
                <input
                  type="number"
                  id="editKuotaInput"
                  required
                  min={1}
                  max={50}
                  value={formKuota}
                  onChange={(e) => setFormKuota(Number(e.target.value))}
                  className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-700 bg-white"
                />
              </div>

              <div>
                <label htmlFor="editDeskripsi" className="text-xs font-bold text-slate-500 uppercase block mb-1">Deskripsi & Syarat Kualifikasi</label>
                <textarea
                  id="editDeskripsi"
                  required
                  rows={8}
                  value={formDeskripsi}
                  onChange={(e) => setFormDeskripsi(e.target.value)}
                  placeholder="Sebutkan deskripsi tugas..."
                  className="px-3 py-2 w-full rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-700 bg-white"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setViewMode('lowongan_saya')}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm text-white font-semibold transition"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      );

    default:
      return null;
  }
}
