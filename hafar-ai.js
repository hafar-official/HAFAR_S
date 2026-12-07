(function () {
    if (window.HafarAIInitialized) return;
    window.HafarAIInitialized = true;

    const knowledgeBase = [
        {
            id: "halo",
            keywords: ["halo", "hai", "hi", "pagi", "siang", "sore", "malam", "assalamualaikum", "p", "woi", "bot", "ai"],
            priority: 1,
            answer: "Halo! Aku **HAFAR AI**, asisten web HAFAR'S. Kamu bisa tanya soal fitur web, cara mulai latihan/ujian TKA, aturan leaderboard & anti-cheat, galeri/video, atau akses akun anggota."
        },
        {
            id: "fitur_web",
            keywords: ["fitur", "halaman", "menu", "web ini", "apa saja", "tentang web", "navigasi", "hafar"],
            priority: 2,
            answer: "Di web **HAFAR'S** tersedia beberapa halaman utama:\n• **Home** (`index.html`): Beranda utama.\n• **About Us** (`about.html`): Profil & informasi HAFAR'S.\n• **Gallery** (`gallery.html`): Koleksi foto/gambar.\n• **Video** (`video.html`): Koleksi video.\n• **Latihan Soal** (`TKA_Matematika_Wajib.html`): Simulasi & ujian TKA (Matematika Wajib, Bahasa Indonesia, Bahasa Inggris) lengkap dengan Leaderboard & Penalty Board.\n• **Privacy & Policy** (`privacy.html`): Kebijakan privasi."
        },
        {
            id: "tka_mode",
            keywords: ["ujian", "latihan", "tka", "mulai", "soal", "matematika", "indonesia", "inggris", "mode", "skor", "nilai"],
            priority: 3,
            answer: "Untuk mengerjakan **Latihan Soal TKA**, buka menu **Latihan Soal**, isi **Nama** dan **Asal**, lalu pilih mode:\n• **Mode Latihan**: 5 soal uji coba, tidak masuk leaderboard.\n• **Mode Ujian Resmi**: Matematika 25 soal, B. Indonesia & B. Inggris masing-masing 30 soal (campuran PG, PGK, dan Benar/Salah), aktifkan timer & anti-cheat, serta tercatat ke leaderboard."
        },
        {
            id: "anticheat_leaderboard",
            keywords: ["curang", "kecurangan", "anti-cheat", "anticheat", "penalti", "penalty", "leaderboard", "peringkat", "pindah tab", "keluar", "waktu", "cancel", "batal"],
            priority: 3,
            answer: "Pada **Mode Ujian Resmi**:\n• Berpindah tab, menyembunyikan tab, atau meninggalkan halaman ujian bisa terdeteksi sistem anti-cheat dan mengurangi waktu/mencatat pelanggaran ke **Penalty Board**.\n• Skor yang bersih tanpa pelanggaran masuk ke **Leaderboard Utama** per mata pelajaran.\n• Membatalkan konfirmasi selesai ujian tidak memicu penalti."
        },
        {
            id: "akun_login",
            keywords: ["login", "daftar", "sign up", "akun", "anggota", "kontributor", "password", "sandi", "verifikasi", "email", "logout"],
            priority: 3,
            answer: "Untuk akses kontributor/anggota:\n1. Buka **Sidebar (☰)** lalu klik **Login / Daftar Anggota**.\n2. Masukkan **Email** dan **Password** (minimal 6 karakter).\n3. Jika mendaftar akun baru, klik **Buat akun baru**, isi konfirmasi password, dan cek email verifikasi (termasuk folder Spam)."
        },
        {
            id: "gallery_video",
            keywords: ["galeri", "gallery", "foto", "gambar", "video", "upload", "unggah", "media"],
            priority: 2,
            answer: "Halaman **Gallery** menampilkan koleksi foto dan halaman **Video** menampilkan koleksi video HAFAR'S. Anggota/kontributor yang sudah login dapat mengelola media sesuai akses yang tersedia di halaman terkait."
        },
        {
            id: "privacy",
            keywords: ["privasi", "privacy", "policy", "data", "cache", "localstorage", "firebase", "aman"],
            priority: 2,
            answer: "Detail pengelolaan data dan privasi bisa kamu baca di halaman **Privacy & Policy** (`privacy.html`). Data peringkat simulasi dapat tersimpan lokal di browser (`localStorage`) dan tersinkronisasi ke Firebase saat mode ujian."
        },
        {
            id: "bantuan",
            keywords: ["bantuan", "help", "tolong", "bingung", "cara", "pakai", "panduan", "menu bantuan"],
            priority: 1,
            answer: "Aku bisa bantu jawab pertanyaan seputar:\n• Cara mulai & mode **Latihan Soal TKA**\n• Aturan **Leaderboard & Anti-Cheat**\n• Cara **Login / Daftar Akun Anggota**\n• Navigasi **Gallery, Video, About Us, & Privacy**"
        }
    ];

    const quickPrompts = [
        "Fitur web ini apa saja?",
        "Cara mulai ujian TKA",
        "Aturan anti-cheat & leaderboard",
        "Cara login / daftar akun"
    ];

    function normalizeText(str) {
        return (str || "")
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function getBotReply(rawInput) {
        const clean = normalizeText(rawInput);
        if (!clean) {
            return "Ketik pertanyaanmu dulu ya, misalnya tentang *cara mulai ujian*, *leaderboard*, atau *login anggota*.";
        }

        const words = clean.split(" ");
        let bestMatch = null;
        let bestScore = 0;

        for (const item of knowledgeBase) {
            let score = 0;
            for (const kw of item.keywords) {
                const kwClean = normalizeText(kw);
                if (!kwClean) continue;

                if (clean === kwClean) {
                    score += 10;
                } else if (kwClean.includes(" ") && clean.includes(kwClean)) {
                    score += 7;
                } else if (words.includes(kwClean)) {
                    score += 4;
                } else if (kwClean.length >= 4 && clean.includes(kwClean)) {
                    score += 2;
                }
            }

            if (score > 0) {
                score += (item.priority || 1) * 0.25;
            }

            if (score > bestScore) {
                bestScore = score;
                bestMatch = item;
            }
        }

        if (bestMatch && bestScore >= 2) {
            return bestMatch.answer;
        }

        return "Maaf, aku belum menemukan jawaban spesifik untuk pertanyaan itu di panduan web HAFAR'S. Coba tanyakan soal **fitur web**, **latihan/ujian TKA**, **anti-cheat & leaderboard**, atau **login akun**.";
    }

    function formatMessageText(text) {
        const escaped = text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
        return escaped
            .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
            .replace(/\n/g, "<br>");
    }

    function injectStyles() {
        if (document.getElementById("hafar-ai-styles")) return;
        const style = document.createElement("style");
        style.id = "hafar-ai-styles";
        style.textContent = `
            #hafar-ai-fab {
                position: fixed;
                bottom: 20px;
                right: 20px;
                z-index: 9998;
                background: linear-gradient(135deg, #2563eb, #0284c7);
                color: #ffffff;
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: 999px;
                padding: 12px 18px;
                font-size: 0.95rem;
                font-weight: 700;
                cursor: pointer;
                box-shadow: 0 8px 24px rgba(2, 132, 199, 0.45);
                display: flex;
                align-items: center;
                gap: 8px;
                transition: transform 0.2s ease, box-shadow 0.2s ease;
            }
            #hafar-ai-fab:hover {
                transform: translateY(-2px);
                box-shadow: 0 12px 28px rgba(37, 99, 235, 0.55);
            }
            #hafar-ai-panel {
                position: fixed;
                bottom: 82px;
                right: 20px;
                width: min(360px, calc(100vw - 32px));
                max-height: min(520px, calc(100vh - 110px));
                background: #0f172a;
                color: #f8fafc;
                border: 1px solid rgba(56, 189, 248, 0.35);
                border-radius: 14px;
                box-shadow: 0 18px 40px rgba(0, 0, 0, 0.55);
                z-index: 9999;
                display: none;
                flex-direction: column;
                overflow: hidden;
                font-family: inherit;
            }
            #hafar-ai-panel.open {
                display: flex;
            }
            .hafar-ai-header {
                background: rgba(30, 41, 59, 0.95);
                padding: 12px 14px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                display: flex;
                align-items: center;
                justify-content: space-between;
            }
            .hafar-ai-title {
                font-weight: 700;
                font-size: 0.95rem;
                color: #38bdf8;
                margin: 0;
            }
            .hafar-ai-sub {
                font-size: 0.75rem;
                color: #94a3b8;
                margin: 2px 0 0 0;
            }
            .hafar-ai-close {
                background: transparent;
                border: none;
                color: #cbd5e1;
                font-size: 1.35rem;
                line-height: 1;
                cursor: pointer;
                padding: 2px 6px;
            }
            .hafar-ai-close:hover {
                color: #ffffff;
            }
            .hafar-ai-messages {
                padding: 12px;
                overflow-y: auto;
                flex: 1;
                display: flex;
                flex-direction: column;
                gap: 10px;
            }
            .hafar-ai-msg {
                max-width: 86%;
                padding: 9px 12px;
                border-radius: 10px;
                font-size: 0.86rem;
                line-height: 1.48;
                word-wrap: break-word;
            }
            .hafar-ai-msg.bot {
                align-self: flex-start;
                background: rgba(30, 41, 59, 0.95);
                border: 1px solid rgba(255, 255, 255, 0.08);
                color: #e2e8f0;
            }
            .hafar-ai-msg.user {
                align-self: flex-end;
                background: #2563eb;
                color: #ffffff;
                font-weight: 500;
            }
            .hafar-ai-quick {
                padding: 6px 12px 8px 12px;
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
                border-top: 1px solid rgba(255, 255, 255, 0.06);
                background: rgba(15, 23, 42, 0.85);
            }
            .hafar-ai-chip {
                background: rgba(30, 41, 59, 0.9);
                color: #7dd3fc;
                border: 1px solid rgba(56, 189, 248, 0.3);
                border-radius: 999px;
                padding: 4px 10px;
                font-size: 0.74rem;
                cursor: pointer;
                transition: background 0.15s ease;
            }
            .hafar-ai-chip:hover {
                background: rgba(56, 189, 248, 0.2);
            }
            .hafar-ai-form {
                display: flex;
                gap: 8px;
                padding: 10px 12px;
                border-top: 1px solid rgba(255, 255, 255, 0.1);
                background: #0f172a;
            }
            #hafar-ai-input {
                flex: 1;
                padding: 9px 11px;
                border-radius: 8px;
                border: 1px solid #334155;
                background: #1e293b;
                color: #ffffff;
                font-size: 0.86rem;
                outline: none;
            }
            #hafar-ai-input:focus {
                border-color: #38bdf8;
            }
            #hafar-ai-send {
                padding: 9px 14px;
                border-radius: 8px;
                border: none;
                background: #10b981;
                color: #ffffff;
                font-weight: 700;
                font-size: 0.85rem;
                cursor: pointer;
            }
            #hafar-ai-send:hover {
                background: #059669;
            }
        `;
        document.head.appendChild(style);
    }

    function createWidget() {
        if (document.getElementById("hafar-ai-fab")) return;

        const fab = document.createElement("button");
        fab.id = "hafar-ai-fab";
        fab.type = "button";
        fab.innerHTML = "<span>🤖</span><span>Tanya HAFAR AI</span>";

        const panel = document.createElement("div");
        panel.id = "hafar-ai-panel";
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-label", "Asisten AI HAFAR'S");

        panel.innerHTML = `
            <div class="hafar-ai-header">
                <div>
                    <p class="hafar-ai-title">🤖 HAFAR AI Assistant</p>
                    <p class="hafar-ai-sub">Panduan fitur, TKA, & akun web HAFAR'S</p>
                </div>
                <button type="button" class="hafar-ai-close" id="hafar-ai-close" aria-label="Tutup chat">&times;</button>
            </div>
            <div class="hafar-ai-messages" id="hafar-ai-messages"></div>
            <div class="hafar-ai-quick" id="hafar-ai-quick"></div>
            <form class="hafar-ai-form" id="hafar-ai-form">
                <input type="text" id="hafar-ai-input" placeholder="Tanya seputar web HAFAR'S..." autocomplete="off" />
                <button type="submit" id="hafar-ai-send">Kirim</button>
            </form>
        `;

        document.body.appendChild(panel);
        document.body.appendChild(fab);

        const messagesEl = document.getElementById("hafar-ai-messages");
        const quickEl = document.getElementById("hafar-ai-quick");
        const formEl = document.getElementById("hafar-ai-form");
        const inputEl = document.getElementById("hafar-ai-input");
        const closeBtn = document.getElementById("hafar-ai-close");

        function appendMessage(sender, text) {
            const bubble = document.createElement("div");
            bubble.className = `hafar-ai-msg ${sender}`;
            bubble.innerHTML = formatMessageText(text);
            messagesEl.appendChild(bubble);
            messagesEl.scrollTop = messagesEl.scrollHeight;
        }

        function handleUserQuery(text) {
            const trimmed = (text || "").trim();
            if (!trimmed) return;
            appendMessage("user", trimmed);
            const reply = getBotReply(trimmed);
            setTimeout(() => appendMessage("bot", reply), 140);
        }

        quickPrompts.forEach((promptText) => {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "hafar-ai-chip";
            chip.textContent = promptText;
            chip.addEventListener("click", () => {
                if (!panel.classList.contains("open")) {
                    panel.classList.add("open");
                }
                handleUserQuery(promptText);
            });
            quickEl.appendChild(chip);
        });

        fab.addEventListener("click", () => {
            panel.classList.toggle("open");
            if (panel.classList.contains("open")) {
                if (messagesEl.children.length === 0) {
                    appendMessage(
                        "bot",
                        "Halo! Ada yang ingin kamu tanyakan seputar web **HAFAR'S**? Pilih topik di bawah atau ketik pertanyaanmu."
                    );
                }
                inputEl.focus();
            }
        });

        closeBtn.addEventListener("click", () => {
            panel.classList.remove("open");
        });

        formEl.addEventListener("submit", (e) => {
            e.preventDefault();
            const val = inputEl.value;
            inputEl.value = "";
            handleUserQuery(val);
        });
    }

    function init() {
        injectStyles();
        createWidget();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();