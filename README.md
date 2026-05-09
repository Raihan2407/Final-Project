# 🎓 TutorAI — Education Chatbot

**TutorAI** adalah chatbot edukasi berbasis kecerdasan buatan yang dirancang untuk membantu pelajar dan pengembang memahami konsep **Pemrograman** dan **Kecerdasan Buatan (AI)** secara interaktif dan terstruktur.

> **Final Project** — AI Productivity and AI API Integration for Developers  
> Organized by **Hacktiv8** | Author: **Raihan Darma Putra**

---

## 💡 Use Case

TutorAI berfokus pada domain **Edukasi Teknologi**, dengan kemampuan:

- Menjelaskan konsep AI, Machine Learning, dan LLM
- Membantu memahami pemrograman (Python, JavaScript, Node.js, dll.)
- Menjelaskan cara kerja API dan integrasi sistem
- Memberikan rekomendasi topik lanjutan setelah setiap penjelasan
- Mengoreksi dan menjelaskan kode program

---

## ✨ Fitur Unggulan

| Fitur | Keterangan |
|---|---|
| 🧠 **Multi-turn Conversation** | Chatbot mengingat seluruh konteks percakapan (memory) |
| 📚 **Rekomendasi Materi** | Menyarankan topik lanjutan yang relevan setelah menjawab |
| 💬 **Markdown Rendering** | Jawaban dirender lengkap dengan heading, code block, dan list |
| 🎯 **Domain Spesifik** | Fokus pada pemrograman & AI — jawaban akurat dan terarah |
| 📌 **Topik Pintas** | Sidebar berisi tombol topik siap pakai |
| 🔄 **Reset Percakapan** | Tombol untuk memulai sesi percakapan baru |
| ⏱️ **Timestamp Pesan** | Setiap pesan ditampilkan dengan waktu pengiriman |
| 📱 **Responsive** | Tampilan adaptif untuk desktop dan mobile |

---

## ⚙️ Konfigurasi Parameter Gemini

| Parameter | Nilai | Alasan Pemilihan |
|---|---|---|
| `temperature` | `0.7` | Seimbang antara kreatif dan akurat — ideal untuk konteks edukasi |
| `top_p` | `0.90` | Menjaga jawaban tetap fokus dan relevan |
| `top_k` | `40` | Membatasi pilihan token ke 40 teratas untuk konsistensi |
| `maxOutputTokens` | `2048` | Cukup panjang untuk penjelasan detail tanpa berlebihan |
| `systemInstruction` | ✅ | Mendefinisikan persona TutorAI secara eksplisit |

---

## 🛠️ Tech Stack

| Teknologi | Kegunaan |
|---|---|
| **Node.js v18+** | Runtime JavaScript |
| **Express.js** | Backend REST API |
| **@google/genai** | Integrasi Google Gemini 2.5 Flash |
| **dotenv** | Manajemen environment variables |
| **cors** | Mengizinkan cross-origin request |
| **Vanilla JS** | Frontend tanpa framework tambahan |
| **HTML + CSS** | Tampilan antarmuka pengguna |

---

## 📁 Struktur Project

```
tutorai-education-chatbot/
├── index.js              # Backend: Express server + endpoint /api/chat
├── public/
│   ├── index.html        # Frontend: Halaman utama chatbot
│   ├── style.css         # Styling: Desain profesional dengan sidebar
│   └── script.js         # Logic: Fetch API, render markdown, memory
├── .env                  # API Key (tidak di-push ke GitHub)
├── .env.example          # Template file .env
├── .gitignore            # Exclude: .env, node_modules, package-lock.json
├── package.json          # Metadata & dependencies
└── README.md             # Dokumentasi project
```

---

## 🚀 Cara Menjalankan

### 1. Clone repository
```bash
git clone https://github.com/raihandarmaputra/tutorai-education-chatbot.git
cd tutorai-education-chatbot
```

### 2. Install dependencies
```bash
npm install
```

### 3. Buat file `.env`
```bash
cp .env.example .env
```
Isi dengan Gemini API Key kamu:
```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3000
```
> 🔑 Dapatkan API Key gratis di: https://aistudio.google.com/u/0/api-keys

### 4. Jalankan server
```bash
node index.js
```

### 5. Buka di browser
```
http://localhost:3000
```

---

## 📡 API Endpoint

### `POST /api/chat`

Mengirim percakapan ke Gemini AI dan mendapatkan balasan TutorAI.

**Request Body:**
```json
{
  "conversation": [
    { "role": "user", "text": "Jelaskan apa itu Large Language Model?" },
    { "role": "model", "text": "Large Language Model (LLM) adalah..." },
    { "role": "user", "text": "Apa contoh LLM yang populer?" }
  ]
}
```

**Response:**
```json
{
  "result": "Beberapa contoh LLM yang populer antara lain:\n\n1. **Google Gemini** - dikembangkan oleh Google DeepMind..."
}
```

### `GET /api/info`

Menampilkan informasi konfigurasi server.

```json
{
  "app": "TutorAI - Education Chatbot",
  "author": "Raihan Darma Putra",
  "model": "gemini-2.5-flash",
  "parameters": {
    "temperature": 0.7,
    "top_p": 0.90,
    "top_k": 40,
    "maxOutputTokens": 2048
  }
}
```

---

## 🧪 Pengujian dengan Postman

1. Buka **Postman**
2. Method: `POST`
3. URL: `http://localhost:3000/api/chat`
4. Tab: **Body → raw → JSON**
5. Masukkan body request
6. Klik **Send**

---

## 📌 Catatan Penting

- File `.env` **tidak** di-push ke GitHub karena berisi API Key yang bersifat rahasia
- Folder `node_modules` **tidak** di-push — generate ulang dengan `npm install`
- Frontend diakses langsung di `http://localhost:3000` (di-serve oleh Express via `express.static`)

---

## 👨‍💻 Author

**Raihan Darma Putra**  
Final Project — AI Productivity and AI API Integration for Developers  
Organized by Hacktiv8 | Supported by Google.org & Asian Development Bank
