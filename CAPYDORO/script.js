/* =====================================================
   CAPYDORO
   Capybara Pomodoro Timer
===================================================== */


/* =====================================================
   ELEMENTS
===================================================== */

// Timer
const minutesDisplay = document.getElementById("minutes");
const secondsDisplay = document.getElementById("seconds");
const progressBar = document.getElementById("progressBar");
const statusText = document.getElementById("statusText");
const sessionNumber = document.getElementById("sessionNumber");

// Controls
const startBtn = document.getElementById("startBtn");
const startText = document.getElementById("startText");
const startIcon = document.getElementById("startIcon");
const resetBtn = document.getElementById("resetBtn");
const skipBtn = document.getElementById("skipBtn");

// Modes
const modeButtons = document.querySelectorAll(".mode-btn");

// Stats
const completedSessions = document.getElementById("completedSessions");
const focusMinutes = document.getElementById("focusMinutes");
const streak = document.getElementById("streak");
const quote = document.getElementById("quote");

// Settings
const settingsBtn = document.getElementById("settingsBtn");
const settingsModal = document.getElementById("settingsModal");
const closeSettings = document.getElementById("closeSettings");
const saveSettings = document.getElementById("saveSettings");

const focusInput = document.getElementById("focusInput");
const shortInput = document.getElementById("shortInput");
const longInput = document.getElementById("longInput");


/* =====================================================
   STORAGE KEYS
===================================================== */

const TIMER_STORAGE_KEY = "capydoro_timer";
const STATS_STORAGE_KEY = "capydoro_stats";
const SETTINGS_STORAGE_KEY = "capydoro_settings";


/* =====================================================
   DEFAULT SETTINGS
===================================================== */

const defaultSettings = {
    pomodoro: 25,
    short: 5,
    long: 15
};

let settings = {
    ...defaultSettings
};


/* =====================================================
   TIMER VARIABLES
===================================================== */

let currentMode = "pomodoro";

let timeLeft = settings.pomodoro * 60;

let totalTime = timeLeft;

let endTime = null;

let timerInterval = null;

let isRunning = false;

let currentSession = 1;


/* =====================================================
   STATS
===================================================== */

let completed = 0;

let totalFocusMinutes = 0;

let currentStreak = 0;


/* =====================================================
   QUOTES
===================================================== */

const quotes = [
    "Slow and steady, just like a capybara.",
    "One task at a time.",
    "Take it easy, but keep going.",
    "Focus mode: capybara activated.",
    "You got this. Stay cozy.",
    "Small progress is still progress.",
    "Deep breath. Let's get things done.",
    "No rush. Just focus.",
    "Stay calm and keep going.",
    "A little progress is still progress."
];


/* =====================================================
   LOAD SETTINGS
===================================================== */

function loadSettings() {

    try {

        const saved =
            localStorage.getItem(
                SETTINGS_STORAGE_KEY
            );

        if (saved) {

            const parsed =
                JSON.parse(saved);

            settings = {
                ...defaultSettings,
                ...parsed
            };

        }

    } catch (error) {

        console.error(
            "Could not load settings:",
            error
        );

        settings = {
            ...defaultSettings
        };

    }

    focusInput.value = settings.pomodoro;
    shortInput.value = settings.short;
    longInput.value = settings.long;

}


/* =====================================================
   SAVE SETTINGS
===================================================== */

function saveSettingsToStorage() {

    localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(settings)
    );

}


/* =====================================================
   LOAD STATS
===================================================== */

function loadStats() {

    try {

        const saved =
            localStorage.getItem(
                STATS_STORAGE_KEY
            );

        if (!saved) {
            return;
        }

        const parsed =
            JSON.parse(saved);

        completed =
            parsed.completed || 0;

        totalFocusMinutes =
            parsed.totalFocusMinutes || 0;

        currentStreak =
            parsed.currentStreak || 0;

        currentSession =
            parsed.currentSession || 1;

    } catch (error) {

        console.error(
            "Could not load stats:",
            error
        );

    }

}


/* =====================================================
   SAVE STATS
===================================================== */

function saveStats() {

    const stats = {

        completed,
        totalFocusMinutes,
        currentStreak,
        currentSession

    };

    localStorage.setItem(
        STATS_STORAGE_KEY,
        JSON.stringify(stats)
    );

}


/* =====================================================
   UPDATE STATS
===================================================== */

function updateStats() {

    completedSessions.textContent =
        completed;

    focusMinutes.textContent =
        totalFocusMinutes;

    streak.textContent =
        currentStreak;

    sessionNumber.textContent =
        currentSession;

}


/* =====================================================
   SAVE TIMER STATE
===================================================== */

function saveTimerState() {

    const state = {

        currentMode,

        timeLeft,

        totalTime,

        endTime,

        isRunning,

        currentSession

    };

    localStorage.setItem(
        TIMER_STORAGE_KEY,
        JSON.stringify(state)
    );

}


/* =====================================================
   UPDATE TIMER DISPLAY
===================================================== */

function updateDisplay() {

    const safeTime =
        Math.max(0, timeLeft);

    const minutes =
        Math.floor(safeTime / 60);

    const seconds =
        safeTime % 60;


    minutesDisplay.textContent =
        String(minutes).padStart(2, "0");

    secondsDisplay.textContent =
        String(seconds).padStart(2, "0");


    /* Progress */

    let progress = 0;

    if (totalTime > 0) {

        const elapsed =
            totalTime - safeTime;

        progress =
            (elapsed / totalTime) * 100;

    }

    progress =
        Math.max(
            0,
            Math.min(100, progress)
        );

    progressBar.style.width =
        `${progress}%`;


    /* Browser title */

    if (isRunning) {

        document.title =
            `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")} • CAPYDORO`;

    } else {

        document.title =
            "CAPYDORO";

    }

}


/* =====================================================
   UPDATE STATUS
===================================================== */

function updateStatus() {

    if (currentMode === "pomodoro") {

        statusText.textContent =
            isRunning
                ? "Capybara is focusing..."
                : "Time to focus!";

    }

    if (currentMode === "short") {

        statusText.textContent =
            isRunning
                ? "Taking a little break..."
                : "Short break time!";

    }

    if (currentMode === "long") {

        statusText.textContent =
            isRunning
                ? "Enjoy your long break!"
                : "Long break time!";

    }

}


/* =====================================================
   UPDATE START BUTTON
===================================================== */

function updateStartButton() {

    if (isRunning) {

        startIcon.textContent = "Ⅱ";
        startText.textContent = "Pause";

        return;

    }

    if (timeLeft !== totalTime) {

        startIcon.textContent = "▶";
        startText.textContent = "Resume";

        return;

    }

    startIcon.textContent = "▶";
    startText.textContent = "Start";

}


/* =====================================================
   LOCK SETTINGS WHILE TIMER RUNS
===================================================== */

function updateSettingsLock() {

    const locked = isRunning;

    focusInput.disabled = locked;
    shortInput.disabled = locked;
    longInput.disabled = locked;
    saveSettings.disabled = locked;

}


/* =====================================================
   START TIMER
===================================================== */

function startTimer() {

    if (isRunning) {

        pauseTimer();

        return;

    }


    if (timeLeft <= 0) {

        resetTimer();

    }


    /*
       Instead of simply subtracting 1 every second,
       we calculate the exact finish time.

       This makes the timer catch up correctly when
       the browser becomes active again.
    */

    endTime =
        Date.now() +
        (timeLeft * 1000);


    isRunning = true;


    clearInterval(timerInterval);


    timerInterval =
        setInterval(
            updateRunningTimer,
            250
        );


    updateRunningTimer();

    updateStartButton();
    updateStatus();
    updateSettingsLock();

    saveTimerState();

    requestNotificationPermission();

}


/* =====================================================
   UPDATE RUNNING TIMER
===================================================== */

function updateRunningTimer() {

    if (!isRunning || !endTime) {
        return;
    }


    const remaining =
        Math.max(
            0,
            endTime - Date.now()
        );


    timeLeft =
        Math.ceil(
            remaining / 1000
        );


    updateDisplay();


    if (remaining <= 0) {

        finishTimer();

    }

}


/* =====================================================
   PAUSE TIMER
===================================================== */

function pauseTimer() {

    if (!isRunning) {
        return;
    }


    /*
       Save the exact amount of time remaining
       before pausing.
    */

    const remaining =
        Math.max(
            0,
            endTime - Date.now()
        );


    timeLeft =
        Math.ceil(
            remaining / 1000
        );


    clearInterval(timerInterval);

    timerInterval = null;

    isRunning = false;

    endTime = null;


    updateDisplay();
    updateStartButton();
    updateStatus();
    updateSettingsLock();

    saveTimerState();

}


/* =====================================================
   RESET TIMER
===================================================== */

function resetTimer() {

    clearInterval(timerInterval);

    timerInterval = null;

    isRunning = false;

    endTime = null;


    timeLeft =
        settings[currentMode] * 60;

    totalTime =
        timeLeft;


    updateDisplay();
    updateStartButton();
    updateStatus();
    updateSettingsLock();

    saveTimerState();

}


/* =====================================================
   FINISH TIMER
===================================================== */

function finishTimer() {

    clearInterval(timerInterval);

    timerInterval = null;

    isRunning = false;

    endTime = null;

    timeLeft = 0;


    updateDisplay();

    playNotificationSound();


    /* ==============================
       FOCUS FINISHED
    ============================== */

    if (currentMode === "pomodoro") {

        completed++;

        totalFocusMinutes +=
            settings.pomodoro;

        currentStreak++;

        currentSession++;


        saveStats();

        updateStats();


        quote.textContent =
            `"${getRandomQuote()}"`;


        sendNotification(
            "CAPYDORO 🦫",
            "Focus session complete! Time for a little break."
        );


        /*
           Automatically switch to
           short break.
        */

        switchMode("short");

        return;

    }


    /* ==============================
       BREAK FINISHED
    ============================== */

    sendNotification(
        "CAPYDORO 🦫",
        "Break finished! Ready to focus again?"
    );


    switchMode("pomodoro");

}


/* =====================================================
   SWITCH MODE
===================================================== */

function switchMode(mode) {

    if (isRunning) {
        return;
    }


    if (
        !Object.prototype.hasOwnProperty.call(
            settings,
            mode
        )
    ) {

        return;

    }


    currentMode = mode;


    timeLeft =
        settings[mode] * 60;

    totalTime =
        timeLeft;

    endTime = null;


    modeButtons.forEach(
        button => {

            button.classList.toggle(
                "active",
                button.dataset.mode === mode
            );

        }
    );


    updateDisplay();
    updateStartButton();
    updateStatus();
    updateSettingsLock();

    saveTimerState();

}


/* =====================================================
   SKIP
===================================================== */

function skipTimer() {

    if (isRunning) {
        return;
    }


    if (currentMode === "pomodoro") {

        switchMode("short");

    } else {

        switchMode("pomodoro");

    }

}


/* =====================================================
   RANDOM QUOTE
===================================================== */

function getRandomQuote() {

    const randomIndex =
        Math.floor(
            Math.random() * quotes.length
        );

    return quotes[randomIndex];

}


/* =====================================================
   NOTIFICATIONS
===================================================== */

function requestNotificationPermission() {

    if (
        "Notification" in window &&
        Notification.permission === "default"
    ) {

        Notification.requestPermission();

    }

}


function sendNotification(
    title,
    message
) {

    if (
        "Notification" in window &&
        Notification.permission === "granted"
    ) {

        try {

            new Notification(
                title,
                {
                    body: message
                }
            );

        } catch (error) {

            console.log(
                "Notification unavailable."
            );

        }

    }

}


/* =====================================================
   NOTIFICATION SOUND
===================================================== */

function playNotificationSound() {

    try {

        const AudioContext =
            window.AudioContext ||
            window.webkitAudioContext;


        if (!AudioContext) {
            return;
        }


        const audioContext =
            new AudioContext();

        const oscillator =
            audioContext.createOscillator();

        const gain =
            audioContext.createGain();


        oscillator.connect(gain);

        gain.connect(
            audioContext.destination
        );


        oscillator.type = "sine";

        oscillator.frequency.value = 700;


        gain.gain.setValueAtTime(
            0.001,
            audioContext.currentTime
        );


        gain.gain.exponentialRampToValueAtTime(
            0.15,
            audioContext.currentTime + 0.02
        );


        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + 0.5
        );


        oscillator.start();

        oscillator.stop(
            audioContext.currentTime + 0.5
        );

    } catch (error) {

        console.log(
            "Sound unavailable."
        );

    }

}


/* =====================================================
   SAVE NEW SETTINGS
===================================================== */

function saveNewSettings() {

    if (isRunning) {
        return;
    }


    let focus =
        Number(focusInput.value);

    let short =
        Number(shortInput.value);

    let long =
        Number(longInput.value);


    /* Prevent invalid values */

    focus =
        Math.max(
            1,
            Math.min(
                120,
                focus || 25
            )
        );


    short =
        Math.max(
            1,
            Math.min(
                60,
                short || 5
            )
        );


    long =
        Math.max(
            1,
            Math.min(
                120,
                long || 15
            )
        );


    settings = {

        pomodoro: focus,

        short: short,

        long: long

    };


    focusInput.value =
        settings.pomodoro;

    shortInput.value =
        settings.short;

    longInput.value =
        settings.long;


    saveSettingsToStorage();


    /*
       Apply the new duration
       to the current mode.
    */

    timeLeft =
        settings[currentMode] * 60;

    totalTime =
        timeLeft;

    endTime = null;


    updateDisplay();
    updateStartButton();

    saveTimerState();


    settingsModal.classList.add(
        "hidden"
    );

}


/* =====================================================
   OPEN SETTINGS
===================================================== */

function openSettings() {

    settingsModal.classList.remove(
        "hidden"
    );

    updateSettingsLock();

}


/* =====================================================
   CLOSE SETTINGS
===================================================== */

function closeSettingsModal() {

    settingsModal.classList.add(
        "hidden"
    );

}


/* =====================================================
   VISIBILITY CHANGE
===================================================== */

document.addEventListener(
    "visibilitychange",
    () => {

        /*
           When the user comes back from
           another app/tab or screen lock,
           immediately calculate the correct
           remaining time.
        */

        if (
            document.visibilityState ===
            "visible"
        ) {

            if (isRunning) {

                updateRunningTimer();

            } else {

                updateDisplay();

            }

        }

    }
);


/* =====================================================
   WINDOW FOCUS
===================================================== */

window.addEventListener(
    "focus",
    () => {

        if (isRunning) {

            updateRunningTimer();

        }

    }
);


/* =====================================================
   BEFORE PAGE CLOSE
===================================================== */

window.addEventListener(
    "beforeunload",
    () => {

        saveTimerState();

    }
);


/* =====================================================
   BUTTON EVENTS
===================================================== */

startBtn.addEventListener(
    "click",
    startTimer
);


resetBtn.addEventListener(
    "click",
    resetTimer
);


skipBtn.addEventListener(
    "click",
    skipTimer
);


/* =====================================================
   MODE BUTTON EVENTS
===================================================== */

modeButtons.forEach(
    button => {

        button.addEventListener(
            "click",
            () => {

                switchMode(
                    button.dataset.mode
                );

            }
        );

    }
);


/* =====================================================
   SETTINGS EVENTS
===================================================== */

settingsBtn.addEventListener(
    "click",
    openSettings
);


closeSettings.addEventListener(
    "click",
    closeSettingsModal
);


saveSettings.addEventListener(
    "click",
    saveNewSettings
);


/* Close modal by clicking outside */

settingsModal.addEventListener(
    "click",
    event => {

        if (
            event.target ===
            settingsModal
        ) {

            closeSettingsModal();

        }

    }
);


/* =====================================================
   KEYBOARD SHORTCUTS
===================================================== */

document.addEventListener(
    "keydown",
    event => {

        /*
           Don't trigger shortcuts
           while typing in settings.
        */

        if (
            event.target.tagName ===
            "INPUT"
        ) {

            return;

        }


        /* Space = Start / Pause */

        if (
            event.code === "Space"
        ) {

            event.preventDefault();

            startTimer();

        }


        /* R = Reset */

        if (
            event.key.toLowerCase() === "r"
        ) {

            resetTimer();

        }

    }
);


/* =====================================================
   RESTORE TIMER STATE
===================================================== */

function restoreTimerState() {

    let savedState = null;


    try {

        const saved =
            localStorage.getItem(
                TIMER_STORAGE_KEY
            );

        if (saved) {

            savedState =
                JSON.parse(saved);

        }

    } catch (error) {

        console.error(
            "Could not restore timer:",
            error
        );

        return;

    }


    if (!savedState) {
        return;
    }


    currentMode =
        savedState.currentMode ||
        "pomodoro";


    currentSession =
        savedState.currentSession ||
        1;


    /*
       If the timer was running before
       the page/app became inactive,
       calculate the remaining time using
       the saved end timestamp.
    */

    if (
        savedState.isRunning &&
        savedState.endTime
    ) {

        const remaining =
            Math.max(
                0,
                savedState.endTime -
                Date.now()
            );


        /*
           Timer already finished while
           the app was inactive.
        */

        if (remaining <= 0) {

            timeLeft = 0;

            totalTime =
                savedState.totalTime ||
                settings[currentMode] * 60;

            endTime =
                savedState.endTime;

            isRunning = true;


            finishTimer();

            return;

        }


        timeLeft =
            Math.ceil(
                remaining / 1000
            );


        totalTime =
            savedState.totalTime ||
            settings[currentMode] * 60;

        endTime =
            savedState.endTime;

        isRunning = true;


        clearInterval(timerInterval);


        timerInterval =
            setInterval(
                updateRunningTimer,
                250
            );

    }

    else {

        /*
           Timer was paused.
        */

        isRunning = false;

        endTime = null;


        timeLeft =
            savedState.timeLeft ??
            settings[currentMode] * 60;


        totalTime =
            savedState.totalTime ??
            timeLeft;

    }


    modeButtons.forEach(
        button => {

            button.classList.toggle(
                "active",
                button.dataset.mode ===
                currentMode
            );

        }
    );


    updateStats();
    updateDisplay();
    updateStartButton();
    updateStatus();
    updateSettingsLock();

}


/* =====================================================
   INITIALIZE APP
===================================================== */

function initializeApp() {

    loadSettings();

    loadStats();

    restoreTimerState();

    updateStats();

    updateDisplay();

    updateStartButton();

    updateStatus();

    updateSettingsLock();

}


/* =====================================================
   START CAPYDORO
===================================================== */

initializeApp();