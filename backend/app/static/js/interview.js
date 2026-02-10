/**
 * Personal Interview Module
 * Handles interview flow, timer, and chat interface
 */

const Interview = {
    username: null,
    currentQuestion: null,
    currentQuestionNumber: 0,
    interviewStartTime: null,
    timerInterval: null,
    timeRemaining: 1 * 60, // 30 minutes in seconds
    isTimerExpired: false,
    isInterviewActive: false,

    /**
     * Initialize interview
     */
    init() {
        console.log('='.repeat(80));
        console.log('[Interview] Initializing interview module...');
        console.log('[Interview] Auth object available:', typeof Auth !== 'undefined');
        console.log('[Interview] Auth.getUserEmail function:', typeof Auth?.getUserEmail);

        try {
            // Use email as username (backend expects email)
            this.username = Auth.getUserEmail();
            console.log('[Interview] Username (email) retrieved:', this.username);
            console.log('[Interview] Username type:', typeof this.username);
            console.log('[Interview] Username length:', this.username?.length);
        } catch (error) {
            console.error('[Interview] Error getting username:', error);
            this.username = null;
        }

        this.setupEventListeners();
        console.log('[Interview] Event listeners set up');
        console.log('[Interview] Initialization complete');
        console.log('='.repeat(80));
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        const userInput = document.getElementById('userInput');
        const sendBtn = document.getElementById('sendBtn');

        // Enable send button when user types
        userInput.addEventListener('input', () => {
            if (userInput.value.trim() && this.isInterviewActive && !this.isTimerExpired) {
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
    },

    /**
     * Prevent navigation (back button, tab close, etc.)
     */
    preventNavigation() {
        // Prevent back button navigation with custom modal
        history.pushState(null, null, location.href);
        window.addEventListener('popstate', async (e) => {
            if (this.isInterviewActive) {
                history.pushState(null, null, location.href); // Prevent immediate navigation

                const confirmLeave = await CustomModal.confirm(
                    'Your interview is in progress. Are you sure you want to leave?\n\nYour progress has been saved and you cannot re-attempt this phase.',
                    'Leave Interview?',
                    'warning'
                );

                if (confirmLeave) {
                    // Allow navigation and save progress
                    this.isInterviewActive = false;
                    await this.saveProgressAndComplete();
                    window.location.href = '/employee/dashboard';
                }
            }
        });
    },

    /**
     * Check if phase already completed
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
            console.error('Error checking phase status:', error);
        }
        return 0;
    },

    /**
     * Update phase completion status
     */
    async updatePhaseCompletion(phase) {
        try {
            const response = await fetch('/auth/update-phase', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: this.username, phase: phase })
            });

            if (response.ok) {
                console.log(`[Interview] Phase ${phase} marked as completed`);
                return true;
            }
        } catch (error) {
            console.error('Error updating phase:', error);
        }
        return false;
    },

    /**
     * Save progress and mark phase as completed
     */
    async saveProgressAndComplete() {
        try {
            // End the interview (saves data)
            await fetch(`${API_BASE_URL}/api/interview/end`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: this.username })
            });

            // Mark phase 1 as completed
            await this.updatePhaseCompletion(1);
        } catch (error) {
            console.error('Error saving progress:', error);
        }
    },

    /**
     * Start interview session
     */
    async startInterview() {
        console.log('[Interview] Starting interview for user:', this.username);

        if (!this.username) {
            console.error('[Interview] Username is empty!');
            await CustomModal.error('Username not found. Please log in again.', 'Authentication Error');
            window.location.href = '/employee/dashboard';
            return;
        }

        // Check if phase already completed
        const phaseCompleted = await this.checkPhaseStatus();
        if (phaseCompleted >= 1) {
            await CustomModal.warning('You have already attempted this phase.', 'Already Completed');
            window.location.href = '/employee/dashboard';
            return;
        }

        // Show loading message
        this.addMessage('system', 'Starting your interview session...');

        try {
            const apiUrl = `${API_BASE_URL}/api/interview/start`;
            console.log('[Interview] Calling API endpoint:', apiUrl);
            console.log('[Interview] Request body:', JSON.stringify({ username: this.username }));

            // Call API to start interview
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: this.username
                })
            });

            console.log('[Interview] API Response status:', response.status);
            console.log('[Interview] API Response headers:', response.headers);

            // Try to get response text first
            const responseText = await response.text();
            console.log('[Interview] Raw response:', responseText);

            let data;
            try {
                data = JSON.parse(responseText);
                console.log('[Interview] Parsed response data:', data);
            } catch (parseError) {
                console.error('[Interview] Failed to parse JSON response:', parseError);
                console.error('[Interview] Response text was:', responseText);
                throw new Error('Invalid JSON response from server');
            }

            if (!response.ok) {
                console.error('[Interview] API returned error:', data);
                throw new Error(data.detail || `Server error: ${response.status}`);
            }

            console.log('[Interview] Interview started successfully, initializing UI...');

            // Mark interview as active
            this.isInterviewActive = true;

            // IMPORTANT: Mark phase as completed immediately when starting
            // This prevents re-attempts even if user presses back button
            await this.updatePhaseCompletion(1);
            console.log('[Interview] Phase 1 marked as completed (started)');

            // Enable input
            document.getElementById('userInput').disabled = false;

            // Start timer
            this.startTimer();
            console.log('[Interview] Timer started');

            // Add navigation prevention
            this.preventNavigation();
            console.log('[Interview] Navigation prevention enabled');

            // Clear any loading messages
            document.getElementById('chatMessages').innerHTML = '';

            // Get first question
            console.log('[Interview] Fetching first question...');
            await this.getNextQuestion();

        } catch (error) {
            console.error('[Interview] Error starting interview:', error);
            console.error('[Interview] Error details:', error.message, error.stack);
            alert('Failed to start interview. Please try again.\n\nError: ' + error.message + '\n\nCheck browser console (F12) for more details.');
            // Redirect back to dashboard on error
            window.location.href = '/employee/dashboard';
        }
    },

    /**
     * Start the timer
     */
    startTimer() {
        this.interviewStartTime = Date.now();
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
        const userInput = document.getElementById('userInput');

        // DON'T clear the chat - keep the current question visible
        // Just add the system message below it
        this.addMessage('system', '⏰ Time is up! You may finish answering the current question, then click Submit to end the interview.');

        // Update button text
        submitBtn.textContent = 'Submit & End Interview';
    },

    /**
     * Get next question from AI
     */
    async getNextQuestion() {
        try {
            console.log('[Interview] Getting next question for user:', this.username);

            // Show loading indicator
            this.addMessage('ai', 'Typing...', true);

            const response = await fetch(`${API_BASE_URL}/api/interview/question`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: this.username
                })
            });

            console.log('[Interview] Question API response status:', response.status);

            const data = await response.json();
            console.log('[Interview] Question data received:', data);

            if (!response.ok) {
                throw new Error(data.detail || 'Failed to get question');
            }

            // Remove loading indicator
            this.removeLoadingIndicator();

            // Store current question
            this.currentQuestion = data.question;
            this.currentQuestionNumber = data.question_number;
            console.log('[Interview] Question #', this.currentQuestionNumber, ':', this.currentQuestion);

            // Display question
            this.addMessage('ai', data.question);

        } catch (error) {
            console.error('[Interview] Error getting question:', error);
            this.removeLoadingIndicator();
            await CustomModal.error('Failed to get next question. Please try again.\n\nError: ' + error.message, 'Question Error');
        }
    },

    /**
     * Submit answer and get next question
     */
    async submitAndNext() {
        console.log('[Interview] submitAndNext called');

        const userInput = document.getElementById('userInput');
        const answer = userInput.value.trim();

        console.log('[Interview] Answer:', answer);
        console.log('[Interview] Username:', this.username);
        console.log('[Interview] Current question:', this.currentQuestion);
        console.log('[Interview] Question number:', this.currentQuestionNumber);

        if (!answer) {
            await CustomModal.warning('Please enter your answer before submitting.', 'Answer Required');
            return;
        }

        // Disable input and button
        const submitBtn = document.getElementById('submitBtn');
        const sendBtn = document.getElementById('sendBtn');

        console.log('[Interview] submitBtn found:', !!submitBtn);
        console.log('[Interview] sendBtn found:', !!sendBtn);

        userInput.disabled = true;
        if (submitBtn) submitBtn.disabled = true;
        if (sendBtn) sendBtn.disabled = true;

        try {
            // User message stored but not displayed (only current question shows)
            console.log('[Interview] Answer submitted:', answer);

            // Clear input
            userInput.value = '';

            // Save answer
            console.log('[Interview] Saving answer to API...');
            const response = await fetch(`${API_BASE_URL}/api/interview/answer`, {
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

            console.log('[Interview] Answer API response status:', response.status);
            const data = await response.json();
            console.log('[Interview] Answer API response data:', data);

            if (!response.ok) {
                throw new Error(data.detail || 'Failed to save answer');
            }

            // Re-enable input
            userInput.disabled = false;

            // If timer expired, end interview
            if (this.isTimerExpired) {
                console.log('[Interview] Timer expired, ending interview');
                await this.endInterview();
                return;
            }

            // Get next question
            console.log('[Interview] Getting next question...');
            if (submitBtn) submitBtn.disabled = false;
            if (sendBtn) sendBtn.disabled = false;
            await this.getNextQuestion();
            console.log('[Interview] Next question loaded');

        } catch (error) {
            console.error('[Interview] Error submitting answer:', error);
            console.error('[Interview] Error stack:', error.stack);
            await CustomModal.error('Failed to submit answer. Please try again.\n\nError: ' + error.message, 'Submission Error');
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
     * End interview
     */
    async endInterview() {
        console.log('[Interview] endInterview called');

        try {
            const apiUrl = `${API_BASE_URL}/api/interview/end`;
            console.log('[Interview] Calling end API:', apiUrl);
            console.log('[Interview] Request data:', { username: this.username });

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: this.username
                })
            });

            console.log('[Interview] End API response status:', response.status);
            console.log('[Interview] End API response ok:', response.ok);

            const responseText = await response.text();
            console.log('[Interview] End API raw response:', responseText);

            let data;
            try {
                data = JSON.parse(responseText);
                console.log('[Interview] End API parsed data:', data);
            } catch (parseError) {
                console.error('[Interview] Failed to parse end response:', parseError);
                throw new Error('Invalid response from server: ' + responseText);
            }

            if (!response.ok) {
                console.error('[Interview] End API returned error:', data);
                throw new Error(data.detail || 'Failed to end interview');
            }

            // Phase already marked as completed when started
            // No need to mark again here

            // Show completion message (clear chat first for final message)
            const chatMessages = document.getElementById('chatMessages');
            chatMessages.innerHTML = '';
            this.addMessage('system', `Thank you for completing the personal interview! You answered ${data.total_questions} questions. Your responses have been saved successfully. You will now be redirected to the dashboard.`);

            // Disable all inputs
            document.getElementById('userInput').disabled = true;
            const submitBtn = document.getElementById('submitBtn');
            const sendBtn = document.getElementById('sendBtn');
            if (submitBtn) submitBtn.style.display = 'none';
            if (sendBtn) sendBtn.disabled = true;

            // Redirect to dashboard after 3 seconds
            this.isInterviewActive = false;
            setTimeout(() => {
                window.location.href = '/employee/dashboard';
            }, 3000);

        } catch (error) {
            console.error('[Interview] Error ending interview:', error);
            console.error('[Interview] Error details:', error.message);
            console.error('[Interview] Error stack:', error.stack);

            // Show detailed error in custom modal
            await CustomModal.error(
                `Failed to end interview properly:\n\n${error.message}\n\nYour progress has been saved. You will be redirected to the dashboard.`,
                'Interview Completion Error'
            );

            // Redirect anyway since progress is saved
            setTimeout(() => {
                window.location.href = '/employee/dashboard';
            }, 2000);
        }
    },

    /**
     * Add message to chat (only shows current question, not full history)
     */
    addMessage(type, text, isLoading = false) {
        const chatMessages = document.getElementById('chatMessages');

        // If it's an AI question, clear previous messages and only show current question
        if (type === 'ai' && !isLoading) {
            chatMessages.innerHTML = '';
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${type}-message ${isLoading ? 'loading' : ''}`;

        if (type === 'ai') {
            messageDiv.innerHTML = `
                <div class="message-avatar">
                    <img src="/static/images/7.png" alt="AI Avatar" />
                </div>
                <div class="message-content">
                    <div class="message-text">Q${this.currentQuestionNumber}: ${isLoading ? '<span class="typing-indicator">●●●</span>' : text}</div>
                </div>
            `;
        } else if (type === 'system') {
            // System messages (like completion message) - show normally
            messageDiv.innerHTML = `
                <div class="message-content">
                    <div class="message-text">${text}</div>
                </div>
            `;
        } else {
            // User messages are not displayed in chat area anymore
            // They are only saved to backend
            return;
        }

        chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    },

    /**
     * Remove loading indicator
     */
    removeLoadingIndicator() {
        const loadingMessages = document.querySelectorAll('.chat-message.loading');
        loadingMessages.forEach(msg => msg.remove());
    },

    /**
     * Scroll chat to bottom
     */
    scrollToBottom() {
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.scrollTop = chatMessages.scrollHeight;
    },

    /**
     * Enable security restrictions during interview
     */
    enableSecurityRestrictions() {
        console.log('[Security] Enabling security restrictions...');

        // Track if user switches tabs or windows
        let warningCount = 0;
        const maxWarnings = 3;

        // Detect tab/window switching
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.isInterviewActive && !this.isTimerExpired) {
                warningCount++;
                console.warn(`[Security] User switched tab/window. Warning ${warningCount}/${maxWarnings}`);

                if (warningCount <= maxWarnings) {
                    this.showSecurityWarning(`Warning ${warningCount}/${maxWarnings}: Please stay on this page during the interview. Switching tabs is not allowed.`);
                }

                if (warningCount >= maxWarnings) {
                    this.endInterviewDueToViolation();
                }
            }
        });

        // Detect window blur (switching to another application)
        window.addEventListener('blur', () => {
            if (this.isInterviewActive && !this.isTimerExpired) {
                warningCount++;
                console.warn(`[Security] User switched window. Warning ${warningCount}/${maxWarnings}`);

                if (warningCount <= maxWarnings) {
                    this.showSecurityWarning(`Warning ${warningCount}/${maxWarnings}: Please stay focused on the interview window.`);
                }

                if (warningCount >= maxWarnings) {
                    this.endInterviewDueToViolation();
                }
            }
        });

        // Prevent copy-paste in input field
        const userInput = document.getElementById('userInput');

        userInput.addEventListener('copy', (e) => {
            e.preventDefault();
            this.showSecurityWarning('Copying text is not allowed during the interview.');
            console.warn('[Security] Copy attempt blocked');
        });

        userInput.addEventListener('paste', (e) => {
            e.preventDefault();
            this.showSecurityWarning('Pasting text is not allowed during the interview.');
            console.warn('[Security] Paste attempt blocked');
        });

        userInput.addEventListener('cut', (e) => {
            e.preventDefault();
            this.showSecurityWarning('Cutting text is not allowed during the interview.');
            console.warn('[Security] Cut attempt blocked');
        });

        // Prevent right-click context menu
        userInput.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            console.warn('[Security] Context menu blocked');
        });

        // Prevent certain keyboard shortcuts
        userInput.addEventListener('keydown', (e) => {
            // Prevent Ctrl+C, Ctrl+V, Ctrl+X, Ctrl+A (select all)
            if (e.ctrlKey || e.metaKey) {
                if (['c', 'v', 'x', 'a'].includes(e.key.toLowerCase())) {
                    e.preventDefault();
                    this.showSecurityWarning('This keyboard shortcut is disabled during the interview.');
                    console.warn('[Security] Keyboard shortcut blocked:', e.key);
                }
            }
        });

        // Warn before closing/refreshing page
        window.addEventListener('beforeunload', (e) => {
            if (this.isInterviewActive && !this.isTimerExpired) {
                e.preventDefault();
                e.returnValue = 'Your interview is still in progress. Are you sure you want to leave?';
                return e.returnValue;
            }
        });

        console.log('[Security] All security restrictions enabled successfully');
    },

    /**
     * Show security warning message
     */
    showSecurityWarning(message) {
        // Create warning overlay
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
     * End interview due to security violation
     */
    async endInterviewDueToViolation() {
        console.error('[Security] Maximum warnings reached. Ending interview.');

        this.isInterviewActive = false;
        clearInterval(this.timerInterval);

        // Disable all inputs
        document.getElementById('userInput').disabled = true;
        document.getElementById('submitBtn').disabled = true;
        document.getElementById('sendBtn').disabled = true;

        // Show violation message
        this.addMessage('ai', '⚠️ Your interview has been terminated due to multiple security violations (switching tabs/windows). Please contact your administrator.');

        // Wait 3 seconds then redirect
        setTimeout(() => {
            window.location.href = '/employee/dashboard';
        }, 3000);
    }
};

// Initialize on page load
window.Interview = Interview;
document.addEventListener('DOMContentLoaded', () => {
    console.log('[Interview] DOM Content Loaded, initializing...');
    Interview.init();
});
