(function () {
    if (window.HafarAIInitialized) return;
    window.HafarAIInitialized = true;

    const STORAGE_KEY = "hafar_ai_brain_safe_v1";

    const FACT_GRAPH = {
        creator: {
            title: "Pembuat & Pengembang HAFAR'S",
            tags: ["pembuat", "buat", "bikin", "pendiri", "pengembang", "developer", "kreator", "pemilik", "arsitek", "author"],
            facts: [
                "Web dan ekosistem HAFAR'S dikembangkan dan dikelola oleh Muhammad Farchan Sabiilillah (CryszilaHans).",
                "Platform ini mendokumentasikan kegiatan, proyek operasional, serta Praktik Kerja Lapangan (PKL) di Balai Besar Pelatihan Pertanian (BBPP) Ketindan."
            ]
        },
        identity: {
            title: "Identitas & Filosofi HAFAR'S",
            tags: ["hafar", "hafars", "tentang", "about", "filosofi", "nilai", "visi", "tujuan", "makna", "arti", "identitas", "pkl", "ketindan", "bbpp"],
            facts: [
                "HAFAR'S adalah platform digital resmi yang mengorganisir serta menyajikan rangkaian kegiatan, proyek operasional, dan rekam jejak PKL di BBPP Ketindan.",
                "Nilai utamanya meliputi Kolaboratif & Adaptif, Fokus pada Proses, Kreativitas Tanpa Batas, Dokumentasi & Kenangan, serta Solidaritas."
            ]
        },
        pages: {
            title: "Struktur Halaman Web HAFAR'S",
            tags: ["halaman", "menu", "fitur", "navigasi", "home", "index", "privacy", "policy", "peta"],
            facts: [
                "Home (index.html) berfungsi sebagai beranda utama web HAFAR'S.",
                "About Us (about.html) memuat profil, nilai, filosofi, dan harapan HAFAR'S.",
                "Gallery (gallery.html) dan Video (video.html) mendokumentasikan foto serta video.",
                "Latihan Soal (TKA_Matematika_Wajib.html) menyediakan simulasi & ujian TKA beserta Leaderboard.",
                "Privacy & Policy (privacy.html) menjelaskan kebijakan privasi dan pengelolaan data pengguna."
            ]
        },
        tka: {
            title: "Sistem Simulasi & Ujian TKA",
            tags: ["tka", "ujian", "latihan", "soal", "matematika", "indonesia", "bindo", "inggris", "mode", "timer", "waktu", "skor", "nilai", "mulai"],
            facts: [
                "Peserta mengisi Nama dan Asal sebelum menekan tombol Mulai Mengerjakan.",
                "Mode Latihan berisi 5 soal uji coba dan tidak masuk ke Leaderboard.",
                "Mode Ujian Resmi menyediakan Matematika Wajib (25 soal), Bahasa Indonesia (30 soal), dan Bahasa Inggris (30 soal) dengan format PG, PGK, dan Benar/Salah matriks."
            ]
        },
        anticheat: {
            title: "Anti-Cheat, Leaderboard & Penalty Board",
            tags: ["curang", "kecurangan", "anticheat", "anti-cheat", "penalti", "penalty", "leaderboard", "peringkat", "tab", "blur", "sanksi", "cancel", "batal"],
            facts: [
                "Pada Mode Ujian Resmi, berpindah tab atau meninggalkan halaman saat ujian berlangsung dapat memicu peringatan pelanggaran dan mengurangi waktu.",
                "Skor bersih tanpa pelanggaran masuk ke Leaderboard Utama, sedangkan yang terkena pelanggaran tercatat ke Penalty Board.",
                "Membatalkan konfirmasi selesai ujian (Cancel) tidak dihitung sebagai pelanggaran."
            ]
        },
        auth: {
            title: "Akun Anggota & Autentikasi Firebase",
            tags: ["login", "masuk", "daftar", "signup", "akun", "anggota", "kontributor", "email", "password", "sandi", "verifikasi", "logout", "keluar"],
            facts: [
                "Akses akun anggota dibuka melalui tombol Sidebar (☰) lalu memilih Login / Daftar Anggota.",
                "Gunakan email dan password (minimal 6 karakter) untuk masuk, atau pilih Buat akun baru untuk mendaftar."
            ]
        },
        media: {
            title: "Gallery, Video & Manajemen Media",
            tags: ["foto", "gambar", "gallery", "galeri", "video", "media", "upload", "unggah", "kelola"],
            facts: [
                "Halaman Gallery menampilkan dokumentasi foto dan halaman Video menampilkan koleksi video HAFAR'S.",
                "Fitur kelola/unggah media kontributor tersedia saat akun anggota sedang login."
            ]
        }
    };

    let brainMemory = { lastTopic: null, userName: null, history: [] };

    function loadMemory() {
        try {
            const raw = sessionStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.history)) {
                    brainMemory = parsed;
                }
            }
        } catch (_) {}
    }

    function saveMemory() {
        try {
            brainMemory.history = brainMemory.history.slice(-30);
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(brainMemory));
        } catch (_) {}
    }

    function normalize(text) {
        return (text || "")
            .toLowerCase()
            .replace(/['’`]/g, "")
            .replace(/[^a-z0-9\s+\-*/().?]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function stemWord(w) {
        if (!w || w.length <= 3) return w || "";
        let s = w.replace(/(lah|kah|tah|pun|ku|mu|nya)$/i, "");
        if (/^(meng|meny|men|mem|me)/i.test(s) && s.length > 5) s = s.replace(/^(meng|meny|men|mem|me)/i, "");
        else if (/^(peng|peny|pen|pem|pe)/i.test(s) && s.length > 5) s = s.replace(/^(peng|peny|pen|pem|pe)/i, "");
        else if (/^(di|ter|ber|ke)/i.test(s) && s.length > 5) s = s.replace(/^(di|ter|ber|ke)/i, "");
        if (/(kan|an|i)$/i.test(s) && s.length > 4) s = s.replace(/(kan|an|i)$/i, "");
        return s;
    }

    function tryComputeReasoning(rawText) {
        const clean = normalize(rawText);

        const scoreMatch = clean.match(/benar\s*(\d+)\s*(?:dari|\/)\s*(\d+)/) || clean.match(/(\d+)\s*\/\s*(\d+)\s*soal/);
        if (scoreMatch) {
            const benar = parseInt(scoreMatch[1], 10);
            const total = parseInt(scoreMatch[2], 10);
            if (total > 0 && benar <= total) {
                const skor = Math.round((benar / total) * 100);
                return `Simulasi skor dari **${benar} benar dari ${total} soal** adalah **${skor} / 100**.`;
            }
        }

        const penaltyMatch = clean.match(/(\d+)\s*(?:x|kali)?\s*(?:penalti|penalty|pelanggaran|curang)/);
        if (penaltyMatch) {
            const count = parseInt(penaltyMatch[1], 10);
            const lostMin = count * 20;
            const rem = Math.max(0, 75 - lostMin);
            return `Jika terjadi **${count}x pelanggaran** (masing-masing 20 menit), total waktu berkurang **${lostMin} menit** (sisa **${rem} menit** dari 75 menit) dan tercatat ke **Penalty Board**.`;
        }

        const simpleOp = clean.match(/(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)/);
        if (simpleOp) {
            const a = parseFloat(simpleOp[1]);
            const op = simpleOp[2];
            const b = parseFloat(simpleOp[3]);
            let res = null;
            if (op === "+") res = a + b;
            else if (op === "-") res = a - b;
            else if (op === "*") res = a * b;
            else if (op === "/" && b !== 0) res = a / b;
            if (res !== null && Number.isFinite(res)) {
                return `Hasil dari **${a} ${op} ${b}** adalah **${Number(res.toFixed(4))}**.`;
            }
        }

        return null;
    }

    function readLivePageContext() {
        const path = (window.location.pathname || "").toLowerCase();
        const title = document.title || "HAFAR'S";
        if (path.includes("tka") || path.includes("matematika")) {
            return `Kamu sedang berada di halaman **${title}** (Latihan Soal / Ujian TKA).`;
        }
        if (path.includes("about")) {
            return `Kamu sedang berada di halaman **${title}** (profil & filosofi HAFAR'S).`;
        }
        return `Kamu sedang berada di halaman **${title}**.`;
    }

    function thinkAndReply(rawInput) {
        const clean = normalize(rawInput);
        if (!clean) {
            return "Ketik pertanyaan seputar **HAFAR'S** atau simulasi skor/penalti TKA.";
        }

        const words = clean.replace(/[?]/g, "").split(" ").filter(Boolean);
        if (words.length <= 4 && /^(halo|hai|hi|pagi|siang|sore|malam|assalamualaikum|p|tes|test|ping)\b/.test(clean)) {
            return `Halo! ${readLivePageContext()} Ada yang mau ditanyakan seputar **HAFAR'S**?`;
        }

        if (/halaman ini|lagi di mana|posisi sekarang/.test(clean)) {
            return readLivePageContext();
        }

        const computed = tryComputeReasoning(rawInput);
        if (computed) return computed;

        const tokenSet = new Set(words.flatMap((w) => [w, stemWord(w)]));
        const scored = Object.entries(FACT_GRAPH)
            .map(([key, node]) => {
                let score = 0;
                for (const tag of node.tags) {
                    const tStem = stemWord(tag);
                    if (tokenSet.has(tag) || tokenSet.has(tStem)) score += 4;
                    else if (tag.length >= 4 && clean.includes(tag)) score += 2;
                }
                return { key, node, score };
            })
            .filter((x) => x.score > 0)
            .sort((a, b) => b.score - a.score);

        const hasFollowUp = /\b(itu|ini|tersebut|dia|nya|lanjut|detail|maksudnya)\b/.test(clean);
        let chosen = scored[0] || null;

        if (!chosen && hasFollowUp && brainMemory.lastTopic && FACT_GRAPH[brainMemory.lastTopic]) {
            chosen = { key: brainMemory.lastTopic, node: FACT_GRAPH[brainMemory.lastTopic], score: 3 };
        }

        if (chosen) {
            brainMemory.lastTopic = chosen.key;
            saveMemory();
            return `**${chosen.node.title}**\n` + chosen.node.facts.map((f) => `• ${f}`).join("\n");
        }

        return "Belum ada info spesifik untuk pertanyaan itu di data **HAFAR'S**. Coba tanya soal **HAFAR'S / PKL**, **halaman web**, **TKA**, **anti-cheat & leaderboard**, atau **login akun**.";
    }

    function formatHTML(text) {
        return (text || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
            .replace(/\n/g, "<br>");
    }

    function mountUI() {
        if (document.getElementById("hafar-ai-fab")) return;

        const style = document.createElement("style");
        style.textContent = `
            #hafar-ai-fab {
                position: fixed; right: 20px; bottom: 20px; z-index: 900;
                background: #2563eb; color: #fff; border: none; border-radius: 999px;
                padding: 10px 16px; font-weight: 700; font-size: 0.9rem; cursor: pointer;
                box-shadow: 0 8px 20px rgba(37, 99, 235, 0.4);
            }
            #hafar-ai-box {
                position: fixed; right: 20px; bottom: 72px; z-index: 950;
                width: min(360px, calc(100vw - 32px)); max-height: min(490px, calc(100vh - 100px));
                background: #0f172a; color: #f8fafc;
                border: 1px solid rgba(56, 189, 248, 0.35); border-radius: 12px;
                display: none; flex-direction: column; overflow: hidden;
                box-shadow: 0 16px 36px rgba(0, 0, 0, 0.6);
            }
            #hafar-ai-box.open { display: flex; }
            .hai-top {
                background: #1e293b; padding: 10px 14px;
                display: flex; justify-content: space-between; align-items: center;
                border-bottom: 1px solid rgba(255,255,255,0.1);
            }
            .hai-top b { color: #38bdf8; font-size: 0.92rem; }
            .hai-btn-sm {
                background: #0f172a; border: 1px solid rgba(255,255,255,0.15);
                color: #cbd5e1; border-radius: 6px; padding: 2px 8px; font-size: 0.75rem; cursor: pointer;
            }
            .hai-msgs {
                padding: 12px; overflow-y: auto; flex: 1;
                display: flex; flex-direction: column; gap: 8px;
            }
            .hai-msg {
                padding: 8px 11px; border-radius: 9px; font-size: 0.84rem;
                line-height: 1.45; max-width: 88%; word-wrap: break-word;
            }
            .hai-msg.ai { background: #1e293b; color: #e2e8f0; align-self: flex-start; }
            .hai-msg.user { background: #2563eb; color: #fff; align-self: flex-end; }
            .hai-form {
                display: flex; gap: 6px; padding: 10px;
                border-top: 1px solid rgba(255,255,255,0.1); background: #0f172a;
            }
            #hai-input {
                flex: 1; padding: 8px 10px; border-radius: 8px;
                border: 1px solid #334155; background: #1e293b; color: #fff; font-size: 0.84rem;
            }
            #hai-send {
                padding: 8px 13px; border-radius: 8px; border: none;
                background: #10b981; color: #fff; font-weight: 700; cursor: pointer;
            }
        `;
        document.head.appendChild(style);

        const fab = document.createElement("button");
        fab.id = "hafar-ai-fab";
        fab.type = "button";
        fab.textContent = "🧠 HAFAR AI";

        const box = document.createElement("div");
        box.id = "hafar-ai-box";
        box.innerHTML = `
            <div class="hai-top">
                <b>🧠 HAFAR AI</b>
                <div style="display:flex;gap:6px;">
                    <button type="button" class="hai-btn-sm" id="hai-reset">Reset</button>
                    <button type="button" class="hai-btn-sm" id="hai-close">&times;</button>
                </div>
            </div>
            <div class="hai-msgs" id="hai-msgs"></div>
            <form class="hai-form" id="hai-form">
                <input type="text" id="hai-input" placeholder="Tanya seputar HAFAR..." autocomplete="off" />
                <button type="submit" id="hai-send">Kirim</button>
            </form>
        `;

        document.body.appendChild(box);
        document.body.appendChild(fab);

        const msgs = document.getElementById("hai-msgs");
        const form = document.getElementById("hai-form");
        const input = document.getElementById("hai-input");

        function appendMsg(role, text) {
            const div = document.createElement("div");
            div.className = `hai-msg ${role}`;
            div.innerHTML = formatHTML(text);
            msgs.appendChild(div);
            msgs.scrollTop = msgs.scrollHeight;
        }

        function renderHistory() {
            msgs.innerHTML = "";
            if (brainMemory.history.length === 0) {
                const welcome = "Halo! Aku **HAFAR AI**. Silakan tanya seputar **HAFAR'S**, simulasi skor/penalti TKA, atau halaman yang sedang kamu buka.";
                brainMemory.history.push({ role: "ai", text: welcome });
                saveMemory();
            }
            brainMemory.history.forEach((m) => appendMsg(m.role, m.text));
        }

        fab.addEventListener("click", () => {
            box.classList.toggle("open");
            if (box.classList.contains("open")) {
                renderHistory();
                input.focus();
            }
        });

        document.getElementById("hai-close").addEventListener("click", () => box.classList.remove("open"));
        document.getElementById("hai-reset").addEventListener("click", () => {
            brainMemory = { lastTopic: null, userName: null, history: [] };
            saveMemory();
            renderHistory();
        });

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const q = input.value.trim();
            if (!q) return;
            input.value = "";
            brainMemory.history.push({ role: "user", text: q });
            appendMsg("user", q);

            const reply = thinkAndReply(q);
            brainMemory.history.push({ role: "ai", text: reply });
            saveMemory();
            appendMsg("ai", reply);
        });
    }

    try {
        loadMemory();
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", mountUI);
        } else {
            mountUI();
        }
    } catch (err) {
        console.error("HAFAR AI gagal dimuat:", err);
    }
})();