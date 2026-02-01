let currentUploadedFilename = null;
const activeFilters = {};
function openModal(filename) {
    document.getElementById('fileFrame').src = '/uploads/' + filename;
    document.getElementById('fileModal').style.display = 'flex';
}
function closeModal() {
    document.getElementById('fileModal').style.display = 'none';
    document.getElementById('fileFrame').src = "";
}
function openUploadModal() {
    document.getElementById('uploadModal').style.display = 'flex';
}
function closeUploadModal() {
    document.getElementById('uploadModal').style.display = 'none';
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
window.onclick = function(event) {
    const modal = document.getElementById('logoutModal');
    if (event.target == modal) {
        hideLogoutModal();
    }
}
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        hideLogoutModal();
    }
});
function openFileDetailsModal(filename) {
    currentUploadedFilename = filename;
    document.getElementById('fileDetailsModal').style.display = 'flex';
}
function closeFileDetailsModal() {
    document.getElementById('fileDetailsModal').style.display = 'none';
}
function deleteFile(filename) {
    if (confirm("Are you sure you want to delete " + filename + "?")) {
        fetch('/delete/' + filename, { method: 'POST' })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert("File deleted successfully.");
                    location.reload();
                } else {
                    alert("Error: " + data.error);
                }
            });
    }
}
function uploadFile() {
    let fileInput = document.getElementById("fileInput");
    let file = fileInput.files[0];
    if (!file) {
        alert("Please select a file.");
        return;
    }
    processUpload(file);
}
function confirmUpload() {
    let fileInput = document.getElementById("modalFileInput");
    let file = fileInput.files[0];
    
    if (!file) {
        alert("Please select a file.");
        return;
    }
    processUpload(file);
    closeUploadModal();
}
function processUpload(file) {
    let formData = new FormData();
    formData.append("file", file);
    fetch('/upload_file', {
        method: "POST",
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            openFileDetailsModal(data.filename);
        } else {
            alert("Error: " + (data.error || "Unknown error"));
        }
    })
    .catch(error => console.error("Upload Error:", error));
}
function saveFileDetails() {
    const title = document.getElementById('fileTitle').value;
    if (!title) {
        alert("Title is required!");
        return;
    }    
    const industry1 = document.getElementById('fileIndustry1').value;
    const industry2 = document.getElementById('fileIndustry2').value;
    const function1 = document.getElementById('fileFunction1').value;
    const function2 = document.getElementById('fileFunction2').value;
    const function3 = document.getElementById('fileFunction3').value;
    const function4 = document.getElementById('fileFunction4').value;
    const fileType = document.getElementById('fileType').value;
    const Case_Study_Reading_Time = document.getElementById('Case_Study_Reading_Time').value;
    const Interview_Time = document.getElementById('Interview_Time').value;
    const activeStatus = document.getElementById('fileActive').value;
    if (activeStatus === "Yes") {
        let activeSelects = document.querySelectorAll('.active-status');
        let activeCount = 0;
        activeSelects.forEach(select => {
            if (select.value === "Yes") {
                activeCount++;
            }
        });
        if (activeCount >= 100) {
            alert("Only 100 files can be active at a time. Setting this file as inactive.");
            document.getElementById('fileActive').value = "No";
        }
    }
    updateFileDetails(
        currentUploadedFilename, 
        title, 
        industry1, 
        industry2, 
        function1, 
        function2, 
        function3, 
        function4,
        Case_Study_Reading_Time,
        Interview_Time,
        fileType,
        document.getElementById('fileActive').value
    );
}
function updateFileDetails(filename, title, industry1, industry2, function1, function2, function3, function4, Case_Study_Reading_Time, Interview_Time, fileType, activeStatus) {
    fetch('/update_file_details', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            Filename: filename,
            Title: title,
            Industry1: industry1,
            Industry2: industry2,
            Function1: function1,
            Function2: function2,
            Function3: function3,
            Function4: function4,
            Case_Study_Reading_Time: Case_Study_Reading_Time,
            Interview_Time: Interview_Time,
            Type: fileType,
            Active: activeStatus
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert(data.message || "File details updated successfully.");
            closeFileDetailsModal();
            location.reload();
        } else {
            alert("Error: " + (data.error || "Unknown error"));
        }
    })
    .catch(error => {
        console.error("Update Error:", error);
        alert("Error updating file details. Please try again.");
    });
}

function updateCandidateActiveStatus(username, newStatus) {
    fetch('/update_candidate_active_status', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            username: username,
            active: newStatus
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            console.log("Candidate status updated successfully");
        } else {
            alert("Error: " + (data.error || "Unknown error"));
            location.reload();
        }
    })
    .catch(error => {
        console.error("Status Update Error:", error);
        location.reload();
    });
}

function updateActiveStatus(filename, newStatus) {
    if (newStatus === "Yes") {
        let activeSelects = document.querySelectorAll('.active-status');
        let activeCount = 1;
        activeSelects.forEach(select => {
            if (select.value === "Yes" && select.parentElement.parentElement.getAttribute('data-Filename') !== filename) {
                activeCount++;
            }
        });
        if (activeCount >= 10) {
            alert("Only 10 files can be active at a time. Please deactivate another file first.");
            event.target.value = "No";
            return;
        }
    }
    fetch('/update_active_status', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            filename: filename,
            active: newStatus
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Successfully updated
        } else {
            alert("Error: " + (data.error || "Unknown error"));
            location.reload();
        }
    })
    .catch(error => {
        console.error("Status Update Error:", error);
        location.reload();
    });
}
function openCreateCandidateModal() {
    document.getElementById('createCandidateModal').style.display = 'block';
    const passwordField = document.getElementById('newPassword');
    passwordField.value = generatePassword(8);
}
function regeneratePassword() {
    const passwordField = document.getElementById('newPassword');
    passwordField.value = generatePassword(8);
}
function closeCreateCandidateModal() {
    document.getElementById('createCandidateModal').style.display = 'none';            
    document.getElementById('newName').value = '';
    document.getElementById('newEmail').value = '';
    document.getElementById('newUsername').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('newActive').value = 'Yes';
    const passwordField = document.getElementById('newPassword');
    const toggleBtn = document.getElementById('togglePasswordBtn');
    passwordField.type = 'text';
    toggleBtn.textContent = '👁️';
    toggleBtn.title = 'Show password';
}
function generatePassword(length = 8) {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let password = "";
    for (let i = 0; i < length; i++) {
        password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password;
}
function saveNewCandidate() {
    const name = document.getElementById('newName').value.trim();
    const email = document.getElementById('newEmail').value.trim();
    const username = document.getElementById('newUsername').value.trim();
    const password = document.getElementById('newPassword').value.trim();
    const type = document.getElementById('newType').value;
    const active = document.getElementById('newActive').value;
    
    if (!name) {
        alert("Name is required!");
        return;
    }
    if (!username) {
        alert("Username is required!");
        return;
    }
    
    if (!password) {
        alert("Password is required!");
        return;
    }
    
    fetch('/create_candidate', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            name: name,
            username: username,
            email: email,
            password: password,
            type: type,
            active: active
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert(data.message || "Candidate created successfully.");
            closeCreateCandidateModal();
            location.reload();
        } else {
            alert("Error: " + (data.error || "Unknown error"));
        }
    })
}
function makeFileFieldEditable(element, filename, field, type = 'text') {
    const currentValue = element.textContent.trim();
    const input = document.createElement('input');
    input.type = type === 'number' ? 'number' : 'text';   // support both 'text' and 'number'
    input.value = currentValue;
    input.className = 'editable-input';
    input.onblur = function() {
        updateFileField(filename, field, input.value, element);
    };
    input.onkeydown = function(e) {
        if (e.key === 'Enter') {
            input.blur();
        } else if (e.key === 'Escape') {
            element.textContent = currentValue;
            element.style.display = 'inline';
            input.remove();
        }
    };
    element.style.display = 'none';
    element.parentNode.insertBefore(input, element.nextSibling);
    input.focus();
    input.select();
}
function updateFileField(filename, field, newValue, element) {
    fetch('/update_file_field', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            filename: filename,
            field: field,
            value: newValue
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            element.textContent = newValue;
            element.style.display = 'inline';
            const input = element.nextSibling;
            if (input && input.tagName === 'INPUT') {
                input.remove();
            }
            showNotification('Field updated successfully', 'success');
        } else {
            alert('Error updating field: ' + data.error);
            element.style.display = 'inline';
            const input = element.nextSibling;
            if (input && input.tagName === 'INPUT') {
                input.remove();
            }
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Error updating field');
        element.style.display = 'inline';
        const input = element.nextSibling;
        if (input && input.tagName === 'INPUT') {
            input.remove();
        }
    });
}
function makeEditable(element, username, field) {
    const currentValue = element.textContent.trim();
    const input = document.createElement('input');
    input.type = 'text';
    input.value = currentValue;
    input.className = 'editable-input';
    
    input.onblur = function() {
        updateCandidateField(username, field, input.value, element);
    };
    
    input.onkeydown = function(e) {
        if (e.key === 'Enter') {
            input.blur();
        } else if (e.key === 'Escape') {
            element.textContent = currentValue;
            element.style.display = 'inline';
            input.remove();
        }
    };
    
    element.style.display = 'none';
    element.parentNode.insertBefore(input, element.nextSibling);
    input.focus();
    input.select();
}

function updateCandidateField(username, field, newValue, element) {
    fetch('/update_candidate_details', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            username: username,
            field: field,
            value: newValue
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            element.textContent = newValue;
            element.style.display = 'inline';
            const input = element.nextSibling;
            if (input && input.tagName === 'INPUT') {
                input.remove();
            }
            
            // If username was updated, update the row's data-username attribute
            if (field === 'username') {
                const row = element.closest('tr');
                row.setAttribute('data-username', newValue);
            }
            
            showNotification('Field updated successfully', 'success');
        } else {
            alert('Error updating field: ' + data.error);
            element.style.display = 'inline';
            const input = element.nextSibling;
            if (input && input.tagName === 'INPUT') {
                input.remove();
            }
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Error updating field');
        element.style.display = 'inline';
        const input = element.nextSibling;
        if (input && input.tagName === 'INPUT') {
            input.remove();
        }
    });
}
function sendInvite(candidateName, candidateEmail, candidateUsername, candidatePassword) {
    // Show loading state
    const button = event.target;
    const originalText = button.textContent;
    button.textContent = 'Sending...';
    button.disabled = true;
    
    // Make AJAX call to Flask route
    fetch('/send_invite', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            candidate_name: candidateName,
            candidate_email: candidateEmail,
            candidate_username: candidateUsername,
            candidate_password: candidatePassword
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Handle success
            alert('Invite sent successfully to ' + candidateName);
            button.textContent = 'Sent ✓';
            button.classList.add('sent');
            
            // Reset button after 3 seconds
            setTimeout(() => {
                button.textContent = originalText;
                button.disabled = false;
                button.classList.remove('sent');
            }, 3000);
        } else {
            // Handle server error
            alert('Failed to send invite: ' + (data.error || 'Unknown error'));
            button.textContent = originalText;
            button.disabled = false;
        }
    })
    .catch(error => {
        // Handle network error
        console.error('Error sending invite:', error);
        alert('Failed to send invite to ' + candidateName + '. Please check your connection and try again.');
        button.textContent = originalText;
        button.disabled = false;
    });
}


function deleteCandidate(username) {
    if (confirm('Are you sure you want to delete this candidate? This action cannot be undone.')) {
        fetch('/delete_candidate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: username
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Remove the row from the table
                const row = document.querySelector(`tr[data-username="${username}"]`);
                if (row) {
                    row.remove();
                    // Update row numbers
                    updateRowNumbers();
                }
                showNotification('Candidate deleted successfully', 'success');
            } else {
                alert('Error deleting candidate: ' + data.error);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error deleting candidate');
        });
    }
}

function updateRowNumbers() {
    const rows = document.querySelectorAll('.candidate-table tbody tr');
    rows.forEach((row, index) => {
        const firstCell = row.querySelector('td:first-child');
        if (firstCell) {
            firstCell.textContent = index + 1;
        }
    });
}

function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 10px 20px;
        border-radius: 5px;
        color: white;
        font-weight: bold;
        z-index: 1000;
        background-color: ${type === 'success' ? '#28a745' : '#dc3545'};
    `;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}
// ---------------------------------------------------------------------------------------
function viewCandidateResponse(candidateId) {
    window.location.href = `/view_candidate_response/${candidateId}`;
}
function viewCandidateReport(candidateId) {
    window.location.href = `/view_candidate_report/${candidateId}`;
}
// Function to initialize filters when the page loads
function initializeFilters() {
    const filterColumns = ['Industry1', 'Industry2', 'Function1', 'Function2', 'Function3', 'Function4', 'Type'];
    filterColumns.forEach(column => {
        const uniqueValues = extractUniqueValues(column);
        populateFilterOptions(column.toLowerCase() + '-filter-list', uniqueValues);
    });
}
function extractUniqueValues(column) {
    const values = new Set();
    const rows = document.querySelectorAll('#fileTableBody tr');
    const headerCells = document.querySelectorAll('#file-manager th');
    let columnIndex = -1;
    for (let i = 0; i < headerCells.length; i++) {
        if (headerCells[i].textContent.trim().startsWith(column)) {
            columnIndex = i;
            break;
        }
    }
    if (columnIndex === -1) return [];
    rows.forEach(row => {
        const cell = row.querySelectorAll('td')[columnIndex];
        if (cell) {
            const value = cell.textContent.trim();
            if (value) values.add(value);
        }
    });
    return Array.from(values).sort();
}
function populateFilterOptions(filterId, values) {
    const filterList = document.getElementById(filterId);
    if (!filterList) return;
    filterList.innerHTML = '';
    const selectAllDiv = document.createElement('div');
    selectAllDiv.className = 'filter-option';
    const selectAllCheckbox = document.createElement('input');
    selectAllCheckbox.type = 'checkbox';
    selectAllCheckbox.checked = true;
    selectAllCheckbox.id = `${filterId}-select-all`;
    selectAllCheckbox.addEventListener('change', function() {
        const isChecked = this.checked;
        const options = filterList.querySelectorAll('.filter-option input[type="checkbox"]');
        options.forEach(option => {
            option.checked = isChecked;
        });
    });
    const selectAllLabel = document.createElement('label');
    selectAllLabel.htmlFor = `${filterId}-select-all`;
    selectAllLabel.textContent = 'Select All';
    selectAllDiv.appendChild(selectAllCheckbox);
    selectAllDiv.appendChild(selectAllLabel);
    filterList.appendChild(selectAllDiv);
    values.forEach(value => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'filter-option';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = value;
        checkbox.checked = true;
        checkbox.id = `${filterId}-${value.replace(/\s+/g, '-')}`;
        const label = document.createElement('label');
        label.htmlFor = checkbox.id;
        label.textContent = value;
        optionDiv.appendChild(checkbox);
        optionDiv.appendChild(label);
        filterList.appendChild(optionDiv);
    });
}
function toggleFilter(filterId) {
    const filter = document.getElementById(filterId);
    if (!filter) return;
    document.querySelectorAll('.filter-dropdown').forEach(dropdown => {
        if (dropdown.id !== filterId && dropdown.style.display === 'block') {
            dropdown.style.display = 'none';
        }
    });
    filter.style.display = filter.style.display === 'block' ? 'none' : 'block';
}
function filterOptions(listId, searchText) {
    const filterList = document.getElementById(listId);
    if (!filterList) return;
    const options = filterList.querySelectorAll('.filter-option');
    const lowercasedSearch = searchText.toLowerCase();
    
    options.forEach(option => {
        const label = option.querySelector('label');
        if (!label) return;
        const text = label.textContent.toLowerCase();
        if (text === 'select all') return;                
        option.style.display = text.includes(lowercasedSearch) ? '' : 'none';
    });
}
function applyFilter(column) {
    const filterId = column.toLowerCase() + '-filter-list';
    const filterList = document.getElementById(filterId);
    if (!filterList) return;
    const checkedOptions = Array.from(filterList.querySelectorAll('.filter-option input[type="checkbox"]:checked'))
        .filter(checkbox => checkbox.id !== `${filterId}-select-all`)
        .map(checkbox => checkbox.value);
    activeFilters[column] = checkedOptions;
    applyAllFilters();
    document.getElementById(column.toLowerCase() + '-filter').style.display = 'none';
}
function clearFilter(column) {
    delete activeFilters[column];
    const filterId = column.toLowerCase() + '-filter-list';
    const filterList = document.getElementById(filterId);
    if (filterList) {
        filterList.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = true;
        });
    }
    applyAllFilters();
    document.getElementById(column.toLowerCase() + '-filter').style.display = 'none';
}
function applyAllFilters() {
    const rows = document.querySelectorAll('#fileTableBody tr');            
    rows.forEach(row => {
        let showRow = true;
        for (const [column, allowedValues] of Object.entries(activeFilters)) {
            const headerCells = document.querySelectorAll('#file-manager th');
            let columnIndex = -1;                    
            for (let i = 0; i < headerCells.length; i++) {
                if (headerCells[i].textContent.trim().startsWith(column)) {
                    columnIndex = i;
                    break;
                }
            }
            if (columnIndex === -1) continue;
            const cell = row.querySelectorAll('td')[columnIndex];
            if (!cell) continue;
            const cellValue = cell.textContent.trim();
            if (!allowedValues.includes(cellValue)) {
                showRow = false;
                break;
            }
        }
        row.style.display = showRow ? '' : 'none';
    });
    updateRowNumbers();
}
function updateRowNumbers() {
    const rows = document.querySelectorAll('#fileTableBody tr:not([style*="display: none"])');
    rows.forEach((row, index) => {
        row.querySelectorAll('td')[0].textContent = index + 1;
    });
}
document.addEventListener('DOMContentLoaded', function() {
    initializeFilters();
    document.addEventListener('click', function(event) {
        if (!event.target.closest('.filter-container')) {
            document.querySelectorAll('.filter-dropdown').forEach(dropdown => {
                dropdown.style.display = 'none';
            });
        }
    });
});