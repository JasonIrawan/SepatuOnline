// =============================================
// SneakerStore Chatbot — via Vercel Proxy
// =============================================

(function () {
  // Memanggil serverless function /api/chat (bukan langsung ke Langflow)
  // API key & URL Langflow disimpan sebagai env variable di Vercel
  const API_URL = '/api/chat';

  // Generate a stable session ID per page load
  const SESSION_ID = crypto.randomUUID();

  // ── DOM ──────────────────────────────────────────────────────────────────
  function createWidget() {
    // Toggle button
    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'chat-toggle-btn';
    toggleBtn.setAttribute('aria-label', 'Buka chatbot');
    toggleBtn.innerHTML = `
      <svg id="chat-icon-open" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="26" height="26">
        <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z"/>
      </svg>
      <svg id="chat-icon-close" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="22" height="22" style="display:none">
        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
      </svg>`;

    // Chat window
    const chatWindow = document.createElement('div');
    chatWindow.id = 'chat-window';
    chatWindow.setAttribute('aria-live', 'polite');
    chatWindow.setAttribute('role', 'dialog');
    chatWindow.setAttribute('aria-label', 'Jendela chatbot');
    chatWindow.innerHTML = `
      <div id="chat-header">
        <div id="chat-header-info">
          <div id="chat-avatar">🤖</div>
          <div>
            <div id="chat-title">SneakerBot</div>
            <div id="chat-status">Online</div>
          </div>
        </div>
        <button id="chat-close-btn" aria-label="Tutup chat">✕</button>
      </div>
      <div id="chat-messages"></div>
      <div id="chat-input-area">
        <input
          type="text"
          id="chat-input"
          placeholder="Tulis pesan..."
          autocomplete="off"
          maxlength="500"
        />
        <button id="chat-send-btn" aria-label="Kirim pesan">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
          </svg>
        </button>
      </div>`;

    document.body.appendChild(toggleBtn);
    document.body.appendChild(chatWindow);

    return { toggleBtn, chatWindow };
  }

  // ── Messaging ─────────────────────────────────────────────────────────────
  function appendMessage(role, text) {
    const messages = document.getElementById('chat-messages');
    const wrapper = document.createElement('div');
    wrapper.classList.add('chat-msg', role === 'user' ? 'msg-user' : 'msg-bot');

    const bubble = document.createElement('div');
    bubble.classList.add('chat-bubble');
    bubble.textContent = text;

    wrapper.appendChild(bubble);
    messages.appendChild(wrapper);
    messages.scrollTop = messages.scrollHeight;
  }

  function showTyping() {
    const messages = document.getElementById('chat-messages');
    const wrapper = document.createElement('div');
    wrapper.classList.add('chat-msg', 'msg-bot');
    wrapper.id = 'typing-indicator';
    wrapper.innerHTML = `<div class="chat-bubble typing-bubble"><span></span><span></span><span></span></div>`;
    messages.appendChild(wrapper);
    messages.scrollTop = messages.scrollHeight;
  }

  function removeTyping() {
    const el = document.getElementById('typing-indicator');
    if (el) el.remove();
  }

  // ── API call ──────────────────────────────────────────────────────────────
  async function sendToBot(userMessage) {
    const payload = {
      input_value: userMessage,
      session_id: SESSION_ID,
    };

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    // Extract text from Langflow response structure
    try {
      const outputs = data?.outputs?.[0]?.outputs?.[0];
      const text =
        outputs?.artifacts?.message ||
        outputs?.outputs?.message?.message?.text ||
        outputs?.results?.message?.text ||
        outputs?.messages?.[0]?.message ||
        null;
      if (text) return text;
    } catch (_) {}

    // Fallback: stringify whatever came back
    return JSON.stringify(data);
  }

  // ── Event wiring ──────────────────────────────────────────────────────────
  function handleSend() {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text) return;

    input.value = '';
    appendMessage('user', text);
    showTyping();

    sendToBot(text)
      .then((reply) => {
        removeTyping();
        appendMessage('bot', reply);
      })
      .catch((err) => {
        removeTyping();
        appendMessage(
          'bot',
          'Maaf, terjadi kesalahan. Pastikan server chatbot sedang berjalan.'
        );
        console.error('[SneakerBot]', err);
      });
  }

  // ── Init ──────────────────────────────────────────────────────────────────
  function init() {
    const { toggleBtn, chatWindow } = createWidget();

    let isOpen = false;

    function openChat() {
      isOpen = true;
      chatWindow.classList.add('open');
      toggleBtn.setAttribute('aria-label', 'Tutup chatbot');
      document.getElementById('chat-icon-open').style.display = 'none';
      document.getElementById('chat-icon-close').style.display = 'block';
      // Show greeting on first open
      if (document.getElementById('chat-messages').children.length === 0) {
        appendMessage('bot', 'Halo! Selamat datang di SneakerStore 👟 Ada yang bisa saya bantu?');
      }
      setTimeout(() => document.getElementById('chat-input').focus(), 300);
    }

    function closeChat() {
      isOpen = false;
      chatWindow.classList.remove('open');
      toggleBtn.setAttribute('aria-label', 'Buka chatbot');
      document.getElementById('chat-icon-open').style.display = 'block';
      document.getElementById('chat-icon-close').style.display = 'none';
    }

    toggleBtn.addEventListener('click', () => (isOpen ? closeChat() : openChat()));
    document.getElementById('chat-close-btn').addEventListener('click', closeChat);

    document.getElementById('chat-send-btn').addEventListener('click', handleSend);
    document.getElementById('chat-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
