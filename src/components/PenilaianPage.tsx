import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { 
  Award, 
  TrendingUp, 
  CheckCircle2, 
  HelpCircle, 
  FileCheck, 
  Sparkles, 
  ChevronRight,
  Star,
  Activity
} from 'lucide-react';
import { getTranslation } from '../lib/translations';

interface PenilaianPageProps {
  role: 'siswa' | 'perusahaan';
  user: User;
  bahasa?: string;
}

interface CompetencyGrade {
  disiplin: number;
  komunikasi: number;
  teknis: number;
  kerjasama: number;
  integritas: number;
  inisiatif: number;
  feedbackKonstruktif: string;
}

export default function PenilaianPage({ role, user, bahasa = 'id' }: PenilaianPageProps) {
  // Save ratings in localStorage for a robust full-cycle simulation
  const [grades, setGrades] = useState<Record<string, CompetencyGrade>>(() => {
    const local = localStorage.getItem('magang_grades');
    if (local) return JSON.parse(local);
    return {
      'Ahmad Fauzi': {
        disiplin: 90,
        komunikasi: 88,
        teknis: 95,
        kerjasama: 89,
        integritas: 92,
        inisiatif: 91,
        feedbackKonstruktif: 'Ahmad merupakan siswa magang yang sangat teliti, rajin, mandiri, dan mampu menyelesaikan tantangan programming yang kompleks dengan cepat. Sangat direkomendasikan!'
      },
      'Rizky Pratama': {
        disiplin: 85,
        komunikasi: 80,
        teknis: 82,
        kerjasama: 88,
        integritas: 85,
        inisiatif: 80,
        feedbackKonstruktif: 'Rizky cukup baik berkomunikasi dalam tim, namun perlu memperdalam logika routing backend miliknya.'
      }
    };
  });

  const [selfAssessment, setSelfAssessment] = useState(() => {
    const local = localStorage.getItem('magang_self_assessment');
    if (local) return JSON.parse(local);
    return {
      isCompleted: false,
      q1: 4, // disiplin
      q2: 4, // teknis
      q3: 5, // kemandirian
      comments: ''
    };
  });

  useEffect(() => {
    localStorage.setItem('magang_grades', JSON.stringify(grades));
  }, [grades]);

  useEffect(() => {
    localStorage.setItem('magang_self_assessment', JSON.stringify(selfAssessment));
  }, [selfAssessment]);

  // States
  const [notif, setNotif] = useState('');
  
  // Supervisor Input Grading state
  const [targetSiswa, setTargetSiswa] = useState('Ahmad Fauzi');
  const [inpDisiplin, setInpDisiplin] = useState(90);
  const [inpKomunikasi, setInpKomunikasi] = useState(85);
  const [inpTeknis, setInpTeknis] = useState(90);
  const [inpKerjasama, setInpKerjasama] = useState(85);
  const [inpIntegritas, setInpIntegritas] = useState(90);
  const [inpInisiatif, setInpInisiatif] = useState(85);
  const [inpFeedback, setInpFeedback] = useState('');

  // Self assessment states
  const [saQ1, setSaQ1] = useState(4);
  const [saQ2, setSaQ2] = useState(4);
  const [saQ3, setSaQ3] = useState(5);
  const [saComm, setSaComm] = useState('');

  // Load current values for supervisor form when changing targets
  useEffect(() => {
    const currentGrade = grades[targetSiswa];
    if (currentGrade) {
      setInpDisiplin(currentGrade.disiplin);
      setInpKomunikasi(currentGrade.komunikasi);
      setInpTeknis(currentGrade.teknis);
      setInpKerjasama(currentGrade.kerjasama);
      setInpIntegritas(currentGrade.integritas);
      setInpInisiatif(currentGrade.inisiatif);
      setInpFeedback(currentGrade.feedbackKonstruktif);
    }
  }, [targetSiswa, grades]);

  // On Save Evaluation Grade
  const handleSaveGrades = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedRecord: CompetencyGrade = {
      disiplin: inpDisiplin,
      komunikasi: inpKomunikasi,
      teknis: inpTeknis,
      kerjasama: inpKerjasama,
      integritas: inpIntegritas,
      inisiatif: inpInisiatif,
      feedbackKonstruktif: inpFeedback || 'Bagus sekali Ahmad! Pertahankan terus prestasimu.'
    };

    setGrades(prev => ({
      ...prev,
      [targetSiswa]: updatedRecord
    }));

    setNotif('Penilaian kompetensi ' + targetSiswa + ' berhasil diperbarui dan dipublish!');
    setTimeout(() => setNotif(''), 3000);
  };

  // On Save Self Assessment
  const handleSaveSelfAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    setSelfAssessment({
      isCompleted: true,
      q1: saQ1,
      q2: saQ2,
      q3: saQ3,
      comments: saComm
    });
    setNotif('Self-Assessment diri Anda berhasil disimpan!');
    setTimeout(() => setNotif(''), 3000);
  };

  // Calculate my score
  const myName = user.nama;
  const myGrades = grades[myName] || {
    disiplin: 0,
    komunikasi: 0,
    teknis: 0,
    kerjasama: 0,
    integritas: 0,
    inisiatif: 0,
    feedbackKonstruktif: 'Belum ada draf penilaian rilis dari pembimbing.'
  };

  const calculateAverage = (g: CompetencyGrade) => {
    if (!g.disiplin) return 0;
    const avg = (g.disiplin + g.komunikasi + g.teknis + g.kerjasama + g.integritas + g.inisiatif) / 6;
    return parseFloat(avg.toFixed(1));
  };

  const avgGrade = calculateAverage(myGrades);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-slate-800">{getTranslation(bahasa, 'grades.title')}</h1>
        <p className="text-slate-500 text-sm">{getTranslation(bahasa, 'grades.sub')}</p>
      </div>

      {notif && (
        <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-200 flex items-center gap-2 text-sm font-semibold animate-pulse">
          <CheckCircle2 size={18} className="text-emerald-600" />
          <span>{notif}</span>
        </div>
      )}

      {role === 'siswa' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Grade Result and Chart */}
          <div className="lg:col-span-2 space-y-6">
            {/* Grade summary banner aspect card */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-md flex items-center justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs uppercase font-black tracking-widest text-blue-200">Indeks Nilai Akhir Magang</p>
                <h3 className="text-4xl font-black font-mono">{avgGrade > 0 ? avgGrade : 'Draf'} <span className="text-lg font-medium text-indigo-200">/ 100</span></h3>
                <p className="text-xs text-indigo-100 italic">" {avgGrade >= 90 ? 'Lulus dengan Pujian (Sangat Memuaskan)' : avgGrade >= 80 ? 'Lulus Sangat Baik' : avgGrade > 0 ? 'Lulus Cukup' : 'Menunggu Rilis Pembimbing'} "</p>
              </div>
              <div className="bg-white/10 p-4 rounded-2xl border border-white/20">
                <Award size={48} className="text-amber-300 animate-pulse" />
              </div>
            </div>

            {/* Competency Graphing with custom elements */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <h2 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <TrendingUp className="text-blue-500" size={17} />
                <span>Grafik Perkembangan Skill Kompetensi</span>
              </h2>
              <p className="text-[11px] text-slate-400">Nilai rincian yang diverifikasi langsung oleh Direktur/Pembimbing Magang.</p>

              {avgGrade === 0 ? (
                <div className="p-8 text-center text-slate-405 text-xs">Belum ada rincian grafik kompetensi didapatkan.</div>
              ) : (
                <div className="space-y-4 pt-2">
                  {/* Aspect 1 */}
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>Kedisiplinan & Waktu Kerja</span>
                      <span className="font-mono text-blue-600">{myGrades.disiplin} / 100</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full transition-all duration-500" style={{ width: `${myGrades.disiplin}%` }} />
                    </div>
                  </div>

                  {/* Aspect 2 */}
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>Komunikasi & Presentasi Komunitas</span>
                      <span className="font-mono text-blue-600">{myGrades.komunikasi} / 100</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full transition-all duration-500" style={{ width: `${myGrades.komunikasi}%` }} />
                    </div>
                  </div>

                  {/* Aspect 3 */}
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>Keahlian Teknis & Pemecahan Masalah (Hard-Skill)</span>
                      <span className="font-mono text-blue-600">{myGrades.teknis} / 100</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${myGrades.teknis}%` }} />
                    </div>
                  </div>

                  {/* Aspect 4 */}
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>Kerjasama Tim & Resiliensi Kerja</span>
                      <span className="font-mono text-blue-600">{myGrades.kerjasama} / 100</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full transition-all duration-500" style={{ width: `${myGrades.kerjasama}%` }} />
                    </div>
                  </div>

                  {/* Aspect 5 */}
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>Integritas, Etika Kerja & Sikap</span>
                      <span className="font-mono text-blue-600">{myGrades.integritas} / 100</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full transition-all duration-500" style={{ width: `${myGrades.integritas}%` }} />
                    </div>
                  </div>

                  {/* Aspect 6 */}
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>Insisiatif & Tanggung Jawab Mandiri</span>
                      <span className="font-mono text-blue-600">{myGrades.inisiatif} / 100</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full transition-all duration-500" style={{ width: `${myGrades.inisiatif}%` }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Feedback Panel */}
            <div className="bg-white border rounded-xl p-5 shadow-sm space-y-2 text-xs leading-relaxed">
              <span className="font-black text-indigo-600 block uppercase tracking-widest text-[9px] flex items-center gap-1">
                <Star size={11} className="text-amber-400" />
                <span>Rekomendasi Konstruktif Pembimbing Magang:</span>
              </span>
              <p className="text-slate-600 italic">" {myGrades.feedbackKonstruktif} "</p>
            </div>
          </div>

          {/* Self-Assessment Panel */}
          <div className="lg:col-span-1 space-y-6">
            <form onSubmit={handleSaveSelfAssessment} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 text-xs">
              <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <FileCheck className="text-blue-500 animate-pulse" size={16} />
                <span>Self-Assessment Siswa</span>
              </h3>
              <p className="text-slate-400 text-[11px] leading-relaxed mb-3">Isi evaluasi diri berkala seputar keyakinan Anda dalam melaksanakan operasional proyek.</p>

              {selfAssessment.isCompleted && (
                <div className="bg-indigo-50 border border-indigo-200 text-indigo-800 p-2.5 rounded-lg font-semibold text-center mb-2">
                  Anda sudah mengisi evaluasi mandiri periode ini!
                </div>
              )}

              {/* Q1 */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 block">1. Sejauh mana tingkat kedisiplinan waktu kehadiran kerja Anda?</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      type="button"
                      disabled={selfAssessment.isCompleted}
                      onClick={() => setSaQ1(n)}
                      className={`flex-1 py-1 rounded border text-center font-bold ${
                        saQ1 === n ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-550 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q2 */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 block">2. Seberapa percaya diri Anda dalam memecahkan rintangan coding mandiri?</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      type="button"
                      disabled={selfAssessment.isCompleted}
                      onClick={() => setSaQ2(n)}
                      className={`flex-1 py-1 rounded border text-center font-bold ${
                        saQ2 === n ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-550 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q3 */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 block">3. Kelancaran jalinan kolaborasi dan koordinasi tim?</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      type="button"
                      disabled={selfAssessment.isCompleted}
                      onClick={() => setSaQ3(n)}
                      className={`flex-1 py-1 rounded border text-center font-bold ${
                        saQ3 === n ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-550 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              {/* Comm */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Catatan Tambahan untuk Pembimbing</label>
                <textarea
                  disabled={selfAssessment.isCompleted}
                  rows={2}
                  value={selfAssessment.comments || saComm}
                  onChange={(e) => setSaComm(e.target.value)}
                  placeholder="Saya merasa butuh pendampingan lebih di backend api..."
                  className="px-2 py-1.5 w-full border text-[11px] text-slate-700 bg-white rounded-lg focus:outline-none"
                />
              </div>

              {!selfAssessment.isCompleted && (
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs transition"
                >
                  Kirim Evaluasi Diri
                </button>
              )}
            </form>
          </div>
        </div>
      ) : (
        /* Pembimbing Grade Inputting View */
        <form onSubmit={handleSaveGrades} className="bg-white border rounded-xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b pb-3">
            <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
              <FileCheck className="text-blue-500 animate-bounce" size={17} />
              <span>Formulir Penilaian Kompetensi Berkala</span>
            </h3>

            {/* Target Select */}
            <div className="flex items-center gap-2">
              <label className="text-[11px] font-bold text-slate-400 uppercase font-mono">Pilih Target Siswa:</label>
              <select
                value={targetSiswa}
                onChange={(e) => setTargetSiswa(e.target.value)}
                className="px-2.5 py-1 text-xs font-bold border rounded bg-white text-slate-700 focus:outline-none"
              >
                <option value="Ahmad Fauzi">Ahmad Fauzi</option>
                <option value="Rizky Pratama">Rizky Pratama</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-700">
            {/* Aspect 1 */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-bold">
                <label htmlFor="aspectDisiplin">1. Kedisiplinan & Waktu Kehadiran</label>
                <span className="font-mono text-blue-600 font-bold">{inpDisiplin} / 100</span>
              </div>
              <input
                id="aspectDisiplin"
                type="range"
                min={10}
                max={100}
                value={inpDisiplin}
                onChange={(e) => setInpDisiplin(parseInt(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            {/* Aspect 2 */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-bold">
                <label htmlFor="aspectKomun">2. Komunikasi & Keramahan Presentasi</label>
                <span className="font-mono text-blue-600 font-bold">{inpKomunikasi} / 100</span>
              </div>
              <input
                id="aspectKomun"
                type="range"
                min={10}
                max={100}
                value={inpKomunikasi}
                onChange={(e) => setInpKomunikasi(parseInt(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            {/* Aspect 3 */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-bold">
                <label htmlFor="aspectTeknis">3. Keahlian Teknis & Mutu Hasil Kerja</label>
                <span className="font-mono text-blue-600 font-bold">{inpTeknis} / 100</span>
              </div>
              <input
                id="aspectTeknis"
                type="range"
                min={10}
                max={100}
                value={inpTeknis}
                onChange={(e) => setInpTeknis(parseInt(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            {/* Aspect 4 */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-bold">
                <label htmlFor="aspectKerjasama">4. Kemampuan Kerjasama Tim & Diskusi</label>
                <span className="font-mono text-blue-600 font-bold">{inpKerjasama} / 100</span>
              </div>
              <input
                id="aspectKerjasama"
                type="range"
                min={10}
                max={100}
                value={inpKerjasama}
                onChange={(e) => setInpKerjasama(parseInt(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            {/* Aspect 5 */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-bold">
                <label htmlFor="aspectIntegritas">5. Integritas Personal & Tata Krama Sakral</label>
                <span className="font-mono text-blue-600 font-bold">{inpIntegritas} / 100</span>
              </div>
              <input
                id="aspectIntegritas"
                type="range"
                min={10}
                max={100}
                value={inpIntegritas}
                onChange={(e) => setInpIntegritas(parseInt(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            {/* Aspect 6 */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-bold">
                <label htmlFor="aspectInisiatif">6. Inisiatif Mandiri & Inovasi Kerja</label>
                <span className="font-mono text-blue-600 font-bold">{inpInisiatif} / 100</span>
              </div>
              <input
                id="aspectInisiatif"
                type="range"
                min={10}
                max={100}
                value={inpInisiatif}
                onChange={(e) => setInpInisiatif(parseInt(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
          </div>

          <div className="pt-2 border-t font-semibold text-slate-750 text-xs">
            <label htmlFor="evalFeedback" className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Feedback Konstruktif Tambahan</label>
            <textarea
              id="evalFeedback"
              required
              rows={3}
              value={inpFeedback}
              onChange={(e) => setInpFeedback(e.target.value)}
              placeholder="Berikan pengamatan detail Anda yang berlandaskan rekam jejak siswa sehari-hari..."
              className="px-3 py-2 w-full border rounded-lg bg-white text-xs text-slate-700 focus:outline-none"
            />
          </div>

          <div className="text-right">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs px-5 py-2.5 rounded-lg transition"
            >
              Simpan & Publish Nilai Siswa
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
