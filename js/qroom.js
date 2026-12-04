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
  initTheme();
  initServiceWorker();
  initInstallPrompt();
  initDialogLightDismissFallback();
  initTabs();
  initManualModal();
  initReportControls();
  initScannerControls();
  initClearAllDialog();

  initDBAndLoad();
});

function cacheElements() {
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
    showScanFeedback('Browser does not support IndexedDB local storage.', true);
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
    showScanFeedback('Could not open local browser storage.', true);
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
  if (records.length === 0) {
    els.lastCheckinText.textContent = 'No check-ins stored on this device yet';
    return;
  }
  const latest = records[0];
  const d = new Date(latest.date);
  const dayLabel = formatDayLabel(d);
  const timeLabel = formatTime(d);
  const rowStr = String(latest.row).padStart(2, '0');
  const seatStr = String(latest.seat).padStart(2, '0');
  els.lastCheckinText.textContent = `Logged: ${latest.room} • Row ${rowStr}, Seat ${seatStr} • ${dayLabel}, ${timeLabel}`;
}

function renderLogList(records) {
  els.entryCount.textContent = String(records.length);
  els.logList.innerHTML = '';

  if (records.length === 0) {
    const empty = document.createElement('div');
    empty.className =
      'rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm';
    empty.innerHTML = `
      <span class="material-symbols-outlined text-[36px] text-light-outline dark:text-dark-outline" aria-hidden="true">event_seat</span>
      <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">No seat check-ins in the last 7 days.</p>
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
      const methodLabel = isManual ? 'Manual' : 'QR Scan';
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
      seatP.textContent = `Row ${String(item.row).padStart(2, '0')} • Seat ${String(item.seat).padStart(2, '0')}`;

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

/* ==================== QR SCANNER (ZXing) ==================== */
function initScannerControls() {
  if (typeof ZXing === 'undefined') {
    els.cameraStatusLabel.textContent = 'SCANNER LIBRARY UNAVAILABLE';
    return;
  }

  codeReader = new ZXing.BrowserQRCodeReader();
  codeReader
    .listVideoInputDevices()
    .then((devices) => {
      if (!devices || devices.length === 0) {
        els.cameraStatusLabel.textContent = 'NO CAMERA DETECTED';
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
      els.cameraStatusLabel.textContent = 'CAMERA PERMISSION NEEDED';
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
  els.scannerPillText.textContent = 'Scanning…';
  els.scanBtnLabel.textContent = 'Stop Camera';

  codeReader
    .decodeFromVideoDevice(selectedDeviceId, 'video', (result, err) => {
      if (result) {
        handleQrDecoded(result.text);
      }
    })
    .catch((err) => {
      console.error('Camera start failed:', err);
      stopScanner();
      showScanFeedback(
        'Camera access unavailable. Use manual entry below.',
        true
      );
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
  els.scannerPillText.textContent = 'Local Scanner';
  els.scanBtnLabel.textContent = 'Start Camera';
}

async function handleQrDecoded(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    showScanFeedback('Invalid QR sticker format.', true);
    stopScanner();
    return;
  }

  if (!parsed || !parsed.room || parsed.row == null || parsed.seat == null) {
    showScanFeedback('QR sticker missing room/row/seat data.', true);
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
  showScanFeedback(`Saved: ${parsed.room} • Row ${rowStr} • Seat ${seatStr}`, false);
}

async function toggleFlashlight() {
  const stream = els.video.srcObject;
  if (!stream) {
    showScanFeedback('Start the camera first to use the flashlight.', true);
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
    showScanFeedback('Flashlight is not supported on this camera.', true);
  }
}

function updateFlashUI(active) {
  els.flashToggle.setAttribute('aria-pressed', String(active));
  els.flashIcon.textContent = active ? 'flashlight_on' : 'flashlight_off';
  els.flashLabel.textContent = active ? 'Flash On' : 'Flash';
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
    opt.textContent = 'Default Room';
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

  els.seatCapacityLabel.textContent = `Seat Number (Row ${String(selectedRow).padStart(2, '0')} capacity: ${capacity})`;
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
  const rowStr = String(selectedRow).padStart(2, '0');
  const seatStr = String(selectedSeat).padStart(2, '0');
  els.seatPreview.textContent = `${selectedRoom} • Row ${rowStr} • Seat ${seatStr}`;
}

function initManualModal() {
  els.openManualBtn.addEventListener('click', () => {
    const now = new Date();
    els.checkinTime.value = `Now • Today, ${formatTime(now)}`;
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
    showScanFeedback(`Saved: ${selectedRoom} • Row ${rowStr} • Seat ${seatStr}`, false);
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
      els.copyLabel.textContent = 'Copied to Clipboard';
      setTimeout(() => {
        els.copyLabel.textContent = 'Copy Anonymized Log';
      }, 2000);
    } catch {
      els.copyLabel.textContent = 'Copy Failed';
      setTimeout(() => {
        els.copyLabel.textContent = 'Copy Anonymized Log';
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
  const fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit' });
  els.reportWindowBadge.textContent = `${fmt.format(start)} – ${fmt.format(end)} (${records.length} seat${records.length === 1 ? '' : 's'})`;

  const payload = records.map((r) => ({
    room: r.room,
    row: Number(r.row),
    seat: Number(r.seat),
    ts: toLocalIsoMinute(new Date(r.date)),
  }));

  els.anonPayload.textContent = JSON.stringify(payload, null, 2);
}

async function sendReportEmail() {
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

  const lines = records.map(
    (r) =>
      `- ${toLocalIsoMinute(new Date(r.date))} | Room: ${r.room}, Row: ${r.row}, Seat: ${r.seat}`
  );

  const bodyText =
    `QRoom Anonymized 7-Day Seat Log (${toInputDate(start)} to ${toInputDate(end)})\n` +
    `No personal identifiers attached.\n\n` +
    (lines.length > 0 ? lines.join('\n') : 'No seats logged in this period.') +
    `\n\nJSON:\n${JSON.stringify(payload)}`;

  const params = new URLSearchParams();
  if (ccEmails.length > 0) params.set('cc', ccEmails.join(','));
  params.set('subject', 'QRoom Anonymized 7-Day Seat Log');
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
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

function formatDayLabel(d) {
  const today = new Date();
  const yesterday = addDays(today, -1);
  if (toInputDate(d) === toInputDate(today)) return 'Today';
  if (toInputDate(d) === toInputDate(yesterday)) return 'Yesterday';
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(d);
}
