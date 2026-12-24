/**
 * ============================================================================
 * PORTAL ASISTEN PENCARIAN CEPAT - SDN LAYUNGSARI 2
 * Konfigurasi Frontend (GitHub Pages) - File: config.js
 * ============================================================================
 * Petunjuk:
 * - Ganti nilai GAS_WEBAPP_URL di bawah dengan URL Aplikasi Web hasil
 *   Deploy dari Google Apps Script (wajib berakhiran /exec).
 * - File lain (api.js, app-public.js, app-admin.js) tidak perlu diubah.
 * ============================================================================
 */

window.PORTAL_CONFIG = Object.freeze({
  // 1. WAJIB DIISI: URL Web App Google Apps Script (berakhiran /exec)
  GAS_WEBAPP_URL: 'https://script.google.com/macros/s/AKfycbzMr3JTEQ7p5skloxwN55oazhp9xDKFJXkNCMhUykVxPEztWE5BOhgtsIJGiiZK4TpW/exec',

  // 2. Identitas & Versi Aplikasi
  APP_NAME: 'SDN LAYUNGSARI 2',
  APP_SUBTITLE: 'Asisten Pencarian Cepat Layanan Sekolah',
  DEFAULT_GREETING: 'Hari ini sedang mencari layanan apa?',
  APP_VERSION: '1.0.0',

  // 3. Pemicu Rahasia Panel Admin (Klik/Ketuk Judul 5x Berturut-turut)
  ADMIN_TAP_COUNT: 5,
  ADMIN_TAP_WINDOW_MS: 2000, // Jeda maksimal rangkaian ketukan (2 detik)

  // 4. Pengaturan Cache Lokal & Sesi Admin
  CACHE_KEY_PUBLIC: 'sdnl2_portal_public_cache_v1',
  CACHE_MAX_AGE_MS: 1000 * 60 * 30, // 30 menit (tetap disinkronkan di belakang layar)
  ADMIN_TOKEN_KEY: 'sdnl2_portal_admin_token_v1',
  REQUEST_TIMEOUT_MS: 20000, // Batas tunggu koneksi ke server (20 detik)

  // 5. Pengaturan Interaksi Antarmuka & Pencarian
  ANNOUNCEMENT_ROTATE_MS: 5500, // Pergantian slider pengumuman (5,5 detik)
  SEARCH_DEBOUNCE_MS: 180, // Jeda singkat sebelum pencarian diproses
  FAILED_SEARCH_LOG_DELAY_MS: 1500, // Tunggu jeda ketik sebelum mencatat pencarian kosong

  // 6. Pengaturan Kompresi Otomatis Gambar Maskot (di Browser Admin)
  MASCOT_MAX_DIMENSION_PX: 640, // Resolusi maksimal PNG/JPG/WebP setelah dikompresi
  MASCOT_COMPRESS_QUALITY: 0.85, // Kualitas kompresi gambar (0.1 - 1.0)
  MASCOT_MAX_UPLOAD_BYTES: 4 * 1024 * 1024, // Batas ukuran upload 4 MB (selaras dengan Code.gs)
  MASCOT_ALLOWED_TYPES: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'],

  // 7. Palet Warna Pastel & Daftar Ikon (Dipakai Bersama Publik & Admin)
  COLOR_THEMES: ['blue', 'emerald', 'amber', 'purple', 'rose', 'slate'],
  ICON_OPTIONS: [
    { id: 'chart', label: 'Grafik / Nilai' },
    { id: 'document', label: 'Dokumen / Berkas' },
    { id: 'calendar', label: 'Kalender / Jadwal' },
    { id: 'lock', label: 'Gembok / Khusus Guru' },
    { id: 'book', label: 'Buku / Belajar' },
    { id: 'users', label: 'Siswa / Orang Tua' },
    { id: 'clipboard', label: 'Formulir / Survei' },
    { id: 'megaphone', label: 'Info / Pengumuman' },
    { id: 'globe', label: 'Website Umum' }
  ]
});
