/**
 * RolePlay Module
 * Handles roleplay flow, timer, and chat interface
 */

const RolePlay = {
    apiBaseUrl: window.location.origin,
    username: null,
    currentQuestion: null,
    currentQuestionNumber: 0,
    roleplayStartTime: null,
    timerInterval: null,
    timeRemaining: 1 * 60, // 30 minutes in seconds
    isTimerExpired: false,
    isRolePlayActive: false,
    aiRole: null,
    userRole: null,
    situation: null,

    /**
     * Initialize roleplay - Load user data and populate before start panel
     */
    async checkPhaseStatus() {
        try {
            const response = await fetch('/auth/phase-status', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: this.username })
            });

            if (response.ok) {
                const data = await response.json();
                return data.phase_completed || 0;
            }
        } catch (error) {
            console.error('[RolePlay] Error checking phase status:', error);
        }
        return 0;
    },

    async updatePhaseCompletion(phase) {
        try {
            const response = await fetch('/auth/update-phase', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: this.username, phase: phase })
            });

            if (response.ok) {
                console.log(`[RolePlay] Phase ${phase} marked as completed`);
                return true;
            }
        } catch (error) {
            console.error('[RolePlay] Error updating phase:', error);
        }
        return false;
    },

    async saveProgressAndComplete() {
        try {
            await fetch(`${this.apiBaseUrl}/api/roleplay/end`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: this.username })
            });

            await this.updatePhaseCompletion(3);
        } catch (error) {
            console.error('[RolePlay] Error saving progress:', error);
        }
    },

    async init() {
        console.log('[RolePlay] Initializing roleplay module...');
        // Get username from email (since login stores email as userEmail)
        this.username = Auth.getUserEmail() || Auth.getUserName();
        console.log('[RolePlay] Username:', this.username);

        // Check if phase already completed
        const phaseCompleted = await this.checkPhaseStatus();
        if (phaseCompleted >= 3) {
            await CustomModal.warning('You have already attempted this phase.', 'Already Completed');
            window.location.href = '/employee/dashboard';
            return;
        }

        // Check if phase 2 is completed (prerequisite)
        if (phaseCompleted < 2) {
            await CustomModal.warning('Please complete the Case Study first.', 'Phase Locked');
            window.location.href = '/employee/dashboard';
            return;
        }

        // Update username display
        const userName = Auth.getUserName() || 'User';
        const userNameDisplays = document.querySelectorAll('#userNameDisplay, #userInput');
        userNameDisplays.forEach(el => {
            if (el.id === 'userNameDisplay') {
                el.textContent = userName;
            } else {
                el.placeholder = `${userName}, type your response here`;
            }
        });

        // Load roleplay data for preview
        this.loadRoleplayDataForPreview();

        this.setupEventListeners();
        console.log('[RolePlay] Event listeners set up');
    },

    /**
     * Load roleplay data to show in the "before start" panel
     */
    async loadRoleplayDataForPreview() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/api/roleplay/data/${this.username}`);
            if (response.ok) {
                const data = await response.json();
                if (data.status === 'found') {
                    document.getElementById('aiRoleBefore').textContent = data.ai_role;
                    document.getElementById('userRoleBefore').textContent = data.user_role;
                    document.getElementById('situationBefore').textContent = data.situation;
                }
            }
        } catch (error) {
            console.log('[RolePlay] Could not load preview data:', error);
        }
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        const userInput = document.getElementById('userInput');
        const sendBtn = document.getElementById('sendBtn');

        // Enable send button when user types
        userInput.addEventListener('input', () => {
            if (userInput.value.trim() && this.isRolePlayActive && !this.isTimerExpired) {
                sendBtn.disabled = false;
            } else {
                sendBtn.disabled = true;
            }
        });

        // Allow Enter to send (Shift+Enter for new line)
        userInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (!sendBtn.disabled) {
                    this.sendAnswer();
                }
            }
        });

        // Navigation prevention is handled in preventNavigation()
    },

    preventNavigation() {
        // Prevent back button navigation with custom modal
        history.pushState(null, null, location.href);
        window.addEventListener('popstate', async (e) => {
            if (this.isRolePlayActive) {
                history.pushState(null, null, location.href); // Prevent immediate navigation

                const confirmLeave = await CustomModal.confirm(
                    'Your roleplay is in progress. Are you sure you want to leave?\n\nYour progress has been saved and you cannot re-attempt this phase.',
                    'Leave Roleplay?',
                    'warning'
                );

                if (confirmLeave) {
                    // Allow navigation and save progress
                    this.isRolePlayActive = false;
                    await this.saveProgressAndComplete();
                    window.location.href = '/employee/dashboard';
                }
            }
        });
    },

    /**
     * Start roleplay session
     */
    async startRolePlay() {
        console.log('[RolePlay] Starting roleplay for user:', this.username);

        if (!this.username) {
            console.error('[RolePlay] Username is empty!');
            await CustomModal.error('Username not found. Please log in again.', 'Authentication Error');
            return;
        }

        const startBtn = document.getElementById('startButton');
        if (!startBtn) {
            console.error('[RolePlay] Start button not found!');
            return;
        }

        startBtn.disabled = true;
        startBtn.textContent = 'Starting...';

        try {
            const apiUrl = `${this.apiBaseUrl}/api/roleplay/start`;
            console.log('[RolePlay] Calling API endpoint:', apiUrl);

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: this.username
                })
            });

            console.log('[RolePlay] API Response status:', response.status);

            const responseText = await response.text();
            console.log('[RolePlay] Raw response:', responseText);

            let data;
            try {
                data = JSON.parse(responseText);
                console.log('[RolePlay] Parsed response data:', data);
            } catch (parseError) {
                console.error('[RolePlay] Failed to parse JSON response:', parseError);
                throw new Error('Invalid JSON response from server');
            }

            if (!response.ok) {
                console.error('[RolePlay] API returned error:', data);
                throw new Error(data.detail || `Server error: ${response.status}`);
            }

            console.log('[RolePlay] RolePlay started successfully, initializing UI...');

            // Store roleplay data
            this.aiRole = data.ai_role;
            this.userRole = data.user_role;
            this.situation = data.situation;

            // Mark phase 3 as completed immediately when starting
            await this.updatePhaseCompletion(3);
            console.log('[RolePlay] Phase 3 marked as completed (started)');

            // Show the timer before hiding the panel
            const timerDisplay = document.getElementById('timerBeforeDisplay');
            if (timerDisplay) {
                timerDisplay.style.display = 'block';
            }

            // Hide before panel, show after panel
            document.getElementById('beforeStartPanel').style.display = 'none';
            document.getElementById('afterStartPanel').style.display = 'flex';

            // Update role display in left black panel
            document.getElementById('aiRoleText').textContent = this.aiRole;
            document.getElementById('userRoleText').textContent = this.userRole;
            document.getElementById('situationText').textContent = this.situation;

            // Show submit button
            document.getElementById('submitBtn').style.display = 'block';

            // Enable input
            document.getElementById('userInput').disabled = false;

            // Start timer
            this.startTimer();
            console.log('[RolePlay] Timer started');

            // Mark roleplay as active
            this.isRolePlayActive = true;

            // Prevent navigation
            this.preventNavigation();
            console.log('[RolePlay] Navigation prevention enabled');

            // Clear welcome message (Not needed in new design)
            // document.getElementById('chatMessages').innerHTML = '';

            // Get first question (with situation intro)
            console.log('[RolePlay] Fetching first question...');
            await this.getNextQuestion();

        } catch (error) {
            console.error('[RolePlay] Error starting roleplay:', error);
            await CustomModal.error('Failed to start roleplay. Please try again.\n\nError: ' + error.message + '\n\nCheck browser console for more details.', 'Roleplay Error');
            startBtn.disabled = false;
            startBtn.textContent = 'Start';
        }
    },

    /**
     * Start the timer
     */
    startTimer() {
        this.roleplayStartTime = Date.now();
        this.updateTimerDisplay();

        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateTimerDisplay();

            if (this.timeRemaining <= 0) {
                this.handleTimerExpired();
            }
        }, 1000);
    },

    /**
     * Update timer display
     */
    updateTimerDisplay() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        const timerElement = document.getElementById('timer');
        timerElement.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

        // Change color when time is running low
        if (this.timeRemaining <= 300) { // 5 minutes
            timerElement.style.color = '#ef4444';
        } else if (this.timeRemaining <= 600) { // 10 minutes
            timerElement.style.color = '#f97316';
        }
    },

    /**
     * Handle timer expiration
     */
    handleTimerExpired() {
        clearInterval(this.timerInterval);
        this.isTimerExpired = true;

        // Disable getting new questions but allow finishing current answer
        const submitBtn = document.getElementById('submitBtn');

        // Show closing message
        this.addMessage('ai', 'Thank you for your time! The roleplay time has ended. You may finish answering your current question, and then we will conclude the session.');

        // Update button text
        submitBtn.textContent = 'Submit & End RolePlay';
    },

    /**
     * Get next question from AI
     */
    async getNextQuestion() {
        try {
            console.log('[RolePlay] Getting next question for user:', this.username);

            // Show loading indicator
            this.addMessage('ai', 'Typing...', true);

            const response = await fetch(`${this.apiBaseUrl}/api/roleplay/question`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: this.username
                })
            });

            console.log('[RolePlay] Question API response status:', response.status);

            const data = await response.json();
            console.log('[RolePlay] Question data received:', data);

            if (!response.ok) {
                throw new Error(data.detail || 'Failed to get question');
            }

            // Remove loading indicator
            this.removeLoadingIndicator();

            // Store current question
            this.currentQuestion = data.question;
            this.currentQuestionNumber = data.question_number;
            console.log('[RolePlay] Question #', this.currentQuestionNumber, ':', this.currentQuestion);

            // Display question
            this.addMessage('ai', data.question);

        } catch (error) {
            console.error('[RolePlay] Error getting question:', error);
            this.removeLoadingIndicator();
            await CustomModal.error('Failed to get next question. Please try again.\n\nError: ' + error.message, 'Question Error');
        }
    },

    /**
     * Submit answer and get next question
     */
    async submitAndNext() {
        const userInput = document.getElementById('userInput');
        const answer = userInput.value.trim();

        if (!answer) {
            await CustomModal.warning('Please enter your answer before submitting.', 'Answer Required');
            return;
        }

        // Disable input and button
        const submitBtn = document.getElementById('submitBtn');
        const sendBtn = document.getElementById('sendBtn');
        userInput.disabled = true;
        if (submitBtn) submitBtn.disabled = true;
        if (sendBtn) sendBtn.disabled = true;

        try {
            // Add user message to chat - SKIPPED in new design
            // this.addMessage('user', answer);

            // Clear input
            userInput.value = '';

            // Save answer
            const response = await fetch(`${this.apiBaseUrl}/api/roleplay/answer`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: this.username,
                    question: this.currentQuestion,
                    answer: answer,
                    question_number: this.currentQuestionNumber
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Failed to save answer');
            }

            // Re-enable input
            userInput.disabled = false;

            // If timer expired, end roleplay
            if (this.isTimerExpired) {
                await this.endRolePlay();
                return;
            }

            // Get next question
            if (submitBtn) submitBtn.disabled = false;
            if (sendBtn) sendBtn.disabled = false;
            await this.getNextQuestion();

        } catch (error) {
            console.error('[RolePlay] Error submitting answer:', error);
            await CustomModal.error('Failed to submit answer. Please try again.', 'Submission Error');
            userInput.disabled = false;
            if (submitBtn) submitBtn.disabled = false;
            if (sendBtn) sendBtn.disabled = false;
        }
    },

    /**
     * Send answer (alias for submitAndNext for the send button)
     */
    sendAnswer() {
        this.submitAndNext();
    },

    /**
     * End roleplay
     */
    async endRolePlay() {
        console.log('[RolePlay] Ending roleplay...');

        // Disable navigation prevention BEFORE redirecting
        this.isRolePlayActive = false;
        clearInterval(this.timerInterval);

        try {
            const response = await fetch(`${this.apiBaseUrl}/api/roleplay/end`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: this.username
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Failed to end roleplay');
            }

            // Phase already marked as completed when started (phase 3 complete = all phases done!)
            // No need to mark again here

            // Show completion message
            this.addMessage('ai', `Thank you for completing the roleplay! You answered ${data.total_questions} questions. Your responses have been saved successfully. Redirecting to dashboard...`);

            // Disable all inputs
            const userInput = document.getElementById('userInput');
            const submitBtn = document.getElementById('submitBtn');
            const sendBtn = document.getElementById('sendBtn');

            if (userInput) userInput.disabled = true;
            if (submitBtn) submitBtn.style.display = 'none';
            if (sendBtn) sendBtn.disabled = true;

            // Redirect to DASHBOARD directly (skipping feedback page)
            console.log('[RolePlay] Redirecting to dashboard...');
            setTimeout(() => {
                window.location.href = '/employee/dashboard';
            }, 3000);

        } catch (error) {
            console.error('[RolePlay] Error ending roleplay:', error);
            await CustomModal.error('Failed to end roleplay properly. Redirecting to dashboard...', 'Error');
            setTimeout(() => {
                window.location.href = '/employee/dashboard';
            }, 2000);
        }
    },

    /**
     * Add message to chat
     */
    /**
     * Display the question (Replaces addMessage for AI)
     */
    displayQuestion(text, questionNumber) {
        const qContent = document.getElementById('qContent');
        const prefix = document.querySelector('.qt-prefix');

        if (prefix) prefix.textContent = `<Question from the situation>`;

        // Simple typing effect or direct set
        qContent.innerHTML = text;

        // If we want a typing indicator, we can handle it here
    },

    /**
     * Add message to chat (Legacy support or for user answers if we want to show them? 
     * The design Image 2 ONLY shows the input box. It doesn't show history.
     * So we might not need to display user answers in the UI, just clear the box.)
     */
    addMessage(type, text, isLoading = false) {
        // Updated logic for new design
        if (type === 'ai') {
            const qContent = document.getElementById('qContent');
            const prefix = document.querySelector('.qt-prefix');

            if (isLoading) {
                if (prefix) prefix.textContent = `Q${this.currentQuestionNumber + 1}: ...`;
                qContent.innerHTML = '<span class="typing-indicator">...</span>';
            } else {
                if (prefix) prefix.textContent = `Q${this.currentQuestionNumber}: <Dynamic & progressive>`;
                qContent.textContent = text;
            }
        }
        // User messages are just typed in the box and submitted, not displayed in a history list in this specific design view
    },

    /**
     * Remove loading indicator
     */
    removeLoadingIndicator() {
        // optimized away
    },

    /**
     * Scroll chat to bottom (Deprecated)
     */
    scrollToBottom() {
        // No-op
    },

    /**
     * Enable security restrictions during roleplay
     * DISABLED as per user request
     */
    enableSecurityRestrictions() {
        console.log('[Security] Security restrictions DISABLED');
        // All security checks removed - users can now:
        // - Copy and paste text
        // - Switch tabs and windows
        // - Use keyboard shortcuts
        // - Right-click for context menu

        // Optional: Still warn before closing page
        window.addEventListener('beforeunload', (e) => {
            if (this.isRolePlayActive && !this.isTimerExpired) {
                e.preventDefault();
                e.returnValue = 'Your roleplay is still in progress. Are you sure you want to leave?';
                return e.returnValue;
            }
        });
    },

    /**
     * Show security warning message
     */
    showSecurityWarning(message) {
        const existingWarning = document.querySelector('.security-warning-overlay');
        if (existingWarning) {
            existingWarning.remove();
        }

        const warningDiv = document.createElement('div');
        warningDiv.className = 'security-warning-overlay';
        warningDiv.innerHTML = `
            <div class="security-warning-box">
                <div class="warning-icon">⚠️</div>
                <div class="warning-message">${message}</div>
                <button class="warning-btn" onclick="this.parentElement.parentElement.remove()">I Understand</button>
            </div>
        `;
        document.body.appendChild(warningDiv);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (warningDiv && warningDiv.parentElement) {
                warningDiv.remove();
            }
        }, 5000);
    },

    /**
     * End roleplay due to security violation
     */
    async endRolePlayDueToViolation() {
        console.error('[Security] Maximum warnings reached. Ending roleplay.');

        this.isRolePlayActive = false;
        clearInterval(this.timerInterval);

        document.getElementById('userInput').disabled = true;
        document.getElementById('submitBtn').disabled = true;
        document.getElementById('sendBtn').disabled = true;

        this.addMessage('ai', '⚠️ Your roleplay has been terminated due to multiple security violations (switching tabs/windows). Please contact your administrator.');

        setTimeout(() => {
            window.location.href = '/employee/dashboard';
        }, 3000);
    }
};

// Initialize on page load
window.RolePlay = RolePlay;
document.addEventListener('DOMContentLoaded', () => {
    console.log('[RolePlay] DOM Content Loaded, initializing...');
    RolePlay.init();
});
