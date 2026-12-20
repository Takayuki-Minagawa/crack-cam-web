'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Sensor = require('../app/sensor.js');

describe('app/sensor.js', () => {
  it('evaluates wall (vertical) parallel guide boundaries accurately', () => {
    const exact = Sensor.evaluateParallelGuide({ beta: 90, gamma: 0 }, 'wall', 3.0);
    assert.equal(exact.available, true);
    assert.equal(exact.aligned, true);
    assert.equal(exact.status, 'ok');
    assert.equal(exact.tiltDeg, 0);

    const boundaryOk = Sensor.evaluateParallelGuide({ beta: 93, gamma: -3 }, 'wall', 3.0);
    assert.equal(boundaryOk.aligned, true);
    assert.equal(boundaryOk.status, 'ok');

    const pitchTilted = Sensor.evaluateParallelGuide({ beta: 93.1, gamma: 0 }, 'wall', 3.0);
    assert.equal(pitchTilted.aligned, false);
    assert.equal(pitchTilted.status, 'warn');

    const rollTilted = Sensor.evaluateParallelGuide({ beta: 90, gamma: -3.5 }, 'wall', 3.0);
    assert.equal(rollTilted.aligned, false);
    assert.equal(rollTilted.status, 'warn');
  });

  it('evaluates floor (horizontal) parallel guide boundaries accurately', () => {
    const flatOk = Sensor.evaluateParallelGuide({ beta: 1.5, gamma: -2.0 }, 'floor', 3.0);
    assert.equal(flatOk.aligned, true);
    assert.equal(flatOk.status, 'ok');

    const flatWarn = Sensor.evaluateParallelGuide({ beta: 4.0, gamma: 0 }, 'floor', 3.0);
    assert.equal(flatWarn.aligned, false);
    assert.equal(flatWarn.status, 'warn');
  });

  it('returns unavailable status when orientation is missing or invalid', () => {
    const missing = Sensor.evaluateParallelGuide(null, 'wall', 3.0);
    assert.equal(missing.available, false);
    assert.equal(missing.status, 'unavailable');
    assert.equal(missing.aligned, false);
  });

  it('derives orientation from gravity acceleration vector', () => {
    const wallOri = Sensor.orientationFromAcceleration(0, 9.81, 0);
    assert.ok(Math.abs(wallOri.beta - 90) < 0.01);
    assert.ok(Math.abs(wallOri.gamma) < 0.01);

    const floorOri = Sensor.orientationFromAcceleration(0, 0, 9.81);
    assert.ok(Math.abs(floorOri.beta) < 0.01);
    assert.ok(Math.abs(floorOri.gamma) < 0.01);
  });

  it('starts and cleanly stops camera tracks and orientation listeners', async () => {
    let trackStopped = 0;
    const fakeStream = {
      getTracks: () => [{ stop() { trackStopped++; } }]
    };
    const listeners = new Map();
    const fakeWindow = {
      addEventListener: (ev, fn) => listeners.set(ev, fn),
      removeEventListener: (ev, fn) => {
        if (listeners.get(ev) === fn) listeners.delete(ev);
      }
    };
    const fakeVideo = { srcObject: null, play: async () => {} };

    const ctrl = Sensor.createCameraOrientationController({
      mediaDevices: { async getUserMedia() { return fakeStream; } },
      windowObj: fakeWindow
    });

    await ctrl.startCamera(fakeVideo);
    assert.equal(ctrl.isCameraActive(), true);
    assert.equal(fakeVideo.srcObject, fakeStream);

    let lastOri = null;
    await ctrl.startOrientation((ori) => { lastOri = ori; });
    assert.equal(ctrl.isOrientationActive(), true);
    listeners.get('deviceorientation')({ beta: 89.5, gamma: 0.5 });
    assert.deepEqual(lastOri, { beta: 89.5, gamma: 0.5 });

    ctrl.stopAll();
    assert.equal(trackStopped, 1);
    assert.equal(ctrl.isCameraActive(), false);
    assert.equal(ctrl.isOrientationActive(), false);
    assert.equal(fakeVideo.srcObject, null);
    assert.equal(listeners.size, 0);
  });
});
