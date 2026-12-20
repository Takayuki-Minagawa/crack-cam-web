(function (root) {
  'use strict';

  var APP_VERSION = '0.1.0';
  var PROFILE_STORAGE_KEY = 'crack_profile';
  var MAX_IMAGE_LONG_EDGE = 1600;
  var MIN_CALIBRATION_DISTANCE_PX = 10;
  var MIN_MEASURE_DISTANCE_PX = 8;
  var MAX_MEASUREMENTS = 5;
  var RESOLUTION_WARNING_MM_PER_PX = 0.15;
  var PARALLEL_TOLERANCE_DEG = 3.0;
  var WALL_TARGET_BETA_DEG = 90.0;
  var FLOOR_TARGET_BETA_DEG = 0.0;
  var DEFAULT_ADAPTIVE_RADIUS = 12;
  var DEFAULT_ADAPTIVE_OFFSET_C = 14;
  var MIN_CONTRAST_DEPTH = 18;
  var LOW_CONTRAST_DEPTH = 35;
  var HIGH_CONTRAST_DEPTH = 60;

  var SCALE_PRESETS = {
    coin100: {
      id: 'coin100',
      mm: 22.6,
      labelJa: '100円玉 (22.6 mm)',
      labelEn: '100-yen coin (22.6 mm)'
    },
    cardShort: {
      id: 'cardShort',
      mm: 53.98,
      labelJa: 'カード短辺 (53.98 mm)',
      labelEn: 'Credit card short side (53.98 mm)'
    },
    ruler10: {
      id: 'ruler10',
      mm: 10.0,
      labelJa: '定規 10 mm',
      labelEn: 'Ruler 10 mm'
    },
    ruler50: {
      id: 'ruler50',
      mm: 50.0,
      labelJa: '定規 50 mm',
      labelEn: 'Ruler 50 mm'
    },
    custom: {
      id: 'custom',
      mm: null,
      labelJa: '任意入力 (mm)',
      labelEn: 'Custom (mm)'
    }
  };

  var WIDTH_CLASSES = [
    {
      id: 'hairline',
      maxExclusiveMm: 0.3,
      level: 'ok',
      labelJa: '0.3 mm未満（微細目安）',
      labelEn: '< 0.3 mm (Fine reference)'
    },
    {
      id: 'monitor',
      maxExclusiveMm: 0.5,
      level: 'warn',
      labelJa: '0.3〜0.5 mm（要経過観察目安）',
      labelEn: '0.3–0.5 mm (Monitor reference)'
    },
    {
      id: 'inspect',
      maxExclusiveMm: Infinity,
      level: 'danger',
      labelJa: '0.5 mm以上（要詳細点検目安）',
      labelEn: '>= 0.5 mm (Detailed inspection ref.)'
    }
  ];

  function clamp(value, min, max) {
    if (!Number.isFinite(value)) return min;
    if (value < min) return min;
    if (value > max) return max;
    return value;
  }

  function classifyCrackWidth(widthMm) {
    if (!Number.isFinite(widthMm) || widthMm < 0) return null;
    for (var i = 0; i < WIDTH_CLASSES.length; i++) {
      if (widthMm < WIDTH_CLASSES[i].maxExclusiveMm) {
        return WIDTH_CLASSES[i];
      }
    }
    return WIDTH_CLASSES[WIDTH_CLASSES.length - 1];
  }

  function computeScaledDimensions(width, height, maxLongEdge) {
    var limit = Number.isFinite(maxLongEdge) && maxLongEdge > 0 ? maxLongEdge : MAX_IMAGE_LONG_EDGE;
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
      return { width: 0, height: 0, scale: 1 };
    }
    var longEdge = Math.max(width, height);
    if (longEdge <= limit) {
      return { width: Math.round(width), height: Math.round(height), scale: 1 };
    }
    var scale = limit / longEdge;
    return {
      width: Math.max(1, Math.round(width * scale)),
      height: Math.max(1, Math.round(height * scale)),
      scale: scale
    };
  }

  var api = {
    APP_VERSION: APP_VERSION,
    PROFILE_STORAGE_KEY: PROFILE_STORAGE_KEY,
    MAX_IMAGE_LONG_EDGE: MAX_IMAGE_LONG_EDGE,
    MIN_CALIBRATION_DISTANCE_PX: MIN_CALIBRATION_DISTANCE_PX,
    MIN_MEASURE_DISTANCE_PX: MIN_MEASURE_DISTANCE_PX,
    MAX_MEASUREMENTS: MAX_MEASUREMENTS,
    RESOLUTION_WARNING_MM_PER_PX: RESOLUTION_WARNING_MM_PER_PX,
    PARALLEL_TOLERANCE_DEG: PARALLEL_TOLERANCE_DEG,
    WALL_TARGET_BETA_DEG: WALL_TARGET_BETA_DEG,
    FLOOR_TARGET_BETA_DEG: FLOOR_TARGET_BETA_DEG,
    DEFAULT_ADAPTIVE_RADIUS: DEFAULT_ADAPTIVE_RADIUS,
    DEFAULT_ADAPTIVE_OFFSET_C: DEFAULT_ADAPTIVE_OFFSET_C,
    MIN_CONTRAST_DEPTH: MIN_CONTRAST_DEPTH,
    LOW_CONTRAST_DEPTH: LOW_CONTRAST_DEPTH,
    HIGH_CONTRAST_DEPTH: HIGH_CONTRAST_DEPTH,
    SCALE_PRESETS: SCALE_PRESETS,
    WIDTH_CLASSES: WIDTH_CLASSES,
    clamp: clamp,
    classifyCrackWidth: classifyCrackWidth,
    computeScaledDimensions: computeScaledDimensions
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.CrackLimits = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
