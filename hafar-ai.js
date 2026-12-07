(function() {
  if (window.HafarAIInitialized) return;
  window.HafarAIInitialized = true;

  const style = document.createElement('style');
  style.textContent = `
    #hafar-ai-fab {
      position: fixed;
      bottom: 22px;
      right: 22px;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: linear-gradient(135deg, #00f2fe, #4facfe);
      color: #0d0d12;
      border: none;
      font-weight: 800;
      font-size: 13px;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(0, 242, 254, 0.35);
      z-index: 1050;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    #hafar-ai-panel {
      display: none;
      position: fixed;
      bottom: 90px;
      right: 22px;
      width: 340px;
      max-width: calc(100vw - 44px);
      height: 440px;
      background: #161622;
      border: 1px solid rgba(79, 172, 254, 0.3);
      border-radius: 16px;
      box-shadow: 0 14px 36px rgba(0, 0, 0, 0.65);
      z-index: 1050;
      flex-direction: column;
      overflow: hidden;
    }
    #hafar-ai-panel.open { display: flex; }
    .hai-header {
      padding: 12px 16px;
      background: #1e1e2e;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 700;
      color: #4facfe;
    }
    .hai-body {
      flex: 1;
      padding: 14px;
      overflow-y: auto;
      font-size: 0.9rem;
      color: #e2e8f0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .hai-msg {
      padding: 9px 12px;
      border-radius: 10px;
      max-width: 85%;
      line-height: 1.4;
    }
    .hai-msg.bot { background: #232336; align-self: flex-start; }
    .hai-msg.user { background: #4facfe; color: #0d0d12; align-self: flex-end; font-weight: 600; }
    .hai-footer {
      padding: 10px;
      background: #1e1e2e;
      display: flex;
      gap: 8px;
    }
    .hai-footer input {
      flex: 1;
      padding: 8px 12px;
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.12);
      background: #0f0f17;
      color: #fff;
    }
    .hai-footer button {
      padding: 8px 14px;
      border: none;
      border-radius: 8px;
      background: #4facfe;
      color: #0d0d12;
      font-weight: 700;
      cursor: pointer;
    }
  `;
  document.head.appendChild(style);

  const fab = document.createElement('button');
  fab.id = 'hafar-ai-fab';
  fab.textContent = 'AI';
  fab.title = 'Tanya HAFAR AI';

  const panel = document.createElement('div');
  panel.id = 'hafar-ai-panel';
  panel.innerHTML = `
    <div class="hai-header">
      <span>HAFAR AI Assistant</span>
      <span id="hai-close" style="cursor:pointer;font-size:18px;">&times;</span>
    </div>
    <div class="hai-body" id="hai-messages">
      <div class="hai-msg bot">Halo! Ada yang bisa dibantu di website HAFAR'S atau latihan soal TKA?</div>
    </div>
    <div class="hai-footer">
      <input type="text" id="hai-input" placeholder="Ketik pesan..." />
      <button id="hai-send">Kirim</button>
    </div>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  fab.onclick = () => panel.classList.toggle('open');
  panel.querySelector('#hai-close').onclick = () => panel.classList.remove('open');

  function sendMsg() {
    const input = panel.querySelector('#hai-input');
    const body = panel.querySelector('#hai-messages');
    const text = input.value.trim();
    if (!text) return;

    const userDiv = document.createElement('div');
    userDiv.className = 'hai-msg user';
    userDiv.textContent = text;
    body.appendChild(userDiv);
    input.value = '';

    const botDiv = document.createElement('div');
    botDiv.className = 'hai-msg bot';
    const lower = text.toLowerCase();
    if (lower.includes('galeri') || lower.includes('foto')) {
      botDiv.textContent = "Kamu bisa melihat dan mengunggah foto di menu Gallery setelah login.";
    } else if (lower.includes('video')) {
      botDiv.textContent = "Menu Videos mendukung pemutaran video YouTube reguler maupun Shorts secara portrait/landscape.";
    } else if (lower.includes('tka') || lower.includes('ujian') || lower.includes('soal')) {
      botDiv.textContent = "Buka halaman TKA untuk latihan soal Matematika, Bahasa Indonesia, dan Bahasa Inggris lengkap dengan pembahasan.";
    } else {
      botDiv.textContent = "Siap! Silakan jelajahi fitur Gallery, Videos, atau Uji TKA di menu navigasi HAFAR'S.";
    }
    body.appendChild(botDiv);
    body.scrollTop = body.scrollHeight;
  }

  panel.querySelector('#hai-send').onclick = sendMsg;
  panel.querySelector('#hai-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMsg();
  });
})();