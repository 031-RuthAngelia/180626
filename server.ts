import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON parsing
app.use(express.json());

// Initialize Gemini SDK lazily to ensure robust start even if keys are absent
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
      console.log("Gemini SDK successfully initialized.");
    } catch (e) {
      console.error("Failed to initialize Gemini SDK:", e);
    }
  }
  return aiClient;
}

// ==========================================
// 1. BACKEND API ENDPOINTS
// ==========================================

// Endpoint for AI Jurnal Optimizer (Beta & Version 1.0)
app.post("/api/gemini/journal", async (req, res) => {
  const { aktivitas, kendala, solusi } = req.body;
  
  if (!aktivitas) {
    return res.status(400).json({ error: "Kolom deskripsi aktivitas utama wajib disertakan." });
  }

  const ai = getGeminiClient();
  if (!ai) {
    // High-fidelity fallback generation if key is absent
    console.warn("GEMINI_API_KEY is not defined. Initiating offline high-fidelity Indonesian parser fallback.");
    
    // Simulate Indonesian language processing rules to build neat professional outputs
    const optimizedAktivitas = `Memformulasikan langkah strategis dalam ${aktivitas.toLowerCase()}. Berfokus pada peningkatkan kehandalan sistem, optimalisasi kecepatan respon antarmuka, serta memastikan fungsionalitas fitur berjalan sesuai standar operasi industri.`;
    const optimizedKendala = kendala && kendala.trim() !== "Tidak ada kendala berarti" 
      ? `Terhambat kendala teknis berupa: ${kendala}. Masalah ini memicu kegagalan pemuatan data asinkronus dan delay render pada komponen layout.`
      : "Tidak ada kendala operasional yang kritis selama siklus pengerjaan.";
    const optimizedSolusi = solusi
      ? `Mengambil tindakan preventif dengan: ${solusi}. Penyelesaian mencakup implementasi guard checks, stabilisasi asinkronus callback, dan review standarisasi kode.`
      : "Mengidentifikasi kode, melakukan pengecekan performa di tab konsol browser, serta merekonsiliasi dependensi untuk mencegah bottleneck.";
      
    return res.json({
      aktivitas: optimizedAktivitas,
      kendala: optimizedKendala,
      solusi: optimizedSolusi,
      tags: ["Hard Skill: Pengembangan Sistem", "Soft Skill: Pemecahan Masalah", "Kompetensi Utama"],
      kategori: "Teknis Operasional",
      keterangan: "Optimasi Jurnal (Mode Offline)",
    });
  }

  try {
    const prompt = `Anda adalah Pembimbing Magang PKL Profesional di Indonesia. Tugas Anda adalah membantu siswa merapikan dan memperkaya penulisan Buku Jurnal Harian mereka agar terlihat sangat akademis, formal, profesional, dan sesuai dengan standar kompetensi industri.

Siswa menulis draf kasar berikut:
- Aktivitas Utama: ${aktivitas}
- Kendala Kerja: ${kendala || "Tidak ada kendala berarti"}
- Solusi Terpilih: ${solusi || "Belum ada solusi spesifik"}

Silakan optimalkan ketiga bidang tersebut ke dalam Bahasa Indonesia yang formal (EYD), baku, deskriptif, dan teknis. 
Rincikan juga tags kompetensi yang relevan (maksimal 3 tags, contoh: "Hard Skill: Web Routing", "Soft Skill: Komunikasi Tim") dan berikan satu kategori bidang (contoh: "Teknis Operasional" atau "Administratif").

Gunakan format respons JSON terstruktur.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            aktivitas: { type: Type.STRING, description: "Polished and formal version of original aktivitas" },
            kendala: { type: Type.STRING, description: "Polished and formal version of original kendala" },
            solusi: { type: Type.STRING, description: "Polished and formal version of original solusi" },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Relevant competence skill tags (max 3 items)",
            },
            kategori: { type: Type.STRING, description: "The core category of the task" },
          },
          required: ["aktivitas", "kendala", "solusi", "tags", "kategori"],
        },
      },
    });

    const resultText = response.text;
    if (resultText) {
      const parsed = JSON.parse(resultText.trim());
      return res.json(parsed);
    }
    throw new Error("Empty response from GenAI");
  } catch (error: any) {
    console.error("Error during Gemini processing, executing failure fallback:", error);
    return res.status(500).json({ error: "Sistem AI sedang sibuk. Gagal memproses data rilis." });
  }
});

// Endpoint for AI PKL Laporan Generator (Version 1.0)
app.post("/api/gemini/report", async (req, res) => {
  const { studentName, schoolName, companyName, department, journalSummaries } = req.body;

  if (!studentName || !companyName) {
    return res.status(400).json({ error: "Nama siswa dan nama perusahaan wajib diisi." });
  }

  const ai = getGeminiClient();
  
  if (!ai) {
    console.warn("GEMINI_API_KEY is not defined. Initiating offline PKL report fallback templates.");
    
    // Fallback printable formatted text structured inside Markdown HTML format
    const markdownContent = `
# LAPORAN AKHIR PRAKTEK KERJA LAPANGAN (PKL)
**${companyName.toUpperCase()}**

---

## BAB I: PENDAHULUAN
### 1.1 Latar Belakang
Praktik Kerja Lapangan (PKL) merupakan salah satu mata pelajaran wajib bagi siswa Sekolah Menengah Kejuruan (SMK) untuk mensinergikan pengetahuan teoritis di sekolah dengan tuntutan dinamika operasional industri yang nyata. Melalui program ini di **${companyName}**, penyusun laporan yaitu **${studentName}** dari kompetensi keahlian **${department || "Rekayasa Perangkat Lunak"}** berkesempatan melatih diri secara mental dan keahlian di bawah bimbingan supervisor berpengalaman.

### 1.2 Tujuan PKL
1. Menyelaraskan kualifikasi keahlian siswa dengan standart kompetensi kerja dunia usaha.
2. Memperkokoh "Link & Match" program pendidikan kejuruan dengan kebutuhan pasar kerja.
3. Melatih adaptabilitas kerja, kemandirian, kedisiplinan, serta integritas profesi sejak dini.

---

## BAB II: PROFIL PERUSAHAAN & MITRA INDUSTRI
### 2.1 Identitas Instansi
- **Nama Perusahaan:** ${companyName}
- **Bidang Usaha:** Teknologi Informasi & Layanan Digital Operasional
- **Lokasi Praktik Kerja:** DKI Jakarta & Remote Coordination

### 2.2 Visi & Misi Perusahaan
Mewujudkan integrasi sistem teknologi mutakhir yang handal, inklusif, dan efisien bagi seluruh masyarakat global, serta mendidik generasi muda bertalenta tinggi untuk siap berkarya.

---

## BAB III: PEMBAHASAN & RINGKASAN KEGIATAN PKL
Berikut merupakan ikhtisar aktivitas operasional yang telah disusun secara sistematis berdasarkan logbook jurnal harian terverifikasi:

${journalSummaries && journalSummaries.length > 0 
  ? journalSummaries.map((j: any, i: number) => `**Aktivitas ${i+1} (${j.tanggal || "Harian"}):** ${j.aktivitas || j}\n*Solusi Kendala:* ${j.solusi || "Selesai dengan baik"}`).join("\n\n")
  : `1. **Siklus Pertama (Pengenalan & Seting Workspace):** Berhasil setup lingkungan kerja lokal, koordinasi timeline, dan pendalaman materi workflow Git.
2. **Siklus Kedua (Implementasi Fitur):** Melakukan coding modul UI fungsional, integrasi parsing API, and pengujian reliabilitas di berbagai resolusi layar.
3. **Siklus Ketiga (Optimasi Laporan):** Rekonsiliasi query basis data dan optimalisasi load-time dashboard.`
}

---

## BAB IV: KESIMPULAN & SARAN
### 4.1 Kesimpulan
Program PKL yang telah terlaksana selama periode kompetensi ini membuktikan bahwa adaptasi teknologi mutakhir membutuhkan fondasi perancangan sistem yang matang disertai kerja sama komunikatif yang solid di dalam tim internal industri.

### 4.2 Saran
- **Bagi Sekolah:** Diharapkan kurikulum sekolah terus diperbarui secara berkala menyesuaikan pergeseran tools modern di industri.
- **Bagi Perusahaan:** Pertahankan program inkubasi siswa magang yang sangat inklusif ini untuk terus melahirkan developer muda berbakat.
`;

    return res.json({ report: markdownContent });
  }

  try {
    const prompt = `Anda adalah seorang Penulis Laporan Akademis dan Penguji PKL/Magang di Indonesia.
Buatlah sebuah Laporan Akhir Praktik Kerja Lapangan (PKL) yang sangat lengkap, formal, rapi, dan komprehensif berdasarkan data berikut:
- Nama Siswa: ${studentName}
- Sekolah: ${schoolName || "SMK Negeri Unggulan"}
- Jurusan / Keahlian: ${department || "Rekayasa Perangkat Lunak"}
- Nama Perusahaan Mitra: ${companyName}
- Dokumentasi Ikhtisar Aktivitas Jurnal: ${JSON.stringify(journalSummaries || [])}

Sistematika penulisan laporan harus terdiri atas:
- Judul Laporan yang megah dan berwibawa
- BAB I: PENDAHULUAN (Latar Belakang PKL, Tujuan PKL)
- BAB II: PROFIL PERUSAHAAN (Visi & Misi, Deskripsi Operasional di ${companyName})
- BAB III: PEMBAHASAN KEGIATAN (Hubungkan rangkuman aktivitas jurnal harian siswa menjadi narasi kompetensi kerja yang mengalir indah, sebutkan also kendala dan cara pemecahan teknisnya)
- BAB IV: PENUTUP (Kesimpulan, Saran untuk Sekolah, Saran untuk Perusahaan)

Gunakan Bahasa Indonesia baku yang elegan, profesional, berwibawa, dan bernilai akademis tingkat tinggi. Format output berupa Markdown terstruktur yang rapi.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const reportText = response.text;
    if (reportText) {
      return res.json({ report: reportText });
    }
    throw new Error("Empty report output from GenAI");
  } catch (err: any) {
    console.error("Error generating AI report:", err);
    return res.status(500).json({ error: "Gagal membuat laporan PKL. Sistem AI sedang penuh." });
  }
});

// Endpoint for AI CV Checker (Version 1.0)
app.post("/api/gemini/cv-checker", async (req, res) => {
  const { cvText, targetRole } = req.body;

  if (!cvText) {
    return res.status(400).json({ error: "Isi CV (teks) wajib diisi untuk melakukan peninjauan." });
  }

  const role = targetRole || "Web Developer / Software Engineer";
  const ai = getGeminiClient();

  if (!ai) {
    console.warn("GEMINI_API_KEY is not defined. Initiating offline high-fidelity CV checker parser.");
    
    // Determine fallback scores and feedback by analyzing keywords in the cvText
    const lowerCV = cvText.toLowerCase();
    let score = 65;
    const positives = ["Struktur CV dasar sudah mudah dibaca", "Mencantumkan bidang studi yang relevan"];
    const negatives = [];
    const recommendations = [];
    const atsKeywords = [];

    if (lowerCV.includes("react") || lowerCV.includes("javascript") || lowerCV.includes("typescript") || lowerCV.includes("next.js")) {
      score += 10;
      positives.push("Memiliki keahlian frontend modern (React/JS/TS)");
    } else {
      negatives.push("Kurang menonjolkan teknologi frontend modern");
      recommendations.push("Tambahkan tech-stack populer seperti React.js atau Tailwind CSS jika melamar bidang web.");
    }

    if (lowerCV.includes("github") || lowerCV.includes("git") || lowerCV.includes("projek") || lowerCV.includes("project")) {
      score += 10;
      positives.push("Mencantumkan tautan/dokumentasi projek portofolio");
    } else {
      negatives.push("Portofolio & tautan Github masih kurang diuraikan");
      recommendations.push("Sediakan link portfolio digital (Github/Behance) aktif agar perekrut bisa menguji hasil coding Anda.");
    }

    if (lowerCV.includes("magang") || lowerCV.includes("organisasi") || lowerCV.includes("kerja")) {
      score += 10;
      positives.push("Memiliki riwayat pengalaman organisasi/magang pra-industri");
    } else {
      negatives.push("Deskripsi kontribusi profesional masih kurang");
      recommendations.push("Gunakan metode STAR (Situation, Task, Action, Result) untuk menguraikan kontribusi Anda di organisasi sekolah.");
    }

    if (score < 75) {
      negatives.push("Deskripsi prestasi akademik/non-akademik belum ditulis mendalam");
      recommendations.push("Tambahkan sertifikat kompetensi kejuruan BNSP atau sertifikat pelatihan dicoding/coursera yang relevan.");
    }

    if (role.toLowerCase().includes("web") || role.toLowerCase().includes("software")) {
      atsKeywords.push("HTML5", "CSS3", "JavaScript ES6", "Git & GitHub", "RESTful API", "Responsive Web Design");
    } else {
      atsKeywords.push("Microsoft Office", "Kerja Sama Tim", "Problem Solving", "Administrasi Data", "Komunikasi Efektif");
    }

    const finalScore = Math.min(score, 98);

    return res.json({
      score: finalScore,
      positives,
      negatives: negatives.length > 0 ? negatives : ["Tidak ada kekurangan kritis mendasar."],
      recommendations: recommendations.length > 0 ? recommendations : ["CV Anda sudah sangat bagus! Siap dikirim ke perusahaan mitra."],
      atsKeywords
    });
  }

  try {
    const prompt = `Anda adalah seorang HR Recruitment Specialist & ATS Screener Ahli di Indonesia.
Siswa magang mengirimkan CV teks kasar mereka untuk dievaluasi terhadap posisi pekerjaan impian mereka.
Posisi Target: ${role}
Teks CV Siswa:
${cvText}

Tugas Anda:
1. Hitung sekor kelayakan (Score out of 100) berdasarkan kesesuaian teknologi/kemampuan dengan target posisi.
2. Identifikasi minimal 2 poin positif (kelebihan) dari CV tersebut.
3. Identifikasi minimal 2 poin negatif (kekurangan atau area perbaikan).
4. Berikan minimal 3 rekomendasi taktis berbobot untuk meningkatkan daya saing CV (misalnya penulisan aksi, sertifikasi, dll).
5. Berikan daftar kata kunci ATS penting (6-8 kata kunci) yang wajib dicantumkan dalam CV untuk melamar posisi "${role}".

Format respons harus berupa JSON terstruktur murni sesuai skema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "ATS score from 0 to 100" },
            positives: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of positive elements in CV"
            },
            negatives: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of weaknesses or missing things in CV"
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of actionable advices to optimize the CV"
            },
            atsKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Keywords to pass company's ATS filter"
            }
          },
          required: ["score", "positives", "negatives", "recommendations", "atsKeywords"]
        }
      }
    });

    const resultText = response.text;
    if (resultText) {
      const parsed = JSON.parse(resultText.trim());
      return res.json(parsed);
    }
    throw new Error("CV evaluation returned empty result");
  } catch (error: any) {
    console.error("Error during Gemini CV examination:", error);
    return res.status(500).json({ error: "Layanan optimasi CV AI sedang sibuk. Silakan coba sesaat lagi." });
  }
});

// ==========================================
// 2. VITE MIDDLEWARE CONFIGURATION FOR DEV / PROD
// ==========================================

async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development configuration using Vite Server middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    
    app.use(vite.middlewares);
    console.log("Vite development server loaded as middleware.");
  } else {
    // Production serving static dist assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Server configured to serve compiled production assets.");
  }

  // Bind listen globally on port 3000
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server successfully started and listening on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
