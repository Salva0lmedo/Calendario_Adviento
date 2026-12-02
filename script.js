// Calendario de Adviento — logica de puertas bloqueadas por fecha real

const CAL_YEAR = new Date().getFullYear() === 2026 ? 2026 : new Date().getFullYear();
// Si hoy ya es diciembre, usamos el diciembre de este año. Si no, mostramos el próximo.
const now = new Date();
const targetYear = (now.getMonth() === 11) ? now.getFullYear() : now.getFullYear();

const UNLOCK_ALL = true; // modo prueba: todas las puertas abiertas. Poner en false para el bloqueo real por fecha.

function isUnlocked(day) {
  if (UNLOCK_ALL) return true;
  const today = new Date();
  // Puerta abre si hoy es diciembre y el día ya llegó (o pasó), mismo año
  if (today.getMonth() !== 11) {
    // fuera de diciembre: nada desbloqueado (demo friendly: dejamos ver si ya pasó diciembre este año)
    return today.getFullYear() > targetYear;
  }
  return today.getDate() >= day;
}

// Progreso guardado por usuario (cada nombre tiene su propio set de puertas abiertas)
let currentUser = null;
function openedKey() {
  return "adviento_opened_" + (currentUser || "").trim().toLowerCase();
}
function getOpened() {
  if (!currentUser) return [];
  try { return JSON.parse(localStorage.getItem(openedKey())) || []; }
  catch { return []; }
}
function markOpened(day) {
  if (!currentUser) return;
  const opened = getOpened();
  if (!opened.includes(day)) {
    opened.push(day);
    localStorage.setItem(openedKey(), JSON.stringify(opened));
  }
}

const calendarEl = document.getElementById("calendar");
const modal = document.getElementById("modal");
const modalContent = document.getElementById("modalContent");
const modalClose = document.getElementById("modalClose");

function buildCalendar() {
  calendarEl.innerHTML = "";
  const opened = getOpened();
  DOORS.forEach(door => {
    const unlocked = isUnlocked(door.day);
    const wasOpened = opened.includes(door.day);
    const cell = document.createElement("button");
    cell.className = "door-frame" + (unlocked ? " unlocked" : " locked") + (wasOpened ? " opened" : "");
    cell.setAttribute("aria-label", `Puerta ${door.day}` + (unlocked ? "" : " (bloqueada)"));
    cell.innerHTML = `
      <span class="door-interior">🎁</span>
      <span class="door-panel">
        <span class="door-number">${door.day}</span>
        <span class="door-icon">${unlocked ? "✦" : "🔒"}</span>
      </span>
    `;
    cell.addEventListener("click", () => handleDoorClick(door, unlocked, cell));
    calendarEl.appendChild(cell);
  });
}

function handleDoorClick(door, unlocked, cell) {
  if (!unlocked) {
    cell.classList.add("shake");
    setTimeout(() => cell.classList.remove("shake"), 450);
    return;
  }
  if (cell.classList.contains("opened")) {
    openModal(door);
    return;
  }
  markOpened(door.day);
  cell.classList.add("opened");
  setTimeout(() => openModal(door), 520);
}

function renderContent(door) {
  switch (door.type) {
    case "quote":
      return `<p class="big-emoji">💬</p><p class="content-text">${door.data}</p>`;
    case "emoji":
      return `<p class="emoji-row">${door.data}</p>`;
    case "photo":
      return `
        <img class="content-photo" src="${door.data.src}" alt="${door.data.caption || 'Foto día ' + door.day}">
        ${door.data.caption ? `<p class="content-text">${door.data.caption}</p>` : ""}`;
    case "song":
      return `
        <p class="big-emoji">🎵</p>
        <p class="content-text">${door.data.title}</p>
        <div class="song-embed">
          <iframe src="https://www.youtube.com/embed/${door.data.videoId}" title="${door.data.title}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
        </div>`;
    case "trivia":
      return `
        <p class="big-emoji">❓</p>
        <p class="content-text">${door.data.q}</p>
        <details class="answer-box">
          <summary>Ver respuesta</summary>
          <p>${door.data.a}</p>
        </details>`;
    case "riddle":
      return `
        <p class="big-emoji">🧩</p>
        <p class="content-text">${door.data.q}</p>
        <details class="answer-box">
          <summary>Revelar</summary>
          <p>${door.data.a}</p>
        </details>`;
    case "confetti":
      return `<p class="big-emoji confetti-burst">🎉</p><p class="content-text">${door.data}</p>`;
    case "letter":
      return `
        <p class="big-emoji">❤️</p>
        <div class="letter-text">${door.data.split("\n\n").map(p => `<p>${p}</p>`).join("")}</div>`;
    case "guess":
      return `
        <p class="big-emoji">🥖</p>
        <p class="content-text">${door.data.q}</p>
        <input type="text" class="guess-input" placeholder="Escribí tu respuesta" autocomplete="off">
        <button type="button" class="guess-check-btn">Comprobar</button>
        <p class="guess-result hidden"></p>`;
    case "wish":
      return `
        <p class="big-emoji">👑</p>
        <p class="content-text">Pedí algo para Reyes:</p>
        <textarea class="wish-input" placeholder="Quiero..."></textarea>
        <button type="button" class="wish-send-btn">Enviar deseo 👑</button>
        <p class="wish-sent hidden">¡Enviado! Se abrió tu correo, solo falta mandarlo. 📬</p>`;
    default:
      return `<p class="content-text">${door.data}</p>`;
  }
}

function openModal(door) {
  modalContent.innerHTML = `
    <h2>Día ${door.day}</h2>
    <div class="modal-inner">${renderContent(door)}</div>
  `;
  modal.classList.remove("hidden");
  if (door.type === "confetti") launchConfetti();
  if (door.type === "guess") {
    const input = modalContent.querySelector(".guess-input");
    const checkBtn = modalContent.querySelector(".guess-check-btn");
    const result = modalContent.querySelector(".guess-result");
    const check = () => {
      const guess = input.value.trim().toLowerCase();
      result.classList.remove("hidden");
      if (guess === door.data.a.toLowerCase()) {
        result.textContent = "¡Correcto! La respuesta es TU CHICHIS 😏";
        result.classList.add("guess-correct");
      } else {
        result.textContent = "No es eso... probá de nuevo 🤔";
        result.classList.remove("guess-correct");
      }
    };
    checkBtn.addEventListener("click", check);
    input.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
  }
  if (door.type === "wish") {
    const sendBtn = modalContent.querySelector(".wish-send-btn");
    const textarea = modalContent.querySelector(".wish-input");
    const sentMsg = modalContent.querySelector(".wish-sent");
    sendBtn.addEventListener("click", () => {
      const wish = textarea.value.trim();
      if (!wish) {
        textarea.focus();
        return;
      }
      const from = currentUser || "alguien";
      const subject = `Petición de Reyes de ${from}`;
      const body = `${wish}\n\n— ${from}\n${location.href}`;
      window.location.href = `mailto:salvagarciaolmedo@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      sentMsg.classList.remove("hidden");
    });
  }
}

function closeModal() {
  modal.classList.add("hidden");
}

modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

function launchConfetti() {
  const colors = ["#e63946", "#2a9d8f", "#f4a261", "#e9c46a", "#ffffff"];
  for (let i = 0; i < 40; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = (2 + Math.random() * 2) + "s";
    piece.style.animationDelay = (Math.random() * 0.5) + "s";
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 4500);
  }
}

function createSnow() {
  const snowContainer = document.querySelector(".snow");
  for (let i = 0; i < 40; i++) {
    const flake = document.createElement("div");
    flake.className = "flake";
    flake.textContent = "❄";
    flake.style.left = Math.random() * 100 + "vw";
    flake.style.animationDuration = (5 + Math.random() * 10) + "s";
    flake.style.animationDelay = (Math.random() * 10) + "s";
    flake.style.fontSize = (10 + Math.random() * 14) + "px";
    flake.style.opacity = (0.4 + Math.random() * 0.6).toFixed(2);
    snowContainer.appendChild(flake);
  }
}

// Puerta de entrada (gate)
const GATE_CODE = "reyes"; // palabra clave, comparación case-insensitive
const GATE_NAME_KEY = "adviento_nombre";

const gate = document.getElementById("gate");
const gateHeading = document.querySelector(".gate-heading");
const gateStage = document.querySelector(".gate-stage");
const bigDoor = document.getElementById("bigDoor");
const gateForm = document.getElementById("gateForm");
const gateName = document.getElementById("gateName");
const gateCode = document.getElementById("gateCode");
const gateError = document.getElementById("gateError");
const appContent = document.getElementById("appContent");
const subtitleEl = document.getElementById("subtitle");
const logoutBtn = document.getElementById("logoutBtn");

function enterApp(name) {
  currentUser = name;
  localStorage.setItem(GATE_NAME_KEY, name);
  gate.classList.add("hidden");
  appContent.classList.remove("hidden");
  subtitleEl.textContent = `¡Entraste, ${name}! Abrí una puerta por día. Diciembre trae sorpresa nueva cada vez.`;
  buildCalendar();
}

function logout() {
  currentUser = null;
  localStorage.removeItem(GATE_NAME_KEY);
  appContent.classList.add("hidden");
  gate.classList.remove("hidden");
  gateStage.classList.remove("open");
  gateHeading.classList.remove("fade-out");
  gateForm.reset();
  gateError.classList.add("hidden");
}

bigDoor.addEventListener("click", () => {
  if (gateStage.classList.contains("open")) return;
  gateStage.classList.add("open");
  gateHeading.classList.add("fade-out");
  setTimeout(() => gateName.focus(), 500);
});

gateForm.addEventListener("submit", e => {
  e.preventDefault();
  const name = gateName.value.trim();
  const code = gateCode.value.trim().toLowerCase();
  if (code === GATE_CODE) {
    gateError.classList.add("hidden");
    enterApp(name || "vos");
  } else {
    gateError.classList.remove("hidden");
    gateCode.value = "";
    gateCode.focus();
  }
});

logoutBtn.addEventListener("click", logout);

const savedName = localStorage.getItem(GATE_NAME_KEY);
if (savedName) {
  enterApp(savedName);
}

createSnow();
