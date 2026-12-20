(function (root) {
  'use strict';

  var PROFILE_STORAGE_KEY = 'crack_profile';
  var APP_VERSION = '0.1.0';

  var I18N = {
    ja: {
      appTitle: 'クラック抽出 ＆ 簡易幅推定カメラ',
      appSub: 'ひび割れ強調・横断FWHM幅推定・調査カード作成',
      overviewTitle: 'このアプリについて',
      overviewDesc: 'RC基礎・外壁・モルタル等のひび割れをスマホで接写または写真読込し、基準物（100円玉・定規等）の2点指定からクラックの簡易推定幅（mm）と輝度断面グラフ、調査カード（PNG/CSV/JSON/ZIP）をブラウザ内だけで作成します。',
      feat1: '完全ローカル処理（写真・記録は外部送信されません）',
      feat2: '正対ガイド付きカメラ撮影 ＆ アルバム写真・デモ画像対応',
      feat3: '局所適応二値化によるクラック抽出 ＆ 半値全幅（FWHM）推定',
      disclaimer: '免責事項：本アプリはひび割れ調査の補助・簡易目安の算出ツールです。厳密な幅測定・構造診断・瑕疵判定にはクラックスケール・クラックマイクロスコープ等の専用器具と専門家による判断を使用してください。',
      consentTitle: '利用規約・センサー診断',
      consentLabel: '利用規約およびプライバシーポリシー（免責事項を含む）に同意します',
      termsLink: '利用規約',
      privacyLink: 'プライバシーポリシー',
      startDiagBtn: 'センサーチェック開始',
      quickPhotoBtn: '写真読込モードで進む（カメラ不要）',
      quickDemoBtn: 'デモ画像で試す（今すぐ体験）',
      diagIdle: '規約に同意してから「センサーチェック開始」を押してください。',
      diagRunning: '環境とセンサーを確認中...',
      diagCameraOk: 'カメラが利用可能です。撮影・解析画面へ進めます。',
      diagCameraNg: 'カメラが利用できません。写真読込モードまたはデモ画像モードでご利用ください。',
      checkHttps: 'HTTPS / セキュアコンテキスト',
      checkCamera: '背面カメラ（必須・撮影モード）',
      checkOrientation: '傾きセンサー（任意・正対ガイド用）',
      pending: '未実施',
      ok: 'OK',
      warn: '注意',
      error: 'NG',
      goCameraBtn: '撮影・解析画面へ進む',
      goPhotoBtn: '写真読込モードで進む',
      goDemoBtn: 'デモ画像で試す',
      httpsOkDetail: 'セキュア接続でカメラ・センサーAPIが利用可能です。',
      httpsNgDetail: 'HTTPS（またはlocalhost）で開いてください。',
      camOkDetail: '背面カメラへのアクセスを確認し、ストリームを解放しました。',
      camNoApiDetail: 'このブラウザはカメラAPIに対応していません。写真読込モードをご利用ください。',
      camDeniedDetail: 'カメラ権限が拒否されたか、カメラが見つかりませんでした。写真読込モードをご利用ください。',
      oriOkDetail: '傾きセンサーAPIを検出しました（撮影時の壁面・床面正対ガイドに使用します）。',
      oriWarnDetail: '傾きセンサーが未対応または未許可ですが、カメラ撮影・解析はそのまま利用できます。'
    },
    en: {
      appTitle: 'Crack Width Analyzer',
      appSub: 'Crack Highlight, Cross-Section FWHM Width & Inspection Card',
      overviewTitle: 'About This App',
      overviewDesc: 'Capture close-up photos or import images of concrete/wall cracks, calibrate scale with a reference object (coin, card, ruler), extract crack lines, estimate approximate width (mm) via luminance FWHM, and export an inspection card (PNG/CSV/JSON/ZIP) locally in your browser.',
      feat1: '100% local processing (photos and notes are never uploaded)',
      feat2: 'Parallel camera guide + existing photo import & built-in demo image',
      feat3: 'Local adaptive crack extraction & subpixel FWHM width estimation',
      disclaimer: 'Disclaimer: This app is a supplementary estimation tool only. For accurate width measurements, structural diagnostics, or defect judgments, always use a calibrated crack scale/microscope and qualified professional judgment.',
      consentTitle: 'Terms & Sensor Diagnostics',
      consentLabel: 'I agree to the Terms of Use and Privacy Policy (including the disclaimer)',
      termsLink: 'Terms of Use',
      privacyLink: 'Privacy Policy',
      startDiagBtn: 'Start Sensor Check',
      quickPhotoBtn: 'Open Photo Import Mode (No Camera)',
      quickDemoBtn: 'Try with Demo Image',
      diagIdle: 'Agree to the terms, then tap "Start Sensor Check".',
      diagRunning: 'Checking environment and sensors...',
      diagCameraOk: 'Camera is ready. You can proceed to Capture & Analysis.',
      diagCameraNg: 'Camera unavailable. You can still use Photo Import or Demo Image mode.',
      checkHttps: 'HTTPS / Secure Context',
      checkCamera: 'Rear Camera (Required for Capture)',
      checkOrientation: 'Orientation Sensor (Optional Guide)',
      pending: 'Pending',
      ok: 'OK',
      warn: 'WARN',
      error: 'NG',
      goCameraBtn: 'Proceed to Camera & Analysis',
      goPhotoBtn: 'Proceed in Photo Import Mode',
      goDemoBtn: 'Try Demo Image Mode',
      httpsOkDetail: 'Secure context detected; camera and sensor APIs are permitted.',
      httpsNgDetail: 'Please open this page over HTTPS (or localhost).',
      camOkDetail: 'Rear camera access verified and stream released cleanly.',
      camNoApiDetail: 'Camera API is unavailable in this browser. Use Photo Import mode.',
      camDeniedDetail: 'Camera permission denied or no camera found. Use Photo Import mode.',
      oriOkDetail: 'Orientation API detected (used for wall/floor parallel framing guide).',
      oriWarnDetail: 'Orientation sensor unavailable or denied; camera capture still works normally.'
    }
  };

  function checkHttps(locationObj) {
    var loc = locationObj || (typeof location !== 'undefined' ? location : null);
    if (!loc) {
      return { status: 'error', code: 'NO_LOCATION', ok: false };
    }
    var proto = String(loc.protocol || '').toLowerCase();
    var host = String(loc.hostname || '').toLowerCase();
    var secure = proto === 'https:' || host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
    return {
      status: secure ? 'ok' : 'error',
      code: secure ? 'HTTPS_OK' : 'HTTPS_REQUIRED',
      ok: secure
    };
  }

  async function checkCamera(navigatorObj) {
    var nav = navigatorObj !== undefined ? navigatorObj : (typeof navigator !== 'undefined' ? navigator : null);
    if (!nav || !nav.mediaDevices || typeof nav.mediaDevices.getUserMedia !== 'function') {
      return { status: 'error', code: 'CAMERA_NO_API', ok: false };
    }
    var stream = null;
    try {
      stream = await nav.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });
      var tracks = stream && typeof stream.getVideoTracks === 'function'
        ? stream.getVideoTracks()
        : (stream && typeof stream.getTracks === 'function' ? stream.getTracks() : []);
      var hasTrack = tracks.length > 0;
      if (stream && typeof stream.getTracks === 'function') {
        stream.getTracks().forEach(function (t) {
          if (t && typeof t.stop === 'function') t.stop();
        });
      }
      return {
        status: hasTrack ? 'ok' : 'error',
        code: hasTrack ? 'CAMERA_OK' : 'CAMERA_NO_TRACK',
        ok: hasTrack
      };
    } catch (err) {
      if (stream && typeof stream.getTracks === 'function') {
        stream.getTracks().forEach(function (t) {
          if (t && typeof t.stop === 'function') t.stop();
        });
      }
      return {
        status: 'error',
        code: 'CAMERA_DENIED',
        ok: false,
        errorName: err && err.name ? err.name : 'Error'
      };
    }
  }

  async function checkOrientation(windowObj) {
    var win = windowObj !== undefined ? windowObj : (typeof window !== 'undefined' ? window : null);
    if (!win) {
      return { status: 'warn', code: 'ORIENTATION_UNAVAILABLE', ok: false };
    }
    var hasDoe = typeof win.DeviceOrientationEvent !== 'undefined';
    var hasDme = typeof win.DeviceMotionEvent !== 'undefined';
    if (!hasDoe && !hasDme) {
      return { status: 'warn', code: 'ORIENTATION_UNAVAILABLE', ok: false };
    }
    // Note: iOS Safari requires user gesture; calling inside click handler is valid
    if (hasDoe && typeof win.DeviceOrientationEvent.requestPermission === 'function') {
      try {
        var res = await win.DeviceOrientationEvent.requestPermission();
        if (res === 'granted') {
          return { status: 'ok', code: 'ORIENTATION_OK', ok: true };
        }
        return { status: 'warn', code: 'ORIENTATION_DENIED', ok: false };
      } catch (_) {
        return { status: 'warn', code: 'ORIENTATION_DENIED', ok: false };
      }
    }
    return { status: 'ok', code: 'ORIENTATION_OK', ok: true };
  }

  function buildProfile(results) {
    var r = results || {};
    var httpsOk = Boolean(r.https && r.https.ok);
    var cameraAvailable = Boolean(r.camera && r.camera.ok);
    var orientationAvailable = Boolean(r.orientation && r.orientation.ok);
    return {
      version: APP_VERSION,
      checkedAt: new Date().toISOString(),
      httpsOk: httpsOk,
      cameraAvailable: cameraAvailable,
      orientationAvailable: orientationAvailable,
      recommendedMode: cameraAvailable ? 'camera' : 'photo',
      checks: {
        https: r.https || { status: 'error', ok: false },
        camera: r.camera || { status: 'error', ok: false },
        orientation: r.orientation || { status: 'warn', ok: false }
      }
    };
  }

  async function runDiagnostics(env) {
    var e = env || {};
    var httpsRes = checkHttps(e.locationObj);
    var camRes = await checkCamera(e.navigatorObj);
    var oriRes = await checkOrientation(e.windowObj);
    return buildProfile({
      https: httpsRes,
      camera: camRes,
      orientation: oriRes
    });
  }

  function saveProfile(storage, profile) {
    var store = storage || (typeof sessionStorage !== 'undefined' ? sessionStorage : null);
    if (!store || typeof store.setItem !== 'function') return false;
    try {
      store.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      return true;
    } catch (_) {
      return false;
    }
  }

  function loadProfile(storage) {
    var store = storage || (typeof sessionStorage !== 'undefined' ? sessionStorage : null);
    if (!store || typeof store.getItem !== 'function') return null;
    try {
      var raw = store.getItem(PROFILE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function initDiagnosticsPage() {
    if (typeof document === 'undefined') return;
    var consentCheck = document.getElementById('consentCheckbox');
    var startBtn = document.getElementById('startDiagBtn');
    var quickPhotoBtn = document.getElementById('quickPhotoBtn');
    var quickDemoBtn = document.getElementById('quickDemoBtn');
    var statusEl = document.getElementById('diagStatus');
    var resultBox = document.getElementById('resultActions');
    var goCameraLink = document.getElementById('goCameraLink');
    var goPhotoLink = document.getElementById('goPhotoLink');
    var goDemoLink = document.getElementById('goDemoLink');
    var themeToggle = document.getElementById('themeToggle');
    var langToggle = document.getElementById('langToggle');

    if (!consentCheck || !startBtn) return;

    var currentLang = (typeof localStorage !== 'undefined' && localStorage.getItem('crack_lang')) || 'ja';
    var currentTheme = (typeof localStorage !== 'undefined' && localStorage.getItem('crack_theme')) || 'dark';
    var lastProfile = null;

    function t(key) {
      return (I18N[currentLang] && I18N[currentLang][key]) || I18N.ja[key] || key;
    }

    function applyTheme(theme) {
      currentTheme = theme === 'light' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', currentTheme);
      if (themeToggle) themeToggle.textContent = currentTheme === 'light' ? '🌙' : '☀️';
      try { localStorage.setItem('crack_theme', currentTheme); } catch (_) {}
    }

    function setBadge(id, status) {
      var el = document.getElementById(id);
      if (!el) return;
      el.className = 'badge' + (status === 'ok' ? ' badge-ok' : status === 'warn' ? ' badge-warn' : status === 'error' ? ' badge-error' : '');
      el.textContent = status === 'ok' ? t('ok') : status === 'warn' ? t('warn') : status === 'error' ? t('error') : t('pending');
    }

    function renderProfile(profile) {
      if (!profile) {
        setBadge('badgeHttps', 'pending');
        setBadge('badgeCamera', 'pending');
        setBadge('badgeOrientation', 'pending');
        var d1 = document.getElementById('detailHttps');
        var d2 = document.getElementById('detailCamera');
        var d3 = document.getElementById('detailOrientation');
        if (d1) d1.textContent = '';
        if (d2) d2.textContent = '';
        if (d3) d3.textContent = '';
        if (statusEl) statusEl.textContent = t('diagIdle');
        return;
      }

      var ch = profile.checks;
      setBadge('badgeHttps', ch.https.status);
      setBadge('badgeCamera', ch.camera.status);
      setBadge('badgeOrientation', ch.orientation.status);

      var detailHttps = document.getElementById('detailHttps');
      var detailCamera = document.getElementById('detailCamera');
      var detailOrientation = document.getElementById('detailOrientation');
      if (detailHttps) detailHttps.textContent = ch.https.ok ? t('httpsOkDetail') : t('httpsNgDetail');
      if (detailCamera) {
        detailCamera.textContent = ch.camera.ok
          ? t('camOkDetail')
          : (ch.camera.code === 'CAMERA_NO_API' ? t('camNoApiDetail') : t('camDeniedDetail'));
      }
      if (detailOrientation) detailOrientation.textContent = ch.orientation.ok ? t('oriOkDetail') : t('oriWarnDetail');

      if (statusEl) {
        statusEl.textContent = profile.cameraAvailable ? t('diagCameraOk') : t('diagCameraNg');
      }
      if (resultBox) resultBox.hidden = false;
      if (goCameraLink) goCameraLink.hidden = !profile.cameraAvailable;
      if (goPhotoLink) goPhotoLink.hidden = false;
      if (goDemoLink) goDemoLink.hidden = false;
    }

    function applyLang(lang) {
      currentLang = lang === 'en' ? 'en' : 'ja';
      document.documentElement.lang = currentLang;
      if (langToggle) langToggle.textContent = currentLang === 'ja' ? 'EN' : 'JA';
      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        var key = el.getAttribute('data-i18n');
        if (key && I18N[currentLang][key]) {
          el.textContent = I18N[currentLang][key];
        }
      });
      renderProfile(lastProfile);
      try { localStorage.setItem('crack_lang', currentLang); } catch (_) {}
    }

    function syncConsent() {
      var agreed = Boolean(consentCheck.checked);
      startBtn.disabled = !agreed;
      if (quickPhotoBtn) quickPhotoBtn.disabled = !agreed;
      if (quickDemoBtn) quickDemoBtn.disabled = !agreed;
    }

    consentCheck.addEventListener('change', syncConsent);

    startBtn.addEventListener('click', async function () {
      if (!consentCheck.checked) return;
      startBtn.disabled = true;
      if (statusEl) statusEl.textContent = t('diagRunning');
      var profile = await runDiagnostics();
      lastProfile = profile;
      saveProfile(null, profile);
      renderProfile(profile);
      startBtn.disabled = false;
    });

    if (quickPhotoBtn) {
      quickPhotoBtn.addEventListener('click', function () {
        if (!consentCheck.checked) return;
        var profile = buildProfile({
          https: checkHttps(),
          camera: { status: 'warn', code: 'SKIPPED', ok: false },
          orientation: { status: 'warn', code: 'SKIPPED', ok: false }
        });
        saveProfile(null, profile);
        window.location.href = './app/index.html?mode=photo';
      });
    }

    if (quickDemoBtn) {
      quickDemoBtn.addEventListener('click', function () {
        if (!consentCheck.checked) return;
        var profile = buildProfile({
          https: checkHttps(),
          camera: { status: 'warn', code: 'DEMO_MODE', ok: false },
          orientation: { status: 'warn', code: 'DEMO_MODE', ok: false }
        });
        saveProfile(null, profile);
        window.location.href = './app/index.html?mode=demo';
      });
    }

    if (themeToggle) {
      themeToggle.addEventListener('click', function () {
        applyTheme(currentTheme === 'light' ? 'dark' : 'light');
      });
    }
    if (langToggle) {
      langToggle.addEventListener('click', function () {
        applyLang(currentLang === 'ja' ? 'en' : 'ja');
      });
    }

    applyTheme(currentTheme);
    applyLang(currentLang);
    syncConsent();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initDiagnosticsPage);
    } else {
      initDiagnosticsPage();
    }
  }

  var api = {
    PROFILE_STORAGE_KEY: PROFILE_STORAGE_KEY,
    checkHttps: checkHttps,
    checkCamera: checkCamera,
    checkOrientation: checkOrientation,
    buildProfile: buildProfile,
    runDiagnostics: runDiagnostics,
    saveProfile: saveProfile,
    loadProfile: loadProfile
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.CrackDiagnostics = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
