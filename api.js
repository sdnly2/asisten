/**
 * ============================================================================
 * PORTAL ASISTEN PENCARIAN CEPAT - SDN LAYUNGSARI 2
 * Modul Komunikasi API & Cache Lokal - File: api.js (v1.1.0)
 * ============================================================================
 * Pembaruan v1.1.0:
 * - Penambahan endpoint adminUploadLogo & adminRemoveLogo untuk Logo & Favicon
 * ============================================================================
 */

(function (window) {
  'use strict';

  const CFG = window.PORTAL_CONFIG || {};

  /* ==========================================================================
   * 1. PENYIMPANAN LOKAL AMAN (LOCALSTORAGE FALLBACK)
   * ========================================================================== */

  const SafeStorage = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (err) {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
        return true;
      } catch (err) {
        return false;
      }
    },
    remove(key) {
      try {
        window.localStorage.removeItem(key);
        return true;
      } catch (err) {
        return false;
      }
    }
  };

  /* ==========================================================================
   * 2. VALIDASI KONFIGURASI & MANAJEMEN TOKEN ADMIN
   * ========================================================================== */

  function getApiUrl() {
    return String(CFG.GAS_WEBAPP_URL || '').trim();
  }

  function isConfigured() {
    const url = getApiUrl();
    return Boolean(
      url &&
      url.startsWith('https://script.google.com/') &&
      url !== 'TEMPEL_URL_WEB_APP_GAS_DI_SINI'
    );
  }

  function getAdminToken() {
    return String(SafeStorage.get(CFG.ADMIN_TOKEN_KEY || 'sdnl2_portal_admin_token_v1') || '').trim();
  }

  function setAdminToken(token) {
    const key = CFG.ADMIN_TOKEN_KEY || 'sdnl2_portal_admin_token_v1';
    if (token) {
      SafeStorage.set(key, String(token).trim());
    } else {
      SafeStorage.remove(key);
    }
  }

  function clearAdminToken() {
    SafeStorage.remove(CFG.ADMIN_TOKEN_KEY || 'sdnl2_portal_admin_token_v1');
  }

  /* ==========================================================================
   * 3. CACHE DATA PUBLIK (UNTUK TAMPILAN INSTAN)
   * ========================================================================== */

  function getCachedPublicData() {
    const key = CFG.CACHE_KEY_PUBLIC || 'sdnl2_portal_public_cache_v1';
    const raw = SafeStorage.get(key);
    if (!raw) return null;

    try {
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.data) return null;

      const maxAge = Number(CFG.CACHE_MAX_AGE_MS) || (1000 * 60 * 30);
      const ageMs = Date.now() - Number(parsed.savedAt || 0);
      return {
        data: parsed.data,
        savedAt: parsed.savedAt || 0,
        isFresh: ageMs >= 0 && ageMs <= maxAge
      };
    } catch (err) {
      SafeStorage.remove(key);
      return null;
    }
  }

  function savePublicCache(data) {
    if (!data) return;
    const key = CFG.CACHE_KEY_PUBLIC || 'sdnl2_portal_public_cache_v1';
    try {
      SafeStorage.set(key, JSON.stringify({
        savedAt: Date.now(),
        data: data
      }));
    } catch (err) {
      // Abaikan jika kapasitas penyimpanan browser penuh
    }
  }

  function clearPublicCache() {
    SafeStorage.remove(CFG.CACHE_KEY_PUBLIC || 'sdnl2_portal_public_cache_v1');
  }

  /* ==========================================================================
   * 4. MESIN REQUEST KE GOOGLE APPS SCRIPT (BEBAS CORS PREFLIGHT)
   * ========================================================================== */

  function createApiError(message, code) {
    const err = new Error(message || 'Terjadi kesalahan saat menghubungi server.');
    if (code) err.code = code;
    return err;
  }

  async function requestServer(action, payload, options) {
    if (!isConfigured()) {
      throw createApiError(
        'URL Google Apps Script belum diatur di file config.js.',
        'NOT_CONFIGURED'
      );
    }

    const opts = options || {};
    const method = opts.method || 'POST';
    const requireAuth = Boolean(opts.requireAuth);
    const timeoutMs = Number(opts.timeoutMs) || Number(CFG.REQUEST_TIMEOUT_MS) || 20000;

    const bodyObj = Object.assign({}, payload || {}, { action: action });

    if (requireAuth) {
      const token = getAdminToken();
      if (!token) {
        throw createApiError('Sesi admin tidak ditemukan. Silakan login kembali.', 'UNAUTHORIZED');
      }
      bodyObj.token = token;
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let timerId = null;

    if (controller) {
      timerId = window.setTimeout(function () {
        controller.abort();
      }, timeoutMs);
    }

    try {
      let url = getApiUrl();
      const fetchOptions = {
        method: method,
        redirect: 'follow',
        cache: 'no-store'
      };

      if (controller) {
        fetchOptions.signal = controller.signal;
      }

      if (method === 'GET') {
        const sep = url.indexOf('?') === -1 ? '?' : '&';
        url += sep + 'action=' + encodeURIComponent(action) + '&_t=' + Date.now();
      } else {
        // Menggunakan text/plain agar browser tidak memicu preflight OPTIONS yang ditolak GAS
        fetchOptions.headers = {
          'Content-Type': 'text/plain;charset=utf-8'
        };
        fetchOptions.body = JSON.stringify(bodyObj);
      }

      const response = await window.fetch(url, fetchOptions);
      if (!response.ok) {
        throw createApiError(
          'Server merespons dengan status ' + response.status + '. Coba beberapa saat lagi.',
          'HTTP_ERROR'
        );
      }

      const text = await response.text();
      let json = null;

      try {
        json = JSON.parse(text);
      } catch (parseErr) {
        if (text && (text.indexOf('<!DOCTYPE html>') !== -1 || text.indexOf('<html') !== -1)) {
          throw createApiError(
            'Server tidak mengembalikan data JSON. Pastikan Deploy Web App GAS disetel ke "Siapa saja (Anyone)".',
            'INVALID_DEPLOY'
          );
        }
        throw createApiError('Format balasan server tidak dapat dibaca.', 'PARSE_ERROR');
      }

      if (!json || json.ok === false) {
        if (json && json.code === 'UNAUTHORIZED') {
          clearAdminToken();
          throw createApiError(
            json.message || 'Sesi admin telah berakhir. Silakan login kembali.',
            'UNAUTHORIZED'
          );
        }
        throw createApiError(
          (json && json.message) || 'Permintaan gagal diproses oleh server.',
          (json && json.code) || 'SERVER_ERROR'
        );
      }

      return json;
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw createApiError(
          'Koneksi ke server terlalu lama. Periksa jaringan internet lalu coba lagi.',
          'TIMEOUT'
        );
      }
      if (err && err.code) {
        throw err;
      }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        throw createApiError('Anda sedang offline. Periksa koneksi internet Anda.', 'OFFLINE');
      }
      throw createApiError(
        'Tidak dapat terhubung ke server sekolah. Coba muat ulang beberapa saat lagi.',
        'NETWORK_ERROR'
      );
    } finally {
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    }
  }

  /* ==========================================================================
   * 5. API PUBLIK
   * ========================================================================== */

  async function fetchPublicData() {
    const res = await requestServer('getPublicData', null, { method: 'GET' });
    if (res && res.data) {
      savePublicCache(res.data);
      return res.data;
    }
    throw createApiError('Data portal tidak ditemukan.', 'EMPTY_DATA');
  }

  async function verifyTeacherLink(id, password, mode) {
    const res = await requestServer('verifyTeacherLink', {
      id: id,
      password: password,
      mode: mode || 'open'
    });
    return res.data;
  }

  function trackClick(id) {
    if (!id || !isConfigured()) return;
    requestServer('trackClick', { id: id }, { timeoutMs: 10000 }).catch(function () {
      // Abaikan error statistik agar pengalaman pengguna tetap mulus
    });
  }

  function logFailedSearch(keyword) {
    const clean = String(keyword || '').trim();
    if (clean.length < 2 || !isConfigured()) return;
    requestServer('logFailedSearch', { keyword: clean }, { timeoutMs: 10000 }).catch(function () {
      // Abaikan error log pencarian
    });
  }

  /* ==========================================================================
   * 6. API AUTENTIKASI & PANEL ADMIN
   * ========================================================================== */

  async function adminLogin(password) {
    const res = await requestServer('adminLogin', { password: password });
    if (res.token) {
      setAdminToken(res.token);
    }
    return res;
  }

  async function adminLogout() {
    const token = getAdminToken();
    clearAdminToken();
    if (!token || !isConfigured()) return { ok: true };
    try {
      return await requestServer('adminLogout', { token: token }, { timeoutMs: 8000 });
    } catch (err) {
      return { ok: true };
    }
  }

  async function adminCheckSession() {
    const token = getAdminToken();
    if (!token) return false;
    try {
      const res = await requestServer('adminCheckSession', { token: token }, { timeoutMs: 12000 });
      if (!res.valid) {
        clearAdminToken();
        return false;
      }
      return true;
    } catch (err) {
      return false;
    }
  }

  async function adminGetDashboard() {
    const res = await requestServer('adminGetDashboard', {}, { requireAuth: true });
    return res.data;
  }

  async function adminSaveLink(item) {
    const res = await requestServer('adminSaveLink', { item: item }, { requireAuth: true });
    clearPublicCache();
    return res;
  }

  async function adminDeleteLink(id, confirmText) {
    const res = await requestServer(
      'adminDeleteLink',
      { id: id, confirmText: confirmText },
      { requireAuth: true }
    );
    clearPublicCache();
    return res;
  }

  async function adminSaveAnnouncement(item) {
    const res = await requestServer('adminSaveAnnouncement', { item: item }, { requireAuth: true });
    clearPublicCache();
    return res;
  }

  async function adminDeleteAnnouncement(id, confirmText) {
    const res = await requestServer(
      'adminDeleteAnnouncement',
      { id: id, confirmText: confirmText },
      { requireAuth: true }
    );
    clearPublicCache();
    return res;
  }

  async function adminSaveQuickChip(item) {
    const res = await requestServer('adminSaveQuickChip', { item: item }, { requireAuth: true });
    clearPublicCache();
    return res;
  }

  async function adminDeleteQuickChip(id, confirmText) {
    const res = await requestServer(
      'adminDeleteQuickChip',
      { id: id, confirmText: confirmText },
      { requireAuth: true }
    );
    clearPublicCache();
    return res;
  }

  async function adminSaveSettings(settings) {
    const res = await requestServer('adminSaveSettings', { settings: settings }, { requireAuth: true });
    clearPublicCache();
    return res;
  }

  async function adminUploadMascot(base64Data, mimeType, fileName) {
    const res = await requestServer(
      'adminUploadMascot',
      {
        base64Data: base64Data,
        mimeType: mimeType,
        fileName: fileName
      },
      {
        requireAuth: true,
        timeoutMs: 45000
      }
    );
    clearPublicCache();
    return res;
  }

  async function adminRemoveMascot() {
    const res = await requestServer('adminRemoveMascot', {}, { requireAuth: true });
    clearPublicCache();
    return res;
  }

  async function adminUploadLogo(base64Data, mimeType, fileName) {
    const res = await requestServer(
      'adminUploadLogo',
      {
        base64Data: base64Data,
        mimeType: mimeType,
        fileName: fileName
      },
      {
        requireAuth: true,
        timeoutMs: 45000
      }
    );
    clearPublicCache();
    return res;
  }

  async function adminRemoveLogo() {
    const res = await requestServer('adminRemoveLogo', {}, { requireAuth: true });
    clearPublicCache();
    return res;
  }

  async function adminChangePasswords(currentAdminPassword, newAdminPassword, newTeacherDefaultPassword) {
    return requestServer(
      'adminChangePasswords',
      {
        currentAdminPassword: currentAdminPassword,
        newAdminPassword: newAdminPassword,
        newTeacherDefaultPassword: newTeacherDefaultPassword
      },
      { requireAuth: true }
    );
  }

  async function adminClearSearchLogs(confirmText) {
    return requestServer(
      'adminClearSearchLogs',
      { confirmText: confirmText },
      { requireAuth: true }
    );
  }

  /* ==========================================================================
   * 7. EKSPOR GLOBAL
   * ========================================================================== */

  window.PortalAPI = Object.freeze({
    isConfigured: isConfigured,
    getAdminToken: getAdminToken,
    clearAdminToken: clearAdminToken,
    getCachedPublicData: getCachedPublicData,
    savePublicCache: savePublicCache,
    clearPublicCache: clearPublicCache,
    fetchPublicData: fetchPublicData,
    verifyTeacherLink: verifyTeacherLink,
    trackClick: trackClick,
    logFailedSearch: logFailedSearch,
    adminLogin: adminLogin,
    adminLogout: adminLogout,
    adminCheckSession: adminCheckSession,
    adminGetDashboard: adminGetDashboard,
    adminSaveLink: adminSaveLink,
    adminDeleteLink: adminDeleteLink,
    adminSaveAnnouncement: adminSaveAnnouncement,
    adminDeleteAnnouncement: adminDeleteAnnouncement,
    adminSaveQuickChip: adminSaveQuickChip,
    adminDeleteQuickChip: adminDeleteQuickChip,
    adminSaveSettings: adminSaveSettings,
    adminUploadMascot: adminUploadMascot,
    adminRemoveMascot: adminRemoveMascot,
    adminUploadLogo: adminUploadLogo,
    adminRemoveLogo: adminRemoveLogo,
    adminChangePasswords: adminChangePasswords,
    adminClearSearchLogs: adminClearSearchLogs
  });
})(window);
