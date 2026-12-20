(function (root) {
  'use strict';

  function createWakeLockManager(options) {
    var opts = options || {};
    var nav = opts.navigatorObj !== undefined ? opts.navigatorObj : (typeof navigator !== 'undefined' ? navigator : null);
    var doc = opts.documentObj !== undefined ? opts.documentObj : (typeof document !== 'undefined' ? document : null);
    var onStatusChange = typeof opts.onStatusChange === 'function' ? opts.onStatusChange : function () {};

    var sentinel = null;
    var wanted = false;
    var requestToken = 0;
    var destroyed = false;

    function isSupported() {
      return Boolean(nav && nav.wakeLock && typeof nav.wakeLock.request === 'function');
    }

    function notify(active) {
      try {
        onStatusChange({ active: Boolean(active), supported: isSupported() });
      } catch (_) {
        // Ignore callback errors
      }
    }

    function attachReleaseListener(lock) {
      if (lock && typeof lock.addEventListener === 'function') {
        lock.addEventListener('release', function () {
          if (sentinel === lock) {
            sentinel = null;
            notify(false);
          }
        });
      }
    }

    async function acquire() {
      if (destroyed) return false;
      wanted = true;
      if (!isSupported()) {
        notify(false);
        return false;
      }
      if (sentinel && !sentinel.released) {
        notify(true);
        return true;
      }
      var token = ++requestToken;
      try {
        var lock = await nav.wakeLock.request('screen');
        // Handle async race: release() or a newer acquire() happened while awaiting
        if (destroyed || !wanted || token !== requestToken) {
          if (lock && typeof lock.release === 'function') {
            try {
              await lock.release();
            } catch (_) {
              // Ignore
            }
          }
          return false;
        }
        sentinel = lock;
        attachReleaseListener(lock);
        notify(true);
        return true;
      } catch (_) {
        notify(false);
        return false;
      }
    }

    async function release() {
      wanted = false;
      requestToken++;
      var current = sentinel;
      sentinel = null;
      if (current && typeof current.release === 'function') {
        try {
          await current.release();
        } catch (_) {
          // Ignore
        }
      }
      notify(false);
    }

    function handleVisibilityChange() {
      if (destroyed || !doc) return;
      if (doc.visibilityState === 'visible' && wanted && (!sentinel || sentinel.released)) {
        acquire();
      }
    }

    if (doc && typeof doc.addEventListener === 'function') {
      doc.addEventListener('visibilitychange', handleVisibilityChange);
    }

    async function destroy() {
      destroyed = true;
      if (doc && typeof doc.removeEventListener === 'function') {
        doc.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      await release();
    }

    return {
      isSupported: isSupported,
      isActive: function () {
        return Boolean(sentinel && !sentinel.released);
      },
      isWanted: function () {
        return wanted;
      },
      acquire: acquire,
      release: release,
      destroy: destroy
    };
  }

  var api = {
    createWakeLockManager: createWakeLockManager
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.CrackWakeLock = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
