/* 锁票腿 exemption: 前腿开赛后整票锁定, 后腿资金反转改弃选不应被门禁误判为可自由改票 */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const root = path.join(__dirname, '..');
const days = require(path.join(root, 'data', 'predictions.js'));
const fixture = path.join(root, 'tmp', 'check_daily_locked_' + process.pid + '.js');
function run(locked) {
  const copy = JSON.parse(JSON.stringify(days));
  const d = copy.find(x => x.date === '2026-11-22');
  const leg = d.beidan310.legs.find(l => /萨普斯堡/.test(l.match));
  assert(leg, 'fixture 必须含萨普斯堡北单腿');
  if (locked) leg.locked = true; else delete leg.locked;
  fs.writeFileSync(fixture, 'module.exports = ' + JSON.stringify(copy) + ';\n', 'utf8');
  const r = spawnSync(process.execPath, [path.join(root, 'tools', 'check_daily.js'), '2026-11-22'], { env: { ...process.env, PRED_FILE: fixture }, encoding: 'utf8' });
  return r;
}
test('未标锁定的逆资金弃选腿仍被拦截', () => {
  const r = run(false);
  assert.strictEqual(r.status, 1);
  assert.match(r.stdout + r.stderr, /未站资金侧/);
});
test('locked=true 的整票锁定腿允许保留并登记风险', () => {
  const r = run(true);
  assert.strictEqual(r.status, 0, (r.stdout || '') + (r.stderr || ''));
});
test.after(() => { try { fs.unlinkSync(fixture); } catch (_) {} });
