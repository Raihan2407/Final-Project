// =============================================
// SCRIPT.JS — TutorAI Frontend Logic
// Author  : Raihan Darma Putra
// Fitur   : Multi-turn conversation, memory,
//           markdown render, rekomendasi topik
// =============================================

// === REFERENSI DOM ===
const form             = document.getElementById('chat-form');
const input            = document.getElementById('user-input');
const chatBox          = document.getElementById('chat-box');
const sendBtn          = document.getElementById('send-btn');
const typingIndicator  = document.getElementById('typing-indicator');
const msgCount         = document.getElementById('msg-count');

// === STATE ===
// Menyimpan seluruh riwayat percakapan (memory multi-turn)
let conversationHistory = [];
let totalMessages       = 0;

// =============================================
// INISIALISASI: Tampilkan welcome card saat load
// =============================================
window.addEventListener('load', () => {
  renderWelcome();
});

// =============================================
// FUNGSI: Render welcome card
// =============================================
function renderWelcome() {
  const card = document.createElement('div');
  card.className = 'welcome-card';
  card.id = 'welcome-card';
  card.innerHTML = `
    <span class="welcome-icon">🎓</span>
    <h2 class="welcome-title">Selamat Datang di TutorAI</h2>
    <p class="welcome-desc">
      Saya adalah asisten belajar berbasis AI yang siap membantu Anda memahami 
      konsep <strong>Pemrograman</strong> dan <strong>Kecerdasan Buatan (AI)</strong> 
      dengan penjelasan yang jelas, terstruktur, dan disertai contoh nyata.
    </p>
    <div class="welcome-tags">
      <span class="tag">🤖 Artificial Intelligence</span>
      <span class="tag">💻 Pemrograman</span>
      <span class="tag">🔌 API & Integrasi</span>
      <span class="tag">🧠 Machine Learning</span>
      <span class="tag">⚙️ Node.js</span>
      <span class="tag">📊 Parameter AI</span>
    </div>
  `;
  chatBox.appendChild(card);
}

// =============================================
// EVENT: Submit form (kirim pesan)
// =============================================
form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Hapus welcome card jika masih ada
  const welcomeCard = document.getElementById('welcome-card');
  if (welcomeCard) welcomeCard.remove();

  // 1. Tampilkan pesan user
  appendMessage('user', userMessage);
  input.value = '';
  autoResize();

  // 2. Disable input saat menunggu respons
  setInputState(false);

  // 3. Tambahkan ke riwayat percakapan (memory)
  conversationHistory.push({ role: 'user', text: userMessage });

  // 4. Update counter pesan
  totalMessages++;
  updateMsgCount();

  // 5. Tampilkan typing indicator
  showTyping(true);

  try {
    // 6. Kirim ke backend /api/chat
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation: conversationHistory }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => null);
      throw new Error(errData?.error || `Server error: ${response.status}`);
    }

    const data = await response.json();

    // 7. Tampilkan balasan AI
    showTyping(false);

    if (data && data.result) {
      appendMessage('bot', data.result);
      // Simpan balasan ke riwayat (memory multi-turn)
      conversationHistory.push({ role: 'model', text: data.result });
      totalMessages++;
      updateMsgCount();
    } else {
      appendMessage('bot', '⚠️ Maaf, tidak ada respons yang diterima. Silakan coba kembali.');
    }

  } catch (error) {
    console.error('[TutorAI] Error:', error);
    showTyping(false);
    appendMessage('bot', `⚠️ **Terjadi kesalahan:** ${error.message}\n\nSilakan periksa koneksi Anda dan coba kembali.`);
  } finally {
    setInputState(true);
    input.focus();
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});

// =============================================
// FUNGSI: Render pesan ke chat box
// @param role - 'user' atau 'bot'
// @param text - isi pesan (mendukung markdown)
// =============================================
function appendMessage(role, text) {
  const wrapper = document.createElement('div');
  wrapper.classList.add('msg-wrapper', role === 'user' ? 'user' : 'bot');

  const avatar = document.createElement('div');
  avatar.className = 'msg-avatar';
  avatar.textContent = role === 'user' ? '👤' : '🎓';

  const content = document.createElement('div');
  content.className = 'msg-content';

  const sender = document.createElement('div');
  sender.className = 'msg-sender';
  sender.textContent = role === 'user' ? 'Anda' : 'TutorAI';

  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';

  // Render markdown untuk pesan bot
  if (role === 'bot') {
    bubble.innerHTML = renderMarkdown(text);
  } else {
    bubble.textContent = text;
  }

  const time = document.createElement('div');
  time.className = 'msg-time';
  time.textContent = getTime();

  content.appendChild(sender);
  content.appendChild(bubble);
  content.appendChild(time);

  if (role === 'user') {
    wrapper.appendChild(content);
    wrapper.appendChild(avatar);
  } else {
    wrapper.appendChild(avatar);
    wrapper.appendChild(content);
  }

  chatBox.appendChild(wrapper);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// =============================================
// FUNGSI: Render markdown ke HTML
// Mendukung: bold, italic, heading, code block,
//            inline code, bullet list, numbered list
// =============================================
function renderMarkdown(text) {
  let html = text
    // Escape HTML dasar
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Code block (``` ... ```)
  html = html.replace(/```(\w+)?\n?([\s\S]*?)```/g, (_, lang, code) => {
    return `<pre><code>${code.trim()}</code></pre>`;
  });

  // Inline code (`...`)
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Heading H3 (### ...)
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');

  // Bold (**...**)
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // Italic (*...*)
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');

  // Numbered list (1. ...)
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>[\s\S]*?<\/li>)(\n(?!\d+\.))/g, '<ol>$1</ol>$2');

  // Bullet list (- ... atau * ...)
  html = html.replace(/^[-*] (.+)$/gm, '<li>$1</li>');

  // Wrap consecutive <li> items
  html = html.replace(/(<li>.*?<\/li>\n?)+/gs, (match) => {
    if (match.includes('<ol>')) return match;
    return `<ul>${match}</ul>`;
  });

  // Paragraph: baris kosong jadi pemisah
  html = html
    .split('\n\n')
    .map(block => {
      if (
        block.startsWith('<pre>') ||
        block.startsWith('<ul>') ||
        block.startsWith('<ol>') ||
        block.startsWith('<h3>') ||
        block.startsWith('<li>')
      ) return block;
      return `<p>${block.replace(/\n/g, '<br>')}</p>`;
    })
    .join('');

  return html;
}

// =============================================
// FUNGSI: Tampilkan/sembunyikan typing indicator
// =============================================
function showTyping(visible) {
  typingIndicator.style.display = visible ? 'flex' : 'none';
  if (visible) chatBox.scrollTop = chatBox.scrollHeight;
}

// =============================================
// FUNGSI: Enable/disable form input
// =============================================
function setInputState(enabled) {
  input.disabled    = !enabled;
  sendBtn.disabled  = !enabled;
}

// =============================================
// FUNGSI: Update counter pesan di topbar
// =============================================
function updateMsgCount() {
  const count = conversationHistory.length;
  msgCount.textContent = `${count} pesan dalam sesi ini`;
}

// =============================================
// FUNGSI: Dapatkan waktu saat ini HH:MM
// =============================================
function getTime() {
  const now = new Date();
  return now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

// =============================================
// FUNGSI: Reset seluruh percakapan
// =============================================
function resetChat() {
  conversationHistory = [];
  totalMessages       = 0;
  chatBox.innerHTML   = '';
  msgCount.textContent = '0 pesan dalam sesi ini';
  renderWelcome();
}

// =============================================
// FUNGSI: Set prompt dari tombol topik sidebar
// =============================================
function setPrompt(text) {
  input.value = text;
  input.focus();
  autoResize();
}

// =============================================
// FUNGSI: Auto-resize textarea
// =============================================
function autoResize() {
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 120) + 'px';
}

input.addEventListener('input', autoResize);

// =============================================
// KEYBOARD: Enter = kirim | Shift+Enter = newline
// =============================================
input.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    form.dispatchEvent(new Event('submit'));
  }
});

// =============================================
// EXPOSE ke global scope (dipakai di HTML onclick)
// =============================================
window.resetChat  = resetChat;
window.setPrompt  = setPrompt;
