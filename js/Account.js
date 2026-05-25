/* Account Management JavaScript */

let userRole = '';
let userId = '';

document.addEventListener('DOMContentLoaded', function() {
    loadUserInfo();
    // Attach form handlers (moved from inline onsubmit)
    const addForm = document.getElementById('addAccountForm');
    if (addForm) addForm.addEventListener('submit', handleAddAccount);
    const updateForm = document.getElementById('updateAccountForm');
    if (updateForm) updateForm.addEventListener('submit', handleUpdateAccount);
    
    // Add event listeners for role selectors to show/hide shuttle field
    const addRoleSelect = document.getElementById('addRole');
    if (addRoleSelect) {
        addRoleSelect.addEventListener('change', function() {
            const shuttleGroup = document.getElementById('shuttleGroupAdd');
            if (this.value === 'Driver') {
                shuttleGroup.style.display = 'block';
                // Auto-fill best available shuttle
                loadAvailableShuttles();
            } else {
                shuttleGroup.style.display = 'none';
            }
        });
    }
    
    const updateRoleSelect = document.getElementById('upRole');
    if (updateRoleSelect) {
        updateRoleSelect.addEventListener('change', function() {
            const shuttleGroup = document.getElementById('shuttleGroupUpdate');
            if (this.value === 'Driver') {
                shuttleGroup.style.display = 'block';
            } else {
                shuttleGroup.style.display = 'none';
                // Clear shuttle field when changing away from Driver role
                const shuttleInput = document.getElementById('upShuttle');
                if (shuttleInput) shuttleInput.value = '';
            }
        });
    }
});

function loadUserInfo() {
    fetch('../php/get_user_info.php')
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('User info:', data);
            if (data.success) {
                userRole = data.role;
                userId = data.user_id;
                localStorage.setItem('userId', data.user_id);
                document.getElementById('currentUserDisplay').textContent = 
                    `${data.username} (${data.role})`;
                
                // Prevent only Drivers from accessing accounts page; Dispatchers have limited access
                if (data.role === 'Driver') {
                    window.location.href = 'dashboard.html';
                }
                
                // Show add button for Super Admin, Admin, and Dispatcher (Dispatcher limited to Driver accounts)
                if (data.role === 'Super Admin' || data.role === 'Admin' || data.role === 'Dispatcher') {
                    document.getElementById('addAccountBtn').style.display = 'inline-block';
                }
                
                // Check role permissions for menu visibility and apply dispatcher UI tweaks
                checkRolePermissions();

                if (data.role === 'Dispatcher') {
                    // Ensure add/update role selectors default to Driver and are disabled
                    const addRole = document.getElementById('addRole');
                    if (addRole) { addRole.value = 'Driver'; addRole.disabled = true; }
                    const upRole = document.getElementById('upRole');
                    if (upRole) { upRole.value = 'Driver'; upRole.disabled = true; }
                }
                // now that user info (and role) is known, load the accounts list
                loadAccounts();
            } else {
                console.error('User info error:', data.message);
                window.location.href = '../index.html';
            }
        })
        .catch(error => {
            console.error('Error loading user info:', error);
            window.location.href = '../index.html';
        });
}

function loadAccounts() {
    fetch('../php/get_accounts.php')
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Accounts data:', data);
            if (data.success) {
                displayAccounts(data.accounts);
            } else {
                showAlert('Error loading accounts: ' + (data.message || 'Unknown error'), 'error');
            }
        })
        .catch(error => {
            console.error('Error loading accounts:', error);
            showAlert('Error loading accounts: ' + error.message, 'error');
        });
}

function displayAccounts(accounts) {
    const tbody = document.getElementById('accountsTableBody');
    
    if (!accounts || accounts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#999;padding:20px;">No accounts found.</td></tr>';
        return;
    }

    let html = '';
    accounts.forEach(account => {
        const createdAt = new Date(account.created_at).toLocaleString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
        
        const shuttleDisplay = account.shuttle_no ? `Shuttle ${account.shuttle_no}` : '-';
        
        let actions = '';
        
        // Super Admin: can update all, delete all except super admin
        if (userRole === 'Super Admin') {
            actions += `<button class="update-btn" data-action="openUpdateModal" data-id="${account.id}" data-username="${escapeHtml(account.username)}" data-role="${escapeHtml(account.role)}" data-shuttle="${account.shuttle_no || ''}">Update</button>`;
            // Cannot delete other super admins or yourself
            if (account.role !== 'Super Admin' && account.id !== getCurrentUserId()) {
                actions += `<a href="#" class="delete-btn" data-action="deleteAccount" data-id="${account.id}">Delete</a>`;
            }
        } 
        // Admin: can update (except cannot change super admin roles), cannot delete
        else if (userRole === 'Admin') {
            actions += `<button class="update-btn" data-action="openUpdateModal" data-id="${account.id}" data-username="${escapeHtml(account.username)}" data-role="${escapeHtml(account.role)}" data-shuttle="${account.shuttle_no || ''}">Update</button>`;
            // No delete button for Admin
        }
        // Dispatcher: only manage Driver accounts (view only drivers)
        else if (userRole === 'Dispatcher') {
            if (account.role === 'Driver') {
                actions += `<button class="update-btn" data-action="openUpdateModal" data-id="${account.id}" data-username="${escapeHtml(account.username)}" data-role="${escapeHtml(account.role)}" data-shuttle="${account.shuttle_no || ''}">Update</button>`;
                if (account.id != getCurrentUserId()) {
                    actions += `<a href="#" class="delete-btn" data-action="deleteAccount" data-id="${account.id}">Delete</a>`;
                }
            }
        }
        
        html += `<tr>
            <td>${account.id}</td>
            <td>${escapeHtml(account.username)}</td>
            <td>${escapeHtml(account.role)}</td>
            <td>${shuttleDisplay}</td>
            <td>${createdAt}</td>
            <td>${actions}</td>
        </tr>`;
    });

    tbody.innerHTML = html;
}

function handleAddAccount(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    
    // role may be disabled in the form for Dispatchers; read from select element if missing in FormData
    const role = formData.get('role') || (document.getElementById('addRole') && document.getElementById('addRole').value) || '';
    if (!role) {
        showAlert('Please select a valid role', 'error');
        return;
    }
    
    if (formData.get('password') !== formData.get('confirm_password')) {
        showAlert('Passwords do not match!', 'error');
        return;
    }

    const data = new URLSearchParams();
    data.append('action', 'add');
    data.append('username', formData.get('username'));
    data.append('role', role);
    data.append('password', formData.get('password'));
    data.append('confirm_password', formData.get('confirm_password'));
    
    // Include shuttle_no if provided (extract number from "Shuttle X" format)
    const shuttleVal = formData.get('shuttle_no') || (document.getElementById('addShuttleNo') && document.getElementById('addShuttleNo').value);
    if (shuttleVal) {
        // Extract number from "Shuttle 4" format
        const shuttleNum = shuttleVal.includes('Shuttle') ? shuttleVal.replace(/\D/g, '') : shuttleVal;
        if (shuttleNum) {
            data.append('shuttle_no', shuttleNum);
        }
    }

    fetch('../php/Account_process.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: data.toString()
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showAlert('Account created successfully!', 'success');
            form.reset();
            closeAddModal();
            loadAccounts();
        } else {
            showAlert(result.message || 'Error creating account', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showAlert('Error creating account', 'error');
    });
}

function handleUpdateAccount(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    
    const data = new URLSearchParams();
    data.append('action', 'update');
    data.append('account_id', formData.get('account_id'));
    data.append('username', formData.get('username'));

    
    // Admin cannot change roles - only Super Admin can
    if (userRole === 'Super Admin') {
        data.append('role', formData.get('role'));
    }
    
    // Include shuttle_no if provided (extract number from "Shuttle X" format)
    const updateShuttleVal = formData.get('shuttle_no') || (document.getElementById('upShuttle') && document.getElementById('upShuttle').value);
    if (updateShuttleVal) {
        // Extract number from "Shuttle 4" format
        const shuttleNum = updateShuttleVal.includes('Shuttle') ? updateShuttleVal.replace(/\D/g, '') : updateShuttleVal;
        if (shuttleNum) {
            data.append('shuttle_no', shuttleNum);
        }
    }
    
    if (formData.get('password')) {
        data.append('password', formData.get('password'));
    }

    fetch('../php/Account_process.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: data.toString()
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showSuccessPopup('Account updated successfully!');
            closeUpdateModal();
            loadAccounts();
        } else {
            showAlert(result.message || 'Error updating account', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showAlert('Error updating account', 'error');
    });
}

function deleteAccount(id) {
    if (!confirm('Are you sure you want to delete this account?')) {
        return;
    }

    fetch('../php/Account_process.php?delete=' + id)
        .then(response => response.json())
        .then(result => {
            if (result.success) {
                showAlert('Account deleted successfully!', 'success');
                loadAccounts();
            } else {
                showAlert(result.message || 'Error deleting account', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showAlert('Error deleting account', 'error');
        });
}

function openAddModal() {
    document.getElementById("addAccountModal").style.display = "flex";
    // Focus the first input field in the modal so user can type
    setTimeout(() => {
        const firstInput = document.querySelector('#addAccountForm input[type="text"]');
        if (firstInput) firstInput.focus();
    }, 100);
    
    // Filter role options based on user role
    const addRole = document.getElementById('addRole');
    if (addRole) {
        const options = addRole.querySelectorAll('option');
        options.forEach(opt => {
            // Hide Super Admin option for Admin users
            if (opt.value === 'Super Admin' && userRole === 'Admin') {
                opt.style.display = 'none';
            } else if (opt.value === 'Super Admin' && userRole !== 'Admin') {
                opt.style.display = 'block';
            }
        });
    }
    
    // Show shuttle selector for Driver role or when user is a Dispatcher
    const shuttleGroup = document.getElementById('shuttleGroupAdd');
    if (shuttleGroup) {
        if (userRole === 'Dispatcher' || (addRole && addRole.value === 'Driver')) {
            shuttleGroup.style.display = 'block';
            // Auto-fill best available shuttle
            loadAvailableShuttles();
        } else {
            shuttleGroup.style.display = 'none';
        }
    }
}

function closeAddModal() {
    document.getElementById("addAccountModal").style.display = "none";
    document.getElementById('addAccountForm').reset();
}
function openUpdateModal(id, username, role, shuttle) {
    document.getElementById("upId").value = id;
    document.getElementById("upUser").value = username;
    document.getElementById("upRole").value = role;
    
    // Populate shuttle select options and set shuttle_no if provided
    const upShuttleEl = document.getElementById('upShuttle');
    if (upShuttleEl) {
        // Start with placeholder option
        upShuttleEl.innerHTML = '<option value="" disabled selected>-- Select Shuttle --</option>';

        // Prefer the available-shuttles API if present
        const preferred = '../php/get_available_shuttles.php';
        fetch(preferred)
            .then(r => r.json())
            .then(d => {
                if (d && d.success) {
                    const maxCandidate = Math.max.apply(null, (d.occupied && d.occupied.length ? d.occupied : [0]).concat(d.available && d.available.length ? d.available : []));
                    const max = Math.max(3, maxCandidate || 3, d.next_suggested || 3);
                    for (let i = 1; i <= max; i++) {
                        const opt = document.createElement('option');
                        opt.value = i;
                        opt.textContent = `Shuttle ${i}`;
                        upShuttleEl.appendChild(opt);
                    }
                } else {
                    throw new Error('no available');
                }
            })
            .catch(() => {
                // Fallback to dashboard data
                fetch('../php/get_dashboard_data.php')
                    .then(r => r.json())
                    .then(d => {
                        let max = 3;
                        if (d && Array.isArray(d.shuttles) && d.shuttles.length) {
                            d.shuttles.forEach(s => { const n = Number(s.shuttle_no||s.no||s); if (n && n > max) max = n; });
                        }
                        for (let i = 1; i <= max; i++) {
                            const opt = document.createElement('option');
                            opt.value = i;
                            opt.textContent = `Shuttle ${i}`;
                            upShuttleEl.appendChild(opt);
                        }
                    })
                    .catch(() => {
                        for (let i = 1; i <= 6; i++) {
                            const opt = document.createElement('option'); opt.value = i; opt.textContent = `Shuttle ${i}`; upShuttleEl.appendChild(opt);
                        }
                    });
            })
            .finally(() => {
                // Ensure selection is set after options are (async). Use small timeout to let options append.
                setTimeout(() => {
                    if (shuttle) {
                        upShuttleEl.value = shuttle;
                    } else {
                        upShuttleEl.value = '';
                        // keep placeholder selected
                        const first = upShuttleEl.querySelector('option[value=""]');
                        if (first) first.selected = true;
                    }
                }, 120);
            });
    }
    
        // Dispatcher cannot change roles
        // Admin cannot change to Super Admin role
        const roleSelect = document.getElementById("upRole");
        if (roleSelect) {
            if (userRole === 'Dispatcher') {
                roleSelect.disabled = true;
            } else if (userRole === 'Admin') {
                // Admin can change roles but not to Super Admin
                roleSelect.disabled = false;
                const options = roleSelect.querySelectorAll('option');
                options.forEach(opt => {
                    if (opt.value === 'Super Admin') {
                        opt.style.display = 'none';
                    } else {
                        opt.style.display = 'block';
                    }
                });
            } else {
                roleSelect.disabled = false;
            }
        }
    
    // Show shuttle selector only for Driver role and enable editing for Super Admin, Admin, Dispatcher
    const shuttleGroup = document.getElementById("shuttleGroupUpdate");
    const shuttleSelect = document.getElementById("upShuttle");
    if (role === 'Driver') {
        shuttleGroup.style.display = 'block';
        if (shuttleSelect) shuttleSelect.disabled = false;
    } else {
        shuttleGroup.style.display = 'none';
    }
    
    document.getElementById("updateAccountModal").style.display = "flex";
    // Focus the first input field in the modal so user can type
    setTimeout(() => {
        const firstInput = document.querySelector('#updateAccountForm input[type="text"]');
        if (firstInput) firstInput.focus();
    }, 100);
}

function closeUpdateModal() {
    document.getElementById("updateAccountModal").style.display = "none";
    document.getElementById('updateAccountForm').reset();
}

function showAlert(message, type) {
    const container = document.getElementById('alertContainer');
    const alertClass = type === 'success' ? 'alert-success' : 'alert-error';
    container.innerHTML = `<div class="alert ${alertClass}">${escapeHtml(message)}</div>`;
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        container.innerHTML = '';
    }, 5000);
}

function showSuccessPopup(message, duration = 1500) {
    // Create green card popup
    const popup = document.createElement('div');
    popup.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #d4edda;
        color: #155724;
        border: 2px solid #28a745;
        border-radius: 8px;
        padding: 30px 50px;
        font-size: 18px;
        font-weight: bold;
        z-index: 10000;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        animation: popupSlideIn 0.3s ease-out;
    `;
    popup.textContent = message;
    document.body.appendChild(popup);
    
    // Add animation style if not already present
    if (!document.getElementById('popupAnimationStyle')) {
        const style = document.createElement('style');
        style.id = 'popupAnimationStyle';
        style.textContent = `
            @keyframes popupSlideIn {
                from {
                    opacity: 0;
                    transform: translate(-50%, -50%) scale(0.8);
                }
                to {
                    opacity: 1;
                    transform: translate(-50%, -50%) scale(1);
                }
            }
            @keyframes popupSlideOut {
                from {
                    opacity: 1;
                    transform: translate(-50%, -50%) scale(1);
                }
                to {
                    opacity: 0;
                    transform: translate(-50%, -50%) scale(0.8);
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Remove popup after duration
    setTimeout(() => {
        popup.style.animation = 'popupSlideOut 0.3s ease-out forwards';
        setTimeout(() => popup.remove(), 300);
    }, duration);
}

function toggleDropdown(id) {
    const menu = document.getElementById(id);
    if (menu) menu.style.display = menu.style.display === "block" ? "none" : "block";
}

function checkRolePermissions() {
    // Drivers should not access the Accounts page directly; Dispatchers are allowed with limits
    if (userRole === 'Driver') {
        window.location.href = 'dashboard.html';
    }
}

function prefillNextShuttleNumber(inputId) {
    // Fetch current shuttles and compute next number
    try {
        fetch('../php/get_dashboard_data.php')
            .then(r => r.json())
            .then(data => {
                let max = 3;
                if (data && Array.isArray(data.shuttles) && data.shuttles.length) {
                    data.shuttles.forEach(s => { if (s.no && Number(s.no) > max) max = Number(s.no); });
                }
                const next = max + 1;
                const input = document.getElementById(inputId);
                if (input) {
                    input.value = `Shuttle ${next}`;
                    input.readOnly = true;
                }
            })
            .catch(() => {
                // Fallback: set to Shuttle 4
                const input = document.getElementById(inputId);
                if (input) { input.value = 'Shuttle 4'; input.readOnly = true; }
            });
    } catch (e) {}
}

function loadAvailableShuttles() {
    // Fetch available shuttle numbers from server and prefill the add modal
    try {
        fetch('../php/get_available_shuttles.php')
            .then(r => r.json())
            .then(data => {
                if (data && data.success) {
                    const next = data.next_suggested || (Array.isArray(data.available) && data.available.length ? data.available[0] : null);
                    const display = document.getElementById('addShuttleDisplay');
                    const hidden = document.getElementById('addShuttleNo');
                    if (next && display && hidden) {
                        display.value = `Shuttle ${next}`;
                        hidden.value = next;
                    }
                } else {
                    // fallback
                    const display = document.getElementById('addShuttleDisplay');
                    const hidden = document.getElementById('addShuttleNo');
                    if (display) display.value = 'Shuttle 4';
                    if (hidden) hidden.value = 4;
                }
            })
            .catch(err => {
                const display = document.getElementById('addShuttleDisplay');
                const hidden = document.getElementById('addShuttleNo');
                if (display) display.value = 'Shuttle 4';
                if (hidden) hidden.value = 4;
            });
    } catch (e) {
        // ignore
    }
}

function toggleUserMenu() {
    const menu = document.getElementById("userMenu");
    if (menu) menu.style.display = menu.style.display === "block" ? "none" : "block";
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

function getCurrentUserId() {
    // Will be set dynamically from user info
    return userId || localStorage.getItem('userId') || '';
}

window.addEventListener("click", function(e) {
    const userBtn = document.querySelector(".user-btn");
    const userMenu = document.getElementById("userMenu");
    if (userBtn && userMenu && !userBtn.contains(e.target) && !userMenu.contains(e.target)) {
        userMenu.style.display = "none";
    }
});
