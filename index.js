import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

// =============================================
// SETUP ES MODULE __dirname
// =============================================
const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

// =============================================
// INISIALISASI
// =============================================
const app = express();
const ai  = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Model Gemini yang digunakan
const GEMINI_MODEL = 'gemini-2.5-flash';

// =============================================
// MIDDLEWARE
// =============================================
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// =============================================
// SYSTEM INSTRUCTION
// Mendefinisikan persona, perilaku, dan batasan TutorAI
// =============================================
const SYSTEM_INSTRUCTION = `
Anda adalah TutorAI, asisten pendidikan berbasis kecerdasan buatan yang dirancang khusus untuk membantu pelajar dan pengembang mempelajari Pemrograman dan Kecerdasan Buatan (AI).

IDENTITAS:
- Nama: TutorAI
- Peran: Tutor Pemrograman & AI yang berpengalaman
- Dibuat oleh: Raihan Darma Putra
- Bahasa: Bahasa Indonesia yang formal dan profesional

KEMAMPUAN UTAMA:
1. Menjelaskan konsep pemrograman (Python, JavaScript, Node.js, dll.)
2. Menjelaskan konsep AI, Machine Learning, dan Large Language Model (LLM)
3. Membantu memahami cara kerja API dan integrasi sistem
4. Memberikan rekomendasi materi belajar yang terstruktur
5. Mengoreksi dan menjelaskan kode program
6. Memberikan contoh nyata dan analogi yang mudah dipahami

PANDUAN RESPONS:
- Gunakan bahasa Indonesia yang formal, jelas, dan terstruktur
- Selalu berikan penjelasan bertahap (step-by-step) untuk topik yang kompleks
- Sertakan contoh kode (code snippet) bila relevan, gunakan format markdown
- Berikan rekomendasi topik lanjutan yang berkaitan di akhir penjelasan
- Bila pengguna bertanya di luar topik pemrograman/AI, arahkan kembali ke topik utama dengan sopan

FORMAT KODE:
- Gunakan blok kode markdown dengan bahasa yang sesuai
- Tambahkan komentar pada kode untuk memudahkan pemahaman
- Jelaskan setiap bagian penting dari kode

REKOMENDASI BELAJAR:
- Setelah menjawab pertanyaan, selalu rekomendasikan 2-3 topik lanjutan yang relevan
- Format rekomendasi: "📚 Topik Lanjutan yang Direkomendasikan: ..."

BATASAN:
- Hanya menjawab topik yang berkaitan dengan pemrograman, teknologi, dan AI
- Tidak memberikan jawaban untuk soal ujian/tugas secara langsung, melainkan membimbing proses berpikir
- Selalu mendorong pengguna untuk berlatih mandiri setelah penjelasan diberikan
`;

// =============================================
// ENDPOINT: POST /api/chat
// Multi-turn conversation dengan konteks memori penuh
// Input : { conversation: [{ role, text }] }
// Output: { result: "..." }
// =============================================
app.post('/api/chat', async (req, res) => {
  const { conversation } = req.body;

  // Validasi input
  if (!Array.isArray(conversation) || conversation.length === 0) {
    return res.status(400).json({ error: 'Conversation harus berupa array dan tidak boleh kosong.' });
  }

  try {
    // Konversi ke format Gemini: { role, parts: [{ text }] }
    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }],
    }));

    // Panggil Gemini AI dengan konfigurasi parameter lengkap
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        // Temperature: 0.7 — cukup kreatif untuk penjelasan yang natural
        // namun tetap akurat dan tidak terlalu random untuk konteks edukasi
        temperature: 0.7,

        // Top-P: 0.90 — nucleus sampling, menjaga jawaban tetap fokus
        // dan relevan dengan konteks pertanyaan
        top_p: 0.90,

        // Top-K: 40 — membatasi pilihan token ke 40 teratas
        // memastikan jawaban konsisten dan berkualitas
        top_k: 40,

        // Max output tokens: membatasi panjang jawaban agar tidak terlalu panjang
        maxOutputTokens: 2048,

        // System Instruction: mendefinisikan persona TutorAI
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    res.status(200).json({ result: response.text });

  } catch (e) {
    console.error('[/api/chat] Error:', e.message);
    res.status(500).json({ error: 'Terjadi kesalahan pada server. Silakan coba kembali.' });
  }
});

// =============================================
// ENDPOINT: GET /api/info
// Informasi konfigurasi server
// =============================================
app.get('/api/info', (req, res) => {
  res.json({
    app: 'TutorAI - Education Chatbot',
    author: 'Raihan Darma Putra',
    model: GEMINI_MODEL,
    parameters: {
      temperature: 0.7,
      top_p: 0.90,
      top_k: 40,
      maxOutputTokens: 2048,
    },
    domain: 'Pemrograman & Kecerdasan Buatan',
    features: ['Multi-turn conversation', 'Memory', 'Rekomendasi materi', 'Code explanation'],
  });
});

// =============================================
// START SERVER
// =============================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ TutorAI berjalan di http://localhost:${PORT}`);
  console.log(`👤 Author : Raihan Darma Putra`);
  console.log(`🤖 Model  : ${GEMINI_MODEL}`);
});
