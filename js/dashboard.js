/* Dashboard JavaScript - Frontend Logic */

let lastUpdateTime = Date.now();
let userRole = '';
let lastDashboardUpdate = 0;
let dashboardUpdateInProgress = false;
let currentShuttlePage = 1;
let totalShuttles = 0;
const SHUTTLES_PER_PAGE = 5;

// Pagination for today's records
let currentRecordsPage = 1;
let allTodayRecords = [];
const RECORDS_PER_PAGE = 10;
let lastRecordsHash = null; // Track if records actually changed

document.addEventListener('DOMContentLoaded', function() {
    // Set current date
    const today = new Date();
    document.getElementById('currentDate').textContent = today.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'Asia/Manila'
    });

    // Load user info
    loadUserInfo();
    
    // Initial load
    updateDashboard();
    
    // Auto-refresh every 1 second for real-time updates (aggressive polling)
    setInterval(updateDashboard, 1000);
    
    // Listen for RFID scans via BroadcastChannel
    try {
        const bc = new BroadcastChannel('rfid_scan_channel');
        bc.onmessage = function(evt) {
            if (evt.data.type === 'scan') {
                // Immediate update on RFID scan (don't wait for polling)
                updateDashboard();
                // Notification disabled per user request
            }
        };
    } catch (e) {
        // BroadcastChannel not supported
    }

    // Listen for login/logout events from other tabs
    try {
        const loginBc = new BroadcastChannel('auth_channel');
        loginBc.onmessage = function(evt) {
            if (evt.data.type === 'login') {
                console.log('Login detected on another tab, updating dashboard...');
                updateDashboard();
            } else if (evt.data.type === 'logout') {
                // Only update dashboard if a DIFFERENT user logged out
                const currentUserDisplay = document.getElementById('currentUserDisplay');
                const currentUsername = currentUserDisplay ? currentUserDisplay.textContent.split('(')[0].trim() : '';
                const loggedOutUsername = evt.data.username || '';
                
                if (loggedOutUsername && loggedOutUsername !== currentUsername) {
                    console.log(`User '${loggedOutUsername}' logged out on another tab, updating dashboard...`);
                    updateDashboard();
                } else {
                    console.log('Same user logging out on this tab, no need to update');
                }
            }
        };
    } catch (e) {
        // BroadcastChannel not supported
    }

    // Listen for offline sync completion
    listenForOfflineSync();

    // Attach dot pagination
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('shuttle-dot')) {
            const pageNum = parseInt(e.target.getAttribute('data-page'), 10);
            currentShuttlePage = pageNum;
            updateShuttleCardDisplay();
        }
    });
});

function loadUserInfo() {
    fetch('../php/get_user_info.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                userRole = data.role;
                document.getElementById('currentUserDisplay').textContent = 
                    `${data.username} (${data.role})`;
                
                // Check role permissions for menu visibility
                checkRolePermissions();
            }
        })
        .catch(error => console.error('Error loading user info:', error));
}

function checkRolePermissions() {
    // Driver can only see: Dashboard, Offline Monitor, Records
    // Hide: Accounts, Shuttle menu, Employee Search
    if (userRole === 'Driver') {
        const accountsMenu = document.getElementById('accountsMenu');
        const shuttleMenuContainer = document.querySelector('[data-target="shuttleMenu"]').parentElement;
        const employeeSearchMenu = document.getElementById('employeeSearchMenu');
        
        if (accountsMenu) accountsMenu.style.display = 'none';
        if (shuttleMenuContainer) shuttleMenuContainer.style.display = 'none';
        if (employeeSearchMenu) employeeSearchMenu.style.display = 'none';
    } else if (userRole === 'Dispatcher') {
        // Dispatcher: show most sidebar items but hide Employee Search
        const employeeSearchMenu = document.getElementById('employeeSearchMenu');
        if (employeeSearchMenu) employeeSearchMenu.style.display = 'none';
    }
}

function listenForOfflineSync() {
    try {
        const bc = new BroadcastChannel('rfid_offline_channel');
        bc.onmessage = (event) => {
            if (event.data.event === 'offline_sync_complete') {
                console.log('📡 Offline records synced, refreshing dashboard...');
                updateDashboard();
            }
        };
    } catch (e) {
        console.log('BroadcastChannel not available for offline sync');
    }
}

function updateDashboard() {
    // Prevent overlapping requests - debounce rapid calls
    const now = Date.now();
    if (dashboardUpdateInProgress) {
        return; // Skip if update already in progress
    }
    
    dashboardUpdateInProgress = true;
    
    fetch('../php/get_dashboard_data.php')
        .then(response => response.json())
        .then(data => {
            if (Array.isArray(data.shuttles)) {
                renderShuttleCards(data.shuttles);
            }
            if (data.total !== undefined) {
                animateCountUpdate('totalCount', data.total);
                animateCountUpdate('totalPassengers', data.total);
            }
            if (data.employee_count !== undefined) {
                animateCountUpdate('employeeCount', data.employee_count);
            }
            if (data.recent_records) {
                updateRecentRecords(data.recent_records);
            }
            
            // Update last update time with current time
            const now = new Date();
            const timeString = now.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                second: '2-digit',
                timeZone: 'Asia/Manila'
            });
            document.getElementById('lastUpdate').textContent = timeString;
            lastUpdateTime = Date.now();
            
            const refreshBtn = document.querySelector('.refresh-btn');
            if (refreshBtn) {
                refreshBtn.textContent = '✓ Updated';
                refreshBtn.style.background = '#28a745';
                setTimeout(() => {
                    refreshBtn.textContent = '↻ Refresh';
                    refreshBtn.style.background = '#6c757d';
                }, 1000);
            }
            
            dashboardUpdateInProgress = false;
        })
        .catch(error => {
            console.error('Error updating dashboard:', error);
            const refreshBtn = document.querySelector('.refresh-btn');
            if (refreshBtn) {
                refreshBtn.textContent = '✗ Error';
                refreshBtn.style.background = '#dc3545';
                setTimeout(() => {
                    refreshBtn.textContent = '↻ Refresh';
                    refreshBtn.style.background = '#6c757d';
                }, 1000);
            }
            dashboardUpdateInProgress = false;
        });
}

function updateStatus(shuttleNo, count, driver) {
    const statusElement = document.getElementById(`status${shuttleNo}`);
    if (statusElement) {
        let displayText = count > 0 ? 'ACTIVE' : 'OFFLINE';
        let isActive = false;
        
        // If driver is assigned to this shuttle, show driver name and their online status
        if (driver && driver.username) {
            // Use is_online flag if available (1 = online, 0 = offline, null/undefined = offline)
            isActive = (driver.is_online === 1 || driver.is_online === '1');
            displayText = `${driver.username} (${isActive ? 'ACTIVE' : 'OFFLINE'})`;
        } else {
            // No driver assigned, use passenger count
            isActive = count > 0;
        }
        
        statusElement.textContent = displayText;
        statusElement.className = isActive ? 'status status-active' : 'status status-offline';
    }
}

function renderShuttleCards(shuttles) {
    // Sort: active shuttles first, then by shuttle number
    const sorted = [...shuttles].sort((a, b) => {
        const aActive = a.driver && (a.driver.is_online === 1 || a.driver.is_online === '1') ? 1 : 0;
        const bActive = b.driver && (b.driver.is_online === 1 || b.driver.is_online === '1') ? 1 : 0;
        if (aActive !== bActive) return bActive - aActive; // Active first
        return a.no - b.no; // Then by number
    });

    // Store sorted shuttles and reset to page 1 (but only if not already set)
    if (!window.allShuttles) {
        currentShuttlePage = 1;
    }
    window.allShuttles = sorted;
    totalShuttles = sorted.length;

    // Populate shuttle menu (all shuttles in order)
    const shuttleMenu = document.getElementById('shuttleMenu');
    if (shuttleMenu) {
        shuttleMenu.innerHTML = '';
        sorted.forEach(s => {
            const shuttleNo = s.no || s.shuttle_no;
            const n = parseInt(shuttleNo, 10);
            if (n >= 10 && n <= 20) return; // safety: do not add 10-20
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = `../php/shuttle.php?id=${shuttleNo}`;
            a.textContent = `Shuttle ${shuttleNo}`;
            li.appendChild(a);
            shuttleMenu.appendChild(li);
        });
    }

    // Display paginated cards
    updateShuttleCardDisplay();
}

function updateShuttleCardDisplay() {
    if (!window.allShuttles) return;

    const container = document.getElementById('cardsContainer');
    if (!container) return;

    // Calculate pagination
    const startIdx = (currentShuttlePage - 1) * SHUTTLES_PER_PAGE;
    const endIdx = startIdx + SHUTTLES_PER_PAGE;
    const paginatedShuttles = window.allShuttles.slice(startIdx, endIdx);
    const maxPage = Math.ceil(totalShuttles / SHUTTLES_PER_PAGE);

    // Clear and render current page cards
    container.innerHTML = '';
    paginatedShuttles.forEach(s => {
        const card = document.createElement('div');
        card.className = 'card';
        card.setAttribute('data-shuttle', s.no);
        card.innerHTML = `
            <div class="card-header"><h4>Shuttle ${s.no}</h4></div>
            <div class="card-body">
                <div class="card-row">
                    <div class="card-column">
                        <div class="card-label">PASSENGER</div>
                        <div class="card-value" id="bus${s.no}Count">${s.count}</div>
                    </div>
                    <div class="card-column">
                        <div class="card-label">STATUS</div>
                        <div class="status status-offline" id="status${s.no}">OFFLINE</div>
                    </div>
                </div>
            </div>`;
        container.appendChild(card);

        // Update status if driver info available
        if (s.driver) {
            updateStatus(s.no, s.count, s.driver);
        } else {
            updateStatus(s.no, s.count, null);
        }
    });

    // Update dot pagination controls
    const dotsDiv = document.getElementById('shuttleDotsPagination');
    if (totalShuttles > SHUTTLES_PER_PAGE) {
        dotsDiv.style.display = 'flex';
        dotsDiv.innerHTML = '';
        for (let i = 1; i <= maxPage; i++) {
            const dot = document.createElement('button');
            dot.className = 'shuttle-dot';
            dot.setAttribute('data-page', i);
            dot.style.cssText = `
                width: 12px;
                height: 12px;
                border-radius: 50%;
                border: none;
                cursor: pointer;
                background: ${i === currentShuttlePage ? '#0066cc' : '#ccc'};
                transition: background 0.3s;
                padding: 0;
            `;
            dot.addEventListener('mouseenter', function() {
                if (i !== currentShuttlePage) this.style.background = '#999';
            });
            dot.addEventListener('mouseleave', function() {
                this.style.background = i === currentShuttlePage ? '#0066cc' : '#ccc';
            });
            dotsDiv.appendChild(dot);
        }
    } else {
        dotsDiv.style.display = 'none';
    }
}

function showRFIDNotification(scanData) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 9999;
        max-width: 350px;
        word-wrap: break-word;
        animation: slideIn 0.3s ease-out;
        font-family: Arial, sans-serif;
    `;
    
    const scannedBy = scanData.scannedBy || {};
    const userName = scannedBy.username || 'Unknown';
    const shuttleNo = scannedBy.shuttle_no || '?';
    const employeeName = scanData.data?.employee_name || 'Unknown Employee';
    const employeeId = scanData.data?.employee_id || '?';
    const time = new Date(scanData.timestamp).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit',
        timeZone: 'Asia/Manila'
    });
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out forwards';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

function animateCountUpdate(elementId, newValue) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const oldValue = parseInt(element.textContent) || 0;
    
    // Update the text
    element.textContent = newValue;
    
    // Add animation if value changed
    if (oldValue !== newValue) {
        element.style.transition = 'none';
        element.style.transform = 'scale(1.2)';
        element.style.color = '#27ae60';
        
        setTimeout(() => {
            element.style.transition = 'all 0.5s ease-out';
            element.style.transform = 'scale(1)';
            element.style.color = '';
        }, 50);
    }
}

function updateRecentRecords(records) {
    const newRecords = records || [];
    
    // Create a hash of the new records to compare
    const newHash = JSON.stringify(newRecords);
    
    // If records haven't changed at all, don't update
    if (lastRecordsHash === newHash) {
        return;
    }
    
    // Records changed, so update
    lastRecordsHash = newHash;
    allTodayRecords = newRecords;
    
    // Ensure current page is still valid
    if (allTodayRecords.length === 0) {
        currentRecordsPage = 1;
    } else {
        const totalPages = Math.ceil(allTodayRecords.length / RECORDS_PER_PAGE);
        if (currentRecordsPage > totalPages) {
            currentRecordsPage = totalPages;
        }
    }
    
    displayPaginatedRecords();
    updateRecordsPagination();
}

function displayPaginatedRecords() {
    const tbody = document.getElementById('todayPassengerTable');
    if (!tbody) return;
    
    if (!allTodayRecords || allTodayRecords.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#999;padding:20px;">No records for today.</td></tr>';
        return;
    }

    // Calculate pagination
    const startIdx = (currentRecordsPage - 1) * RECORDS_PER_PAGE;
    const endIdx = startIdx + RECORDS_PER_PAGE;
    const paginatedRecords = allTodayRecords.slice(startIdx, endIdx);

    let html = '';
    paginatedRecords.forEach(record => {
        // Use record date and time and format in Manila timezone
        const dt = new Date((record.date || new Date().toISOString().slice(0,10)) + 'T' + (record.time || '00:00:00'));
        const date = dt.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Manila' });
        const time = dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Manila' });
        html += `<tr><td>${date}</td><td>${time}</td><td>Shuttle ${record.shuttle_no || ''}</td><td>${record.employee_id || ''}</td><td>${record.employee_name || 'Unknown'}</td></tr>`;
    });
    tbody.innerHTML = html;
}

function updateRecordsPagination() {
    const paginationDiv = document.getElementById('recordsPagination');
    if (!paginationDiv) return;
    
    const totalPages = Math.ceil(allTodayRecords.length / RECORDS_PER_PAGE);
    
    if (totalPages <= 1) {
        paginationDiv.style.display = 'none';
        return;
    }
    
    paginationDiv.style.display = 'flex';
    paginationDiv.innerHTML = '';
    
    // Previous button
    const prevBtn = document.createElement('button');
    prevBtn.textContent = '← Previous';
    prevBtn.style.cssText = `
        padding: 8px 12px;
        margin: 0 4px;
        border: 1px solid #ddd;
        background: ${currentRecordsPage > 1 ? '#fff' : '#f5f5f5'};
        cursor: ${currentRecordsPage > 1 ? 'pointer' : 'not-allowed'};
        border-radius: 4px;
        font-size: 12px;
        color: ${currentRecordsPage > 1 ? '#333' : '#999'};
    `;
    prevBtn.disabled = currentRecordsPage <= 1;
    prevBtn.addEventListener('click', () => {
        if (currentRecordsPage > 1) {
            currentRecordsPage--;
            displayPaginatedRecords();
            updateRecordsPagination();
        }
    });
    paginationDiv.appendChild(prevBtn);
    
    // Page numbers
    const startPage = Math.max(1, currentRecordsPage - 2);
    const endPage = Math.min(totalPages, currentRecordsPage + 2);
    
    if (startPage > 1) {
        const firstBtn = document.createElement('button');
        firstBtn.textContent = '1';
        firstBtn.style.cssText = `
            padding: 8px 10px;
            margin: 0 2px;
            border: 1px solid #ddd;
            background: #fff;
            cursor: pointer;
            border-radius: 4px;
            font-size: 12px;
        `;
        firstBtn.addEventListener('click', () => {
            currentRecordsPage = 1;
            displayPaginatedRecords();
            updateRecordsPagination();
        });
        paginationDiv.appendChild(firstBtn);
        
        if (startPage > 2) {
            const dots = document.createElement('span');
            dots.textContent = '...';
            dots.style.cssText = 'margin: 0 4px; align-self: center;';
            paginationDiv.appendChild(dots);
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.textContent = i;
        pageBtn.style.cssText = `
            padding: 8px 10px;
            margin: 0 2px;
            border: 1px solid ${i === currentRecordsPage ? '#0066cc' : '#ddd'};
            background: ${i === currentRecordsPage ? '#0066cc' : '#fff'};
            color: ${i === currentRecordsPage ? '#fff' : '#333'};
            cursor: pointer;
            border-radius: 4px;
            font-size: 12px;
            font-weight: ${i === currentRecordsPage ? 'bold' : 'normal'};
        `;
        pageBtn.addEventListener('click', () => {
            currentRecordsPage = i;
            displayPaginatedRecords();
            updateRecordsPagination();
        });
        paginationDiv.appendChild(pageBtn);
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            const dots = document.createElement('span');
            dots.textContent = '...';
            dots.style.cssText = 'margin: 0 4px; align-self: center;';
            paginationDiv.appendChild(dots);
        }
        
        const lastBtn = document.createElement('button');
        lastBtn.textContent = totalPages;
        lastBtn.style.cssText = `
            padding: 8px 10px;
            margin: 0 2px;
            border: 1px solid #ddd;
            background: #fff;
            cursor: pointer;
            border-radius: 4px;
            font-size: 12px;
        `;
        lastBtn.addEventListener('click', () => {
            currentRecordsPage = totalPages;
            displayPaginatedRecords();
            updateRecordsPagination();
        });
        paginationDiv.appendChild(lastBtn);
    }
    
    // Next button
    const nextBtn = document.createElement('button');
    nextBtn.textContent = 'Next →';
    nextBtn.style.cssText = `
        padding: 8px 12px;
        margin: 0 4px;
        border: 1px solid #ddd;
        background: ${currentRecordsPage < totalPages ? '#fff' : '#f5f5f5'};
        cursor: ${currentRecordsPage < totalPages ? 'pointer' : 'not-allowed'};
        border-radius: 4px;
        font-size: 12px;
        color: ${currentRecordsPage < totalPages ? '#333' : '#999'};
    `;
    nextBtn.disabled = currentRecordsPage >= totalPages;
    nextBtn.addEventListener('click', () => {
        if (currentRecordsPage < totalPages) {
            currentRecordsPage++;
            displayPaginatedRecords();
            updateRecordsPagination();
        }
    });
    paginationDiv.appendChild(nextBtn);
}

function searchEmployee(query) {
    if (query.length < 2) {
        document.getElementById('searchResults').innerHTML = '';
        return;
    }
    fetch('../php/search_employee.php?q=' + encodeURIComponent(query))
        .then(response => response.json())
        .then(data => {
            const resultsDiv = document.getElementById('searchResults');
            if (data.length === 0) {
                resultsDiv.innerHTML = '<div style="color: #666; padding: 10px;">No employees found</div>';
                return;
            }
            let html = '';
            data.forEach(emp => {
                html += `<div style="padding: 8px; border-bottom: 1px solid #eee;"><strong>${emp.ashima_id}</strong> - ${emp.name}<br><small style="color: #666;">RFID: ${emp.rfid_tag || 'Not set'}</small></div>`;
            });
            resultsDiv.innerHTML = html;
        });
}

// RFID SCANNER FUNCTIONALITY

function toggleDropdown(id) {
    const menu = document.getElementById(id);
    if (menu) menu.style.display = menu.style.display === "block" ? "none" : "block";
}

function toggleUserMenu() {
    const menu = document.getElementById("userMenu");
    if (menu) menu.style.display = menu.style.display === "block" ? "none" : "block";
}

window.addEventListener("click", function(e) {
    const userBtn = document.querySelector(".user-btn");
    const userMenu = document.getElementById("userMenu");
    if (userBtn && userMenu && !userBtn.contains(e.target) && !userMenu.contains(e.target)) {
        userMenu.style.display = "none";
    }
});
