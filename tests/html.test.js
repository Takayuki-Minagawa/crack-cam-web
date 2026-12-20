'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function read(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

describe('HTML, SRI, CSS design system & public release checks', () => {
  it('includes verified Chart.js v4.5.1 and JSZip v3.10.1 SRI attributes in app/index.html', () => {
    const html = read('app/index.html');
    assert.ok(html.includes('https://cdn.jsdelivr.net/npm/chart.js@4.5.1/dist/chart.umd.min.js'));
    assert.ok(html.includes('sha384-jb8JQMbMoBUzgWatfe6COACi2ljcDdZQ2OxczGA3bGNeWe+6DChMTBJemed7ZnvJ'));
    assert.ok(html.includes('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js'));
    assert.ok(html.includes('sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG'));
    assert.ok(html.includes('crossorigin="anonymous"'));
    assert.ok(html.includes('referrerpolicy="no-referrer"'));
  });

  it('contains required interactive IDs, a11y live regions, and bilingual help modal', () => {
    const appHtml = read('app/index.html');
    const requiredIds = [
      'id="appShell"',
      'id="appStatus"',
      'id="workCanvas"',
      'id="profileChart"',
      'id="reportCanvas"',
      'id="themeToggle"',
      'id="langToggle"',
      'id="helpBtn"',
      'id="helpModal"',
      'id="loadDemoBtn"'
    ];
    for (const idAttr of requiredIds) {
      assert.ok(appHtml.includes(idAttr), `Missing ${idAttr} in app/index.html`);
    }
    assert.ok(appHtml.includes('role="status"'));
    assert.ok(appHtml.includes('aria-live="polite"'));
    assert.ok(appHtml.includes('data-help-lang="ja"'));
    assert.ok(appHtml.includes('data-help-lang="en"'));
    assert.ok(appHtml.includes('../legal/terms.html'));
    assert.ok(appHtml.includes('../legal/privacy.html'));

    const topHtml = read('index.html');
    assert.ok(topHtml.includes('id="consentCheckbox"'));
    assert.ok(topHtml.includes('id="startDiagBtn"'));
    assert.ok(topHtml.includes('role="status"'));
    assert.ok(topHtml.includes('aria-live="polite"'));
    assert.ok(topHtml.includes('./legal/terms.html'));
    assert.ok(topHtml.includes('./legal/privacy.html'));
  });

  it('matches the shared dark/light CSS variable design system and 480px mobile width', () => {
    for (const cssFile of ['diagnostics.css', 'app/style.css']) {
      const css = read(cssFile);
      assert.ok(css.includes('--bg: #0f1923'), `${cssFile} missing --bg`);
      assert.ok(css.includes('--surface: #1a2733'), `${cssFile} missing --surface`);
      assert.ok(css.includes('--accent: #00b4d8'), `${cssFile} missing --accent`);
      assert.ok(css.includes('--success: #147568'), `${cssFile} missing --success`);
      assert.ok(css.includes('--danger: #b4232f'), `${cssFile} missing --danger`);
      assert.ok(css.includes('--warn: #e9c46a'), `${cssFile} missing --warn`);
      assert.ok(css.includes('[data-theme="light"]'), `${cssFile} missing light theme`);
      assert.ok(css.includes('max-width: 480px'), `${cssFile} missing max-width: 480px`);
    }
  });

  it('has legal pages and no personal/local machine paths in public app files', () => {
    const filesToCheck = [
      'index.html',
      'diagnostics.js',
      'app/index.html',
      'app/app.js',
      'app/analysis.js',
      'app/export.js',
      'app/import.js',
      'legal/terms.html',
      'legal/privacy.html',
      'README.md'
    ];
    for (const rel of filesToCheck) {
      const content = read(rel);
      assert.ok(content.length > 100, `${rel} looks unexpectedly short`);
      assert.equal(content.includes('/Users/'), false, `Local path leaked in ${rel}`);
    }
  });
});
