/**
 * Custom Modal System
 * Replaces browser's default alert, confirm dialogs with styled modals
 */

const CustomModal = {
    /**
     * Show alert modal (single OK button)
     */
    alert(message, title = 'Notice', icon = 'info') {
        return new Promise((resolve) => {
            this.show({
                title: title,
                message: message,
                icon: icon,
                buttons: [
                    { text: 'OK', class: 'custom-modal-btn-primary', callback: () => resolve(true) }
                ]
            });
        });
    },

    /**
     * Show confirm modal (Yes/No buttons)
     */
    confirm(message, title = 'Confirm', icon = 'warning') {
        return new Promise((resolve) => {
            this.show({
                title: title,
                message: message,
                icon: icon,
                buttons: [
                    { text: 'Cancel', class: 'custom-modal-btn-secondary', callback: () => resolve(false) },
                    { text: 'Confirm', class: 'custom-modal-btn-primary', callback: () => resolve(true) }
                ]
            });
        });
    },

    /**
     * Show warning modal
     */
    warning(message, title = 'Warning') {
        return this.alert(message, title, 'warning');
    },

    /**
     * Show error modal
     */
    error(message, title = 'Error') {
        return this.alert(message, title, 'error');
    },

    /**
     * Show success modal
     */
    success(message, title = 'Success') {
        return this.alert(message, title, 'success');
    },

    /**
     * Show generic modal
     */
    show(config) {
        console.log('[CustomModal] show() called with config:', config);
        
        // Remove existing modal if any
        this.hide();

        // Create modal HTML
        const modalHTML = `
            <div class="custom-modal-overlay" id="customModal">
                <div class="custom-modal-card">
                    <div class="custom-modal-icon modal-icon-${config.icon}">
                        ${this.getIconSVG(config.icon)}
                    </div>
                    <h3 class="custom-modal-title">${config.title}</h3>
                    <p class="custom-modal-message">${config.message.replace(/\n/g, '<br>')}</p>
                    <div class="custom-modal-buttons" id="modalButtons">
                        <!-- Buttons will be added here -->
                    </div>
                </div>
            </div>
        `;

        // Add to body
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        console.log('[CustomModal] Modal HTML added to body');

        // Get modal and buttons container
        const modal = document.getElementById('customModal');
        const buttonsContainer = document.getElementById('modalButtons');
        
        console.log('[CustomModal] Modal element:', modal);
        console.log('[CustomModal] Modal computed style z-index:', window.getComputedStyle(modal).zIndex);
        console.log('[CustomModal] Modal computed style position:', window.getComputedStyle(modal).position);
        console.log('[CustomModal] Modal computed style display:', window.getComputedStyle(modal).display);

        // Add buttons
        config.buttons.forEach(button => {
            const btn = document.createElement('button');
            btn.className = `custom-modal-btn ${button.class}`;
            btn.textContent = button.text;
            btn.onclick = () => {
                console.log('[CustomModal] Button clicked:', button.text);
                button.callback();
                this.hide();
            };
            buttonsContainer.appendChild(btn);
        });

        // Show modal
        setTimeout(() => {
            modal.classList.add('show');
            console.log('[CustomModal] Modal shown, display:', window.getComputedStyle(modal).display);
            console.log('[CustomModal] Body children count:', document.body.children.length);
            console.log('[CustomModal] Modal is last child:', document.body.lastElementChild === modal);
        }, 10);

        // Close on overlay click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                // Don't auto-close, require button click
            }
        });
    },

    /**
     * Hide modal
     */
    hide() {
        const modal = document.getElementById('customModal');
        if (modal) {
            modal.classList.remove('show');
            setTimeout(() => modal.remove(), 300);
        }
    },

    /**
     * Get icon SVG based on type
     */
    getIconSVG(type) {
        const icons = {
            info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>`,
            warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>`,
            error: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="15" y1="9" x2="9" y2="15"></line>
                <line x1="9" y1="9" x2="15" y2="15"></line>
            </svg>`,
            success: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>`
        };
        return icons[type] || icons.info;
    }
};

// Make it globally available
window.CustomModal = CustomModal;
