(function (root) {
  'use strict';

  var Limits = (typeof module !== 'undefined' && module.exports)
    ? require('./limits.js')
    : root.CrackLimits;

  var Analysis = (typeof module !== 'undefined' && module.exports)
    ? require('./analysis.js')
    : root.CrackAnalysis;

  var APP_VERSION = Limits ? Limits.APP_VERSION : '0.1.0';

  function csvEscape(val) {
    if (val === null || val === undefined) return '';
    var s = String(val);
    if (/[",\r\n]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function formatNum(val, digits) {
    if (!Number.isFinite(val)) return '';
    return val.toFixed(digits);
  }

  function buildInspectionJson(state) {
    var st = state || {};
    var measurements = Array.isArray(st.measurements) ? st.measurements : [];
    var summary = Analysis
      ? Analysis.summarizeMeasurements(measurements)
      : { count: measurements.length };

    var cleanMeasurements = measurements.map(function (m, idx) {
      return {
        index: idx + 1,
        detected: Boolean(m.detected),
        reason: m.reason || null,
        p1: m.p1 ? { x: m.p1.x, y: m.p1.y } : null,
        p2: m.p2 ? { x: m.p2.x, y: m.p2.y } : null,
        widthPx: Number.isFinite(m.widthPx) ? Number(m.widthPx.toFixed(3)) : null,
        widthMm: Number.isFinite(m.widthMm) ? Number(m.widthMm.toFixed(4)) : null,
        bgLuminance: Number.isFinite(m.bgLuminance) ? Number(m.bgLuminance.toFixed(2)) : null,
        minLuminance: Number.isFinite(m.minLuminance) ? Number(m.minLuminance.toFixed(2)) : null,
        contrastDepth: Number.isFinite(m.contrastDepth) ? Number(m.contrastDepth.toFixed(2)) : null,
        halfThreshold: Number.isFinite(m.halfThreshold) ? Number(m.halfThreshold.toFixed(2)) : null,
        leftPx: Number.isFinite(m.leftPx) ? Number(m.leftPx.toFixed(3)) : null,
        rightPx: Number.isFinite(m.rightPx) ? Number(m.rightPx.toFixed(3)) : null,
        confidence: m.confidence || 'none',
        widthClassId: m.widthClass ? m.widthClass.id : null,
        profile: Array.isArray(m.profile)
          ? m.profile.map(function (pt) {
              return {
                distPx: Number(pt.distPx.toFixed(3)),
                distMm: Number.isFinite(pt.distMm) ? Number(pt.distMm.toFixed(4)) : null,
                luminance: Number(pt.luminance.toFixed(2))
              };
            })
          : []
      };
    });

    return {
      schemaVersion: '1.0',
      app: 'Crack-Width-Analyzer',
      appVersion: APP_VERSION,
      exportedAt: new Date().toISOString(),
      capturedAt: st.capturedAt || new Date().toISOString(),
      sourceMode: st.sourceMode || 'photo',
      locationLabel: String(st.locationLabel || ''),
      memo: String(st.memo || ''),
      orientation: st.orientation || null,
      imageSize: st.imageSize || null,
      calibration: st.calibration && st.calibration.ok
        ? {
            presetId: st.calibration.presetId || 'custom',
            p1: { x: st.calibration.p1.x, y: st.calibration.p1.y },
            p2: { x: st.calibration.p2.x, y: st.calibration.p2.y },
            pixelDistance: Number(st.calibration.pixelDistance.toFixed(3)),
            realLengthMm: st.calibration.realLengthMm,
            pxPerMm: Number(st.calibration.pxPerMm.toFixed(4)),
            mmPerPx: Number(st.calibration.mmPerPx.toFixed(5)),
            resolutionWarning: Boolean(st.calibration.resolutionWarning)
          }
        : null,
      maskSettings: st.maskSettings || { enabled: true, offsetC: 14, color: 'red' },
      measurements: cleanMeasurements,
      summary: summary,
      imageDataUrl: typeof st.imageDataUrl === 'string' ? st.imageDataUrl : null,
      disclaimer: 'Simple reference estimation only. Use a calibrated crack scale/microscope and qualified professional judgment for structural diagnostics.'
    };
  }

  function buildMeasurementsCsv(state) {
    var st = state || {};
    var cal = st.calibration && st.calibration.ok ? st.calibration : null;
    var measurements = Array.isArray(st.measurements) ? st.measurements : [];
    var header = [
      'index',
      'detected',
      'width_mm',
      'width_px',
      'contrast_depth',
      'confidence',
      'class_id',
      'px_per_mm',
      'mm_per_px',
      'start_x',
      'start_y',
      'end_x',
      'end_y',
      'location',
      'memo',
      'captured_at'
    ];
    var lines = [header.join(',')];

    for (var i = 0; i < measurements.length; i++) {
      var m = measurements[i];
      var row = [
        i + 1,
        m.detected ? 'true' : 'false',
        formatNum(m.widthMm, 3),
        formatNum(m.widthPx, 2),
        formatNum(m.contrastDepth, 1),
        m.confidence || 'none',
        m.widthClass ? m.widthClass.id : (m.widthClassId || ''),
        cal ? formatNum(cal.pxPerMm, 4) : '',
        cal ? formatNum(cal.mmPerPx, 5) : '',
        m.p1 ? formatNum(m.p1.x, 1) : '',
        m.p1 ? formatNum(m.p1.y, 1) : '',
        m.p2 ? formatNum(m.p2.x, 1) : '',
        m.p2 ? formatNum(m.p2.y, 1) : '',
        st.locationLabel || '',
        st.memo || '',
        st.capturedAt || ''
      ].map(csvEscape);
      lines.push(row.join(','));
    }

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildProfileCsv(measurement) {
    var lines = ['dist_px,dist_mm,luminance'];
    var profile = measurement && Array.isArray(measurement.profile) ? measurement.profile : [];
    for (var i = 0; i < profile.length; i++) {
      var pt = profile[i];
      lines.push([
        formatNum(pt.distPx, 3),
        formatNum(pt.distMm, 4),
        formatNum(pt.luminance, 2)
      ].join(','));
    }
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function drawAspectFit(ctx, img, x, y, w, h) {
    if (!img || !img.width || !img.height) return { dx: x, dy: y, dw: w, dh: h, scale: 1 };
    var scale = Math.min(w / img.width, h / img.height);
    var dw = img.width * scale;
    var dh = img.height * scale;
    var dx = x + (w - dw) / 2;
    var dy = y + (h - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
    return { dx: dx, dy: dy, dw: dw, dh: dh, scale: scale };
  }

  function renderInspectionCardCanvas(targetCanvas, state, sourceCanvas, maskCanvas, lang) {
    if (!targetCanvas || typeof targetCanvas.getContext !== 'function') return null;
    var isEn = lang === 'en';
    var W = 1200;
    var H = 900;
    targetCanvas.width = W;
    targetCanvas.height = H;
    var ctx = targetCanvas.getContext('2d');

    // Background
    ctx.fillStyle = '#0f1923';
    ctx.fillRect(0, 0, W, H);

    // Header band
    ctx.fillStyle = '#1a2733';
    ctx.fillRect(0, 0, W, 84);
    ctx.fillStyle = '#00b4d8';
    ctx.fillRect(0, 80, W, 4);

    ctx.fillStyle = '#eef4f8';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(isEn ? 'Crack Inspection Card (Reference)' : 'クラック簡易調査カード（参考記録）', 28, 42);

    ctx.fillStyle = '#9eb1c2';
    ctx.font = '16px sans-serif';
    var dateStr = state.capturedAt ? state.capturedAt.replace('T', ' ').slice(0, 19) : '';
    var locStr = state.locationLabel || (isEn ? 'Unspecified location' : '部位未入力');
    ctx.fillText((isEn ? 'Date: ' : '撮影日時: ') + dateStr + '   |   ' + (isEn ? 'Location: ' : '部位: ') + locStr, 28, 68);

    // Two image panels: left = annotated original, right = crack mask overlay
    var panelY = 104;
    var panelW = 560;
    var panelH = 380;
    ctx.fillStyle = '#070d12';
    ctx.fillRect(28, panelY, panelW, panelH);
    ctx.fillRect(612, panelY, panelW, panelH);

    var fitLeft = drawAspectFit(ctx, sourceCanvas, 28, panelY, panelW, panelH);
    drawAspectFit(ctx, maskCanvas || sourceCanvas, 612, panelY, panelW, panelH);

    // Draw calibration + measurement lines on left image
    if (state.calibration && state.calibration.ok && sourceCanvas) {
      var c1x = fitLeft.dx + state.calibration.p1.x * fitLeft.scale;
      var c1y = fitLeft.dy + state.calibration.p1.y * fitLeft.scale;
      var c2x = fitLeft.dx + state.calibration.p2.x * fitLeft.scale;
      var c2y = fitLeft.dy + state.calibration.p2.y * fitLeft.scale;
      ctx.strokeStyle = '#00b4d8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(c1x, c1y);
      ctx.lineTo(c2x, c2y);
      ctx.stroke();
    }

    var measurements = Array.isArray(state.measurements) ? state.measurements : [];
    for (var i = 0; i < measurements.length; i++) {
      var m = measurements[i];
      if (!m || !m.p1 || !m.p2) continue;
      var m1x = fitLeft.dx + m.p1.x * fitLeft.scale;
      var m1y = fitLeft.dy + m.p1.y * fitLeft.scale;
      var m2x = fitLeft.dx + m.p2.x * fitLeft.scale;
      var m2y = fitLeft.dy + m.p2.y * fitLeft.scale;
      ctx.strokeStyle = '#e9c46a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(m1x, m1y);
      ctx.lineTo(m2x, m2y);
      ctx.stroke();
      ctx.fillStyle = '#e9c46a';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('#' + (i + 1), m1x + 4, m1y - 6);
    }

    // Panel borders & labels
    ctx.strokeStyle = '#2c4054';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, panelY, panelW, panelH);
    ctx.strokeRect(612, panelY, panelW, panelH);

    ctx.fillStyle = 'rgba(15, 25, 35, 0.8)';
    ctx.fillRect(36, panelY + 8, 220, 28);
    ctx.fillRect(620, panelY + 8, 250, 28);
    ctx.fillStyle = '#eef4f8';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(isEn ? 'Original + Measure Lines' : '元画像＋計測ライン', 46, panelY + 27);
    ctx.fillText(isEn ? 'Crack Highlight Overlay' : 'クラック抽出オーバーレイ', 630, panelY + 27);

    // Lower section: Zoom crop (left) + Measurement Table & Memo (right)
    var lowerY = 506;
    var cropW = 300;
    var cropH = 290;
    ctx.fillStyle = '#1a2733';
    ctx.fillRect(28, lowerY, cropW, cropH);
    ctx.strokeStyle = '#2c4054';
    ctx.strokeRect(28, lowerY, cropW, cropH);

    var primary = measurements[state.selectedMeasurementIndex || 0] || measurements[0] || null;
    if (primary && primary.p1 && primary.p2 && sourceCanvas) {
      var midX = (primary.p1.x + primary.p2.x) * 0.5;
      var midY = (primary.p1.y + primary.p2.y) * 0.5;
      var cropSize = Math.max(60, Math.min(200, Math.hypot(primary.p2.x - primary.p1.x, primary.p2.y - primary.p1.y) * 2.2));
      var sx = Math.max(0, Math.min(sourceCanvas.width - cropSize, midX - cropSize / 2));
      var sy = Math.max(0, Math.min(sourceCanvas.height - cropSize, midY - cropSize / 2));
      ctx.drawImage(sourceCanvas, sx, sy, cropSize, cropSize, 40, lowerY + 38, cropW - 24, cropH - 50);
    }
    ctx.fillStyle = '#00b4d8';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(isEn ? 'Zoomed Crack Area' : '計測部の拡大表示', 40, lowerY + 26);

    // Table panel
    var tableX = 348;
    var tableW = 824;
    ctx.fillStyle = '#1a2733';
    ctx.fillRect(tableX, lowerY, tableW, cropH);
    ctx.strokeStyle = '#2c4054';
    ctx.strokeRect(tableX, lowerY, tableW, cropH);

    ctx.fillStyle = '#00b4d8';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(isEn ? 'Measurement Summary' : '計測結果サマリー', tableX + 18, lowerY + 30);

    var cal = state.calibration && state.calibration.ok ? state.calibration : null;
    var scaleText = cal
      ? (cal.pxPerMm.toFixed(2) + ' px/mm (' + cal.mmPerPx.toFixed(3) + ' mm/px)')
      : (isEn ? 'Not calibrated' : '未較正');
    var tiltText = (state.orientation && state.orientation.available && Number.isFinite(state.orientation.tiltDeg))
      ? (state.orientation.tiltDeg.toFixed(1) + ' deg' + (state.orientation.aligned ? ' OK' : ' (Tilted)'))
      : (isEn ? 'N/A' : '取得なし');

    ctx.fillStyle = '#eef4f8';
    ctx.font = '15px sans-serif';
    ctx.fillText((isEn ? 'Scale: ' : '換算スケール: ') + scaleText + '   |   ' + (isEn ? 'Tilt: ' : '撮影傾き: ') + tiltText, tableX + 18, lowerY + 56);

    // Table header
    var rowY = lowerY + 86;
    ctx.fillStyle = '#9eb1c2';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('#', tableX + 18, rowY);
    ctx.fillText(isEn ? 'Est. Width (mm)' : '推定幅 (mm)', tableX + 66, rowY);
    ctx.fillText(isEn ? 'Width (px)' : '幅 (px)', tableX + 220, rowY);
    ctx.fillText(isEn ? 'Contrast' : 'コントラスト', tableX + 340, rowY);
    ctx.fillText(isEn ? 'Confidence' : '信頼度', tableX + 460, rowY);
    ctx.fillText(isEn ? 'Reference Class' : '目安区分', tableX + 580, rowY);

    ctx.strokeStyle = '#2c4054';
    ctx.beginPath();
    ctx.moveTo(tableX + 16, rowY + 8);
    ctx.lineTo(tableX + tableW - 16, rowY + 8);
    ctx.stroke();

    ctx.font = '15px sans-serif';
    for (var r = 0; r < Math.min(5, measurements.length); r++) {
      var item = measurements[r];
      var ry = rowY + 32 + r * 28;
      ctx.fillStyle = '#eef4f8';
      ctx.fillText('#' + (r + 1), tableX + 18, ry);
      ctx.fillText(item.detected && Number.isFinite(item.widthMm) ? item.widthMm.toFixed(2) + ' mm' : '-', tableX + 66, ry);
      ctx.fillText(item.detected && Number.isFinite(item.widthPx) ? item.widthPx.toFixed(2) + ' px' : '-', tableX + 220, ry);
      ctx.fillText(Number.isFinite(item.contrastDepth) ? item.contrastDepth.toFixed(0) : '-', tableX + 340, ry);
      ctx.fillText(item.confidence || 'none', tableX + 460, ry);
      var clsLabel = item.widthClass ? (isEn ? item.widthClass.labelEn : item.widthClass.labelJa) : '-';
      ctx.fillText(clsLabel, tableX + 580, ry);
    }

    // Memo line
    var memoText = (state.memo || '').trim();
    ctx.fillStyle = '#9eb1c2';
    ctx.font = '14px sans-serif';
    ctx.fillText((isEn ? 'Memo: ' : 'メモ: ') + (memoText || (isEn ? 'None' : 'なし')).slice(0, 90), tableX + 18, lowerY + cropH - 18);

    // Footer disclaimer
    ctx.fillStyle = '#1a2733';
    ctx.fillRect(0, H - 72, W, 72);
    ctx.fillStyle = '#e9c46a';
    ctx.font = '14px sans-serif';
    var disclaimerLine = isEn
      ? 'Disclaimer: Reference estimation only. Use a calibrated crack scale/microscope and professional judgment for structural diagnostics.'
      : '免責事項：本結果は簡易目安です。厳密な幅測定・構造診断にはクラックスケール等の専用器具と専門家の判断を使用してください。';
    ctx.fillText(disclaimerLine, 28, H - 38);
    ctx.fillStyle = '#9eb1c2';
    ctx.font = '12px sans-serif';
    ctx.fillText('Crack Width Analyzer v' + APP_VERSION + ' (100% Local Browser Processing)', 28, H - 16);

    return targetCanvas;
  }

  async function createZipBlob(state, cardPngBlob, JSZipLib) {
    var ZipCtor = JSZipLib || (typeof root !== 'undefined' ? root.JSZip : null);
    if (!ZipCtor) {
      throw new Error('JSZIP_UNAVAILABLE');
    }
    var zip = new ZipCtor();
    var jsonObj = buildInspectionJson(state);
    zip.file('inspection.json', JSON.stringify(jsonObj, null, 2));
    zip.file('measurements.csv', buildMeasurementsCsv(state));

    var measurements = Array.isArray(state && state.measurements) ? state.measurements : [];
    var activeIdx = Number.isInteger(state && state.selectedMeasurementIndex) ? state.selectedMeasurementIndex : 0;
    var active = measurements[activeIdx] || measurements[0];
    if (active) {
      zip.file('profile.csv', buildProfileCsv(active));
    }
    if (cardPngBlob) {
      zip.file('inspection-card.png', cardPngBlob);
    }
    return zip.generateAsync({ type: 'blob' });
  }

  function downloadBlob(blob, filename) {
    if (typeof document === 'undefined' || typeof URL === 'undefined') return false;
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
    return true;
  }

  async function shareFile(blob, filename, title) {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof File !== 'undefined') {
      try {
        var file = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({ title: title || filename, files: [file] });
          return { shared: true };
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return { shared: false, cancelled: true };
        }
      }
    }
    downloadBlob(blob, filename);
    return { shared: false, downloaded: true };
  }

  var api = {
    csvEscape: csvEscape,
    buildInspectionJson: buildInspectionJson,
    buildMeasurementsCsv: buildMeasurementsCsv,
    buildProfileCsv: buildProfileCsv,
    renderInspectionCardCanvas: renderInspectionCardCanvas,
    createZipBlob: createZipBlob,
    downloadBlob: downloadBlob,
    shareFile: shareFile
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.CrackExport = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
