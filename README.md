# Crack Width Analyzer（クラック抽出 ＆ 簡易幅推定カメラ）

Zero-build, zero-npm-dependency static Web application for extracting concrete/wall cracks and estimating approximate crack widths (mm) directly in the browser.

- **Live Demo (GitHub Pages)**: https://takayuki-minagawa.github.io/crack-cam-web/

> **Disclaimer / 免責事項**
> 本アプリはひび割れ調査の補助・簡易目安の算出ツールです。厳密な幅測定・構造診断・瑕疵判定には、クラックスケール・クラックマイクロスコープ等の専用器具と専門家による判断を使用してください。
> This application is a supplementary estimation tool only. For accurate width measurements, structural diagnostics, or defect evaluations, always use calibrated physical instruments and qualified professional judgment.

---

## Features / 主な機能

- **100% Local Processing（完全ローカル処理）**: All captured photos, uploaded images, extracted masks, width profiles, and inspection cards stay exclusively inside your browser. Nothing is uploaded to any external server.
- **Parallel Framing Guide（正対ガイド付きカメラ撮影）**: Rear camera capture with optional orientation/accelerometer parallel framing guide for both vertical walls (`90° ± 3°`) and horizontal floors (`0° ± 3°`).
- **Photo Import & Built-in Demo（写真読込・デモ画像対応）**: Works on desktop or devices without a camera via existing photo import, JSON restore, or one-click built-in synthetic concrete + 100-yen coin + crack demo image.
- **2-Point Scale Calibration（スケール較正）**: Presets for 100-yen coin (`22.6 mm`), credit card short side (`53.98 mm`), 10 mm / 50 mm ruler, and custom length, with 1px fine-tuning D-pad and resolution warning (`> 0.15 mm/px`).
- **Adaptive Crack Highlight（局所適応二値化による抽出）**: Pure JS Rec.709 grayscale + 3×3 Gaussian smoothing + Summed-Area Table (integral image) local adaptive thresholding with adjustable sensitivity slider `C` and red/cyan highlight toggle.
- **Subpixel FWHM Width Estimation（横断プロファイル半値幅推定）**: Bilinear-interpolated luminance cross-section profile, background median estimation, Full Width at Half Maximum (FWHM) valley width in `px` & `mm`, Chart.js profile graph, and multi-point logging (up to 5 locations).
- **Inspection Card & Export（調査カード出力）**: Generates a combined Inspection Card PNG (annotated original + crack mask + zoomed crop + measurement table + memo + disclaimer), plus CSV, JSON, bundled ZIP (JSZip), and Web Share API sharing.
- **Dark/Light Theme & Bilingual UI（ダーク/ライト切替・日英対応）**: Dark default + light mode toggle (`[data-theme="light"]`), full Japanese / English toggle including the Help / Quick Manual modal.

---

## 4-Step Workflow / 画面フロー

1. **Top & Sensor Diagnostics (`index.html`)**: Review terms/privacy disclaimer, check HTTPS, rear camera, and optional orientation sensor, or jump directly into Photo Import / Demo mode.
2. **Step 1 — Capture / Load**: Capture a close-up photo (15–30 cm with a reference object), load an existing photo, restore JSON, or click **デモ画像で試す / Try Demo Image**. Camera stream stops automatically upon entering analysis.
3. **Step 2 & 3 — Calibrate & Measure**: Set 2 calibration points on the reference object, toggle crack highlight / reference crack scale overlay, and place cross-section lines across cracks to inspect FWHM width and luminance profile.
4. **Step 4 — Inspection Card & Export**: Add location label & memo, preview the Inspection Card PNG, and save PNG / CSV / JSON / ZIP.

---

## Repository Structure / ディレクトリ構成

```text
.
├── index.html                  # Landing page, terms consent & sensor diagnostics
├── diagnostics.css             # Shared dark/light theme styles for landing & legal pages
├── diagnostics.js              # HTTPS, camera & optional orientation diagnostics
├── favicon.svg                 # App icon
├── legal/
│   ├── terms.html              # Terms of Use & Disclaimer (JA/EN)
│   └── privacy.html            # Privacy Policy (JA/EN)
├── app/
│   ├── index.html              # Main 4-step capture/analysis/export app
│   ├── style.css               # Mobile-first (max-width: 480px) dark/light UI styles
│   ├── limits.js               # Scale presets, limits, width reference classes
│   ├── wake-lock.js            # Screen Wake Lock manager with async race protection
│   ├── sensor.js               # Rear camera & wall/floor parallel guide controller
│   ├── analysis.js             # Pure JS RGBA image processing, adaptive mask & FWHM width
│   ├── export.js               # Inspection card PNG composer, CSV/JSON/ZIP & Web Share
│   ├── import.js               # Photo loader & JSON parser/validator
│   └── app.js                  # Canvas zoom/pan, 2-point tools, Chart.js, i18n, lifecycle
├── tests/                      # Node.js built-in test runner suites (node --test)
├── .github/workflows/          # CI test workflow (Node 22/24) & GitHub Pages deploy
├── package.json                # Zero dependencies; check & test scripts
├── LICENSE                     # MIT License
└── THIRD-PARTY-NOTICES         # Chart.js v4.5.1 & JSZip v3.10.1 notices
```

---

## Local Development & Testing / ローカル開発・テスト

Requires **Node.js >= 22** (no `npm install` needed).

```bash
# Syntax check all JS modules
npm run check

# Run unit tests
npm test
```

To preview locally in a browser, serve the repository root with any static HTTP server:

```bash
python3 -m http.server 8080
# Open http://localhost:8080/
```

---

## License / ライセンス

Released under the [MIT License](./LICENSE).
Third-party CDN libraries (Chart.js v4.5.1 and JSZip v3.10.1, loaded via jsDelivr with SRI) are documented in [THIRD-PARTY-NOTICES](./THIRD-PARTY-NOTICES).
