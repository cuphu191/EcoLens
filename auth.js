document.addEventListener("DOMContentLoaded", () => {
  const USERS_KEY = "ecolens_users";
  const SESSION_KEY = "ecolens_session";
  const modal = document.getElementById("authModal");
  const form = document.getElementById("authForm");
  const nameInput = document.getElementById("authName");
  const emailInput = document.getElementById("authEmail");
  const passwordInput = document.getElementById("authPassword");
  const message = document.getElementById("authMessage");
  const title = document.getElementById("authTitle");
  const submit = document.getElementById("authSubmit");
  const openButton = document.getElementById("openAuth");
  const closeButton = document.getElementById("closeAuth");
  const logoutButton = document.getElementById("logoutButton");
  const tabs = [...document.querySelectorAll("[data-auth-mode]")];
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  let mode = "login";

  function readUsers() {
    try { const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); return Array.isArray(users) ? users : []; }
    catch { return []; }
  }
  function getCurrentUser() {
    try {
      const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      if (!session) return null;
      return readUsers().find(user => user.id === session.userId) || null;
    } catch { return null; }
  }
  function setMessage(text, success = false) {
    message.textContent = text;
    message.classList.toggle("success", success);
  }
  function setMode(nextMode) {
    mode = nextMode;
    tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.authMode === mode));
    nameInput.closest("label").hidden = mode !== "signup";
    nameInput.required = mode === "signup";
    title.textContent = mode === "signup" ? "Create your account" : "Welcome back";
    submit.textContent = mode === "signup" ? "Create Account" : "Login";
    passwordInput.autocomplete = mode === "signup" ? "new-password" : "current-password";
    setMessage("");
  }
  function openModal(nextMode = "login") {
    setMode(nextMode);
    modal.hidden = false;
    emailInput.focus();
  }
  function closeModal() { modal.hidden = true; form.reset(); setMessage(""); }
  function updateAccountUI() {
    const user = getCurrentUser();
    openButton.hidden = !!user;
    logoutButton.hidden = !user;
    openButton.textContent = user ? user.name : "Login / Sign Up";
    document.dispatchEvent(new CustomEvent("ecolens-auth-changed", { detail: { user } }));
  }

  openButton.addEventListener("click", () => openModal("login"));
  closeButton.addEventListener("click", closeModal);
  modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
  tabs.forEach(tab => tab.addEventListener("click", () => setMode(tab.dataset.authMode)));
  logoutButton.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    updateAccountUI();
    alert("Kamu berhasil logout.");
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const users = readUsers();

    if (mode === "signup") {
      const name = nameInput.value.trim();
      if (!name) return setMessage("Nama wajib diisi.");
      if (password.length < 6) return setMessage("Password minimal 6 karakter.");
      if (users.some(user => user.email === email)) return setMessage("Email sudah terdaftar. Silakan login.");
      const user = {
        id: window.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
        name, email, password, createdAt: Date.now()
      };
      users.push(user);
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id }));
    } else {
      const user = users.find(item => item.email === email && item.password === password);
      if (!user) return setMessage("Email atau password tidak sesuai.");
      localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id }));
    }

    closeModal();
    updateAccountUI();
    alert(mode === "signup" ? "Akun berhasil dibuat. Selamat datang!" : "Login berhasil.");
  });

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");
    });
    navMenu.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }));
  }

  window.EcoLensAuth = {
    getCurrentUser,
    requireLogin() {
      const user = getCurrentUser();
      if (!user) { openModal("login"); return null; }
      return user;
    }
  };
  updateAccountUI();
});
