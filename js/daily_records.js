/* Daily Records JavaScript - Frontend Logic */

let userRole = '';
let allRecords = [];
let currentPage = 1;
const RECORDS_PER_PAGE = 10;

document.addEventListener('DOMContentLoaded', function() {
    loadUserInfo();
    initializeDateInputs();
    populateShuttleFilter();
    loadRecords();
    
    // Auto-refresh every 3 seconds for real-time updates
    setInterval(loadRecords, 3000);
    
    // Listen for RFID scans via BroadcastChannel
    try {
        const bc = new BroadcastChannel('rfid_scan_channel');
        bc.onmessage = function(evt) {
            if (evt.data.type === 'scan') {
                loadRecords();
            }
        };
    } catch (e) {
        // BroadcastChannel not supported
    }

    // Listen for offline sync completion
    listenForOfflineSync();
    
    // Listen for account changes to refresh shuttle list
    try {
        const bc = new BroadcastChannel('shuttle_update');
        bc.onmessage = (event) => {
            if (event.data === 'shuttle_update') {
                populateShuttleFilter();
            }
        };
    } catch (e) {
        console.log('BroadcastChannel not available');
    }
});

function loadUserInfo() {
    fetch('../php/get_user_info.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                userRole = data.role;
                document.getElementById('currentUserDisplay').textContent = 
                    `${data.username} (${data.role})`;
                
                // Show export button for Admin and Super Admin
                if (data.role === 'Super Admin' || data.role === 'Admin') {
                    document.getElementById('exportBtn').style.display = 'inline-block';
                }
                
                // Check role permissions for menu visibility
                checkRolePermissions();
            } else {
                window.location.href = '../index.html';
            }
        })
        .catch(error => {
            console.error('Error loading user info:', error);
            window.location.href = '../index.html';
        });
}


function checkRolePermissions() {
    // Driver can only see: Dashboard, Offline Monitor, Records
    // Hide: Accounts, Shuttle, Employee Search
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
                console.log('📡 Offline records synced, refreshing records page...');
                loadRecords();
            }
        };
    } catch (e) {
        console.log('BroadcastChannel not available for offline sync');
    }
}

function initializeDateInputs() {
    // Set default date range (last 30 days to today)
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    document.getElementById('toDate').valueAsDate = today;
    document.getElementById('fromDate').valueAsDate = thirtyDaysAgo;
}

function populateShuttleFilter() {
    // Fetch available shuttles from a simple endpoint
    fetch('../php/get_dashboard_data.php')
        .then(response => response.json())
        .then(data => {
            const shuttleSelect = document.getElementById('shuttleFilter');
            if (!shuttleSelect) {
                console.log('Shuttle filter element not found');
                return;
            }
            
            // Determine max shuttle from records and accounts
            let maxShuttle = 0;
            
            // Try to get shuttles from various data sources
            if (data.shuttles && Array.isArray(data.shuttles)) {
                data.shuttles.forEach(s => {
                    const num = parseInt(s.shuttle_no, 10);
                    if (num > maxShuttle) maxShuttle = num;
                });
            }
            
            // If no shuttles found, fetch from a direct API
            if (maxShuttle === 0) {
                fetch('../php/get_shuttles.php')
                    .then(r => r.json())
                    .then(d => {
                        if (d.shuttles && Array.isArray(d.shuttles)) {
                            populateOptions(shuttleSelect, d.shuttles);
                        } else {
                            // Fallback: use hardcoded range 1-6
                            populateOptions(shuttleSelect, Array.from({length: 6}, (_, i) => ({shuttle_no: i + 1})));
                        }
                    })
                    .catch(err => {
                        console.log('Could not fetch shuttles, using defaults:', err);
                        populateOptions(shuttleSelect, Array.from({length: 6}, (_, i) => ({shuttle_no: i + 1})));
                    });
            } else {
                const shuttles = Array.from({length: maxShuttle}, (_, i) => ({shuttle_no: i + 1}));
                populateOptions(shuttleSelect, shuttles);
            }
        })
        .catch(error => {
            console.error('Error in populateShuttleFilter:', error);
            // Fallback: populate with default shuttles 1-6
            const shuttleSelect = document.getElementById('shuttleFilter');
            if (shuttleSelect) {
                populateOptions(shuttleSelect, Array.from({length: 6}, (_, i) => ({shuttle_no: i + 1})));
            }
        });
}

function populateOptions(selectElement, shuttles) {
    const currentValue = selectElement.value;
    
    // Keep "All Shuttles" option, remove others
    while (selectElement.options.length > 1) {
        selectElement.remove(1);
    }
    
    // Extract unique shuttle numbers and sort
    const shuttleNums = [...new Set(shuttles.map(s => parseInt(s.shuttle_no, 10)))].sort((a, b) => a - b);
    
    // Add options
    shuttleNums.forEach(num => {
        const option = document.createElement('option');
        option.value = num;
        option.textContent = `Shuttle ${num}`;
        selectElement.appendChild(option);
    });
    
    // Restore selection
    selectElement.value = currentValue;
}

function loadRecords(fromDate = null, toDate = null, shuttleNo = null) {
    // Use provided dates or get from inputs
    if (!fromDate) {
        fromDate = document.getElementById('fromDate').value;
    }
    if (!toDate) {
        toDate = document.getElementById('toDate').value;
    }
    if (!shuttleNo) {
        shuttleNo = document.getElementById('shuttleFilter').value;
    }

    let url = '../php/get_records.php';
    const params = new URLSearchParams();
    
    if (fromDate) params.append('fromDate', fromDate);
    if (toDate) params.append('toDate', toDate);
    if (shuttleNo) params.append('shuttleNo', shuttleNo);
    
    if (params.toString()) {
        url += '?' + params.toString();
    }

    fetch(url)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                allRecords = data.records || [];
                // Only reset page to 1 on initial load; preserve page on auto-refresh
                if (currentPage === 0) {
                    currentPage = 1;
                }
                displayPaginatedRecords();
                document.getElementById('totalRecords').textContent = data.total || 0;
            } else {
                showError('Error loading records');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showError('Error loading records');
        });
}

function displayPaginatedRecords() {
    const tbody = document.getElementById('recordsBody');
    
    if (!allRecords || allRecords.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#999;padding:20px;">No records found in the selected date range.</td></tr>';
        updatePagination();
        return;
    }

    // Calculate pagination
    const startIdx = (currentPage - 1) * RECORDS_PER_PAGE;
    const endIdx = startIdx + RECORDS_PER_PAGE;
    const paginatedRecords = allRecords.slice(startIdx, endIdx);

    let html = '';
    paginatedRecords.forEach(record => {
        // Build a Date object from record date+time and format using Manila timezone
        const dt = new Date(record.date + 'T' + (record.time || '00:00:00'));
        const date = dt.toLocaleDateString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric',
            timeZone: 'Asia/Manila'
        });

        const time = dt.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
            timeZone: 'Asia/Manila'
        });

        html += `<tr>
            <td>${escapeHtml(date)}</td>
            <td>${escapeHtml(time)}</td>
            <td>Shuttle ${escapeHtml(record.shuttle_no)}</td>
            <td>${escapeHtml(record.employee_id)}</td>
            <td>${escapeHtml(record.employee_name || 'Unknown')}</td>
        </tr>`;
    });

    tbody.innerHTML = html;
    updatePagination();
}

function updatePagination() {
    const totalPages = Math.ceil(allRecords.length / RECORDS_PER_PAGE);
    const pageContainer = document.getElementById('pageNumbersContainer');
    
    if (!pageContainer) return;
    
    pageContainer.innerHTML = '';
    
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;
    prevBtn.classList.toggle('disabled', prevBtn.disabled);
    nextBtn.classList.toggle('disabled', nextBtn.disabled);
    // Ensure First button exists
    let firstBtn = document.getElementById('firstPageBtn');
    if (!firstBtn) {
        firstBtn = document.createElement('button');
        firstBtn.id = 'firstPageBtn';
        firstBtn.textContent = '« First';
        firstBtn.className = 'page-btn page-btn--edge';
        firstBtn.addEventListener('click', () => { if (currentPage !== 1) { currentPage = 1; displayPaginatedRecords(); } });
        // Insert First before Prev for correct ordering: First, Prev, PageNumbers, Next, Last
        pageContainer.parentElement.insertBefore(firstBtn, prevBtn);
    }

    // Show sliding window of up to 5 pages
    let startPage = 1;
    let endPage = Math.min(5, totalPages);
    if (currentPage > 3) {
        startPage = Math.max(1, currentPage - 2);
        endPage = Math.min(totalPages, startPage + 4);
    }

    // no ellipsis by design

    for (let i = startPage; i <= endPage; i++) {
        const btn = document.createElement('button');
        btn.textContent = i;
        btn.className = 'page-btn' + (i === currentPage ? ' active' : '');
        btn.addEventListener('click', function() { currentPage = i; displayPaginatedRecords(); });
        pageContainer.appendChild(btn);
    }

    // no ellipsis by design

    // Ensure Last button exists
    let lastBtn = document.getElementById('lastPageBtn');
    if (!lastBtn) {
        lastBtn = document.createElement('button');
        lastBtn.id = 'lastPageBtn';
        lastBtn.textContent = 'Last »';
        lastBtn.className = 'page-btn page-btn--edge';
        lastBtn.addEventListener('click', () => { const tp = Math.max(1, Math.ceil(allRecords.length / RECORDS_PER_PAGE)); if (currentPage !== tp) { currentPage = tp; displayPaginatedRecords(); } });
        // Append after Next button so ordering is: First, Prev, PageNumbers, Next, Last
        pageContainer.parentElement.appendChild(lastBtn);
    }

    // Prev/Next are handled by the delegated document click handler to avoid duplicate bindings
}

function displayRecords(records) {
    const tbody = document.getElementById('recordsBody');
    
    if (!records || records.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#999;padding:20px;">No records found in the selected date range.</td></tr>';
        return;
    }

    let html = '';
    records.forEach(record => {
        // Build a Date object from record date+time and format using Manila timezone
        const dt = new Date(record.date + 'T' + (record.time || '00:00:00'));
        const date = dt.toLocaleDateString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric',
            timeZone: 'Asia/Manila'
        });

        const time = dt.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
            timeZone: 'Asia/Manila'
        });

        html += `<tr>
            <td>${escapeHtml(date)}</td>
            <td>${escapeHtml(time)}</td>
            <td>Shuttle ${escapeHtml(record.shuttle_no)}</td>
            <td>${escapeHtml(record.employee_id)}</td>
            <td>${escapeHtml(record.employee_name || 'Unknown')}</td>
        </tr>`;
    });

    tbody.innerHTML = html;
}

function applyFilters() {
    const fromDate = document.getElementById('fromDate').value;
    const toDate = document.getElementById('toDate').value;
    const shuttleNo = document.getElementById('shuttleFilter').value;
    
    if (!fromDate || !toDate) {
        alert('Please select both from and to dates');
        return;
    }

    currentPage = 1;
    loadRecords(fromDate, toDate, shuttleNo);
}

function clearFilters() {
    initializeDateInputs();
    currentPage = 1;
    loadRecords();
}

function exportExcel() {
    const table = document.getElementById('dailyRecordsTable');
    const wb = XLSX.utils.table_to_book(table, { sheet: "Shuttle Logs" });
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });
    XLSX.writeFile(wb, `shuttle_logs_${today}.xlsx`);
}

function showError(message) {
    const tbody = document.getElementById('recordsBody');
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#e74c3c;padding:20px;">${escapeHtml(message)}</td></tr>`;
}

function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return String(text).replace(/[&<>"']/g, m => map[m]);
}

function toggleDropdown(id) {
    const menu = document.getElementById(id);
    if (menu) menu.style.display = menu.style.display === "block" ? "none" : "block";
}


function toggleUserMenu() {
    const menu = document.getElementById("userMenu");
    if (menu) menu.style.display = menu.style.display === "block" ? "none" : "block";
}

// Pagination button handlers
document.addEventListener('click', function(e) {
    if (e.target.id === 'prevPageBtn' && !e.target.disabled) {
        if (currentPage > 1) {
            currentPage--;
            displayPaginatedRecords();
        }
    } else if (e.target.id === 'nextPageBtn' && !e.target.disabled) {
        const totalPages = Math.ceil(allRecords.length / RECORDS_PER_PAGE);
        if (currentPage < totalPages) {
            currentPage++;
            displayPaginatedRecords();
        }
    }
});

window.addEventListener("click", function(e) {
    const userBtn = document.querySelector(".user-btn");
    const userMenu = document.getElementById("userMenu");
    if (userBtn && userMenu && !userBtn.contains(e.target) && !userMenu.contains(e.target)) {
        userMenu.style.display = "none";
    }
});
