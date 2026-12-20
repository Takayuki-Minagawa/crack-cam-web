(function (root) {
  'use strict';

  var Limits = (typeof module !== 'undefined' && module.exports)
    ? require('./limits.js')
    : root.CrackLimits;

  var DEFAULT_TOLERANCE = Limits ? Limits.PARALLEL_TOLERANCE_DEG : 3.0;
  var WALL_TARGET_BETA = Limits ? Limits.WALL_TARGET_BETA_DEG : 90.0;
  var FLOOR_TARGET_BETA = Limits ? Limits.FLOOR_TARGET_BETA_DEG : 0.0;

  function orientationFromAcceleration(ax, ay, az) {
    if (!Number.isFinite(ax) || !Number.isFinite(ay) || !Number.isFinite(az)) {
      return null;
    }
    var mag = Math.hypot(ax, ay, az);
    if (mag < 0.5) return null;
    // Standard screen coordinates: +X right, +Y up, +Z out of screen
    var beta = Math.atan2(ay, az) * (180 / Math.PI);
    var gamma = Math.atan2(-ax, Math.hypot(ay, az)) * (180 / Math.PI);
    return { beta: beta, gamma: gamma };
  }

  function evaluateParallelGuide(orientation, mode, toleranceDeg) {
    var targetMode = mode === 'floor' ? 'floor' : 'wall';
    var tol = Number.isFinite(toleranceDeg) && toleranceDeg > 0 ? toleranceDeg : DEFAULT_TOLERANCE;

    if (!orientation || !Number.isFinite(orientation.beta) || !Number.isFinite(orientation.gamma)) {
      return {
        available: false,
        mode: targetMode,
        beta: null,
        gamma: null,
        pitchError: null,
        rollError: null,
        tiltDeg: null,
        toleranceDeg: tol,
        aligned: false,
        status: 'unavailable'
      };
    }

    var targetBeta = targetMode === 'wall' ? WALL_TARGET_BETA : FLOOR_TARGET_BETA;
    var pitchError = orientation.beta - targetBeta;
    var rollError = orientation.gamma;
    var tiltDeg = Math.hypot(pitchError, rollError);
    var aligned = Math.abs(pitchError) <= tol && Math.abs(rollError) <= tol;

    return {
      available: true,
      mode: targetMode,
      beta: orientation.beta,
      gamma: orientation.gamma,
      pitchError: pitchError,
      rollError: rollError,
      tiltDeg: tiltDeg,
      toleranceDeg: tol,
      aligned: aligned,
      status: aligned ? 'ok' : 'warn'
    };
  }

  function createCameraOrientationController(options) {
    var opts = options || {};
    var mediaDevices = opts.mediaDevices !== undefined
      ? opts.mediaDevices
      : (typeof navigator !== 'undefined' && navigator.mediaDevices ? navigator.mediaDevices : null);
    var win = opts.windowObj !== undefined
      ? opts.windowObj
      : (typeof window !== 'undefined' ? window : null);

    var stream = null;
    var attachedVideo = null;
    var orientationListener = null;
    var motionListener = null;
    var orientationActive = false;
    var lastOrientation = null;
    var gotDeviceOrientation = false;

    async function startCamera(videoEl) {
      if (!mediaDevices || typeof mediaDevices.getUserMedia !== 'function') {
        throw new Error('CAMERA_UNAVAILABLE');
      }
      stopCamera();
      var constraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1600 },
          height: { ideal: 1200 }
        },
        audio: false
      };
      var acquired = await mediaDevices.getUserMedia(constraints);
      stream = acquired;
      attachedVideo = videoEl || null;
      if (attachedVideo) {
        attachedVideo.srcObject = stream;
        if (typeof attachedVideo.play === 'function') {
          try {
            await attachedVideo.play();
          } catch (_) {
            // Autoplay may resolve/reject depending on browser policy
          }
        }
      }
      return stream;
    }

    function stopCamera() {
      if (stream && typeof stream.getTracks === 'function') {
        var tracks = stream.getTracks();
        for (var i = 0; i < tracks.length; i++) {
          try {
            if (tracks[i] && typeof tracks[i].stop === 'function') {
              tracks[i].stop();
            }
          } catch (_) {
            // Ignore stop errors
          }
        }
      }
      stream = null;
      if (attachedVideo) {
        try {
          attachedVideo.srcObject = null;
        } catch (_) {
          // Ignore
        }
        attachedVideo = null;
      }
    }

    async function requestOrientationPermissionIfNeeded() {
      if (!win) return false;
      var DOE = win.DeviceOrientationEvent;
      if (DOE && typeof DOE.requestPermission === 'function') {
        try {
          var res = await DOE.requestPermission();
          return res === 'granted';
        } catch (_) {
          return false;
        }
      }
      return true;
    }

    async function startOrientation(onUpdate) {
      if (!win || typeof win.addEventListener !== 'function') {
        return false;
      }
      stopOrientation();
      var granted = await requestOrientationPermissionIfNeeded();
      if (!granted) {
        return false;
      }

      gotDeviceOrientation = false;
      orientationListener = function (ev) {
        if (ev && Number.isFinite(ev.beta) && Number.isFinite(ev.gamma)) {
          gotDeviceOrientation = true;
          lastOrientation = { beta: ev.beta, gamma: ev.gamma };
          if (typeof onUpdate === 'function') {
            onUpdate(lastOrientation);
          }
        }
      };
      motionListener = function (ev) {
        if (gotDeviceOrientation) return;
        var acc = ev && ev.accelerationIncludingGravity;
        if (!acc) return;
        var derived = orientationFromAcceleration(acc.x, acc.y, acc.z);
        if (derived) {
          lastOrientation = derived;
          if (typeof onUpdate === 'function') {
            onUpdate(lastOrientation);
          }
        }
      };

      win.addEventListener('deviceorientation', orientationListener);
      win.addEventListener('devicemotion', motionListener);
      orientationActive = true;
      return true;
    }

    function stopOrientation() {
      if (win && typeof win.removeEventListener === 'function') {
        if (orientationListener) {
          win.removeEventListener('deviceorientation', orientationListener);
        }
        if (motionListener) {
          win.removeEventListener('devicemotion', motionListener);
        }
      }
      orientationListener = null;
      motionListener = null;
      orientationActive = false;
    }

    function stopAll() {
      stopCamera();
      stopOrientation();
    }

    function captureFrame(videoEl, canvasEl, maxLongEdge) {
      if (!videoEl || !canvasEl) return null;
      var vw = videoEl.videoWidth || 0;
      var vh = videoEl.videoHeight || 0;
      if (vw <= 0 || vh <= 0) return null;
      var scaled = Limits
        ? Limits.computeScaledDimensions(vw, vh, maxLongEdge)
        : { width: vw, height: vh, scale: 1 };
      canvasEl.width = scaled.width;
      canvasEl.height = scaled.height;
      var ctx = canvasEl.getContext('2d');
      ctx.drawImage(videoEl, 0, 0, scaled.width, scaled.height);
      return { width: scaled.width, height: scaled.height };
    }

    return {
      startCamera: startCamera,
      stopCamera: stopCamera,
      startOrientation: startOrientation,
      stopOrientation: stopOrientation,
      stopAll: stopAll,
      captureFrame: captureFrame,
      isCameraActive: function () {
        return Boolean(stream);
      },
      isOrientationActive: function () {
        return orientationActive;
      },
      getLastOrientation: function () {
        return lastOrientation ? { beta: lastOrientation.beta, gamma: lastOrientation.gamma } : null;
      }
    };
  }

  var api = {
    orientationFromAcceleration: orientationFromAcceleration,
    evaluateParallelGuide: evaluateParallelGuide,
    createCameraOrientationController: createCameraOrientationController
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.CrackSensor = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
