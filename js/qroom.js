'use strict';

// Redirect http -> https on non-local hosts (required for camera access)
if (
  window.location.protocol === 'http:' &&
  !['localhost', '127.0.0.1'].includes(window.location.hostname)
) {
  window.location.assign(window.location.href.replace('http://', 'https://'));
}

const DB_NAME = 'recordsDB';
const OS_NAME = 'records';
const RETENTION_DAYS = 30;
const DISPLAY_DAYS = 7;

const I18N = {
  en: {
    privacyBadge: '100% On-Device',
    installPrompt: 'Install QRoom for offline use',
    installBtn: 'Install',
    scanTitle: 'Instant Seat Check-In',
    scanSubtitle: 'Scan the QRoom QR sticker on your classroom seat.',
    tapStart: 'TAP START TO SCAN',
    libUnavailable: 'SCANNER LIBRARY UNAVAILABLE',
    noCamera: 'NO CAMERA DETECTED',
    camPermNeeded: 'CAMERA PERMISSION NEEDED',
    localScanner: 'Local Scanner',
    scanning: 'Scanning…',
    flash: 'Flash',
    flashOn: 'Flash On',
    startCamera: 'Start Camera',
    stopCamera: 'Stop Camera',
    storedBrowser: 'Stored only in browser storage',
    autoPurge: '30d auto-purge',
    cantScanBtn: "Can't scan? Enter Seat Manually",
    lastCheckinTitle: 'Last Check-In Verified',
    noCheckinsYet: 'No check-ins stored on this device yet',
    staffToolLink: 'Staff Tool: QR Sticker Generator',
    aboutLink: 'About',
    aboutTitle: 'About QRoom',
    aboutDesc: 'Privacy-first classroom seat-logging & contact tracing PWA. Originally based on COCOTR@CE (Andreas Komninos, CEID UPatras).',
    aboutAuthorLabel: 'Created by',
    aboutRepoLabel: 'Repository',
    aboutLicenseLabel: 'License',
    closeBtn: 'Close',
    logTitle: 'My Seating History',
    logSubtitle: 'Showing last 7 days • Auto-deletes after 30 days',
    emptyLog: 'No seat check-ins in the last 7 days.',
    clearAllBtn: 'Clear All Local Data',
    reportAlertTitle: 'Report Positive Case',
    reportAlertDesc: 'Tested positive for COVID-19? Export your anonymized 7-day seating log to notify the university coordinator.',
    onsetDateLabel: 'Select positive test or symptom onset date',
    filtering7Days: 'Filtering preceding 7 days',
    anonPreviewTitle: 'Anonymized Log Preview',
    zeroPiiBadge: 'Zero PII',
    zeroPiiNote: 'No name, email, or student ID is attached to this export.',
    sendEmailBtn: 'Send to COVID Coordinator',
    copyLogBtn: 'Copy Anonymized Log',
    copiedBtn: 'Copied to Clipboard',
    copyFailBtn: 'Copy Failed',
    navScan: 'Scan',
    navLog: 'My Log',
    navReport: 'COVID Report',
    manualTitle: 'Enter Seat Manually',
    manualSubtitle: 'For damaged, obscured, or missing seat QR stickers.',
    stepRoom: '1. Classroom / Auditorium',
    stepRowSeat: '2. Row & Seat Picker',
    rowAdapts: 'Row (adapts to room layout)',
    stepDateTime: '3. Date & Time',
    autoBadge: 'Auto',
    saveSeatBtn: 'Save Seat to Device',
    clearDialogTitle: 'Clear all local seat logs?',
    clearDialogDesc: 'This permanently removes all seating history stored on this device. This action cannot be undone.',
    cancelBtn: 'Cancel',
    confirmClearBtn: 'Clear Data',
    today: 'Today',
    yesterday: 'Yesterday',
    methodManual: 'Manual',
    methodQr: 'QR Scan',
    rowWord: 'Row',
    seatWord: 'Seat',
    loggedPrefix: 'Logged',
    nowToday: (t) => `Now • Today, ${t}`,
    seatCapLabel: (r, cap) => `Seat Number (Row ${String(r).padStart(2, '0')} capacity: ${cap})`,
    seatsCount: (n) => `${n} seat${n === 1 ? '' : 's'}`,
    savedMsg: (room, r, s) => `Saved: ${room} • Row ${r} • Seat ${s}`,
    dbError: 'Browser does not support IndexedDB local storage.',
    dbOpenError: 'Could not open local browser storage.',
    camError: 'Camera access unavailable. Use manual entry below.',
    qrInvalid: 'Invalid QR sticker format.',
    qrMissing: 'QR sticker missing room/row/seat data.',
    flashNeedCam: 'Start the camera first to use the flashlight.',
    flashUnsupported: 'Flashlight is not supported on this camera.',
    defaultRoom: 'Default Room',
    emailSubject: 'QRoom Anonymized 7-Day Seat Log',
    emailHeader: (a, b) => `QRoom Anonymized 7-Day Seat Log (${a} to ${b})\nNo personal identifiers attached.`,
    emailEmpty: 'No seats logged in this period.',
    emailLine: (ts, room, r, s) => `- ${ts} | Room: ${room}, Row: ${r}, Seat: ${s}`,
  },
  el: {
    privacyBadge: '100% Τοπικά',
    installPrompt: 'Εγκατάσταση QRoom για χρήση offline',
    installBtn: 'Εγκατάσταση',
    scanTitle: 'Άμεση Καταγραφή Θέσης',
    scanSubtitle: 'Σαρώστε το αυτοκόλλητο QR του QRoom στη θέση σας.',
    tapStart: 'ΠΑΤΗΣΤΕ ΕΝΑΡΞΗ ΓΙΑ ΣΑΡΩΣΗ',
    libUnavailable: 'Η ΒΙΒΛΙΟΘΗΚΗ ΣΑΡΩΣΗΣ ΔΕΝ ΕΙΝΑΙ ΔΙΑΘΕΣΙΜΗ',
    noCamera: 'ΔΕΝ ΒΡΕΘΗΚΕ ΚΑΜΕΡΑ',
    camPermNeeded: 'ΑΠΑΙΤΕΙΤΑΙ ΑΔΕΙΑ ΚΑΜΕΡΑΣ',
    localScanner: 'Τοπικός Σαρωτής',
    scanning: 'Σάρωση…',
    flash: 'Φλας',
    flashOn: 'Φλας Ενεργό',
    startCamera: 'Έναρξη Κάμερας',
    stopCamera: 'Διακοπή Κάμερας',
    storedBrowser: 'Αποθηκεύεται μόνο στον browser',
    autoPurge: 'Διαγραφή σε 30 ημ.',
    cantScanBtn: 'Δεν σαρώνεται; Χειροκίνητη Εισαγωγή',
    lastCheckinTitle: 'Τελευταία Καταγραφή',
    noCheckinsYet: 'Δεν υπάρχουν καταγραφές στη συσκευή',
    staffToolLink: 'Εργαλείο Προσωπικού: Γεννήτρια QR',
    aboutLink: 'Σχετικά',
    aboutTitle: 'Σχετικά με το QRoom',
    aboutDesc: 'Εφαρμογή PWA καταγραφής θέσεων & ιχνηλάτησης με προτεραιότητα στην ιδιωτικότητα. Βασισμένη στο COCOTR@CE (Ανδρέας Κομνηνός, ΤΜΗΥΠ Παν. Πατρών).',
    aboutAuthorLabel: 'Δημιουργός',
    aboutRepoLabel: 'Αποθετήριο',
    aboutLicenseLabel: 'Άδεια Χρήσης',
    closeBtn: 'Κλείσιμο',
    logTitle: 'Το Ιστορικό Θέσεών μου',
    logSubtitle: 'Τελευταίες 7 ημέρες • Αυτόματη διαγραφή στις 30 ημέρες',
    emptyLog: 'Καμία καταγραφή θέσης τις τελευταίες 7 ημέρες.',
    clearAllBtn: 'Διαγραφή Όλων των Τοπικών Δεδομένων',
    reportAlertTitle: 'Δήλωση Θετικού Κρούσματος',
    reportAlertDesc: 'Βγήκατε θετικοί στον COVID-19; Εξάγετε το ανώνυμο ιστορικό 7 ημερών για να ενημερώσετε τον συντονιστή.',
    onsetDateLabel: 'Επιλέξτε ημερομηνία θετικού τεστ ή έναρξης συμπτωμάτων',
    filtering7Days: 'Φιλτράρισμα προηγούμενων 7 ημερών',
    anonPreviewTitle: 'Προεπισκόπηση Ανώνυμου Ιστορικού',
    zeroPiiBadge: 'Χωρίς Προσωπικά Στοιχεία',
    zeroPiiNote: 'Δεν επισυνάπτεται όνομα, email ή ΑΜ σε αυτή την εξαγωγή.',
    sendEmailBtn: 'Αποστολή στον Συντονιστή COVID',
    copyLogBtn: 'Αντιγραφή Ανώνυμου Ιστορικού',
    copiedBtn: 'Αντιγράφηκε στο Πρόχειρο',
    copyFailBtn: 'Αποτυχία Αντιγραφής',
    navScan: 'Σάρωση',
    navLog: 'Ημερολόγιο',
    navReport: 'Αναφορά COVID',
    manualTitle: 'Χειροκίνητη Εισαγωγή Θέσης',
    manualSubtitle: 'Για κατεστραμμένα, δυσδιάκριτα ή απόντα αυτοκόλλητα QR.',
    stepRoom: '1. Αίθουσα / Αμφιθέατρο',
    stepRowSeat: '2. Επιλογή Σειράς & Θέσης',
    rowAdapts: 'Σειρά (προσαρμόζεται στην αίθουσα)',
    stepDateTime: '3. Ημερομηνία & Ώρα',
    autoBadge: 'Αυτόματα',
    saveSeatBtn: 'Αποθήκευση στη Συσκευή',
    clearDialogTitle: 'Διαγραφή όλων των τοπικών καταγραφών;',
    clearDialogDesc: 'Αυτή η ενέργεια διαγράφει μόνιμα όλο το ιστορικό θέσεων από τη συσκευή σας και δεν αναιρείται.',
    cancelBtn: 'Ακύρωση',
    confirmClearBtn: 'Διαγραφή',
    today: 'Σήμερα',
    yesterday: 'Χθες',
    methodManual: 'Χειροκίνητα',
    methodQr: 'Σάρωση QR',
    rowWord: 'Σειρά',
    seatWord: 'Θέση',
    loggedPrefix: 'Καταγράφηκε',
    nowToday: (t) => `Τώρα • Σήμερα, ${t}`,
    seatCapLabel: (r, cap) => `Αριθμός Θέσης (Σειρά ${String(r).padStart(2, '0')}, χωρητικότητα: ${cap})`,
    seatsCount: (n) => `${n} ${n === 1 ? 'θέση' : 'θέσεις'}`,
    savedMsg: (room, r, s) => `Αποθηκεύτηκε: ${room} • Σειρά ${r} • Θέση ${s}`,
    dbError: 'Ο browser δεν υποστηρίζει τοπική αποθήκευση IndexedDB.',
    dbOpenError: 'Αδυναμία ανοίγματος τοπικής αποθήκευσης.',
    camError: 'Η κάμερα δεν είναι διαθέσιμη. Χρησιμοποιήστε χειροκίνητη εισαγωγή.',
    qrInvalid: 'Μη έγκυρη μορφή QR.',
    qrMissing: 'Το QR δεν περιέχει στοιχεία αίθουσας/σειράς/θέσης.',
    flashNeedCam: 'Ξεκινήστε πρώτα την κάμερα για να χρησιμοποιήσετε το φλας.',
    flashUnsupported: 'Το φλας δεν υποστηρίζεται σε αυτή την κάμερα.',
    defaultRoom: 'Προεπιλεγμένη Αίθουσα',
    emailSubject: 'QRoom Ανώνυμο Ιστορικό Θέσεων 7 Ημερών',
    emailHeader: (a, b) => `QRoom Ανώνυμο Ιστορικό Θέσεων 7 Ημερών (${a} έως ${b})\nΧωρίς προσωπικά στοιχεία ταυτοποίησης.`,
    emailEmpty: 'Δεν υπάρχουν καταγραφές θέσεων σε αυτή την περίοδο.',
    emailLine: (ts, room, r, s) => `- ${ts} | Αίθουσα: ${room}, Σειρά: ${r}, Θέση: ${s}`,
  },
};

let currentLang = 'en';
let db = null;
let roomsData = [];
let codeReader = null;
let selectedDeviceId = null;
let isScanning = false;
let torchOn = false;
let deferredInstallPrompt = null;

// Manual modal state
let selectedRoom = '';
let selectedRow = 1;
let selectedSeat = 1;

// DOM references
const els = {};

window.addEventListener('DOMContentLoaded', () => {
  cacheElements();
  initLanguage();
  initTheme();
  initServiceWorker();
  initInstallPrompt();
  initDialogLightDismissFallback();
  initTabs();
  initManualModal();
  initReportControls();
  initScannerControls();
  initClearAllDialog();
  initAboutDialog();

  initDBAndLoad();
});

function cacheElements() {
  els.langToggle = document.getElementById('lang-toggle');
  els.langLabel = document.getElementById('lang-label');
  els.themeToggle = document.getElementById('theme-toggle');
  els.themeIcon = document.getElementById('theme-icon');
  els.installBanner = document.getElementById('install-banner');
  els.installBtn = document.getElementById('install-btn');

  // Tabs & Panels
  els.tabs = document.querySelectorAll('.nav-tab');
  els.panels = {
    scan: document.getElementById('panel-scan'),
    log: document.getElementById('panel-log'),
    report: document.getElementById('panel-report'),
  };
  els.bannerToLog = document.getElementById('banner-to-log');
  els.lastCheckinText = document.getElementById('last-checkin-text');

  // Scanner
  els.video = document.getElementById('video');
  els.cameraPlaceholder = document.getElementById('camera-placeholder');
  els.cameraStatusLabel = document.getElementById('camera-status-label');
  els.scanLaser = document.getElementById('scan-laser');
  els.scannerDot = document.getElementById('scanner-dot');
  els.scannerPillText = document.getElementById('scanner-pill-text');
  els.flashToggle = document.getElementById('flash-toggle');
  els.flashIcon = document.getElementById('flash-icon');
  els.flashLabel = document.getElementById('flash-label');
  els.startScanBtn = document.getElementById('start-scan-btn');
  els.scanBtnLabel = document.getElementById('scan-btn-label');
  els.sourceSelect = document.getElementById('source-select');
  els.scanFeedback = document.getElementById('scan-feedback');

  // Log
  els.entryCount = document.getElementById('entry-count');
  els.logList = document.getElementById('log-list');
  els.clearAllBtn = document.getElementById('clear-all-btn');
  els.clearConfirmDialog = document.getElementById('clear-confirm-dialog');
  els.openAboutBtn = document.getElementById('open-about-btn');
  els.aboutDialog = document.getElementById('about-dialog');

  // Report
  els.onsetDate = document.getElementById('onset-date');
  els.reportWindowBadge = document.getElementById('report-window-badge');
  els.anonPayload = document.getElementById('anon-payload');
  els.sendEmailBtn = document.getElementById('send-email-btn');
  els.copyLogBtn = document.getElementById('copy-log-btn');
  els.copyLabel = document.getElementById('copy-label');

  // Manual modal
  els.manualModal = document.getElementById('manual-modal');
  els.openManualBtn = document.getElementById('open-manual-btn');
  els.closeManualBtn = document.getElementById('close-manual-btn');
  els.roomSearch = document.getElementById('room-search');
  els.seatPreview = document.getElementById('seat-preview');
  els.rowGrid = document.getElementById('row-grid');
  els.seatCapacityLabel = document.getElementById('seat-capacity-label');
  els.seatMinus = document.getElementById('seat-minus');
  els.seatPlus = document.getElementById('seat-plus');
  els.seatInput = document.getElementById('seat-input');
  els.seatQuickGrid = document.getElementById('seat-quick-grid');
  els.checkinTime = document.getElementById('checkin-time');
  els.saveSeatBtn = document.getElementById('save-seat-btn');
}

/* ==================== LANGUAGE (EN / EL) ==================== */
function t() {
  return I18N[currentLang] || I18N.en;
}

function applyLanguage() {
  const dict = t();
  document.documentElement.lang = currentLang;
  if (els.langLabel) {
    els.langLabel.textContent = currentLang === 'en' ? 'EN' : 'ΕΛ';
  }
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (typeof dict[key] === 'string') {
      el.textContent = dict[key];
    }
  });
  els.cameraStatusLabel.textContent = dict.tapStart;
  els.scannerPillText.textContent = isScanning ? dict.scanning : dict.localScanner;
  els.scanBtnLabel.textContent = isScanning ? dict.stopCamera : dict.startCamera;
  els.flashLabel.textContent = torchOn ? dict.flashOn : dict.flash;
  if (db) {
    refreshAllViews();
  }
  if (roomsData.length > 0) {
    renderManualLayout();
  }
}

function initLanguage() {
  try {
    const saved = localStorage.getItem('qroom-lang');
    if (saved === 'el' || saved === 'en') currentLang = saved;
  } catch (e) {}

  applyLanguage();

  if (els.langToggle) {
    els.langToggle.addEventListener('click', () => {
      currentLang = currentLang === 'en' ? 'el' : 'en';
      try {
        localStorage.setItem('qroom-lang', currentLang);
      } catch (e) {}
      applyLanguage();
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === 'qroom-lang' && (e.newValue === 'en' || e.newValue === 'el')) {
      currentLang = e.newValue;
      applyLanguage();
    }
  });
}

/* ==================== THEME (Modern Web Guidance) ==================== */
function getSystemDark() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function applyThemeUI() {
  let stored = null;
  try {
    stored = localStorage.getItem('color-scheme');
  } catch (e) {}
  const meta = document.querySelector('meta[name="color-scheme"]');
  const isDark = stored === 'dark' || (stored !== 'light' && getSystemDark());
  if (meta) {
    meta.content = stored === 'dark' || stored === 'light' ? stored : 'light dark';
  }
  document.documentElement.classList.toggle('dark', isDark);
  if (els.themeIcon) {
    els.themeIcon.textContent = isDark ? 'light_mode' : 'dark_mode';
  }
}

function initTheme() {
  applyThemeUI();
  els.themeToggle.addEventListener('click', () => {
    const currentlyDark = document.documentElement.classList.contains('dark');
    const target = currentlyDark ? 'light' : 'dark';
    const systemPrefersDark = getSystemDark();
    const systemScheme = systemPrefersDark ? 'dark' : 'light';
    try {
      if (target === systemScheme) {
        localStorage.removeItem('color-scheme');
      } else {
        localStorage.setItem('color-scheme', target);
      }
    } catch (e) {}
    applyThemeUI();
  });

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyThemeUI);
  }
  window.addEventListener('storage', (e) => {
    if (e.key === 'color-scheme') applyThemeUI();
  });
}

/* ==================== PWA & SERVICE WORKER ==================== */
function initServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Service worker registration failed:', err);
    });
  }
}

function initInstallPrompt() {
  const params = new URLSearchParams(window.location.search);
  const isStandalone =
    params.get('mode') === 'standalone' ||
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  if (isStandalone) return;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    els.installBanner.classList.remove('hidden');
  });

  els.installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    els.installBanner.classList.add('hidden');
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    els.installBanner.classList.add('hidden');
  });
}

/* ==================== DIALOG LIGHT-DISMISS FALLBACK ==================== */
function initDialogLightDismissFallback() {
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) {
          dialog.close();
        }
      });
    }
  }
}

/* ==================== TABS NAVIGATION ==================== */
function switchTab(target) {
  Object.entries(els.panels).forEach(([key, panel]) => {
    const active = key === target;
    panel.classList.toggle('hidden', !active);
    panel.classList.toggle('flex', active);
  });

  els.tabs.forEach((tab) => {
    const isTarget = tab.dataset.target === target;
    tab.setAttribute('aria-selected', String(isTarget));
    tab.setAttribute('tabindex', isTarget ? '0' : '-1');
    const icon = tab.querySelector('.material-symbols-outlined');
    if (isTarget) {
      tab.classList.add('text-light-primary', 'dark:text-dark-primary');
      tab.classList.remove('text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
      if (icon) icon.style.fontVariationSettings = "'FILL' 1";
    } else {
      tab.classList.remove('text-light-primary', 'dark:text-dark-primary');
      tab.classList.add('text-light-on-surface-variant', 'dark:text-dark-on-surface-variant');
      if (icon) icon.style.fontVariationSettings = "'FILL' 0";
    }
  });

  if (target !== 'scan' && isScanning) {
    stopScanner();
  }
}

function initTabs() {
  const tabArr = Array.from(els.tabs);
  tabArr.forEach((tab, idx) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.target));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const next = tabArr[(idx + dir + tabArr.length) % tabArr.length];
        next.focus();
        switchTab(next.dataset.target);
      }
    });
  });

  els.bannerToLog.addEventListener('click', () => switchTab('log'));
}

/* ==================== INDEXEDDB ==================== */
async function initDBAndLoad() {
  if (!('indexedDB' in window)) {
    showScanFeedback(t().dbError, true);
    return;
  }

  try {
    db = await idb.openDB(DB_NAME, undefined, {
      upgrade(database) {
        if (!database.objectStoreNames.contains(OS_NAME)) {
          const store = database.createObjectStore(OS_NAME, {
            keyPath: 'recid',
            autoIncrement: true,
          });
          store.createIndex('dateidx', 'date', { unique: false });
          store.createIndex('roomidx', 'room', { unique: false });
        }
      },
    });

    await purgeOldRecords();
    await loadRoomsJson();
    await refreshAllViews();
  } catch (err) {
    console.error('Failed to initialize database:', err);
    showScanFeedback(t().dbOpenError, true);
  }
}

async function purgeOldRecords() {
  if (!db) return;
  const cutoff = addDays(new Date(), -RETENTION_DAYS);
  const tx = db.transaction(OS_NAME, 'readwrite');
  const index = tx.store.index('dateidx');
  let cursor = await index.openCursor(IDBKeyRange.upperBound(cutoff));
  while (cursor) {
    await cursor.delete();
    cursor = await cursor.continue();
  }
  await tx.done;
}

async function addSeatRecord({ room, row, seat, method }) {
  if (!db) return;
  const record = {
    date: new Date(),
    room: String(room),
    row: Number(row),
    seat: Number(seat),
    method: method || 'QR Scan',
  };
  await db.add(OS_NAME, record);
  await refreshAllViews();
}

async function deleteSeatRecord(recid) {
  if (!db) return;
  await db.delete(OS_NAME, recid);
  await refreshAllViews();
}

async function clearAllSeatRecords() {
  if (!db) return;
  await db.clear(OS_NAME);
  await refreshAllViews();
}

async function getRecordsInRange(startDate, endDate) {
  if (!db) return [];
  const range = IDBKeyRange.bound(startDate, endDate);
  const records = await db.getAllFromIndex(OS_NAME, 'dateidx', range);
  return records.sort((a, b) => new Date(b.date) - new Date(a.date));
}

/* ==================== RENDER LOG & BANNER & REPORT ==================== */
async function refreshAllViews() {
  const now = new Date();
  const sevenDaysAgo = addDays(now, -DISPLAY_DAYS);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const recentRecords = await getRecordsInRange(sevenDaysAgo, now);
  renderLastCheckinBanner(recentRecords);
  renderLogList(recentRecords);
  await renderReportPreview();
}

function renderLastCheckinBanner(records) {
  const dict = t();
  if (records.length === 0) {
    els.lastCheckinText.textContent = dict.noCheckinsYet;
    return;
  }
  const latest = records[0];
  const d = new Date(latest.date);
  const dayLabel = formatDayLabel(d);
  const timeLabel = formatTime(d);
  const rowStr = String(latest.row).padStart(2, '0');
  const seatStr = String(latest.seat).padStart(2, '0');
  els.lastCheckinText.textContent = `${dict.loggedPrefix}: ${latest.room} • ${dict.rowWord} ${rowStr}, ${dict.seatWord} ${seatStr} • ${dayLabel}, ${timeLabel}`;
}

function renderLogList(records) {
  const dict = t();
  els.entryCount.textContent = String(records.length);
  els.logList.innerHTML = '';

  if (records.length === 0) {
    const empty = document.createElement('div');
    empty.className =
      'rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm';
    empty.innerHTML = `
      <span class="material-symbols-outlined text-[36px] text-light-outline dark:text-dark-outline" aria-hidden="true">event_seat</span>
      <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${dict.emptyLog}</p>
    `;
    els.logList.appendChild(empty);
    return;
  }

  const groups = new Map();
  for (const item of records) {
    const d = new Date(item.date);
    const label = formatDayLabel(d);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(item);
  }

  for (const [dayLabel, items] of groups.entries()) {
    const section = document.createElement('section');
    section.className = 'flex flex-col gap-gutter-sm';

    const heading = document.createElement('h2');
    heading.className =
      'font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider';
    heading.textContent = dayLabel;
    section.appendChild(heading);

    for (const item of items) {
      const d = new Date(item.date);
      const isManual = item.method === 'Manual';
      const methodLabel = isManual ? dict.methodManual : dict.methodQr;
      const methodClass = isManual
        ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
        : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';

      const card = document.createElement('article');
      card.className =
        'rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm flex items-center justify-between gap-gutter-md';

      const infoDiv = document.createElement('div');
      infoDiv.className = 'flex flex-col gap-gutter-xs min-w-0';

      const pillsRow = document.createElement('div');
      pillsRow.className = 'flex items-center gap-gutter-sm flex-wrap';

      const roomPill = document.createElement('span');
      roomPill.className =
        'px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm';
      roomPill.textContent = item.room;

      const methodPill = document.createElement('span');
      methodPill.className = `px-gutter-sm py-gutter-xs rounded-full ${methodClass} font-label text-label-sm`;
      methodPill.textContent = methodLabel;

      pillsRow.append(roomPill, methodPill);

      const seatP = document.createElement('p');
      seatP.className =
        'font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums';
      seatP.textContent = `${dict.rowWord} ${String(item.row).padStart(2, '0')} • ${dict.seatWord} ${String(item.seat).padStart(2, '0')}`;

      const timeP = document.createElement('p');
      timeP.className =
        'font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums';
      timeP.textContent = formatTime(d);

      infoDiv.append(pillsRow, seatP, timeP);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.setAttribute('aria-label', 'Delete entry');
      delBtn.className =
        'w-9 h-9 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container transition-colors duration-state-change shrink-0';
      delBtn.innerHTML = '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>';
      delBtn.addEventListener('click', () => deleteSeatRecord(item.recid));

      card.append(infoDiv, delBtn);
      section.appendChild(card);
    }

    els.logList.appendChild(section);
  }
}

function initClearAllDialog() {
  els.clearAllBtn.addEventListener('click', () => {
    els.clearConfirmDialog.showModal();
  });

  els.clearConfirmDialog.addEventListener('close', async () => {
    const choice = els.clearConfirmDialog.returnValue;
    els.clearConfirmDialog.returnValue = '';
    if (choice === 'confirm') {
      await clearAllSeatRecords();
    }
  });
}

function initAboutDialog() {
  if (els.openAboutBtn && els.aboutDialog) {
    els.openAboutBtn.addEventListener('click', () => {
      els.aboutDialog.showModal();
    });
  }
}

/* ==================== QR SCANNER (ZXing) ==================== */
function initScannerControls() {
  if (typeof ZXing === 'undefined') {
    els.cameraStatusLabel.textContent = t().libUnavailable;
    return;
  }

  codeReader = new ZXing.BrowserQRCodeReader();
  codeReader
    .listVideoInputDevices()
    .then((devices) => {
      if (!devices || devices.length === 0) {
        els.cameraStatusLabel.textContent = t().noCamera;
        return;
      }

      // Prefer back/environment camera if available
      const backCam = devices.find((d) =>
        /back|rear|environment/i.test(d.label || '')
      );
      selectedDeviceId = (backCam || devices[0]).deviceId;

      if (devices.length > 1) {
        els.sourceSelect.innerHTML = '';
        devices.forEach((dev, i) => {
          const opt = document.createElement('option');
          opt.value = dev.deviceId;
          opt.textContent = dev.label || `Camera ${i + 1}`;
          if (dev.deviceId === selectedDeviceId) opt.selected = true;
          els.sourceSelect.appendChild(opt);
        });
        els.sourceSelect.classList.remove('hidden');
      }
    })
    .catch(() => {
      els.cameraStatusLabel.textContent = t().camPermNeeded;
    });

  els.sourceSelect.addEventListener('change', () => {
    selectedDeviceId = els.sourceSelect.value;
    if (isScanning) {
      stopScanner();
      startScanner();
    }
  });

  els.startScanBtn.addEventListener('click', () => {
    if (isScanning) {
      stopScanner();
    } else {
      startScanner();
    }
  });

  els.flashToggle.addEventListener('click', toggleFlashlight);
}

function startScanner() {
  if (!codeReader) return;
  hideScanFeedback();
  isScanning = true;
  els.video.classList.remove('hidden');
  els.cameraPlaceholder.classList.add('hidden');
  els.scanLaser.classList.remove('hidden');
  els.scannerDot.className = 'w-2 h-2 rounded-full bg-privacy-emerald';
  els.scannerPillText.textContent = t().scanning;
  els.scanBtnLabel.textContent = t().stopCamera;

  codeReader
    .decodeFromVideoDevice(selectedDeviceId, 'video', (result, err) => {
      if (result) {
        handleQrDecoded(result.text);
      }
    })
    .catch((err) => {
      console.error('Camera start failed:', err);
      stopScanner();
      showScanFeedback(t().camError, true);
    });
}

function stopScanner() {
  if (codeReader) {
    codeReader.reset();
  }
  isScanning = false;
  torchOn = false;
  updateFlashUI(false);
  els.video.classList.add('hidden');
  els.cameraPlaceholder.classList.remove('hidden');
  els.scanLaser.classList.add('hidden');
  els.scannerDot.className = 'w-2 h-2 rounded-full bg-dark-outline';
  els.scannerPillText.textContent = t().localScanner;
  els.scanBtnLabel.textContent = t().startCamera;
}

async function handleQrDecoded(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    showScanFeedback(t().qrInvalid, true);
    stopScanner();
    return;
  }

  if (!parsed || !parsed.room || parsed.row == null || parsed.seat == null) {
    showScanFeedback(t().qrMissing, true);
    stopScanner();
    return;
  }

  stopScanner();
  await addSeatRecord({
    room: parsed.room,
    row: parsed.row,
    seat: parsed.seat,
    method: 'QR Scan',
  });

  const rowStr = String(parsed.row).padStart(2, '0');
  const seatStr = String(parsed.seat).padStart(2, '0');
  showScanFeedback(t().savedMsg(parsed.room, rowStr, seatStr), false);
}

async function toggleFlashlight() {
  const stream = els.video.srcObject;
  if (!stream) {
    showScanFeedback(t().flashNeedCam, true);
    return;
  }
  const track = stream.getVideoTracks()[0];
  if (!track || typeof track.applyConstraints !== 'function') return;

  const nextState = !torchOn;
  try {
    await track.applyConstraints({ advanced: [{ torch: nextState }] });
    torchOn = nextState;
    updateFlashUI(torchOn);
  } catch {
    showScanFeedback(t().flashUnsupported, true);
  }
}

function updateFlashUI(active) {
  els.flashToggle.setAttribute('aria-pressed', String(active));
  els.flashIcon.textContent = active ? 'flashlight_on' : 'flashlight_off';
  els.flashLabel.textContent = active ? t().flashOn : t().flash;
}

function showScanFeedback(msg, isError) {
  els.scanFeedback.textContent = msg;
  els.scanFeedback.className = isError
    ? 'rounded-md px-gutter-md py-gutter-sm font-mono text-mono-sm bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
    : 'rounded-md px-gutter-md py-gutter-sm font-mono text-mono-sm bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';
  els.scanFeedback.classList.remove('hidden');
}

function hideScanFeedback() {
  els.scanFeedback.classList.add('hidden');
}

/* ==================== ROOMS & MANUAL SEAT ENTRY ==================== */
async function loadRoomsJson() {
  try {
    const res = await fetch('./json/rooms.json');
    const data = await res.json();
    roomsData = Array.isArray(data.rooms) ? data.rooms : [];
  } catch (err) {
    console.error('Failed to load rooms.json:', err);
    roomsData = [];
  }

  els.roomSearch.innerHTML = '';
  if (roomsData.length === 0) {
    const opt = document.createElement('option');
    opt.value = 'Room 1';
    opt.textContent = t().defaultRoom;
    els.roomSearch.appendChild(opt);
    selectedRoom = 'Room 1';
  } else {
    roomsData.forEach((r, idx) => {
      const opt = document.createElement('option');
      opt.value = r.roomName;
      opt.textContent = r.roomName;
      if (idx === 0) opt.selected = true;
      els.roomSearch.appendChild(opt);
    });
    selectedRoom = roomsData[0].roomName;
  }

  selectedRow = 1;
  selectedSeat = 1;
  renderManualLayout();
}

function getRoomSpec(roomName) {
  return roomsData.find((r) => r.roomName === roomName) || null;
}

function getTotalRows(spec) {
  if (!spec || !spec.standardRows) return 10;
  return Number(spec.standardRows.nrows || 0) + (spec.exceptRows ? spec.exceptRows.length : 0);
}

function getRowCapacity(spec, rowNum) {
  if (!spec || !spec.standardRows) return 20;
  if (Array.isArray(spec.exceptRows)) {
    const ex = spec.exceptRows.find((r) => Number(r.rowid) === Number(rowNum));
    if (ex) return Number(ex.nseats);
  }
  return Number(spec.standardRows.nseats || 20);
}

function renderManualLayout() {
  const spec = getRoomSpec(selectedRoom);
  const totalRows = Math.max(1, getTotalRows(spec));
  if (selectedRow > totalRows) selectedRow = 1;

  // Render row buttons
  els.rowGrid.innerHTML = '';
  for (let r = 1; r <= totalRows; r++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = `R${String(r).padStart(2, '0')}`;
    const isSelected = r === selectedRow;
    btn.className = isSelected
      ? 'py-gutter-sm rounded-md border border-light-primary bg-light-primary text-light-on-primary font-mono text-mono-sm tabular-nums'
      : 'py-gutter-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums';
    btn.addEventListener('click', () => {
      selectedRow = r;
      renderManualLayout();
    });
    els.rowGrid.appendChild(btn);
  }

  // Clamp seat to row capacity
  const capacity = Math.max(1, getRowCapacity(spec, selectedRow));
  if (selectedSeat > capacity) selectedSeat = capacity;
  if (selectedSeat < 1) selectedSeat = 1;

  els.seatCapacityLabel.textContent = t().seatCapLabel(selectedRow, capacity);
  els.seatInput.max = String(capacity);
  els.seatInput.value = String(selectedSeat);

  // Quick-select 6 seats centered around selectedSeat
  const startSeat = Math.max(1, Math.min(selectedSeat - 2, capacity - 5));
  const endSeat = Math.min(capacity, startSeat + 5);
  els.seatQuickGrid.innerHTML = '';
  for (let s = startSeat; s <= endSeat; s++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = String(s).padStart(2, '0');
    const isSelected = s === selectedSeat;
    btn.className = isSelected
      ? 'py-gutter-sm rounded-md border border-light-primary bg-light-primary text-light-on-primary font-mono text-mono-sm tabular-nums'
      : 'py-gutter-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums';
    btn.addEventListener('click', () => {
      selectedSeat = s;
      renderManualLayout();
    });
    els.seatQuickGrid.appendChild(btn);
  }

  updateSeatPreview();
}

function updateSeatPreview() {
  const dict = t();
  const rowStr = String(selectedRow).padStart(2, '0');
  const seatStr = String(selectedSeat).padStart(2, '0');
  els.seatPreview.textContent = `${selectedRoom} • ${dict.rowWord} ${rowStr} • ${dict.seatWord} ${seatStr}`;
}

function initManualModal() {
  els.openManualBtn.addEventListener('click', () => {
    const now = new Date();
    els.checkinTime.value = t().nowToday(formatTime(now));
    renderManualLayout();
    els.manualModal.showModal();
  });

  els.closeManualBtn.addEventListener('click', () => {
    els.manualModal.close();
  });

  els.roomSearch.addEventListener('change', (e) => {
    selectedRoom = e.target.value;
    selectedRow = 1;
    selectedSeat = 1;
    renderManualLayout();
  });

  els.seatMinus.addEventListener('click', () => {
    if (selectedSeat > 1) {
      selectedSeat--;
      renderManualLayout();
    }
  });

  els.seatPlus.addEventListener('click', () => {
    const capacity = getRowCapacity(getRoomSpec(selectedRoom), selectedRow);
    if (selectedSeat < capacity) {
      selectedSeat++;
      renderManualLayout();
    }
  });

  els.seatInput.addEventListener('input', () => {
    const capacity = getRowCapacity(getRoomSpec(selectedRoom), selectedRow);
    const val = parseInt(els.seatInput.value, 10);
    if (!Number.isNaN(val)) {
      selectedSeat = Math.max(1, Math.min(capacity, val));
      updateSeatPreview();
    }
  });

  els.seatInput.addEventListener('blur', renderManualLayout);

  els.saveSeatBtn.addEventListener('click', async () => {
    await addSeatRecord({
      room: selectedRoom,
      row: selectedRow,
      seat: selectedSeat,
      method: 'Manual',
    });
    els.manualModal.close();
    const rowStr = String(selectedRow).padStart(2, '0');
    const seatStr = String(selectedSeat).padStart(2, '0');
    showScanFeedback(t().savedMsg(selectedRoom, rowStr, seatStr), false);
  });
}

/* ==================== COVID REPORT & EXPORT ==================== */
function initReportControls() {
  const today = new Date();
  els.onsetDate.value = toInputDate(today);
  els.onsetDate.addEventListener('change', renderReportPreview);

  els.copyLogBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(els.anonPayload.textContent);
      els.copyLabel.textContent = t().copiedBtn;
      setTimeout(() => {
        els.copyLabel.textContent = t().copyLogBtn;
      }, 2000);
    } catch {
      els.copyLabel.textContent = t().copyFailBtn;
      setTimeout(() => {
        els.copyLabel.textContent = t().copyLogBtn;
      }, 2000);
    }
  });

  els.sendEmailBtn.addEventListener('click', sendReportEmail);
}

async function getReportWindowRecords() {
  const dateStr = els.onsetDate.value || toInputDate(new Date());
  const [y, m, d] = dateStr.split('-').map(Number);
  const end = new Date(y, m - 1, d, 23, 59, 59, 999);
  const start = addDays(new Date(y, m - 1, d, 0, 0, 0, 0), -DISPLAY_DAYS);
  const records = await getRecordsInRange(start, end);
  return { start, end, records };
}

async function renderReportPreview() {
  const { start, end, records } = await getReportWindowRecords();
  const locale = currentLang === 'el' ? 'el-GR' : 'en-US';
  const fmt = new Intl.DateTimeFormat(locale, { month: 'short', day: '2-digit' });
  els.reportWindowBadge.textContent = `${fmt.format(start)} – ${fmt.format(end)} (${t().seatsCount(records.length)})`;

  const payload = records.map((r) => ({
    room: r.room,
    row: Number(r.row),
    seat: Number(r.seat),
    ts: toLocalIsoMinute(new Date(r.date)),
  }));

  els.anonPayload.textContent = JSON.stringify(payload, null, 2);
}

async function sendReportEmail() {
  const dict = t();
  const { start, end, records } = await getReportWindowRecords();
  let toEmail = 'covid-coordinator@university.edu';
  let ccEmails = [];

  try {
    const res = await fetch('./json/contactpersons.json');
    const data = await res.json();
    if (Array.isArray(data.persons) && data.persons.length > 0) {
      toEmail = data.persons[0].email || toEmail;
      ccEmails = data.persons.slice(1).map((p) => p.email).filter(Boolean);
    }
  } catch (err) {
    console.warn('Using fallback coordinator email:', err);
  }

  const payload = records.map((r) => ({
    room: r.room,
    row: Number(r.row),
    seat: Number(r.seat),
    ts: toLocalIsoMinute(new Date(r.date)),
  }));

  const lines = records.map((r) =>
    dict.emailLine(toLocalIsoMinute(new Date(r.date)), r.room, r.row, r.seat)
  );

  const bodyText =
    `${dict.emailHeader(toInputDate(start), toInputDate(end))}\n\n` +
    (lines.length > 0 ? lines.join('\n') : dict.emailEmpty) +
    `\n\nJSON:\n${JSON.stringify(payload)}`;

  const params = new URLSearchParams();
  if (ccEmails.length > 0) params.set('cc', ccEmails.join(','));
  params.set('subject', dict.emailSubject);
  params.set('body', bodyText);

  window.location.href = `mailto:${encodeURIComponent(toEmail)}?${params.toString()}`;
}

/* ==================== DATE HELPERS ==================== */
function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function toInputDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function toLocalIsoMinute(d) {
  return `${toInputDate(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatTime(d) {
  const locale = currentLang === 'el' ? 'el-GR' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

function formatDayLabel(d) {
  const dict = t();
  const today = new Date();
  const yesterday = addDays(today, -1);
  if (toInputDate(d) === toInputDate(today)) return dict.today;
  if (toInputDate(d) === toInputDate(yesterday)) return dict.yesterday;
  const locale = currentLang === 'el' ? 'el-GR' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(d);
}
