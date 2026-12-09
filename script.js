/* ============================================
   Feeding Fee Portal — Shared Helpers (v2)
   ============================================ */

// ---- Session helpers ----
function setActiveSchool(code, name) {
    localStorage.setItem('activeSchoolCode', code);
    localStorage.setItem('activeSchoolName', name);
}

function getActiveSchoolCode() { return localStorage.getItem('activeSchoolCode'); }
function getActiveSchoolName() { return localStorage.getItem('activeSchoolName'); }

function clearSession() { localStorage.clear(); }

function requireSchool() {
    if (!getActiveSchoolCode()) { window.location.href = 'index.html'; return false; }
    return true;
}

function requireAdmin() {
    if (!requireSchool()) return false;
    if (localStorage.getItem('adminLoggedIn') !== 'true') {
        window.location.href = 'admin.html'; return false;
    }
    return true;
}

function requireClass() {
    if (!requireSchool()) return false;
    if (!localStorage.getItem('activeClassId')) {
        window.location.href = 'class-login.html'; return false;
    }
    return true;
}

// ---- Date helpers ----
function todayISO() {
    const d = new Date();
    return d.toISOString().slice(0, 10);
}

function formatDateReadable(isoDate) {
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('en-GB', {
        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
    });
}

function addDays(isoDate, n) {
    const d = new Date(isoDate + 'T00:00:00');
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
}

function diffDays(isoA, isoB) {
    const a = new Date(isoA + 'T00:00:00');
    const b = new Date(isoB + 'T00:00:00');
    return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

function isWeekend(isoDate) {
    const day = new Date(isoDate + 'T00:00:00').getDay();
    return day === 0 || day === 6;
}

// Walk backwards from a date, skipping weekends and holidays.
// Returns the most recent school day before fromDate (or null).
function previousSchoolDay(fromDate, calendarDates) {
    const holidays = new Set(
        (calendarDates || []).filter(c => c.type === 'holiday').map(c => c.date)
    );
    let d = addDays(fromDate, -1);
    for (let i = 0; i < 400; i++) {
        if (!isWeekend(d) && !holidays.has(d)) return d;
        d = addDays(d, -1);
    }
    return null;
}

// Check if a given date is a school day.
// Returns { ok: true } or { ok: false, reason: 'Weekend' | 'Holiday name' }
function isSchoolDay(date, calendarDates) {
    if (isWeekend(date)) return { ok: false, reason: 'Weekend' };
    const entry = (calendarDates || []).find(c => c.date === date);
    if (entry && entry.type === 'holiday') {
        return { ok: false, reason: entry.note || 'Holiday' };
    }
    return { ok: true, reason: null };
}

// ---- Currency ----
function formatGHS(amount) {
    const n = Number(amount) || 0;
    return 'GHS ' + n.toFixed(2);
}

// ---- UI helpers ----
function escapeHTML(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function showToast(message, type = 'info') {
    let el = document.getElementById('toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'toast';
        el.style.cssText = `position:fixed;bottom:20px;left:50%;transform:translateX(-50%);
            padding:12px 20px;border-radius:6px;color:white;font-size:0.9rem;z-index:9999;
            transition:opacity .3s;box-shadow:0 4px 12px rgba(0,0,0,.2);`;
        document.body.appendChild(el);
    }
    el.textContent = message;
    el.style.background = type === 'error' ? '#e74c3c' :
                          type === 'success' ? '#27ae60' : '#3498db';
    el.style.opacity = '1';
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.style.opacity = '0'; }, 3000);
}

// ---- Service worker ----
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
        .then(() => console.log('✅ SW registered'))
        .catch(err => console.warn('SW failed', err));
}

// ---- Ghana public holidays (used to pre-populate calendar) ----
const GHANA_PUBLIC_HOLIDAYS = [
    { month: 1,  day: 1,  name: "New Year's Day" },
    { month: 1,  day: 7,  name: "Constitution Day" },
    { month: 3,  day: 6,  name: "Independence Day" },
    { month: 5,  day: 1,  name: "May Day (Workers' Day)" },
    { month: 5,  day: 25, name: "African Union Day" },
    { month: 7,  day: 1,  name: "Republic Day" },
    { month: 8,  day: 4,  name: "Founders' Day" },
    { month: 9,  day: 21, name: "Kwame Nkrumah Memorial Day" },
    { month: 12, day: 25, name: "Christmas Day" },
    { month: 12, day: 26, name: "Boxing Day" }
];
// ---- School Levels ----
const SCHOOL_LEVELS = [
    'Pre-School',
    'Lower Primary',
    'Upper Primary',
    'JHS'
];