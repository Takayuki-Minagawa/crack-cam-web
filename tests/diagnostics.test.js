'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Diagnostics = require('../diagnostics.js');

describe('diagnostics.js', () => {
  it('evaluates HTTPS and localhost secure contexts properly', () => {
    assert.equal(Diagnostics.checkHttps({ protocol: 'https:', hostname: 'example.com' }).ok, true);
    assert.equal(Diagnostics.checkHttps({ protocol: 'http:', hostname: 'localhost' }).ok, true);
    assert.equal(Diagnostics.checkHttps({ protocol: 'http:', hostname: '127.0.0.1' }).ok, true);
    assert.equal(Diagnostics.checkHttps({ protocol: 'http:', hostname: 'example.com' }).ok, false);
  });

  it('verifies camera and stops stream tracks immediately after probe', async () => {
    let stopCount = 0;
    const mockTrack = { stop() { stopCount++; } };
    const mockStream = {
      getTracks: () => [mockTrack],
      getVideoTracks: () => [mockTrack]
    };
    const res = await Diagnostics.checkCamera({
      mediaDevices: {
        async getUserMedia() { return mockStream; }
      }
    });
    assert.equal(res.ok, true);
    assert.equal(res.status, 'ok');
    assert.equal(stopCount, 1);
  });

  it('allows proceeding in camera mode when orientation is unavailable (WARN only)', async () => {
    const mockTrack = { stop() {} };
    const profile = await Diagnostics.runDiagnostics({
      locationObj: { protocol: 'https:', hostname: 'example.github.io' },
      navigatorObj: {
        mediaDevices: {
          async getUserMedia() {
            return { getTracks: () => [mockTrack], getVideoTracks: () => [mockTrack] };
          }
        }
      },
      windowObj: {} // No DeviceOrientationEvent
    });
    assert.equal(profile.httpsOk, true);
    assert.equal(profile.cameraAvailable, true);
    assert.equal(profile.orientationAvailable, false);
    assert.equal(profile.checks.orientation.status, 'warn');
    assert.equal(profile.recommendedMode, 'camera');
  });

  it('recommends photo mode when camera is denied or unavailable', async () => {
    const profile = await Diagnostics.runDiagnostics({
      locationObj: { protocol: 'https:', hostname: 'example.github.io' },
      navigatorObj: {
        mediaDevices: {
          async getUserMedia() { throw new Error('NotAllowedError'); }
        }
      },
      windowObj: { DeviceOrientationEvent: function () {} }
    });
    assert.equal(profile.cameraAvailable, false);
    assert.equal(profile.recommendedMode, 'photo');
  });

  it('saves and loads crack_profile in storage', () => {
    const map = new Map();
    const storage = {
      setItem: (k, v) => map.set(k, v),
      getItem: (k) => (map.has(k) ? map.get(k) : null)
    };
    const prof = Diagnostics.buildProfile({
      https: { status: 'ok', ok: true },
      camera: { status: 'ok', ok: true },
      orientation: { status: 'warn', ok: false }
    });
    assert.equal(Diagnostics.saveProfile(storage, prof), true);
    assert.ok(map.has('crack_profile'));
    const loaded = Diagnostics.loadProfile(storage);
    assert.equal(loaded.recommendedMode, 'camera');
    assert.equal(loaded.cameraAvailable, true);
  });
});
