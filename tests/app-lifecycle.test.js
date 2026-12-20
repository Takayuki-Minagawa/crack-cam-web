'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const AppModule = require('../app/app.js');

describe('app/app.js lifecycle & mode resolution', () => {
  it('stops camera/orientation and releases wake lock on analysis transition, visibilitychange, and pagehide', () => {
    let stopAllCalls = 0;
    let wakeReleaseCalls = 0;
    const docListeners = {};
    const winListeners = {};

    const fakeDoc = {
      visibilityState: 'visible',
      addEventListener: (ev, fn) => { docListeners[ev] = fn; },
      removeEventListener: (ev) => { delete docListeners[ev]; }
    };
    const fakeWin = {
      addEventListener: (ev, fn) => { winListeners[ev] = fn; },
      removeEventListener: (ev) => { delete winListeners[ev]; }
    };

    const lc = AppModule.createAppLifecycle({
      sensorController: { stopAll: () => { stopAllCalls++; } },
      wakeLock: { release: () => { wakeReleaseCalls++; } },
      documentObj: fakeDoc,
      windowObj: fakeWin
    });

    lc.enterAnalysisMode();
    assert.equal(lc.getPhase(), 'analyze');
    assert.equal(stopAllCalls, 1);
    assert.equal(wakeReleaseCalls, 1);

    fakeDoc.visibilityState = 'hidden';
    docListeners.visibilitychange();
    assert.equal(stopAllCalls, 2);
    assert.equal(wakeReleaseCalls, 2);

    winListeners.pagehide();
    assert.equal(stopAllCalls, 3);
    assert.equal(wakeReleaseCalls, 3);

    lc.destroy();
    assert.equal(docListeners.visibilitychange, undefined);
    assert.equal(winListeners.pagehide, undefined);
  });

  it('resolves initial mode from query string and diagnostic profile', () => {
    assert.equal(AppModule.resolveInitialMode('?mode=demo', null), 'demo');
    assert.equal(AppModule.resolveInitialMode('?mode=photo', { recommendedMode: 'camera' }), 'photo');
    assert.equal(AppModule.resolveInitialMode('', { recommendedMode: 'photo' }), 'photo');
    assert.equal(AppModule.resolveInitialMode('', { recommendedMode: 'camera' }), 'camera');
    assert.equal(AppModule.resolveInitialMode('', null), 'camera');
  });
});
