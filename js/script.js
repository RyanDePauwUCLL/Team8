const themeToggle = document.querySelector(".theme-toggle");

themeToggle.addEventListener("click", () => {
    const isDarkMode = document.body.classList.toggle("dark-mode");

    themeToggle.setAttribute("aria-pressed", String(isDarkMode));
    themeToggle.setAttribute(
        "aria-label",
        isDarkMode ? "Lichte modus inschakelen" : "Donkere modus inschakelen"
    );
});
const menuToggle = document.querySelector("#menu-toggle");
const navLinks = document.querySelector("#nav-links");

menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Menu sluiten" : "Menu openen");
});

// ---------- Taken ----------
// shortcut: tasks live in memory only, lost on refresh; add localStorage if the team wants them kept.

const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const taskEmpty = document.querySelector("#task-empty");
const taskCount = document.querySelector("#task-count");
const heroPercent = document.querySelector("#hero-percent");
const heroProgress = document.querySelector("#hero-progress");
let taskId = 0;

function updateProgress() {
    const total = taskList.children.length;
    const done = taskList.querySelectorAll(".done").length;
    const percent = total ? Math.round((done / total) * 100) : 0;

    taskEmpty.hidden = total > 0;
    taskCount.textContent = `${done}/${total} afgerond`;
    heroPercent.textContent = `${percent}%`;
    heroProgress.textContent = `${done} van ${total} taken afgerond`;
}

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;

    const id = `task-${taskId++}`;
    const item = document.createElement("li");
    item.innerHTML = `
        <input type="checkbox" id="${id}" />
        <label for="${id}"></label>
        <button class="task-delete" type="button" aria-label="Taak verwijderen">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
        </button>`;
    item.querySelector("label").textContent = text; // textContent: no HTML injection

    item.querySelector("input").addEventListener("change", (e) => {
        item.classList.toggle("done", e.target.checked);
        updateProgress();
    });
    item.querySelector(".task-delete").addEventListener("click", () => {
        item.remove();
        updateProgress();
    });

    taskList.append(item);
    taskInput.value = "";
    updateProgress();
});

// ---------- Focus timer ----------

const FOCUS_SECONDS = 25 * 60;
const timerDisplay = document.querySelector("#timer-display");
const timerText = document.querySelector("#timer-text");
const timerStart = document.querySelector("#timer-start");
const timerStartLabel = timerStart.querySelector("span");
const timerReset = document.querySelector("#timer-reset");
let secondsLeft = FOCUS_SECONDS;
let timerInterval = null;

function renderTimer() {
    const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
    const seconds = String(secondsLeft % 60).padStart(2, "0");
    timerDisplay.textContent = `${minutes}:${seconds}`;
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

timerStart.addEventListener("click", () => {
    if (timerInterval) {
        stopTimer();
        timerStartLabel.textContent = "Hervatten";
        timerText.textContent = "Even pauze.";
        return;
    }
    if (secondsLeft === 0) secondsLeft = FOCUS_SECONDS;

    timerStartLabel.textContent = "Pauze";
    timerText.textContent = "Focus... je doet het goed!";
    timerInterval = setInterval(() => {
        secondsLeft--;
        renderTimer();
        if (secondsLeft === 0) {
            stopTimer();
            timerStartLabel.textContent = "Start 25 min";
            timerText.textContent = "Goed gedaan! Tijd voor een pauze.";
        }
    }, 1000);
});

timerReset.addEventListener("click", () => {
    stopTimer();
    secondsLeft = FOCUS_SECONDS;
    renderTimer();
    timerStartLabel.textContent = "Start 25 min";
    timerText.textContent = "Klaar voor een productief focusblok?";
});

// ---------- Contact ----------
// shortcut: prototype only confirms locally, nothing is sent; hook up a backend/form service to really deliver messages.

const contactForm = document.querySelector("#contact-form");
const contactSuccess = document.querySelector("#contact-success");
const contactFields = [
    { input: document.querySelector("#contact-name"), empty: "Vul je naam in." },
    { input: document.querySelector("#contact-email"), empty: "Vul je e-mailadres in.", invalid: "Vul een geldig e-mailadres in." },
    { input: document.querySelector("#contact-message"), empty: "Schrijf een bericht." },
];

function validateField({ input, empty, invalid }) {
    const error = document.querySelector(`#${input.id}-error`);
    let message = "";

    if (!input.value.trim()) message = empty;
    else if (!input.checkValidity()) message = invalid;

    error.textContent = message;
    input.setAttribute("aria-invalid", String(Boolean(message)));
    return !message;
}

contactFields.forEach((field) => {
    field.input.addEventListener("input", () => {
        if (field.input.getAttribute("aria-invalid") === "true") validateField(field);
    });
});

contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const results = contactFields.map(validateField);
    const firstInvalid = contactFields[results.indexOf(false)];

    if (firstInvalid) {
        contactSuccess.hidden = true;
        firstInvalid.input.focus();
        return;
    }

    const name = contactFields[0].input.value.trim();
    contactSuccess.textContent = `Bedankt ${name}! Je bericht is succesvol verzonden.`;
    contactSuccess.hidden = false;
    contactForm.reset();
    contactFields.forEach(({ input }) => input.removeAttribute("aria-invalid"));
});
