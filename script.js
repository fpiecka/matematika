// State
let currentCategory = 'basic';
let currentProblem = null;

// DOM Elements
const problemContainer = document.getElementById('problem-container');
const answerInput = document.getElementById('answer-input');
const remainderInput = document.getElementById('remainder-input');
const remainderGroup = document.getElementById('remainder-group');
const submitBtn = document.getElementById('submit-btn');
const navButtons = document.querySelectorAll('.nav-btn');
const successOverlay = document.getElementById('success-overlay');

// Initialization
function init() {
    setupEventListeners();
    generateProblem();
}

function setupEventListeners() {
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            generateProblem();
        });
    });

    submitBtn.addEventListener('click', checkAnswer);

    // Add enter key support
    [answerInput, remainderInput].forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') checkAnswer();
        });
    });
}

// Problem Generation
function generateProblem() {
    resetInputs();

    switch (currentCategory) {
        case 'basic':
            generateBasic();
            break;
        case 'written-mul':
            generateWrittenMul();
            break;
        case 'written-add-sub':
            generateWrittenAddSub();
            break;
    }

    renderProblem();
}

function generateBasic() {
    const isMultiplication = Math.random() > 0.5;
    const num1 = Math.floor(Math.random() * 101); // 0-100
    const num2 = Math.floor(Math.random() * 9) + 1; // 1-9

    if (isMultiplication) {
        currentProblem = {
            type: 'inline',
            text: `${num1} × ${num2}`,
            answer: num1 * num2,
            remainder: 0,
            hasRemainder: false
        };
    } else {
        // Division: can have remainder
        currentProblem = {
            type: 'inline',
            text: `${num1} ÷ ${num2}`,
            answer: Math.floor(num1 / num2),
            remainder: num1 % num2,
            hasRemainder: true
        };
    }
}

function generateWrittenMul() {
    const num1 = Math.floor(Math.random() * 900) + 100; // 100-999
    const num2 = Math.floor(Math.random() * 90) + 10;   // 10-99

    currentProblem = {
        type: 'vertical',
        num1: num1,
        num2: num2,
        operator: '×',
        answer: num1 * num2,
        remainder: 0,
        hasRemainder: false
    };
}

function generateWrittenAddSub() {
    const isAddition = Math.random() > 0.5;
    const num1 = Math.floor(Math.random() * 900) + 100;
    const num2 = Math.floor(Math.random() * 900) + 100;

    if (isAddition) {
        currentProblem = {
            type: 'vertical',
            num1: num1,
            num2: num2,
            operator: '+',
            answer: num1 + num2,
            remainder: 0,
            hasRemainder: false
        };
    } else {
        // Subtraction: ensure positive result
        const [large, small] = num1 >= num2 ? [num1, num2] : [num2, num1];
        currentProblem = {
            type: 'vertical',
            num1: large,
            num2: small,
            operator: '−',
            answer: large - small,
            remainder: 0,
            hasRemainder: false
        };
    }
}

// Rendering
function renderProblem() {
    problemContainer.innerHTML = '';

    if (currentProblem.type === 'inline') {
        const span = document.createElement('span');
        span.textContent = currentProblem.text;
        problemContainer.appendChild(span);

        // Show/hide remainder field
        remainderGroup.style.display = currentProblem.hasRemainder ? 'flex' : 'none';
    } else {
        const container = document.createElement('div');
        container.className = 'vertical-problem';

        container.innerHTML = `
            <div>${currentProblem.num1}</div>
            <div><span class="operator">${currentProblem.operator}</span>${currentProblem.num2}</div>
            <div class="vertical-line"></div>
        `;
        problemContainer.appendChild(container);
        remainderGroup.style.display = 'none';
    }

    answerInput.focus();
}

function resetInputs() {
    answerInput.value = '';
    remainderInput.value = '0';
    successOverlay.style.display = 'none';
}

// Validation
function checkAnswer() {
    const userAnwer = parseInt(answerInput.value);
    const userRemainder = parseInt(remainderInput.value);

    if (isNaN(userAnwer)) return;

    const isCorrect = userAnwer === currentProblem.answer &&
        (!currentProblem.hasRemainder || userRemainder === currentProblem.remainder);

    if (isCorrect) {
        handleSuccess();
    } else {
        // Red blink and shake effect for error
        [answerInput, remainderInput].forEach(input => {
            if (input.parentElement.style.display !== 'none') {
                input.classList.add('error-blink');
                setTimeout(() => input.classList.remove('error-blink'), 400);
            }
        });
    }
}

function handleSuccess() {
    // Confetti!
    confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
    });

    successOverlay.style.display = 'flex';

    setTimeout(() => {
        generateProblem();
    }, 1500);
}

init();
