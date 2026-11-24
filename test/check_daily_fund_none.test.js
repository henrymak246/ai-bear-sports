/* V4.12: 三公司 none=无多数互证, 方向自由; 不得退回单公司低水重新制造资金门禁。 */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const root = path.join(__dirname, '..');
const fixture = path.join(root, 'tmp', 'check_daily_fund_none_' + process.pid + '.js');
function run(signal, side, direction) {
  const day = {
    date: '2026-11-23', matches: [{
      id: '北单321', league: '西乙', time: '03:20', home: '休达', away: '阿尔梅里亚',
      direction, confidence: 1, dirTag: '双选', sp: null, spHandicap: 1, hhad: [3.54, 3.54, 1.92],
      ah: { goals: '-0.5', name: '受半球', home: '1.80', away: '1.98' },
      ahFund: { signal, side, strength: side ? 2 : 0, conflict: signal === 'conflict', soft: signal === 'soft' },
      note: '', synthesis: ''
    }], plan: [], betPlan: { rows: [] },
    slot8: Object.fromEntries(['early', 'night', 'late'].map(s => [s, { asian: { legs: [] }, beidan: { legs: [], cost: 0 } }])),
    asianPool: { legs: [] }, score3: null,
    beidan310: null, dream7: null
  };
  fs.writeFileSync(fixture, 'module.exports = ' + JSON.stringify([day]) + ';\n', 'utf8');
  return spawnSync(process.execPath, [path.join(root, 'tools', 'check_daily.js'), '2026-11-23'], {
    env: { ...process.env, PRED_FILE: fixture }, encoding: 'utf8'
  });
}
test('none 无多数票时方向自由, 不退回澳彩低水', () => {
  const r = run('none', null, '客胜');
  assert.strictEqual(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});
test('strong 逆多数资金仍拦截', () => {
  const r = run('strong', '主', '客胜');
  assert.strictEqual(r.status, 1);
  assert.match(r.stdout + r.stderr, /方向 客胜 与三公司互证资金侧/);
});
test('soft 逆资金仍拦截', () => {
  const r = run('soft', '主', '客胜');
  assert.strictEqual(r.status, 1);
  assert.match(r.stdout + r.stderr, /方向 客胜 与三公司互证资金侧/);
});
test('conflict 未弃选仍拦截', () => {
  const r = run('conflict', '客', '主胜');
  assert.strictEqual(r.status, 1);
  assert.match(r.stdout + r.stderr, /必须弃选/);
});
test.after(() => { try { fs.unlinkSync(fixture); } catch (_) {} });
