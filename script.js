/**
 * EduGrade - Student Result System JavaScript Controller
 * Act as Senior Frontend Developer. Implements validation, grade calculations,
 * and responsive UI updates with micro-animations.
 */

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // DOM Element Cache
    // ==========================================
    const elements = {
        form: document.getElementById('resultForm'),
        studentNameInput: document.getElementById('studentName'),
        subjectSelect: document.getElementById('subjectName'),
        marksInput: document.getElementById('studentMarks'),
        
        // Error components
        errorAlert: document.getElementById('errorAlert'),
        errorMessage: document.getElementById('errorMessage'),
        
        // Result components
        resultSection: document.getElementById('resultSection'),
        resultBadge: document.getElementById('resultBadge'),
        resultStatusText: document.getElementById('resultStatusText'),
        passIcon: document.getElementById('passIcon'),
        failIcon: document.getElementById('failIcon'),
        
        // Progress Ring Gauge
        progressIndicator: document.getElementById('progressIndicator'),
        displayMarks: document.getElementById('displayMarks'),
        
        // Feedback components
        feedbackHeader: document.getElementById('feedbackHeader'),
        feedbackText: document.getElementById('feedbackText'),
        
        // Details Grid
        detailStudentName: document.getElementById('detailStudentName'),
        detailSubject: document.getElementById('detailSubject'),
        detailGrade: document.getElementById('detailGrade'),
        detailPercentage: document.getElementById('detailPercentage'),
        
        // Buttons
        clearBtn: document.getElementById('clearBtn'),
        submitBtn: document.getElementById('submitBtn')
    };

    // Constant for progress ring math (2 * PI * r) where r = 52
    const PROGRESS_RING_CIRCUMFERENCE = 326.72;

    // Initialize progress ring layout
    elements.progressIndicator.style.strokeDasharray = PROGRESS_RING_CIRCUMFERENCE;
    elements.progressIndicator.style.strokeDashoffset = PROGRESS_RING_CIRCUMFERENCE;

    // ==========================================
    // Event Listeners Setup
    // ==========================================
    elements.form.addEventListener('submit', handleFormSubmit);
    elements.clearBtn.addEventListener('click', handleReset);
    elements.marksInput.addEventListener('keydown', preventInvalidKeystrokes);
    elements.marksInput.addEventListener('input', validateOnInput);

    // ==========================================
    // Core Handlers
    // ==========================================

    /**
     * Handles form submission for result check.
     * Accessible by either clicking check button or pressing Enter key inside form.
     */
    function handleFormSubmit(e) {
        e.preventDefault();
        
        // 1. Clear previous errors and results to ensure clean slate
        clearAlertAndResult();
        
        // 2. Fetch and sanitize form data
        const studentNameValue = elements.studentNameInput.value.trim();
        const subjectValue = elements.subjectSelect.value;
        const marksValueRaw = elements.marksInput.value.trim();

        // 3. Validation Logic
        const validation = validateMarks(marksValueRaw);
        if (!validation.isValid) {
            showError(validation.errorMessage);
            triggerShakeAnimation();
            return;
        }

        // 4. Computation
        const marks = validation.parsedValue;
        const resultData = processResult(studentNameValue, subjectValue, marks);

        // 5. Render Output
        renderResult(resultData);
    }

    /**
     * Resets the entire form and clears UI states.
     */
    function handleReset() {
        elements.form.reset();
        clearAlertAndResult();
        elements.studentNameInput.focus();
    }

    /**
     * Clears all status indicators, alerts, and results from view.
     */
    function clearAlertAndResult() {
        hideError();
        hideResult();
    }

    // ==========================================
    // Input Handling & Validation
    // ==========================================

    /**
     * Validates input values.
     * Returns validation result object containing status and processed value or error message.
     */
    function validateMarks(marksStr) {
        // Check for empty input
        if (marksStr === '') {
            return {
                isValid: false,
                errorMessage: 'Marks field cannot be empty. Please enter a value between 0 and 100.'
            };
        }

        // Parse to float to support decimal scores if inputted
        const marksNum = parseFloat(marksStr);

        // Check if value is a valid numeric number
        if (isNaN(marksNum)) {
            return {
                isValid: false,
                errorMessage: 'Please enter a valid numeric value.'
            };
        }

        // Validate range bounds [0, 100]
        if (marksNum < 0 || marksNum > 100) {
            return {
                isValid: false,
                errorMessage: `Invalid marks: ${marksNum}. Marks must be between 0 and 100.`
            };
        }

        return {
            isValid: true,
            parsedValue: marksNum
        };
    }

    /**
     * Filters keystrokes dynamically on the number input to prevent entering letters or invalid characters.
     */
    function preventInvalidKeystrokes(e) {
        // Allow navigation/editing keys: Backspace, Delete, Tab, Escape, Enter, Arrow keys, decimal points
        const allowedKeys = [
            'Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 
            'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', '.'
        ];

        // If key is an allowed edit key or is a number, permit it
        if (allowedKeys.includes(e.key) || (e.key >= '0' && e.key <= '9')) {
            // Guard against multiple decimals
            if (e.key === '.' && elements.marksInput.value.includes('.')) {
                e.preventDefault();
            }
            return;
        }

        // Prevent copying text or inputs that are non-numeric
        if (e.ctrlKey || e.metaKey) {
            return; // Allow standard copy/paste commands, system will re-validate on paste/input
        }

        // Block everything else (letters, other symbols)
        e.preventDefault();
    }

    /**
     * Validates input while typing or pasting.
     * Immediately resets out of bounds entries.
     */
    function validateOnInput() {
        const value = elements.marksInput.value;
        if (value !== '') {
            const num = parseFloat(value);
            // Cap at 100 immediately to prevent typing larger numbers
            if (num > 100) {
                elements.marksInput.value = '100';
            }
            // Block negative values if they exceed range on input
            if (num < 0) {
                elements.marksInput.value = '0';
            }
        }
    }

    // ==========================================
    // Analytics & Processing Engine
    // ==========================================

    /**
     * Calculates grade, pass/fail status, and custom messages based on inputs.
     */
    function processResult(name, subject, marks) {
        const isPass = marks >= 50;
        const displayName = name === '' ? 'Candidate' : name;
        
        let grade = '';
        let feedbackTitle = '';
        let feedbackDesc = '';

        // Standard Academic Grading Matrix
        if (marks >= 90) {
            grade = 'A+';
            feedbackTitle = 'Outstanding Achievement!';
            feedbackDesc = `Superb job, ${displayName}! You scored ${marks}% in ${subject}, showing a mastery of the subject matter.`;
        } else if (marks >= 80) {
            grade = 'A';
            feedbackTitle = 'Excellent Work!';
            feedbackDesc = `Congratulations, ${displayName}! You achieved a strong grade of A (${marks}%) in ${subject}. Keep it up.`;
        } else if (marks >= 70) {
            grade = 'B';
            feedbackTitle = 'Very Good Effort!';
            feedbackDesc = `Well done, ${displayName}! A score of ${marks}% in ${subject} represents a solid performance.`;
        } else if (marks >= 60) {
            grade = 'C';
            feedbackTitle = 'Good Progress!';
            feedbackDesc = `${displayName}, you successfully passed ${subject} with a grade of C (${marks}%). Continuing to practice will lead to higher success.`;
        } else if (marks >= 50) {
            grade = 'D';
            feedbackTitle = 'Satisfactory Pass';
            feedbackDesc = `${displayName}, you have passed ${subject} with a grade of D (${marks}%). You met the baseline requirements, but review is recommended.`;
        } else {
            grade = 'F';
            feedbackTitle = 'Incomplete / Needs Focus';
            feedbackDesc = `Unfortunately, ${displayName}, you scored ${marks}% in ${subject}, which is below the 50% threshold. Regular study and support can help you succeed next time.`;
        }

        return {
            name: displayName,
            subject,
            marks,
            grade,
            isPass,
            feedbackTitle,
            feedbackDesc
        };
    }

    // ==========================================
    // UI Rendering Functions
    // ==========================================

    /**
     * Displays a clean, localized validation error.
     */
    function showError(message) {
        elements.errorMessage.textContent = message;
        elements.errorAlert.classList.remove('hidden');
    }

    /**
     * Removes the validation error message block.
     */
    function hideError() {
        elements.errorMessage.textContent = '';
        elements.errorAlert.classList.add('hidden');
    }

    /**
     * Shakes the card component to highlight form errors.
     */
    function triggerShakeAnimation() {
        const card = document.querySelector('.result-card');
        card.style.animation = 'none';
        // Force Reflow
        void card.offsetWidth;
        card.style.animation = 'shake 0.4s ease-in-out';
    }

    /**
     * Dynamically reveals the result sheet and sets values.
     */
    function renderResult(result) {
        // Set individual detail cards
        elements.detailStudentName.textContent = result.name;
        elements.detailSubject.textContent = result.subject;
        elements.detailGrade.textContent = result.grade;
        elements.detailPercentage.textContent = `${result.marks}%`;
        
        // Set dynamic text
        elements.feedbackHeader.textContent = result.feedbackTitle;
        elements.feedbackText.textContent = result.feedbackDesc;
        
        // Animate raw marks digits
        animateScoreNumber(result.marks);

        // Adjust Pass / Fail indicator badges & icon styling
        if (result.isPass) {
            // Apply PASS visual tokens
            elements.resultBadge.className = 'result-badge badge-pass';
            elements.resultStatusText.textContent = 'PASS';
            elements.passIcon.classList.remove('hidden');
            elements.failIcon.classList.add('hidden');
            
            // Adjust Gauge colors
            elements.progressIndicator.className = 'progress-ring__circle gauge-pass';
        } else {
            // Apply FAIL visual tokens
            elements.resultBadge.className = 'result-badge badge-fail';
            elements.resultStatusText.textContent = 'FAIL';
            elements.failIcon.classList.remove('hidden');
            elements.passIcon.classList.add('hidden');
            
            // Adjust Gauge colors
            elements.progressIndicator.className = 'progress-ring__circle gauge-fail';
        }

        // Draw Gauge progress
        drawProgressRing(result.marks);

        // Transition layout section visibility
        elements.resultSection.classList.remove('hidden');
    }

    /**
     * Resets visual result section parameters.
     */
    function hideResult() {
        elements.resultSection.classList.add('hidden');
        // Reset Gauge stroke
        elements.progressIndicator.style.strokeDashoffset = PROGRESS_RING_CIRCUMFERENCE;
        elements.displayMarks.textContent = '0';
    }

    /**
     * Sets the stroke-dashoffset based on marks percentage.
     */
    function drawProgressRing(percentage) {
        // Circumference subtraction for the offset
        const offset = PROGRESS_RING_CIRCUMFERENCE - (percentage / 100) * PROGRESS_RING_CIRCUMFERENCE;
        // Apply with small delay to allow element transitions to execute first
        setTimeout(() => {
            elements.progressIndicator.style.strokeDashoffset = offset;
        }, 50);
    }

    /**
     * Animates text score number digits from 0 up to actual mark value.
     */
    function animateScoreNumber(targetValue) {
        const startValue = 0;
        const duration = 800; // matching progress ring CSS transitions
        const startTime = performance.now();

        function updateNumber(currentTime) {
            const elapsedTime = currentTime - startTime;
            if (elapsedTime >= duration) {
                // Formatting decimals clean for display, e.g. "98.5" or "98"
                elements.displayMarks.textContent = Number.isInteger(targetValue) 
                    ? targetValue.toString() 
                    : targetValue.toFixed(1);
                return;
            }

            const progressRatio = elapsedTime / duration;
            // Easing function for numbers animation: easeOutQuad
            const easeProgress = progressRatio * (2 - progressRatio);
            const currentValue = startValue + (targetValue - startValue) * easeProgress;

            elements.displayMarks.textContent = Number.isInteger(targetValue)
                ? Math.floor(currentValue).toString()
                : currentValue.toFixed(1);

            requestAnimationFrame(updateNumber);
        }

        requestAnimationFrame(updateNumber);
    }
});
