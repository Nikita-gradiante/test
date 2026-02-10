/**
 * Proctoring Module
 * Handles camera, microphone, and system checks for assessments
 */

class ProctoringManager {
    constructor() {
        this.stream = null;
        this.cameraActive = false;
        this.microphoneActive = false;
        this.internetStable = false;
        this.callbacks = {};
    }

    // Set callback for status updates
    onStatusChange(callback) {
        this.callbacks.statusChange = callback;
    }

    // Notify status change
    notifyStatusChange() {
        if (this.callbacks.statusChange) {
            this.callbacks.statusChange({
                camera: this.cameraActive,
                microphone: this.microphoneActive,
                internet: this.internetStable,
                allPassed: this.allChecksPassed()
            });
        }
    }

    // Check if all checks passed
    allChecksPassed() {
        return this.cameraActive && this.microphoneActive && this.internetStable;
    }

    // Get progress percentage
    getProgress() {
        const checks = [this.cameraActive, this.microphoneActive, this.internetStable];
        const passed = checks.filter(Boolean).length;
        return Math.round((passed / 3) * 100);
    }

    // Request camera access
    async checkCamera(videoElement = null) {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });

            if (this.stream) {
                // Add video tracks to existing stream
                stream.getVideoTracks().forEach(track => {
                    this.stream.addTrack(track);
                });
            } else {
                this.stream = stream;
            }

            if (videoElement) {
                videoElement.srcObject = this.stream;
            }

            this.cameraActive = true;
            this.notifyStatusChange();
            return { success: true };
        } catch (error) {
            console.error('Camera error:', error);
            this.cameraActive = false;
            this.notifyStatusChange();
            return {
                success: false,
                error: 'Camera access denied. Please allow camera access in your browser settings.'
            };
        }
    }

    // Request microphone access
    async checkMicrophone() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            if (this.stream) {
                // Add audio tracks to existing stream
                stream.getAudioTracks().forEach(track => {
                    this.stream.addTrack(track);
                });
            } else {
                this.stream = stream;
            }

            this.microphoneActive = true;
            this.notifyStatusChange();
            return { success: true };
        } catch (error) {
            console.error('Microphone error:', error);
            this.microphoneActive = false;
            this.notifyStatusChange();
            return {
                success: false,
                error: 'Microphone access denied. Please allow microphone access in your browser settings.'
            };
        }
    }

    // Check internet connection
    async checkInternet() {
        try {
            if (!navigator.onLine) {
                this.internetStable = false;
                this.notifyStatusChange();
                return { success: false, error: 'No internet connection detected.' };
            }

            // Try to ping a reliable endpoint
            const startTime = Date.now();
            try {
                await fetch('https://www.google.com/favicon.ico', {
                    mode: 'no-cors',
                    cache: 'no-store'
                });
                const latency = Date.now() - startTime;
                this.internetStable = latency < 2000;
            } catch {
                // If fetch fails but we're online, consider it stable
                this.internetStable = navigator.onLine;
            }

            this.notifyStatusChange();
            return { success: this.internetStable };
        } catch (error) {
            console.error('Internet check error:', error);
            this.internetStable = false;
            this.notifyStatusChange();
            return { success: false, error: 'Unable to verify internet connection.' };
        }
    }

    // Run all checks
    async runAllChecks(videoElement = null) {
        const results = {
            camera: await this.checkCamera(videoElement),
            microphone: await this.checkMicrophone(),
            internet: await this.checkInternet()
        };
        return results;
    }

    // Stop all media tracks
    stopAllTracks() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => {
                track.stop();
            });
            this.stream = null;
        }
        this.cameraActive = false;
        this.microphoneActive = false;
        this.notifyStatusChange();
    }

    // Get stream for video element
    getStream() {
        return this.stream;
    }

    // Attach stream to video element
    attachToVideo(videoElement) {
        if (this.stream && videoElement) {
            videoElement.srcObject = this.stream;
        }
    }
}

// Create global instance
window.Proctoring = new ProctoringManager();

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    window.Proctoring.stopAllTracks();
});
