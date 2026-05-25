/**
 * GLOBAL RFID INPUT - Clean Version with Offline Support
 * Adds a global RFID input field that captures scans
 * Supports both online and offline recording
 * 
 * Usage: Include this script in your HTML pages
 * <script src="../js/offline_rfid_manager.js"></script>
 * <script src="../js/rfid_global_clean.js"></script>
 */

document.addEventListener('DOMContentLoaded', function () {
    try {
        // RFID input disabled - scanning now happens in background only
        console.log('✓ Background RFID scanning enabled (input disabled)');
        return;

        // Process RFID scan
        async function processScan(rfidTag) {
            if (!rfidTag || rfidTag.length < 2) return;

            // Visual feedback
            input.style.opacity = '0.5';
            input.disabled = true;

            try {
                // Get dispatcher's shuttle number
                let dispatcherShuttle = 1;
                try {
                    const userResponse = await fetch('../php/get_user_info.php');
                    const userData = await userResponse.json();
                    if (userData.success && userData.shuttle_no) {
                        dispatcherShuttle = userData.shuttle_no;
                    }
                } catch (e) {
                    console.warn('Could not get dispatcher shuttle:', e);
                }

                // Try online first
                if (rfidManager.isOnline) {
                    const response = await fetch('../php/record_rfid_clean.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                        body: `rfid_tag=${encodeURIComponent(rfidTag)}&shuttle_no=${dispatcherShuttle}`
                    });

                    if (response.ok) {
                        const data = await response.json();
                        if (data.success) {
                            showSuccess(input, data.passenger_name || 'Recorded');
                            broadcastScan(data);
                        } else {
                            showError(input, data.message || 'Failed');
                        }
                    } else {
                        // Connection lost mid-request - save offline
                        saveOffline(rfidTag, dispatcherShuttle);
                    }
                } else {
                    // No connection - save offline
                    saveOffline(rfidTag, dispatcherShuttle);
                }
            } catch (error) {
                console.error('Scan error:', error);
                saveOffline(rfidTag, 1);
            } finally {
                input.style.opacity = '1';
                input.disabled = false;
                input.value = '';
                input.focus();
            }
        }

        // Save RFID scan offline
        function saveOffline(rfidTag, shuttleNo) {
            const record = rfidManager.addToQueue({
                rfid_tag: rfidTag,
                passenger_name: 'Pending Sync',
                passenger_id: '',
                shuttle_no: shuttleNo || 1
            });
            
            showOffline(input, `Saved offline (${rfidManager.getQueueCount()} pending)`);
            broadcastOfflineRecord(record);
        }

        // Broadcast scan to other tabs
        function broadcastScan(data) {
            try {
                const bc = new BroadcastChannel('rfid_scan_channel');
                bc.postMessage({
                    type: 'scan',
                    data: data,
                    timestamp: Date.now()
                });
                bc.close();
            } catch (e) {}
        }

        // Broadcast offline record
        function broadcastOfflineRecord(record) {
            try {
                const bc = new BroadcastChannel('rfid_offline_channel');
                bc.postMessage({
                    type: 'offline_record',
                    data: record
                });
                bc.close();
            } catch (e) {}
        }

        // Visual feedback - success
        function showSuccess(elem, message) {
            elem.style.background = '#c8e6c9';
            elem.style.borderColor = '#4caf50';
            input.placeholder = `✓ ${message}`;
            setTimeout(() => {
                elem.style.background = 'rgba(255, 255, 255, 0.95)';
                elem.style.borderColor = '#ddd';
                input.placeholder = 'Scan RFID...';
            }, 1500);
        }

        // Visual feedback - error
        function showError(elem, message) {
            elem.style.background = '#ffcdd2';
            elem.style.borderColor = '#f44336';
            input.placeholder = `✗ ${message}`;
            setTimeout(() => {
                elem.style.background = 'rgba(255, 255, 255, 0.95)';
                elem.style.borderColor = '#ddd';
                input.placeholder = 'Scan RFID...';
            }, 2000);
        }

        // Visual feedback - offline
        function showOffline(elem, message) {
            elem.style.background = '#fff3cd';
            elem.style.borderColor = '#ff9800';
            input.placeholder = `⚠ ${message}`;
            setTimeout(() => {
                elem.style.background = 'rgba(255, 255, 255, 0.95)';
                elem.style.borderColor = '#ddd';
                input.placeholder = 'Scan RFID...';
            }, 1500);
        }

        // Handle Enter key
        input.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const tag = input.value.trim();
                if (tag) {
                    processScan(tag);
                }
            }
        });

        // Optional: Show queue stats on console
        console.log('🚀 RFID Scanner Ready - Type "rfidManager.getStats()" to see status');

    } catch (e) {
        console.error('Failed to initialize RFID input:', e);
    }
});
