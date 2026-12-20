'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const WakeLock = require('../app/wake-lock.js');

describe('app/wake-lock.js', () => {
  it('acquires, releases, and re-acquires on visibilitychange', async () => {
    let requestCalls = 0;
    let releaseCalls = 0;
    let visListener = null;
    const fakeDoc = {
      visibilityState: 'visible',
      addEventListener: (ev, fn) => { if (ev === 'visibilitychange') visListener = fn; },
      removeEventListener: (ev, fn) => { if (ev === 'visibilitychange' && visListener === fn) visListener = null; }
    };

    const sentinels = [];
    const fakeNav = {
      wakeLock: {
        async request() {
          requestCalls++;
          const s = {
            released: false,
            _onRelease: null,
            addEventListener(ev, fn) { if (ev === 'release') this._onRelease = fn; },
            async release() {
              if (!this.released) {
                this.released = true;
                releaseCalls++;
                if (this._onRelease) this._onRelease();
              }
            }
          };
          sentinels.push(s);
          return s;
        }
      }
    };

    const mgr = WakeLock.createWakeLockManager({ navigatorObj: fakeNav, documentObj: fakeDoc });
    assert.equal(mgr.isSupported(), true);

    const acquired = await mgr.acquire();
    assert.equal(acquired, true);
    assert.equal(mgr.isActive(), true);
    assert.equal(requestCalls, 1);

    // Simulate OS dropping lock while backgrounded
    sentinels[0].released = true;
    sentinels[0]._onRelease();
    assert.equal(mgr.isActive(), false);

    // Return to foreground -> auto re-acquire
    fakeDoc.visibilityState = 'visible';
    visListener();
    await new Promise((r) => setImmediate(r));
    assert.equal(requestCalls, 2);
    assert.equal(mgr.isActive(), true);

    await mgr.destroy();
    assert.equal(mgr.isActive(), false);
    assert.equal(releaseCalls, 1);
    assert.equal(visListener, null);
  });

  it('handles async race when release() is called before request() resolves', async () => {
    let resolveReq;
    let leakedReleased = false;
    const fakeNav = {
      wakeLock: {
        request: () => new Promise((resolve) => { resolveReq = resolve; })
      }
    };
    const mgr = WakeLock.createWakeLockManager({ navigatorObj: fakeNav, documentObj: null });

    const acqPromise = mgr.acquire();
    await mgr.release();

    resolveReq({
      released: false,
      addEventListener() {},
      async release() { leakedReleased = true; }
    });

    const acqResult = await acqPromise;
    assert.equal(acqResult, false);
    assert.equal(leakedReleased, true, 'Late-resolved sentinel must be released immediately');
    assert.equal(mgr.isActive(), false);
  });

  it('degrades safely when Wake Lock API is unsupported', async () => {
    const mgr = WakeLock.createWakeLockManager({ navigatorObj: {}, documentObj: null });
    assert.equal(mgr.isSupported(), false);
    assert.equal(await mgr.acquire(), false);
    assert.equal(mgr.isActive(), false);
  });
});
