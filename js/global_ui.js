document.addEventListener('DOMContentLoaded', function() {
    const user = getSession();
    if (user) {
        if (user.role === 'Dispatcher') {
            const el = document.getElementById('employeeSearchMenu');
            if (el) el.style.display = 'none';
        }
        if (user.role === 'Driver') {
            ['accountsMenu', 'shuttleMenu', 'employeeSearchMenu'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.style.display = 'none';
            });
            const dd = document.querySelector('[data-target="shuttleMenu"]');
            if (dd) dd.style.display = 'none';
        }
    }

    document.body.addEventListener('click', function(e) {
        const el = e.target.closest('[data-action]');
        if (!el) return;
        const action = el.getAttribute('data-action');
        if (!action) return;

        switch(action) {
            case 'clearSearch': e.preventDefault(); if (typeof clearSearch === 'function') clearSearch(); break;
            case 'loadEmployees': e.preventDefault(); if (typeof loadEmployees === 'function') { const p = parseInt(el.getAttribute('data-page')||'1',10); loadEmployees(p); } break;
            case 'toggleDropdown': e.preventDefault(); { const t = el.getAttribute('data-target'); const menu = document.getElementById(t); if (menu) menu.style.display = menu.style.display === 'block' ? 'none' : 'block'; } break;
            case 'toggleUserMenu': e.preventDefault(); { const menu = document.getElementById('userMenu'); if (menu) menu.style.display = menu.style.display === 'block' ? 'none' : 'block'; } break;
            case 'confirmLogout':
            case 'logout': e.preventDefault(); if (confirm('Logout?')) { clearSession(); window.location.href = '../index.html'; } break;
            case 'updateDashboard': e.preventDefault(); if (typeof updateDashboard === 'function') updateDashboard(); break;
            case 'applyFilters': e.preventDefault(); if (typeof applyFilters === 'function') applyFilters(); break;
            case 'clearFilters': e.preventDefault(); if (typeof clearFilters === 'function') clearFilters(); break;
            case 'exportExcel': e.preventDefault(); if (typeof exportExcel === 'function') exportExcel(); break;
            case 'openAddModal': e.preventDefault(); if (typeof openAddModal === 'function') openAddModal(); break;
            case 'closeAddModal': e.preventDefault(); if (typeof closeAddModal === 'function') closeAddModal(); break;
            case 'openUpdateModal': e.preventDefault(); { const id = el.getAttribute('data-id'); const username = el.getAttribute('data-username'); const role = el.getAttribute('data-role'); const shuttle = el.getAttribute('data-shuttle'); if (typeof openUpdateModal === 'function') openUpdateModal(id, username, role, shuttle); } break;
            case 'closeUpdateModal': e.preventDefault(); if (typeof closeUpdateModal === 'function') closeUpdateModal(); break;
            case 'deleteAccount': e.preventDefault(); { const id = el.getAttribute('data-id'); if (typeof deleteAccount === 'function') deleteAccount(id); } break;
            default: break;
        }
    });
});
