let isNavigatingAway = false;
let tabSwitchWarningShown = false;
let restrictionsEnabled = true;
// Function to disable all navigation and tab switching restrictions
function disableAllRestrictions() {
    restrictionsEnabled = false;
    isNavigatingAway = true;
    tabSwitchWarningShown = false; 
    console.log("All navigation restrictions have been disabled");
}
// Prevent page unload/refresh/close
window.addEventListener("beforeunload", function (e) {
    if (!isNavigatingAway && restrictionsEnabled) {
        e.preventDefault();
        e.returnValue = '';
    }
});
// Prevent back button navigation
window.addEventListener("popstate", function (e) {
    if (!restrictionsEnabled) return; // Allow navigation if restrictions are disabled
    
    const confirmExit = confirm("Are you sure you want to leave? This will log you out.");
    if (confirmExit) {
        isNavigatingAway = true;
        logoutUser();
    } else {
        history.pushState(null, null, location.href);  
    }
});   
// Detect tab switching and visibility changes
document.addEventListener("visibilitychange", function() {
    if (!restrictionsEnabled) return; // Skip if restrictions are disabled
    if (document.hidden) {
        if (!tabSwitchWarningShown) {
            tabSwitchWarningShown = true;
            setTimeout(function() {
                if (document.hidden) {
                    alert("Tab switching is not allowed during the interview. You will be logged out.");
                    isNavigatingAway = true;
                    logoutUser();
                }
            }, 3000);
        }
    } else {
        if (tabSwitchWarningShown && !isNavigatingAway) {
            tabSwitchWarningShown = false;
            showToast("Warning: Tab switching is not allowed during the interview!");
        }
    }
});
// Detect focus loss (additional layer of protection)
window.addEventListener("blur", function() {
    if (!tabSwitchWarningShown && !isNavigatingAway) {
        showToast("Warning: Please stay focused on the interview tab!");
    }
});

// Detect Alt+Tab, Ctrl+Tab attempts
document.addEventListener("keydown", function(e) {
    if (!restrictionsEnabled) return;
    if (e.altKey && e.key === "Tab") {
        e.preventDefault();
        showToast("Tab switching is not allowed during the interview!");
        return false;
    }
    if (e.ctrlKey && e.key === "Tab") {
        e.preventDefault();
        showToast("Tab switching is not allowed during the interview!");
        return false;
    }
    if (e.ctrlKey && e.key === "w") {
        e.preventDefault();
        const confirmClose = confirm("Are you sure you want to close the tab? This will log you out.");
        if (confirmClose) {
            isNavigatingAway = true;
            logoutUser();
        }
        return false;
    }
    if (e.key === "F5") {
        e.preventDefault();
        showToast("Page refresh is not allowed during the interview!");
        return false;
    }
    if (e.ctrlKey && e.key === "r") {
        e.preventDefault();
        showToast("Page refresh is not allowed during the interview!");
        return false;
    }
});
function deactivateCurrentUser() {
    return fetch("/deactivate_user", {
        method: "POST",
        headers: {
            'Content-Type': 'application/json'
        }
    });}
history.pushState(null, null, location.href);
function logoutUser() {
    fetch("/logout", {
        method: "POST"
    }).then(() => {
        window.location.href = "/";  // redirect after logout
    });
}
function showLogoutModal() {
    document.getElementById('logoutModal').style.display = 'block';
}
function hideLogoutModal() {
    document.getElementById('logoutModal').style.display = 'none';
}
function confirmLogout() {
    document.getElementById("logoutForm").submit();
}
    // Close modal when clicking outside
    window.onclick = function(event) {
        const modal = document.getElementById('logoutModal');
        if (event.target == modal) {
            hideLogoutModal();
        }
    }
    // Close modal with Escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            hideLogoutModal();
        }
    });
    $(document).ready(function () {
         let sessionData = {};
    let roleHierarchy = [
            "Tech Lead",
            "Manager", 
            "Sr. Manager",
            "Director",
            "Sr. Director",
            "VP",
            "SVP",
            "CXO"
        ];
    let candidatePhoto = null;
    function updateFutureRoleOptions(currentRole) {
            const futureRoleSelect = $("#future-role");
            futureRoleSelect.empty();
            futureRoleSelect.append('<option value="">Select Future Role</option>');
            if (currentRole) {
                const currentIndex = roleHierarchy.indexOf(currentRole);
                if (currentIndex !== -1) {
                    for (let i = currentIndex; i < roleHierarchy.length; i++) {
                        futureRoleSelect.append(`<option value="${roleHierarchy[i]}">${roleHierarchy[i]}</option>`);
                    }
                }
            }
        }
    function showRoleSelection() {
        $("#role-selection-container").removeClass("hidden");
        $("#select-container").addClass("hidden");
        if (sessionData.current_role) {
            $("#current-role").val(sessionData.current_role);
            updateFutureRoleOptions(sessionData.current_role);
            if (sessionData.future_role) {
                $("#future-role").val(sessionData.future_role);
            }
        }
        if (sessionData.institute) {
            $("#institute").val(sessionData.institute);
        }
    }
    function showCaseStudySelection() {
        $("#role-selection-container").addClass("hidden");
        $("#select-container").removeClass("hidden");
    }
    function validateRoleSelection() {
        const currentRole = $("#current-role").val();
        const futureRole = $("#future-role").val();
        const institute = $("#institute").val(); 
        if (!currentRole) {
            $("#role-message").html('<div class="error-message">Please select your current role.</div>');
            return false;
        }
        if (!futureRole) {
            $("#role-message").html('<div class="error-message">Please select your future role.</div>');
            return false;
        }
        $("#role-message").empty();
        return true;
    }
    function saveRoles() {
        if (!validateRoleSelection()) {
            return;
        }        
        const currentRole = $("#current-role").val();
        const futureRole = $("#future-role").val();
        const institute = $("#institute").val(); 
        $("#role-message").html('<div style="color: #007bff;">Saving roles...</div>');
        $("#save-roles-btn").prop('disabled', true);
        $.ajax({
            url: "/save_roles",
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify({
                current_role: currentRole,
                future_role: futureRole,
                institute: institute 
            }),
            success: function(response) {
                $("#role-message").html('<div class="success-message1">Roles saved successfully! Redirecting to case studies...</div>');
                sessionData.current_role = currentRole;
                sessionData.future_role = futureRole;
                sessionData.institute = institute;
                sessionData.roles_required = false;                
                setTimeout(function() {
                    showCaseStudySelection();
                    loadCaseStudies();
                }, 2000);
            },
            error: function(xhr, status, error) {
                const errorMsg = xhr.responseJSON ? xhr.responseJSON.error : "Failed to save roles";
                $("#role-message").html(`<div class="error-message">${errorMsg}</div>`);
                $("#save-roles-btn").prop('disabled', false);
            }
        });
    }
    function loadCaseStudies() {
    $.get("/get_case_studies", function(data) {
        const caseStudyContainer = $("#case-study-options");
        const industrySelect = $("#industry-filter");
        let allCaseStudies = data.case_studies || [];
        if (allCaseStudies.length === 0) {
            caseStudyContainer.append(`<p>No case studies found for your profile type (${sessionData.candidate_type}).</p>`);
            return;
        }
        const industries = data.industries || [];
        if (industries.length > 0) {
            industries.forEach(industry => {
                industrySelect.append(`<option value="${industry}">${industry}</option>`);
            });
        }
        function renderCaseStudies(caseStudies) {
            caseStudyContainer.empty();
            if (caseStudies.length === 0) {
                caseStudyContainer.append(`<p>No case studies found for the selected industry.</p>`);
                return;
            }                
            caseStudies.forEach((cs, index) => {
                const id = `case-${index}`;
                const filename = cs.Filename || cs.filename || "";
                const title = cs.Title || cs.title || filename || "Unnamed Case Study";
                const industry = cs.Industry || "Unknown";
                const readingTime = cs.Case_Study_Reading_Time || 30;
                const interviewTime = cs.Interview_Time || 60;
                caseStudyContainer.append(`
                    <div class="case-study-item">
                        <input type="radio" name="case_study" id="${id}" value="${filename}" 
                            data-displayname="${title}" data-industry="${industry}"
                        <label for="${id}">
                            <strong>${title}</strong>
                            <span class="industry-label">(${industry})</span>
                        </label>
                    </div>
                `);
            });
        }            
        renderCaseStudies(allCaseStudies);            
        industrySelect.on("change", function() {
            const selectedIndustry = $(this).val();
            if (selectedIndustry === "all") {
                renderCaseStudies(allCaseStudies);
            } else {
                const filteredCaseStudies = allCaseStudies.filter(cs => 
                    (cs.Industry || "Unknown") === selectedIndustry
                );
                renderCaseStudies(filteredCaseStudies);
            }
        });            
    }).fail(function(error) {
        console.error("Error fetching case studies:", error);
        $("#case-study-options").append("<p>Error loading case studies. Please refresh the page.</p>");
    });
}

    var questionCache = {};
    var answerCache = {};
    var maxQuestionReached = 0;
    $.get("/check_session", function(data) {
    sessionData = data;
    console.log("Session data:", sessionData);
    if (sessionData.candidate_type && sessionData.candidate_type.toLowerCase() === 'corporate') {
        if (sessionData.roles_required === true) {
            console.log("Corporate user needs to select roles");
            showRoleSelection();
        } else {
            console.log("Corporate user has roles already set");
            showCaseStudySelection();
            loadCaseStudies();
        }
    } else {
        console.log("Student user, showing case studies");
        showCaseStudySelection();
        loadCaseStudies();
    }
}).fail(function(error) {
    console.error("Error checking session:", error);
    $("#select-container").removeClass("hidden");
    $("#case-study-options").append("<p>Error verifying your login status. Please log in again.</p>");
});
    $("#current-role").on("change", function() {
        const selectedRole = $(this).val();
        updateFutureRoleOptions(selectedRole);
        $("#future-role").val("");
        $("#role-message").empty();
    });
    $("#future-role").on("change", function() {
        $("#role-message").empty();
    });
    $("#save-roles-btn").on("click", function() {
        saveRoles();
    });
    let readingTimer;
    let timeLeft = 30 * 60; 
    let interviewTimeLeft = 60 * 60; 
    let interviewTimer; 
    let currentQuestion = 1;
    let candidateResponses = {};
    let questionStartTime;
    let inactivityTimer;
    let inactivityWarningShown = false;
    let isOpenBookMode = false;
    let selectedCaseStudy = "";
    let recognition;
    let isRecording = false;
    function updateTimesBasedOnSelection() {
    const selectedRadio = $('input[name="case_study"]:checked');
    if (selectedRadio.length > 0) {
        const readingTime = parseInt(selectedRadio.attr('data-reading-time')) || 30;
        const interviewTime = parseInt(selectedRadio.attr('data-interview-time')) || 60;
        
        // Update global time variables
        timeLeft = readingTime * 60; // Convert minutes to seconds
        interviewTimeLeft = interviewTime * 60; // Convert minutes to seconds
        
        console.log(`Updated times - Reading: ${readingTime} min, Interview: ${interviewTime} min`);
    }
}

// Add event listener for case study selection
$(document).on('change', 'input[name="case_study"]', function() {
    updateTimesBasedOnSelection();
});

function updateTimer() {
    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;
    $("#timer").text(`${minutes}:${seconds.toString().padStart(2, '0')}`);
    if (timeLeft > 0) {
        timeLeft--;
        readingTimer = setTimeout(updateTimer, 1000);
    } else {
        $("#reading-modal").addClass("hidden");
        startInterview();
    }
}
    $("#open-book-toggle").change(function() {
        isOpenBookMode = $(this).is(":checked");
    });
    function initSpeechRecognition() {
        if ('webkitSpeechRecognition' in window) {
            recognition = new webkitSpeechRecognition();
        } else if ('SpeechRecognition' in window) {
            recognition = new SpeechRecognition();
        } else {
            alert("Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.");
            $("#mic-btn, #mic-btn-split").prop("disabled", true);
            $("#mic-status, #mic-status-split").text("Speech recognition not supported");
            return false;
        }            
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';            
        recognition.onresult = function(event) {
            let interimTranscript = '';
            let finalTranscript = '';                
            let textareaId = isOpenBookMode ? "#answer-split" : "#answer";
            let statusId = isOpenBookMode ? "#mic-status-split" : "#mic-status";
            let currentText = $(textareaId).val();                
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }                
            if (finalTranscript) {
                $(textareaId).val((currentText ? currentText + ' ' : '') + finalTranscript);
            }                
            if (interimTranscript) {
                $(statusId).text("Transcribing: " + interimTranscript);
            }
        };            
        recognition.onerror = function(event) {
            console.error("Speech recognition error", event.error);
            stopRecording();
            $("#mic-status, #mic-status-split").text("Error: " + event.error);
        };            
        recognition.onend = function() {
            stopRecording();
        };            
        return true;
    }
    function startRecording() {
        if (!recognition && !initSpeechRecognition()) {
            return;
        }
        
        try {
            recognition.start();
            isRecording = true;
            $("#mic-btn, #mic-btn-split").addClass("recording");
            $("#mic-status, #mic-status-split").text("Recording... Speak now");
        } catch (error) {
            console.error("Error starting speech recognition:", error);
            $("#mic-status, #mic-status-split").text("Error starting recording");
        }
    }
    function stopRecording() {
        if (recognition) {
            try {
                recognition.stop();
            } catch (error) {
                console.error("Error stopping speech recognition:", error);
            }
        }
        isRecording = false;
        $("#mic-btn, #mic-btn-split").removeClass("recording");
        $("#mic-status, #mic-status-split").text("Click microphone to record your answer");
    }
    $("#mic-btn, #mic-btn-split").click(function() {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    });
    function updateTimer() {
        let minutes = Math.floor(timeLeft / 60);
        let seconds = timeLeft % 60;
        $("#timer").text(`${minutes}:${seconds.toString().padStart(2, '0')}`);
        if (timeLeft > 0) {
            timeLeft--;
            readingTimer = setTimeout(updateTimer, 1000);
        } else {
            $("#reading-modal").addClass("hidden");
            startInterview();
        }
    }
    function updateInterviewTimer() {
    let minutes = Math.floor(interviewTimeLeft / 60);
    let seconds = interviewTimeLeft % 60;
    $(".interview-timer").html(`Time left: <span>${minutes}:${seconds.toString().padStart(2, '0')}</span>`);
    
    // Show warning when 5 minutes left
    if (interviewTimeLeft === 5 * 60) {
        showTimeWarning();
    }
    if (interviewTimeLeft <= 5 * 60) {
        $(".interview-timer span").css("color", "#d9534f");
    }            
    if (interviewTimeLeft > 0) {
        interviewTimeLeft--;
        interviewTimer = setTimeout(updateInterviewTimer, 1000);
    } else {
        clearTimeout(interviewTimer);
        endInterviewDueToTimeUp();
    }
}
    function showTimeWarning() {
        if (isRecording) {
            stopRecording();
        }
        const warningModal = $(`
            <div id="time-warning-modal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
                background-color: rgba(0,0,0,0.7); display: flex; justify-content: center; 
                align-items: center; z-index: 1000;">
                <div style="background-color: white; padding: 30px; border-radius: 10px; max-width: 500px; text-align: center;">
                    <h3 style="color: #d9534f; margin-top: 0;">⏰ 5 Minutes Remaining!</h3>
                    <p>You have only 5 minutes left to complete the interview.</p>
                    <p>Please finish your current answer and submit.</p>
                    <div style="margin-top: 20px;">
                        <button id="warning-ok-btn" style="padding: 10px 20px; background-color: #4CAF50; color: white; 
                            border: none; border-radius: 5px; cursor: pointer;">OK</button>
                    </div>
                </div>
            </div>
        `);
        
        $("body").append(warningModal);
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YWoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj2n7/i5aDwFLH7Y/tear24nLlae+hrwjcJ0MiSDzBn7hKiEQD2KuxL6d6uETkKPtQz1arOKVUeRrAbyYrqOW0qPpQPvW8KNYU6OnwLsVMOMZFGMmQTpTsGLaFOKlAbmScCKbFaJjwjkRb+JcFmIjQrhQb2IdlyGiwzfPryHe16Eig7dO7uGf2CCiRHaOLqEgmKAiBPYNbmDhWR+hxbWMreCiGZ8hhkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
        audio.play();
        $("#warning-ok-btn").click(function() {
            $("#time-warning-modal").remove();
        });
    }
    
    function startInterview() {
        clearTimeout(interviewTimer);
        $(".interview-timer").remove();
        questionCache = {};
        answerCache = {};
        maxQuestionReached = 0;
        if (isOpenBookMode) {
            if ($("#split-layout-right .question-header .interview-timer").length === 0) {
                $("#split-layout-right .question-header").append('<div class="interview-timer"></div>');
            }
            $("#split-layout").removeClass("hidden");
            $("#case-content-split").html($("#case-content").html());
            getQuestion(true);
        } else {
            if ($("#chat-interface .question-header .interview-timer").length === 0) {
                $("#chat-interface .question-header").append('<div class="interview-timer"></div>');
            }
            $("#chat-interface").removeClass("hidden");
            getQuestion(false);
        }
    }
    function cleanupTimers() {
        clearTimeout(interviewTimer);
        $(".interview-timer").remove();
    }

    $("#next-btn").click(function () {
        let caseStudy = $("input[name='case_study']:checked").val();
        let displayName = $("input[name='case_study']:checked").data("displayname");
        if (!caseStudy) {
            showPopupCard("Please select a case study.");
            return;
        }
        selectedCaseStudy = caseStudy;
        const today = new Date();
        candidateResponses["name"] = sessionData.name || "Unknown User";
        candidateResponses["user"] = sessionData.user || "Unknown User";
        candidateResponses["date"] = today.toISOString().split('T')[0];
        candidateResponses["case_study_display"] = displayName;
        candidateResponses["open_book_mode"] = isOpenBookMode;
        $.ajax({
            url: "/start_interview",
            type: "POST",
            contentType: "application/json",
            data: JSON.stringify({ case_study: caseStudy }),
            success: function (data) {
                $(".header .title").text("Game On!");
                $("#info-container, #select-container, #container").addClass("hidden");
                $("#reading-modal").removeClass("hidden");
                $("#case-content").html(`<iframe src="/uploads/${encodeURIComponent(caseStudy)}" style="width: 100%; height:450px;" frameborder="0"></iframe>`);
                updateTimer();
            },
            error: function (xhr, status, error) {
                console.error("Error starting interview:", error);
                showPopupCard("Error starting the interview. Please try again.");
            }
        });
    });
    function updateNavigationButtons(isSplitView) {
        let backButton = isSplitView ? "#back-btn-split" : "#back-btn";
        let nextButton = isSplitView ? "#next-answer-split" : "#next-answer";
        let submitButton = isSplitView ? "#submit-interview-split" : "#submit-interview";
        
        if (currentQuestion === 1) {
            $(backButton).prop("disabled", true);
        } else {
            $(backButton).prop("disabled", false);
        }
        
        if (currentQuestion === 10) {
            $(nextButton).addClass("hidden");
            $(submitButton).removeClass("hidden");
        } else {
            $(nextButton).removeClass("hidden");
            $(submitButton).addClass("hidden");
        }
    }
    function showPopupCard(message) {
        const popup = $("#popup-card");
        popup.text(message).fadeIn();
        setTimeout(() => {
            popup.fadeOut();
        }, 3000); 
    }
    $("#skip-reading").click(function() {
        clearTimeout(readingTimer);
        $("#reading-modal").addClass("hidden");
        $("#photo-capture-modal").removeClass("hidden");
        startCamera();
    });
    function getQuestion(isSplitView) {
        if (questionCache[currentQuestion]) {
            displayCachedQuestion(isSplitView);
            return;
        }
        
        $("#processing-spinner").removeClass("hidden");
        $.get("/get_question", function(data) {        
            $("#processing-spinner").addClass("hidden");
            let chatBox = isSplitView ? "#chat-box-split" : "#chat-box";
            let questionNumber = isSplitView ? "#question-number-split" : "#question-number";
            let answerField = isSplitView ? "#answer-split" : "#answer";
            
            if (data.message === "Interview completed!") {
                completeInterview(isSplitView);
                return;
            }
            
            questionCache[currentQuestion] = data.question;
            if (currentQuestion > maxQuestionReached) {
                maxQuestionReached = currentQuestion;
            }
            
            $(chatBox).html(`<p>${data.question}</p>`);
            $(questionNumber).text(`Question ${currentQuestion}/10`);
            candidateResponses[`Question ${currentQuestion}`] = data.question;
            
            // Clear the answer field for new questions
            $(answerField).val("");
            
            // Only restore cached answer if it exists for this question
            if (answerCache[currentQuestion]) {
                $(answerField).val(answerCache[currentQuestion]);
            }
            
            updateNavigationButtons(isSplitView);
            
            if (currentQuestion === 1) {
                updateInterviewTimer();
            }            
            startAnswerTimer();
        }).fail(function(error) {
            $("#processing-spinner").addClass("hidden");
            console.error("Error getting question:", error);
            alert("Error getting the next question. Please refresh and try again.");
        });
    }
        function displayCachedQuestion(isSplitView) {
            let chatBox = isSplitView ? "#chat-box-split" : "#chat-box";
            let questionNumber = isSplitView ? "#question-number-split" : "#question-number";
            let answerField = isSplitView ? "#answer-split" : "#answer";
            $(chatBox).html(`<p>${questionCache[currentQuestion]}</p>`);
            $(questionNumber).text(`Question ${currentQuestion}/10`);
            $(answerField).val("");
            if (answerCache[currentQuestion]) {
                $(answerField).val(answerCache[currentQuestion]);
            }
            updateNavigationButtons(isSplitView);
            startAnswerTimer();
            }
    function completeInterview(isSplitView) {
        $("#processing-spinner").removeClass("hidden");
        $("#processing-spinner .spinner-text").text("Compiling your performance masterpiece...");
        let nextButton = isSplitView ? "#next-answer-split" : "#next-answer";
        let submitButton = isSplitView ? "#submit-interview-split" : "#submit-interview";
        let backButton = isSplitView ? "#back-btn-split" : "#back-btn";
        
        $(nextButton).addClass("hidden");
        $(submitButton).addClass("hidden");
        $(backButton).addClass("hidden");
        
        $.ajax({
            url: "/save_results",
            type: "POST",
            contentType: "application/json",
            data: JSON.stringify(candidateResponses),
            dataType: "json",
            success: function(data) {
                setTimeout(function() {
                    $(".header .title").text("You Did it!");
                    $("#chat-interface, #split-layout").addClass("hidden");
                    $("#feedback-container").removeClass("hidden");
                    $("#processing-spinner").addClass("hidden");
                    $("#processing-spinner .spinner-text").text("Processing...");
                }, 800);
            },
            error: function(xhr, status, error) {
                $("#processing-spinner").addClass("hidden");
                $("#processing-spinner .spinner-text").text("Processing...");
                console.error("Error saving results:", error);
                alert("There was an error saving your responses.");
            }
        });
    }

    $("#back-btn, #back-btn-split").click(function() {
        if (currentQuestion > 1) {
            let answerField = isOpenBookMode ? "#answer-split" : "#answer";
            answerCache[currentQuestion] = $(answerField).val().trim();
            candidateResponses[`Answer ${currentQuestion}`] = answerCache[currentQuestion];
            
            currentQuestion--;
            displayCachedQuestion(isOpenBookMode);
        }
    });

    function startAnswerTimer() {
    if (inactivityTimer) clearInterval(inactivityTimer);            
    questionStartTime = new Date().getTime();
    inactivityWarningShown = false;
    inactivityTimer = setInterval(function() {
        checkInactivity();
    }, 60000);    
}
    function checkInactivity() {
    const now = new Date().getTime();
    const minutesElapsed = Math.floor((now - questionStartTime) / 60000);
    if (minutesElapsed >= 15 && !inactivityWarningShown) {
        inactivityWarningShown = true;
        showInactivityWarning(minutesElapsed);
    } 
    else if (minutesElapsed >= 20) {
        clearInterval(inactivityTimer);
        endInterviewDueToInactivity();
    }
}
function endInterviewDueToTimeUp() {
        if (inactivityTimer) clearInterval(inactivityTimer);
        if (isRecording) {
            stopRecording();
        }
        let answerField = isOpenBookMode ? "#answer-split" : "#answer";
        let chatBox = isOpenBookMode ? "#chat-box-split" : "#chat-box";
        const currentAnswer = $(answerField).val().trim();
        candidateResponses[`Answer ${currentQuestion}`] = currentAnswer ? 
            currentAnswer + " [Interview ended due to time limit]" : 
            "Not Answered - Interview ended due to time limit";
        
        for (let i = currentQuestion + 1; i <= 10; i++) {
            candidateResponses[`Question ${i}`] = "Question skipped due to time limit";
            candidateResponses[`Answer ${i}`] = "Not answered - Interview ended early due to time limit";
        }
        
        $("#processing-spinner").removeClass("hidden");
        $("#processing-spinner .spinner-text").text("Submitting interview...");
        
        // First deactivate the user, then save results
        deactivateCurrentUser().then(() => {
            return $.ajax({
                url: "/save_results",
                type: "POST",
                contentType: "application/json",
                data: JSON.stringify(candidateResponses),
                dataType: "json"
            });
        }).then(function(data) {
            setTimeout(function() {
                $(".header .title").text("You Did it!");
                $("#chat-interface, #split-layout").addClass("hidden");
                $("#feedback-container").removeClass("hidden");
                $("#processing-spinner").addClass("hidden");
                $("#processing-spinner .spinner-text").text("Processing...");
            }, 800);
        }).catch(function(error) {
            $("#processing-spinner").addClass("hidden");
            $("#processing-spinner .spinner-text").text("Processing...");
            console.error("Error saving results:", error);
            alert("There was an error saving your responses.");
        });
    }

function endInterviewDueToInactivity() {
        if (inactivityTimer) clearInterval(inactivityTimer);
        if (interviewTimer) clearTimeout(interviewTimer);
        if (isRecording) {
            stopRecording();
        }
        let answerField = isOpenBookMode ? "#answer-split" : "#answer";
        let chatBox = isOpenBookMode ? "#chat-box-split" : "#chat-box";
        let nextButton = isOpenBookMode ? "#next-answer-split" : "#next-answer";
        let submitButton = isOpenBookMode ? "#submit-interview-split" : "#submit-interview";
        
        const currentAnswer = $(answerField).val().trim();
        candidateResponses[`Answer ${currentQuestion}`] = currentAnswer ? 
            currentAnswer + " [Interview ended due to inactivity]" : 
            "Not Answered - Interview ended due to inactivity";
        
        for (let i = currentQuestion + 1; i <= 10; i++) {
            candidateResponses[`Question ${i}`] = "Question skipped due to inactivity";
            candidateResponses[`Answer ${i}`] = "Not answered - Interview ended early due to inactivity";
        }
        
        $(chatBox).html("<p><strong>Interview ended due to inactivity.</strong> Your responses have been saved.</p>");
        $(nextButton).addClass("hidden");
        $(submitButton).removeClass("hidden");
        
        setTimeout(function() {
            // First deactivate the user, then save results
            deactivateCurrentUser().then(() => {
                return $.ajax({
                    url: "/save_results",
                    type: "POST",
                    contentType: "application/json",
                    data: JSON.stringify(candidateResponses),
                    dataType: "json"
                });
            }).then(function(data) {
                alert("Interview ended due to inactivity. Your responses have been saved.");
                window.location.reload();
            }).catch(function(error) {
                console.error("Error saving results:", error);
                alert("There was an error saving your responses.");
            });
        }, 3000);
    }        
    $("#submit-feedback").click(function() {
        let feedback = $("#feedback-text").val().trim();
        candidateResponses["feedback"] = feedback || "No feedback provided";
        $.ajax({
            url: "/update_feedback",
            type: "POST",
            contentType: "application/json",
            data: JSON.stringify({ 
                feedback: candidateResponses["feedback"],
                username: sessionData.user,
                createPdf: true  
            }),
            dataType: "json",
            success: function(data) {
                disableAllRestrictions();
                $("#feedback-container").addClass("hidden");
                $("#thank-you-page").removeClass("hidden");
                let secondsLeft = 5;
                const countdownInterval = setInterval(function() {
                    secondsLeft--;
                    $("#logout-counter").text(secondsLeft);
                    if (secondsLeft <= 0) {
                        clearInterval(countdownInterval);
                        document.getElementById("logoutForm").submit();
                    }
                }, 1000);
            },
            error: function(xhr, status, error) {
                console.error("Error saving feedback:", error);
                alert("There was an error saving your feedback, but your interview responses were saved.");
                document.getElementById("logoutForm").submit();
            }
        });
    });
    $("#next-answer, #next-answer-split").click(function() {
        if (isRecording) {
            stopRecording();
        }
        let answerField = isOpenBookMode ? "#answer-split" : "#answer";
        if ($(answerField).val().trim() === "") {
            alert("Please provide an answer before continuing.");
            return;
        }
        
        answerCache[currentQuestion] = $(answerField).val().trim();
        candidateResponses[`Answer ${currentQuestion}`] = answerCache[currentQuestion];
        
        if (currentQuestion < 10) {
            currentQuestion++;
            if (currentQuestion > maxQuestionReached) {
                getQuestion(isOpenBookMode);
            } else {
                displayCachedQuestion(isOpenBookMode);
            }
        } else {
            submitFinalAnswer();
        }
    });
    function submitAnswer(isTimeUp) {
    if (inactivityTimer) clearInterval(inactivityTimer);
    if (isRecording) {
        stopRecording();
    }
    let answerField = isOpenBookMode ? "#answer-split" : "#answer";
    let chatBox = isOpenBookMode ? "#chat-box-split" : "#chat-box";
    let questionNumber = isOpenBookMode ? "#question-number-split" : "#question-number";
    let nextButton = isOpenBookMode ? "#next-answer-split" : "#next-answer";
    let submitButton = isOpenBookMode ? "#submit-interview-split" : "#submit-interview";
    let answer = isTimeUp ? "Not Answered - Time Expired" : $(answerField).val().trim();
    
    if (!isTimeUp && !answer) {
        alert("Please provide an answer before continuing.");
        return;
    }
    
    candidateResponses[`Answer ${currentQuestion}`] = answer;
    answerCache[currentQuestion] = answer;
    
    // Clear the answer field immediately after saving
    $(answerField).val("");
    
    $("#processing-spinner").removeClass("hidden");
    
    $.ajax({
        url: "/submit_answer",
        type: "POST",
        contentType: "application/json",
        data: JSON.stringify({ answer: answer }),
        dataType: "json",
        success: function(data) {
            $("#processing-spinner").addClass("hidden");
            if (data.message === "Interview completed!" || currentQuestion >= 10) {
                completeInterview(isOpenBookMode);
                return;
            }
            
            currentQuestion++;
            if (currentQuestion > maxQuestionReached) {
                maxQuestionReached = currentQuestion;
            }
            
            $(questionNumber).text(`Question ${currentQuestion}/10`);
            $(chatBox).html(`<p style="margin:0px">${data.question}</p>`);
            questionCache[currentQuestion] = data.question;
            candidateResponses[`Question ${currentQuestion}`] = data.question;
            
            // Ensure answer field is blank for new question
            $(answerField).val("");
            
            updateNavigationButtons(isOpenBookMode);
            startAnswerTimer();
        },
        error: function(xhr, status, error) {
            $("#processing-spinner").addClass("hidden");
            console.error("Error submitting answer:", error);
            alert("Error submitting your answer. Please try again.");
        }
    });   
}
    function startCamera() {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(function(stream) {
                const videoElement = document.getElementById('camera-feed');
                videoElement.srcObject = stream;
            })
            .catch(function(err) {
                console.error("Error accessing camera: ", err);
                alert("Could not access camera. Please ensure you have granted camera permissions.");
                startInterview(); 
            });
    }      
    function stopCamera() {
        const videoElement = document.getElementById('camera-feed');
        if (videoElement.srcObject) {
            const tracks = videoElement.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            videoElement.srcObject = null;
        }
    }
    $("#capture-photo").click(function() {
        const videoElement = document.getElementById('camera-feed');
        const canvas = document.getElementById('photo-canvas');
        const context = canvas.getContext('2d');
        canvas.width = videoElement.videoWidth;
        canvas.height = videoElement.videoHeight;
        context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
        candidatePhoto = canvas.toDataURL('image/jpeg');
        $("#camera-feed").addClass("hidden");
        $("#photo-canvas").removeClass("hidden");
        $("#capture-photo, #skip-photo").addClass("hidden");
        $("#retake-photo, #continue-interview").removeClass("hidden");
    });

    $("#retake-photo").click(function() {
        $("#camera-feed").removeClass("hidden");
        $("#photo-canvas").addClass("hidden");
        $("#capture-photo, #skip-photo").removeClass("hidden");
        $("#retake-photo, #continue-interview").addClass("hidden");
        candidatePhoto = null;
    });
    $("#submit-interview, #submit-interview-split").click(function() {
        if (isRecording) {
            stopRecording();
        }
        let answerField = isOpenBookMode ? "#answer-split" : "#answer";
        if ($(answerField).val().trim() === "") {
            alert("Please provide an answer before submitting.");
            return;
        }
        
        answerCache[currentQuestion] = $(answerField).val().trim();
        candidateResponses[`Answer ${currentQuestion}`] = answerCache[currentQuestion];
        
        submitFinalAnswer();
    });

    function submitFinalAnswer() {
        completeInterview(isOpenBookMode);
    }
    $("#continue-interview").click(function() {
        if (candidatePhoto) {
            $.ajax({
                url: "/save_photo",
                type: "POST",
                contentType: "application/json",
                data: JSON.stringify({ 
                    photo: candidatePhoto,
                    username: sessionData.user
                }),
                success: function() {
                    console.log("Photo saved successfully");
                },
                error: function(xhr, status, error) {
                    console.error("Error saving photo:", error);
                }
            });
        }    
        stopCamera();
        $("#photo-capture-modal").addClass("hidden");
        startInterview();
    });
    $("#skip-photo").click(function() {
        candidatePhoto = null; 
        stopCamera();
        $("#photo-capture-modal").addClass("hidden");
        startInterview();
    });

    $("#continue-interview").click(function() {
        if (candidatePhoto) {
            $.ajax({
                url: "/save_photo",
                type: "POST",
                contentType: "application/json",
                data: JSON.stringify({ 
                    photo: candidatePhoto,
                    username: sessionData.user
                }),
                success: function() {
                    console.log("Photo saved successfully");
                },
                error: function(xhr, status, error) {
                    console.error("Error saving photo:", error);
                }
            });
        }    
        stopCamera();
        $("#photo-capture-modal").addClass("hidden");
        startInterview();
    });
    $(".no-copy").on("contextmenu copy selectstart", function(e) {
        e.preventDefault();
        showToast("Copying from questions is not allowed");
        return false;
    });
    $(".no-paste").on("paste drop", function(e) {
        e.preventDefault();
        showToast("Pasting into answers is not allowed");
        return false;
    });
    function showToast(message) {
        $("#toast-notification").text(message).addClass("show");
        setTimeout(function() {
            $("#toast-notification").removeClass("show");
        }, 3000);
    }
    initSpeechRecognition();
    });