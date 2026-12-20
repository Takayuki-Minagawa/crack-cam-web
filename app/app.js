(function (root) {
  'use strict';

  var Limits = (typeof module !== 'undefined' && module.exports) ? require('./limits.js') : root.CrackLimits;
  var WakeLock = (typeof module !== 'undefined' && module.exports) ? require('./wake-lock.js') : root.CrackWakeLock;
  var Sensor = (typeof module !== 'undefined' && module.exports) ? require('./sensor.js') : root.CrackSensor;
  var Analysis = (typeof module !== 'undefined' && module.exports) ? require('./analysis.js') : root.CrackAnalysis;
  var Exporter = (typeof module !== 'undefined' && module.exports) ? require('./export.js') : root.CrackExport;
  var Importer = (typeof module !== 'undefined' && module.exports) ? require('./import.js') : root.CrackImport;

  var I18N = {
    ja: {
      appTitle: 'クラック抽出・幅推定',
      step1: '1.撮影/読込',
      step2: '2.較正',
      step3: '3.幅計測',
      step4: '4.保存',
      statusReady: '写真を撮影するか、アルバム読込・デモ画像で解析を開始してください。',
      statusPhotoMode: '写真読込モードです。「写真を読み込む」または「デモ画像で試す」を選んでください。',
      statusDemoLoaded: 'デモ画像（100円玉 22.6mm＋合成クラック）を読み込みました。他の箇所もタップで計測できます。',
      statusCameraStarted: '背面カメラを起動しました。正対ガイドを参考に接写してください。',
      statusCameraFailed: 'カメラを起動できませんでした。写真読込またはデモ画像をご利用ください。',
      statusImageLoaded: '画像を読み込みました。基準物の両端2点を指定してスケール較正してください。',
      statusCalibrated: 'スケール較正が完了しました。幅計測へ進んでください。',
      statusCalWarn: '較正完了（注意：1pxあたり0.15mm超のため接写距離が遠めです）。',
      statusCalTooClose: '2点が近すぎます（10px以上離して指定してください）。',
      statusCalInvalidLen: '実寸(mm)は0より大きい値を入力してください。',
      statusLowContrast: 'コントラスト不足のためクラック境界が不明瞭です。位置を調整してください。',
      statusMeasured: 'クラック幅を推定しました。輝度断面グラフで谷の形を確認してください。',
      statusMaxReached: '最大5箇所まで登録できます。不要な行を削除してください。',
      statusImported: 'JSONから調査データを復元しました。',
      statusImportError: 'JSONの読み込みに失敗しました。形式を確認してください。',
      statusExported: 'ファイルを出力しました。',
      statusZipError: 'ZIP生成ライブラリの読み込みに失敗しました。',
      captureTitle: '撮影 ＆ 画像読込',
      modeWall: '壁面(垂直)',
      modeFloor: '床面(水平)',
      cameraIdleHint: '背面カメラを起動して接写（15〜30cm・定規や100円玉を同梱）するか、既存写真・デモ画像を読み込んでください。',
      guideStandby: '正対ガイド待機中',
      guideUnavailable: '傾きセンサーなし（撮影可）',
      guideOk: '正対 OK',
      guideTilt: '傾き注意',
      startCamera: 'カメラ起動',
      stopCamera: 'カメラ停止',
      capturePhoto: '撮影して解析へ',
      uploadPhoto: '写真を読み込む',
      loadDemo: 'デモ画像で試す',
      importJson: '保存済みJSONを復元',
      canvasTitle: '解析キャンバス',
      toolCalibrate: 'スケール較正',
      toolMeasure: '幅計測',
      toolPan: '移動',
      zoomReset: '全体',
      retake: '画像変更',
      maskHighlight: 'クラック強調',
      scaleOverlay: '透過スケール(0.1-1.0mm)',
      thresholdLabel: '抽出感度 C',
      colorRed: '赤',
      colorCyan: 'シアン',
      presetLabel: '基準スケール',
      customMmLabel: '実寸 (mm)',
      calHint: '基準物の両端2点をタップ（またはドラッグ）して換算スケールを決定してください。',
      clearCal: '較正リセット',
      nextMeasure: '幅計測へ進む →',
      measureHint: 'ひび割れを直交して横切る2点をタップ（またはドラッグ）すると、輝度谷の半値幅(FWHM)から幅を推定します（最大5箇所）。',
      deleteSelected: '選択行を削除',
      nextReport: '調査カード・保存へ →',
      nudgeLabel: '1px微調整',
      kpiWidth: '推定クラック幅',
      kpiScale: '換算分解能',
      kpiConfidence: 'コントラスト信頼度',
      kpiTilt: '撮影正対角',
      chartTitle: '横断輝度プロファイル (FWHM)',
      tableTitle: '計測箇所一覧（最大5箇所）',
      clearAll: '全消去',
      colWidthMm: '幅 (mm)',
      colWidthPx: '幅 (px)',
      colConf: '信頼度',
      noMeasurements: 'まだ計測ラインがありません',
      reportTitle: '調査カード作成 ＆ エクスポート',
      backAnalyze: '← 計測へ戻る',
      locationLabel: '部位ラベル',
      memoLabel: '現場メモ',
      exportPng: '調査カード PNG',
      exportZip: 'まとめて ZIP',
      exportCsv: 'CSV出力',
      exportJson: 'JSON出力',
      shareBtn: '共有',
      disclaimer: '免責事項：本アプリはひび割れ調査の補助・簡易目安の算出ツールです。厳密な幅測定・構造診断・瑕疵判定にはクラックスケール・クラックマイクロスコープ等の専用器具と専門家による判断を使用してください。',
      termsLink: '利用規約',
      privacyLink: 'プライバシーポリシー',
      helpTitle: '使い方ガイド・免責事項',
      confHigh: '高',
      confMedium: '中',
      confLow: '低',
      confNone: '未検出',
      scaleWarnSub: '分解能低下（接写推奨）',
      scaleOkSub: '分解能 良好',
      tiltPhotoSub: '写真/デモ読込',
      tiltOkSub: '正対範囲内 (±3°)',
      tiltWarnSub: '斜め撮影（歪み注意）',
      summaryMax: '最大',
      summaryAvg: '平均',
      chartLuminance: '輝度 (0-255)',
      chartBg: '背景中央値',
      chartHalf: '半値ライン (FWHM)',
      chartDistMm: '横断距離 (mm)',
      chartDistPx: '横断距離 (px)',
      notCalibrated: '未較正'
    },
    en: {
      appTitle: 'Crack Width Analyzer',
      step1: '1.Capture',
      step2: '2.Scale',
      step3: '3.Measure',
      step4: '4.Export',
      statusReady: 'Start camera to capture a crack, import a photo, or try the built-in demo image.',
      statusPhotoMode: 'Photo import mode active. Choose "Load Photo" or "Try Demo Image".',
      statusDemoLoaded: 'Loaded synthetic demo image (100-yen coin 22.6 mm + concrete crack). Tap anywhere to add measurements.',
      statusCameraStarted: 'Rear camera started. Align with the green parallel guide and capture close-up.',
      statusCameraFailed: 'Could not start camera. Please use Load Photo or Try Demo Image.',
      statusImageLoaded: 'Image loaded. Tap both ends of a reference object to calibrate scale.',
      statusCalibrated: 'Scale calibrated. Proceed to width measurement.',
      statusCalWarn: 'Scale calibrated (Warning: > 0.15 mm/px — camera distance may be too far).',
      statusCalTooClose: 'Points are too close (select at least 10 px apart).',
      statusCalInvalidLen: 'Enter a valid reference length greater than 0 mm.',
      statusLowContrast: 'Low contrast — crack boundary is unclear. Adjust measurement line.',
      statusMeasured: 'Crack width estimated. Inspect the luminance valley in the chart below.',
      statusMaxReached: 'Up to 5 measurements allowed. Delete a row to add more.',
      statusImported: 'Inspection JSON restored.',
      statusImportError: 'Failed to load JSON file. Please check its format.',
      statusExported: 'Export completed.',
      statusZipError: 'JSZip library is unavailable.',
      captureTitle: 'Capture & Load Image',
      modeWall: 'Wall (Vert)',
      modeFloor: 'Floor (Horiz)',
      cameraIdleHint: 'Start rear camera for close-up (15–30 cm with a coin/ruler), load an existing photo, or try the demo image.',
      guideStandby: 'Guide standby',
      guideUnavailable: 'No tilt sensor (capture OK)',
      guideOk: 'Aligned OK',
      guideTilt: 'Tilted',
      startCamera: 'Start Camera',
      stopCamera: 'Stop Camera',
      capturePhoto: 'Capture & Analyze',
      uploadPhoto: 'Load Photo',
      loadDemo: 'Try Demo Image',
      importJson: 'Restore Saved JSON',
      canvasTitle: 'Analysis Canvas',
      toolCalibrate: 'Calibrate',
      toolMeasure: 'Measure',
      toolPan: 'Pan',
      zoomReset: 'Reset',
      retake: 'Change Image',
      maskHighlight: 'Crack Highlight',
      scaleOverlay: 'Crack Scale (0.1–1.0mm)',
      thresholdLabel: 'Sensitivity C',
      colorRed: 'Red',
      colorCyan: 'Cyan',
      presetLabel: 'Reference',
      customMmLabel: 'Length (mm)',
      calHint: 'Tap (or drag) both ends of the reference object to compute px/mm.',
      clearCal: 'Reset Scale',
      nextMeasure: 'Next: Measure →',
      measureHint: 'Tap (or drag) 2 points crossing the crack perpendicularly to estimate FWHM width (up to 5 lines).',
      deleteSelected: 'Delete Selected',
      nextReport: 'Next: Report Card →',
      nudgeLabel: '1px Fine-Tune',
      kpiWidth: 'Est. Crack Width',
      kpiScale: 'Resolution',
      kpiConfidence: 'Contrast Conf.',
      kpiTilt: 'Framing Tilt',
      chartTitle: 'Cross-Section Luminance Profile (FWHM)',
      tableTitle: 'Measurements (max 5)',
      clearAll: 'Clear All',
      colWidthMm: 'Width (mm)',
      colWidthPx: 'Width (px)',
      colConf: 'Conf.',
      noMeasurements: 'No measurement lines yet',
      reportTitle: 'Inspection Card & Export',
      backAnalyze: '← Back to Measure',
      locationLabel: 'Location',
      memoLabel: 'Field Memo',
      exportPng: 'Report Card PNG',
      exportZip: 'Bundle ZIP',
      exportCsv: 'Export CSV',
      exportJson: 'Export JSON',
      shareBtn: 'Share',
      disclaimer: 'Disclaimer: This app is a supplementary estimation tool only. For accurate width measurements, structural diagnostics, or defect judgments, always use a calibrated crack scale/microscope and qualified professional judgment.',
      termsLink: 'Terms of Use',
      privacyLink: 'Privacy Policy',
      helpTitle: 'Quick Manual & Disclaimer',
      confHigh: 'High',
      confMedium: 'Medium',
      confLow: 'Low',
      confNone: 'Not found',
      scaleWarnSub: 'Low res (shoot closer)',
      scaleOkSub: 'Good resolution',
      tiltPhotoSub: 'Photo / Demo',
      tiltOkSub: 'Within ±3° parallel',
      tiltWarnSub: 'Tilted (perspective risk)',
      summaryMax: 'Max',
      summaryAvg: 'Avg',
      chartLuminance: 'Luminance (0-255)',
      chartBg: 'Background Median',
      chartHalf: 'Half Threshold (FWHM)',
      chartDistMm: 'Distance (mm)',
      chartDistPx: 'Distance (px)',
      notCalibrated: 'Uncalibrated'
    }
  };

  function resolveInitialMode(searchStr, profile) {
    var query = String(searchStr || '');
    if (query.indexOf('mode=demo') !== -1) return 'demo';
    if (query.indexOf('mode=photo') !== -1) return 'photo';
    if (profile && profile.recommendedMode === 'photo') return 'photo';
    return 'camera';
  }

  function createAppLifecycle(options) {
    var opts = options || {};
    var sensorController = opts.sensorController || null;
    var wakeLock = opts.wakeLock || null;
    var doc = opts.documentObj !== undefined ? opts.documentObj : (typeof document !== 'undefined' ? document : null);
    var win = opts.windowObj !== undefined ? opts.windowObj : (typeof window !== 'undefined' ? window : null);
    var onRelease = typeof opts.onRelease === 'function' ? opts.onRelease : function () {};

    var phase = 'capture';

    function releaseLiveCapture() {
      if (sensorController && typeof sensorController.stopAll === 'function') {
        sensorController.stopAll();
      }
      if (wakeLock && typeof wakeLock.release === 'function') {
        wakeLock.release();
      }
      onRelease({ phase: phase });
    }

    function enterAnalysisMode() {
      phase = 'analyze';
      releaseLiveCapture();
    }

    function enterCaptureMode() {
      phase = 'capture';
    }

    function handleVisibilityChange() {
      if (doc && doc.visibilityState === 'hidden') {
        releaseLiveCapture();
      }
    }

    function handlePageHide() {
      releaseLiveCapture();
    }

    if (doc && typeof doc.addEventListener === 'function') {
      doc.addEventListener('visibilitychange', handleVisibilityChange);
    }
    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('pagehide', handlePageHide);
    }

    function destroy() {
      if (doc && typeof doc.removeEventListener === 'function') {
        doc.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      if (win && typeof win.removeEventListener === 'function') {
        win.removeEventListener('pagehide', handlePageHide);
      }
      releaseLiveCapture();
    }

    return {
      enterAnalysisMode: enterAnalysisMode,
      enterCaptureMode: enterCaptureMode,
      releaseLiveCapture: releaseLiveCapture,
      getPhase: function () { return phase; },
      destroy: destroy
    };
  }

  function initApp() {
    if (typeof document === 'undefined') return;
    var workCanvas = document.getElementById('workCanvas');
    if (!workCanvas) return;

    var appShell = document.getElementById('appShell');
    var helpModal = document.getElementById('helpModal');
    var statusEl = document.getElementById('appStatus');
    var themeToggle = document.getElementById('themeToggle');
    var langToggle = document.getElementById('langToggle');
    var helpBtn = document.getElementById('helpBtn');
    var closeHelpBtn = document.getElementById('closeHelpBtn');

    var stepBtns = [
      document.getElementById('stepBtn1'),
      document.getElementById('stepBtn2'),
      document.getElementById('stepBtn3'),
      document.getElementById('stepBtn4')
    ];
    var stepCapture = document.getElementById('stepCapture');
    var stepAnalyze = document.getElementById('stepAnalyze');
    var stepReport = document.getElementById('stepReport');

    // Camera UI
    var cameraVideo = document.getElementById('cameraVideo');
    var cameraPlaceholder = document.getElementById('cameraPlaceholder');
    var parallelGuide = document.getElementById('parallelGuide');
    var parallelBadge = document.getElementById('parallelBadge');
    var modeWallBtn = document.getElementById('modeWallBtn');
    var modeFloorBtn = document.getElementById('modeFloorBtn');
    var startCameraBtn = document.getElementById('startCameraBtn');
    var captureBtn = document.getElementById('captureBtn');
    var uploadPhotoBtn = document.getElementById('uploadPhotoBtn');
    var loadDemoBtn = document.getElementById('loadDemoBtn');
    var importJsonBtn = document.getElementById('importJsonBtn');
    var photoFileInput = document.getElementById('photoFileInput');
    var jsonFileInput = document.getElementById('jsonFileInput');

    // Analyze UI
    var toolCalibrateBtn = document.getElementById('toolCalibrateBtn');
    var toolMeasureBtn = document.getElementById('toolMeasureBtn');
    var toolPanBtn = document.getElementById('toolPanBtn');
    var zoomOutBtn = document.getElementById('zoomOutBtn');
    var zoomInBtn = document.getElementById('zoomInBtn');
    var zoomResetBtn = document.getElementById('zoomResetBtn');
    var zoomLabel = document.getElementById('zoomLabel');
    var retakeBtn = document.getElementById('retakeBtn');
    var maskToggle = document.getElementById('maskToggle');
    var scaleOverlayToggle = document.getElementById('scaleOverlayToggle');
    var thresholdSlider = document.getElementById('thresholdSlider');
    var thresholdValue = document.getElementById('thresholdValue');
    var maskColorSelect = document.getElementById('maskColorSelect');
    var calibrationControls = document.getElementById('calibrationControls');
    var measureControls = document.getElementById('measureControls');
    var presetSelect = document.getElementById('presetSelect');
    var customLengthRow = document.getElementById('customLengthRow');
    var customLengthInput = document.getElementById('customLengthInput');
    var clearCalBtn = document.getElementById('clearCalBtn');
    var toMeasureStepBtn = document.getElementById('toMeasureStepBtn');
    var deleteMeasureBtn = document.getElementById('deleteMeasureBtn');
    var toReportStepBtn = document.getElementById('toReportStepBtn');
    var clearAllMeasureBtn = document.getElementById('clearAllMeasureBtn');
    var nudgeP1Btn = document.getElementById('nudgeP1Btn');
    var nudgeP2Btn = document.getElementById('nudgeP2Btn');

    // KPI & Chart & Table
    var kpiWidthVal = document.getElementById('kpiWidthVal');
    var kpiWidthClass = document.getElementById('kpiWidthClass');
    var kpiScaleVal = document.getElementById('kpiScaleVal');
    var kpiScaleSub = document.getElementById('kpiScaleSub');
    var kpiConfVal = document.getElementById('kpiConfVal');
    var kpiConfSub = document.getElementById('kpiConfSub');
    var kpiTiltVal = document.getElementById('kpiTiltVal');
    var kpiTiltSub = document.getElementById('kpiTiltSub');
    var chartMeta = document.getElementById('chartMeta');
    var profileChartCanvas = document.getElementById('profileChart');
    var measureTableBody = document.getElementById('measureTableBody');
    var measureSummary = document.getElementById('measureSummary');

    // Report UI
    var backToAnalyzeBtn = document.getElementById('backToAnalyzeBtn');
    var locationInput = document.getElementById('locationInput');
    var memoInput = document.getElementById('memoInput');
    var reportCanvas = document.getElementById('reportCanvas');
    var exportPngBtn = document.getElementById('exportPngBtn');
    var exportZipBtn = document.getElementById('exportZipBtn');
    var exportCsvBtn = document.getElementById('exportCsvBtn');
    var exportJsonBtn = document.getElementById('exportJsonBtn');
    var shareCardBtn = document.getElementById('shareCardBtn');

    // Offscreen image buffers
    var sourceCanvas = document.createElement('canvas');
    var maskCanvas = document.createElement('canvas');

    var sensorController = Sensor.createCameraOrientationController();
    var wakeLock = WakeLock.createWakeLockManager();
    var lifecycle = createAppLifecycle({
      sensorController: sensorController,
      wakeLock: wakeLock,
      onRelease: function () {
        updateCameraButtons();
      }
    });

    var state = {
      lang: (typeof localStorage !== 'undefined' && localStorage.getItem('crack_lang')) || 'ja',
      theme: (typeof localStorage !== 'undefined' && localStorage.getItem('crack_theme')) || 'dark',
      step: 1,
      surfaceMode: 'wall',
      sourceMode: 'camera',
      capturedAt: new Date().toISOString(),
      locationLabel: '',
      memo: '',
      orientation: null,
      imageSize: null,
      rgba: null,
      gray: null,
      maskResult: null,
      maskSettings: { enabled: true, offsetC: 14, color: 'red' },
      showScaleOverlay: false,
      toolMode: 'calibrate', // 'calibrate' | 'measure' | 'pan'
      zoom: 1,
      panX: 0,
      panY: 0,
      calDraftP1: null,
      calDraftP2: null,
      calibration: null,
      measureDraftP1: null,
      measurements: [],
      selectedMeasurementIndex: -1,
      nudgeTarget: 'p1'
    };

    var chartInstance = null;
    var pointerState = { active: false, dragged: false, startClientX: 0, startClientY: 0, startImgPt: null, startPanX: 0, startPanY: 0 };

    function t(key) {
      return (I18N[state.lang] && I18N[state.lang][key]) || I18N.ja[key] || key;
    }

    function setStatus(msg, level) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = 'status-banner' + (level === 'warn' ? ' warn' : level === 'danger' ? ' danger' : '');
    }

    function applyTheme(theme) {
      state.theme = theme === 'light' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', state.theme);
      if (themeToggle) themeToggle.textContent = state.theme === 'light' ? '🌙' : '☀️';
      try { localStorage.setItem('crack_theme', state.theme); } catch (_) {}
      updateProfileChart();
    }

    function populatePresets() {
      if (!presetSelect || !Limits) return;
      var current = presetSelect.value || 'coin100';
      var keys = Object.keys(Limits.SCALE_PRESETS);
      for (var i = 0; i < presetSelect.options.length; i++) {
        var opt = presetSelect.options[i];
        var preset = Limits.SCALE_PRESETS[opt.value];
        if (preset) {
          opt.textContent = state.lang === 'en' ? preset.labelEn : preset.labelJa;
        }
      }
      if (keys.indexOf(current) !== -1) presetSelect.value = current;
    }

    function applyLang(lang) {
      state.lang = lang === 'en' ? 'en' : 'ja';
      document.documentElement.lang = state.lang;
      if (langToggle) langToggle.textContent = state.lang === 'ja' ? 'EN' : 'JA';
      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        var key = el.getAttribute('data-i18n');
        if (key && I18N[state.lang][key]) {
          el.textContent = I18N[state.lang][key];
        }
      });
      document.querySelectorAll('[data-help-lang]').forEach(function (el) {
        el.hidden = el.getAttribute('data-help-lang') !== state.lang;
      });
      populatePresets();
      updateCameraButtons();
      updateKpis();
      renderMeasurementTable();
      updateProfileChart();
      if (state.step === 4) refreshReportPreview();
      try { localStorage.setItem('crack_lang', state.lang); } catch (_) {}
    }

    function updateCameraButtons() {
      var active = sensorController.isCameraActive();
      if (startCameraBtn) startCameraBtn.textContent = active ? t('stopCamera') : t('startCamera');
      if (captureBtn) captureBtn.disabled = !active;
      if (cameraPlaceholder) cameraPlaceholder.hidden = active;
    }

    function updateOrientationUI(rawOri) {
      var evalRes = Sensor.evaluateParallelGuide(rawOri, state.surfaceMode, Limits.PARALLEL_TOLERANCE_DEG);
      state.orientation = evalRes;
      if (parallelGuide) {
        parallelGuide.classList.toggle('aligned', evalRes.aligned);
      }
      if (parallelBadge) {
        if (!evalRes.available) {
          parallelBadge.textContent = t('guideUnavailable');
          parallelBadge.className = 'parallel-badge';
        } else {
          var degTxt = evalRes.tiltDeg.toFixed(1) + '°';
          parallelBadge.textContent = (evalRes.aligned ? t('guideOk') : t('guideTilt')) + ' (' + degTxt + ')';
          parallelBadge.className = 'parallel-badge ' + (evalRes.aligned ? 'ok' : 'warn');
        }
      }
    }

    function updateStepUI() {
      var hasImage = Boolean(state.rgba && state.imageSize);
      stepCapture.hidden = state.step !== 1;
      stepAnalyze.hidden = !(state.step === 2 || state.step === 3);
      stepReport.hidden = state.step !== 4;

      for (var i = 0; i < stepBtns.length; i++) {
        var btn = stepBtns[i];
        var num = i + 1;
        btn.classList.toggle('active', state.step === num);
        btn.disabled = num > 1 && !hasImage;
        btn.classList.toggle('done',
          (num === 1 && hasImage && state.step > 1) ||
          (num === 2 && Boolean(state.calibration && state.calibration.ok) && state.step > 2) ||
          (num === 3 && state.measurements.length > 0 && state.step > 3)
        );
      }

      if (state.step === 2) {
        setToolMode('calibrate');
      } else if (state.step === 3) {
        setToolMode('measure');
      } else if (state.step === 4) {
        refreshReportPreview();
      }
    }

    function goToStep(step) {
      if (step > 1 && !state.rgba) return;
      state.step = step;
      if (step > 1) {
        lifecycle.enterAnalysisMode();
      } else {
        lifecycle.enterCaptureMode();
      }
      updateStepUI();
    }

    function setToolMode(mode) {
      state.toolMode = mode;
      toolCalibrateBtn.classList.toggle('active', mode === 'calibrate');
      toolMeasureBtn.classList.toggle('active', mode === 'measure');
      toolPanBtn.classList.toggle('active', mode === 'pan');
      calibrationControls.hidden = mode !== 'calibrate';
      measureControls.hidden = mode !== 'measure';
      if (mode === 'calibrate' && state.step === 3) state.step = 2;
      if (mode === 'measure' && state.step === 2) state.step = 3;
      for (var i = 0; i < stepBtns.length; i++) {
        stepBtns[i].classList.toggle('active', state.step === i + 1);
      }
      renderWorkCanvas();
    }

    function getPresetLengthMm() {
      var id = presetSelect.value;
      var preset = Limits.SCALE_PRESETS[id];
      if (preset && Number.isFinite(preset.mm)) return preset.mm;
      var customVal = parseFloat(customLengthInput.value);
      return Number.isFinite(customVal) ? customVal : NaN;
    }

    function rebuildMaskCanvas() {
      if (!state.rgba || !state.imageSize) return;
      var w = state.imageSize.width;
      var h = state.imageSize.height;
      state.maskResult = Analysis.extractCrackMask(state.gray, w, h, {
        radius: Limits.DEFAULT_ADAPTIVE_RADIUS,
        offsetC: state.maskSettings.offsetC
      });

      maskCanvas.width = w;
      maskCanvas.height = h;
      var mctx = maskCanvas.getContext('2d');
      var out = mctx.createImageData(w, h);
      var src = state.rgba;
      var dst = out.data;
      var mask = state.maskResult.mask;
      var isCyan = state.maskSettings.color === 'cyan';
      var hr = isCyan ? 0 : 235;
      var hg = isCyan ? 212 : 45;
      var hb = isCyan ? 245 : 65;

      for (var i = 0, p = 0; i < mask.length; i++, p += 4) {
        if (mask[i]) {
          dst[p] = Math.round(src[p] * 0.42 + hr * 0.58);
          dst[p + 1] = Math.round(src[p + 1] * 0.42 + hg * 0.58);
          dst[p + 2] = Math.round(src[p + 2] * 0.42 + hb * 0.58);
          dst[p + 3] = 255;
        } else {
          dst[p] = src[p];
          dst[p + 1] = src[p + 1];
          dst[p + 2] = src[p + 2];
          dst[p + 3] = 255;
        }
      }
      mctx.putImageData(out, 0, 0);
    }

    function loadSourceFromCanvas(w, h, sourceMode, keepOrientation) {
      var sctx = sourceCanvas.getContext('2d');
      var imgData = sctx.getImageData(0, 0, w, h);
      state.imageSize = { width: w, height: h };
      state.rgba = imgData.data;
      state.gray = Analysis.rgbaToGrayscale(state.rgba, w, h);
      state.sourceMode = sourceMode;
      state.capturedAt = new Date().toISOString();
      if (!keepOrientation) {
        state.orientation = null;
      }
      state.zoom = 1;
      state.panX = 0;
      state.panY = 0;
      state.calDraftP1 = null;
      state.calDraftP2 = null;
      state.calibration = null;
      state.measureDraftP1 = null;
      state.measurements = [];
      state.selectedMeasurementIndex = -1;

      workCanvas.width = w;
      workCanvas.height = h;
      rebuildMaskCanvas();
      goToStep(2);
      renderWorkCanvas();
      updateKpis();
      renderMeasurementTable();
      updateProfileChart();
    }

    function loadDemoImage() {
      var demo = Analysis.generateDemoCrackRgba(640, 480);
      sourceCanvas.width = demo.width;
      sourceCanvas.height = demo.height;
      var sctx = sourceCanvas.getContext('2d');
      var imgData = sctx.createImageData(demo.width, demo.height);
      imgData.data.set(demo.rgba);
      sctx.putImageData(imgData, 0, 0);

      loadSourceFromCanvas(demo.width, demo.height, 'demo', false);

      // Apply reference 100-yen coin calibration & initial sample measurement automatically
      presetSelect.value = demo.demoMeta.presetId;
      customLengthRow.hidden = true;
      state.calDraftP1 = demo.demoMeta.calibrationP1;
      state.calDraftP2 = demo.demoMeta.calibrationP2;
      applyCalibration(demo.demoMeta.calibrationP1, demo.demoMeta.calibrationP2, true);

      var m = Analysis.measureCrackWidth(
        state.gray,
        state.imageSize.width,
        state.imageSize.height,
        demo.demoMeta.suggestedMeasureP1,
        demo.demoMeta.suggestedMeasureP2,
        { pxPerMm: state.calibration ? state.calibration.pxPerMm : null }
      );
      if (m.ok) {
        state.measurements.push(m);
        state.selectedMeasurementIndex = 0;
      }

      goToStep(3);
      renderWorkCanvas();
      updateKpis();
      renderMeasurementTable();
      updateProfileChart();
      setStatus(t('statusDemoLoaded'));
    }

    function applyCalibration(p1, p2, silent) {
      var realMm = getPresetLengthMm();
      var res = Analysis.calibrateScale(p1, p2, realMm);
      if (!res.ok) {
        state.calibration = null;
        if (!silent) {
          setStatus(res.error === 'POINTS_TOO_CLOSE' ? t('statusCalTooClose') : t('statusCalInvalidLen'), 'warn');
        }
        updateKpis();
        renderWorkCanvas();
        return false;
      }
      res.presetId = presetSelect.value;
      state.calibration = res;
      recomputeAllMeasurements();
      updateKpis();
      renderMeasurementTable();
      updateProfileChart();
      renderWorkCanvas();
      if (!silent) {
        setStatus(res.resolutionWarning ? t('statusCalWarn') : t('statusCalibrated'), res.resolutionWarning ? 'warn' : '');
      }
      return true;
    }

    function recomputeAllMeasurements() {
      if (!state.gray || !state.imageSize) return;
      var pxPerMm = (state.calibration && state.calibration.ok) ? state.calibration.pxPerMm : null;
      for (var i = 0; i < state.measurements.length; i++) {
        var old = state.measurements[i];
        var updated = Analysis.measureCrackWidth(
          state.gray,
          state.imageSize.width,
          state.imageSize.height,
          old.p1,
          old.p2,
          { pxPerMm: pxPerMm }
        );
        if (updated.ok) {
          state.measurements[i] = updated;
        }
      }
    }

    function addOrUpdateMeasurement(p1, p2, replaceSelected) {
      if (!state.gray || !state.imageSize) return;
      var pxPerMm = (state.calibration && state.calibration.ok) ? state.calibration.pxPerMm : null;
      var res = Analysis.measureCrackWidth(state.gray, state.imageSize.width, state.imageSize.height, p1, p2, { pxPerMm: pxPerMm });
      if (!res.ok) {
        setStatus(t('statusCalTooClose'), 'warn');
        return;
      }
      if (replaceSelected && state.selectedMeasurementIndex >= 0 && state.selectedMeasurementIndex < state.measurements.length) {
        state.measurements[state.selectedMeasurementIndex] = res;
      } else {
        if (state.measurements.length >= Limits.MAX_MEASUREMENTS) {
          setStatus(t('statusMaxReached'), 'warn');
          return;
        }
        state.measurements.push(res);
        state.selectedMeasurementIndex = state.measurements.length - 1;
      }

      setStatus(res.detected ? t('statusMeasured') : t('statusLowContrast'), res.detected ? '' : 'warn');
      updateKpis();
      renderMeasurementTable();
      updateProfileChart();
      renderWorkCanvas();
    }

    function clampPan() {
      if (!state.imageSize) return;
      var maxPanX = state.imageSize.width * (state.zoom - 1);
      var maxPanY = state.imageSize.height * (state.zoom - 1);
      state.panX = Math.max(-maxPanX, Math.min(0, state.panX));
      state.panY = Math.max(-maxPanY, Math.min(0, state.panY));
    }

    function setZoom(nextZoom) {
      var prev = state.zoom;
      state.zoom = Limits.clamp(nextZoom, 1, 5);
      if (state.imageSize && prev > 0) {
        var cx = state.imageSize.width * 0.5;
        var cy = state.imageSize.height * 0.5;
        state.panX = cx - ((cx - state.panX) / prev) * state.zoom;
        state.panY = cy - ((cy - state.panY) / prev) * state.zoom;
        clampPan();
      }
      if (zoomLabel) zoomLabel.textContent = Math.round(state.zoom * 100) + '%';
      renderWorkCanvas();
    }

    function clientToImagePoint(clientX, clientY) {
      var rect = workCanvas.getBoundingClientRect();
      var sx = (clientX - rect.left) * (workCanvas.width / rect.width);
      var sy = (clientY - rect.top) * (workCanvas.height / rect.height);
      var ix = (sx - state.panX) / state.zoom;
      var iy = (sy - state.panY) / state.zoom;
      return {
        x: Limits.clamp(ix, 0, state.imageSize.width - 1),
        y: Limits.clamp(iy, 0, state.imageSize.height - 1)
      };
    }

    function drawPointHandle(ctx, pt, color, label) {
      var r = 6 / state.zoom;
      ctx.save();
      ctx.fillStyle = color;
      ctx.strokeStyle = '#06141d';
      ctx.lineWidth = 2 / state.zoom;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (label) {
        ctx.font = 'bold ' + Math.max(11, Math.round(13 / state.zoom)) + 'px sans-serif';
        ctx.fillStyle = '#06141d';
        ctx.fillText(label, pt.x + r + 3 / state.zoom, pt.y - r + 1 / state.zoom);
        ctx.fillStyle = color;
        ctx.fillText(label, pt.x + r + 2 / state.zoom, pt.y - r);
      }
      ctx.restore();
    }

    function drawReferenceCrackScale(ctx) {
      if (!state.showScaleOverlay || !state.calibration || !state.calibration.ok) return;
      var pxPerMm = state.calibration.pxPerMm;
      var widths = [0.1, 0.2, 0.3, 0.5, 0.8, 1.0];
      var boxX = 12;
      var boxY = workCanvas.height - 118;
      var boxW = 240;
      var boxH = 106;

      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.strokeStyle = '#00b4d8';
      ctx.lineWidth = 1.5;
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      ctx.fillStyle = '#0f1923';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Ref Crack Scale (mm)', boxX + 8, boxY + 14);

      for (var i = 0; i < widths.length; i++) {
        var mm = widths[i];
        var lw = Math.max(1, mm * pxPerMm * state.zoom);
        var ly = boxY + 28 + i * 13;
        ctx.fillStyle = '#0f1923';
        ctx.font = '11px monospace';
        ctx.fillText(mm.toFixed(1) + 'mm', boxX + 8, ly + 4);
        ctx.fillRect(boxX + 58, ly - lw / 2, 168, lw);
      }
      ctx.restore();
    }

    function renderWorkCanvas() {
      if (!state.imageSize) return;
      var ctx = workCanvas.getContext('2d');
      ctx.clearRect(0, 0, workCanvas.width, workCanvas.height);

      ctx.save();
      ctx.translate(state.panX, state.panY);
      ctx.scale(state.zoom, state.zoom);

      var baseImg = state.maskSettings.enabled ? maskCanvas : sourceCanvas;
      ctx.drawImage(baseImg, 0, 0);

      // Draw calibration line
      if (state.calDraftP1 && state.calDraftP2) {
        ctx.strokeStyle = '#00b4d8';
        ctx.lineWidth = 2.5 / state.zoom;
        ctx.beginPath();
        ctx.moveTo(state.calDraftP1.x, state.calDraftP1.y);
        ctx.lineTo(state.calDraftP2.x, state.calDraftP2.y);
        ctx.stroke();
        drawPointHandle(ctx, state.calDraftP1, '#00b4d8', 'C1');
        drawPointHandle(ctx, state.calDraftP2, '#00b4d8', 'C2');
      } else if (state.calDraftP1) {
        drawPointHandle(ctx, state.calDraftP1, '#00b4d8', 'C1');
      }

      // Draw measurement lines
      for (var i = 0; i < state.measurements.length; i++) {
        var m = state.measurements[i];
        var isSel = i === state.selectedMeasurementIndex;
        var col = isSel ? '#e9c46a' : '#7ef2df';
        ctx.strokeStyle = col;
        ctx.lineWidth = (isSel ? 3 : 2) / state.zoom;
        ctx.beginPath();
        ctx.moveTo(m.p1.x, m.p1.y);
        ctx.lineTo(m.p2.x, m.p2.y);
        ctx.stroke();
        drawPointHandle(ctx, m.p1, col, '#' + (i + 1));
        drawPointHandle(ctx, m.p2, col, '');
      }

      if (state.measureDraftP1) {
        drawPointHandle(ctx, state.measureDraftP1, '#e9c46a', 'P1');
      }

      ctx.restore();
      drawReferenceCrackScale(ctx);
    }

    function updateKpis() {
      var active = state.measurements[state.selectedMeasurementIndex] || null;
      if (active && active.detected) {
        if (Number.isFinite(active.widthMm)) {
          kpiWidthVal.textContent = active.widthMm.toFixed(2) + ' mm';
        } else {
          kpiWidthVal.textContent = active.widthPx.toFixed(1) + ' px';
        }
        if (active.widthClass) {
          kpiWidthClass.textContent = state.lang === 'en' ? active.widthClass.labelEn : active.widthClass.labelJa;
          kpiWidthClass.className = 'kpi-sub ' + active.widthClass.level;
        } else {
          kpiWidthClass.textContent = t('notCalibrated');
          kpiWidthClass.className = 'kpi-sub warn';
        }
      } else {
        kpiWidthVal.textContent = '-- mm';
        kpiWidthClass.textContent = active && !active.detected ? t('confNone') : '--';
        kpiWidthClass.className = 'kpi-sub';
      }

      if (state.calibration && state.calibration.ok) {
        kpiScaleVal.textContent = state.calibration.mmPerPx.toFixed(3) + ' mm/px';
        kpiScaleSub.textContent = state.calibration.pxPerMm.toFixed(1) + ' px/mm · ' + (state.calibration.resolutionWarning ? t('scaleWarnSub') : t('scaleOkSub'));
        kpiScaleSub.className = 'kpi-sub ' + (state.calibration.resolutionWarning ? 'warn' : 'ok');
      } else {
        kpiScaleVal.textContent = '--';
        kpiScaleSub.textContent = t('notCalibrated');
        kpiScaleSub.className = 'kpi-sub warn';
      }

      if (active) {
        var confMap = {
          high: { label: t('confHigh'), cls: 'ok' },
          medium: { label: t('confMedium'), cls: 'warn' },
          low: { label: t('confLow'), cls: 'warn' },
          none: { label: t('confNone'), cls: 'danger' }
        };
        var info = confMap[active.confidence] || confMap.none;
        kpiConfVal.textContent = info.label;
        kpiConfSub.textContent = 'ΔI = ' + (Number.isFinite(active.contrastDepth) ? active.contrastDepth.toFixed(0) : '0');
        kpiConfSub.className = 'kpi-sub ' + info.cls;
      } else {
        kpiConfVal.textContent = '--';
        kpiConfSub.textContent = '--';
        kpiConfSub.className = 'kpi-sub';
      }

      if (state.orientation && state.orientation.available && Number.isFinite(state.orientation.tiltDeg)) {
        kpiTiltVal.textContent = state.orientation.tiltDeg.toFixed(1) + '°';
        kpiTiltSub.textContent = state.orientation.aligned ? t('tiltOkSub') : t('tiltWarnSub');
        kpiTiltSub.className = 'kpi-sub ' + (state.orientation.aligned ? 'ok' : 'warn');
      } else {
        kpiTiltVal.textContent = 'N/A';
        kpiTiltSub.textContent = t('tiltPhotoSub');
        kpiTiltSub.className = 'kpi-sub';
      }
    }

    function renderMeasurementTable() {
      if (!measureTableBody) return;
      measureTableBody.innerHTML = '';
      if (state.measurements.length === 0) {
        var emptyTr = document.createElement('tr');
        var emptyTd = document.createElement('td');
        emptyTd.colSpan = 4;
        emptyTd.className = 'muted';
        emptyTd.textContent = t('noMeasurements');
        emptyTr.appendChild(emptyTd);
        measureTableBody.appendChild(emptyTr);
        if (measureSummary) measureSummary.textContent = '';
        return;
      }

      var confLabelMap = { high: t('confHigh'), medium: t('confMedium'), low: t('confLow'), none: t('confNone') };
      state.measurements.forEach(function (m, idx) {
        var tr = document.createElement('tr');
        if (idx === state.selectedMeasurementIndex) tr.className = 'selected';
        tr.style.cursor = 'pointer';
        tr.addEventListener('click', function () {
          state.selectedMeasurementIndex = idx;
          updateKpis();
          renderMeasurementTable();
          updateProfileChart();
          renderWorkCanvas();
        });

        var c1 = document.createElement('td');
        c1.textContent = '#' + (idx + 1);
        var c2 = document.createElement('td');
        c2.textContent = (m.detected && Number.isFinite(m.widthMm)) ? m.widthMm.toFixed(2) : '-';
        var c3 = document.createElement('td');
        c3.textContent = (m.detected && Number.isFinite(m.widthPx)) ? m.widthPx.toFixed(1) : '-';
        var c4 = document.createElement('td');
        c4.textContent = confLabelMap[m.confidence] || m.confidence;

        tr.appendChild(c1);
        tr.appendChild(c2);
        tr.appendChild(c3);
        tr.appendChild(c4);
        measureTableBody.appendChild(tr);
      });

      var sum = Analysis.summarizeMeasurements(state.measurements);
      if (measureSummary) {
        if (sum.count > 0 && Number.isFinite(sum.maxWidthMm)) {
          measureSummary.textContent =
            t('summaryMax') + ': ' + sum.maxWidthMm.toFixed(2) + ' mm  /  ' +
            t('summaryAvg') + ': ' + sum.avgWidthMm.toFixed(2) + ' mm';
        } else if (sum.count > 0 && Number.isFinite(sum.maxWidthPx)) {
          measureSummary.textContent =
            t('summaryMax') + ': ' + sum.maxWidthPx.toFixed(1) + ' px  /  ' +
            t('summaryAvg') + ': ' + sum.avgWidthPx.toFixed(1) + ' px';
        } else {
          measureSummary.textContent = '';
        }
      }
    }

    function updateProfileChart() {
      if (!profileChartCanvas || typeof root.Chart === 'undefined') return;
      var active = state.measurements[state.selectedMeasurementIndex] || null;
      var isLight = state.theme === 'light';
      var textColor = isLight ? '#0f1923' : '#eef4f8';
      var gridColor = isLight ? 'rgba(15, 25, 35, 0.12)' : 'rgba(238, 244, 248, 0.12)';
      var accentColor = isLight ? '#0086a3' : '#00b4d8';
      var halfColor = isLight ? '#b58000' : '#e9c46a';

      var useMm = Boolean(active && state.calibration && state.calibration.ok);
      var labels = [];
      var lumData = [];
      var bgData = [];
      var halfData = [];
      var fwhmBandData = [];

      if (active && Array.isArray(active.profile)) {
        for (var i = 0; i < active.profile.length; i++) {
          var pt = active.profile[i];
          var dVal = useMm && Number.isFinite(pt.distMm) ? pt.distMm : pt.distPx;
          labels.push(dVal.toFixed(2));
          lumData.push(Number(pt.luminance.toFixed(1)));
          bgData.push(Number(active.bgLuminance.toFixed(1)));
          halfData.push(Number(active.halfThreshold.toFixed(1)));
          var insideValley = active.detected && Number.isFinite(active.leftPx) && Number.isFinite(active.rightPx) &&
            pt.distPx >= active.leftPx && pt.distPx <= active.rightPx;
          fwhmBandData.push(insideValley ? Number(pt.luminance.toFixed(1)) : null);
        }
      }

      if (chartMeta) {
        if (active && active.detected) {
          chartMeta.textContent = Number.isFinite(active.widthMm)
            ? ('#' + (state.selectedMeasurementIndex + 1) + ': ' + active.widthMm.toFixed(2) + ' mm (' + active.widthPx.toFixed(1) + ' px)')
            : ('#' + (state.selectedMeasurementIndex + 1) + ': ' + active.widthPx.toFixed(1) + ' px');
        } else {
          chartMeta.textContent = '';
        }
      }

      if (chartInstance) {
        chartInstance.destroy();
        chartInstance = null;
      }

      chartInstance = new root.Chart(profileChartCanvas.getContext('2d'), {
        type: 'line',
        data: {
          labels: labels,
          datasets: [
            {
              label: t('chartLuminance'),
              data: lumData,
              borderColor: accentColor,
              borderWidth: 2,
              pointRadius: 0,
              tension: 0.15
            },
            {
              label: 'FWHM',
              data: fwhmBandData,
              borderColor: '#b4232f',
              backgroundColor: 'rgba(180, 35, 47, 0.28)',
              borderWidth: 3,
              pointRadius: 0,
              fill: true
            },
            {
              label: t('chartBg'),
              data: bgData,
              borderColor: '#147568',
              borderDash: [5, 4],
              borderWidth: 1.5,
              pointRadius: 0
            },
            {
              label: t('chartHalf'),
              data: halfData,
              borderColor: halfColor,
              borderDash: [4, 4],
              borderWidth: 1.5,
              pointRadius: 0
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          plugins: {
            legend: {
              labels: { color: textColor, boxWidth: 12, font: { size: 11 } }
            }
          },
          scales: {
            x: {
              title: { display: true, text: useMm ? t('chartDistMm') : t('chartDistPx'), color: textColor, font: { size: 11 } },
              ticks: { color: textColor, maxTicksLimit: 7, font: { size: 10 } },
              grid: { color: gridColor }
            },
            y: {
              min: 0,
              max: 255,
              ticks: { color: textColor, stepSize: 50, font: { size: 10 } },
              grid: { color: gridColor }
            }
          }
        }
      });
    }

    function buildExportState(includeImageDataUrl) {
      return {
        capturedAt: state.capturedAt,
        sourceMode: state.sourceMode,
        locationLabel: locationInput ? locationInput.value : state.locationLabel,
        memo: memoInput ? memoInput.value : state.memo,
        orientation: state.orientation,
        imageSize: state.imageSize,
        calibration: state.calibration,
        maskSettings: state.maskSettings,
        measurements: state.measurements,
        selectedMeasurementIndex: state.selectedMeasurementIndex,
        imageDataUrl: includeImageDataUrl && sourceCanvas.width > 0 ? sourceCanvas.toDataURL('image/jpeg', 0.85) : null
      };
    }

    function refreshReportPreview() {
      if (!reportCanvas || !state.imageSize) return;
      var st = buildExportState(false);
      Exporter.renderInspectionCardCanvas(reportCanvas, st, sourceCanvas, maskCanvas, state.lang);
    }

    // Event bindings: theme / lang / help modal
    if (themeToggle) {
      themeToggle.addEventListener('click', function () {
        applyTheme(state.theme === 'light' ? 'dark' : 'light');
      });
    }
    if (langToggle) {
      langToggle.addEventListener('click', function () {
        applyLang(state.lang === 'ja' ? 'en' : 'ja');
      });
    }

    function openHelpModal() {
      if (!helpModal) return;
      helpModal.hidden = false;
      if (appShell) appShell.inert = true;
      if (closeHelpBtn) closeHelpBtn.focus();
    }

    function closeHelpModal() {
      if (!helpModal) return;
      helpModal.hidden = true;
      if (appShell) appShell.inert = false;
      if (helpBtn) helpBtn.focus();
    }

    if (helpBtn) helpBtn.addEventListener('click', openHelpModal);
    if (closeHelpBtn) closeHelpBtn.addEventListener('click', closeHelpModal);
    if (helpModal) {
      helpModal.addEventListener('click', function (ev) {
        if (ev.target === helpModal) closeHelpModal();
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && helpModal && !helpModal.hidden) {
        closeHelpModal();
      }
    });

    // Step navigation
    stepBtns.forEach(function (btn, idx) {
      if (!btn) return;
      btn.addEventListener('click', function () {
        goToStep(idx + 1);
      });
    });

    // Surface mode
    modeWallBtn.addEventListener('click', function () {
      state.surfaceMode = 'wall';
      modeWallBtn.classList.add('active');
      modeFloorBtn.classList.remove('active');
      updateOrientationUI(sensorController.getLastOrientation());
    });
    modeFloorBtn.addEventListener('click', function () {
      state.surfaceMode = 'floor';
      modeFloorBtn.classList.add('active');
      modeWallBtn.classList.remove('active');
      updateOrientationUI(sensorController.getLastOrientation());
    });

    // Camera controls
    startCameraBtn.addEventListener('click', async function () {
      if (sensorController.isCameraActive()) {
        lifecycle.releaseLiveCapture();
        updateCameraButtons();
        return;
      }
      try {
        await sensorController.startCamera(cameraVideo);
        await wakeLock.acquire();
        var oriStarted = await sensorController.startOrientation(function (ori) {
          updateOrientationUI(ori);
        });
        if (!oriStarted) {
          updateOrientationUI(null);
        }
        updateCameraButtons();
        setStatus(t('statusCameraStarted'));
      } catch (_) {
        updateCameraButtons();
        setStatus(t('statusCameraFailed'), 'warn');
      }
    });

    captureBtn.addEventListener('click', function () {
      var dims = sensorController.captureFrame(cameraVideo, sourceCanvas, Limits.MAX_IMAGE_LONG_EDGE);
      if (!dims) return;
      var snappedOri = sensorController.getLastOrientation();
      if (snappedOri) {
        state.orientation = Sensor.evaluateParallelGuide(snappedOri, state.surfaceMode, Limits.PARALLEL_TOLERANCE_DEG);
      }
      loadSourceFromCanvas(dims.width, dims.height, 'camera', true);
      setStatus(t('statusImageLoaded'));
    });

    uploadPhotoBtn.addEventListener('click', function () {
      photoFileInput.value = '';
      photoFileInput.click();
    });

    photoFileInput.addEventListener('change', async function () {
      var file = photoFileInput.files && photoFileInput.files[0];
      if (!file) return;
      try {
        var loaded = await Importer.loadImageFile(file);
        var scaled = Limits.computeScaledDimensions(loaded.width, loaded.height, Limits.MAX_IMAGE_LONG_EDGE);
        sourceCanvas.width = scaled.width;
        sourceCanvas.height = scaled.height;
        var sctx = sourceCanvas.getContext('2d');
        sctx.drawImage(loaded.image, 0, 0, scaled.width, scaled.height);
        loadSourceFromCanvas(scaled.width, scaled.height, 'photo', false);
        setStatus(t('statusImageLoaded'));
      } catch (_) {
        setStatus(t('statusImportError'), 'danger');
      }
    });

    loadDemoBtn.addEventListener('click', loadDemoImage);

    importJsonBtn.addEventListener('click', function () {
      jsonFileInput.value = '';
      jsonFileInput.click();
    });

    jsonFileInput.addEventListener('change', async function () {
      var file = jsonFileInput.files && jsonFileInput.files[0];
      if (!file) return;
      try {
        var text = await Importer.readTextFile(file);
        var parsed = Importer.parseInspectionJson(text);
        if (!parsed.ok) {
          setStatus(t('statusImportError'), 'danger');
          return;
        }
        var d = parsed.data;
        if (d.imageDataUrl) {
          var imgObj = await Importer.loadImageFromDataUrl(d.imageDataUrl);
          sourceCanvas.width = imgObj.width;
          sourceCanvas.height = imgObj.height;
          sourceCanvas.getContext('2d').drawImage(imgObj.image, 0, 0);
          loadSourceFromCanvas(imgObj.width, imgObj.height, 'import', false);
        } else {
          // Restore onto demo canvas fallback if image wasn't embedded
          loadDemoImage();
          state.measurements = [];
          state.selectedMeasurementIndex = -1;
        }
        state.capturedAt = d.capturedAt;
        state.locationLabel = d.locationLabel;
        state.memo = d.memo;
        state.orientation = d.orientation;
        state.maskSettings = d.maskSettings;
        if (locationInput) locationInput.value = d.locationLabel;
        if (memoInput) memoInput.value = d.memo;
        thresholdSlider.value = String(d.maskSettings.offsetC);
        thresholdValue.textContent = String(d.maskSettings.offsetC);
        maskColorSelect.value = d.maskSettings.color;
        maskToggle.checked = d.maskSettings.enabled;
        rebuildMaskCanvas();

        if (d.calibration) {
          state.calDraftP1 = d.calibration.p1;
          state.calDraftP2 = d.calibration.p2;
          presetSelect.value = Limits.SCALE_PRESETS[d.calibration.presetId] ? d.calibration.presetId : 'custom';
          customLengthRow.hidden = presetSelect.value !== 'custom';
          if (presetSelect.value === 'custom') customLengthInput.value = String(d.calibration.realLengthMm);
          state.calibration = d.calibration;
        }
        state.measurements = d.measurements;
        state.selectedMeasurementIndex = d.measurements.length > 0 ? 0 : -1;
        goToStep(3);
        renderWorkCanvas();
        updateKpis();
        renderMeasurementTable();
        updateProfileChart();
        setStatus(t('statusImported'));
      } catch (_) {
        setStatus(t('statusImportError'), 'danger');
      }
    });

    // Tool switches & zoom
    toolCalibrateBtn.addEventListener('click', function () { setToolMode('calibrate'); });
    toolMeasureBtn.addEventListener('click', function () { setToolMode('measure'); });
    toolPanBtn.addEventListener('click', function () { setToolMode('pan'); });
    zoomInBtn.addEventListener('click', function () { setZoom(state.zoom + 0.5); });
    zoomOutBtn.addEventListener('click', function () { setZoom(state.zoom - 0.5); });
    zoomResetBtn.addEventListener('click', function () {
      state.zoom = 1;
      state.panX = 0;
      state.panY = 0;
      zoomLabel.textContent = '100%';
      renderWorkCanvas();
    });
    retakeBtn.addEventListener('click', function () { goToStep(1); });

    // Mask & overlay controls
    maskToggle.addEventListener('change', function () {
      state.maskSettings.enabled = maskToggle.checked;
      renderWorkCanvas();
    });
    scaleOverlayToggle.addEventListener('change', function () {
      state.showScaleOverlay = scaleOverlayToggle.checked;
      renderWorkCanvas();
    });
    thresholdSlider.addEventListener('input', function () {
      var val = parseInt(thresholdSlider.value, 10);
      state.maskSettings.offsetC = val;
      thresholdValue.textContent = String(val);
      rebuildMaskCanvas();
      renderWorkCanvas();
    });
    maskColorSelect.addEventListener('change', function () {
      state.maskSettings.color = maskColorSelect.value;
      rebuildMaskCanvas();
      renderWorkCanvas();
    });

    presetSelect.addEventListener('change', function () {
      customLengthRow.hidden = presetSelect.value !== 'custom';
      if (state.calDraftP1 && state.calDraftP2) {
        applyCalibration(state.calDraftP1, state.calDraftP2, false);
      }
    });
    customLengthInput.addEventListener('change', function () {
      if (state.calDraftP1 && state.calDraftP2) {
        applyCalibration(state.calDraftP1, state.calDraftP2, false);
      }
    });

    clearCalBtn.addEventListener('click', function () {
      state.calDraftP1 = null;
      state.calDraftP2 = null;
      state.calibration = null;
      recomputeAllMeasurements();
      updateKpis();
      renderMeasurementTable();
      updateProfileChart();
      renderWorkCanvas();
    });
    toMeasureStepBtn.addEventListener('click', function () { goToStep(3); });
    toReportStepBtn.addEventListener('click', function () { goToStep(4); });
    backToAnalyzeBtn.addEventListener('click', function () { goToStep(3); });

    deleteMeasureBtn.addEventListener('click', function () {
      if (state.selectedMeasurementIndex >= 0 && state.selectedMeasurementIndex < state.measurements.length) {
        state.measurements.splice(state.selectedMeasurementIndex, 1);
        state.selectedMeasurementIndex = state.measurements.length > 0 ? Math.min(state.selectedMeasurementIndex, state.measurements.length - 1) : -1;
        updateKpis();
        renderMeasurementTable();
        updateProfileChart();
        renderWorkCanvas();
      }
    });
    clearAllMeasureBtn.addEventListener('click', function () {
      state.measurements = [];
      state.selectedMeasurementIndex = -1;
      state.measureDraftP1 = null;
      updateKpis();
      renderMeasurementTable();
      updateProfileChart();
      renderWorkCanvas();
    });

    // Pointer interaction on workCanvas (tap 2 points or drag line, or pan)
    workCanvas.addEventListener('pointerdown', function (ev) {
      if (!state.imageSize) return;
      workCanvas.setPointerCapture(ev.pointerId);
      pointerState.active = true;
      pointerState.dragged = false;
      pointerState.startClientX = ev.clientX;
      pointerState.startClientY = ev.clientY;
      pointerState.startPanX = state.panX;
      pointerState.startPanY = state.panY;
      pointerState.startImgPt = clientToImagePoint(ev.clientX, ev.clientY);
    });

    workCanvas.addEventListener('pointermove', function (ev) {
      if (!pointerState.active || !state.imageSize) return;
      var moveDist = Math.hypot(ev.clientX - pointerState.startClientX, ev.clientY - pointerState.startClientY);
      if (moveDist > 6) pointerState.dragged = true;

      if (state.toolMode === 'pan') {
        var rect = workCanvas.getBoundingClientRect();
        var scaleX = workCanvas.width / rect.width;
        var scaleY = workCanvas.height / rect.height;
        state.panX = pointerState.startPanX + (ev.clientX - pointerState.startClientX) * scaleX;
        state.panY = pointerState.startPanY + (ev.clientY - pointerState.startClientY) * scaleY;
        clampPan();
        renderWorkCanvas();
      } else if (pointerState.dragged && state.toolMode === 'calibrate') {
        state.calDraftP1 = pointerState.startImgPt;
        state.calDraftP2 = clientToImagePoint(ev.clientX, ev.clientY);
        renderWorkCanvas();
      }
    });

    workCanvas.addEventListener('pointerup', function (ev) {
      if (!pointerState.active || !state.imageSize) return;
      pointerState.active = false;
      var endPt = clientToImagePoint(ev.clientX, ev.clientY);

      if (state.toolMode === 'pan') return;

      if (state.toolMode === 'calibrate') {
        if (pointerState.dragged) {
          state.calDraftP1 = pointerState.startImgPt;
          state.calDraftP2 = endPt;
          applyCalibration(state.calDraftP1, state.calDraftP2, false);
        } else {
          if (!state.calDraftP1 || state.calDraftP2) {
            state.calDraftP1 = endPt;
            state.calDraftP2 = null;
            renderWorkCanvas();
          } else {
            state.calDraftP2 = endPt;
            applyCalibration(state.calDraftP1, state.calDraftP2, false);
          }
        }
      } else if (state.toolMode === 'measure') {
        if (pointerState.dragged) {
          state.measureDraftP1 = null;
          addOrUpdateMeasurement(pointerState.startImgPt, endPt, false);
        } else {
          if (!state.measureDraftP1) {
            state.measureDraftP1 = endPt;
            renderWorkCanvas();
          } else {
            var p1 = state.measureDraftP1;
            state.measureDraftP1 = null;
            addOrUpdateMeasurement(p1, endPt, false);
          }
        }
      }
    });

    // 1px fine-tune D-pad
    nudgeP1Btn.addEventListener('click', function () {
      state.nudgeTarget = 'p1';
      nudgeP1Btn.classList.add('active');
      nudgeP2Btn.classList.remove('active');
    });
    nudgeP2Btn.addEventListener('click', function () {
      state.nudgeTarget = 'p2';
      nudgeP2Btn.classList.add('active');
      nudgeP1Btn.classList.remove('active');
    });

    function nudgeActivePoint(dx, dy) {
      if (!state.imageSize) return;
      var w = state.imageSize.width - 1;
      var h = state.imageSize.height - 1;
      if (state.toolMode === 'calibrate' && state.calDraftP1 && state.calDraftP2) {
        var cPt = state.nudgeTarget === 'p1' ? state.calDraftP1 : state.calDraftP2;
        cPt.x = Limits.clamp(cPt.x + dx, 0, w);
        cPt.y = Limits.clamp(cPt.y + dy, 0, h);
        applyCalibration(state.calDraftP1, state.calDraftP2, false);
      } else if (state.toolMode === 'measure' && state.selectedMeasurementIndex >= 0) {
        var m = state.measurements[state.selectedMeasurementIndex];
        if (!m) return;
        var p1 = { x: m.p1.x, y: m.p1.y };
        var p2 = { x: m.p2.x, y: m.p2.y };
        var target = state.nudgeTarget === 'p1' ? p1 : p2;
        target.x = Limits.clamp(target.x + dx, 0, w);
        target.y = Limits.clamp(target.y + dy, 0, h);
        addOrUpdateMeasurement(p1, p2, true);
      }
    }

    document.getElementById('nudgeLeftBtn').addEventListener('click', function () { nudgeActivePoint(-1, 0); });
    document.getElementById('nudgeRightBtn').addEventListener('click', function () { nudgeActivePoint(1, 0); });
    document.getElementById('nudgeUpBtn').addEventListener('click', function () { nudgeActivePoint(0, -1); });
    document.getElementById('nudgeDownBtn').addEventListener('click', function () { nudgeActivePoint(0, 1); });

    // Report live preview updates
    if (locationInput) locationInput.addEventListener('input', refreshReportPreview);
    if (memoInput) memoInput.addEventListener('input', refreshReportPreview);

    function getTimestampTag() {
      return (state.capturedAt || new Date().toISOString()).replace(/[:.]/g, '-').slice(0, 19);
    }

    function canvasToPngBlob(canvas) {
      return new Promise(function (resolve) {
        if (!canvas || typeof canvas.toBlob !== 'function') {
          resolve(null);
          return;
        }
        canvas.toBlob(function (blob) { resolve(blob); }, 'image/png');
      });
    }

    exportPngBtn.addEventListener('click', async function () {
      refreshReportPreview();
      var blob = await canvasToPngBlob(reportCanvas);
      if (blob) {
        Exporter.downloadBlob(blob, 'crack-report-' + getTimestampTag() + '.png');
        setStatus(t('statusExported'));
      }
    });

    exportCsvBtn.addEventListener('click', function () {
      var csv = Exporter.buildMeasurementsCsv(buildExportState(false));
      Exporter.downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'crack-measurements-' + getTimestampTag() + '.csv');
      setStatus(t('statusExported'));
    });

    exportJsonBtn.addEventListener('click', function () {
      var jsonObj = Exporter.buildInspectionJson(buildExportState(true));
      Exporter.downloadBlob(new Blob([JSON.stringify(jsonObj, null, 2)], { type: 'application/json' }), 'crack-inspection-' + getTimestampTag() + '.json');
      setStatus(t('statusExported'));
    });

    exportZipBtn.addEventListener('click', async function () {
      try {
        refreshReportPreview();
        var pngBlob = await canvasToPngBlob(reportCanvas);
        var zipBlob = await Exporter.createZipBlob(buildExportState(true), pngBlob, root.JSZip);
        Exporter.downloadBlob(zipBlob, 'crack-inspection-' + getTimestampTag() + '.zip');
        setStatus(t('statusExported'));
      } catch (_) {
        setStatus(t('statusZipError'), 'danger');
      }
    });

    shareCardBtn.addEventListener('click', async function () {
      refreshReportPreview();
      var pngBlob = await canvasToPngBlob(reportCanvas);
      if (pngBlob) {
        await Exporter.shareFile(pngBlob, 'crack-report-' + getTimestampTag() + '.png', t('reportTitle'));
      }
    });

    // Startup initialization
    applyTheme(state.theme);
    applyLang(state.lang);
    updateCameraButtons();
    updateStepUI();

    var storedProfile = null;
    try {
      var rawProf = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(Limits.PROFILE_STORAGE_KEY) : null;
      storedProfile = rawProf ? JSON.parse(rawProf) : null;
    } catch (_) {
      storedProfile = null;
    }

    var initialMode = resolveInitialMode(typeof location !== 'undefined' ? location.search : '', storedProfile);
    if (initialMode === 'demo') {
      loadDemoImage();
    } else if (initialMode === 'photo') {
      setStatus(t('statusPhotoMode'));
    } else {
      setStatus(t('statusReady'));
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initApp);
    } else {
      initApp();
    }
  }

  var api = {
    I18N: I18N,
    resolveInitialMode: resolveInitialMode,
    createAppLifecycle: createAppLifecycle
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.CrackApp = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
