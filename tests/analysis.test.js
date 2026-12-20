'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Analysis = require('../app/analysis.js');

function makeSyntheticLineRgba(width, height, centerX, lineWidthPx, bgLum, darkLum, gradientSpan) {
  const rgba = new Uint8ClampedArray(width * height * 4);
  const halfW = lineWidthPx / 2;
  const grad = gradientSpan || 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const localBg = bgLum + grad * ((x / (width - 1)) - 0.5);
      // Pixel coverage of interval [centerX - halfW, centerX + halfW] on pixel [x - 0.5, x + 0.5]
      const overlapStart = Math.max(x - 0.5, centerX - halfW);
      const overlapEnd = Math.min(x + 0.5, centerX + halfW);
      const cov = Math.max(0, overlapEnd - overlapStart);
      const lum = Math.max(0, Math.min(255, Math.round(localBg * (1 - cov) + darkLum * cov)));
      const idx = (y * width + x) * 4;
      rgba[idx] = lum;
      rgba[idx + 1] = lum;
      rgba[idx + 2] = lum;
      rgba[idx + 3] = 255;
    }
  }
  return rgba;
}

describe('app/analysis.js', () => {
  it('calibrates scale accurately and flags low resolution (> 0.15 mm/px)', () => {
    const good = Analysis.calibrateScale({ x: 10, y: 20 }, { x: 236, y: 20 }, 22.6);
    assert.equal(good.ok, true);
    assert.ok(Math.abs(good.pxPerMm - 10) < 1e-6);
    assert.ok(Math.abs(good.mmPerPx - 0.1) < 1e-6);
    assert.equal(good.resolutionWarning, false);

    const coarse = Analysis.calibrateScale({ x: 0, y: 0 }, { x: 100, y: 0 }, 22.6);
    assert.equal(coarse.ok, true);
    assert.ok(coarse.mmPerPx > 0.15);
    assert.equal(coarse.resolutionWarning, true);

    const tooClose = Analysis.calibrateScale({ x: 10, y: 10 }, { x: 14, y: 12 }, 10);
    assert.equal(tooClose.ok, false);
    assert.equal(tooClose.error, 'POINTS_TOO_CLOSE');

    const badLen = Analysis.calibrateScale({ x: 0, y: 0 }, { x: 100, y: 0 }, 0);
    assert.equal(badLen.ok, false);
    assert.equal(badLen.error, 'INVALID_LENGTH');
  });

  it('estimates known anti-aliased dark line widths (4px, 8px, 12px) within ±0.5px and accurate mm', () => {
    const widths = [4, 8, 12];
    const cal = Analysis.calibrateScale({ x: 0, y: 0 }, { x: 226, y: 0 }, 22.6); // 10 px/mm

    for (const wPx of widths) {
      const rgba = makeSyntheticLineRgba(120, 40, 60, wPx, 220, 40, 0);
      const res = Analysis.measureCrackWidth(rgba, 120, 40, { x: 20, y: 20 }, { x: 100, y: 20 }, {
        pxPerMm: cal.pxPerMm
      });
      assert.equal(res.ok, true);
      assert.equal(res.detected, true);
      assert.ok(Math.abs(res.widthPx - wPx) <= 0.5, `Expected ${wPx}px, got ${res.widthPx}px`);
      const expectedMm = wPx / 10;
      assert.ok(Math.abs(res.widthMm - expectedMm) <= 0.05, `Expected ${expectedMm}mm, got ${res.widthMm}mm`);
      assert.equal(res.confidence, 'high');
    }
  });

  it('returns low_contrast safely on a uniform image with no crack', () => {
    const width = 80;
    const height = 40;
    const rgba = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < width * height; i++) {
      rgba[i * 4] = 190;
      rgba[i * 4 + 1] = 190;
      rgba[i * 4 + 2] = 190;
      rgba[i * 4 + 3] = 255;
    }
    const res = Analysis.measureCrackWidth(rgba, width, height, { x: 10, y: 20 }, { x: 70, y: 20 }, { pxPerMm: 10 });
    assert.equal(res.ok, true);
    assert.equal(res.detected, false);
    assert.equal(res.reason, 'low_contrast');
    assert.equal(res.widthPx, 0);
    assert.equal(res.confidence, 'none');
  });

  it('extracts only the dark crack under strong illumination gradient via integral-image adaptive threshold', () => {
    const width = 160;
    const height = 60;
    const rgba = makeSyntheticLineRgba(width, height, 80, 4, 175, 45, 90);
    const out = Analysis.extractCrackMask(rgba, width, height, { radius: 12, offsetC: 16 });

    let centerHits = 0;
    let backgroundFalsePositives = 0;
    for (let y = 15; y < 45; y++) {
      if (out.mask[y * width + 80] === 1) centerHits++;
      if (out.mask[y * width + 20] === 1) backgroundFalsePositives++;
      if (out.mask[y * width + 140] === 1) backgroundFalsePositives++;
    }
    assert.equal(centerHits, 30, 'All center crack pixels should be extracted');
    assert.equal(backgroundFalsePositives, 0, 'Gradient background should not trigger false positives');
  });

  it('generates a realistic synthetic demo crack image that calibrates and measures accurately', () => {
    const demo = Analysis.generateDemoCrackRgba(640, 480);
    assert.equal(demo.rgba.length, 640 * 480 * 4);
    const cal = Analysis.calibrateScale(demo.demoMeta.calibrationP1, demo.demoMeta.calibrationP2, demo.demoMeta.realLengthMm);
    assert.equal(cal.ok, true);
    assert.equal(cal.resolutionWarning, false);

    const meas = Analysis.measureCrackWidth(
      demo.rgba,
      demo.width,
      demo.height,
      demo.demoMeta.suggestedMeasureP1,
      demo.demoMeta.suggestedMeasureP2,
      { pxPerMm: cal.pxPerMm }
    );
    assert.equal(meas.ok, true);
    assert.equal(meas.detected, true);
    assert.ok(Math.abs(meas.widthPx - demo.demoMeta.expectedWidthPx) <= 0.75);
    assert.ok(meas.widthMm > 0.3 && meas.widthMm < 0.8);
  });

  it('summarizes multiple measurements accurately', () => {
    const summary = Analysis.summarizeMeasurements([
      { detected: true, widthPx: 3, widthMm: 0.3 },
      { detected: true, widthPx: 6, widthMm: 0.6 },
      { detected: false, widthPx: 0, widthMm: null }
    ]);
    assert.equal(summary.count, 2);
    assert.equal(summary.maxWidthMm, 0.6);
    assert.equal(summary.minWidthMm, 0.3);
    assert.ok(Math.abs(summary.avgWidthMm - 0.45) < 1e-6);
  });
});
