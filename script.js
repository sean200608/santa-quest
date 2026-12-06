// ==========================================
// SANTA CLAUS INTERACTIVE QUEST - MAIN SCRIPT
// Premium festive web experience with 6 strict steps, no scroll
// ==========================================

/* ==========================================
   CONFIGURATION OBJECT
   ========================================== */
// All configurable data in one place - easily editable
const CONFIG = {
    // Secret code to unlock the present (case-insensitive, trimmed)
    secretCode: '2026',

    // Video source - when set, will be used instead of placeholder
    videoSrc: '',

    // Translations for all 3 languages
    translations: {
        // Screen 1: Language Selection
        screen1: {
            title: 'Choose your language / Хэлээ сонгоно уу',
            mongolian: 'Монгол хэл',
            english: 'English',
            australian: 'Australian English'
        },

        // Screen 2: Name Input
        screen2: {
            title: 'Enter your name / [Имяг útga]',
            hintRequired: 'Please enter your name / Нэрээ оруулна уу',
            hintEmpty: 'Name cannot be empty! / Нэр бичнэ үү!',
            submit: 'Submit / Сагсаад'
        },

        // Screen 3: Video with Cipher
        screen3: {
            titlePersonal: (name) => `${name}, this is for you...`,
            titleDefault: 'Video coming soon / Видео скоро появится',
            continue: 'Continue / Ишлэлtee'
        },

        // Screen 4: Secret Code Input
        screen4: {
            title: 'ENTER CODE / НУУЦ КОД ОРУУЛАНУУ',
            hintTitle: 'Hint / Эсвэл албан',
            hintSubmit: 'Submit / Сагсаад',
            wrongCode: 'Incorrect code! / Буруу код! / Wrong code!',
            correctCode: 'Correct code! / Хуулийн код н засварлагдсан!'
        },

        // Screen 5: Present Location
        screen5: {
            titlePresent: (lang) => {
                const titles = {
                    mn: 'Your Present in... / Нүүргäänд эсэн...',
                    en: 'Your Present in...',
                    au: "G'day! Your Present is waiting at..."
                };
                return titles[lang] || titles.en;
            },
            continue: 'Continue / Ишлэлtee'
        },

        // Screen 6: Final Celebration
        screen6: {
            title: 'HAPPY NEW YEAR / Шинэ оны мэнд хүргэе!',
            subtitleTemplate: (name, lang) => {
                const subtitles = {
                    mn: `${name}, Happy New Year! / Шинэ оны мэнд хүргэе!`,
                    en: `Happy New Year, ${name}! / Merry Christmas!`,
                    au: `Happy New Year, legend! / G'day ${name}, hope you had a ripper year!`
                };
                return subtitles[lang] || subtitles.en;
            },
            subtitleDefault: 'HAPPY NEW YEAR!',
            restart: 'Play Again / Энэ боловсрол'
        }
    },

    // Hint texts for each language
    hints: {
        mn: 'Look under the Christmas tree!',
        en: 'Look under the Christmas tree!',
        au: "Look under the Christmas tree, mate!"
    }
};

// ==========================================
// STATE MANAGEMENT
// ==========================================
let state = {
    currentScreen: 1,
    selectedLanguage: null,
    userName: null,
    enteredCode: null
};

// ==========================================
// DOM ELEMENTS CACHING
// ==========================================
const elements = {
    // Screen 1
    screen1: document.getElementById('screen1'),
    langButtons: document.querySelectorAll('.lang-btn'),

    // Screen 2
    screen2: document.getElementById('screen2'),
    nameInput: document.getElementById('nameInput'),
    submitName: document.getElementById('submitName'),
    nameHint: document.getElementById('nameHint'),

    // Screen 3
    screen3: document.getElementById('screen3'),
    screen3Title: document.getElementById('screen3Title'),
    videoPlayer: document.getElementById('videoPlayer'),
    videoPlaceholder: document.getElementById('videoPlaceholder'),
    continue3: document.getElementById('continue3'),

    // Screen 4
    screen4: document.getElementById('screen4'),
    codeInput: document.getElementById('codeInput'),
    submitCode: document.getElementById('submitCode'),
    hintContainer: document.getElementById('hintContainer'),
    hintText: document.getElementById('hintText'),
    continue4: document.getElementById('continue4'),

    // Screen 5
    screen5: document.getElementById('screen5'),
    screen5Title: document.getElementById('screen5Title'),
    presentCard: document.getElementById('presentCard'),
    presentLabel: document.getElementById('presentLabel'),
    continue5: document.getElementById('continue5'),

    // Screen 6
    screen6: document.getElementById('screen6'),
    screen6Title: document.getElementById('screen6Title'),
    finalMessage: document.getElementById('finalMessage'),
    confettiCanvas: document.getElementById('confettiCanvas'),
    restartBtn: document.getElementById('restartBtn')
};

// ==========================================
// SCREEN TRANSITION HELPER
// ==========================================
function showScreen(screenNumber) {
    // Hide all screens
    const allScreens = [
        elements.screen1,
        elements.screen2,
        elements.screen3,
        elements.screen4,
        elements.screen5,
        elements.screen6
    ];

    allScreens.forEach((screen, index) => {
        screen.classList.remove('active');
    });

    // Show the target screen
    if (screenNumber >= 1 && screenNumber <= 6) {
        const targetScreen = document.getElementById(`screen${screenNumber}`);
        if (targetScreen) {
            targetScreen.classList.add('active');
        }
    }

    state.currentScreen = screenNumber;
}

// ==========================================
// INITIALIZE SCREEN 1 (Language Selection)
// ==========================================
function initScreen1() {
    // Remove existing click listeners and re-attach
    elements.langButtons.forEach(btn => {
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
    });
    elements.langButtons = document.querySelectorAll('.lang-btn');

    elements.langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang;
            selectedLanguage = lang;

            // Update UI - add active class
            elements.langButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Transition to screen 2
            showScreen(2);

            // Set name input placeholder based on language
            const placeholders = {
                mn: 'Type your name... / Нэрээ оруулаа...',
                en: 'Type your name...',
                au: "G'day mate, what's your name?"
            };
            elements.nameInput.placeholder = placeholders[lang] || placeholders.en;
        });
    });
}

// ==========================================
// SCREEN 2: NAME INPUT
// ==========================================
function initScreen2() {
    // Clear previous hint
    elements.nameHint.textContent = '';
    elements.nameInput.classList.remove('name-shake');

    // Re-attach submit button
    const newBtn = elements.submitName.cloneNode(true);
    elements.submitName.parentNode.replaceChild(newBtn, elements.submitName);
    const freshSubmitName = document.getElementById('submitName');

    freshSubmitName.addEventListener('click', () => {
        const name = elements.nameInput.value.trim();

        if (!name) {
            // Shake the input
            elements.nameInput.classList.add('name-shake');
            elements.nameHint.textContent = CONFIG.translations.screen2.hintEmpty;
            elements.nameInput.addEventListener('animationend', () => {
                elements.nameInput.classList.remove('name-shake');
            }, { once: true });
            return;
        }

        userName = name;
        state.userName = name;

        // Update screen 2 title with personalized text
        const titleElement = document.getElementById('screen2Title');
        if (titleElement) {
            titleElement.textContent = `${CONFIG.translations.screen2.title} (${name})`;
        }

        // Transition to screen 3
        showScreen(3);

        // Update screen 3 title with personal greeting
        const screen3Title = document.getElementById('screen3Title');
        if (screen3Title) {
            if (lang === 'au') {
                screen3Title.textContent = `G'day ${name}! What's your name, mate?`;
            } else {
                screen3Title.textContent = `${name}, this is for you...`;
            }
        }
    });

    // Allow pressing Enter to submit
    elements.nameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const freshSubmit = document.getElementById('submitName');
            if (freshSubmit) freshSubmit.click();
        }
    });
}

// ==========================================
// SCREEN 3: VIDEO WITH CIPHER
// ==========================================
function initScreen3() {
    // Update title based on language
    const titleElement = document.getElementById('screen3Title');
    if (titleElement) {
        if (lang === 'au') {
            titleElement.textContent = `G'day ${userName}! What's your name, mate?`;
        } else {
            titleElement.textContent = `${userName}, this is for you...`;
        }
    }

    // Handle video player
    if (CONFIG.videoSrc) {
        videoPlayer.src = CONFIG.videoSrc;
        videoPlayer.style.display = 'block';
        videoPlaceholder.style.display = 'none';
    } else {
        videoPlayer.style.display = 'none';
        videoPlaceholder.style.display = 'block';
    }

    // Continue to screen 4
    const newContinue3 = document.getElementById('continue3');
    if (newContinue3) {
        const cloned = newContinue3.cloneNode(true);
        newContinue3.parentNode.replaceChild(cloned, newContinue3);
        const freshContinue3 = document.getElementById('continue3');

        freshContinue3.addEventListener('click', () => {
            showScreen(4);
        });
    }
}

// ==========================================
// SCREEN 4: SECRET CODE INPUT
// ==========================================
function initScreen4() {
    // Update title
    const titleElement = document.getElementById('screen4Title');
    if (titleElement) {
        titleElement.textContent = CONFIG.translations.screen4.title;
    }

    // Handle hint button
    const hintBtn = document.querySelector('.hint-btn');
    if (hintBtn) {
        hintBtn.addEventListener('click', () => {
            if (hintContainer.style.display === 'none' || hintContainer.style.display === '') {
                hintContainer.style.display = 'flex';
                setTimeout(() => hintContainer.classList.add('active'), 10);
            } else {
                hintContainer.classList.remove('active');
                setTimeout(() => {
                    hintContainer.style.display = 'none';
                }, 300);
            }
        });
    }

    // Handle code submission
    const newSubmitCode = document.getElementById('submitCode');
    if (newSubmitCode) {
        const cloned = newSubmitCode.cloneNode(true);
        newSubmitCode.parentNode.replaceChild(cloned, newSubmitCode);
        const freshSubmitCode = document.getElementById('submitCode');

        freshSubmitCode.addEventListener('click', () => {
            const code = codeInput.value.trim();
            enteredCode = code;

            // Check code - case-insensitive and trimmed
            if (code.toLowerCase().trim() === CONFIG.secretCode.toLowerCase()) {
                // Correct code - go to screen 5
                showScreen(5);

                // Update present location text based on language
                const presentLabel = document.getElementById('presentLabel');
                if (presentLabel) {
                    const locationTitles = {
                        mn: 'Look under the Christmas tree!',
                        en: 'Look under the Christmas tree!',
                        au: "Look under the Christmas tree, mate!"
                    };
                    presentLabel.textContent = CONFIG.hints[lang] || CONFIG.hints.en;
                }
            } else {
                // Wrong code - show warning and shake
                codeInput.classList.add('name-shake');
                const wrongMsg = document.createElement('p');
                wrongMsg.id = 'wrongMsg';
                wrongMsg.textContent = CONFIG.translations.screen4.wrongCode;
                wrongMsg.style.color = '#ff6b6b';
                wrongMsg.style.marginTop = '1rem';
                wrongMsg.style.fontSize = '0.9rem';
                codeInput.parentNode.appendChild(wrongMsg);

                // Remove shake after animation
                setTimeout(() => {
                    codeInput.classList.remove('name-shake');
                    const wrongMsg = document.getElementById('wrongMsg');
                    if (wrongMsg) {
                        wrongMsg.remove();
                    }
                }, 400);
            }
        });
    }

    // Allow pressing Enter to submit
    codeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const freshSubmit = document.getElementById('submitCode');
            if (freshSubmit) freshSubmit.click();
        }
    });
}

// ==========================================
// SCREEN 5: PRESENT LOCATION
// ==========================================
function initScreen5() {
    // Update title
    const screen5Title = document.getElementById('screen5Title');
    if (screen5Title) {
        screen5Title.textContent = CONFIG.translations.screen5.titlePresent(lang);
    }

    // Update present label
    const presentLabel = document.getElementById('presentLabel');
    if (presentLabel) {
        presentLabel.textContent = CONFIG.hints[lang] || CONFIG.hints.en;
    }

    // Continue to screen 6
    const newContinue5 = document.getElementById('continue5');
    if (newContinue5) {
        const cloned = newContinue5.cloneNode(true);
        newContinue5.parentNode.replaceChild(cloned, newContinue5);
        const freshContinue5 = document.getElementById('continue5');

        freshContinue5.addEventListener('click', () => {
            showScreen(6);

            // Setup final celebration
            setupFinalScreen();
        });
    }
}

// ==========================================
// SCREEN 6: FINAL CELEBRATION
// ==========================================
function setupFinalScreen() {
    // Update title
    const screen6Title = document.getElementById('screen6Title');
    if (screen6Title) {
        // Determine the appropriate subtitle based on language
        let subtitle;
        if (lang === 'au') {
            subtitle = `Happy New Year, legend! / G'day, ripper year!`;
        } else if (lang === 'mn') {
            subtitle = `${userName}, Happy New Year! / Шинэ оны мэнд хүргэе!`;
        } else {
            subtitle = `Happy New Year, ${userName}! / Merry Christmas!`;
        }
        screen6Title.textContent = subtitle;
    }

    // Generate confetti
    createConfetti();

    // Restart button handler
    const newRestartBtn = document.getElementById('restartBtn');
    if (newRestartBtn) {
        const cloned = newRestartBtn.cloneNode(true);
        newRestartBtn.parentNode.replaceChild(cloned, newRestartBtn);
        const freshRestartBtn = document.getElementById('restartBtn');

        freshRestartBtn.addEventListener('click', () => {
            // Reset state and go back to screen 1
            selectedLanguage = null;
            userName = null;
            enteredCode = null;

            // Reset language buttons
            elements.langButtons.forEach(btn => btn.classList.remove('active'));

            // Go to screen 1
            showScreen(1);
        });
    }
}

// ==========================================
// CONFETTI CANVAS ANIMATION
// ==========================================
function createConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    // Make canvas fill the screen
    canvas.style.width = '100%';
    canvas.style.height = '100%';

    // Confetti pieces
    const colors = ['#ffd93d', '#ff6b6b', '#4ecdc4', '#ffffff', '#071324'];
    const confettiCount = 150;

    const confetti = [];

    for (let i = 0; i < confettiCount; i++) {
        const type = Math.random() > 0.5 ? 'rect' : 'rect';
        const width = Math.random() * 10 + 5;
        const height = Math.random() * 10 + 5;
        const left = Math.random() * (canvasWidth - width);
        const opacity = Math.random() * 0.8 + 0.2;
        const rotation = Math.random() * 360;
        const fallSpeed = Math.random() * 15 + 5;
        const drift = (Math.random() - 0.5) * 20;

        confetti.push({
            type,
            width,
            height,
            left,
            top: -height,
            opacity,
            rotation,
            fallSpeed,
            drift
        });
    }

    function drawConfetti() {
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        confetti.forEach((piece, index) => {
            piece.top += piece.fallSpeed;
            piece.left += piece.drift;

            if (piece.top > canvasHeight) {
                // Reset confetti that fell off screen
                piece.top = -piece.height;
                piece.left = Math.random() * canvasWidth;
                piece.rotation = Math.random() * 360;
                piece.opacity = Math.random() * 0.8 + 0.2;
            }

            ctx.save();
            ctx.translate(piece.left + piece.width / 2, piece.top + piece.height / 2);
            ctx.rotate(piece.rotation * Math.PI / 180);
            ctx.globalAlpha = piece.opacity;
            ctx.fillStyle = piece.opacity > 0.5 ? '#ffd93d' : '#ff6b6b';
            ctx.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
            ctx.restore();
        });

        requestAnimationFrame(drawConfetti);
    }

    // Start the animation
    drawConfetti();
}

// ==========================================
// INITIALIZATION
// ==========================================
function init() {
    // Show first screen
    showScreen(1);

    // Initialize screen 1
    initScreen1();

    // Language selection listeners (will be re-attached in initScreen1)
    // Initial attachment
    elements.langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang;
            selectedLanguage = lang;

            // Update UI
            elements.langButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Reset name input
            elements.nameInput.value = '';
            elements.nameHint.textContent = '';

            // Transition to screen 2
            showScreen(2);
        });
    });
}

// Start the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);