document.addEventListener('DOMContentLoaded', function() {
    try {
        const input = document.createElement('input');
        input.type = 'text';
        input.id = 'globalRfidInput';
        input.autocomplete = 'off';
        input.placeholder = 'Scan RFID...';
        input.style.cssText = 'position:fixed;right:12px;bottom:12px;width:180px;padding:8px 10px;z-index:9999;font-family:monospace;letter-spacing:2px;border:1px solid rgba(0,0,0,0.12);border-radius:6px;background:rgba(255,255,255,0.95);box-shadow:0 6px 18px rgba(0,0,0,0.08);';
        document.body.appendChild(input);
        input.focus();

        document.addEventListener('click', (e) => {
            try {
                const t = e.target;
                const tag = (t.tagName || '').toUpperCase();
                if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t.closest && t.closest('[contenteditable]'))) return;
            } catch(err) {}
            input.focus();
        });

        input.addEventListener('blur', () => {
            setTimeout(() => {
                try {
                    const active = document.activeElement;
                    const activeTag = (active && active.tagName) ? active.tagName.toUpperCase() : '';
                    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;
                } catch(e) {}
                input.focus();
            }, 50);
        });

        async function sendScan(rfidTag) {
            if (!rfidTag) return;

            const user = getSession();
            if (!user) { input.style.background = '#ffe6e6'; setTimeout(() => input.style.background = 'rgba(255,255,255,0.95)', 900); return; }

            const shuttleNo = user.shuttle_no || 1;
            const emp = findEmployeeByRfid(rfidTag);

            if (emp) {
                const today = new Date().toISOString().slice(0, 10);
                const time = new Date().toTimeString().slice(0, 8);
                addRecord(rfidTag, emp.name, emp.ashima_id, shuttleNo, today, time);

                try { localStorage.setItem('rfidScanned', JSON.stringify({ timestamp: Date.now(), id: emp.ashima_id, name: emp.name })); } catch(e) {}
                try { const bc = new BroadcastChannel('rfid_channel'); bc.postMessage({ timestamp: Date.now(), id: emp.ashima_id, name: emp.name }); bc.close(); } catch(e) {}

                input.style.background = '#e6ffed';
                setTimeout(() => input.style.background = 'rgba(255,255,255,0.95)', 800);
            } else {
                input.style.background = '#ffe6e6';
                setTimeout(() => input.style.background = 'rgba(255,255,255,0.95)', 900);
            }
        }

        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const tag = input.value.trim();
                if (tag) sendScan(tag);
                input.value = '';
                input.focus();
            }
        });
    } catch(e) {}
});
