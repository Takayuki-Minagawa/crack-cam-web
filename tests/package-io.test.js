'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Exporter = require('../app/export.js');
const Importer = require('../app/import.js');

describe('app/export.js & app/import.js', () => {
  const sampleState = {
    capturedAt: '2026-12-20T10:00:00.000Z',
    sourceMode: 'demo',
    locationLabel: 'RC基礎, 南面 "A"',
    memo: '経過観察メモ',
    orientation: { available: true, mode: 'wall', tiltDeg: 1.2, aligned: true },
    imageSize: { width: 640, height: 480 },
    calibration: {
      ok: true,
      presetId: 'coin100',
      p1: { x: 60, y: 150 },
      p2: { x: 220, y: 150 },
      pixelDistance: 160,
      realLengthMm: 22.6,
      pxPerMm: 7.0796,
      mmPerPx: 0.14125,
      resolutionWarning: false
    },
    maskSettings: { enabled: true, offsetC: 15, color: 'cyan' },
    measurements: [
      {
        detected: true,
        reason: 'ok',
        p1: { x: 360, y: 180 },
        p2: { x: 420, y: 180 },
        widthPx: 3.6,
        widthMm: 0.5086,
        bgLuminance: 196,
        minLuminance: 38,
        contrastDepth: 158,
        halfThreshold: 117,
        leftPx: 28.2,
        rightPx: 31.8,
        confidence: 'high',
        widthClass: { id: 'inspect', level: 'danger' },
        profile: [
          { distPx: 0, distMm: 0, luminance: 196 },
          { distPx: 30, distMm: 4.2375, luminance: 38 },
          { distPx: 60, distMm: 8.475, luminance: 195 }
        ]
      }
    ],
    selectedMeasurementIndex: 0
  };

  it('round-trips inspection JSON cleanly between export and import', () => {
    const exported = Exporter.buildInspectionJson(sampleState);
    const jsonText = JSON.stringify(exported);
    const parsed = Importer.parseInspectionJson(jsonText);

    assert.equal(parsed.ok, true);
    assert.equal(parsed.data.locationLabel, sampleState.locationLabel);
    assert.equal(parsed.data.memo, sampleState.memo);
    assert.equal(parsed.data.calibration.presetId, 'coin100');
    assert.ok(Math.abs(parsed.data.calibration.pxPerMm - 7.0796) < 0.001);
    assert.equal(parsed.data.maskSettings.color, 'cyan');
    assert.equal(parsed.data.measurements.length, 1);
    assert.ok(Math.abs(parsed.data.measurements[0].widthMm - 0.5086) < 0.001);
    assert.equal(parsed.data.measurements[0].widthClass.id, 'inspect');
  });

  it('rejects malformed or unsupported JSON gracefully', () => {
    assert.equal(Importer.parseInspectionJson('{bad json').ok, false);
    assert.equal(Importer.parseInspectionJson('{"app":"Other"}').ok, false);
  });

  it('builds UTF-8 BOM CSV with properly escaped fields and profile CSV', () => {
    const csv = Exporter.buildMeasurementsCsv(sampleState);
    assert.ok(csv.startsWith('\uFEFFindex,detected,width_mm,width_px'));
    assert.ok(csv.includes('"RC基礎, 南面 ""A"""'));
    assert.ok(csv.includes('0.509'));

    const pCsv = Exporter.buildProfileCsv(sampleState.measurements[0]);
    assert.ok(pCsv.startsWith('\uFEFFdist_px,dist_mm,luminance'));
    assert.ok(pCsv.includes('30.000,4.2375,38.00'));
  });

  it('bundles json, csv, profile, and png into ZIP via JSZip', async () => {
    const files = {};
    class MockJSZip {
      file(name, data) { files[name] = data; }
      async generateAsync() { return new Blob(['mock-zip'], { type: 'application/zip' }); }
    }
    const zipBlob = await Exporter.createZipBlob(sampleState, new Blob(['png']), MockJSZip);
    assert.ok(zipBlob instanceof Blob);
    assert.ok(files['inspection.json']);
    assert.ok(files['measurements.csv']);
    assert.ok(files['profile.csv']);
    assert.ok(files['inspection-card.png']);
  });
});
