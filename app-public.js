/**
 * ============================================================================
 * PORTAL ASISTEN PENCARIAN CEPAT - SDN LAYUNGSARI 2
 * Logika Antarmuka Publik & Utilitas UI Bersama - File: app-public.js (v1.3.0)
 * ============================================================================
 * Pembaruan v1.3.0:
 * - Pengelompokan & pengurutan otomatis "Lihat Semua Layanan" mengikuti urutan
 *   Tombol Cepat (Quick Chips) dari Panel Admin
 * - Dukungan teks Footer Website kustom dari Panel Admin (footer_teks)
 * - Penyesuaian kecepatan marquee pita pengumuman lebar penuh untuk desktop
 * - Ekspor utilitas sanitizeHttpUrl untuk auto-https pada Panel Admin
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

  const LOADER_MESSAGES = [
    'Sebentar ya, asistennya lagi dipanggil nih...',
    'Lagi merapikan daftar layanan sekolah...',
    'Menyiapkan maskot dan info terbaru...',
    'Hampir siap, ruang portal sedang dibuka...'
  ];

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
    if (u.indexOf('//') === 0) return 'https:' + u;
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
    if (modalId === 'teacherAuthModal') {
      clearTeacherReadyLink();
    }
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
      footer_teks: 'Portal Layanan Digital SDN LAYUNGSARI 2',
      maskot_url: '',
      maskot_bingkai: 'bebas',
      maskot_aktif: true,
      logo_url: '',
      logo_tampil: true,
      bubble_pagi: DEFAULT_BUBBLE_SETTINGS.bubble_pagi,
      bubble_siang: DEFAULT_BUBBLE_SETTINGS.bubble_siang,
      bubble_sore: DEFAULT_BUBBLE_SETTINGS.bubble_sore,
      bubble_malam: DEFAULT_BUBBLE_SETTINGS.bubble_malam,
      bubble_ketuk: DEFAULT_BUBBLE_SETTINGS.bubble_ketuk
    },
    defaultFaviconHref: '',
    // State Tirai Loading Profesional
    loaderActive: true,
    loaderStartedAt: Date.now(),
    loaderMsgIndex: 0,
    loaderMsgTimer: null,
    // Data Portal
    announcements: [],
    activeAnnouncements: [],
    announcementIndex: 0,
    announcementTimer: null,
    currentMarqueeDurationSec: 14,
    expiryCheckTimer: null,
    resizeTimer: null,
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
    shareTargetLink: null,
    teacherPending: null,
    secretTapTimestamps: []
  };

  /* ==========================================================================
   * 3. REFERENSI ELEMEN DOM
   * ========================================================================== */

  const dom = {};

  function cacheDom() {
    dom.portalLoader = document.getElementById('portalLoader');
    dom.loaderSchoolName = document.getElementById('loaderSchoolName');
    dom.loaderMessage = document.getElementById('loaderMessage');
    dom.publicView = document.getElementById('publicView');

    dom.dynamicFavicon = document.getElementById('dynamicFavicon');
    dom.dynamicShortcutIcon = document.getElementById('dynamicShortcutIcon');
    dom.dynamicAppleIcon = document.getElementById('dynamicAppleIcon');

    dom.portalMain = document.getElementById('portalMain');
    dom.announcementBar = document.getElementById('announcementBar');
    dom.announcementLabel = document.getElementById('announcementLabel');
    dom.announcementContent = document.getElementById('announcementContent');
    dom.announcementMarquee = document.getElementById('announcementMarquee');
    dom.announcementTrack = document.getElementById('announcementTrack');
    dom.announcementNav = document.getElementById('announcementNav');
    dom.announcementPrevBtn = document.getElementById('announcementPrevBtn');
    dom.announcementNextBtn = document.getElementById('announcementNextBtn');
    dom.announcementCounter = document.getElementById('announcementCounter');

    dom.mascotStage = document.getElementById('mascotStage');
    dom.mascotBubble = document.getElementById('mascotBubble');
    dom.mascotFrame = document.getElementById('mascotFrame');
    dom.defaultMascotSvg = document.getElementById('defaultMascotSvg');
    dom.customMascotImg = document.getElementById('customMascotImg');

    dom.schoolLogoWrap = document.getElementById('schoolLogoWrap');
    dom.schoolLogoImg = document.getElementById('schoolLogoImg');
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
   * 4. TIRAI LOADING PROFESIONAL & PEMUATAN DATA SUPER CEPAT
   * ========================================================================== */

  function startLoaderMessages() {
    state.loaderStartedAt = Date.now();
    if (!dom.loaderMessage) return;

    if (dom.loaderSchoolName) {
      dom.loaderSchoolName.textContent = state.settings.nama_instansi || CFG.APP_NAME || 'SDN LAYUNGSARI 2';
    }
    dom.loaderMessage.textContent = LOADER_MESSAGES[0];

    if (state.loaderMsgTimer) {
      window.clearInterval(state.loaderMsgTimer);
    }

    state.loaderMsgTimer = window.setInterval(function () {
      if (!state.loaderActive || !dom.loaderMessage) return;
      state.loaderMsgIndex = (state.loaderMsgIndex + 1) % LOADER_MESSAGES.length;
      dom.loaderMessage.classList.add('is-swapping');

      window.setTimeout(function () {
        if (!state.loaderActive || !dom.loaderMessage) return;
        dom.loaderMessage.textContent = LOADER_MESSAGES[state.loaderMsgIndex];
        dom.loaderMessage.classList.remove('is-swapping');
      }, 190);
    }, 1700);
  }

  function preloadImageWithTimeout(url, timeoutMs) {
    return new Promise(function (resolve) {
      const clean = String(url || '').trim();
      if (!clean) {
        resolve();
        return;
      }

      let finished = false;
      const done = function () {
        if (finished) return;
        finished = true;
        window.clearTimeout(timer);
        resolve();
      };

      const timer = window.setTimeout(done, timeoutMs || 1100);
      const img = new Image();
      img.onload = done;
      img.onerror = done;
      img.src = clean;
    });
  }

  async function preloadBrandAssets(settings, timeoutMs) {
    if (!settings) return;
    const tasks = [];
    if (settings.maskot_aktif !== false && settings.maskot_url) {
      tasks.push(preloadImageWithTimeout(settings.maskot_url, timeoutMs || 1100));
    }
    if (settings.logo_tampil !== false && settings.logo_url) {
      tasks.push(preloadImageWithTimeout(settings.logo_url, Math.min(timeoutMs || 900, 900)));
    }
    if (tasks.length) {
      await Promise.all(tasks);
    }
  }

  function revealPortalSmoothly(minShowMs) {
    if (!state.loaderActive) return;

    const elapsed = Date.now() - state.loaderStartedAt;
    const waitMs = Math.max(0, (minShowMs || 0) - elapsed);

    window.setTimeout(function () {
      if (!state.loaderActive) return;
      state.loaderActive = false;

      if (state.loaderMsgTimer) {
        window.clearInterval(state.loaderMsgTimer);
        state.loaderMsgTimer = null;
      }

      if (dom.publicView) {
        dom.publicView.classList.remove('is-loading-blur');
      }

      if (dom.portalLoader) {
        dom.portalLoader.classList.add('is-hiding');
        window.setTimeout(function () {
          if (dom.portalLoader) {
            dom.portalLoader.classList.add('hidden');
          }
        }, 480);
      }

      if (state.activeAnnouncements.length) {
        window.requestAnimationFrame(function () {
          renderAnnouncementBar();
        });
      }
    }, waitMs);
  }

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
      if (dom.loaderSchoolName && state.settings.nama_instansi) {
        dom.loaderSchoolName.textContent = state.settings.nama_instansi;
      }
    }
    state.announcements = Array.isArray(data.announcements) ? data.announcements : [];
    state.quickChips = Array.isArray(data.quickChips) ? data.quickChips : [];
    state.links = Array.isArray(data.links) ? data.links : [];

    renderBrandLogoAndMascot();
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
      renderBrandLogoAndMascot();
      revealPortalSmoothly(250);
      return;
    }

    const cached = API.getCachedPublicData();
    const hasCache = Boolean(cached && cached.data);

    if (hasCache && !forceSilent) {
      applyPublicData(cached.data);
      await preloadBrandAssets(cached.data.settings, 450);
      revealPortalSmoothly(260);
    } else if (!hasCache && !forceSilent) {
      state.isLoading = true;
    }

    try {
      const freshData = await API.fetchPublicData();
      state.isLoading = false;
      setStatusBanner('', '');
      applyPublicData(freshData);

      if (state.loaderActive) {
        await preloadBrandAssets(freshData.settings, 1200);
        revealPortalSmoothly(350);
      }
    } catch (err) {
      state.isLoading = false;
      if (!hasCache) {
        setStatusBanner(err.message || 'Gagal memuat data layanan sekolah.', 'error');
        setMascotBubble('Koneksi sedang terganggu, coba muat ulang ya.', 'confused');
        renderBrandLogoAndMascot();
      }
      revealPortalSmoothly(250);
    }
  }

  /* ==========================================================================
   * 5. IDENTITAS SEKOLAH, FOOTER, LOGO & FAVICON DINAMIS, SERTA MASKOT "HIDUP"
   * ========================================================================== */

  function updateFavicon(logoUrl) {
    const cleanUrl = String(logoUrl || '').trim();
    const targetHref = cleanUrl || state.defaultFaviconHref;
    if (!targetHref) return;

    const isDefaultSvg = !cleanUrl;

    if (dom.dynamicFavicon) {
      dom.dynamicFavicon.href = targetHref;
      if (isDefaultSvg) {
        dom.dynamicFavicon.setAttribute('type', 'image/svg+xml');
      } else {
        dom.dynamicFavicon.removeAttribute('type');
      }
    }
    if (dom.dynamicShortcutIcon) {
      dom.dynamicShortcutIcon.href = targetHref;
    }
    if (dom.dynamicAppleIcon) {
      dom.dynamicAppleIcon.href = targetHref;
    }
  }

  function composeTimeGreeting(prefix, customBody, fallbackBody) {
    const body = String(customBody !== undefined && customBody !== null ? customBody : '').trim();
    const text = body || fallbackBody;
    if (/^selamat\s+(pagi|siang|sore|malam)/i.test(text)) {
      return text;
    }
    return text ? (prefix + ' ' + text) : prefix;
  }

  function getTimeBasedGreeting() {
    const hour = new Date().getHours();
    const s = state.settings || {};

    if (hour >= 4 && hour < 11) {
      return composeTimeGreeting('Selamat pagi!', s.bubble_pagi, DEFAULT_BUBBLE_SETTINGS.bubble_pagi);
    }
    if (hour >= 11 && hour < 15) {
      return composeTimeGreeting('Selamat siang!', s.bubble_siang, DEFAULT_BUBBLE_SETTINGS.bubble_siang);
    }
    if (hour >= 15 && hour < 18) {
      return composeTimeGreeting('Selamat sore!', s.bubble_sore, DEFAULT_BUBBLE_SETTINGS.bubble_sore);
    }
    return composeTimeGreeting('Selamat malam!', s.bubble_malam, DEFAULT_BUBBLE_SETTINGS.bubble_malam);
  }

  function getMascotTapLines() {
    const raw = String((state.settings && state.settings.bubble_ketuk) || '').trim();
    const lines = raw
      .split(/\r?\n/)
      .map(function (line) { return line.trim(); })
      .filter(Boolean);

    if (lines.length) return lines;
    return DEFAULT_BUBBLE_SETTINGS.bubble_ketuk.split('\n');
  }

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

  function renderBrandLogoAndMascot() {
    const s = state.settings;
    const schoolName = s.nama_instansi || CFG.APP_NAME || 'SDN LAYUNGSARI 2';
    const customFooter = String(s.footer_teks !== undefined && s.footer_teks !== null ? s.footer_teks : '').trim();

    document.title = schoolName + ' — Asisten Pencarian Cepat';
    const appleTitleMeta = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (appleTitleMeta) appleTitleMeta.setAttribute('content', schoolName);

    dom.secretAdminTrigger.textContent = schoolName;
    dom.heroGreeting.textContent = s.sapaan_awal || CFG.DEFAULT_GREETING;
    dom.heroSubtitle.textContent = s.subjudul || CFG.APP_SUBTITLE;
    dom.footerSchoolText.textContent = customFooter || ('Portal Layanan Digital ' + schoolName);

    // 1. Logo Sekolah & Favicon Dinamis
    const logoUrl = String(s.logo_url || '').trim();
    updateFavicon(logoUrl);

    if (logoUrl && s.logo_tampil !== false) {
      dom.schoolLogoImg.onerror = function () {
        dom.schoolLogoWrap.classList.add('hidden');
      };
      dom.schoolLogoImg.onload = function () {
        dom.schoolLogoWrap.classList.remove('hidden');
      };
      if (dom.schoolLogoImg.getAttribute('src') !== logoUrl) {
        dom.schoolLogoImg.src = logoUrl;
      } else {
        dom.schoolLogoWrap.classList.remove('hidden');
      }
    } else {
      dom.schoolLogoImg.removeAttribute('src');
      dom.schoolLogoWrap.classList.add('hidden');
    }

    // 2. Maskot Hidup
    if (s.maskot_aktif === false) {
      dom.mascotStage.classList.add('hidden');
      return;
    }
    dom.mascotStage.classList.remove('hidden');

    const isCircle = s.maskot_bingkai === 'lingkaran';
    dom.mascotFrame.classList.toggle('frame-lingkaran', isCircle);
    dom.mascotFrame.classList.toggle('frame-bebas', !isCircle);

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
   * 6. PITA PENGUMUMAN "SEDANG BERLANGSUNG" LEBAR PENUH + TEKS BERJALAN
   * ========================================================================== */

  function parseWibTimestamp(str) {
    if (!str) return null;
    const normalized = String(str).trim().replace(' ', 'T');
    if (!normalized) return null;
    const hasTz = /([Zz]|[+-]\d{2}:?\d{2})$/.test(normalized);
    let iso = normalized;
    if (!hasTz) {
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(normalized)) {
        iso = normalized + ':00+07:00';
      } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(normalized)) {
        iso = normalized + '+07:00';
      }
    }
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
    const innerContent = url
      ? '<a class="announcement-link" href="' + escapeHtml(sanitizeHttpUrl(url)) + '" target="_blank" rel="noopener noreferrer">' +
          '<span>' + escapeHtml(item.teks) + '</span>' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>' +
        '</a>'
      : '<span class="announcement-text">' + escapeHtml(item.teks) + '</span>';

    const singleItemHtml = '<span class="announcement-item">' + innerContent + '</span>';

    if (list.length > 1) {
      dom.announcementNav.classList.remove('hidden');
      dom.announcementCounter.textContent = (state.announcementIndex + 1) + '/' + list.length;
    } else {
      dom.announcementNav.classList.add('hidden');
    }

    // Duplikasi 2x agar teks berjalan mulus melingkar di lebar layar penuh desktop maupun HP
    dom.announcementTrack.classList.remove('is-scrolling');
    dom.announcementTrack.innerHTML = singleItemHtml + singleItemHtml;

    const containerW = dom.announcementMarquee ? dom.announcementMarquee.clientWidth : 320;
    const minItemW = Math.max(containerW, 240);
    const items = dom.announcementTrack.querySelectorAll('.announcement-item');
    items.forEach(function (el) {
      el.style.minWidth = minItemW + 'px';
    });

    const measuredW = items[0] ? items[0].getBoundingClientRect().width : minItemW;
    // Kecepatan adaptif: sedikit lebih cepat pada layar desktop lebar agar tetap nyaman dibaca
    const pxPerSec = containerW > 820 ? 72 : 55;
    const durationSec = Math.max(11, Math.min(40, Math.round((measuredW / pxPerSec) * 10) / 10));
    state.currentMarqueeDurationSec = durationSec;

    dom.announcementTrack.style.setProperty('--marquee-duration', durationSec + 's');
    void dom.announcementTrack.offsetWidth;
    dom.announcementTrack.classList.add('is-scrolling');
  }

  function setupAnnouncementRotation() {
    if (state.announcementTimer) {
      window.clearInterval(state.announcementTimer);
      state.announcementTimer = null;
    }
    if (state.activeAnnouncements.length > 1) {
      const baseMs = Number(CFG.ANNOUNCEMENT_ROTATE_MS) || 5500;
      const intervalMs = Math.max(baseMs, Math.min(24000, Math.round(state.currentMarqueeDurationSec * 1000)));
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
   * 8. MESIN PENCARIAN PINTAR & PENGURUTAN BERDASARKAN TOMBOL CEPAT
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

      if (judul === clean) score += 120;
      else if (judul.indexOf(clean) !== -1) score += 75;

      if (tags.indexOf(clean) !== -1) score += 65;
      if (kategori.indexOf(clean) !== -1) score += 55;
      if (deskripsi.indexOf(clean) !== -1) score += 30;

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

      if (tokens.length > 1 && matchedTokens === tokens.length) {
        score += 35;
      }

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

  /**
   * Menghitung kecocokan sebuah layanan terhadap satu Tombol Cepat
   * agar tampilan "Lihat Semua Layanan" rapi berurutan per kategori tombol cepat.
   */
  function scoreLinkAgainstChip(link, chip) {
    const target = normalizeText(chip.target_kata);
    const chipName = normalizeText(chip.nama);
    if (!target && !chipName) return 0;

    const kategori = normalizeText(link.kategori);
    const tags = normalizeText(link.tags);
    const judul = normalizeText(link.judul);
    const deskripsi = normalizeText(link.deskripsi);

    let score = 0;

    // 1. Prioritas utama: kecocokan langsung dengan kolom Kategori
    if (kategori) {
      if (target && kategori === target) score += 200;
      else if (chipName && kategori === chipName) score += 190;
      else if (target && kategori.indexOf(target) !== -1) score += 145;
      else if (chipName && kategori.length >= 3 && chipName.indexOf(kategori) !== -1) score += 130;
    }

    // 2. Kecocokan khusus untuk tautan berstatus Guru
    if (link.status === 'Guru' && (target.indexOf('guru') !== -1 || chipName.indexOf('guru') !== -1)) {
      score += 115;
    }

    // 3. Kecocokan kata kunci target pada tags, judul, atau deskripsi
    if (target) {
      if (tags.indexOf(target) !== -1) score += 75;
      if (judul.indexOf(target) !== -1) score += 60;
      if (deskripsi.indexOf(target) !== -1) score += 25;

      const tokens = target.split(' ').filter(function (tk) { return tk.length >= 2; });
      if (tokens.length > 1) {
        tokens.forEach(function (tk) {
          if (kategori.indexOf(tk) !== -1) score += 45;
          if (tags.indexOf(tk) !== -1) score += 22;
          if (judul.indexOf(tk) !== -1) score += 20;
        });
      }
    }

    return score;
  }

  function buildGroupedAllServices(links) {
    const sortedChips = state.quickChips.slice().sort(function (a, b) {
      return (a.urutan || 999) - (b.urutan || 999);
    });

    if (!sortedChips.length) return null;

    const groups = sortedChips.map(function (chip) {
      return {
        id: chip.id,
        title: chip.nama,
        color: sanitizeColor(chip.warna),
        items: []
      };
    });
    const ungrouped = [];

    links.forEach(function (link) {
      let bestIndex = -1;
      let bestScore = 0;

      for (let i = 0; i < sortedChips.length; i++) {
        const sc = scoreLinkAgainstChip(link, sortedChips[i]);
        if (sc > bestScore) {
          bestScore = sc;
          bestIndex = i;
        }
      }

      if (bestIndex !== -1 && bestScore > 0) {
        groups[bestIndex].items.push(link);
      } else {
        ungrouped.push(link);
      }
    });

    const nonEmptyGroups = groups
      .filter(function (g) { return g.items.length > 0; })
      .map(function (g) {
        g.items.sort(function (a, b) { return (a.urutan || 999) - (b.urutan || 999); });
        return g;
      });

    if (ungrouped.length) {
      ungrouped.sort(function (a, b) { return (a.urutan || 999) - (b.urutan || 999); });
      nonEmptyGroups.push({
        id: '__other__',
        title: 'Layanan Lainnya',
        color: 'slate',
        items: ungrouped
      });
    }

    return nonEmptyGroups;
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
        '<button type="button" class="btn-open-portal is-teacher" data-action="open-teacher" data-link-id="' + escapeHtml(link.id) + '">' +
          ICONS.lock + '<span>Buka Portal</span>' +
        '</button>' +
        '<button type="button" class="btn-share-icon" data-action="share-link" data-link-id="' + escapeHtml(link.id) + '" title="Salin atau bagikan tautan (wajib password)" aria-label="Bagikan tautan khusus guru">' +
          ICONS.share +
        '</button>';
    } else {
      const targetHref = sanitizeHttpUrl(link.url);
      actionButtonsHtml =
        '<a class="btn-open-portal" href="' + escapeHtml(targetHref) + '" target="_blank" rel="noopener noreferrer" data-action="track-public" data-link-id="' + escapeHtml(link.id) + '">' +
          '<span>Buka Portal</span>' + ICONS.external +
        '</a>' +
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

  function renderGroupedServicesHtml(groups) {
    return groups.map(function (group) {
      return (
        '<div class="service-group">' +
          '<div class="service-group-header">' +
            '<div class="service-group-title-wrap">' +
              '<span class="service-group-dot dot-' + sanitizeColor(group.color) + '" aria-hidden="true"></span>' +
              '<h3 class="service-group-title">' + escapeHtml(group.title) + '</h3>' +
            '</div>' +
            '<span class="service-group-count">' + group.items.length + ' layanan</span>' +
          '</div>' +
          '<div class="service-group-items">' +
            group.items.map(buildServiceCardHtml).join('') +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function renderFallbackSuggestions() {
    if (!dom.fallbackSuggestions) return;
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

    if (!trimmedQuery && state.showAll) {
      const grouped = buildGroupedAllServices(items);
      if (grouped && grouped.length) {
        dom.resultsList.innerHTML = renderGroupedServicesHtml(grouped);
      } else {
        dom.resultsList.innerHTML = items.map(buildServiceCardHtml).join('');
      }
    } else {
      dom.resultsList.innerHTML = items.map(buildServiceCardHtml).join('');
    }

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
   * 9. AKSI BUKA TAB BARU, BAGIKAN WHATSAPP & VERIFIKASI KHUSUS GURU
   * ========================================================================== */

  function findLinkById(id) {
    for (let i = 0; i < state.links.length; i++) {
      if (state.links[i].id === id) return state.links[i];
    }
    return null;
  }

  function openInNewTab(url) {
    const safeUrl = sanitizeHttpUrl(url);
    if (!safeUrl) return false;

    const win = window.open(safeUrl, '_blank');
    if (win) {
      try {
        win.opener = null;
      } catch (err) {
        // Abaikan pembatasan cross-origin
      }
      return true;
    }
    return false;
  }

  function buildWhatsappShareUrl(title, url) {
    const school = state.settings.nama_instansi || 'SDN LAYUNGSARI 2';
    const text = 'Info Layanan ' + school + '\n*' + title + '*\n' + sanitizeHttpUrl(url);
    return 'https://wa.me/?text=' + encodeURIComponent(text);
  }

  function clearTeacherReadyLink() {
    const existing = document.getElementById('teacherReadyLinkBox');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
  }

  function showTeacherManualNewTabButton(targetUrl, labelText) {
    clearTeacherReadyLink();
    const box = document.createElement('div');
    box.id = 'teacherReadyLinkBox';
    box.className = 'compress-info-box';
    box.style.marginTop = '12px';
    box.innerHTML =
      '<div class="compress-metrics"><strong>Verifikasi berhasil!</strong> Browser menahan pembukaan otomatis. Ketuk tombol di bawah untuk membuka di tab baru:</div>' +
      '<div class="compress-actions">' +
        '<a href="' + escapeHtml(sanitizeHttpUrl(targetUrl)) + '" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" id="teacherManualOpenAnchor">' +
          escapeHtml(labelText) +
        '</a>' +
      '</div>';

    const footer = dom.teacherAuthForm.querySelector('.modal-footer');
    if (footer) {
      dom.teacherAuthForm.insertBefore(box, footer);
    } else {
      dom.teacherAuthForm.appendChild(box);
    }

    const anchor = box.querySelector('#teacherManualOpenAnchor');
    if (anchor) {
      anchor.addEventListener('click', function () {
        window.setTimeout(function () {
          closeModal('teacherAuthModal');
        }, 150);
      });
    }
  }

  async function executeVerifiedLinkAction(judul, url, mode, fromTeacherModal) {
    if (mode === 'copy') {
      const ok = await copyTextToClipboard(sanitizeHttpUrl(url));
      if (ok) {
        showToast('Tautan berhasil disalin ke papan klip.', 'success');
      } else {
        window.prompt('Salin tautan berikut:', sanitizeHttpUrl(url));
      }
      if (fromTeacherModal) closeModal('teacherAuthModal');
      return;
    }

    const targetUrl = mode === 'whatsapp' ? buildWhatsappShareUrl(judul, url) : sanitizeHttpUrl(url);
    const opened = openInNewTab(targetUrl);

    if (opened) {
      if (fromTeacherModal) closeModal('teacherAuthModal');
      return;
    }

    if (fromTeacherModal) {
      showTeacherManualNewTabButton(
        targetUrl,
        mode === 'whatsapp' ? 'Buka WhatsApp di Tab Baru' : 'Buka Portal di Tab Baru'
      );
    } else {
      showToast('Izinkan pembukaan tab baru di browser Anda lalu coba lagi.', 'info');
    }
  }

  function openShareModalForLink(link) {
    state.shareTargetLink = link;
    dom.shareTargetName.textContent = link.judul;
    const isTeacher = link.status === 'Guru';
    dom.shareProtectedNote.classList.toggle('hidden', !isTeacher);
    openModal('shareModal');
  }

  function openTeacherAuthModal(link, mode) {
    clearTeacherReadyLink();
    state.teacherPending = { link: link, mode: mode || 'open' };
    dom.teacherTargetInfo.textContent = link.judul;

    if (mode === 'copy') {
      dom.teacherModalSubtitle.textContent = 'Verifikasi password untuk menyalin tautan asli Guru.';
      dom.teacherAuthSubmitBtn.textContent = 'Verifikasi & Salin';
    } else if (mode === 'whatsapp') {
      dom.teacherModalSubtitle.textContent = 'Verifikasi password untuk membagikan tautan ke WhatsApp.';
      dom.teacherAuthSubmitBtn.textContent = 'Verifikasi & Kirim WA';
    } else {
      dom.teacherModalSubtitle.textContent = 'Masukkan password untuk membuka portal khusus Guru di tab baru.';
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

  function handleShareChoice(mode) {
    const link = state.shareTargetLink;
    if (!link) return;

    closeModal('shareModal');

    if (link.status === 'Guru') {
      openTeacherAuthModal(link, mode);
      return;
    }

    if (!link.url) {
      showToast('Alamat tautan tidak tersedia.', 'error');
      return;
    }

    executeVerifiedLinkAction(link.judul, link.url, mode, false);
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

    clearTeacherReadyLink();
    dom.teacherAuthError.classList.add('hidden');
    const prevBtnText = dom.teacherAuthSubmitBtn.textContent;
    dom.teacherAuthSubmitBtn.disabled = true;
    dom.teacherAuthSubmitBtn.textContent = 'Memeriksa...';

    try {
      const verified = await API.verifyTeacherLink(pending.link.id, pass, pending.mode);
      setMascotBubble('Akses khusus Guru terverifikasi!', 'happy');
      await executeVerifiedLinkAction(
        verified.judul || pending.link.judul,
        verified.url,
        pending.mode,
        true
      );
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
    dom.secretAdminTrigger.addEventListener('click', handleSecretTitleTap);

    dom.mascotFrame.addEventListener('click', function () {
      const lines = getMascotTapLines();
      const line = lines[state.mascotTapIndex % lines.length];
      state.mascotTapIndex += 1;
      setMascotBubble(line, 'happy');
    });

    dom.announcementPrevBtn.addEventListener('click', function () {
      stepAnnouncement(-1);
      setupAnnouncementRotation();
    });
    dom.announcementNextBtn.addEventListener('click', function () {
      stepAnnouncement(1);
      setupAnnouncementRotation();
    });

    window.addEventListener('resize', function () {
      if (state.resizeTimer) window.clearTimeout(state.resizeTimer);
      state.resizeTimer = window.setTimeout(function () {
        if (state.activeAnnouncements.length) {
          renderAnnouncementBar();
        }
      }, 240);
    });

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

    dom.clearSearchBtn.addEventListener('click', function () {
      state.query = '';
      state.activeChipId = '';
      state.showAll = false;
      dom.searchInput.value = '';
      renderQuickChips();
      renderResults(true);
      dom.searchInput.focus();
    });

    dom.quickChipsContainer.addEventListener('click', function (e) {
      const btn = e.target.closest('.quick-chip');
      if (!btn) return;

      const chipId = btn.getAttribute('data-chip-id');
      const targetQuery = btn.getAttribute('data-chip-query') || '';

      if (state.activeChipId === chipId) {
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

    dom.resultsList.addEventListener('click', function (e) {
      const target = e.target.closest('[data-action]');
      if (!target) return;

      const action = target.getAttribute('data-action');
      const linkId = target.getAttribute('data-link-id');
      if (!linkId) return;

      if (action === 'track-public') {
        API.trackClick(linkId);
      } else if (action === 'open-teacher') {
        const link = findLinkById(linkId);
        if (link && link.status === 'Guru') {
          openTeacherAuthModal(link, 'open');
        }
      } else if (action === 'share-link') {
        const link = findLinkById(linkId);
        if (link) openShareModalForLink(link);
      }
    });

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

    dom.shareCopyBtn.addEventListener('click', function () {
      handleShareChoice('copy');
    });
    dom.shareWaBtn.addEventListener('click', function () {
      handleShareChoice('whatsapp');
    });
    dom.teacherAuthForm.addEventListener('submit', handleTeacherAuthSubmit);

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

    state.expiryCheckTimer = window.setInterval(function () {
      if (state.announcements.length) {
        refreshActiveAnnouncements();
      }
      if (!state.query.trim() && !state.showAll && !state.isLoading) {
        setMascotBubble(getTimeBasedGreeting(), null);
      }
    }, 30000);
  }

  function init() {
    cacheDom();
    if (dom.dynamicFavicon) {
      state.defaultFaviconHref = dom.dynamicFavicon.getAttribute('href') || '';
    }
    startLoaderMessages();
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
    sanitizeHttpUrl: sanitizeHttpUrl,
    getIconSvg: getIconSvg,
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal,
    initPasswordToggles: initPasswordToggles,
    updateFavicon: updateFavicon,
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
