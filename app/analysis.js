(function (root) {
  'use strict';

  var Limits = (typeof module !== 'undefined' && module.exports)
    ? require('./limits.js')
    : root.CrackLimits;

  var MIN_CAL_PX = Limits ? Limits.MIN_CALIBRATION_DISTANCE_PX : 10;
  var MIN_MEAS_PX = Limits ? Limits.MIN_MEASURE_DISTANCE_PX : 8;
  var RES_WARN_MM_PER_PX = Limits ? Limits.RESOLUTION_WARNING_MM_PER_PX : 0.15;
  var DEFAULT_RADIUS = Limits ? Limits.DEFAULT_ADAPTIVE_RADIUS : 12;
  var DEFAULT_OFFSET_C = Limits ? Limits.DEFAULT_ADAPTIVE_OFFSET_C : 14;
  var MIN_CONTRAST = Limits ? Limits.MIN_CONTRAST_DEPTH : 18;
  var LOW_CONTRAST = Limits ? Limits.LOW_CONTRAST_DEPTH : 35;
  var HIGH_CONTRAST = Limits ? Limits.HIGH_CONTRAST_DEPTH : 60;

  function isValidPoint(pt) {
    return Boolean(pt && Number.isFinite(pt.x) && Number.isFinite(pt.y));
  }

  function clampInt(val, min, max) {
    if (!Number.isFinite(val)) return min;
    var n = Math.round(val);
    if (n < min) return min;
    if (n > max) return max;
    return n;
  }

  function rgbaToGrayscale(rgba, width, height) {
    if (!rgba || !Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
      throw new Error('INVALID_IMAGE_DIMENSIONS');
    }
    var pixelCount = width * height;
    if (rgba.length < pixelCount * 4) {
      throw new Error('INVALID_RGBA_LENGTH');
    }
    var gray = new Uint8Array(pixelCount);
    for (var i = 0, j = 0; i < pixelCount; i++, j += 4) {
      var lum = 0.2126 * rgba[j] + 0.7152 * rgba[j + 1] + 0.0722 * rgba[j + 2];
      gray[i] = lum < 0 ? 0 : (lum > 255 ? 255 : Math.round(lum));
    }
    return gray;
  }

  function gaussianBlur3x3(gray, width, height) {
    if (!gray || !Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
      throw new Error('INVALID_IMAGE_DIMENSIONS');
    }
    var out = new Uint8Array(width * height);
    for (var y = 0; y < height; y++) {
      var y0 = y > 0 ? y - 1 : 0;
      var y1 = y;
      var y2 = y < height - 1 ? y + 1 : height - 1;
      var row0 = y0 * width;
      var row1 = y1 * width;
      var row2 = y2 * width;
      for (var x = 0; x < width; x++) {
        var x0 = x > 0 ? x - 1 : 0;
        var x1 = x;
        var x2 = x < width - 1 ? x + 1 : width - 1;
        var sum =
          gray[row0 + x0] + 2 * gray[row0 + x1] + gray[row0 + x2] +
          2 * gray[row1 + x0] + 4 * gray[row1 + x1] + 2 * gray[row1 + x2] +
          gray[row2 + x0] + 2 * gray[row2 + x1] + gray[row2 + x2];
        out[row1 + x1] = (sum + 8) >> 4;
      }
    }
    return out;
  }

  function buildIntegralImage(gray, width, height) {
    var stride = width + 1;
    var integral = new Float64Array(stride * (height + 1));
    for (var y = 0; y < height; y++) {
      var rowSum = 0;
      var grayRow = y * width;
      var prevIntRow = y * stride;
      var curIntRow = (y + 1) * stride;
      for (var x = 0; x < width; x++) {
        rowSum += gray[grayRow + x];
        integral[curIntRow + x + 1] = integral[prevIntRow + x + 1] + rowSum;
      }
    }
    return integral;
  }

  function calibrateScale(p1, p2, realLengthMm) {
    if (!isValidPoint(p1) || !isValidPoint(p2)) {
      return { ok: false, error: 'INVALID_POINTS' };
    }
    if (!Number.isFinite(realLengthMm) || realLengthMm <= 0) {
      return { ok: false, error: 'INVALID_LENGTH' };
    }
    var pixelDistance = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    if (!Number.isFinite(pixelDistance) || pixelDistance < MIN_CAL_PX) {
      return { ok: false, error: 'POINTS_TOO_CLOSE', pixelDistance: pixelDistance };
    }
    var pxPerMm = pixelDistance / realLengthMm;
    var mmPerPx = realLengthMm / pixelDistance;
    return {
      ok: true,
      p1: { x: p1.x, y: p1.y },
      p2: { x: p2.x, y: p2.y },
      pixelDistance: pixelDistance,
      realLengthMm: realLengthMm,
      pxPerMm: pxPerMm,
      mmPerPx: mmPerPx,
      resolutionWarning: mmPerPx > RES_WARN_MM_PER_PX
    };
  }

  function extractCrackMask(rgba, width, height, options) {
    var opts = options || {};
    var radius = clampInt(opts.radius !== undefined ? opts.radius : DEFAULT_RADIUS, 2, 60);
    var offsetC = Number.isFinite(opts.offsetC) ? opts.offsetC : DEFAULT_OFFSET_C;

    var gray = (rgba && rgba.length === width * height)
      ? rgba
      : rgbaToGrayscale(rgba, width, height);
    var blurred = gaussianBlur3x3(gray, width, height);
    var integral = buildIntegralImage(blurred, width, height);

    var stride = width + 1;
    var total = width * height;
    var mask = new Uint8Array(total);
    var darkPixelCount = 0;

    for (var y = 0; y < height; y++) {
      var y1 = y - radius;
      if (y1 < 0) y1 = 0;
      var y2 = y + radius;
      if (y2 >= height) y2 = height - 1;
      var intRow1 = y1 * stride;
      var intRow2 = (y2 + 1) * stride;
      var rowOffset = y * width;

      for (var x = 0; x < width; x++) {
        var x1 = x - radius;
        if (x1 < 0) x1 = 0;
        var x2 = x + radius;
        if (x2 >= width) x2 = width - 1;

        var area = (x2 - x1 + 1) * (y2 - y1 + 1);
        var sum =
          integral[intRow2 + x2 + 1] -
          integral[intRow1 + x2 + 1] -
          integral[intRow2 + x1] +
          integral[intRow1 + x1];
        var localMean = sum / area;

        if (blurred[rowOffset + x] < localMean - offsetC) {
          mask[rowOffset + x] = 1;
          darkPixelCount++;
        }
      }
    }

    return {
      width: width,
      height: height,
      mask: mask,
      blurred: blurred,
      darkPixelCount: darkPixelCount,
      darkRatio: total > 0 ? darkPixelCount / total : 0,
      radius: radius,
      offsetC: offsetC
    };
  }

  function sampleBilinear(gray, width, height, x, y) {
    var cx = Number.isFinite(x) ? x : 0;
    var cy = Number.isFinite(y) ? y : 0;
    if (cx < 0) cx = 0;
    if (cy < 0) cy = 0;
    if (cx > width - 1) cx = width - 1;
    if (cy > height - 1) cy = height - 1;

    var x0 = Math.floor(cx);
    var y0 = Math.floor(cy);
    var x1 = x0 < width - 1 ? x0 + 1 : x0;
    var y1 = y0 < height - 1 ? y0 + 1 : y0;
    var fx = cx - x0;
    var fy = cy - y0;

    var v00 = gray[y0 * width + x0];
    var v10 = gray[y0 * width + x1];
    var v01 = gray[y1 * width + x0];
    var v11 = gray[y1 * width + x1];

    var top = v00 + (v10 - v00) * fx;
    var bottom = v01 + (v11 - v01) * fx;
    return top + (bottom - top) * fy;
  }

  function computeMedian(values) {
    if (!values || values.length === 0) return 0;
    var sorted = values.slice().sort(function (a, b) { return a - b; });
    var mid = Math.floor(sorted.length / 2);
    if (sorted.length % 2 === 1) return sorted[mid];
    return 0.5 * (sorted[mid - 1] + sorted[mid]);
  }

  function measureCrackWidth(rgbaOrGray, width, height, p1, p2, options) {
    if (!rgbaOrGray || !Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
      return { ok: false, error: 'INVALID_IMAGE' };
    }
    if (!isValidPoint(p1) || !isValidPoint(p2)) {
      return { ok: false, error: 'INVALID_POINTS' };
    }

    var opts = options || {};
    var pxPerMm = Number.isFinite(opts.pxPerMm) && opts.pxPerMm > 0 ? opts.pxPerMm : null;
    var stepPx = Number.isFinite(opts.stepPx) && opts.stepPx > 0 ? opts.stepPx : 0.25;
    var minContrast = Number.isFinite(opts.minContrast) ? opts.minContrast : MIN_CONTRAST;
    var lowContrast = Number.isFinite(opts.lowContrast) ? opts.lowContrast : LOW_CONTRAST;
    var highContrast = Number.isFinite(opts.highContrast) ? opts.highContrast : HIGH_CONTRAST;

    var x1 = Math.max(0, Math.min(width - 1, p1.x));
    var y1 = Math.max(0, Math.min(height - 1, p1.y));
    var x2 = Math.max(0, Math.min(width - 1, p2.x));
    var y2 = Math.max(0, Math.min(height - 1, p2.y));

    var segLen = Math.hypot(x2 - x1, y2 - y1);
    if (!Number.isFinite(segLen) || segLen < MIN_MEAS_PX) {
      return { ok: false, error: 'SEGMENT_TOO_SHORT', segmentLengthPx: segLen };
    }

    var gray = (rgbaOrGray.length === width * height)
      ? rgbaOrGray
      : rgbaToGrayscale(rgbaOrGray, width, height);

    var sampleCount = Math.max(2, Math.floor(segLen / stepPx) + 1);
    var actualStep = segLen / (sampleCount - 1);
    var dx = (x2 - x1) / (sampleCount - 1);
    var dy = (y2 - y1) / (sampleCount - 1);

    var profile = new Array(sampleCount);
    for (var i = 0; i < sampleCount; i++) {
      var sx = x1 + dx * i;
      var sy = y1 + dy * i;
      var distPx = actualStep * i;
      var lum = sampleBilinear(gray, width, height, sx, sy);
      profile[i] = {
        distPx: distPx,
        distMm: pxPerMm ? distPx / pxPerMm : null,
        luminance: lum
      };
    }

    // Background luminance from outer 20% ends of the cross-section
    var endCount = Math.max(3, Math.floor(sampleCount * 0.2));
    if (endCount * 2 >= sampleCount) {
      endCount = Math.max(1, Math.floor(sampleCount / 4));
    }
    var bgSamples = [];
    for (var b = 0; b < endCount; b++) {
      bgSamples.push(profile[b].luminance);
      bgSamples.push(profile[sampleCount - 1 - b].luminance);
    }
    var bgLuminance = computeMedian(bgSamples);

    // Search valley minimum inside interior [10%, 90%] first
    var searchStart = Math.max(1, Math.floor(sampleCount * 0.1));
    var searchEnd = Math.min(sampleCount - 2, Math.ceil(sampleCount * 0.9));
    if (searchStart > searchEnd) {
      searchStart = 0;
      searchEnd = sampleCount - 1;
    }

    var minIdx = searchStart;
    var minLuminance = profile[searchStart].luminance;
    for (var k = searchStart + 1; k <= searchEnd; k++) {
      if (profile[k].luminance < minLuminance) {
        minLuminance = profile[k].luminance;
        minIdx = k;
      }
    }

    var contrastDepth = bgLuminance - minLuminance;
    var halfThreshold = bgLuminance - 0.5 * contrastDepth;

    if (!Number.isFinite(contrastDepth) || contrastDepth < minContrast) {
      return {
        ok: true,
        detected: false,
        reason: 'low_contrast',
        p1: { x: x1, y: y1 },
        p2: { x: x2, y: y2 },
        segmentLengthPx: segLen,
        widthPx: 0,
        widthMm: null,
        pxPerMm: pxPerMm,
        bgLuminance: bgLuminance,
        minLuminance: minLuminance,
        contrastDepth: Math.max(0, contrastDepth),
        halfThreshold: halfThreshold,
        leftPx: null,
        rightPx: null,
        centerPx: profile[minIdx].distPx,
        confidence: 'none',
        widthClass: null,
        profile: profile
      };
    }

    // Walk left from minIdx to find crossing of halfThreshold
    var leftCrossed = false;
    var leftPx = profile[0].distPx;
    for (var l = minIdx; l > 0; l--) {
      var curL = profile[l].luminance;
      var prevL = profile[l - 1].luminance;
      if (prevL >= halfThreshold && curL <= halfThreshold) {
        var denomL = prevL - curL;
        var fracL = denomL > 1e-9 ? (halfThreshold - curL) / denomL : 0.5;
        leftPx = profile[l].distPx - fracL * (profile[l].distPx - profile[l - 1].distPx);
        leftCrossed = true;
        break;
      }
    }

    // Walk right from minIdx to find crossing of halfThreshold
    var rightCrossed = false;
    var rightPx = profile[sampleCount - 1].distPx;
    for (var r = minIdx; r < sampleCount - 1; r++) {
      var curR = profile[r].luminance;
      var nextR = profile[r + 1].luminance;
      if (nextR >= halfThreshold && curR <= halfThreshold) {
        var denomR = nextR - curR;
        var fracR = denomR > 1e-9 ? (halfThreshold - curR) / denomR : 0.5;
        rightPx = profile[r].distPx + fracR * (profile[r + 1].distPx - profile[r].distPx);
        rightCrossed = true;
        break;
      }
    }

    var widthPx = Math.max(0, rightPx - leftPx);
    var widthMm = pxPerMm ? widthPx / pxPerMm : null;
    var confidence = 'low';
    if (leftCrossed && rightCrossed) {
      if (contrastDepth >= highContrast) {
        confidence = 'high';
      } else if (contrastDepth >= lowContrast) {
        confidence = 'medium';
      }
    }

    var widthClass = (widthMm !== null && Limits) ? Limits.classifyCrackWidth(widthMm) : null;

    return {
      ok: true,
      detected: true,
      reason: (!leftCrossed || !rightCrossed) ? 'boundary_clipped' : 'ok',
      p1: { x: x1, y: y1 },
      p2: { x: x2, y: y2 },
      segmentLengthPx: segLen,
      widthPx: widthPx,
      widthMm: widthMm,
      pxPerMm: pxPerMm,
      bgLuminance: bgLuminance,
      minLuminance: minLuminance,
      contrastDepth: contrastDepth,
      halfThreshold: halfThreshold,
      leftPx: leftPx,
      rightPx: rightPx,
      leftMm: pxPerMm ? leftPx / pxPerMm : null,
      rightMm: pxPerMm ? rightPx / pxPerMm : null,
      centerPx: 0.5 * (leftPx + rightPx),
      confidence: confidence,
      widthClass: widthClass,
      profile: profile
    };
  }

  function summarizeMeasurements(measurements) {
    var list = Array.isArray(measurements) ? measurements : [];
    var valid = list.filter(function (m) {
      return m && m.detected && Number.isFinite(m.widthPx) && m.widthPx > 0;
    });
    if (valid.length === 0) {
      return {
        count: 0,
        maxWidthPx: null,
        avgWidthPx: null,
        minWidthPx: null,
        maxWidthMm: null,
        avgWidthMm: null,
        minWidthMm: null
      };
    }

    var sumPx = 0;
    var maxPx = -Infinity;
    var minPx = Infinity;
    var mmValues = [];

    for (var i = 0; i < valid.length; i++) {
      var wp = valid[i].widthPx;
      sumPx += wp;
      if (wp > maxPx) maxPx = wp;
      if (wp < minPx) minPx = wp;
      if (Number.isFinite(valid[i].widthMm)) {
        mmValues.push(valid[i].widthMm);
      }
    }

    var maxMm = null;
    var avgMm = null;
    var minMm = null;
    if (mmValues.length > 0) {
      var sumMm = 0;
      maxMm = -Infinity;
      minMm = Infinity;
      for (var j = 0; j < mmValues.length; j++) {
        var wm = mmValues[j];
        sumMm += wm;
        if (wm > maxMm) maxMm = wm;
        if (wm < minMm) minMm = wm;
      }
      avgMm = sumMm / mmValues.length;
    }

    return {
      count: valid.length,
      maxWidthPx: maxPx,
      avgWidthPx: sumPx / valid.length,
      minWidthPx: minPx,
      maxWidthMm: maxMm,
      avgWidthMm: avgMm,
      minWidthMm: minMm
    };
  }

  function generateDemoCrackRgba(width, height) {
    var w = Number.isInteger(width) && width > 0 ? width : 640;
    var h = Number.isInteger(height) && height > 0 ? height : 480;
    var rgba = new Uint8ClampedArray(w * h * 4);

    // Deterministic PRNG for realistic concrete texture
    var seed = 133742;
    function nextRand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    // 100-yen coin reference object (22.6 mm diameter -> 160 px => ~7.08 px/mm, 0.141 mm/px)
    var coinCx = Math.round(w * 0.22);
    var coinCy = Math.round(h * 0.32);
    var coinRadius = Math.round(Math.min(w, h) * (80 / 480)); // 80px radius -> 160px diameter at 640x480

    // Precompute main vertical-ish meandering crack centerline x(y) and half-width(y)
    var crackCenterX = new Float64Array(h);
    var crackHalfW = new Float64Array(h);
    var baseCrackX = w * 0.62;
    for (var y = 0; y < h; y++) {
      var t = y / h;
      var meander = Math.sin(t * Math.PI * 3.1) * (w * 0.025) + Math.sin(t * Math.PI * 8.7) * (w * 0.008);
      crackCenterX[y] = baseCrackX + meander + (t - 0.5) * (w * 0.04);
      // Width tapers from ~4.0px (~0.56mm) in upper-mid to ~2.4px (~0.34mm) near bottom
      crackHalfW[y] = 2.0 - 0.7 * Math.abs(t - 0.35);
    }

    for (var py = 0; py < h; py++) {
      var cxCrack = crackCenterX[py];
      var hwCrack = crackHalfW[py];
      for (var px = 0; px < w; px++) {
        // Concrete wall base with gentle diagonal illumination gradient + subtle aggregate noise
        var grad = 186 + (px / w) * 28 - (py / h) * 16;
        var grain = (nextRand() - 0.5) * 14;
        var r = grad + grain;
        var g = grad + grain - 2;
        var b = grad + grain - 6;

        // Draw 100-yen coin circle (metallic silver with rim)
        var dCoin = Math.hypot(px - coinCx, py - coinCy);
        if (dCoin <= coinRadius + 2) {
          if (dCoin <= coinRadius - 5) {
            var sheen = 205 + ((px - coinCx) * 0.12) - ((py - coinCy) * 0.12) + grain * 0.4;
            r = sheen;
            g = sheen + 2;
            b = sheen + 6;
            // Subtle inner ring
            if (Math.abs(dCoin - (coinRadius - 12)) < 1.2) {
              r -= 24;
              g -= 24;
              b -= 22;
            }
          } else if (dCoin <= coinRadius) {
            // Coin rim
            r = 158;
            g = 162;
            b = 168;
          } else {
            // Subtle contact shadow
            r *= 0.84;
            g *= 0.84;
            b *= 0.84;
          }
        }

        // Draw main realistic dark crack with smooth anti-aliased edge
        if (py >= Math.round(h * 0.06) && py <= Math.round(h * 0.94)) {
          var distToCrack = Math.abs(px - cxCrack);
          if (distToCrack < hwCrack + 1.0) {
            var cov = Math.max(0, Math.min(1, hwCrack + 0.5 - distToCrack));
            var crackLum = 34 + (nextRand() - 0.5) * 8;
            r = r * (1 - cov) + crackLum * cov;
            g = g * (1 - cov) + crackLum * cov;
            b = b * (1 - cov) + crackLum * cov;
          }
        }

        // Draw secondary hairline branch off the right side
        if (py >= Math.round(h * 0.45) && py <= Math.round(h * 0.72)) {
          var branchT = (py - h * 0.45) / (h * 0.27);
          var bx = crackCenterX[Math.round(h * 0.45)] + branchT * (w * 0.14) + Math.sin(branchT * 6) * 2.5;
          var distBranch = Math.abs(px - bx);
          var hwBranch = 0.85;
          if (distBranch < hwBranch + 0.8) {
            var covB = Math.max(0, Math.min(1, hwBranch + 0.5 - distBranch));
            r = r * (1 - covB) + 46 * covB;
            g = g * (1 - covB) + 46 * covB;
            b = b * (1 - covB) + 46 * covB;
          }
        }

        var idx = (py * w + px) * 4;
        rgba[idx] = r < 0 ? 0 : (r > 255 ? 255 : Math.round(r));
        rgba[idx + 1] = g < 0 ? 0 : (g > 255 ? 255 : Math.round(g));
        rgba[idx + 2] = b < 0 ? 0 : (b > 255 ? 255 : Math.round(b));
        rgba[idx + 3] = 255;
      }
    }

    var sampleY = Math.round(h * 0.35);
    var sampleCenterX = crackCenterX[sampleY];
    var expectedPxWidth = crackHalfW[sampleY] * 2;
    var coinDiameterPx = coinRadius * 2;
    var expectedPxPerMm = coinDiameterPx / 22.6;

    return {
      rgba: rgba,
      width: w,
      height: h,
      demoMeta: {
        presetId: 'coin100',
        realLengthMm: 22.6,
        calibrationP1: { x: coinCx - coinRadius, y: coinCy },
        calibrationP2: { x: coinCx + coinRadius, y: coinCy },
        suggestedMeasureP1: { x: Math.round(sampleCenterX - 24), y: sampleY },
        suggestedMeasureP2: { x: Math.round(sampleCenterX + 24), y: sampleY },
        expectedPxPerMm: expectedPxPerMm,
        expectedWidthPx: expectedPxWidth,
        expectedWidthMm: expectedPxWidth / expectedPxPerMm
      }
    };
  }

  var api = {
    rgbaToGrayscale: rgbaToGrayscale,
    gaussianBlur3x3: gaussianBlur3x3,
    buildIntegralImage: buildIntegralImage,
    calibrateScale: calibrateScale,
    extractCrackMask: extractCrackMask,
    sampleBilinear: sampleBilinear,
    measureCrackWidth: measureCrackWidth,
    summarizeMeasurements: summarizeMeasurements,
    generateDemoCrackRgba: generateDemoCrackRgba
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.CrackAnalysis = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
