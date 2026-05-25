const ACCOUNTS = [
    {id:1, username:'superadmin', password:'password123', role:'Super Admin', created_at:'2026-02-04 17:04:25', shuttle_no:null},
    {id:2, username:'dispatcher', password:'password123', role:'Dispatcher', created_at:'2026-02-04 17:32:15', shuttle_no:null},
    {id:3, username:'admin', password:'password123', role:'Admin', created_at:'2026-02-04 17:46:09', shuttle_no:null},
    {id:9, username:'landero', password:'password123', role:'Driver', created_at:'2026-02-09 15:20:54', shuttle_no:3},
    {id:10, username:'bognot', password:'password123', role:'Driver', created_at:'2026-02-09 15:20:54', shuttle_no:2},
    {id:11, username:'kurt', password:'password123', role:'Driver', created_at:'2026-02-09 15:28:51', shuttle_no:1},
    {id:12, username:'asd', password:'password123', role:'Driver', created_at:'2026-02-10 12:36:45', shuttle_no:4},
    {id:13, username:'qwe', password:'password123', role:'Driver', created_at:'2026-02-10 12:40:17', shuttle_no:5},
    {id:14, username:'qwerty', password:'password123', role:'Driver', created_at:'2026-02-10 12:44:44', shuttle_no:6},
    {id:16, username:'kenneth', password:'password123', role:'Driver', created_at:'2026-02-10 13:42:48', shuttle_no:7},
    {id:17, username:'taruc', password:'password123', role:'Driver', created_at:'2026-02-10 13:48:32', shuttle_no:8},
];

const DEPARTMENTS = {
    1:'MCI-REAL TIME ANALYST', 2:'SAVE TEAM', 3:'MANAGEMENT', 4:'DARWIN CX',
    5:'IT DEPARTMENT', 7:'MCI-BPOAAS CUSTCARE', 8:'SAFETY SERVICES COMPANY', 9:'FACILITY & MAINTENANCE DEPARTMENT',
    10:'MCI-VALOR ADMIN', 11:'MCI-CHIPOTLE', 12:'MCI-BROOKS BROTHERS', 13:'ADMIN-MEDICAL',
    14:'DIGITAL MEDIA SOLUTIONS', 15:'MCI-BPOAAS IBTM', 16:'CLEAR INSIGHTS', 17:'MCI-RPO',
    19:'HALE GROVES PITTMAN YARDEN', 20:'WARE TEAM', 21:'NATIONAL FLOOD SERVICES', 22:'GLC-WBI VOICE',
    23:'MCI-MYSTERY SHOPPER', 24:'FINANCE DEPARTMENT', 26:'HR DEPARTMENT', 27:'KUTLER TAX',
    28:'MCI-SQL', 29:'OCX CXOPS', 31:'MCI-VALOR COLLECTIONS', 32:'MCI CLARUS CLERICAL',
    33:'MCI-EDDIE BAUER', 35:'MCI-GRAVIS', 36:'HFMED', 37:'MCI-IT HELP',
    38:'RECRUITMENT', 39:'ADHERE', 40:'SECURITY DEPARTMENT', 41:'SHUTTLE SERVICE',
    42:'MCI-MARKETFORCE DAIRY QUEEN', 43:'MCI-SHARED', 44:'MCI-FINANCE', 45:'MCI-ACCOUNTING',
    46:'MCI-ROOF MARKETPLACE-DVO', 47:'MCI CLARUS CLERICAL', 48:'MCI-UNITED UNIFORM', 49:'VICI',
    50:'BPOAAS', 51:'OPERATIONS', 52:'VALOR COLLECTIONAGENT', 53:'MCI - VALOR 3PC',
    54:'LEARNING & DEVELOPMENT DEPARTMENT', 55:'IBTM', 58:'PRRS - COLLECTION', 59:'DAIRY QUEEN',
    60:'REGENCY FURNITURE', 61:'ACCOUNTING DEPARTMENT', 62:'TRUE RELIGION',
};

const POSITIONS = {
    1:{id:1,name:'CAMPAIGN MANAGER ASSISTANT',is_leader:false}, 2:{id:2,name:'QA ANALYST',is_leader:false},
    3:{id:3,name:'TEAM LEADER',is_leader:true}, 6:{id:6,name:'SR. PROGRAMMER',is_leader:false},
    7:{id:7,name:'ADMIN-SECURITY',is_leader:false}, 9:{id:9,name:'VIRTUAL ASSISTANT',is_leader:false},
    10:{id:10,name:'OJR TEAM LEADER',is_leader:true}, 11:{id:11,name:'MAINTENANCE',is_leader:false},
    12:{id:12,name:'OJR HEAD TRAINING MANAGER',is_leader:false}, 13:{id:13,name:'IT SUPERVISOR',is_leader:true},
    14:{id:14,name:'OPERATIONS MANAGER',is_leader:false}, 15:{id:15,name:'COMPANY DOCTOR',is_leader:false},
    16:{id:16,name:'QA VERIFIER',is_leader:false}, 17:{id:17,name:'VALOR REPORTS ANALYST',is_leader:false},
    19:{id:19,name:'JRI QUALITY ASSURANCE',is_leader:false}, 20:{id:20,name:'TRAINING MANAGER',is_leader:false},
    21:{id:21,name:'QA MANAGER',is_leader:true}, 22:{id:22,name:'WORK FORCE ANALYST',is_leader:false},
    24:{id:24,name:'ACCOUNTING AND FINANCE OFFICER',is_leader:false}, 25:{id:25,name:'CHIEF FINANCIAL OFFICER',is_leader:false},
    26:{id:26,name:'ACCOUNTS RECEIVABLE',is_leader:false}, 27:{id:27,name:'CHIEF EXECUTIVE OFFICER',is_leader:true},
    28:{id:28,name:'ADMIN AND FINANCE STAFF',is_leader:false}, 29:{id:29,name:'HR & ADMIN OFFICER',is_leader:false},
    30:{id:30,name:'KTR SPECIALIST',is_leader:false}, 31:{id:31,name:'BILLING AND COLLECTION OFFICER',is_leader:false},
    32:{id:32,name:'PROGRAMMER',is_leader:false}, 33:{id:33,name:'SOFTWARE AUTOMATION ENGINEER',is_leader:false},
    34:{id:34,name:'SENIOR TEAM LEADER',is_leader:true}, 35:{id:35,name:'TRAINER',is_leader:false},
    36:{id:36,name:'IT MANAGER',is_leader:true}, 37:{id:37,name:'HR & ADMIN ASSISTANT',is_leader:false},
    38:{id:38,name:'VALOR ADMIN',is_leader:false}, 39:{id:39,name:'SENIOR OPERATIONS MANAGER',is_leader:true},
    40:{id:40,name:'OJR QA',is_leader:false}, 41:{id:41,name:'OJR ACCOUNT MANAGER',is_leader:false},
    42:{id:42,name:'PERFORMANCE SPECIALIST / CALL CENTER OPS.',is_leader:false},
    43:{id:43,name:'REPORT ANALYST',is_leader:false}, 44:{id:44,name:'JR. PROGRAMMER',is_leader:false},
    45:{id:45,name:'IT HELPDESK',is_leader:false}, 46:{id:46,name:'OJR RECRUITMENT SUPERVISOR',is_leader:true},
    48:{id:48,name:'COMPANY NURSE',is_leader:false}, 50:{id:50,name:'JR. NETWORK ENGINEER',is_leader:false},
    51:{id:51,name:'OJR TRAINER',is_leader:false}, 52:{id:52,name:'SOCIAL MEDIA MANAGER',is_leader:false},
    53:{id:53,name:'RECRUITMENT ASSOCIATE',is_leader:false}, 54:{id:54,name:'ALPHALIST- EE PAYABLES',is_leader:false},
    55:{id:55,name:'DISBURSEMENT- TAX COMPLIANCE',is_leader:false}, 56:{id:56,name:'DATA ANALYST',is_leader:false},
    57:{id:57,name:'OJR WFA',is_leader:false}, 58:{id:58,name:'TECHNICAL WRITER',is_leader:false},
    59:{id:59,name:'OJR TA',is_leader:false}, 60:{id:60,name:'SECURITY',is_leader:false},
    61:{id:61,name:'SECURITY PERSONNEL',is_leader:false}, 62:{id:62,name:'SHUTTLE DRIVER',is_leader:false},
    63:{id:63,name:'MAINTENANCE TEAM LEADER',is_leader:true}, 64:{id:64,name:'TECHNICAL WRITER/EDITOR',is_leader:false},
    65:{id:65,name:'TALENT ACQUSITION SPECIALIST',is_leader:false}, 66:{id:66,name:'STAFF ACCOUNTANT',is_leader:false},
    67:{id:67,name:'SENIOR ACCOUNTANT',is_leader:false}, 68:{id:68,name:'RECRUITMENT SPECIALIST',is_leader:false},
    69:{id:69,name:'CONTROLLER',is_leader:true}, 70:{id:70,name:'HR COMPENSATION AND BENEFITS ADMINISTRATOR',is_leader:false},
    71:{id:71,name:'HR MANAGER',is_leader:true}, 72:{id:72,name:'HR SUPERVISOR',is_leader:true},
    75:{id:75,name:'ELECTRICIAN',is_leader:false}, 76:{id:76,name:'ACCOUNTING STAFF',is_leader:false},
    78:{id:78,name:'WFA',is_leader:false}, 80:{id:80,name:'WAH',is_leader:false},
    128:{id:128,name:'MAINTENANCE SUPERVISOR',is_leader:true}, 129:{id:129,name:'DIRECTOR OF OPERATIONS',is_leader:false},
    130:{id:130,name:'IT SUPPORT',is_leader:false}, 131:{id:131,name:'PURCHASING STAFF',is_leader:false},
    132:{id:132,name:'FINANCE MANAGER',is_leader:true}, 133:{id:133,name:'WORKFORCE MANAGER',is_leader:true},
    134:{id:134,name:'QA SUPERVISOR OJR',is_leader:true}, 135:{id:135,name:'Celestial Voyager',is_leader:false},
};

const SHUTTLES = [
    {id:1, shuttle_no:6, plate_no:'SPX-2047', name:'Shuttle 1', max_capacity:15},
    {id:2, shuttle_no:7, plate_no:'ABC-7321', name:'Shuttle 2', max_capacity:20},
    {id:3, shuttle_no:8, plate_no:'BTS-4039', name:'Shuttle 3', max_capacity:10},
    {id:4, shuttle_no:9, plate_no:'PHD-6892', name:'Shuttle 4', max_capacity:12},
];

const DRIVERS = [
    {id:1, ashimaID:'00-00001', name:'Driver 1', contactNo:'09123456789'},
    {id:2, ashimaID:'00-00002', name:'Driver 2', contactNo:'09987654321'},
    {id:3, ashimaID:'00-00003', name:'Driver 3', contactNo:'09073647699'},
];

const ROUTES = [
    {id:1, name:'Route 1', pickup_point:'KFC MARISOL', dropoff_point:'FRELUZ'},
    {id:2, name:'Route 2', pickup_point:'BALITI', dropoff_point:'FRELUZ'},
    {id:3, name:'Route 3', pickup_point:'PORAC', dropoff_point:'FRELUZ'},
];

const RECORDS_KEY = 'ew_records';

function loadRecords() {
    try {
        const raw = localStorage.getItem(RECORDS_KEY);
        return raw ? JSON.parse(raw) : {next_id: 1, passengers: [], daily_records: []};
    } catch (e) {
        return {next_id: 1, passengers: [], daily_records: []};
    }
}

function saveRecords(data) {
    try {
        localStorage.setItem(RECORDS_KEY, JSON.stringify(data));
        return true;
    } catch (e) {
        return false;
    }
}

function addRecord(rfid_tag, passenger_name, passenger_id, shuttle_no, date, time) {
    const records = loadRecords();
    const id = records.next_id;
    records.next_id = id + 1;
    records.passengers.push({
        id, rfid_tag, passenger_name, passenger_id,
        shuttle_no, tap_date: date, tap_time: time, status: 'synced'
    });
    records.daily_records.push({
        id, date, time,
        shuttle_no, employee_id: passenger_id, employee_name: passenger_name
    });
    saveRecords(records);
    return id;
}

function getRecords(fromDate, toDate, shuttleNo) {
    const records = loadRecords();
    let all = records.daily_records;
    if (fromDate) all = all.filter(r => r.date >= fromDate);
    if (toDate) all = all.filter(r => r.date <= toDate);
    if (shuttleNo) all = all.filter(r => String(r.shuttle_no) === String(shuttleNo));
    all.sort((a, b) => {
        const da = a.date + a.time, db = b.date + b.time;
        return da < db ? 1 : da > db ? -1 : 0;
    });
    return all;
}

function getRecordsByDate(date, shuttleNo) {
    const records = loadRecords();
    let all = records.daily_records.filter(r => r.date === date);
    if (shuttleNo !== null && shuttleNo !== undefined) {
        all = all.filter(r => String(r.shuttle_no) === String(shuttleNo));
    }
    all.sort((a, b) => (a.time < b.time ? 1 : a.time > b.time ? -1 : 0));
    return all;
}

function getTodayRecords() {
    const today = new Date().toISOString().slice(0, 10);
    return getRecordsByDate(today);
}

function getTodayCount() {
    return getTodayRecords().length;
}

function getShuttleCountForDate(shuttleNo, date) {
    return getRecordsByDate(date, shuttleNo).length;
}

function getActiveEmployeeCount() {
    let count = 0;
    for (const key in EMPLOYEES) {
        if (EMPLOYEES[key].status === 'active') count++;
    }
    return count;
}

function getShuttleCounts(date) {
    const counts = {};
    SHUTTLES.forEach(s => {
        const no = s.shuttle_no;
        counts[no] = {
            shuttle: s,
            total_capacity: s.max_capacity,
            count: getShuttleCountForDate(no, date)
        };
    });
    return counts;
}

function getAllShuttles() {
    return SHUTTLES.slice();
}

function findAccountByUsername(username) {
    return ACCOUNTS.find(a => a.username === username) || null;
}

function findAccountById(id) {
    return ACCOUNTS.find(a => a.id === Number(id)) || null;
}

function authenticate(username, password) {
    const account = findAccountByUsername(username);
    if (!account) return null;
    if (account.password !== password) return null;
    return {id: account.id, username: account.username, role: account.role, shuttle_no: account.shuttle_no};
}

function findEmployeeByRfid(rfid) {
    for (const key in EMPLOYEES) {
        if (EMPLOYEES[key].rfid_tag === rfid) return EMPLOYEES[key];
    }
    return null;
}

function findEmployeeByAshimaId(id) {
    return EMPLOYEES[id] || null;
}

function findEmployeesByName(query) {
    const results = [];
    const q = query.toLowerCase();
    for (const key in EMPLOYEES) {
        if (EMPLOYEES[key].name.toLowerCase().includes(q)) results.push(EMPLOYEES[key]);
    }
    return results;
}

function searchEmployee(query) {
    if (!query || query.length < 2) return [];
    const q = query.toLowerCase();
    const results = [];
    for (const key in EMPLOYEES) {
        const e = EMPLOYEES[key];
        if (e.status !== 'active') continue;
        if (e.ashima_id.toLowerCase().includes(q) || e.name.toLowerCase().includes(q)) {
            results.push(e);
            if (results.length >= 10) break;
        }
    }
    return results;
}

function getDepartmentName(id) {
    return DEPARTMENTS[id] || 'Unknown';
}

function getPositionName(id) {
    return POSITIONS[id] ? POSITIONS[id].name : 'Unknown';
}

function escapeHtml(text) {
    if (!text) return '';
    return String(text).replace(/[&<>"']/g, m => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
    })[m]);
}

function paginate(arr, page, perPage) {
    const start = (page - 1) * perPage;
    return arr.slice(start, start + perPage);
}

function getTotalPages(arr, perPage) {
    return Math.max(1, Math.ceil(arr.length / perPage));
}

let _currentUser = null;

function setSession(account) {
    _currentUser = account;
    try {
        sessionStorage.setItem('ew_user', JSON.stringify(account));
    } catch (e) {}
}

function getSession() {
    if (_currentUser) return _currentUser;
    try {
        const raw = sessionStorage.getItem('ew_user');
        if (raw) {
            _currentUser = JSON.parse(raw);
            return _currentUser;
        }
    } catch (e) {}
    return null;
}

function clearSession() {
    _currentUser = null;
    try {
        sessionStorage.removeItem('ew_user');
    } catch (e) {}
}

function requireAuth() {
    const user = getSession();
    if (!user) {
        const loginPage = window.location.pathname.includes('/html/') ? '../index.html' : 'index.html';
        window.location.href = loginPage;
        return null;
    }
    const display = document.getElementById('currentUserDisplay');
    if (display) display.textContent = `${user.username} (${user.role})`;
    return user;
}

function checkRolePermissions(user) {
    if (user.role === 'Driver') {
        const ids = ['accountsMenu', 'shuttleMenu', 'employeeSearchMenu'];
        ids.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });
        const dd = document.querySelector('[data-target="shuttleMenu"]');
        if (dd) dd.style.display = 'none';
    } else if (user.role === 'Dispatcher') {
        const el = document.getElementById('employeeSearchMenu');
        if (el) el.style.display = 'none';
    }
}

function loadAccounts() {
    try {
        const raw = localStorage.getItem('ew_accounts');
        if (raw) return JSON.parse(raw);
    } catch (e) {}
    const clone = ACCOUNTS.map(a => ({...a}));
    saveAccounts(clone);
    return clone;
}

function saveAccounts(accounts) {
    try {
        localStorage.setItem('ew_accounts', JSON.stringify(accounts));
    } catch (e) {}
}

function addAccount(data) {
    const accounts = loadAccounts();
    const maxId = accounts.reduce((max, a) => Math.max(max, a.id), 0);
    const account = {
        id: maxId + 1,
        username: data.username,
        password: data.password || 'password123',
        role: data.role,
        shuttle_no: data.shuttle_no || null,
        created_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
    };
    accounts.push(account);
    saveAccounts(accounts);
    return account;
}

function updateAccount(id, data) {
    const accounts = loadAccounts();
    const idx = accounts.findIndex(a => a.id === Number(id));
    if (idx === -1) return null;
    if (data.username !== undefined) accounts[idx].username = data.username;
    if (data.role !== undefined) accounts[idx].role = data.role;
    if (data.password) accounts[idx].password = data.password;
    if (data.shuttle_no !== undefined) accounts[idx].shuttle_no = data.shuttle_no || null;
    saveAccounts(accounts);
    return accounts[idx];
}

function deleteAccount(id) {
    let accounts = loadAccounts();
    accounts = accounts.filter(a => a.id !== Number(id));
    saveAccounts(accounts);
}

function populateShuttleMenu() {
    const menu = document.getElementById('shuttleMenu');
    if (!menu) return;
    menu.innerHTML = '';
    SHUTTLES.forEach(s => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = 'shuttle.html';
        a.textContent = 'Shuttle ' + s.shuttle_no;
        li.appendChild(a);
        menu.appendChild(li);
    });
}
