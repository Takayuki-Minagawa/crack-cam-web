(function (root) {
  'use strict';

  var Limits = (typeof module !== 'undefined' && module.exports)
    ? require('./limits.js')
    : root.CrackLimits;

  function isValidPoint(pt) {
    return Boolean(pt && Number.isFinite(pt.x) && Number.isFinite(pt.y));
  }

  function parseInspectionJson(input) {
    var obj = null;
    if (typeof input === 'string') {
      try {
        obj = JSON.parse(input);
      } catch (_) {
        return { ok: false, error: 'INVALID_JSON' };
      }
    } else if (input && typeof input === 'object') {
      obj = input;
    } else {
      return { ok: false, error: 'INVALID_INPUT' };
    }

    if (!obj || obj.app !== 'Crack-Width-Analyzer' || !obj.schemaVersion) {
      return { ok: false, error: 'UNSUPPORTED_SCHEMA' };
    }

    var calibration = null;
    if (obj.calibration && typeof obj.calibration === 'object') {
      var c = obj.calibration;
      if (isValidPoint(c.p1) && isValidPoint(c.p2) && Number.isFinite(c.realLengthMm) && c.realLengthMm > 0 && Number.isFinite(c.pxPerMm) && c.pxPerMm > 0) {
        calibration = {
          ok: true,
          presetId: typeof c.presetId === 'string' ? c.presetId : 'custom',
          p1: { x: c.p1.x, y: c.p1.y },
          p2: { x: c.p2.x, y: c.p2.y },
          pixelDistance: Number.isFinite(c.pixelDistance) ? c.pixelDistance : Math.hypot(c.p2.x - c.p1.x, c.p2.y - c.p1.y),
          realLengthMm: c.realLengthMm,
          pxPerMm: c.pxPerMm,
          mmPerPx: Number.isFinite(c.mmPerPx) ? c.mmPerPx : 1 / c.pxPerMm,
          resolutionWarning: Boolean(c.resolutionWarning)
        };
      }
    }

    var rawList = Array.isArray(obj.measurements) ? obj.measurements : [];
    var maxItems = Limits ? Limits.MAX_MEASUREMENTS : 5;
    var measurements = [];
    for (var i = 0; i < Math.min(rawList.length, maxItems); i++) {
      var m = rawList[i];
      if (!m || !isValidPoint(m.p1) || !isValidPoint(m.p2)) continue;
      var widthMm = Number.isFinite(m.widthMm) ? m.widthMm : null;
      measurements.push({
        ok: true,
        detected: Boolean(m.detected),
        reason: typeof m.reason === 'string' ? m.reason : null,
        p1: { x: m.p1.x, y: m.p1.y },
        p2: { x: m.p2.x, y: m.p2.y },
        widthPx: Number.isFinite(m.widthPx) ? m.widthPx : 0,
        widthMm: widthMm,
        bgLuminance: Number.isFinite(m.bgLuminance) ? m.bgLuminance : 0,
        minLuminance: Number.isFinite(m.minLuminance) ? m.minLuminance : 0,
        contrastDepth: Number.isFinite(m.contrastDepth) ? m.contrastDepth : 0,
        halfThreshold: Number.isFinite(m.halfThreshold) ? m.halfThreshold : 0,
        leftPx: Number.isFinite(m.leftPx) ? m.leftPx : null,
        rightPx: Number.isFinite(m.rightPx) ? m.rightPx : null,
        leftMm: (calibration && Number.isFinite(m.leftPx)) ? m.leftPx / calibration.pxPerMm : null,
        rightMm: (calibration && Number.isFinite(m.rightPx)) ? m.rightPx / calibration.pxPerMm : null,
        confidence: typeof m.confidence === 'string' ? m.confidence : 'none',
        widthClass: (widthMm !== null && Limits) ? Limits.classifyCrackWidth(widthMm) : null,
        profile: Array.isArray(m.profile) ? m.profile : []
      });
    }

    return {
      ok: true,
      data: {
        capturedAt: typeof obj.capturedAt === 'string' ? obj.capturedAt : new Date().toISOString(),
        sourceMode: typeof obj.sourceMode === 'string' ? obj.sourceMode : 'import',
        locationLabel: typeof obj.locationLabel === 'string' ? obj.locationLabel : '',
        memo: typeof obj.memo === 'string' ? obj.memo : '',
        orientation: obj.orientation && typeof obj.orientation === 'object' ? obj.orientation : null,
        imageSize: obj.imageSize && typeof obj.imageSize === 'object' ? obj.imageSize : null,
        calibration: calibration,
        maskSettings: obj.maskSettings && typeof obj.maskSettings === 'object'
          ? {
              enabled: obj.maskSettings.enabled !== false,
              offsetC: Number.isFinite(obj.maskSettings.offsetC) ? obj.maskSettings.offsetC : 14,
              color: obj.maskSettings.color === 'cyan' ? 'cyan' : 'red'
            }
          : { enabled: true, offsetC: 14, color: 'red' },
        measurements: measurements,
        imageDataUrl: typeof obj.imageDataUrl === 'string' && obj.imageDataUrl.indexOf('data:image/') === 0
          ? obj.imageDataUrl
          : null
      }
    };
  }

  function loadImageFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || typeof FileReader === 'undefined' || typeof Image === 'undefined') {
        reject(new Error('BROWSER_IMAGE_API_UNAVAILABLE'));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('FILE_READ_FAILED')); };
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          resolve({
            image: img,
            width: img.naturalWidth || img.width,
            height: img.naturalHeight || img.height,
            name: file.name || 'photo'
          });
        };
        img.onerror = function () { reject(new Error('IMAGE_DECODE_FAILED')); };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function loadImageFromDataUrl(dataUrl) {
    return new Promise(function (resolve, reject) {
      if (typeof Image === 'undefined') {
        reject(new Error('IMAGE_UNAVAILABLE'));
        return;
      }
      var img = new Image();
      img.onload = function () {
        resolve({ image: img, width: img.naturalWidth || img.width, height: img.naturalHeight || img.height });
      };
      img.onerror = function () { reject(new Error('IMAGE_DECODE_FAILED')); };
      img.src = dataUrl;
    });
  }

  function readTextFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || typeof FileReader === 'undefined') {
        reject(new Error('FILE_READER_UNAVAILABLE'));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('FILE_READ_FAILED')); };
      reader.onload = function () { resolve(String(reader.result || '')); };
      reader.readAsText(file, 'utf-8');
    });
  }

  var api = {
    parseInspectionJson: parseInspectionJson,
    loadImageFile: loadImageFile,
    loadImageFromDataUrl: loadImageFromDataUrl,
    readTextFile: readTextFile
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.CrackImport = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
