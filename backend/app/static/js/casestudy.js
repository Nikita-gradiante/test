// Case Study Interaction Manager
const CaseStudy = {
    apiBaseUrl: 'http://127.0.0.1:8000',
    username: '',
    name: '',
    timeRemaining: 1 * 60, // 30 minutes in seconds
    timerInterval: null,
    isTimerExpired: false,
    isCaseStudyActive: false,
    popstateHandler: null,
    chatHistory: [],
    questionCount: 0,
    warningCount: 0,
    maxWarnings: 3,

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
            console.error('[CaseStudy] Error checking phase status:', error);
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
                console.log(`[CaseStudy] Phase ${phase} marked as completed`);
                return true;
            }
        } catch (error) {
            console.error('[CaseStudy] Error updating phase:', error);
        }
        return false;
    },

    async saveProgressAndComplete() {
        try {
            await fetch(`${API_BASE_URL}/api/casestudy/end`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: this.username })
            });

            await this.updatePhaseCompletion(2);
        } catch (error) {
            console.error('[CaseStudy] Error saving progress:', error);
        }
    },

    async loadPdf() {
        console.log('[CaseStudy] Loading PDF...');
        const frame = document.getElementById('casePdfFrame');
        if (!frame) return;

        try {
            const response = await fetch(`${this.apiBaseUrl}/api/casestudy/info/${this.username}`);
            const data = await response.json();

            if (response.ok && data.pdf_url) {
                frame.src = data.pdf_url;
                console.log('[CaseStudy] PDF loaded:', data.filename);
            } else {
                console.error('[CaseStudy] Failed to load PDF info:', data);
            }
        } catch (error) {
            console.error('[CaseStudy] Error loading PDF info:', error);
        }
    },

    async init() {
        console.log('[CaseStudy] Initializing case study module...');

        // Get username from auth
        this.username = Auth.getUserEmail() || 'employee@example.com';
        this.name = Auth.getUserName() || 'User';

        console.log('[CaseStudy] Username:', this.username);

        // Check if phase already completed
        const phaseCompleted = await this.checkPhaseStatus();
        if (phaseCompleted >= 2) {
            await CustomModal.warning('You have already attempted this phase.', 'Already Completed');
            window.location.href = '/employee/dashboard';
            return;
        }

        // Check if phase 1 is completed (prerequisite)
        if (phaseCompleted < 1) {
            await CustomModal.warning('Please complete the Personal Interview first.', 'Phase Locked');
            window.location.href = '/employee/dashboard';
            return;
        }

        // Mark phase 2 as completed immediately when starting
        await this.updatePhaseCompletion(2);
        console.log('[CaseStudy] Phase 2 marked as completed (started)');

        // Mark case study as active
        this.isCaseStudyActive = true;

        // Setup event listeners
        this.setupEventListeners();

        // Start timer
        this.startTimer();

        // Initialize case study session
        this.startCaseStudy();

        // Load PDF
        this.loadPdf();

        // Prevent navigation
        this.preventNavigation();
    },

    setupEventListeners() {
        console.log('[CaseStudy] Setting up event listeners...');

        // Security restrictions disabled as per user request
        // No copy-paste restrictions
        // No tab switching warnings
        // No window blur detection

        const answerInput = document.getElementById('answerInput');
        if (answerInput) {
            // Allow all copy-paste operations
            console.log('[CaseStudy] Input field ready - no restrictions');
        }

        // Navigation prevention is handled in preventNavigation()

        console.log('[CaseStudy] Event listeners set up');
    },

    preventNavigation() {
        console.log('[CaseStudy] Setting up navigation prevention');

        // Prevent back button navigation with custom modal
        history.pushState(null, null, location.href);

        const self = this; // Preserve context

        // Remove any existing popstate listeners to avoid duplicates
        window.removeEventListener('popstate', self.popstateHandler);

        // Define the handler
        self.popstateHandler = async function (e) {
            if (self.isCaseStudyActive) {
                e.preventDefault();
                e.stopPropagation();
                history.pushState(null, null, location.href); // Prevent immediate navigation

                try {
                    const confirmLeave = await CustomModal.confirm(
                        'Your case study is in progress. Are you sure you want to leave?\n\nYour progress has been saved and you cannot re-attempt this phase.',
                        'Leave Case Study?',
                        'warning'
                    );

                    if (confirmLeave) {
                        // Allow navigation and save progress
                        self.isCaseStudyActive = false;
                        await self.saveProgressAndComplete();
                        window.location.href = '/employee/dashboard';
                    }
                } catch (error) {
                    console.error('[CaseStudy] Error in popstate handler:', error);
                }
            }
        };

        // Add the event listener
        window.addEventListener('popstate', self.popstateHandler);

        // Warn on tab close/refresh
        window.addEventListener('beforeunload', function (e) {
            if (self.isCaseStudyActive) {
                self.saveProgressAndComplete();
                e.preventDefault();
                e.returnValue = 'Your case study progress has been saved. You cannot re-attempt this phase.';
                return e.returnValue;
            }
        });
    },

    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timeRemaining--;

            const minutes = Math.floor(this.timeRemaining / 60);
            const seconds = this.timeRemaining % 60;
            document.getElementById('interactionTimer').textContent =
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

            if (this.timeRemaining <= 0) {
                this.handleTimerExpired();
            }
        }, 1000);
    },

    async handleTimerExpired() {
        console.log('[CaseStudy] Timer expired - auto-submitting current answer');
        clearInterval(this.timerInterval);
        this.isTimerExpired = true;

        // IMPORTANT: Disable case study active flag to allow navigation
        this.isCaseStudyActive = false;

        // Get whatever answer the user was typing (even if incomplete)
        const answerInput = document.getElementById('answerInput');
        const currentAnswer = answerInput ? answerInput.value.trim() : '';

        console.log('[CaseStudy] Current answer being auto-submitted:', currentAnswer);

        // Disable answer input and submit button
        if (answerInput) answerInput.disabled = true;
        const submitBtn = document.getElementById('submitBtn');
        if (submitBtn) submitBtn.disabled = true;

        // Show completion message (clear previous question first)
        const chatArea = document.getElementById('chatArea');
        if (chatArea) chatArea.innerHTML = '';
        this.addMessage('system', '⏰ Time\'s up! Auto-submitting your current answer. The case study has ended. Redirecting to dashboard...');

        // If there's an answer typed, save it immediately
        if (currentAnswer) {
            console.log('[CaseStudy] Saving incomplete answer before ending...');
            try {
                await fetch(`${this.apiBaseUrl}/api/casestudy/answer`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        username: this.username,
                        answer: currentAnswer
                    })
                });
                console.log('[CaseStudy] Incomplete answer saved successfully');
            } catch (error) {
                console.error('[CaseStudy] Error saving incomplete answer:', error);
                // Continue with ending even if save fails
            }
        } else {
            console.log('[CaseStudy] No answer to save');
        }

        // End case study and redirect immediately (no delay)
        await this.endCaseStudy();
    },

    async startCaseStudy() {
        console.log('[CaseStudy] Starting case study for user:', this.username);

        try {
            const response = await fetch(`${this.apiBaseUrl}/api/casestudy/start`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: this.username
                })
            });

            const data = await response.json();
            console.log('[CaseStudy] Start response:', data);

            if (response.ok) {
                // Get first question
                this.getNextQuestion();
            } else {
                console.error('[CaseStudy] Failed to start:', data);
                await CustomModal.error('Failed to start case study: ' + (data.detail || 'Unknown error'), 'Startup Error');
            }
        } catch (error) {
            console.error('[CaseStudy] Error starting case study:', error);
            await CustomModal.error('Failed to start case study. Please try again.', 'Connection Error');
        }
    },

    async getNextQuestion() {
        if (this.isTimerExpired) {
            console.log('[CaseStudy] Timer expired, not generating new question');
            return;
        }

        console.log('[CaseStudy] Getting next question...');

        try {
            const response = await fetch(`${this.apiBaseUrl}/api/casestudy/question`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: this.username
                })
            });

            const data = await response.json();
            console.log('[CaseStudy] Question response:', data);

            if (response.ok && data.question) {
                this.questionCount++;
                this.addMessage('ai', data.question);
            } else {
                console.log('[CaseStudy] No more questions or error:', data);
            }
        } catch (error) {
            console.error('[CaseStudy] Error getting question:', error);
        }
    },

    async submitAnswer() {
        const answerInput = document.getElementById('answerInput');
        const answer = answerInput.value.trim();

        if (!answer) {
            await CustomModal.warning('Please enter your answer before submitting.', 'Answer Required');
            return;
        }

        console.log('[CaseStudy] Submitting answer...');

        // Disable submit button temporarily
        const submitBtn = document.getElementById('submitBtn');
        submitBtn.disabled = true;

        try {
            // Add user's answer to chat
            this.addMessage('user', answer);

            // Send answer to backend
            const response = await fetch(`${this.apiBaseUrl}/api/casestudy/answer`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: this.username,
                    answer: answer
                })
            });

            const data = await response.json();
            console.log('[CaseStudy] Answer response:', data);

            // Clear input
            answerInput.value = '';

            // Get next question
            if (!this.isTimerExpired) {
                setTimeout(() => {
                    this.getNextQuestion();
                }, 500);
            }

        } catch (error) {
            console.error('[CaseStudy] Error submitting answer:', error);
            await CustomModal.error('Failed to submit answer. Please try again.', 'Submission Error');
        } finally {
            submitBtn.disabled = false;
        }
    },

    async endCaseStudy() {
        console.log('[CaseStudy] Ending case study...');

        // IMPORTANT: Disable navigation prevention BEFORE redirecting
        this.isCaseStudyActive = false;
        clearInterval(this.timerInterval);
        console.log('[CaseStudy] Navigation prevention disabled, case study inactive');

        try {
            const response = await fetch(`${this.apiBaseUrl}/api/casestudy/end`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: this.username
                })
            });

            const data = await response.json();
            console.log('[CaseStudy] End response:', data);

            if (!response.ok) {
                console.error('[CaseStudy] End API returned error:', data);
            }

            // Phase already marked as completed when started
            // No need to mark again here

            // Redirect to dashboard immediately (navigation is now allowed)
            console.log('[CaseStudy] Redirecting to dashboard...');
            window.location.href = '/employee/dashboard';

        } catch (error) {
            console.error('[CaseStudy] Error ending case study:', error);
            console.error('[CaseStudy] Error details:', error.message);
            // Redirect anyway since progress is saved
            console.log('[CaseStudy] Redirecting to dashboard despite error...');
            window.location.href = '/employee/dashboard';
        }
    },

    addMessage(sender, text) {
        const chatArea = document.getElementById('chatArea');

        // If it's an AI question, clear previous messages and only show current question
        if (sender === 'ai') {
            chatArea.innerHTML = '';
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${sender}`;

        if (sender === 'ai') {
            const senderLabel = 'Interviewer';
            messageDiv.innerHTML = `
                <div class="message-avatar">
                    <img src="/static/images/7.png" alt="AI Avatar" />
                </div>
                <div class="message-content">
                    <div class="message-text">${text}</div>
                </div>
            `;
            chatArea.appendChild(messageDiv);
            chatArea.scrollTop = chatArea.scrollHeight;
        } else if (sender === 'user') {
            // User messages are not displayed in chat area anymore
            // They are only saved to backend via chatHistory
        }

        // Store in chat history
        this.chatHistory.push({
            sender: sender,
            message: text,
            timestamp: new Date().toISOString()
        });
    },

    handleTabSwitch() {
        this.warningCount++;
        console.log('[CaseStudy] Tab switch detected. Warning count:', this.warningCount);

        if (this.warningCount >= this.maxWarnings) {
            this.showWarning(`You have switched tabs ${this.warningCount} times. This activity is being monitored. Further violations may result in termination of the assessment.`, true);
        } else {
            this.showWarning(`Warning ${this.warningCount}/${this.maxWarnings}: Please do not switch tabs during the case study.`);
        }
    },

    handleWindowBlur() {
        console.log('[CaseStudy] Window blur detected');
        this.showWarning('Please stay focused on the case study. Do not switch windows.');
    },

    showWarning(message, isSevere = false) {
        const warningDiv = document.getElementById('securityWarning');
        const messageP = document.getElementById('warningMessage');

        messageP.textContent = message;
        warningDiv.style.display = 'flex';

        if (isSevere) {
            warningDiv.style.background = 'rgba(220, 38, 38, 0.95)';
        }
    },

    dismissWarning() {
        const warningDiv = document.getElementById('securityWarning');
        warningDiv.style.display = 'none';
        warningDiv.style.background = 'rgba(239, 68, 68, 0.95)';
    }
};

// Global functions for HTML onclick handlers
function submitAnswer() {
    CaseStudy.submitAnswer();
}

function dismissWarning() {
    CaseStudy.dismissWarning();
}

function handleLogout() {
    if (confirm('Are you sure you want to logout? Your progress will be saved.')) {
        CaseStudy.endCaseStudy().then(() => {
            Auth.logout();
        });
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('[CaseStudy] DOM Content Loaded, initializing...');
    console.log('[CaseStudy] CustomModal available:', typeof CustomModal !== 'undefined');
    console.log('[CaseStudy] Auth available:', typeof Auth !== 'undefined');

    if (typeof CustomModal === 'undefined') {
        console.error('[CaseStudy] CustomModal not loaded!');
        alert('Error: Required modules not loaded. Please refresh the page.');
        return;
    }

    CaseStudy.init();
});
