class OfflineRFIDManager {
    constructor() {
        this.storageKey = 'rfid_offline_queue';
        this.isOnline = navigator.onLine;
        this.isSyncing = false;
        this.initEventListeners();
    }

    initEventListeners() {
        window.addEventListener('online', () => { this.isOnline = true; setTimeout(() => this.syncQueue(), 500); });
        window.addEventListener('offline', () => { this.isOnline = false; });
    }

    addToQueue(rfidData) {
        const queue = this.getQueue();
        const record = {
            id: Date.now(),
            rfid_tag: rfidData.rfid_tag,
            passenger_name: rfidData.passenger_name || 'Unknown',
            passenger_id: rfidData.passenger_id || '',
            shuttle_no: rfidData.shuttle_no !== undefined ? rfidData.shuttle_no : null,
            tap_date: new Date().toISOString().split('T')[0],
            tap_time: new Date().toTimeString().split(' ')[0],
            timestamp: Date.now(),
            retries: 0
        };
        if (rfidData.needs_assignment) {
            record.needs_assignment = true;
            record.shuttle_no = null;
        }
        queue.push(record);
        this.saveQueue(queue);
        this.broadcast('rfid_queued', record);
        return record;
    }

    getQueue() {
        try { return JSON.parse(localStorage.getItem(this.storageKey) || '[]'); } catch(e) { return []; }
    }

    saveQueue(queue) {
        try { localStorage.setItem(this.storageKey, JSON.stringify(queue)); } catch(e) {}
    }

    hasQueuedRecords() { return this.getQueue().length > 0; }
    getQueueCount() { return this.getQueue().length; }

    async syncQueue() {
        if (this.isSyncing) return false;
        this.isSyncing = true;
        try {
            const queue = this.getQueue();
            if (queue.length === 0) return false;

            const toSync = queue.filter(r => r.shuttle_no !== null && r.shuttle_no !== undefined);
            if (toSync.length === 0) return false;

            let synced = 0;
            toSync.forEach(rec => {
                const emp = findEmployeeByRfid(rec.rfid_tag) || findEmployeeByAshimaId(rec.rfid_tag);
                if (emp) {
                    addRecord(rec.rfid_tag, emp.name, emp.ashima_id, rec.shuttle_no, rec.tap_date, rec.tap_time);
                } else {
                    addRecord(rec.rfid_tag, rec.passenger_name, rec.passenger_id, rec.shuttle_no, rec.tap_date, rec.tap_time);
                }
                synced++;
            });

            const syncedIds = toSync.map(r => r.id);
            const remaining = queue.filter(r => !syncedIds.includes(r.id));
            this.saveQueue(remaining);

            this.broadcast('offline_sync_complete', {
                synced_count: synced,
                remaining: remaining.length,
                synced_ids: syncedIds
            });
            return true;
        } finally {
            this.isSyncing = false;
        }
    }

    getStats() {
        const queue = this.getQueue();
        return {
            queued: queue.length,
            online: this.isOnline,
            oldestRecord: queue.length > 0 ? new Date(queue[0].timestamp) : null,
            queueItems: queue
        };
    }

    broadcast(event, data) {
        try {
            const bc = new BroadcastChannel('rfid_offline_channel');
            bc.postMessage({ event, data });
            bc.close();
        } catch(e) {}
    }
}

const rfidManager = new OfflineRFIDManager();
try { window.offlineRfidManager = rfidManager; window.rfidManager = rfidManager; } catch(e) {}
