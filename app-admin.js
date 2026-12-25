/**
 * ============================================================================
 * PORTAL ASISTEN PENCARIAN CEPAT - SDN LAYUNGSARI 2
 * Logika Panel Pengelolaan Admin - File: app-admin.js (v1.3.0)
 * ============================================================================
 * Pembaruan v1.3.0:
 * - Overlay animasi loading proses (simpan, tambah, edit, hapus, unggah, segarkan)
 *   yang tampil hingga daftar data terbaru selesai diperbarui di layar
 * - Penambahan otomatis protokol https:// untuk input URL tautan & pengumuman
 * - Dukungan edit teks Footer Website (footer_teks) dari Panel Admin
 * - Tetap mempertahankan seluruh fitur v1.1.0 (Bubble Maskot & Logo/Favicon)
 * ============================================================================
 */

(function (window, document) {
  'use strict';

  const CFG = window.PORTAL_CONFIG || {};
  const API = window.PortalAPI;

  const DEFAULT_BUBBLE_SETTINGS = {
    bubble_pagi: 'Mau cari layanan sekolah apa?',
    bubble_siang: 'Ketik keperluan Anda di bawah ya.',
    bubble_sore: 'Ada layanan yang bisa saya bantu cari?',
    bubble_malam: 'Butuh cek info atau berkas sekolah?',
    bubble_ketuk: [
      'Halo! Ketik kata kunci sederhana seperti "nilai" atau "berkas" ya.',
      'Malas mengetik? Cukup ketuk tombol warna-warni di bawah kolom cari!',
      'Mau bagikan link ke grup orang tua? Pakai ikon bagikan di kartu layanan.',
      'Tautan bertanda gembok khusus untuk Bapak/Ibu Guru SDN LAYUNGSARI 2.'
    ].join('\n')
  };

  const LOGO_CONFIG = {
    CANVAS_SIZE_PX: 256,
    MAX_UPLOAD_BYTES: 2 * 1024 * 1024,
    ALLOWED_TYPES: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
  };

  function UI() {
    return window.PortalUI;
  }

  /* ==========================================================================
   * 1. STATE PANEL ADMIN
   * ========================================================================== */

  const state = {
    isOpen: false,
    activeTab: 'links',
    dashboard: {
      settings: {},
      links: [],
      announcements: [],
      quickChips: [],
      searchLogs: [],
      stats: {},
      spreadsheetUrl: '',
      serverTime: ''
    },
    pendingMascot: null, // { base64Data, mimeType, fileName, originalBytes, finalBytes, width, height, skippedGif }
    pendingLogo: null,   // { base64Data, mimeType, fileName, originalBytes, finalBytes, sizePx }
    pendingDelete: null  // { onConfirm: async (confirmText) => string | void }
  };

  const dom = {};

  function cacheDom() {
    dom.publicView = document.getElementById('publicView');
    dom.adminView = document.getElementById('adminView');

    // Overlay Animasi Proses Admin
    dom.adminBusyOverlay = document.getElementById('adminBusyOverlay');
    dom.adminBusyTitle = document.getElementById('adminBusyTitle');
    dom.adminBusyMessage = document.getElementById('adminBusyMessage');

    // Topbar
    dom.adminTopTitle = document.getElementById('adminTopTitle');
    dom.adminSyncInfo = document.getElementById('adminSyncInfo');
    dom.adminRefreshBtn = document.getElementById('adminRefreshBtn');
    dom.adminSheetLink = document.getElementById('adminSheetLink');
    dom.adminBackToPublicBtn = document.getElementById('adminBackToPublicBtn');
    dom.adminLogoutBtn = document.getElementById('adminLogoutBtn');

    // Statistik
    dom.statTotalLinks = document.getElementById('statTotalLinks');
    dom.statActiveLinks = document.getElementById('statActiveLinks');
    dom.statTeacherLinks = document.getElementById('statTeacherLinks');
    dom.statLiveAnn = document.getElementById('statLiveAnn');
    dom.statTotalClicks = document.getElementById('statTotalClicks');
    dom.statFailedSearches = document.getElementById('statFailedSearches');

    // Tab Navigasi
    dom.tabButtons = document.querySelectorAll('.admin-tab');
    dom.tabPanels = document.querySelectorAll('.admin-tab-panel');

    // Tab 1: Tautan
    dom.adminLinkSearch = document.getElementById('adminLinkSearch');
    dom.adminLinkStatusFilter = document.getElementById('adminLinkStatusFilter');
    dom.addLinkBtn = document.getElementById('addLinkBtn');
    dom.adminLinksList = document.getElementById('adminLinksList');

    // Tab 2: Pengumuman
    dom.addAnnouncementBtn = document.getElementById('addAnnouncementBtn');
    dom.adminAnnouncementsList = document.getElementById('adminAnnouncementsList');

    // Tab 3: Tombol Cepat
    dom.addChipBtn = document.getElementById('addChipBtn');
    dom.adminChipsList = document.getElementById('adminChipsList');

    // Tab 4: Logo, Maskot, Footer & Tampilan
    dom.settingsForm = document.getElementById('settingsForm');
    dom.setNamaInstansi = document.getElementById('setNamaInstansi');
    dom.setSapaanAwal = document.getElementById('setSapaanAwal');
    dom.setSubjudul = document.getElementById('setSubjudul');
    dom.setFooterTeks = document.getElementById('setFooterTeks');
    dom.setLogoTampil = document.getElementById('setLogoTampil');
    dom.setMaskotAktif = document.getElementById('setMaskotAktif');
    dom.setMaskotBingkai = document.getElementById('setMaskotBingkai');
    dom.setBubblePagi = document.getElementById('setBubblePagi');
    dom.setBubbleSiang = document.getElementById('setBubbleSiang');
    dom.setBubbleSore = document.getElementById('setBubbleSore');
    dom.setBubbleMalam = document.getElementById('setBubbleMalam');
    dom.setBubbleKetuk = document.getElementById('setBubbleKetuk');
    dom.saveSettingsBtn = document.getElementById('saveSettingsBtn');

    // Maskot
    dom.adminMascotPreviewFrame = document.getElementById('adminMascotPreviewFrame');
    dom.adminMascotPreviewImg = document.getElementById('adminMascotPreviewImg');
    dom.adminMascotPlaceholder = document.getElementById('adminMascotPlaceholder');
    dom.pickMascotGalleryBtn = document.getElementById('pickMascotGalleryBtn');
    dom.pickMascotCameraBtn = document.getElementById('pickMascotCameraBtn');
    dom.mascotGalleryInput = document.getElementById('mascotGalleryInput');
    dom.mascotCameraInput = document.getElementById('mascotCameraInput');
    dom.mascotCompressBox = document.getElementById('mascotCompressBox');
    dom.mascotCompressMetrics = document.getElementById('mascotCompressMetrics');
    dom.uploadMascotConfirmBtn = document.getElementById('uploadMascotConfirmBtn');
    dom.cancelMascotSelectBtn = document.getElementById('cancelMascotSelectBtn');
    dom.removeMascotBtn = document.getElementById('removeMascotBtn');

    // Logo & Favicon
    dom.adminLogoPreviewImg = document.getElementById('adminLogoPreviewImg');
    dom.adminLogoPlaceholder = document.getElementById('adminLogoPlaceholder');
    dom.adminLogoStatusText = document.getElementById('adminLogoStatusText');
    dom.pickLogoGalleryBtn = document.getElementById('pickLogoGalleryBtn');
    dom.pickLogoCameraBtn = document.getElementById('pickLogoCameraBtn');
    dom.logoGalleryInput = document.getElementById('logoGalleryInput');
    dom.logoCameraInput = document.getElementById('logoCameraInput');
    dom.logoCompressBox = document.getElementById('logoCompressBox');
    dom.logoCompressMetrics = document.getElementById('logoCompressMetrics');
    dom.uploadLogoConfirmBtn = document.getElementById('uploadLogoConfirmBtn');
    dom.cancelLogoSelectBtn = document.getElementById('cancelLogoSelectBtn');
    dom.removeLogoBtn = document.getElementById('removeLogoBtn');

    // Tab 5: Keamanan & Log
    dom.passwordForm = document.getElementById('passwordForm');
    dom.currentAdminPass = document.getElementById('currentAdminPass');
    dom.newAdminPass = document.getElementById('newAdminPass');
    dom.newTeacherDefaultPass = document.getElementById('newTeacherDefaultPass');
    dom.savePasswordsBtn = document.getElementById('savePasswordsBtn');
    dom.clearSearchLogsBtn = document.getElementById('clearSearchLogsBtn');
    dom.adminSearchLogsList = document.getElementById('adminSearchLogsList');

    // Modal Login Admin
    dom.adminLoginForm = document.getElementById('adminLoginForm');
    dom.adminPassInput = document.getElementById('adminPassInput');
    dom.adminLoginError = document.getElementById('adminLoginError');
    dom.adminLoginSubmitBtn = document.getElementById('adminLoginSubmitBtn');

    // Modal Form Tautan
    dom.linkFormTitle = document.getElementById('linkFormTitle');
    dom.linkForm = document.getElementById('linkForm');
    dom.linkId = document.getElementById('linkId');
    dom.linkJudul = document.getElementById('linkJudul');
    dom.linkDeskripsi = document.getElementById('linkDeskripsi');
    dom.linkUrl = document.getElementById('linkUrl');
    dom.linkUrlReq = document.getElementById('linkUrlReq');
    dom.linkStatus = document.getElementById('linkStatus');
    dom.linkKategori = document.getElementById('linkKategori');
    dom.linkTeacherPassGroup = document.getElementById('linkTeacherPassGroup');
    dom.linkPasswordKhusus = document.getElementById('linkPasswordKhusus');
    dom.linkTags = document.getElementById('linkTags');
    dom.linkIkon = document.getElementById('linkIkon');
    dom.linkWarna = document.getElementById('linkWarna');
    dom.linkUrutan = document.getElementById('linkUrutan');
    dom.saveLinkBtn = document.getElementById('saveLinkBtn');

    // Modal Form Pengumuman
    dom.announcementFormTitle = document.getElementById('announcementFormTitle');
    dom.announcementForm = document.getElementById('announcementForm');
    dom.annId = document.getElementById('annId');
    dom.annLabel = document.getElementById('annLabel');
    dom.annTeks = document.getElementById('annTeks');
    dom.annUrl = document.getElementById('annUrl');
    dom.annMulai = document.getElementById('annMulai');
    dom.annSelesai = document.getElementById('annSelesai');
    dom.annAktif = document.getElementById('annAktif');
    dom.saveAnnouncementBtn = document.getElementById('saveAnnouncementBtn');

    // Modal Form Tombol Cepat
    dom.chipFormTitle = document.getElementById('chipFormTitle');
    dom.chipForm = document.getElementById('chipForm');
    dom.chipId = document.getElementById('chipId');
    dom.chipNama = document.getElementById('chipNama');
    dom.chipTargetKata = document.getElementById('chipTargetKata');
    dom.chipWarna = document.getElementById('chipWarna');
    dom.chipUrutan = document.getElementById('chipUrutan');
    dom.chipAktif = document.getElementById('chipAktif');
    dom.saveChipBtn = document.getElementById('saveChipBtn');

    // Modal Konfirmasi Hapus
    dom.confirmDeleteForm = document.getElementById('confirmDeleteForm');
    dom.confirmDeleteMessage = document.getElementById('confirmDeleteMessage');
    dom.confirmDeleteInput = document.getElementById('confirmDeleteInput');
    dom.confirmDeleteSubmitBtn = document.getElementById('confirmDeleteSubmitBtn');
  }

  /* ==========================================================================
   * 2. FUNGSI BANTU OVERLAY PROSES, AUTO-HTTPS & FORMAT
   * ========================================================================== */

  function showAdminBusy(title, message) {
    if (!dom.adminBusyOverlay) return;
    if (dom.adminBusyTitle) {
      dom.adminBusyTitle.textContent = title || 'Memproses Perubahan';
    }
    if (dom.adminBusyMessage) {
      dom.adminBusyMessage.textContent = message || 'Menyimpan data dan memperbarui tampilan...';
    }
    dom.adminBusyOverlay.classList.remove('hidden');
  }

  function updateAdminBusy(title, message) {
    if (!dom.adminBusyOverlay) return;
    if (title && dom.adminBusyTitle) dom.adminBusyTitle.textContent = title;
    if (message && dom.adminBusyMessage) dom.adminBusyMessage.textContent = message;
  }

  function hideAdminBusy() {
    if (!dom.adminBusyOverlay) return;
    dom.adminBusyOverlay.classList.add('hidden');
  }

  function normalizeUrlValue(rawUrl) {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return '';
    if (UI() && typeof UI().sanitizeHttpUrl === 'function') {
      return UI().sanitizeHttpUrl(trimmed);
    }
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (trimmed.indexOf('//') === 0) return 'https:' + trimmed;
    return 'https://' + trimmed;
  }

  function attachAutoHttpsOnBlur(inputEl) {
    if (!inputEl) return;
    inputEl.addEventListener('blur', function () {
      const normalized = normalizeUrlValue(inputEl.value);
      if (normalized && inputEl.value !== normalized) {
        inputEl.value = normalized;
      }
    });
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function toLocalDateTimeInput(dateObj) {
    const d = dateObj || new Date();
    const pad = function (num) { return String(num).padStart(2, '0'); };
    return (
      d.getFullYear() + '-' +
      pad(d.getMonth() + 1) + '-' +
      pad(d.getDate()) + 'T' +
      pad(d.getHours()) + ':' +
      pad(d.getMinutes())
    );
  }

  function formatReadableSchedule(isoStr) {
    if (!isoStr) return '-';
    return String(isoStr).replace('T', ' ') + ' WIB';
  }

  function setButtonLoading(btn, isLoading, loadingText) {
    if (!btn) return;
    if (isLoading) {
      if (!btn.dataset.origText) btn.dataset.origText = btn.textContent;
      btn.disabled = true;
      btn.textContent = loadingText || 'Menyimpan...';
    } else {
      btn.disabled = false;
      if (btn.dataset.origText) {
        btn.textContent = btn.dataset.origText;
        delete btn.dataset.origText;
      }
    }
  }

  function handleAdminError(err, fallbackMsg) {
    hideAdminBusy();
    const message = (err && err.message) || fallbackMsg || 'Terjadi kesalahan.';
    UI().showToast(message, 'error');

    if (err && err.code === 'UNAUTHORIZED') {
      exitAdminView(false);
      openLoginModal();
    }
  }

  function populateIconDropdown() {
    if (!dom.linkIkon) return;
    const options = CFG.ICON_OPTIONS || [
      { id: 'globe', label: 'Website Umum' }
    ];
    dom.linkIkon.innerHTML = options.map(function (opt) {
      return '<option value="' + UI().escapeHtml(opt.id) + '">' + UI().escapeHtml(opt.label) + '</option>';
    }).join('');
  }

  /* ==========================================================================
   * 3. PINTU MASUK ADMIN, LOGIN & PERPINDAHAN TAMPILAN
   * ========================================================================== */

  async function openEntry() {
    if (!API || !API.isConfigured()) {
      UI().showToast('URL Google Apps Script belum diisi di file config.js.', 'error');
      return;
    }

    if (API.getAdminToken()) {
      showAdminBusy('Membuka Panel Admin', 'Memeriksa sesi login tersimpan...');
      const isValid = await API.adminCheckSession();
      if (isValid) {
        enterAdminView();
        return;
      }
      hideAdminBusy();
    }

    openLoginModal();
  }

  function openLoginModal() {
    dom.adminPassInput.value = '';
    dom.adminPassInput.type = 'password';
    dom.adminLoginError.classList.add('hidden');
    dom.adminLoginError.textContent = '';
    UI().openModal('adminLoginModal');
    window.setTimeout(function () {
      dom.adminPassInput.focus();
    }, 80);
  }

  async function handleAdminLoginSubmit(e) {
    e.preventDefault();
    const pass = dom.adminPassInput.value.trim();
    if (!pass) {
      dom.adminLoginError.textContent = 'Password admin wajib diisi.';
      dom.adminLoginError.classList.remove('hidden');
      return;
    }

    dom.adminLoginError.classList.add('hidden');
    setButtonLoading(dom.adminLoginSubmitBtn, true, 'Memeriksa...');

    try {
      await API.adminLogin(pass);
      UI().closeModal('adminLoginModal');
      UI().showToast('Berhasil masuk ke Panel Admin.', 'success');
      enterAdminView();
    } catch (err) {
      dom.adminLoginError.textContent = err.message || 'Password admin salah.';
      dom.adminLoginError.classList.remove('hidden');
      dom.adminPassInput.select();
    } finally {
      setButtonLoading(dom.adminLoginSubmitBtn, false);
    }
  }

  function enterAdminView() {
    state.isOpen = true;
    dom.publicView.classList.add('hidden');
    dom.adminView.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });
    loadDashboardData({
      busyTitle: 'Memuat Panel Admin',
      busyMessage: 'Mengambil data terbaru dari server...'
    });
  }

  function exitAdminView(shouldReloadPublic) {
    state.isOpen = false;
    hideAdminBusy();
    ['linkFormModal', 'announcementFormModal', 'chipFormModal', 'confirmDeleteModal'].forEach(function (id) {
      UI().closeModal(id);
    });
    dom.adminView.classList.add('hidden');
    dom.publicView.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (shouldReloadPublic !== false && UI().reloadPublicData) {
      UI().reloadPublicData();
    }
  }

  async function handleLogout() {
    showAdminBusy('Keluar dari Panel Admin', 'Menutup sesi admin dengan aman...');
    try {
      await API.adminLogout();
    } finally {
      hideAdminBusy();
    }
    UI().showToast('Anda telah keluar dari Panel Admin.', 'info');
    exitAdminView(true);
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    dom.tabButtons.forEach(function (btn) {
      const active = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    dom.tabPanels.forEach(function (panel) {
      const active = panel.getAttribute('data-panel') === tabName;
      panel.classList.toggle('active', active);
    });
  }

  /* ==========================================================================
   * 4. PEMUATAN & RENDER DASHBOARD ADMIN
   * ========================================================================== */

  async function loadDashboardData(options) {
    const opts = options || {};
    const manageOwnBusy = !opts.externalBusy;

    dom.adminSyncInfo.textContent = 'Menyinkronkan data dari server...';
    dom.adminRefreshBtn.disabled = true;

    if (manageOwnBusy) {
      showAdminBusy(
        opts.busyTitle || 'Menyegarkan Data',
        opts.busyMessage || 'Mengambil perubahan terbaru dari server...'
      );
    }

    try {
      const data = await API.adminGetDashboard();
      state.dashboard = data;
      renderAllAdminSections();
      dom.adminSyncInfo.textContent = 'Terakhir diperbarui: ' + (data.serverTime || 'baru saja');
      return true;
    } catch (err) {
      dom.adminSyncInfo.textContent = 'Gagal memuat data server.';
      handleAdminError(err, 'Gagal memuat dashboard admin.');
      return false;
    } finally {
      dom.adminRefreshBtn.disabled = false;
      if (manageOwnBusy) {
        hideAdminBusy();
      }
    }
  }

  function renderAllAdminSections() {
    const d = state.dashboard;
    const stats = d.stats || {};
    const settings = d.settings || {};

    dom.adminTopTitle.textContent = 'Panel ' + (settings.nama_instansi || CFG.APP_NAME || 'SDN LAYUNGSARI 2');
    if (d.spreadsheetUrl) {
      dom.adminSheetLink.href = d.spreadsheetUrl;
      dom.adminSheetLink.classList.remove('hidden');
    } else {
      dom.adminSheetLink.classList.add('hidden');
    }

    if (UI().updateFavicon) {
      UI().updateFavicon(settings.logo_url || '');
    }

    // Statistik
    dom.statTotalLinks.textContent = stats.total_tautan || 0;
    dom.statActiveLinks.textContent = stats.tautan_aktif || 0;
    dom.statTeacherLinks.textContent = stats.tautan_guru || 0;
    dom.statLiveAnn.textContent = stats.pengumuman_berlangsung || 0;
    dom.statTotalClicks.textContent = stats.total_klik || 0;
    dom.statFailedSearches.textContent = stats.pencarian_gagal || 0;

    renderAdminLinks();
    renderAdminAnnouncements();
    renderAdminChips();
    renderAppearanceForm();
    renderSearchLogs();
  }

  /* --- TAB 1: DAFTAR TAUTAN --- */

  function getStatusBadgeHtml(status) {
    const s = String(status || 'Aktif');
    if (s === 'Guru') return '<span class="badge badge-guru">Khusus Guru</span>';
    if (s === 'Segera Dibuka') return '<span class="badge badge-soon">Segera Dibuka</span>';
    if (s === 'Disembunyikan') return '<span class="badge badge-hidden">Disembunyikan</span>';
    return '<span class="badge badge-active">Aktif</span>';
  }

  function renderAdminLinks() {
    const links = state.dashboard.links || [];
    const kw = String(dom.adminLinkSearch.value || '').trim().toLowerCase();
    const filterStatus = dom.adminLinkStatusFilter.value || 'ALL';

    const filtered = links.filter(function (item) {
      if (filterStatus !== 'ALL' && item.status !== filterStatus) return false;
      if (!kw) return true;
      const hay = [item.judul, item.deskripsi, item.url, item.kategori, item.tags].join(' ').toLowerCase();
      return hay.indexOf(kw) !== -1;
    });

    if (!filtered.length) {
      dom.adminLinksList.innerHTML =
        '<div class="admin-empty-box">Belum ada tautan yang cocok dengan filter saat ini.</div>';
      return;
    }

    dom.adminLinksList.innerHTML = filtered.map(function (item) {
      const esc = UI().escapeHtml;
      const isGuru = item.status === 'Guru';
      const passInfo = isGuru
        ? (item.password_khusus ? 'Password khusus aktif' : 'Password bawaan Guru')
        : '';
      const safeHref = normalizeUrlValue(item.url);

      return (
        '<div class="admin-item-card">' +
          '<div class="admin-item-main">' +
            '<div class="admin-item-head">' +
              '<h4 class="admin-item-title">' + esc(item.judul) + '</h4>' +
              getStatusBadgeHtml(item.status) +
              (item.kategori ? '<span class="badge badge-cat">' + esc(item.kategori) + '</span>' : '') +
            '</div>' +
            (item.deskripsi ? '<p class="admin-item-desc">' + esc(item.deskripsi) + '</p>' : '') +
            (safeHref ? '<a class="admin-item-url" href="' + esc(safeHref) + '" target="_blank" rel="noopener noreferrer">' + esc(safeHref) + '</a>' : '') +
            '<div class="admin-item-meta">' +
              '<span>Urutan: #' + esc(item.urutan) + '</span>' +
              '<span>Klik: ' + esc(item.klik || 0) + 'x</span>' +
              (item.tags ? '<span>Tags: ' + esc(item.tags) + '</span>' : '') +
              (passInfo ? '<span>Keamanan: ' + esc(passInfo) + '</span>' : '') +
            '</div>' +
          '</div>' +
          '<div class="admin-item-actions">' +
            '<button type="button" class="btn btn-ghost btn-sm" data-admin-action="edit-link" data-id="' + esc(item.id) + '">Edit</button>' +
            '<button type="button" class="btn btn-danger-soft btn-sm" data-admin-action="delete-link" data-id="' + esc(item.id) + '">Hapus</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  /* --- TAB 2: PENGUMUMAN BERJADWAL --- */

  function getAnnouncementStateBadge(statusWaktu) {
    if (statusWaktu === 'Berlangsung') return '<span class="badge badge-live">Sedang Berlangsung</span>';
    if (statusWaktu === 'Terjadwal') return '<span class="badge badge-scheduled">Terjadwal</span>';
    if (statusWaktu === 'Kedaluwarsa') return '<span class="badge badge-expired">Kedaluwarsa (Otomatis Hilang)</span>';
    return '<span class="badge badge-inactive">Nonaktif</span>';
  }

  function renderAdminAnnouncements() {
    const list = state.dashboard.announcements || [];
    if (!list.length) {
      dom.adminAnnouncementsList.innerHTML =
        '<div class="admin-empty-box">Belum ada jadwal pengumuman. Klik "+ Tambah Pengumuman" untuk membuat pengumuman berjadwal.</div>';
      return;
    }

    dom.adminAnnouncementsList.innerHTML = list.map(function (item) {
      const esc = UI().escapeHtml;
      const safeHref = normalizeUrlValue(item.url);
      return (
        '<div class="admin-item-card">' +
          '<div class="admin-item-main">' +
            '<div class="admin-item-head">' +
              '<h4 class="admin-item-title">' + esc(item.label || 'Sedang Berlangsung') + '</h4>' +
              getAnnouncementStateBadge(item.status_waktu) +
            '</div>' +
            '<p class="admin-item-desc">' + esc(item.teks) + '</p>' +
            (safeHref ? '<a class="admin-item-url" href="' + esc(safeHref) + '" target="_blank" rel="noopener noreferrer">' + esc(safeHref) + '</a>' : '') +
            '<div class="admin-item-meta">' +
              '<span>Mulai: ' + esc(formatReadableSchedule(item.mulai)) + '</span>' +
              '<span>Berakhir: ' + esc(formatReadableSchedule(item.selesai)) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="admin-item-actions">' +
            '<button type="button" class="btn btn-ghost btn-sm" data-admin-action="edit-ann" data-id="' + esc(item.id) + '">Edit</button>' +
            '<button type="button" class="btn btn-danger-soft btn-sm" data-admin-action="delete-ann" data-id="' + esc(item.id) + '">Hapus</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  /* --- TAB 3: TOMBOL CEPAT (QUICK CHIPS) --- */

  function renderAdminChips() {
    const list = state.dashboard.quickChips || [];
    if (!list.length) {
      dom.adminChipsList.innerHTML =
        '<div class="admin-empty-box">Belum ada Tombol Cepat. Tambahkan agar orang tua bisa memilih layanan dengan 1 sentuhan.</div>';
      return;
    }

    dom.adminChipsList.innerHTML = list.map(function (item) {
      const esc = UI().escapeHtml;
      const color = UI().sanitizeColor(item.warna);
      return (
        '<div class="admin-item-card">' +
          '<div class="admin-item-main">' +
            '<div class="admin-item-head">' +
              '<span class="quick-chip chip-' + color + '" style="pointer-events:none;">' + esc(item.nama) + '</span>' +
              (item.aktif
                ? '<span class="badge badge-active">Tampil</span>'
                : '<span class="badge badge-hidden">Disembunyikan</span>') +
            '</div>' +
            '<div class="admin-item-meta">' +
              '<span>Target kata kunci: <strong>' + esc(item.target_kata) + '</strong></span>' +
              '<span>Urutan: #' + esc(item.urutan) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="admin-item-actions">' +
            '<button type="button" class="btn btn-ghost btn-sm" data-admin-action="edit-chip" data-id="' + esc(item.id) + '">Edit</button>' +
            '<button type="button" class="btn btn-danger-soft btn-sm" data-admin-action="delete-chip" data-id="' + esc(item.id) + '">Hapus</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  /* --- TAB 4: LOGO, MASKOT, FOOTER & PENGATURAN TAMPILAN --- */

  function updateMascotPreviewVisual(imageUrl, frameStyle) {
    const isCircle = frameStyle === 'lingkaran';
    dom.adminMascotPreviewFrame.classList.toggle('frame-lingkaran', isCircle);
    dom.adminMascotPreviewFrame.classList.toggle('frame-bebas', !isCircle);

    if (imageUrl) {
      dom.adminMascotPreviewImg.src = imageUrl;
      dom.adminMascotPreviewImg.classList.remove('hidden');
      dom.adminMascotPlaceholder.classList.add('hidden');
    } else {
      dom.adminMascotPreviewImg.removeAttribute('src');
      dom.adminMascotPreviewImg.classList.add('hidden');
      dom.adminMascotPlaceholder.classList.remove('hidden');
    }
  }

  function updateLogoPreviewVisual(logoUrl, isPending) {
    if (logoUrl) {
      dom.adminLogoPreviewImg.src = logoUrl;
      dom.adminLogoPreviewImg.classList.remove('hidden');
      dom.adminLogoPlaceholder.classList.add('hidden');
      dom.adminLogoStatusText.textContent = isPending
        ? 'Pratinjau logo baru (belum diunggah)'
        : 'Aktif sebagai Logo Header & Favicon tab';
    } else {
      dom.adminLogoPreviewImg.removeAttribute('src');
      dom.adminLogoPreviewImg.classList.add('hidden');
      dom.adminLogoPlaceholder.classList.remove('hidden');
      dom.adminLogoStatusText.textContent = 'Menggunakan ikon bawaan portal';
    }
  }

  function renderAppearanceForm() {
    const s = state.dashboard.settings || {};
    const schoolName = s.nama_instansi || CFG.APP_NAME || 'SDN LAYUNGSARI 2';

    dom.setNamaInstansi.value = schoolName;
    dom.setSapaanAwal.value = s.sapaan_awal !== undefined ? s.sapaan_awal : (CFG.DEFAULT_GREETING || '');
    dom.setSubjudul.value = s.subjudul !== undefined ? s.subjudul : (CFG.APP_SUBTITLE || '');
    if (dom.setFooterTeks) {
      dom.setFooterTeks.value = s.footer_teks !== undefined
        ? s.footer_teks
        : ('Portal Layanan Digital ' + schoolName);
    }
    dom.setLogoTampil.checked = s.logo_tampil !== false;
    dom.setMaskotAktif.checked = s.maskot_aktif !== false;
    dom.setMaskotBingkai.value = s.maskot_bingkai === 'lingkaran' ? 'lingkaran' : 'bebas';

    // Kalimat Bubble Maskot
    dom.setBubblePagi.value = s.bubble_pagi !== undefined ? s.bubble_pagi : DEFAULT_BUBBLE_SETTINGS.bubble_pagi;
    dom.setBubbleSiang.value = s.bubble_siang !== undefined ? s.bubble_siang : DEFAULT_BUBBLE_SETTINGS.bubble_siang;
    dom.setBubbleSore.value = s.bubble_sore !== undefined ? s.bubble_sore : DEFAULT_BUBBLE_SETTINGS.bubble_sore;
    dom.setBubbleMalam.value = s.bubble_malam !== undefined ? s.bubble_malam : DEFAULT_BUBBLE_SETTINGS.bubble_malam;
    dom.setBubbleKetuk.value = s.bubble_ketuk !== undefined ? s.bubble_ketuk : DEFAULT_BUBBLE_SETTINGS.bubble_ketuk;

    // Pratinjau Maskot
    if (!state.pendingMascot) {
      updateMascotPreviewVisual(s.maskot_url || '', dom.setMaskotBingkai.value);
      dom.mascotCompressBox.classList.add('hidden');
    }
    dom.removeMascotBtn.classList.toggle('hidden', !s.maskot_url);

    // Pratinjau Logo Website & Favicon
    if (!state.pendingLogo) {
      updateLogoPreviewVisual(s.logo_url || '', false);
      dom.logoCompressBox.classList.add('hidden');
    }
    dom.removeLogoBtn.classList.toggle('hidden', !s.logo_url);
  }

  /* --- TAB 5: LOG PENCARIAN KOSONG --- */

  function renderSearchLogs() {
    const logs = state.dashboard.searchLogs || [];
    dom.clearSearchLogsBtn.disabled = logs.length === 0;

    if (!logs.length) {
      dom.adminSearchLogsList.innerHTML =
        '<div class="admin-empty-box">Belum ada catatan pencarian gagal. Semua pencarian pengunjung sudah menemukan hasil!</div>';
      return;
    }

    dom.adminSearchLogsList.innerHTML = logs.map(function (item) {
      const esc = UI().escapeHtml;
      return (
        '<div class="search-log-row">' +
          '<div>' +
            '<div class="search-log-kw">"' + esc(item.kata_kunci) + '"</div>' +
            '<div class="search-log-meta">Terakhir dicari: ' + esc(item.terakhir_dicari || '-') + '</div>' +
          '</div>' +
          '<span class="search-log-count">' + esc(item.jumlah) + 'x dicari</span>' +
        '</div>'
      );
    }).join('');
  }

  /* ==========================================================================
   * 5. MODAL CRUD: TAUTAN, PENGUMUMAN, TOMBOL CEPAT (DENGAN OVERLAY PROSES)
   * ========================================================================== */

  function syncLinkFormStatusFields() {
    const status = dom.linkStatus.value;
    const isTeacher = status === 'Guru';
    const isComingSoon = status === 'Segera Dibuka';

    dom.linkTeacherPassGroup.classList.toggle('hidden', !isTeacher);
    dom.linkUrl.required = !isComingSoon;
    dom.linkUrlReq.classList.toggle('hidden', isComingSoon);
  }

  function openLinkModal(linkItem) {
    const isEdit = Boolean(linkItem);
    dom.linkFormTitle.textContent = isEdit ? 'Edit Tautan' : 'Tambah Tautan Baru';

    dom.linkId.value = isEdit ? (linkItem.id || '') : '';
    dom.linkJudul.value = isEdit ? (linkItem.judul || '') : '';
    dom.linkDeskripsi.value = isEdit ? (linkItem.deskripsi || '') : '';
    dom.linkUrl.value = isEdit ? (linkItem.url || '') : '';
    dom.linkStatus.value = isEdit ? (linkItem.status || 'Aktif') : 'Aktif';
    dom.linkKategori.value = isEdit ? (linkItem.kategori || '') : '';
    dom.linkPasswordKhusus.value = isEdit ? (linkItem.password_khusus || '') : '';
    dom.linkPasswordKhusus.type = 'password';
    dom.linkTags.value = isEdit ? (linkItem.tags || '') : '';
    dom.linkIkon.value = isEdit ? (linkItem.ikon || 'globe') : 'globe';
    dom.linkWarna.value = isEdit ? UI().sanitizeColor(linkItem.warna) : 'blue';
    dom.linkUrutan.value = isEdit ? (linkItem.urutan || 1) : ((state.dashboard.links || []).length + 1);

    syncLinkFormStatusFields();
    UI().openModal('linkFormModal');
    window.setTimeout(function () { dom.linkJudul.focus(); }, 70);
  }

  async function handleSaveLinkSubmit(e) {
    e.preventDefault();

    const normalizedUrl = normalizeUrlValue(dom.linkUrl.value);
    dom.linkUrl.value = normalizedUrl;

    const status = dom.linkStatus.value;
    if (status !== 'Segera Dibuka' && !normalizedUrl) {
      UI().showToast('Alamat URL website wajib diisi.', 'error');
      dom.linkUrl.focus();
      return;
    }

    const isEdit = Boolean(dom.linkId.value.trim());
    const item = {
      id: dom.linkId.value.trim(),
      judul: dom.linkJudul.value.trim(),
      deskripsi: dom.linkDeskripsi.value.trim(),
      url: normalizedUrl,
      status: status,
      kategori: dom.linkKategori.value.trim(),
      password_khusus: status === 'Guru' ? dom.linkPasswordKhusus.value.trim() : '',
      tags: dom.linkTags.value.trim(),
      ikon: dom.linkIkon.value,
      warna: dom.linkWarna.value,
      urutan: Number(dom.linkUrutan.value) || 1
    };

    setButtonLoading(dom.saveLinkBtn, true, 'Menyimpan...');
    showAdminBusy(
      isEdit ? 'Memperbarui Tautan' : 'Menambahkan Tautan',
      'Menyimpan data tautan ke server...'
    );

    try {
      const res = await API.adminSaveLink(item);
      UI().closeModal('linkFormModal');
      updateAdminBusy('Memperbarui Daftar', 'Menampilkan perubahan terbaru...');
      await loadDashboardData({ externalBusy: true });
      hideAdminBusy();
      UI().showToast(res.message || 'Tautan berhasil disimpan.', 'success');
    } catch (err) {
      handleAdminError(err, 'Gagal menyimpan tautan.');
    } finally {
      setButtonLoading(dom.saveLinkBtn, false);
      hideAdminBusy();
    }
  }

  function openAnnouncementModal(annItem) {
    const isEdit = Boolean(annItem);
    dom.announcementFormTitle.textContent = isEdit ? 'Edit Jadwal Pengumuman' : 'Tambah Pengumuman Berjadwal';

    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    dom.annId.value = isEdit ? (annItem.id || '') : '';
    dom.annLabel.value = isEdit ? (annItem.label || 'Sedang Berlangsung') : 'Sedang Berlangsung';
    dom.annTeks.value = isEdit ? (annItem.teks || '') : '';
    dom.annUrl.value = isEdit ? (annItem.url || '') : '';
    dom.annMulai.value = isEdit && annItem.mulai ? annItem.mulai : toLocalDateTimeInput(now);
    dom.annSelesai.value = isEdit && annItem.selesai ? annItem.selesai : toLocalDateTimeInput(nextWeek);
    dom.annAktif.checked = isEdit ? (annItem.aktif !== false) : true;

    UI().openModal('announcementFormModal');
    window.setTimeout(function () { dom.annTeks.focus(); }, 70);
  }

  async function handleSaveAnnouncementSubmit(e) {
    e.preventDefault();

    const normalizedUrl = normalizeUrlValue(dom.annUrl.value);
    dom.annUrl.value = normalizedUrl;

    const isEdit = Boolean(dom.annId.value.trim());
    const item = {
      id: dom.annId.value.trim(),
      label: dom.annLabel.value.trim() || 'Sedang Berlangsung',
      teks: dom.annTeks.value.trim(),
      url: normalizedUrl,
      mulai: dom.annMulai.value,
      selesai: dom.annSelesai.value,
      aktif: dom.annAktif.checked
    };

    if (item.mulai && item.selesai && item.selesai <= item.mulai) {
      UI().showToast('Waktu berakhir harus lebih lambat dari waktu mulai.', 'error');
      return;
    }

    setButtonLoading(dom.saveAnnouncementBtn, true, 'Menyimpan...');
    showAdminBusy(
      isEdit ? 'Memperbarui Pengumuman' : 'Menambahkan Pengumuman',
      'Menyimpan jadwal pengumuman ke server...'
    );

    try {
      const res = await API.adminSaveAnnouncement(item);
      UI().closeModal('announcementFormModal');
      updateAdminBusy('Memperbarui Jadwal', 'Menampilkan jadwal pengumuman terbaru...');
      await loadDashboardData({ externalBusy: true });
      hideAdminBusy();
      UI().showToast(res.message || 'Jadwal pengumuman berhasil disimpan.', 'success');
    } catch (err) {
      handleAdminError(err, 'Gagal menyimpan pengumuman.');
    } finally {
      setButtonLoading(dom.saveAnnouncementBtn, false);
      hideAdminBusy();
    }
  }

  function openChipModal(chipItem) {
    const isEdit = Boolean(chipItem);
    dom.chipFormTitle.textContent = isEdit ? 'Edit Tombol Cepat' : 'Tambah Tombol Cepat';

    dom.chipId.value = isEdit ? (chipItem.id || '') : '';
    dom.chipNama.value = isEdit ? (chipItem.nama || '') : '';
    dom.chipTargetKata.value = isEdit ? (chipItem.target_kata || '') : '';
    dom.chipWarna.value = isEdit ? UI().sanitizeColor(chipItem.warna) : 'blue';
    dom.chipUrutan.value = isEdit ? (chipItem.urutan || 1) : ((state.dashboard.quickChips || []).length + 1);
    dom.chipAktif.checked = isEdit ? (chipItem.aktif !== false) : true;

    UI().openModal('chipFormModal');
    window.setTimeout(function () { dom.chipNama.focus(); }, 70);
  }

  async function handleSaveChipSubmit(e) {
    e.preventDefault();
    const isEdit = Boolean(dom.chipId.value.trim());
    const item = {
      id: dom.chipId.value.trim(),
      nama: dom.chipNama.value.trim(),
      target_kata: dom.chipTargetKata.value.trim(),
      warna: dom.chipWarna.value,
      urutan: Number(dom.chipUrutan.value) || 1,
      aktif: dom.chipAktif.checked
    };

    setButtonLoading(dom.saveChipBtn, true, 'Menyimpan...');
    showAdminBusy(
      isEdit ? 'Memperbarui Tombol Cepat' : 'Menambahkan Tombol Cepat',
      'Menyimpan urutan dan warna tombol cepat...'
    );

    try {
      const res = await API.adminSaveQuickChip(item);
      UI().closeModal('chipFormModal');
      updateAdminBusy('Memperbarui Daftar', 'Menampilkan tombol cepat terbaru...');
      await loadDashboardData({ externalBusy: true });
      hideAdminBusy();
      UI().showToast(res.message || 'Tombol cepat berhasil disimpan.', 'success');
    } catch (err) {
      handleAdminError(err, 'Gagal menyimpan tombol cepat.');
    } finally {
      setButtonLoading(dom.saveChipBtn, false);
      hideAdminBusy();
    }
  }

  /* ==========================================================================
   * 6. KONFIRMASI HAPUS KETIK "hapus" (DENGAN OVERLAY PROSES)
   * ========================================================================== */

  function openConfirmDeleteModal(message, onConfirm) {
    state.pendingDelete = { onConfirm: onConfirm };
    dom.confirmDeleteMessage.textContent = message;
    dom.confirmDeleteInput.value = '';
    dom.confirmDeleteSubmitBtn.disabled = true;
    UI().openModal('confirmDeleteModal');
    window.setTimeout(function () { dom.confirmDeleteInput.focus(); }, 70);
  }

  async function handleConfirmDeleteSubmit(e) {
    e.preventDefault();
    const typed = dom.confirmDeleteInput.value.trim();
    if (typed.toLowerCase() !== 'hapus' || !state.pendingDelete) return;

    setButtonLoading(dom.confirmDeleteSubmitBtn, true, 'Menghapus...');
    showAdminBusy('Menghapus Data', 'Menghapus data secara permanen di server...');

    try {
      const successMsg = await state.pendingDelete.onConfirm(typed);
      UI().closeModal('confirmDeleteModal');
      state.pendingDelete = null;
      updateAdminBusy('Memperbarui Tampilan', 'Menyegarkan data panel admin...');
      await loadDashboardData({ externalBusy: true });
      hideAdminBusy();
      if (successMsg) {
        UI().showToast(successMsg, 'success');
      }
    } catch (err) {
      handleAdminError(err, 'Gagal menghapus data.');
    } finally {
      setButtonLoading(dom.confirmDeleteSubmitBtn, false);
      dom.confirmDeleteSubmitBtn.disabled = dom.confirmDeleteInput.value.trim().toLowerCase() !== 'hapus';
      hideAdminBusy();
    }
  }

  /* ==========================================================================
   * 7. PENGATURAN TAMPILAN, KOMPRESI MASKOT & KOMPRESI LOGO/FAVICON
   * ========================================================================== */

  async function handleSaveSettingsSubmit(e) {
    e.preventDefault();
    const payload = {
      nama_instansi: dom.setNamaInstansi.value.trim(),
      sapaan_awal: dom.setSapaanAwal.value.trim(),
      subjudul: dom.setSubjudul.value.trim(),
      footer_teks: dom.setFooterTeks ? dom.setFooterTeks.value.trim() : '',
      logo_tampil: dom.setLogoTampil.checked,
      maskot_aktif: dom.setMaskotAktif.checked,
      maskot_bingkai: dom.setMaskotBingkai.value,
      bubble_pagi: dom.setBubblePagi.value.trim(),
      bubble_siang: dom.setBubbleSiang.value.trim(),
      bubble_sore: dom.setBubbleSore.value.trim(),
      bubble_malam: dom.setBubbleMalam.value.trim(),
      bubble_ketuk: dom.setBubbleKetuk.value.replace(/\r\n/g, '\n').trim()
    };

    setButtonLoading(dom.saveSettingsBtn, true, 'Menyimpan...');
    showAdminBusy('Menyimpan Pengaturan', 'Memperbarui identitas, footer, dan sapaan maskot...');

    try {
      const res = await API.adminSaveSettings(payload);
      updateAdminBusy('Memperbarui Tampilan', 'Menyinkronkan pengaturan terbaru...');
      await loadDashboardData({ externalBusy: true });
      hideAdminBusy();
      UI().showToast(res.message || 'Pengaturan tampilan, footer, & sapaan maskot disimpan.', 'success');
    } catch (err) {
      handleAdminError(err, 'Gagal menyimpan pengaturan.');
    } finally {
      setButtonLoading(dom.saveSettingsBtn, false);
      hideAdminBusy();
    }
  }

  function readFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(new Error('Gagal membaca file gambar.')); };
      reader.readAsDataURL(file);
    });
  }

  function loadImageElement(src) {
    return new Promise(function (resolve, reject) {
      const img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('File gambar rusak atau tidak didukung.')); };
      img.src = src;
    });
  }

  function estimateBase64Bytes(dataUrl) {
    const idx = dataUrl.indexOf(',');
    const b64 = idx !== -1 ? dataUrl.slice(idx + 1) : dataUrl;
    return Math.ceil((b64.length * 3) / 4);
  }

  /* --- A. KOMPRESI & UNGGAH MASKOT --- */

  async function processMascotFile(file) {
    if (!file) return;

    const allowed = CFG.MASCOT_ALLOWED_TYPES || ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'];
    const mime = String(file.type || '').toLowerCase();
    if (allowed.indexOf(mime) === -1) {
      UI().showToast('Format gambar maskot harus PNG, JPG, WebP, atau GIF.', 'error');
      return;
    }

    const maxBytes = Number(CFG.MASCOT_MAX_UPLOAD_BYTES) || (4 * 1024 * 1024);

    try {
      const originalDataUrl = await readFileAsDataUrl(file);
      const originalBytes = file.size;

      // Khusus GIF: lewati kompresi canvas agar animasinya tetap hidup
      if (mime === 'image/gif') {
        if (originalBytes > maxBytes) {
          UI().showToast('Ukuran GIF melebihi batas maksimal 4 MB.', 'error');
          return;
        }

        state.pendingMascot = {
          base64Data: originalDataUrl,
          mimeType: 'image/gif',
          fileName: file.name || 'maskot.gif',
          originalBytes: originalBytes,
          finalBytes: originalBytes,
          skippedGif: true
        };

        updateMascotPreviewVisual(originalDataUrl, dom.setMaskotBingkai.value);
        dom.mascotCompressMetrics.innerHTML =
          '<strong>Mode GIF Animasi:</strong> Kompresi otomatis dilewati agar gerakan animasi tetap utuh.<br>' +
          'Ukuran file: <strong>' + formatBytes(originalBytes) + '</strong>';
        dom.mascotCompressBox.classList.remove('hidden');
        return;
      }

      const img = await loadImageElement(originalDataUrl);
      const maxDim = Number(CFG.MASCOT_MAX_DIMENSION_PX) || 640;
      const quality = Number(CFG.MASCOT_COMPRESS_QUALITY) || 0.85;

      let targetW = img.naturalWidth || img.width;
      let targetH = img.naturalHeight || img.height;

      if (targetW > maxDim || targetH > maxDim) {
        if (targetW >= targetH) {
          targetH = Math.round((targetH * maxDim) / targetW);
          targetW = maxDim;
        } else {
          targetW = Math.round((targetW * maxDim) / targetH);
          targetH = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const preferredOutMime = (mime === 'image/jpeg' || mime === 'image/jpg') ? 'image/jpeg' : 'image/webp';
      let compressedDataUrl = canvas.toDataURL(preferredOutMime, quality);
      let finalMime = preferredOutMime;

      if (preferredOutMime === 'image/webp' && compressedDataUrl.indexOf('data:image/webp') !== 0) {
        compressedDataUrl = canvas.toDataURL('image/png');
        finalMime = 'image/png';
      }

      let finalBytes = estimateBase64Bytes(compressedDataUrl);
      let finalDataUrl = compressedDataUrl;

      if (finalBytes >= originalBytes && targetW === img.naturalWidth && targetH === img.naturalHeight) {
        finalDataUrl = originalDataUrl;
        finalBytes = originalBytes;
        finalMime = mime;
      }

      if (finalBytes > maxBytes) {
        UI().showToast('Ukuran gambar masih terlalu besar (maksimal 4 MB). Coba pilih gambar lain.', 'error');
        return;
      }

      const savedPercent = originalBytes > 0
        ? Math.max(0, Math.round(((originalBytes - finalBytes) / originalBytes) * 100))
        : 0;

      const ext = finalMime === 'image/webp' ? '.webp' : (finalMime === 'image/jpeg' ? '.jpg' : '.png');
      const baseName = (file.name || 'maskot').replace(/\.[^.]+$/, '');

      state.pendingMascot = {
        base64Data: finalDataUrl,
        mimeType: finalMime,
        fileName: baseName + ext,
        originalBytes: originalBytes,
        finalBytes: finalBytes,
        width: targetW,
        height: targetH,
        skippedGif: false
      };

      updateMascotPreviewVisual(finalDataUrl, dom.setMaskotBingkai.value);
      dom.mascotCompressMetrics.innerHTML =
        '<strong>Kompresi Otomatis Selesai (' + targetW + ' &times; ' + targetH + ' px)</strong><br>' +
        'Sebelum: <strong>' + formatBytes(originalBytes) + '</strong> &rarr; ' +
        'Sesudah: <strong>' + formatBytes(finalBytes) + '</strong> ' +
        (savedPercent > 0 ? '(Hemat ' + savedPercent + '%)' : '(Ukuran sudah optimal)');
      dom.mascotCompressBox.classList.remove('hidden');
    } catch (err) {
      UI().showToast(err.message || 'Gagal memproses gambar maskot.', 'error');
    }
  }

  function clearPendingMascot() {
    state.pendingMascot = null;
    dom.mascotGalleryInput.value = '';
    dom.mascotCameraInput.value = '';
    dom.mascotCompressBox.classList.add('hidden');
    const savedUrl = (state.dashboard.settings && state.dashboard.settings.maskot_url) || '';
    updateMascotPreviewVisual(savedUrl, dom.setMaskotBingkai.value);
  }

  async function handleConfirmUploadMascot() {
    if (!state.pendingMascot) return;

    setButtonLoading(dom.uploadMascotConfirmBtn, true, 'Mengunggah...');
    showAdminBusy('Mengunggah Maskot', 'Menyimpan ilustrasi maskot ke Google Drive...');

    try {
      const m = state.pendingMascot;
      const res = await API.adminUploadMascot(m.base64Data, m.mimeType, m.fileName);
      state.pendingMascot = null;
      dom.mascotGalleryInput.value = '';
      dom.mascotCameraInput.value = '';
      dom.mascotCompressBox.classList.add('hidden');
      updateAdminBusy('Memasang Maskot', 'Memperbarui pratinjau portal...');
      await loadDashboardData({ externalBusy: true });
      hideAdminBusy();
      UI().showToast(res.message || 'Maskot baru berhasil dipasang!', 'success');
    } catch (err) {
      handleAdminError(err, 'Gagal mengunggah gambar maskot.');
    } finally {
      setButtonLoading(dom.uploadMascotConfirmBtn, false);
      hideAdminBusy();
    }
  }

  function handleRemoveMascot() {
    openConfirmDeleteModal(
      'Maskot kustom yang sedang terpasang akan dihapus dan tampilan kembali memakai ilustrasi bawaan.',
      async function () {
        const res = await API.adminRemoveMascot();
        state.pendingMascot = null;
        return res.message || 'Maskot kustom berhasil dihapus.';
      }
    );
  }

  /* --- B. KOMPRESI PERSEGI & UNGGAH LOGO WEBSITE / FAVICON --- */

  async function processLogoFile(file) {
    if (!file) return;

    const mime = String(file.type || '').toLowerCase();
    if (LOGO_CONFIG.ALLOWED_TYPES.indexOf(mime) === -1) {
      UI().showToast('Format logo website harus PNG, JPG, atau WebP.', 'error');
      return;
    }

    try {
      const originalDataUrl = await readFileAsDataUrl(file);
      const originalBytes = file.size;
      const img = await loadImageElement(originalDataUrl);

      const size = LOGO_CONFIG.CANVAS_SIZE_PX;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, size, size);

      const srcW = img.naturalWidth || img.width;
      const srcH = img.naturalHeight || img.height;
      const padding = 8;
      const maxInner = size - padding * 2;
      const scale = Math.min(maxInner / srcW, maxInner / srcH);
      const drawW = Math.round(srcW * scale);
      const drawH = Math.round(srcH * scale);
      const offsetX = Math.round((size - drawW) / 2);
      const offsetY = Math.round((size - drawH) / 2);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      const finalDataUrl = canvas.toDataURL('image/png');
      const finalBytes = estimateBase64Bytes(finalDataUrl);

      if (finalBytes > LOGO_CONFIG.MAX_UPLOAD_BYTES) {
        UI().showToast('Ukuran logo melebihi batas maksimal 2 MB.', 'error');
        return;
      }

      const savedPercent = originalBytes > 0
        ? Math.max(0, Math.round(((originalBytes - finalBytes) / originalBytes) * 100))
        : 0;
      const baseName = (file.name || 'logo-sekolah').replace(/\.[^.]+$/, '');

      state.pendingLogo = {
        base64Data: finalDataUrl,
        mimeType: 'image/png',
        fileName: baseName + '.png',
        originalBytes: originalBytes,
        finalBytes: finalBytes,
        sizePx: size
      };

      updateLogoPreviewVisual(finalDataUrl, true);
      dom.logoCompressMetrics.innerHTML =
        '<strong>Optimasi Logo &amp; Favicon Selesai (' + size + ' &times; ' + size + ' px PNG)</strong><br>' +
        'Sebelum: <strong>' + formatBytes(originalBytes) + '</strong> &rarr; ' +
        'Sesudah: <strong>' + formatBytes(finalBytes) + '</strong> ' +
        (savedPercent > 0 ? '(Hemat ' + savedPercent + '%)' : '(Siap pasang)');
      dom.logoCompressBox.classList.remove('hidden');
    } catch (err) {
      UI().showToast(err.message || 'Gagal memproses gambar logo.', 'error');
    }
  }

  function clearPendingLogo() {
    state.pendingLogo = null;
    dom.logoGalleryInput.value = '';
    dom.logoCameraInput.value = '';
    dom.logoCompressBox.classList.add('hidden');
    const savedLogoUrl = (state.dashboard.settings && state.dashboard.settings.logo_url) || '';
    updateLogoPreviewVisual(savedLogoUrl, false);
  }

  async function handleConfirmUploadLogo() {
    if (!state.pendingLogo) return;

    setButtonLoading(dom.uploadLogoConfirmBtn, true, 'Mengunggah...');
    showAdminBusy('Mengunggah Logo & Favicon', 'Menyimpan logo website ke Google Drive...');

    try {
      const l = state.pendingLogo;
      const res = await API.adminUploadLogo(l.base64Data, l.mimeType, l.fileName);
      state.pendingLogo = null;
      dom.logoGalleryInput.value = '';
      dom.logoCameraInput.value = '';
      dom.logoCompressBox.classList.add('hidden');

      if (res && res.data && res.data.logo_url && UI().updateFavicon) {
        UI().updateFavicon(res.data.logo_url);
      }

      updateAdminBusy('Memasang Logo', 'Memperbarui tampilan header & favicon...');
      await loadDashboardData({ externalBusy: true });
      hideAdminBusy();
      UI().showToast(res.message || 'Logo website & favicon berhasil dipasang!', 'success');
    } catch (err) {
      handleAdminError(err, 'Gagal mengunggah logo website.');
    } finally {
      setButtonLoading(dom.uploadLogoConfirmBtn, false);
      hideAdminBusy();
    }
  }

  function handleRemoveLogo() {
    openConfirmDeleteModal(
      'Logo website & favicon kustom akan dihapus permanen dan kembali menggunakan ikon bawaan portal.',
      async function () {
        const res = await API.adminRemoveLogo();
        state.pendingLogo = null;
        if (UI().updateFavicon) UI().updateFavicon('');
        return res.message || 'Logo kustom berhasil dihapus.';
      }
    );
  }

  /* ==========================================================================
   * 8. KEAMANAN: GANTI PASSWORD & KOSONGKAN LOG PENCARIAN
   * ========================================================================== */

  async function handleChangePasswordsSubmit(e) {
    e.preventDefault();
    const curr = dom.currentAdminPass.value.trim();
    const newAdm = dom.newAdminPass.value.trim();
    const newTeacher = dom.newTeacherDefaultPass.value.trim();

    if (!curr) {
      UI().showToast('Masukkan password admin saat ini terlebih dahulu.', 'error');
      return;
    }
    if (!newAdm && !newTeacher) {
      UI().showToast('Isi minimal satu password baru (Admin atau Bawaan Guru).', 'error');
      return;
    }

    setButtonLoading(dom.savePasswordsBtn, true, 'Memperbarui...');
    showAdminBusy('Memperbarui Password', 'Menyimpan perubahan keamanan ke server...');

    try {
      const res = await API.adminChangePasswords(curr, newAdm, newTeacher);
      dom.passwordForm.reset();
      hideAdminBusy();
      UI().showToast(res.message || 'Password berhasil diperbarui.', 'success');
    } catch (err) {
      handleAdminError(err, 'Gagal memperbarui password.');
    } finally {
      setButtonLoading(dom.savePasswordsBtn, false);
      hideAdminBusy();
    }
  }

  function handleClearSearchLogsClick() {
    openConfirmDeleteModal(
      'Seluruh catatan riwayat pencarian kosong akan dibersihkan permanen dari database.',
      async function (confirmText) {
        const res = await API.adminClearSearchLogs(confirmText);
        return res.message || 'Riwayat pencarian kosong berhasil dibersihkan.';
      }
    );
  }

  /* ==========================================================================
   * 9. PENDAFTARAN EVENT & INISIALISASI
   * ========================================================================== */

  function findItemById(list, id) {
    for (let i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(id)) return list[i];
    }
    return null;
  }

  function bindEvents() {
    window.addEventListener('portal:open-admin', openEntry);

    // Login Admin
    dom.adminLoginForm.addEventListener('submit', handleAdminLoginSubmit);

    // Auto-HTTPS saat meninggalkan kolom URL
    attachAutoHttpsOnBlur(dom.linkUrl);
    attachAutoHttpsOnBlur(dom.annUrl);

    // Topbar Admin
    dom.adminRefreshBtn.addEventListener('click', function () {
      loadDashboardData({
        busyTitle: 'Menyegarkan Data',
        busyMessage: 'Mengambil data terbaru dari server...'
      });
    });
    dom.adminBackToPublicBtn.addEventListener('click', function () {
      exitAdminView(true);
    });
    dom.adminLogoutBtn.addEventListener('click', handleLogout);

    // Navigasi Tab
    dom.tabButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-tab'));
      });
    });

    // Tab 1: Tautan
    dom.adminLinkSearch.addEventListener('input', renderAdminLinks);
    dom.adminLinkStatusFilter.addEventListener('change', renderAdminLinks);
    dom.addLinkBtn.addEventListener('click', function () { openLinkModal(null); });
    dom.linkStatus.addEventListener('change', syncLinkFormStatusFields);
    dom.linkForm.addEventListener('submit', handleSaveLinkSubmit);

    // Tab 2: Pengumuman
    dom.addAnnouncementBtn.addEventListener('click', function () { openAnnouncementModal(null); });
    dom.announcementForm.addEventListener('submit', handleSaveAnnouncementSubmit);

    // Tab 3: Tombol Cepat
    dom.addChipBtn.addEventListener('click', function () { openChipModal(null); });
    dom.chipForm.addEventListener('submit', handleSaveChipSubmit);

    // Delegasi aksi Edit & Hapus pada seluruh daftar admin
    dom.adminView.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-admin-action]');
      if (!btn) return;

      const action = btn.getAttribute('data-admin-action');
      const id = btn.getAttribute('data-id');

      if (action === 'edit-link') {
        const item = findItemById(state.dashboard.links || [], id);
        if (item) openLinkModal(item);
      } else if (action === 'delete-link') {
        const item = findItemById(state.dashboard.links || [], id);
        if (!item) return;
        openConfirmDeleteModal(
          'Hapus tautan "' + item.judul + '" secara permanen? Jika hanya ingin menonaktifkan sementara, Anda bisa mengubah statusnya menjadi Disembunyikan.',
          async function (confirmText) {
            const res = await API.adminDeleteLink(item.id, confirmText);
            return res.message || 'Tautan dihapus.';
          }
        );
      } else if (action === 'edit-ann') {
        const item = findItemById(state.dashboard.announcements || [], id);
        if (item) openAnnouncementModal(item);
      } else if (action === 'delete-ann') {
        const item = findItemById(state.dashboard.announcements || [], id);
        if (!item) return;
        openConfirmDeleteModal(
          'Hapus jadwal pengumuman "' + item.teks + '" secara permanen?',
          async function (confirmText) {
            const res = await API.adminDeleteAnnouncement(item.id, confirmText);
            return res.message || 'Pengumuman dihapus.';
          }
        );
      } else if (action === 'edit-chip') {
        const item = findItemById(state.dashboard.quickChips || [], id);
        if (item) openChipModal(item);
      } else if (action === 'delete-chip') {
        const item = findItemById(state.dashboard.quickChips || [], id);
        if (!item) return;
        openConfirmDeleteModal(
          'Hapus Tombol Cepat "' + item.nama + '" secara permanen?',
          async function (confirmText) {
            const res = await API.adminDeleteQuickChip(item.id, confirmText);
            return res.message || 'Tombol cepat dihapus.';
          }
        );
      }
    });

    // Tab 4: Pengaturan, Footer, Maskot & Logo
    dom.settingsForm.addEventListener('submit', handleSaveSettingsSubmit);
    dom.setMaskotBingkai.addEventListener('change', function () {
      const previewUrl = state.pendingMascot
        ? state.pendingMascot.base64Data
        : ((state.dashboard.settings && state.dashboard.settings.maskot_url) || '');
      updateMascotPreviewVisual(previewUrl, dom.setMaskotBingkai.value);
    });

    // Event Maskot
    dom.pickMascotGalleryBtn.addEventListener('click', function () { dom.mascotGalleryInput.click(); });
    dom.pickMascotCameraBtn.addEventListener('click', function () { dom.mascotCameraInput.click(); });
    dom.mascotGalleryInput.addEventListener('change', function () {
      if (this.files && this.files[0]) processMascotFile(this.files[0]);
    });
    dom.mascotCameraInput.addEventListener('change', function () {
      if (this.files && this.files[0]) processMascotFile(this.files[0]);
    });
    dom.uploadMascotConfirmBtn.addEventListener('click', handleConfirmUploadMascot);
    dom.cancelMascotSelectBtn.addEventListener('click', clearPendingMascot);
    dom.removeMascotBtn.addEventListener('click', handleRemoveMascot);

    // Event Logo Website & Favicon
    dom.pickLogoGalleryBtn.addEventListener('click', function () { dom.logoGalleryInput.click(); });
    dom.pickLogoCameraBtn.addEventListener('click', function () { dom.logoCameraInput.click(); });
    dom.logoGalleryInput.addEventListener('change', function () {
      if (this.files && this.files[0]) processLogoFile(this.files[0]);
    });
    dom.logoCameraInput.addEventListener('change', function () {
      if (this.files && this.files[0]) processLogoFile(this.files[0]);
    });
    dom.uploadLogoConfirmBtn.addEventListener('click', handleConfirmUploadLogo);
    dom.cancelLogoSelectBtn.addEventListener('click', clearPendingLogo);
    dom.removeLogoBtn.addEventListener('click', handleRemoveLogo);

    // Tab 5: Keamanan & Log
    dom.passwordForm.addEventListener('submit', handleChangePasswordsSubmit);
    dom.clearSearchLogsBtn.addEventListener('click', handleClearSearchLogsClick);

    // Modal Konfirmasi Ketik "hapus"
    dom.confirmDeleteInput.addEventListener('input', function () {
      const valid = dom.confirmDeleteInput.value.trim().toLowerCase() === 'hapus';
      dom.confirmDeleteSubmitBtn.disabled = !valid;
    });
    dom.confirmDeleteForm.addEventListener('submit', handleConfirmDeleteSubmit);
  }

  function init() {
    cacheDom();
    populateIconDropdown();
    if (UI() && UI().initPasswordToggles) {
      UI().initPasswordToggles(document);
    }
    bindEvents();
  }

  window.PortalAdmin = Object.freeze({
    openEntry: openEntry
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
