(function () {
    if (window.HafarAIInitialized) return;
    window.HafarAIInitialized = true;

    const STORAGE_KEY = "hafar_ai_chat_history_v2";

    const HAFAR_KNOWLEDGE = [
        {
            id: "identitas_hafar",
            topic: "Identitas & Filosofi HAFAR'S",
            phrases: [
                "apa itu hafar", "tentang hafar", "siapa hafar", "filosofi hafar",
                "nilai hafar", "visi hafar", "kolaborasi", "solidaritas", "rekam jejak"
            ],
            keywords: [
                "hafar", "hafars", "tentang", "filosofi", "nilai", "visi",
                "identitas", "wadah", "kolaborasi", "solidaritas", "kreativitas", "dokumentasi"
            ],
            weight: 1.1,
            answer:
                "**HAFAR'S** adalah identitas, wadah berkreasi, dan rekam jejak perjalanan bersama yang berfokus pada kolaborasi, kreativitas, dokumentasi visual, serta pengembangan proyek/teknologi.\n" +
                "Nilai utamanya mencakup **Kolaboratif & Adaptif**, **Fokus pada Proses**, **Kreativitas Tanpa Batas**, **Dokumentasi & Kenangan**, serta **Solidaritas**."
        },
        {
            id: "struktur_halaman",
            topic: "Halaman & Fitur Web HAFAR'S",
            phrases: [
                "halaman apa saja", "menu web", "fitur web", "ada apa saja di web",
                "navigasi", "peta web", "halaman utama"
            ],
            keywords: [
                "halaman", "menu", "fitur", "navigasi", "home", "index",
                "about", "gallery", "galeri", "video", "latihan", "privacy", "policy"
            ],
            weight: 1.0,
            answer:
                "Struktur halaman utama di web **HAFAR'S**:\n" +
                "• **Home** (`index.html`): Halaman depan & pintu masuk utama web.\n" +
                "• **About Us** (`about.html`): Profil, filosofi, nilai, dan harapan HAFAR'S.\n" +
                "• **Gallery** (`gallery.html`): Koleksi dokumentasi foto/gambar.\n" +
                "• **Video** (`video.html`): Koleksi dokumentasi video.\n" +
                "• **Latihan Soal** (`TKA_Matematika_Wajib.html`): Simulasi & ujian TKA beserta Leaderboard dan Penalty Board.\n" +
                "• **Privacy & Policy** (`privacy.html`): Informasi privasi dan pengelolaan data."
        },
        {
            id: "tka_sistem",
            topic: "Sistem Latihan & Ujian TKA",
            phrases: [
                "cara mulai ujian", "cara pakai latihan soal", "mode latihan", "mode ujian",
                "berapa soal", "mata pelajaran", "mapel tka", "simulasi tka", "waktu ujian"
            ],
            keywords: [
                "tka", "ujian", "latihan", "soal", "matematika", "indonesia", "bindo",
                "inggris", "mode", "timer", "waktu", "skor", "nilai", "identitas", "mulai"
            ],
            weight: 1.2,
            answer:
                "Panduan **Latihan Soal TKA SMK** di HAFAR'S:\n" +
                "1. Isi **Nama** dan **Asal**, lalu pilih mode sebelum menekan **Mulai Mengerjakan**.\n" +
                "2. **Mode Latihan**: 5 soal uji coba, tidak masuk ke leaderboard.\n" +
                "3. **Mode Ujian Resmi**: Matematika Wajib (25 soal), Bahasa Indonesia (30 soal), dan Bahasa Inggris (30 soal) dengan variasi Pilihan Ganda, PGK, dan Benar/Salah matriks, lengkap dengan timer, anti-cheat, dan pencatatan skor."
        },
        {
            id: "anticheat_dan_board",
            topic: "Anti-Cheat, Leaderboard & Penalty Board",
            phrases: [
                "kena penalti", "kenapa kena curang", "aturan anti cheat", "cara kerja anti cheat",
                "penalty board", "leaderboard utama", "pindah tab", "keluar halaman", "batal selesai ujian"
            ],
            keywords: [
                "curang", "kecurangan", "anticheat", "anti-cheat", "penalti", "penalty",
                "leaderboard", "peringkat", "tab", "blur", "visibility", "sanksi", "cancel", "batal"
            ],
            weight: 1.25,
            answer:
                "Aturan **Anti-Cheat & Peringkat** pada Mode Ujian Resmi:\n" +
                "• Berpindah tab, menyembunyikan tab, atau meninggalkan halaman saat ujian berlangsung dapat memicu peringatan pelanggaran, pengurangan waktu, dan pencatatan ke **Penalty Board**.\n" +
                "• Peserta tanpa pelanggaran (`0` pelanggaran) masuk ke **Leaderboard Utama** per mata pelajaran.\n" +
                "• Membatalkan dialog konfirmasi selesai ujian (**Cancel**) tidak dimaksudkan sebagai pelanggaran."
        },
        {
            id: "autentikasi_firebase",
            topic: "Akun Anggota, Login & Firebase Auth",
            phrases: [
                "cara login", "cara daftar", "buat akun baru", "verifikasi email",
                "lupa password", "akun kontributor", "logout", "keluar akun", "gagal login"
            ],
            keywords: [
                "login", "masuk", "daftar", "signup", "sign", "up", "akun", "anggota",
                "kontributor", "email", "password", "sandi", "verifikasi", "firebase", "auth", "logout"
            ],
            weight: 1.15,
            answer:
                "Panduan **Akun Anggota HAFAR'S**:\n" +
                "• Buka menu **Sidebar (☰)** lalu klik **Login / Daftar Anggota**.\n" +
                "• Untuk masuk, gunakan **Email** dan **Password** (minimal 6 karakter).\n" +
                "• Untuk mendaftar, pilih **Buat akun baru**, isi konfirmasi password dengan sama, lalu cek email verifikasi (termasuk folder Spam) bila diminta."
        },
        {
            id: "media_gallery_video",
            topic: "Gallery, Video & Akses Media",
            phrases: [
                "cara upload foto", "cara upload video", "kelola media", "halaman galeri", "halaman video"
            ],
            keywords: [
                "gallery", "galeri", "foto", "gambar", "video", "media", "upload", "unggah", "kontributor"
            ],
            weight: 1.0,
            answer:
                "Halaman **Gallery** dan **Video** menampilkan dokumentasi foto serta video HAFAR'S. Fitur pengelolaan/unggah media pada area kontributor muncul ketika status akun anggota/kontributor sedang aktif login."
        },
        {
            id: "privasi_dan_cache",
            topic: "Privasi, Cache Lokal & Penyimpanan Data",
            phrases: [
                "hapus cache", "bersihkan cache", "data tersimpan di mana", "kebijakan privasi", "localstorage"
            ],
            keywords: [
                "privasi", "privacy", "policy", "data", "cache", "local", "penyimpanan", "firestore", "aman"
            ],
            weight: 1.0,
            answer:
                "Status simulasi/peringkat lokal dapat disimpan di browser (`localStorage`), sedangkan data peringkat ujian resmi disinkronkan ke Firestore sesuai konfigurasi proyek HAFAR. Kamu juga bisa membersihkan cache lokal dari tombol di bagian leaderboard atau membaca detailnya di **Privacy & Policy**."
        }
    ];

    const OUT_OF_SCOPE_HINTS = [
        "resep", "masak", "cuaca", "gempa", "politik", "presiden", "saham", "crypto",
        "bitcoin", "bola", "sepakbola", "film", "drakor", "anime", "lagu", "lirik",
        "terjemahkan", "translate", "coding python", "sql", "cara install windows"
    ];

    const GREETING_WORDS = ["halo", "hai", "hi", "pagi", "siang", "sore", "malam", "assalamualaikum", "p", "tes", "test"];

    function normalize(text) {
        return (text || "")
            .toLowerCase()
            .replace(/['’`]/g, "")
            .replace(/[^a-z0-9\s-]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function getCurrentPageContext() {
        const path = (window.location.pathname || "").toLowerCase();
        if (path.includes("tka") || path.includes("matematika")) return "tka";
        if (path.includes("about")) return "about";
        if (path.includes("gallery")) return "gallery";
        if (path.includes("video")) return "video";
        if (path.includes("privacy")) return "privacy";
        return "home";
    }

    function scoreEntry(cleanText, tokens, entry) {
        let score = 0;

        for (const phrase of entry.phrases) {
            const pClean = normalize(phrase);
            if (pClean && cleanText.includes(pClean)) {
                score += 8;
            }
        }

        for (const kw of entry.keywords) {
            const kClean = normalize(kw);
            if (!kClean) continue;
            if (tokens.includes(kClean)) {
                score += 3.5;
            } else if (kClean.length >= 4 && cleanText.includes(kClean)) {
                score += 1.5;
            }
        }

        return score > 0 ? score * (entry.weight || 1) : 0;
    }

    function generateHafarResponse(rawInput) {
        const clean = normalize(rawInput);
        if (!clean) {
            return "Silakan ketik pertanyaanmu seputar **HAFAR'S** (misalnya: fitur web, mode TKA, anti-cheat & leaderboard, atau login anggota).";
        }

        const tokens = clean.split(" ");
        const isOnlyGreeting =
            tokens.length <= 3 &&
            tokens.every((t) => GREETING_WORDS.includes(t) || t === "hafar" || t === "ai" || t === "bot");

        if (isOnlyGreeting) {
            const ctx = getCurrentPageContext();
            const ctxNote =
                ctx === "tka"
                    ? "Kamu sedang berada di halaman **Latihan Soal TKA**."
                    : ctx === "about"
                    ? "Kamu sedang berada di halaman **About Us HAFAR'S**."
                    : "Kamu sedang berada di web **HAFAR'S**.";
            return `Halo! ${ctxNote} Aku **HAFAR AI**, asisten khusus seputar web **HAFAR'S**. Ada bagian HAFAR yang ingin kamu tanyakan?`;
        }

        const scored = HAFAR_KNOWLEDGE
            .map((entry) => ({ entry, score: scoreEntry(clean, tokens, entry) }))
            .filter((item) => item.score > 0)
            .sort((a, b) => b.score - a.score);

        if (scored.length === 0) {
            const looksOutOfScope = OUT_OF_SCOPE_HINTS.some((hint) => clean.includes(normalize(hint)));
            if (looksOutOfScope) {
                return "Maaf, aku dirancang khusus untuk menjawab hal-hal seputar **HAFAR'S** saja (filosofi & halaman web, simulasi/ujian TKA, anti-cheat & leaderboard, serta akun anggota). Coba tanyakan topik yang berkaitan dengan HAFAR ya!";
            }
            return "Aku belum menemukan info spesifik tentang itu di basis pengetahuan **HAFAR'S**. Coba tanyakan soal **halaman/fitur HAFAR**, **cara mulai TKA**, **anti-cheat & leaderboard**, atau **login/daftar akun**.";
        }

        const top = scored[0];
        const second = scored[1];

        // Jika pertanyaan menyentuh dua topik HAFAR sekaligus dengan skor yang cukup kuat dan berdekatan
        if (second && second.score >= 4.5 && second.score >= top.score * 0.65) {
            return `${top.entry.answer}\n\n---\n\n${second.entry.answer}`;
        }

        if (top.score >= 2.5) {
            return top.entry.answer;
        }

        return `Pertanyaanmu sepertinya berkaitan dengan **${top.entry.topic}**, namun masih kurang spesifik. Coba perjelas kata kuncinya, atau pilih salah satu topik cepat di bawah.`;
    }

    function formatRichText(text) {
        const escaped = text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
        return escaped
            .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
            .replace(/\n---\n/g, '<hr style="border:none;border-top:1px solid rgba(148,163,184,0.25);margin:8px 0;">')
            .replace(/\n/g, "<br>");
    }

    function loadSavedMessages() {
        try {
            const raw = sessionStorage.getItem(STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (_) {
            return [];
        }
    }

    function saveMessages(list) {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(-30)));
        } catch (_) {
            // Abaikan jika storage penuh/diblokir
        }
    }

    function injectStyles() {
        if (document.getElementById("hafar-ai-v2-style")) return;
        const style = document.createElement("style");
        style.id = "hafar-ai-v2-style";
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
                width: min(375px, calc(100vw - 32px));
                max-height: min(540px, calc(100vh - 105px));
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
                    <p class="hafar-ai-desc">Khusus seputar web & sistem HAFAR'S</p>
                </div>
                <div class="hafar-ai-actions">
                    <button type="button" class="hafar-ai-icon-btn" id="hafar-ai-clear" title="Hapus riwayat chat">Reset</button>
                    <button type="button" class="hafar-ai-icon-btn" id="hafar-ai-close" title="Tutup">&times;</button>
                </div>
            </div>
            <div class="hafar-ai-body" id="hafar-ai-body"></div>
            <div class="hafar-ai-suggestions" id="hafar-ai-suggestions"></div>
            <form class="hafar-ai-input-row" id="hafar-ai-form">
                <input type="text" id="hafar-ai-prompt" placeholder="Tanya soal HAFAR, TKA, akun..." autocomplete="off" />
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

        let history = loadSavedMessages();

        function renderBubble(role, content) {
            const div = document.createElement("div");
            div.className = `hafar-ai-bubble ${role}`;
            div.innerHTML = formatRichText(content);
            bodyEl.appendChild(div);
            bodyEl.scrollTop = bodyEl.scrollHeight;
        }

        function ensureGreeting() {
            if (history.length === 0) {
                const welcome =
                    "Halo! Aku **HAFAR AI**, asisten khusus seputar **HAFAR'S**. Tanyakan soal identitas & halaman web, simulasi/ujian TKA, aturan anti-cheat & leaderboard, atau login anggota.";
                history.push({ role: "ai", text: welcome });
                saveMessages(history);
            }
            bodyEl.innerHTML = "";
            history.forEach((m) => renderBubble(m.role, m.text));
        }

        function ask(questionText) {
            const trimmed = (questionText || "").trim();
            if (!trimmed) return;

            history.push({ role: "me", text: trimmed });
            renderBubble("me", trimmed);

            const answer = generateHafarResponse(trimmed);
            setTimeout(() => {
                history.push({ role: "ai", text: answer });
                saveMessages(history);
                renderBubble("ai", answer);
            }, 120);
            saveMessages(history);
        }

        const quickTopics = [
            "Apa itu HAFAR'S?",
            "Cara mulai ujian TKA",
            "Aturan anti-cheat & leaderboard",
            "Cara login & daftar akun"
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
