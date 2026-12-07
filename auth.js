// ==========================================
// HAFAR'S AUTH, FIREBASE & UI NAVIGATION
// ==========================================

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCFrS9L0YFDB29-n5OvC2EkVFKclW2wRTk",
  authDomain: "hafar-web.firebaseapp.com",
  projectId: "hafar-web",
  storageBucket: "hafar-web.firebasestorage.app",
  messagingSenderId: "887471904367",
  appId: "1:887471904367:web:cd859c0c01c65d7bbf9f9a",
  measurementId: "G-V16SW1J8L8"
};

let db = null;
let auth = null;
let currentUser = null;

if (typeof firebase !== "undefined") {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  if (firebase.firestore) {
    db = firebase.firestore();
  }
  if (firebase.auth) {
    auth = firebase.auth();
    auth.onAuthStateChanged((user) => {
      currentUser = user;
      updateAuthUI(user);
      if (typeof loadPhotos === "function" && document.getElementById("galleryGrid")) {
        loadPhotos();
      }
      if (typeof loadVideos === "function" && document.getElementById("videoGrid")) {
        loadVideos();
      }
    });
  }
}

function updateAuthUI(user) {
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const userInfo = document.getElementById("userInfo");
  const uploadForm = document.getElementById("uploadForm");

  if (user) {
    if (loginBtn) loginBtn.style.display = "none";
    if (logoutBtn) logoutBtn.style.display = "block";
    if (userInfo) {
      userInfo.style.display = "block";
      userInfo.textContent = user.email || "User Logged In";
    }
    if (uploadForm) uploadForm.style.display = "block";
  } else {
    if (loginBtn) loginBtn.style.display = "block";
    if (logoutBtn) logoutBtn.style.display = "none";
    if (userInfo) userInfo.style.display = "none";
    if (uploadForm) uploadForm.style.display = "none";
  }
}

// Sidebar Toggle
function toggleSidebar() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("overlay");
  if (sidebar) sidebar.classList.toggle("active");
  if (overlay) overlay.classList.toggle("active");
}

// Modal Login & Sign Up
function showLoginModal() {
  const modal = document.getElementById("loginModal");
  if (modal) modal.classList.add("active");
}

function closeLoginModal() {
  const modal = document.getElementById("loginModal");
  if (modal) modal.classList.remove("active");
}

function switchAuthMode(mode) {
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");
  const title = document.getElementById("modalTitle");
  if (!loginForm || !signupForm) return;

  if (mode === "signup") {
    loginForm.style.display = "none";
    signupForm.style.display = "block";
    if (title) title.textContent = "Sign Up";
  } else {
    signupForm.style.display = "none";
    loginForm.style.display = "block";
    if (title) title.textContent = "Login";
  }
}

async function login() {
  const email = document.getElementById("loginEmail")?.value?.trim();
  const pass = document.getElementById("loginPassword")?.value;
  if (!email || !pass) return alert("Isi email dan password terlebih dahulu.");
  if (!auth) return alert("Firebase Auth belum terkonfigurasi.");

  try {
    await auth.signInWithEmailAndPassword(email, pass);
    closeLoginModal();
  } catch (err) {
    alert("Gagal login: " + err.message);
  }
}

async function signUp() {
  const email = document.getElementById("signupEmail")?.value?.trim();
  const pass = document.getElementById("signupPassword")?.value;
  if (!email || !pass) return alert("Isi email dan password terlebih dahulu.");
  if (!auth) return alert("Firebase Auth belum terkonfigurasi.");

  try {
    await auth.createUserWithEmailAndPassword(email, pass);
    closeLoginModal();
    alert("Akun berhasil dibuat!");
  } catch (err) {
    alert("Gagal daftar: " + err.message);
  }
}

async function logout() {
  if (!auth) return;
  try {
    await auth.signOut();
  } catch (err) {
    alert("Gagal logout: " + err.message);
  }
}

// Helper Escape HTML untuk mencegah XSS & kerusakan atribut onclick
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Memuat Foto Galeri dari Firestore
function loadPhotos() {
  const grid = document.getElementById("galleryGrid");
  if (!grid || !db) return;

  db.collection("photos").orderBy("createdAt", "desc").onSnapshot((snapshot) => {
    grid.innerHTML = "";
    snapshot.forEach((doc) => {
      const data = doc.data();
      const canDelete = currentUser && (currentUser.email === data.uploader || currentUser.uid === data.uid);
      const card = document.createElement("div");
      card.className = "photo-card";

      const img = document.createElement("img");
      img.src = data.url || "";
      img.alt = data.title || "Foto HAFAR'S";
      img.loading = "lazy";
      img.onclick = () => {
        if (typeof openLightbox === "function") openLightbox(data.url);
      };

      const overlay = document.createElement("div");
      overlay.className = "photo-overlay";
      overlay.innerHTML = `
        <div class="photo-info">
          <div class="photo-title">${escapeHtml(data.title || "Tanpa Judul")}</div>
          <div class="photo-uploader">Oleh: ${escapeHtml(data.uploader || "Anonim")}</div>
        </div>
      `;

      if (canDelete) {
        const delBtn = document.createElement("button");
        delBtn.className = "btn-delete";
        delBtn.textContent = "Hapus";
        delBtn.onclick = async (e) => {
          e.stopPropagation();
          if (confirm("Hapus foto ini?")) {
            await db.collection("photos").doc(doc.id).delete();
          }
        };
        overlay.appendChild(delBtn);
      }

      card.appendChild(img);
      card.appendChild(overlay);
      grid.appendChild(card);
    });
  });
}

// Memuat Video dari Firestore
function loadVideos() {
  const grid = document.getElementById("videoGrid");
  if (!grid || !db) return;

  db.collection("videos").orderBy("createdAt", "desc").onSnapshot((snapshot) => {
    grid.innerHTML = "";
    snapshot.forEach((doc) => {
      const data = doc.data();
      const canDelete = currentUser && (currentUser.email === data.uploader || currentUser.uid === data.uid);
      const embedUrl = typeof formatEmbedUrl === "function" ? formatEmbedUrl(data.url) : data.url;
      const thumbUrl = typeof getThumbUrl === "function" ? getThumbUrl(data.url) : "";
      const isShort = typeof isPortrait === "function" ? isPortrait(data.url) : false;

      const card = document.createElement("div");
      card.className = "video-card";

      const thumbWrap = document.createElement("div");
      thumbWrap.className = "video-thumb-wrap" + (isShort ? " portrait" : "");
      thumbWrap.onclick = () => {
        if (typeof bukaInspectVideo === "function") {
          bukaInspectVideo(embedUrl, data.title || "Video HAFAR'S", data.uploader || "Anonim");
        }
      };
      thumbWrap.innerHTML = `
        <img src="${escapeHtml(thumbUrl)}" alt="${escapeHtml(data.title || "Video")}" loading="lazy">
        <div class="play-badge">▶</div>
      `;

      const info = document.createElement("div");
      info.className = "video-info";
      info.innerHTML = `
        <div class="video-title">${escapeHtml(data.title || "Video Tanpa Judul")}</div>
        <div class="video-meta">
          <span>${escapeHtml(data.uploader || "Anonim")}</span>
        </div>
      `;

      if (canDelete) {
        const delBtn = document.createElement("button");
        delBtn.className = "btn-delete";
        delBtn.textContent = "Hapus";
        delBtn.onclick = async () => {
          if (confirm("Hapus video ini?")) {
            await db.collection("videos").doc(doc.id).delete();
          }
        };
        info.querySelector(".video-meta").appendChild(delBtn);
      }

      card.appendChild(thumbWrap);
      card.appendChild(info);
      grid.appendChild(card);
    });
  });
}