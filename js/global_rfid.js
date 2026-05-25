class GlobalRFIDScanner {
    constructor() {
        this.input = null;
        this.init();
    }

    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.createHiddenInput());
        } else {
            this.createHiddenInput();
        }
    }

    createHiddenInput() {
        const input = document.createElement('input');
        input.type = 'text';
        input.id = 'globalRfidInput';
        input.autocomplete = 'off';
        input.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;z-index:-9999;';
        document.body.appendChild(input);
        this.input = input;
        input.focus();

        document.addEventListener('click', (e) => {
            try {
                const t = e.target;
                if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || (t.closest && t.closest('[contenteditable]')))) return;
            } catch(err) {}
            input.focus();
        });

        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.processScan(input.value.trim());
                input.value = '';
            }
        });
    }

    async processScan(rfidTag) {
        if (!rfidTag || rfidTag.length < 2) return;

        const user = getSession();
        if (!user) { this.showErrorPopup('Not logged in', 2000); return; }

        let shuttleNo = user.shuttle_no || 1;
        const managementRoles = ['superadmin', 'admin', 'dispatcher'];
        const normalizedRole = (user.role || '').toLowerCase().replace(/\s+/g, '');
        const isManagement = managementRoles.includes(normalizedRole);

        if (isManagement) {
            if (!navigator.onLine) {
                const mgr = window.rfidManager || new OfflineRFIDManager();
                mgr.addToQueue({ rfid_tag: rfidTag, shuttle_no: null, passenger_name: 'Pending Assignment', needs_assignment: true });
                this.showSuccessPopup('Queued for sync', 2000);
                return;
            }
            shuttleNo = await this.promptShuttleSelection();
            if (shuttleNo === null) return;
        }

        const emp = findEmployeeByRfid(rfidTag);
        if (!emp) { this.showErrorPopup('Invalid RFID tag', 2000); return; }

        if (!navigator.onLine) {
            const mgr = window.rfidManager || new OfflineRFIDManager();
            mgr.addToQueue({ rfid_tag: rfidTag, shuttle_no: shuttleNo, passenger_name: emp.name, passenger_id: emp.ashima_id });
            this.showSuccessPopup('Recorded offline', 2000);
            return;
        }

        const today = new Date().toISOString().slice(0, 10);
        const time = new Date().toTimeString().slice(0, 8);
        addRecord(rfidTag, emp.name, emp.ashima_id, shuttleNo, today, time);
        this.broadcastScan({ employee_id: emp.ashima_id, employee_name: emp.name, shuttle_no: shuttleNo });
        this.showSuccessPopup(`Scanned: ${emp.name}`, 1500);

        if (window.updateDashboard) window.updateDashboard();
        if (window.loadRecords) window.loadRecords();
    }

    async promptShuttleSelection() {
        return new Promise((resolve) => {
            const overlay = document.createElement('div');
            overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.7);z-index:99999;display:flex;align-items:center;justify-content:center;';
            const modal = document.createElement('div');
            modal.style.cssText = 'background:white;border-radius:12px;padding:40px;box-shadow:0 8px 30px rgba(0,0,0,0.3);text-align:center;min-width:400px;';
            const title = document.createElement('h2');
            title.style.cssText = 'margin:0 0 30px 0;color:#333;font-size:20px;';
            title.textContent = 'Which shuttle to record this ID in?';
            modal.appendChild(title);

            const sel = document.createElement('select');
            sel.style.cssText = 'width:100%;padding:12px 15px;font-size:16px;border:2px solid #007bff;border-radius:6px;margin-bottom:30px;';
            const def = document.createElement('option');
            def.value = ''; def.textContent = '-- Select a shuttle --'; def.disabled = true; def.selected = true;
            sel.appendChild(def);
            const accounts = loadAccounts();
            const drivers = accounts.filter(a => a.role === 'Driver' && a.shuttle_no);
            const shuttles = [...new Set(drivers.map(a => a.shuttle_no))].sort((a,b) => a-b);
            if (shuttles.length === 0) {
                SHUTTLES.forEach(s => {
                    const opt = document.createElement('option'); opt.value = s.shuttle_no; opt.textContent = `Shuttle ${s.shuttle_no}`;
                    sel.appendChild(opt);
                });
            } else {
                shuttles.forEach(n => {
                    const opt = document.createElement('option'); opt.value = n; opt.textContent = `Shuttle ${n}`;
                    sel.appendChild(opt);
                });
            }
            modal.appendChild(sel);

            const btnContainer = document.createElement('div');
            btnContainer.style.cssText = 'display:flex;gap:10px;justify-content:center;';
            const confirmBtn = document.createElement('button');
            confirmBtn.textContent = 'Confirm';
            confirmBtn.style.cssText = 'padding:12px 40px;font-size:16px;font-weight:bold;border:2px solid #28a745;background:#28a745;color:white;border-radius:6px;cursor:pointer;';
            confirmBtn.onclick = () => {
                if (!sel.value) { alert('Please select a shuttle'); return; }
                overlay.remove(); resolve(parseInt(sel.value));
            };
            btnContainer.appendChild(confirmBtn);
            const cancelBtn = document.createElement('button');
            cancelBtn.textContent = 'Cancel';
            cancelBtn.style.cssText = 'padding:12px 40px;font-size:16px;font-weight:bold;border:2px solid #ccc;background:#f8f9fa;color:#333;border-radius:6px;cursor:pointer;';
            cancelBtn.onclick = () => { overlay.remove(); resolve(null); };
            btnContainer.appendChild(cancelBtn);
            modal.appendChild(btnContainer);
            overlay.appendChild(modal);
            document.body.appendChild(overlay);
        });
    }

    showErrorPopup(message) {
        const popup = document.createElement('div');
        popup.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#f8d7da;color:#721c24;border:2px solid #e74c3c;border-radius:8px;padding:30px 50px;font-size:18px;font-weight:bold;z-index:10000;box-shadow:0 4px 20px rgba(0,0,0,0.3);';
        popup.textContent = message;
        document.body.appendChild(popup);
        setTimeout(() => popup.remove(), 2000);
    }

    showSuccessPopup(message) {
        const popup = document.createElement('div');
        popup.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#d4edda;color:#155724;border:2px solid #28a745;border-radius:8px;padding:30px 50px;font-size:18px;font-weight:bold;z-index:10000;box-shadow:0 4px 20px rgba(0,0,0,0.3);';
        popup.textContent = message;
        document.body.appendChild(popup);
        setTimeout(() => popup.remove(), 1500);
    }

    broadcastScan(data) {
        try {
            const bc = new BroadcastChannel('rfid_scan_channel');
            bc.postMessage({ type: 'scan', data, timestamp: Date.now() });
            bc.close();
        } catch(e) {}
        try { localStorage.setItem('rfidScanned', JSON.stringify({ timestamp: Date.now(), id: data.employee_id, name: data.employee_name })); } catch(e) {}
    }
}

window.rfidScanner = new GlobalRFIDScanner();
