const GOOGLE_CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com";
const GOOGLE_SCOPES = "https://www.googleapis.com/auth/calendar.events";
const authPanel = document.getElementById("auth-panel");
const dashboardPanel = document.getElementById("dashboard-panel");
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const showLogin = document.getElementById("show-login");
const showSignup = document.getElementById("show-signup");
const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const signupEmail = document.getElementById("signup-email");
const signupPassword = document.getElementById("signup-password");
const loginButton = document.getElementById("login-button");
const signupButton = document.getElementById("signup-button");
const googleLoginButton = document.getElementById("google-login-button");
const signoutButton = document.getElementById("signout-button");
const userEmailLabel = document.getElementById("user-email");
const authNotice = document.getElementById("auth-notice");
const dashboardNotice = document.getElementById("dashboard-notice");
const availabilityDateInput = document.getElementById("availability-date");
const addDateButton = document.getElementById("add-date-button");
const availabilityList = document.getElementById("availability-list");
const googleStatusCard = document.getElementById("google-status-card");
const googleStatus = document.getElementById("google-status");
const loadGoogleButton = document.getElementById("load-google-button");
const syncGoogleButton = document.getElementById("sync-google-button");
let currentUser = null;
let googleAccessToken = null;
let tokenClient = null;

function setNotice(element, message, isError = true) {
  element.textContent = message;
  element.style.color = isError ? "#dc2626" : "#065f46";
}

function clearNotice(element) {
  element.textContent = "";
}

function getStorageObject(key, fallback = {}) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

function saveStorageObject(key, object) {
  localStorage.setItem(key, JSON.stringify(object));
}

function getAccounts() {
  return getStorageObject("vanavailability_accounts", {});
}

function saveAccounts(accounts) {
  saveStorageObject("vanavailability_accounts", accounts);
}

function getAvailability(email) {
  return getStorageObject(`vanavailability_data_${email}`, []);
}

function saveAvailability(email, availability) {
  saveStorageObject(`vanavailability_data_${email}`, availability);
}

async function hashText(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function setActiveTab(showLoginTab) {
  loginForm.classList.toggle("hidden", !showLoginTab);
  signupForm.classList.toggle("hidden", showLoginTab);
  showLogin.classList.toggle("active", showLoginTab);
  showSignup.classList.toggle("active", !showLoginTab);
  clearNotice(authNotice);
}

function updateDashboard() {
  if (!currentUser) return;
  userEmailLabel.textContent = currentUser;
  authPanel.classList.add("hidden");
  dashboardPanel.classList.remove("hidden");
  googleStatusCard.classList.toggle("hidden", !googleAccessToken);
  googleStatus.textContent = googleAccessToken ? "Estado: ligado" : "Estado: não ligado";
  renderAvailability();
}

function renderAvailability() {
  availabilityList.innerHTML = "";
  const availability = getAvailability(currentUser);
  if (availability.length === 0) {
    availabilityList.innerHTML = "<li class='availability-item'><span>Não existem dias registados.</span></li>";
    return;
  }
  availability.sort();
  availability.forEach((date) => {
    const li = document.createElement("li");
    li.className = "availability-item";
    const label = document.createElement("span");
    label.textContent = new Date(date).toLocaleDateString("pt-PT", { year: "numeric", month: "2-digit", day: "2-digit" });
    const removeButton = document.createElement("button");
    removeButton.className = "secondary";
    removeButton.textContent = "Remover";
    removeButton.addEventListener("click", () => removeAvailability(date));
    li.appendChild(label);
    li.appendChild(removeButton);
    availabilityList.appendChild(li);
  });
}

function removeAvailability(date) {
  const availability = getAvailability(currentUser);
  const updated = availability.filter((item) => item !== date);
  saveAvailability(currentUser, updated);
  renderAvailability();
  setNotice(dashboardNotice, "Entrada removida.", false);
}

async function addAvailability() {
  clearNotice(dashboardNotice);
  const date = availabilityDateInput.value;
  if (!date) {
    setNotice(dashboardNotice, "Escolha um dia antes de adicionar.");
    return;
  }
  const availability = getAvailability(currentUser);
  if (availability.includes(date)) {
    setNotice(dashboardNotice, "Dia já registado.");
    return;
  }
  availability.push(date);
  saveAvailability(currentUser, availability);
  renderAvailability();
  availabilityDateInput.value = "";
  setNotice(dashboardNotice, "Dia adicionado com sucesso.", false);
}

async function registerUser() {
  clearNotice(authNotice);
  const email = signupEmail.value.trim().toLowerCase();
  const password = signupPassword.value;
  if (!email || !password) {
    setNotice(authNotice, "Preencha o email e a password.");
    return;
  }
  const accounts = getAccounts();
  if (accounts[email]) {
    setNotice(authNotice, "Este email já tem conta.");
    return;
  }
  const passwordHash = await hashText(password);
  accounts[email] = { passwordHash };
  saveAccounts(accounts);
  signupEmail.value = "";
  signupPassword.value = "";
  setNotice(authNotice, "Conta criada. Faça login acima.", false);
}

async function loginUser() {
  clearNotice(authNotice);
  const email = loginEmail.value.trim().toLowerCase();
  const password = loginPassword.value;
  if (!email || !password) {
    setNotice(authNotice, "Preencha o email e a password.");
    return;
  }
  const accounts = getAccounts();
  const account = accounts[email];
  if (!account) {
    setNotice(authNotice, "Conta não encontrada.");
    return;
  }
  const passwordHash = await hashText(password);
  if (passwordHash !== account.passwordHash) {
    setNotice(authNotice, "Password incorreta.");
    return;
  }
  loginEmail.value = "";
  loginPassword.value = "";
  currentUser = email;
  localStorage.setItem("vanavailability_session", email);
  updateDashboard();
}

function logout() {
  currentUser = null;
  googleAccessToken = null;
  localStorage.removeItem("vanavailability_session");
  authPanel.classList.remove("hidden");
  dashboardPanel.classList.add("hidden");
  setActiveTab(true);
}

function initGoogleTokenClient() {
  if (!window.google || !window.google.accounts || !window.google.accounts.oauth2) {
    setNotice(dashboardNotice, "Não foi possível carregar a biblioteca Google. Verifique a ligação à internet.");
    return;
  }
  if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID.includes("YOUR_GOOGLE_CLIENT_ID")) {
    setNotice(dashboardNotice, "Substitua GOOGLE_CLIENT_ID no app.js com o seu Client ID.");
    return;
  }
  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: GOOGLE_CLIENT_ID,
    scope: GOOGLE_SCOPES,
    callback: (response) => {
      if (response.error) {
        setNotice(dashboardNotice, `Falha ao ligar Google: ${response.error}`);
        return;
      }
      googleAccessToken = response.access_token;
      googleStatusCard.classList.remove("hidden");
      googleStatus.textContent = "Estado: ligado";
      setNotice(dashboardNotice, "Google Calendar ligado.", false);
    },
  });
}

function requestGoogleAccessToken() {
  if (!tokenClient) {
    initGoogleTokenClient();
    if (!tokenClient) return;
  }
  tokenClient.requestAccessToken({ prompt: "consent" });
}

async function syncToGoogle() {
  clearNotice(dashboardNotice);
  if (!googleAccessToken) {
    setNotice(dashboardNotice, "Primeiro ligue o Google Calendar.");
    return;
  }
  const availability = getAvailability(currentUser);
  const existing = await listCalendarEvents();
  if (!existing) return;
  const localDates = new Set(availability);
  const remoteDates = new Map();
  existing.forEach((event) => {
    const date = event.start?.date;
    if (date) {
      remoteDates.set(date, event);
    }
  });
  for (const date of localDates) {
    if (!remoteDates.has(date)) {
      await createCalendarEvent(date);
    }
  }
  for (const [date, event] of remoteDates.entries()) {
    if (!localDates.has(date) && event.id) {
      await deleteCalendarEvent(event.id);
    }
  }
  setNotice(dashboardNotice, "Sincronização concluída.", false);
}

async function listCalendarEvents() {
  try {
    const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&timeMin=${encodeURIComponent(new Date().toISOString())}&q=Van%20Indispon%C3%ADvel`, {
      headers: {
        Authorization: `Bearer ${googleAccessToken}`,
      },
    });
    if (!response.ok) {
      const error = await response.json();
      setNotice(dashboardNotice, `Erro Google: ${error.error?.message || response.statusText}`);
      return null;
    }
    const data = await response.json();
    return data.items || [];
  } catch (error) {
    setNotice(dashboardNotice, "Erro ao aceder ao Google Calendar.");
    return null;
  }
}

async function createCalendarEvent(date) {
  const event = {
    summary: "Van Indisponível",
    description: "Dia marcado como indisponível em VanAvailability.",
    start: { date },
    end: { date },
  };
  await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${googleAccessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(event),
  });
}

async function deleteCalendarEvent(eventId) {
  await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${googleAccessToken}`,
    },
  });
}

function initAuth() {
  const storedUser = localStorage.getItem("vanavailability_session");
  if (storedUser) {
    currentUser = storedUser;
    updateDashboard();
  }
}

showLogin.addEventListener("click", () => setActiveTab(true));
showSignup.addEventListener("click", () => setActiveTab(false));
signupButton.addEventListener("click", registerUser);
loginButton.addEventListener("click", loginUser);
signoutButton.addEventListener("click", logout);
addDateButton.addEventListener("click", addAvailability);
loadGoogleButton.addEventListener("click", requestGoogleAccessToken);
syncGoogleButton.addEventListener("click", syncToGoogle);
googleLoginButton.addEventListener("click", requestGoogleAccessToken);

window.addEventListener("load", () => {
  initAuth();
  initGoogleTokenClient();
});
