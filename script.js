// ==========================================
// SANTA CLAUS INTERACTIVE QUEST - MAIN SCRIPT
// 6-step kiosk mode, strict step-by-step navigation
// ==========================================

/* ==========================================
   CONFIGURATION OBJECT
   ========================================== */
const CONFIG = {
    secretCode: '2026',
    videoSrc: '', // Set to 'video.mp4' when you add the file
    translations: {
        screen1: {
            title: 'Choose your language / Хэлээ сонгоно уу',
            mongolian: 'Монгол хэл',
            english: 'English',
            australian: 'Australian English'
        },
        screen2: {
            title: 'Enter your name / [Имяг útga]',
            desc: 'Santa wants to know who you are!',
            hintRequired: 'Please enter your name / Нэрээ оруулна уу',
            hintEmpty: 'Name cannot be empty! / Нэр бичнэ үү!',
            submit: 'Submit / Сагсаад'
        },
        screen3: {
            titlePersonal: (name, lang) => {
                if (lang === 'au') return `G'day ${name}! What's your name, mate?`;
                if (lang === 'mn') return `${name}, та надад хэн бэ?`;
                return `${name}, this is for you...`;
            },
            titleDefault: 'Video coming soon / Видео скоро появится',
            desc: 'A personal message from Santa...',
            continue: 'Continue / Ишлэлtee'
        },
        screen4: {
            title: 'ENTER CODE / НУУЦ КОД ОРУУЛАНУУ',
            desc: 'The secret code is hidden in the video!',
            hintTitle: 'Hint / Тусламж',
            hintSubmit: 'Submit / Сагсаад',
            wrongCode: 'Incorrect code! / Буруу код! / Wrong code!',
            correctCode: 'Correct code! / Зөв код!'
        },
        screen5: {
            titlePresent: (lang) => {
                if (lang === 'au') return "G'day! Your Present is waiting at...";
                if (lang === 'mn') return 'Таны бэлэг энд байна...';
                return 'Your Present in...';
            },
            continue: 'Continue / Ишлэлtee'
        },
        screen6: {
            title: 'HAPPY NEW YEAR / Шинэ оны мэнд хүргэе!',
            subtitleTemplate: (name, lang) => {
                if (lang === 'au') return `Happy New Year, legend! G'day ${name}, hope you had a ripper year!`;
                if (lang === 'mn') return `${name}, Шинэ оны мэнд хүргэе! Happy New Year!`;
                return `Happy New Year, ${name}! Merry Christmas!`;
            },
            restart: 'Play Again / Энэ боловсрол'
        }
    },
    hints: {
        mn: 'Look under the Christmas tree!',
        en: 'Look under the Christmas tree!',
        au: "Look under the Christmas tree, mate!"
    },
    locationTexts: {
        mn: 'Look under the Christmas tree!',
        en: 'Look under the Christmas tree!',
        au: "Look under the Christmas tree, mate!"
    }
};

// ==========================================
// STATE MANAGEMENT
// ==========================================
let state = {
    currentStep: 1,
    selectedLanguage: null,
    userName: null,
    enteredCode: null
};

// ==========================================
// DOM ELEMENTS CACHING
// ==========================================
const elements = {
    // Step 1
    langButtons: document.querySelectorAll('.btn-lang'),

    // Step 2
    nameInput: document.getElementById('nameInput'),
    submitName: document.getElementById('submitName'),
    nameError: document.getElementById('nameError'),
    step2Title: document.getElementById('step2Title'),

    // Step 3
    step3Title: document.getElementById('step3Title'),
    videoPlayer: document.getElementById('videoPlayer'),
    videoPlaceholder: document.getElementById('videoPlaceholder'),
    continue3: document.getElementById('continue3'),

    // Step 4
    codeInput: document.getElementById('codeInput'),
    submitCode: document.getElementById('submitCode'),
    hintBtn: document.getElementById('hintBtn'),
    hintBox: document.getElementById('hintBox'),
    codeError: document.getElementById('codeError'),

    // Step 5
    step5Title: document.getElementById('step5Title'),
    locationText: document.getElementById('locationText'),
    continue5: document.getElementById('continue5'),

    // Step 6
    step6Title: document.getElementById('step6Title'),
    finalMessage: document.getElementById('finalMessage'),
    restartBtn: document.getElementById('restartBtn'),

    // All steps
    allSteps: document.querySelectorAll('.step')
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================
function showStep(stepNumber) {
    elements.allSteps.forEach(step => {
        step.classList.remove('active');
    });

    const targetStep = document.getElementById(`step${stepNumber}`);
    if (targetStep) {
        targetStep.classList.add('active');
    }

    state.currentStep = stepNumber;
}

function getTranslations() {
    return CONFIG.translations;
}

function t(key, ...args) {
    const translations = getTranslations();
    // Navigate nested keys like 'screen2.title'
    const parts = key.split('.');
    let result = translations;
    for (const part of parts) {
        if (result && typeof result === 'object' && part in result) {
            result = result[part];
        } else {
            return key;
        }
    }
    // If it's a function, call it with args
    if (typeof result === 'function') {
        return result(...args);
    }
    return result;
}

// ==========================================
// SNOW ANIMATION (CANVAS)
// ==========================================
function initSnow() {
    const canvas = document.getElementById('snowCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const snowflakes = [];
    const flakeCount = 80;

    for (let i = 0; i < flakeCount; i++) {
        snowflakes.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 3 + 1,
            speedX: (Math.random() - 0.5) * 1.5,
            speedY: Math.random() * 1.5 + 0.5,
            opacity: Math.random() * 0.6 + 0.3
        });
    }

    function animateSnow() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        snowflakes.forEach(flake => {
            flake.x += flake.speedX;
            flake.y += flake.speedY;

            // Wrap around
            if (flake.y > canvas.height) {
                flake.y = -10;
                flake.x = Math.random() * canvas.width;
            }
            if (flake.x > canvas.width) flake.x = 0;
            if (flake.x < 0) flake.x = canvas.width;

            ctx.beginPath();
            ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
            ctx.fill();
        });

        requestAnimationFrame(animateSnow);
    }

    animateSnow();
}

// ==========================================
// CONFETTI ANIMATION
// ==========================================
function createConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const confetti = [];
    const confettiCount = 200;
    const colors = ['#ffd166', '#ff4d4d', '#06d6a0', '#4cc9f0', '#fff'];

    for (let i = 0; i < confettiCount; i++) {
        confetti.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            width: Math.random() * 8 + 4,
            height: Math.random() * 8 + 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 10,
            speedY: Math.random() * 3 + 2,
            speedX: (Math.random() - 0.5) * 3,
            opacity: Math.random() * 0.5 + 0.5
        });
    }

    function animateConfetti() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        confetti.forEach((piece, index) => {
            piece.y += piece.speedY;
            piece.x += piece.speedX;
            piece.rotation += piece.rotationSpeed;

            // Remove if off screen
            if (piece.y > canvas.height + 20) {
                piece.y = -20;
                piece.x = Math.random() * canvas.width;
                piece.opacity = Math.random() * 0.5 + 0.5;
            }

            ctx.save();
            ctx.translate(piece.x, piece.y);
            ctx.rotate(piece.rotation * Math.PI / 180);
            ctx.globalAlpha = piece.opacity;
            ctx.fillStyle = piece.color;
            ctx.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
            ctx.restore();
        });

        requestAnimationFrame(animateConfetti);
    }

    animateConfetti();
}

// ==========================================
// WINTER BACKGROUND - TREE & HOUSES
// ==========================================
function initWinterBackground() {
    const winterBg = document.getElementById('winterBg');
    if (!winterBg) return;

    // Create tree
    const tree = document.createElement('div');
    tree.className = 'tree';
    tree.innerHTML = `
        <div class="tree-star"></div>
        <div class="tree-trunk"></div>
    `;
    winterBg.appendChild(tree);

    // Create gifts
    for (let i = 0; i < 4; i++) {
        const gift = document.createElement('div');
        gift.className = 'gift';
        gift.style.left = `${50 + i * 40}px`;
        gift.style.bottom = '15px';
        winterBg.appendChild(gift);
    }

    // Create houses
    for (let i = 0; i < 6; i++) {
        const house = document.createElement('div');
        house.className = 'house';
        house.style.left = `${i * 18 + 5}%`;
        house.style.bottom = '0';
        winterBg.appendChild(house);
    }
}

// ==========================================
// GARLAND
// ==========================================
function initGarland() {
    const garland = document.getElementById('garland');
    if (!garland) return;

    const bulbCount = Math.floor(window.innerWidth / 100) + 4;

    for (let i = 0; i < bulbCount; i++) {
        const bulb = document.createElement('div');
        bulb.className = 'bulb';
        garland.appendChild(bulb);
    }
}

// ==========================================
// STEP 1: LANGUAGE SELECTION
// ==========================================
function initStep1() {
    elements.langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang;
            state.selectedLanguage = lang;

            // Update UI
            elements.langButtons.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');

            // Go to step 2
            showStep(2);
            initStep2();
        });
    });
}

// ==========================================
// STEP 2: NAME INPUT
// ==========================================
function initStep2() {
    // Clear previous
    elements.nameInput.value = '';
    elements.nameError.textContent = '';
    elements.nameInput.classList.remove('shake');

    // Update title
    if (state.selectedLanguage === 'mn') {
        elements.step2Title.textContent = 'Нэрээ оруулна уу / Enter your name';
    } else if (state.selectedLanguage === 'au') {
        elements.step2Title.textContent = "G'day mate, what's your name?";
    } else {
        elements.step2Title.textContent = 'Enter your name';
    }

    const submitName = elements.submitName;
    submitName.onclick = null; // Remove old listeners
    submitName.addEventListener('click', () => {
        const name = elements.nameInput.value.trim();

        if (!name) {
            // Shake animation
            elements.nameInput.classList.add('shake');
            const errorMsg = state.selectedLanguage === 'mn' ? 'Нэр бичнэ үү!' :
                           state.selectedLanguage === 'au' ? "Name can't be empty, mate!" :
                           'Name cannot be empty!';
            elements.nameError.textContent = errorMsg;

            elements.nameInput.addEventListener('animationend', () => {
                elements.nameInput.classList.remove('shake');
            }, { once: true });
            return;
        }

        state.userName = name;
        showStep(3);
        initStep3();
    });

    // Enter key support
    elements.nameInput.onkeypress = (e) => {
        if (e.key === 'Enter') submitName.click();
    };
}

// ==========================================
// STEP 3: VIDEO
// ==========================================
function initStep3() {
    // Update title
    if (elements.step3Title) {
        elements.step3Title.textContent = t('screen3.titlePersonal', state.userName, state.selectedLanguage);
    }

    // Video handling
    if (CONFIG.videoSrc) {
        elements.videoPlayer.src = CONFIG.videoSrc;
        elements.videoPlayer.style.display = 'block';
        elements.videoPlaceholder.style.display = 'none';
    } else {
        elements.videoPlayer.style.display = 'none';
        elements.videoPlaceholder.style.display = 'flex';
    }

    // Continue button
    if (elements.continue3) {
        elements.continue3.onclick = null;
        elements.continue3.addEventListener('click', () => {
            showStep(4);
            initStep4();
        });
    }
}

// ==========================================
// STEP 4: SECRET CODE
// ==========================================
function initStep4() {
    // Clear
    elements.codeInput.value = '';
    elements.codeError.textContent = '';
    elements.codeInput.classList.remove('shake');
    elements.hintBox.classList.remove('active');

    // Hint button
    if (elements.hintBtn) {
        elements.hintBtn.onclick = null;
        elements.hintBtn.addEventListener('click', () => {
            const hint = CONFIG.hints[state.selectedLanguage] || CONFIG.hints.en;
            elements.hintBox.textContent = `💡 ${hint}`;
            elements.hintBox.classList.add('active');
        });
    }

    // Submit code
    if (elements.submitCode) {
        elements.submitCode.onclick = null;
        elements.submitCode.addEventListener('click', () => {
            const code = elements.codeInput.value.trim().toLowerCase();
            state.enteredCode = code;

            if (code === CONFIG.secretCode.toLowerCase()) {
                showStep(5);
                initStep5();
            } else {
                elements.codeInput.classList.add('shake');
                const errorMsg = state.selectedLanguage === 'mn' ? 'Буруу код!' :
                               state.selectedLanguage === 'au' ? 'Wrong code, mate!' :
                               'Incorrect code!';
                elements.codeError.textContent = errorMsg;

                elements.codeInput.addEventListener('animationend', () => {
                    elements.codeInput.classList.remove('shake');
                }, { once: true });
            }
        });
    }

    // Enter key
    elements.codeInput.onkeypress = (e) => {
        if (e.key === 'Enter') {
            const btn = document.getElementById('submitCode');
            if (btn) btn.click();
        }
    };
}

// ==========================================
// STEP 5: PRESENT LOCATION
// ==========================================
function initStep5() {
    // Update title
    if (elements.step5Title) {
        elements.step5Title.textContent = t('screen5.titlePresent', state.selectedLanguage);
    }

    // Location text
    const location = CONFIG.locationTexts[state.selectedLanguage] || CONFIG.locationTexts.en;
    if (elements.locationText) {
        elements.locationText.textContent = location;
    }

    // Continue
    if (elements.continue5) {
        elements.continue5.onclick = null;
        elements.continue5.addEventListener('click', () => {
            showStep(6);
            initStep6();
        });
    }
}

// ==========================================
// STEP 6: FINAL CELEBRATION
// ==========================================
function initStep6() {
    // Title
    if (elements.step6Title) {
        elements.step6Title.textContent = 'HAPPY NEW YEAR';
    }

    // Final message with name
    if (elements.finalMessage) {
        elements.finalMessage.textContent = t('screen6.subtitleTemplate', state.userName, state.selectedLanguage);
    }

    // Start confetti
    createConfetti();

    // Restart button
    if (elements.restartBtn) {
        elements.restartBtn.onclick = null;
        elements.restartBtn.addEventListener('click', () => {
            // Reset all state
            state.selectedLanguage = null;
            state.userName = null;
            state.enteredCode = null;

            // Reset language buttons
            elements.langButtons.forEach(btn => btn.classList.remove('selected'));

            // Go back to step 1
            showStep(1);
        });
    }
}

// ==========================================
// INITIALIZATION
// ==========================================
function init() {
    // Initialize background effects
    initSnow();
    initGarland();
    initWinterBackground();

    // Start at step 1
    showStep(1);
    initStep1();
}

// Start when DOM is ready
document.addEventListener('DOMContentLoaded', init);