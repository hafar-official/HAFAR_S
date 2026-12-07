(function () {
    if (window.HafarAIInitialized) return;
    window.HafarAIInitialized = true;

    const STORAGE_KEY = "hafar_ai_chat_history_v4";

    // Opsional: isi jika ingin mengaktifkan respon LLM langsung dari browser.
    // Catatan keamanan: untuk web publik di GitHub Pages, batasi API key ketat di Google AI Studio
    // atau gunakan endpoint proxy sendiri agar key tidak mudah disalahgunakan.
    const AI_CONFIG = {
        enabled: false, // ubah ke true jika sudah punya API key & ingin mode AI penuh aktif
        apiKey: "",     // contoh: "AIzaSy..." (biarkan kosong jika memakai proxyUrl)
        proxyUrl: "",   // opsional: URL backend/worker milikmu yang meneruskan ke Gemini API
        model: "gemini-2.5-flash",
        temperature: 0.75
    };

    const HAFAR_SYSTEM_CONTEXT = [
        "Kamu adalah HAFAR AI, asisten percakapan cerdas di web HAFAR'S.",
        "Gaya bahasamu santai, ramah, jelas, dan membantu dalam bahasa Indonesia.",
        "Kamu bisa diajak basa-basi, ngobrol santai, menjawab pertanyaan umum apa saja, maupun menjelaskan hal seputar HAFAR'S.",
        "Informasi inti seputar HAFAR'S:",
        "- Pengembang/pengelola web: Muhammad Farchan Sabiilillah (CryszilaHans).",
        "- Halaman web: Home (index.html), About Us (about.html), Gallery (gallery.html), Video (video.html), Latihan Soal (TKA_Matematika_Wajib.html), dan Privacy & Policy (privacy.html).",
        "- Latihan Soal TKA: memiliki Mode Latihan (5 soal, tidak masuk leaderboard) dan Mode Ujian Resmi (Matematika Wajib 25 soal, Bahasa Indonesia 30 soal, Bahasa Inggris 30 soal; format PG, PGK, dan Benar/Salah matriks; ada timer, anti-cheat, Leaderboard Utama, dan Penalty Board).",
        "- Akun anggota: diakses lewat Sidebar (☰) -> Login / Daftar Anggota menggunakan Firebase Auth.",
        "Jika ada fakta internal HAFAR yang tidak tercantum di atas, jujur katakan belum ada datanya tanpa mengarang."
    ].join("\n");

    const LOCAL_HAFAR_TOPICS = [
        {
            match: ["pembuat", "buat", "bikin", "pendiri", "pengembang", "developer", "kreator", "pemilik"],
            reply:
                "Web dan proyek **HAFAR'S** dikembangkan dan dikelola oleh **Muhammad Farchan Sabiilillah** (**CryszilaHans**). Ada bagian dari proyek atau web HAFAR'S yang mau kamu bahas?"
        },
        {
            match: ["halaman", "menu", "fitur", "navigasi", "hafar", "about", "gallery", "galeri", "video", "privacy"],
            reply:
                "Di **HAFAR'S** ada **Home**, **About Us**, **Gallery**, **Video**, **Latihan Soal** (simulasi & ujian TKA), serta **Privacy & Policy**. Kamu juga bisa masuk sebagai anggota lewat tombol **Login / Daftar Anggota** di sidebar."
        },
        {
            match: ["tka", "ujian", "latihan", "soal", "matematika", "indonesia", "inggris", "leaderboard", "penalty", "curang", "anti-cheat", "anticheat"],
            reply:
                "Di **Latihan Soal TKA**, **Mode Latihan** menyajikan 5 soal uji coba tanpa masuk leaderboard, sedangkan **Mode Ujian Resmi** mengaktifkan timer, anti-cheat, **Leaderboard Utama** (0 pelanggaran), dan **Penalty Board**."
        },
        {
            match: ["login", "masuk", "daftar", "signup", "akun", "anggota", "password", "sandi", "verifikasi", "logout"],
            reply:
                "Akses akun anggota ada di **Sidebar (☰) → Login / Daftar Anggota**. Gunakan email dan password (minimal 6 karakter), atau pilih **Buat akun baru** untuk mendaftar."
        }
    ];

    function normalize(text) {
        return (text || "")
            .toLowerCase()
            .replace(/['’`]/g, "")
            .replace(/[^a-z0-9\s-]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    // Penanganan basa-basi & percakapan ringan langsung tanpa delay
    function handleSmallTalk(rawInput) {
        const clean = normalize(rawInput);
        const words = clean.split(" ").filter(Boolean);

        if (words.length <= 4 && /^(halo|hai|hi|hei|pagi|siang|sore|malam|assalamualaikum|p|tes|test|ping)\b/.test(clean)) {
            return "Halo! Santai saja, mau ngobrol ringan, tanya apa saja, atau bahas seputar **HAFAR'S**? Silakan ketik aja!";
        }

        if (/apa kabar|gimana kabarnya|kabar gimana|sehat ga|lagi apa|ngapain/.test(clean)) {
            return "Kabarku baik dan siap diajak ngobrol! Lagi santai atau lagi ngerjain sesuatu nih? Mau basa-basi, tanya hal umum, atau cek fitur **HAFAR'S**?";
        }

        if (/terima kasih|makasih|thanks|thx|mantap|keren|oke|ok|sip|siap/.test(clean) && words.length <= 4) {
            return "Sama-sama! Kalau ada lagi yang mau ditanyain atau sekadar ngobrol lagi, kabari aja ya.";
        }

        if (/siapa kamu|kamu siapa|nama kamu|lu siapa|bot apa/.test(clean)) {
            return "Aku **HAFAR AI**—bisa diajak basa-basi, jawab pertanyaan macam-macam, sekaligus bantu info seputar **HAFAR'S**.";
        }

        return null;
    }

    function fallbackLocalReply(rawInput) {
        const smallTalk = handleSmallTalk(rawInput);
        if (smallTalk) return smallTalk;

        const clean = normalize(rawInput);
        for (const topic of LOCAL_HAFAR_TOPICS) {
            if (topic.match.some((kw) => clean.includes(normalize(kw)))) {
                return topic.reply;
            }
        }

        if (!AI_CONFIG.enabled || (!AI_CONFIG.apiKey && !AI_CONFIG.proxyUrl)) {
            return (
                "Aku lagi berjalan dalam mode lokal karena konektor API eksternal belum diaktifkan. " +
                "Untuk pertanyaan umum atau obrolan yang lebih luas, aktifkan `AI_CONFIG.enabled = true` dan isi `apiKey` atau `proxyUrl` di `hafar-ai.js`—sementara itu aku tetap bisa bantu jawab hal seputar **HAFAR'S** dan obrolan santai!"
            );
        }

        return "Maaf, koneksi ke layanan AI sedang bermasalah sebentar. Coba kirim ulang pertanyaanmu beberapa saat lagi ya.";
    }

    async function askExternalAI(userMessage, chatHistory) {
        if (!AI_CONFIG.enabled || (!AI_CONFIG.apiKey && !AI_CONFIG.proxyUrl)) {
            return fallbackLocalReply(userMessage);
        }

        const smallTalk = handleSmallTalk(userMessage);
        if (smallTalk) return smallTalk;

        const recentTurns = (chatHistory || [])
            .slice(-8)
            .map((item) => ({
                role: item.role === "me" ? "user" : "model",
                parts: [{ text: item.text }]
            }));

        const payload = {
            systemInstruction: {
                parts: [{ text: HAFAR_SYSTEM_CONTEXT }]
            },
            contents: recentTurns.length > 0
                ? recentTurns
                : [{ role: "user", parts: [{ text: userMessage }] }],
            generationConfig: {
                temperature: AI_CONFIG.temperature
            }
        };

        const endpoint = AI_CONFIG.proxyUrl
            ? AI_CONFIG.proxyUrl
            : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(AI_CONFIG.model)}:generateContent?key=${encodeURIComponent(AI_CONFIG.apiKey)}`;

        const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!candidateText || typeof candidateText !== "string") {
            throw new Error("Empty response");
        }

        return candidateText.trim();
    }

    function formatRichText(text) {
        const escaped = (text || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
        return escaped
            .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
            .replace(/\n/g, "<br>");
    }

    function loadHistory() {
        try {
            const raw = sessionStorage.getItem(STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (_) {
            return [];
        }
    }

    function saveHistory(list) {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(-30)));
        } catch (_) {}
    }

    function injectStyles() {
        if (document.getElementById("hafar-ai-v4-style")) return;
        const style = document.createElement("style");
        style.id = "hafar-ai-v4-style";
        style.textContent = `
            #hafar-ai-fab {
                position: fixed;
                bottom: 20px;
                right: 20px;
                z-index: 9998;
                background: linear-gradient(135deg, #2563eb, #0ea5e9);
                color: #ffffff;
                border: 1px solid rgba(255, 255, 255, 0.22);
                border-radius: 999px;
                padding: 11px 17px;
                font-size: 0.92rem;
                font-weight: 700;
                cursor: pointer;
                box-shadow: 0 8px 24px rgba(14, 165, 233, 0.4);
                display: flex;
                align-items: center;
                gap: 8px;
                transition: transform 0.2s ease, box-shadow 0.2s ease;
            }
            #hafar-ai-fab:hover {
                transform: translateY(-2px);
                box-shadow: 0 12px 28px rgba(37, 99, 235, 0.55);
            }
            #hafar-ai-window {
                position: fixed;
                bottom: 80px;
                right: 20px;
                width: min(385px, calc(100vw - 32px));
                max-height: min(550px, calc(100vh - 105px));
                background: #0f172a;
                color: #f8fafc;
                border: 1px solid rgba(56, 189, 248, 0.35);
                border-radius: 14px;
                box-shadow: 0 18px 42px rgba(0, 0, 0, 0.6);
                z-index: 9999;
                display: none;
                flex-direction: column;
                overflow: hidden;
            }
            #hafar-ai-window.open {
                display: flex;
            }
            .hafar-ai-top {
                background: rgba(30, 41, 59, 0.96);
                padding: 12px 14px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
            }
            .hafar-ai-name {
                margin: 0;
                font-size: 0.95rem;
                font-weight: 700;
                color: #38bdf8;
            }
            .hafar-ai-desc {
                margin: 2px 0 0 0;
                font-size: 0.72rem;
                color: #94a3b8;
            }
            .hafar-ai-actions {
                display: flex;
                align-items: center;
                gap: 6px;
            }
            .hafar-ai-icon-btn {
                background: rgba(15, 23, 42, 0.7);
                border: 1px solid rgba(255, 255, 255, 0.12);
                color: #cbd5e1;
                border-radius: 6px;
                padding: 3px 8px;
                font-size: 0.75rem;
                cursor: pointer;
            }
            .hafar-ai-icon-btn:hover {
                color: #ffffff;
                border-color: #38bdf8;
            }
            .hafar-ai-body {
                padding: 12px;
                overflow-y: auto;
                flex: 1;
                display: flex;
                flex-direction: column;
                gap: 10px;
            }
            .hafar-ai-bubble {
                max-width: 88%;
                padding: 9px 12px;
                border-radius: 10px;
                font-size: 0.85rem;
                line-height: 1.5;
                word-wrap: break-word;
            }
            .hafar-ai-bubble.ai {
                align-self: flex-start;
                background: rgba(30, 41, 59, 0.95);
                border: 1px solid rgba(255, 255, 255, 0.08);
                color: #e2e8f0;
            }
            .hafar-ai-bubble.me {
                align-self: flex-end;
                background: #2563eb;
                color: #ffffff;
            }
            .hafar-ai-suggestions {
                padding: 7px 12px;
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
                background: rgba(15, 23, 42, 0.9);
                border-top: 1px solid rgba(255, 255, 255, 0.06);
            }
            .hafar-ai-tag {
                background: rgba(30, 41, 59, 0.95);
                color: #7dd3fc;
                border: 1px solid rgba(56, 189, 248, 0.3);
                border-radius: 999px;
                padding: 4px 10px;
                font-size: 0.73rem;
                cursor: pointer;
            }
            .hafar-ai-tag:hover {
                background: rgba(56, 189, 248, 0.2);
            }
            .hafar-ai-input-row {
                display: flex;
                gap: 8px;
                padding: 10px 12px;
                border-top: 1px solid rgba(255, 255, 255, 0.1);
                background: #0f172a;
            }
            #hafar-ai-prompt {
                flex: 1;
                padding: 9px 11px;
                border-radius: 8px;
                border: 1px solid #334155;
                background: #1e293b;
                color: #ffffff;
                font-size: 0.85rem;
                outline: none;
            }
            #hafar-ai-prompt:focus {
                border-color: #38bdf8;
            }
            #hafar-ai-submit {
                padding: 9px 14px;
                border-radius: 8px;
                border: none;
                background: #10b981;
                color: #ffffff;
                font-weight: 700;
                font-size: 0.85rem;
                cursor: pointer;
            }
            #hafar-ai-submit:hover {
                background: #059669;
            }
        `;
        document.head.appendChild(style);
    }

    function mountAssistant() {
        if (document.getElementById("hafar-ai-fab")) return;

        const fab = document.createElement("button");
        fab.id = "hafar-ai-fab";
        fab.type = "button";
        fab.innerHTML = "<span>🤖</span><span>HAFAR AI</span>";

        const win = document.createElement("div");
        win.id = "hafar-ai-window";
        win.setAttribute("role", "dialog");
        win.setAttribute("aria-label", "HAFAR AI");

        win.innerHTML = `
            <div class="hafar-ai-top">
                <div>
                    <p class="hafar-ai-name">🤖 HAFAR AI</p>
                    <p class="hafar-ai-desc">Basa-basi, tanya apa saja, & info HAFAR'S</p>
                </div>
                <div class="hafar-ai-actions">
                    <button type="button" class="hafar-ai-icon-btn" id="hafar-ai-clear" title="Hapus riwayat chat">Reset</button>
                    <button type="button" class="hafar-ai-icon-btn" id="hafar-ai-close" title="Tutup">&times;</button>
                </div>
            </div>
            <div class="hafar-ai-body" id="hafar-ai-body"></div>
            <div class="hafar-ai-suggestions" id="hafar-ai-suggestions"></div>
            <form class="hafar-ai-input-row" id="hafar-ai-form">
                <input type="text" id="hafar-ai-prompt" placeholder="Ngobrol, tanya apa saja, atau soal HAFAR..." autocomplete="off" />
                <button type="submit" id="hafar-ai-submit">Kirim</button>
            </form>
        `;

        document.body.appendChild(win);
        document.body.appendChild(fab);

        const bodyEl = document.getElementById("hafar-ai-body");
        const sugEl = document.getElementById("hafar-ai-suggestions");
        const formEl = document.getElementById("hafar-ai-form");
        const promptEl = document.getElementById("hafar-ai-prompt");
        const closeBtn = document.getElementById("hafar-ai-close");
        const clearBtn = document.getElementById("hafar-ai-clear");

        let history = loadHistory();
        let isBusy = false;

        function renderBubble(role, content, isTemp = false) {
            const div = document.createElement("div");
            div.className = `hafar-ai-bubble ${role}`;
            if (isTemp) div.dataset.temp = "1";
            div.innerHTML = formatRichText(content);
            bodyEl.appendChild(div);
            bodyEl.scrollTop = bodyEl.scrollHeight;
            return div;
        }

        function removeTempBubbles() {
            bodyEl.querySelectorAll('[data-temp="1"]').forEach((el) => el.remove());
        }

        function ensureGreeting() {
            if (history.length === 0) {
                const welcome =
                    "Halo! Aku **HAFAR AI**. Bisa diajak basa-basi santai, jawab pertanyaan apa saja, atau bantu seputar **HAFAR'S**. Mau mulai dari mana?";
                history.push({ role: "ai", text: welcome });
                saveHistory(history);
            }
            bodyEl.innerHTML = "";
            history.forEach((m) => renderBubble(m.role, m.text));
        }

        async function ask(questionText) {
            const trimmed = (questionText || "").trim();
            if (!trimmed || isBusy) return;

            isBusy = true;
            history.push({ role: "me", text: trimmed });
            saveHistory(history);
            renderBubble("me", trimmed);

            const typingEl = renderBubble("ai", "Sedang mengetik...", true);

            try {
                const answer = await askExternalAI(trimmed, history);
                removeTempBubbles();
                history.push({ role: "ai", text: answer });
                saveHistory(history);
                renderBubble("ai", answer);
            } catch (_) {
                removeTempBubbles();
                const fallback = fallbackLocalReply(trimmed);
                history.push({ role: "ai", text: fallback });
                saveHistory(history);
                renderBubble("ai", fallback);
            } finally {
                isBusy = false;
            }
        }

        const quickTopics = [
            "Halo, apa kabar?",
            "Siapa pembuat HAFAR'S?",
            "Cara mulai ujian TKA",
            "Bantu jelasin ide / konsep"
        ];

        quickTopics.forEach((q) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "hafar-ai-tag";
            btn.textContent = q;
            btn.addEventListener("click", () => {
                win.classList.add("open");
                ensureGreeting();
                ask(q);
            });
            sugEl.appendChild(btn);
        });

        fab.addEventListener("click", () => {
            win.classList.toggle("open");
            if (win.classList.contains("open")) {
                ensureGreeting();
                promptEl.focus();
            }
        });

        closeBtn.addEventListener("click", () => {
            win.classList.remove("open");
        });

        clearBtn.addEventListener("click", () => {
            history = [];
            sessionStorage.removeItem(STORAGE_KEY);
            ensureGreeting();
        });

        formEl.addEventListener("submit", (e) => {
            e.preventDefault();
            const val = promptEl.value;
            promptEl.value = "";
            ask(val);
        });
    }

    function init() {
        injectStyles();
        mountAssistant();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();