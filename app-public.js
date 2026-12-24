/**
 * ============================================================================
 * PORTAL ASISTEN PENCARIAN CEPAT - SDN LAYUNGSARI 2
 * Logika Antarmuka Publik & Utilitas UI Bersama - File: app-public.js
 * ============================================================================
 * Fitur Utama:
 * 1. Pemuatan instan dari cache lokal + sinkronisasi otomatis di latar belakang
 * 2. Mesin pencarian pintar (judul, kategori, kata kunci awam/tags, deskripsi)
 * 3. Maskot "hidup" dengan balon sapaan yang bereaksi terhadap aktivitas publik
 * 4. Slider pengumuman "Sedang Berlangsung" dengan penyaringan waktu otomatis
 * 5. Alur verifikasi server-side untuk tautan status "Guru" (Buka & Bagikan)
 * 6. Pemicu rahasia klik/ketuk 5 kali pada judul sekolah (tanpa jalur URL)
 * ============================================================================
 */

(function (window, document) {
  'use strict';

  const CFG = window.PORTAL_CONFIG || {};
  const API = window.PortalAPI;

  /* ==========================================================================
   * 1. KOLEKSI IKON SVG & UTILITAS BERSAMA (DIPAKAI JUGA OLEH app-admin.js)
   * ========================================================================== */

  const ICONS = {
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>',
    document: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
    clipboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg>',
    megaphone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-5v12L3 13v-2z"></path><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>'
  };

  function escapeHtml(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeColor(color) {
    const allowed = CFG.COLOR_THEMES || ['blue', 'emerald', 'amber', 'purple', 'rose', 'slate'];
    const c = String(color || 'blue').trim().toLowerCase();
    return allowed.indexOf(c) !== -1 ? c : 'blue';
  }

  function getIconSvg(name) {
    return ICONS[name] || ICONS.globe;
  }

  function sanitizeHttpUrl(rawUrl) {
    const u = String(rawUrl || '').trim();
    if (!u) return '';
    if (/^https?:\/\//i.test(u)) return u;
    return 'https://' + u;
  }

  function showToast(message, type) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast toast-' + (type || 'info');
    toast.textContent = message;
    container.appendChild(toast);

    window.setTimeout(function () {
      toast.classList.add('toast-out');
      window.setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 220);
    }, 3200);
  }

  function openModal(modalId) {
    const el = document.getElementById(modalId);
    if (!el) return;
    el.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (!el) return;
    el.classList.add('hidden');
    const anyOpen = document.querySelector('.modal-backdrop:not(.hidden)');
    if (!anyOpen) {
      document.body.style.overflow = '';
    }
  }

  function initPasswordToggles(rootEl) {
    const scope = rootEl || document;
    const buttons = scope.querySelectorAll('.toggle-pass-btn');
    buttons.forEach(function (btn) {
      if (btn.dataset.bound === 'true') return;
      btn.dataset.bound = 'true';
      btn.innerHTML = ICONS.eye;

      btn.addEventListener('click', function () {
        const targetId = btn.getAttribute('data-target');
        const input = document.getElementById(targetId);
        if (!input) return;

        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        btn.innerHTML = isHidden ? ICONS.eyeOff : ICONS.eye;
        input.focus();
      });
    });
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        // Lanjut ke metode cadangan
      }
    }

    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.setAttribute('readonly', '');
    tempInput.style.position = 'fixed';
    tempInput.style.top = '-9999px';
    document.body.appendChild(tempInput);
    tempInput.select();

    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (err) {
      copied = false;
    }
    document.body.removeChild(tempInput);
    return copied;
  }

  /* ==========================================================================
   * 2. STATE APLIKASI PUBLIK
   * ========================================================================== */

  const state = {
    settings: {
      nama_instansi: CFG.APP_NAME || 'SDN LAYUNGSARI 2',
      subjudul: CFG.APP_SUBTITLE || 'Asisten Pencarian Cepat Layanan Sekolah',
      sapaan_awal: CFG.DEFAULT_GREETING || 'Hari ini sedang mencari layanan apa?',
      maskot_url: '',
      maskot_bingkai: 'bebas',
      maskot_aktif: true
    },
    announcements: [],
    activeAnnouncements: [],
    announcementIndex: 0,
    announcementTimer: null,
    expiryCheckTimer: null,
    quickChips: [],
    links: [],
    query: '',
    activeChipId: '',
    showAll: false,
    isLoading: false,
    searchDebounceTimer: null,
    failedSearchTimer: null,
    loggedFailedKeywords: {},
    placeholderTimer: null,
    placeholderIndex: 0,
    mascotTapIndex: 0,
    // State Modal Bagikan & Verifikasi Guru
    shareTargetLink: null,
    teacherPending: null, // { link, mode: 'open' | 'copy' | 'whatsapp' }
    // Pemicu rahasia ketuk/klik 5x judul
    secretTapTimestamps: []
  };

  /* ==========================================================================
   * 3. REFERENSI ELEMEN DOM
   * ========================================================================== */

  const dom = {};

  function cacheDom() {
    dom.portalMain = document.getElementById('portalMain');
    dom.announcementBar = document.getElementById('announcementBar');
    dom.announcementLabel = document.getElementById('announcementLabel');
    dom.announcementContent = document.getElementById('announcementContent');
    dom.announcementNav = document.getElementById('announcementNav');
    dom.announcementPrevBtn = document.getElementById('announcementPrevBtn');
    dom.announcementNextBtn = document.getElementById('announcementNextBtn');
    dom.announcementCounter = document.getElementById('announcementCounter');

    dom.mascotStage = document.getElementById('mascotStage');
    dom.mascotBubble = document.getElementById('mascotBubble');
    dom.mascotFrame = document.getElementById('mascotFrame');
    dom.defaultMascotSvg = document.getElementById('defaultMascotSvg');
    dom.customMascotImg = document.getElementById('customMascotImg');

    dom.secretAdminTrigger = document.getElementById('secretAdminTrigger');
    dom.heroGreeting = document.getElementById('heroGreeting');
    dom.heroSubtitle = document.getElementById('heroSubtitle');
    dom.footerSchoolText = document.getElementById('footerSchoolText');

    dom.searchInput = document.getElementById('searchInput');
    dom.clearSearchBtn = document.getElementById('clearSearchBtn');
    dom.quickChipsContainer = document.getElementById('quickChipsContainer');
    dom.publicStatusBanner = document.getElementById('publicStatusBanner');

    dom.resultsSection = document.getElementById('resultsSection');
    dom.resultsHeading = document.getElementById('resultsHeading');
    dom.resultsCount = document.getElementById('resultsCount');
    dom.resetViewBtn = document.getElementById('resetViewBtn');
    dom.resultsList = document.getElementById('resultsList');

    dom.emptySearchState = document.getElementById('emptySearchState');
    dom.emptySearchMessage = document.getElementById('emptySearchMessage');
    dom.fallbackSuggestions = document.getElementById('fallbackSuggestions');
    dom.emptyShowAllBtn = document.getElementById('emptyShowAllBtn');

    dom.toggleAllServicesBtn = document.getElementById('toggleAllServicesBtn');
    dom.toggleAllServicesLabel = document.getElementById('toggleAllServicesLabel');

    // Modal Bagikan
    dom.shareTargetName = document.getElementById('shareTargetName');
    dom.shareProtectedNote = document.getElementById('shareProtectedNote');
    dom.shareCopyBtn = document.getElementById('shareCopyBtn');
    dom.shareWaBtn = document.getElementById('shareWaBtn');

    // Modal Verifikasi Guru
    dom.teacherModalTitle = document.getElementById('teacherModalTitle');
    dom.teacherModalSubtitle = document.getElementById('teacherModalSubtitle');
    dom.teacherTargetInfo = document.getElementById('teacherTargetInfo');
    dom.teacherAuthForm = document.getElementById('teacherAuthForm');
    dom.teacherPassInput = document.getElementById('teacherPassInput');
    dom.teacherAuthError = document.getElementById('teacherAuthError');
    dom.teacherAuthSubmitBtn = document.getElementById('teacherAuthSubmitBtn');
  }

  /* ==========================================================================
   * 4. PEMUATAN DATA (INSTAN DARI CACHE + SINKRONISASI SERVER)
   * ========================================================================== */

  function setStatusBanner(message, type) {
    if (!dom.publicStatusBanner) return;
    if (!message) {
      dom.publicStatusBanner.classList.add('hidden');
      dom.publicStatusBanner.textContent = '';
      return;
    }
    dom.publicStatusBanner.className = 'status-banner ' + (type || 'info');
    dom.publicStatusBanner.innerHTML = '<span>' + escapeHtml(message) + '</span>';
  }

  function renderLoadingSkeleton() {
    if (!dom.resultsSection || !dom.resultsList) return;
    dom.resultsSection.classList.remove('hidden');
    dom.emptySearchState.classList.add('hidden');
    dom.resultsHeading.textContent = 'Menyiapkan Layanan...';
    dom.resultsCount.textContent = 'Mohon tunggu';
    dom.resultsList.innerHTML =
      '<div class="skeleton-card"></div>' +
      '<div class="skeleton-card"></div>' +
      '<div class="skeleton-card"></div>';
  }

  function applyPublicData(data) {
    if (!data) return;

    if (data.settings) {
      state.settings = Object.assign({}, state.settings, data.settings);
    }
    state.announcements = Array.isArray(data.announcements) ? data.announcements : [];
    state.quickChips = Array.isArray(data.quickChips) ? data.quickChips : [];
    state.links = Array.isArray(data.links) ? data.links : [];

    renderBrandAndMascot();
    refreshActiveAnnouncements();
    renderQuickChips();
    startPlaceholderRotation();

    if (state.query || state.showAll) {
      renderResults(false);
    } else {
      setMascotBubble(getTimeBasedGreeting(), null);
    }
  }

  async function loadPublicData(forceSilent) {
    if (!API || !API.isConfigured()) {
      setStatusBanner(
        'Portal belum terhubung ke server. Tempel URL Web App Google Apps Script pada file config.js.',
        'error'
      );
      renderBrandAndMascot();
      return;
    }

    const cached = API.getCachedPublicData();
    if (cached && cached.data && !forceSilent) {
      applyPublicData(cached.data);
    } else if (!cached && !forceSilent) {
      state.isLoading = true;
      setMascotBubble('Sebentar ya, sedang memuat layanan sekolah...', null);
    }

    try {
      const freshData = await API.fetchPublicData();
      state.isLoading = false;
      setStatusBanner('', '');
      applyPublicData(freshData);
    } catch (err) {
      state.isLoading = false;
      if (!cached) {
        setStatusBanner(err.message || 'Gagal memuat data layanan sekolah.', 'error');
        setMascotBubble('Koneksi sedang terganggu, coba muat ulang ya.', 'confused');
      }
    }
  }

  /* ==========================================================================
   * 5. IDENTITAS SEKOLAH & MASKOT "HIDUP"
   * ========================================================================== */

  function getTimeBasedGreeting() {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 11) return 'Selamat pagi! Mau cari layanan sekolah apa?';
    if (hour >= 11 && hour < 15) return 'Selamat siang! Ketik keperluan Anda di bawah ya.';
    if (hour >= 15 && hour < 18) return 'Selamat sore! Ada layanan yang bisa saya bantu cari?';
    return 'Selamat malam! Butuh cek info atau berkas sekolah?';
  }

  const MASCOT_TAP_LINES = [
    'Halo! Ketik kata kunci sederhana seperti "nilai" atau "berkas" ya.',
    'Malas mengetik? Cukup ketuk tombol warna-warni di bawah kolom cari!',
    'Mau bagikan link ke grup orang tua? Pakai ikon bagikan di kartu layanan.',
    'Tautan bertanda gembok khusus untuk Bapak/Ibu Guru SDN LAYUNGSARI 2.'
  ];

  function setMascotBubble(text, mood) {
    if (!dom.mascotBubble || !dom.mascotFrame) return;

    if (text && dom.mascotBubble.textContent !== text) {
      dom.mascotBubble.textContent = text;
      dom.mascotBubble.classList.remove('bubble-pop');
      void dom.mascotBubble.offsetWidth;
      dom.mascotBubble.classList.add('bubble-pop');
    }

    if (mood === 'happy' || mood === 'confused') {
      dom.mascotFrame.classList.remove('is-happy', 'is-confused');
      void dom.mascotFrame.offsetWidth;
      dom.mascotFrame.classList.add(mood === 'happy' ? 'is-happy' : 'is-confused');

      window.setTimeout(function () {
        dom.mascotFrame.classList.remove('is-happy', 'is-confused');
      }, 600);
    }
  }

  function renderBrandAndMascot() {
    const s = state.settings;
    const schoolName = s.nama_instansi || CFG.APP_NAME || 'SDN LAYUNGSARI 2';

    document.title = schoolName + ' — Asisten Pencarian Cepat';
    dom.secretAdminTrigger.textContent = schoolName;
    dom.heroGreeting.textContent = s.sapaan_awal || CFG.DEFAULT_GREETING;
    dom.heroSubtitle.textContent = s.subjudul || CFG.APP_SUBTITLE;
    dom.footerSchoolText.textContent = 'Portal Layanan Digital ' + schoolName;

    // Tampilkan/sembunyikan maskot
    if (s.maskot_aktif === false) {
      dom.mascotStage.classList.add('hidden');
      return;
    }
    dom.mascotStage.classList.remove('hidden');

    // Gaya bingkai (bebas transparan vs bingkai lingkaran lembut)
    const isCircle = s.maskot_bingkai === 'lingkaran';
    dom.mascotFrame.classList.toggle('frame-lingkaran', isCircle);
    dom.mascotFrame.classList.toggle('frame-bebas', !isCircle);

    // Gambar maskot kustom atau SVG bawaan
    const customUrl = String(s.maskot_url || '').trim();
    if (customUrl) {
      dom.customMascotImg.onerror = function () {
        dom.customMascotImg.classList.add('hidden');
        dom.defaultMascotSvg.classList.remove('hidden');
      };
      dom.customMascotImg.onload = function () {
        dom.customMascotImg.classList.remove('hidden');
        dom.defaultMascotSvg.classList.add('hidden');
      };
      if (dom.customMascotImg.getAttribute('src') !== customUrl) {
        dom.customMascotImg.src = customUrl;
      } else {
        dom.customMascotImg.classList.remove('hidden');
        dom.defaultMascotSvg.classList.add('hidden');
      }
    } else {
      dom.customMascotImg.removeAttribute('src');
      dom.customMascotImg.classList.add('hidden');
      dom.defaultMascotSvg.classList.remove('hidden');
    }
  }

  /* ==========================================================================
   * 6. PITA PENGUMUMAN "SEDANG BERLANGSUNG" (SLIDER & AUTO-KEDALUWARSA)
   * ========================================================================== */

  function parseWibTimestamp(str) {
    if (!str) return null;
    const normalized = String(str).trim().replace(' ', 'T');
    if (!normalized) return null;
    const hasTz = /([Zz]|[+-]\d{2}:?\d{2})$/.test(normalized);
    const iso = hasTz ? normalized : (normalized + ':00+07:00').replace(/:00:00\+07:00$/, ':00+07:00');
    const ms = Date.parse(iso);
    return isNaN(ms) ? null : ms;
  }

  function refreshActiveAnnouncements() {
    const nowMs = Date.now();
    state.activeAnnouncements = state.announcements.filter(function (item) {
      const startMs = parseWibTimestamp(item.mulai);
      const endMs = parseWibTimestamp(item.selesai);
      if (startMs !== null && nowMs < startMs) return false;
      if (endMs !== null && nowMs > endMs) return false;
      return Boolean(item.teks);
    });

    if (state.announcementIndex >= state.activeAnnouncements.length) {
      state.announcementIndex = 0;
    }

    renderAnnouncementBar();
    setupAnnouncementRotation();
  }

  function renderAnnouncementBar() {
    const list = state.activeAnnouncements;
    if (!list.length) {
      dom.announcementBar.classList.add('hidden');
      return;
    }

    dom.announcementBar.classList.remove('hidden');
    const item = list[state.announcementIndex] || list[0];
    dom.announcementLabel.textContent = item.label || 'Sedang Berlangsung';

    const url = String(item.url || '').trim();
    if (url) {
      dom.announcementContent.innerHTML =
        '<a class="announcement-link" href="' + escapeHtml(sanitizeHttpUrl(url)) + '" target="_blank" rel="noopener noreferrer">' +
          '<span>' + escapeHtml(item.teks) + '</span>' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>' +
        '</a>';
    } else {
      dom.announcementContent.innerHTML =
        '<span class="announcement-text">' + escapeHtml(item.teks) + '</span>';
    }

    if (list.length > 1) {
      dom.announcementNav.classList.remove('hidden');
      dom.announcementCounter.textContent = (state.announcementIndex + 1) + '/' + list.length;
    } else {
      dom.announcementNav.classList.add('hidden');
    }
  }

  function setupAnnouncementRotation() {
    if (state.announcementTimer) {
      window.clearInterval(state.announcementTimer);
      state.announcementTimer = null;
    }
    if (state.activeAnnouncements.length > 1) {
      const intervalMs = Number(CFG.ANNOUNCEMENT_ROTATE_MS) || 5500;
      state.announcementTimer = window.setInterval(function () {
        stepAnnouncement(1);
      }, intervalMs);
    }
  }

  function stepAnnouncement(delta) {
    const len = state.activeAnnouncements.length;
    if (len <= 1) return;
    state.announcementIndex = (state.announcementIndex + delta + len) % len;
    renderAnnouncementBar();
  }

  /* ==========================================================================
   * 7. TOMBOL CEPAT (QUICK CHIPS) & PLACEHOLDER DINAMIS
   * ========================================================================== */

  function renderQuickChips() {
    if (!dom.quickChipsContainer) return;
    if (!state.quickChips.length) {
      dom.quickChipsContainer.innerHTML = '';
      return;
    }

    dom.quickChipsContainer.innerHTML = state.quickChips.map(function (chip) {
      const color = sanitizeColor(chip.warna);
      const isActive = state.activeChipId === chip.id;
      return (
        '<button type="button" class="quick-chip chip-' + color + (isActive ? ' active' : '') + '" ' +
          'data-chip-id="' + escapeHtml(chip.id) + '" ' +
          'data-chip-query="' + escapeHtml(chip.target_kata) + '">' +
          escapeHtml(chip.nama) +
        '</button>'
      );
    }).join('');
  }

  function startPlaceholderRotation() {
    if (state.placeholderTimer) {
      window.clearInterval(state.placeholderTimer);
    }

    const examples = [
      'Coba ketik: nilai, rapor, absen...',
      'Coba ketik: akte, kartu keluarga, nisn...',
      'Coba ketik: formulir, survei, jadwal...',
      'Coba ketik: layanan guru, bank soal...'
    ];

    state.placeholderTimer = window.setInterval(function () {
      if (document.activeElement === dom.searchInput || dom.searchInput.value.trim()) return;
      state.placeholderIndex = (state.placeholderIndex + 1) % examples.length;
      dom.searchInput.placeholder = examples[state.placeholderIndex];
    }, 3600);
  }

  /* ==========================================================================
   * 8. MESIN PENCARIAN PINTAR & RENDER KARTU LAYANAN
   * ========================================================================== */

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function searchLinks(rawQuery) {
    const clean = normalizeText(rawQuery);
    if (!clean) return state.links.slice();

    const tokens = clean.split(' ').filter(Boolean);

    const scored = state.links.map(function (link) {
      const judul = normalizeText(link.judul);
      const tags = normalizeText(link.tags);
      const kategori = normalizeText(link.kategori);
      const deskripsi = normalizeText(link.deskripsi);
      const combined = judul + ' ' + tags + ' ' + kategori + ' ' + deskripsi;

      let score = 0;

      // Kecocokan frasa utuh
      if (judul === clean) score += 120;
      else if (judul.indexOf(clean) !== -1) score += 75;

      if (tags.indexOf(clean) !== -1) score += 65;
      if (kategori.indexOf(clean) !== -1) score += 55;
      if (deskripsi.indexOf(clean) !== -1) score += 30;

      // Kecocokan per kata kunci
      let matchedTokens = 0;
      tokens.forEach(function (tk) {
        let tokenHit = false;
        if (judul.indexOf(tk) !== -1) {
          score += 28;
          tokenHit = true;
        }
        if (tags.indexOf(tk) !== -1) {
          score += 26;
          tokenHit = true;
        }
        if (kategori.indexOf(tk) !== -1) {
          score += 20;
          tokenHit = true;
        }
        if (deskripsi.indexOf(tk) !== -1) {
          score += 12;
          tokenHit = true;
        }
        if (tokenHit) matchedTokens += 1;
      });

      // Bonus jika seluruh kata yang diketik cocok
      if (tokens.length > 1 && matchedTokens === tokens.length) {
        score += 35;
      }

      // Pastikan setidaknya ada 1 kecocokan bermakna
      if (matchedTokens === 0 && combined.indexOf(clean) === -1) {
        score = 0;
      }

      return { link: link, score: score };
    });

    return scored
      .filter(function (entry) { return entry.score > 0; })
      .sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return (a.link.urutan || 999) - (b.link.urutan || 999);
      })
      .map(function (entry) { return entry.link; });
  }

  function buildServiceCardHtml(link) {
    const color = sanitizeColor(link.warna);
    const status = String(link.status || 'Aktif');
    const isTeacher = status === 'Guru';
    const isSoon = status === 'Segera Dibuka';

    let badgesHtml = '';
    if (link.kategori) {
      badgesHtml += '<span class="badge badge-cat">' + escapeHtml(link.kategori) + '</span>';
    }
    if (isTeacher) {
      badgesHtml += '<span class="badge badge-guru">' + ICONS.lock + '<span>Khusus Guru</span></span>';
    } else if (isSoon) {
      badgesHtml += '<span class="badge badge-soon">' + ICONS.clock + '<span>Segera Dibuka</span></span>';
    }

    let actionButtonsHtml = '';
    if (isSoon) {
      actionButtonsHtml =
        '<button type="button" class="btn-open-portal is-disabled" disabled>' +
          ICONS.clock + '<span>Belum Dibuka</span>' +
        '</button>';
    } else if (isTeacher) {
      actionButtonsHtml =
        '<button type="button" class="btn-open-portal is-teacher" data-action="open-link" data-link-id="' + escapeHtml(link.id) + '">' +
          ICONS.lock + '<span>Buka Portal</span>' +
        '</button>' +
        '<button type="button" class="btn-share-icon" data-action="share-link" data-link-id="' + escapeHtml(link.id) + '" title="Salin atau bagikan tautan (wajib password)" aria-label="Bagikan tautan khusus guru">' +
          ICONS.share +
        '</button>';
    } else {
      actionButtonsHtml =
        '<button type="button" class="btn-open-portal" data-action="open-link" data-link-id="' + escapeHtml(link.id) + '">' +
          '<span>Buka Portal</span>' + ICONS.external +
        '</button>' +
        '<button type="button" class="btn-share-icon" data-action="share-link" data-link-id="' + escapeHtml(link.id) + '" title="Salin link atau kirim ke WhatsApp" aria-label="Bagikan tautan">' +
          ICONS.share +
        '</button>';
    }

    return (
      '<article class="service-card' + (isSoon ? ' is-coming-soon' : '') + '">' +
        '<div class="service-card-main">' +
          '<div class="service-icon theme-' + color + '" aria-hidden="true">' +
            getIconSvg(link.ikon) +
          '</div>' +
          '<div class="service-body">' +
            '<div class="service-top-row">' +
              '<h3 class="service-title">' + escapeHtml(link.judul) + '</h3>' +
              '<div class="service-badges">' + badgesHtml + '</div>' +
            '</div>' +
            (link.deskripsi ? '<p class="service-desc">' + escapeHtml(link.deskripsi) + '</p>' : '') +
          '</div>' +
        '</div>' +
        '<div class="service-actions">' + actionButtonsHtml + '</div>' +
      '</article>'
    );
  }

  function renderFallbackSuggestions() {
    if (!dom.fallbackSuggestions) return;
    // Ambil maksimal 3 layanan aktif paling populer sebagai saran instan
    const popular = state.links
      .filter(function (l) { return l.status !== 'Disembunyikan'; })
      .slice()
      .sort(function (a, b) { return (b.klik || 0) - (a.klik || 0); })
      .slice(0, 3);

    if (!popular.length) {
      dom.fallbackSuggestions.innerHTML = '';
      return;
    }

    dom.fallbackSuggestions.innerHTML = popular.map(function (item) {
      return (
        '<button type="button" class="fallback-chip" data-suggest-title="' + escapeHtml(item.judul) + '">' +
          escapeHtml(item.judul) +
        '</button>'
      );
    }).join('');
  }

  function updateFocusLayout() {
    const isActive = Boolean(state.query.trim() || state.showAll);
    dom.portalMain.classList.toggle('is-focused', isActive);
    dom.clearSearchBtn.classList.toggle('hidden', !state.query.trim());
    dom.toggleAllServicesLabel.textContent = state.showAll ? 'Sembunyikan Daftar' : 'Lihat Semua Layanan';
  }

  function scheduleFailedSearchLog(keyword) {
    if (state.failedSearchTimer) {
      window.clearTimeout(state.failedSearchTimer);
    }
    const clean = keyword.trim().toLowerCase();
    if (clean.length < 2 || state.loggedFailedKeywords[clean]) return;

    const delay = Number(CFG.FAILED_SEARCH_LOG_DELAY_MS) || 1500;
    state.failedSearchTimer = window.setTimeout(function () {
      if (state.query.trim().toLowerCase() !== clean) return;
      state.loggedFailedKeywords[clean] = true;
      API.logFailedSearch(clean);
    }, delay);
  }

  function renderResults(reactMascot) {
    updateFocusLayout();

    const trimmedQuery = state.query.trim();
    if (!trimmedQuery && !state.showAll) {
      dom.resultsSection.classList.add('hidden');
      dom.resultsList.innerHTML = '';
      dom.emptySearchState.classList.add('hidden');
      if (reactMascot) {
        setMascotBubble(getTimeBasedGreeting(), null);
      }
      return;
    }

    if (state.isLoading && !state.links.length) {
      renderLoadingSkeleton();
      return;
    }

    const items = trimmedQuery ? searchLinks(trimmedQuery) : state.links.slice();
    dom.resultsSection.classList.remove('hidden');

    if (trimmedQuery) {
      dom.resultsHeading.textContent = 'Hasil untuk "' + trimmedQuery + '"';
    } else {
      dom.resultsHeading.textContent = 'Semua Layanan Sekolah';
    }
    dom.resultsCount.textContent = items.length + ' layanan';

    if (!items.length) {
      dom.resultsList.innerHTML = '';
      dom.emptySearchState.classList.remove('hidden');
      dom.emptySearchMessage.textContent =
        'Kata kunci "' + trimmedQuery + '" belum cocok dengan layanan apa pun. Coba kata lain atau pilih saran populer di bawah ini.';
      renderFallbackSuggestions();

      if (reactMascot) {
        setMascotBubble('Hmm, belum ketemu nih. Coba kata kunci lain ya!', 'confused');
      }
      scheduleFailedSearchLog(trimmedQuery);
      return;
    }

    dom.emptySearchState.classList.add('hidden');
    dom.resultsList.innerHTML = items.map(buildServiceCardHtml).join('');

    if (reactMascot) {
      if (trimmedQuery) {
        setMascotBubble(
          items.length === 1
            ? 'Ketemu! Ini layanan yang paling cocok untuk Anda.'
            : 'Siap! Saya menemukan ' + items.length + ' layanan yang cocok.',
          'happy'
        );
      } else {
        setMascotBubble('Ini seluruh layanan digital ' + state.settings.nama_instansi + '.', 'happy');
      }
    }
  }

  /* ==========================================================================
   * 9. AKSI BUKA PORTAL, BAGIKAN WHATSAPP & VERIFIKASI KHUSUS GURU
   * ========================================================================== */

  function findLinkById(id) {
    for (let i = 0; i < state.links.length; i++) {
      if (state.links[i].id === id) return state.links[i];
    }
    return null;
  }

  function openExternalSafely(url) {
    const safeUrl = sanitizeHttpUrl(url);
    const win = window.open(safeUrl, '_blank', 'noopener,noreferrer');
    // Jika pop-up diblokir browser HP setelah verifikasi async, arahkan langsung di tab aktif
    if (!win) {
      window.location.href = safeUrl;
    }
  }

  function buildWhatsappShareUrl(title, url) {
    const school = state.settings.nama_instansi || 'SDN LAYUNGSARI 2';
    const text = 'Info Layanan ' + school + '\n*' + title + '*\n' + sanitizeHttpUrl(url);
    return 'https://wa.me/?text=' + encodeURIComponent(text);
  }

  async function executeVerifiedLinkAction(judul, url, mode) {
    if (mode === 'copy') {
      const ok = await copyTextToClipboard(sanitizeHttpUrl(url));
      if (ok) {
        showToast('Tautan berhasil disalin ke papan klip.', 'success');
      } else {
        window.prompt('Salin tautan berikut:', sanitizeHttpUrl(url));
      }
      return;
    }

    if (mode === 'whatsapp') {
      openExternalSafely(buildWhatsappShareUrl(judul, url));
      return;
    }

    // Default: buka portal
    openExternalSafely(url);
  }

  function openShareModalForLink(link) {
    state.shareTargetLink = link;
    dom.shareTargetName.textContent = link.judul;
    const isTeacher = link.status === 'Guru';
    dom.shareProtectedNote.classList.toggle('hidden', !isTeacher);
    openModal('shareModal');
  }

  function openTeacherAuthModal(link, mode) {
    state.teacherPending = { link: link, mode: mode || 'open' };
    dom.teacherTargetInfo.textContent = link.judul;

    if (mode === 'copy') {
      dom.teacherModalSubtitle.textContent = 'Verifikasi password untuk menyalin tautan asli Guru.';
      dom.teacherAuthSubmitBtn.textContent = 'Verifikasi & Salin';
    } else if (mode === 'whatsapp') {
      dom.teacherModalSubtitle.textContent = 'Verifikasi password untuk membagikan tautan ke WhatsApp.';
      dom.teacherAuthSubmitBtn.textContent = 'Verifikasi & Kirim WA';
    } else {
      dom.teacherModalSubtitle.textContent = 'Masukkan password untuk membuka portal khusus Guru.';
      dom.teacherAuthSubmitBtn.textContent = 'Buka Portal';
    }

    dom.teacherPassInput.value = '';
    dom.teacherPassInput.type = 'password';
    const toggleBtn = dom.teacherAuthForm.querySelector('.toggle-pass-btn');
    if (toggleBtn) toggleBtn.innerHTML = ICONS.eye;

    dom.teacherAuthError.classList.add('hidden');
    dom.teacherAuthError.textContent = '';

    openModal('teacherAuthModal');
    window.setTimeout(function () {
      dom.teacherPassInput.focus();
    }, 80);
  }

  function handleOpenLinkClick(linkId) {
    const link = findLinkById(linkId);
    if (!link || link.status === 'Segera Dibuka') return;

    if (link.status === 'Guru') {
      openTeacherAuthModal(link, 'open');
      return;
    }

    if (!link.url) {
      showToast('Alamat tautan belum tersedia.', 'error');
      return;
    }

    API.trackClick(link.id);
    openExternalSafely(link.url);
  }

  function handleShareChoice(mode) {
    const link = state.shareTargetLink;
    if (!link) return;

    closeModal('shareModal');

    // Jika status Guru, URL asli tidak ada di browser -> wajib verifikasi password dulu ke server
    if (link.status === 'Guru') {
      openTeacherAuthModal(link, mode);
      return;
    }

    if (!link.url) {
      showToast('Alamat tautan tidak tersedia.', 'error');
      return;
    }

    executeVerifiedLinkAction(link.judul, link.url, mode);
  }

  async function handleTeacherAuthSubmit(e) {
    e.preventDefault();
    const pending = state.teacherPending;
    if (!pending || !pending.link) return;

    const pass = dom.teacherPassInput.value.trim();
    if (!pass) {
      dom.teacherAuthError.textContent = 'Password wajib diisi.';
      dom.teacherAuthError.classList.remove('hidden');
      return;
    }

    dom.teacherAuthError.classList.add('hidden');
    const prevBtnText = dom.teacherAuthSubmitBtn.textContent;
    dom.teacherAuthSubmitBtn.disabled = true;
    dom.teacherAuthSubmitBtn.textContent = 'Memeriksa...';

    try {
      const verified = await API.verifyTeacherLink(pending.link.id, pass, pending.mode);
      closeModal('teacherAuthModal');
      setMascotBubble('Akses khusus Guru terverifikasi!', 'happy');
      await executeVerifiedLinkAction(verified.judul || pending.link.judul, verified.url, pending.mode);
    } catch (err) {
      dom.teacherAuthError.textContent = err.message || 'Password tidak sesuai.';
      dom.teacherAuthError.classList.remove('hidden');
      dom.teacherPassInput.select();
    } finally {
      dom.teacherAuthSubmitBtn.disabled = false;
      dom.teacherAuthSubmitBtn.textContent = prevBtnText;
    }
  }

  /* ==========================================================================
   * 10. PEMICU RAHASIA ADMIN (KLIK / KETUK 5 KALI PADA JUDUL SEKOLAH)
   * ========================================================================== */

  function handleSecretTitleTap() {
    const now = Date.now();
    const windowMs = Number(CFG.ADMIN_TAP_WINDOW_MS) || 2000;
    const requiredTaps = Number(CFG.ADMIN_TAP_COUNT) || 5;

    // Simpan hanya ketukan yang masih berada dalam rentang waktu 2 detik terakhir
    state.secretTapTimestamps.push(now);
    state.secretTapTimestamps = state.secretTapTimestamps.filter(function (ts) {
      return (now - ts) <= windowMs;
    });

    if (state.secretTapTimestamps.length >= requiredTaps) {
      state.secretTapTimestamps = [];
      if (window.PortalAdmin && typeof window.PortalAdmin.openEntry === 'function') {
        window.PortalAdmin.openEntry();
      } else {
        window.dispatchEvent(new CustomEvent('portal:open-admin'));
      }
    }
  }

  /* ==========================================================================
   * 11. PENDAFTARAN EVENT & INISIALISASI
   * ========================================================================== */

  function bindEvents() {
    // 1. Pemicu rahasia admin 5x klik/ketuk pada judul
    dom.secretAdminTrigger.addEventListener('click', handleSecretTitleTap);

    // 2. Interaksi klik pada maskot
    dom.mascotFrame.addEventListener('click', function () {
      const line = MASCOT_TAP_LINES[state.mascotTapIndex % MASCOT_TAP_LINES.length];
      state.mascotTapIndex += 1;
      setMascotBubble(line, 'happy');
    });

    // 3. Navigasi slider pengumuman
    dom.announcementPrevBtn.addEventListener('click', function () {
      stepAnnouncement(-1);
      setupAnnouncementRotation();
    });
    dom.announcementNextBtn.addEventListener('click', function () {
      stepAnnouncement(1);
      setupAnnouncementRotation();
    });

    // 4. Input pencarian cepat (dengan debounce)
    dom.searchInput.addEventListener('input', function () {
      const val = dom.searchInput.value;
      state.query = val;
      state.activeChipId = '';
      if (val.trim()) state.showAll = false;
      renderQuickChips();
      updateFocusLayout();

      if (state.searchDebounceTimer) {
        window.clearTimeout(state.searchDebounceTimer);
      }
      const debounceMs = Number(CFG.SEARCH_DEBOUNCE_MS) || 180;
      state.searchDebounceTimer = window.setTimeout(function () {
        renderResults(true);
      }, debounceMs);
    });

    // Tombol hapus teks pencarian
    dom.clearSearchBtn.addEventListener('click', function () {
      state.query = '';
      state.activeChipId = '';
      state.showAll = false;
      dom.searchInput.value = '';
      renderQuickChips();
      renderResults(true);
      dom.searchInput.focus();
    });

    // 5. Klik tombol cepat (Quick Chips)
    dom.quickChipsContainer.addEventListener('click', function (e) {
      const btn = e.target.closest('.quick-chip');
      if (!btn) return;

      const chipId = btn.getAttribute('data-chip-id');
      const targetQuery = btn.getAttribute('data-chip-query') || '';

      if (state.activeChipId === chipId) {
        // Ketuk ulang tombol aktif untuk mereset
        state.activeChipId = '';
        state.query = '';
        state.showAll = false;
        dom.searchInput.value = '';
      } else {
        state.activeChipId = chipId;
        state.query = targetQuery;
        state.showAll = false;
        dom.searchInput.value = targetQuery;
      }

      renderQuickChips();
      renderResults(true);
    });

    // 6. Delegasi klik kartu hasil (Buka Portal / Bagikan)
    dom.resultsList.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;

      const action = btn.getAttribute('data-action');
      const linkId = btn.getAttribute('data-link-id');
      if (!linkId) return;

      if (action === 'open-link') {
        handleOpenLinkClick(linkId);
      } else if (action === 'share-link') {
        const link = findLinkById(linkId);
        if (link) openShareModalForLink(link);
      }
    });

    // 7. Saran populer saat pencarian kosong
    dom.fallbackSuggestions.addEventListener('click', function (e) {
      const chip = e.target.closest('[data-suggest-title]');
      if (!chip) return;
      const title = chip.getAttribute('data-suggest-title') || '';
      state.query = title;
      state.activeChipId = '';
      dom.searchInput.value = title;
      renderQuickChips();
      renderResults(true);
    });

    // 8. Tombol Tutup hasil & Lihat Semua Layanan
    dom.resetViewBtn.addEventListener('click', function () {
      state.query = '';
      state.activeChipId = '';
      state.showAll = false;
      dom.searchInput.value = '';
      renderQuickChips();
      renderResults(true);
    });

    dom.toggleAllServicesBtn.addEventListener('click', function () {
      state.showAll = !state.showAll;
      if (state.showAll) {
        state.query = '';
        state.activeChipId = '';
        dom.searchInput.value = '';
        renderQuickChips();
      }
      renderResults(true);
    });

    dom.emptyShowAllBtn.addEventListener('click', function () {
      state.query = '';
      state.activeChipId = '';
      state.showAll = true;
      dom.searchInput.value = '';
      renderQuickChips();
      renderResults(true);
    });

    // 9. Modal Bagikan & Modal Verifikasi Guru
    dom.shareCopyBtn.addEventListener('click', function () {
      handleShareChoice('copy');
    });
    dom.shareWaBtn.addEventListener('click', function () {
      handleShareChoice('whatsapp');
    });
    dom.teacherAuthForm.addEventListener('submit', handleTeacherAuthSubmit);

    // 10. Penutupan modal seragam (tombol X, tombol Batal, klik area gelap, tombol ESC)
    document.addEventListener('click', function (e) {
      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) {
        closeModal(closeBtn.getAttribute('data-close-modal'));
        return;
      }

      if (e.target.classList && e.target.classList.contains('modal-backdrop')) {
        closeModal(e.target.id);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      const openModals = document.querySelectorAll('.modal-backdrop:not(.hidden)');
      if (openModals.length) {
        closeModal(openModals[openModals.length - 1].id);
      }
    });

    // 11. Cek kedaluwarsa pengumuman otomatis setiap 30 detik (tanpa perlu refresh halaman)
    state.expiryCheckTimer = window.setInterval(function () {
      if (state.announcements.length) {
        refreshActiveAnnouncements();
      }
    }, 30000);
  }

  function init() {
    cacheDom();
    initPasswordToggles(document);
    bindEvents();
    setMascotBubble(getTimeBasedGreeting(), null);
    loadPublicData(false);
  }

  /* ==========================================================================
   * 12. EKSPOR UTILITAS BERSAMA UNTUK app-admin.js
   * ========================================================================== */

  window.PortalUI = Object.freeze({
    escapeHtml: escapeHtml,
    sanitizeColor: sanitizeColor,
    getIconSvg: getIconSvg,
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal,
    initPasswordToggles: initPasswordToggles,
    reloadPublicData: function () {
      return loadPublicData(true);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
