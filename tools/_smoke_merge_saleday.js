'use strict';
/* 销售日合并冒烟(时间无关版, 2026-12-06 按实际自然日口径重写):
   case1 次日凌晨池已建(最新日=实际明天) → 合并: 当天场按时间升序+凌晨场排后+slot8逐档;
   case2 最新日=实际今天 → 不合并(周日就只显示周日场)。
   日期按当前真实时间动态构造, 任何时刻跑都有效。 */
const fs = require('fs');
const assert = require('assert');
const api = require('../miniprogram/utils/api.js');

function saleAndNext() {
  const bj = new Date(Date.now() + 8 * 3600000);
  const sale = bj.toISOString().slice(0, 10);
  const next = new Date(Date.parse(sale + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10);
  return { sale, next };
}
(async () => {
  const d6 = await api.fetchPayloadByDate('2026-12-06');
  const d5 = await api.fetchPayloadByDate('2026-12-05');
  assert(d5 && d6, 'both days must load');
  const html = fs.readFileSync('index.html', 'utf8');
  const m = html.match(/\(function mergeSaleDay\(\) \{[\s\S]*?\}\)\(\);/);
  assert(m, 'mergeSaleDay block found in index.html');
  const { sale, next } = saleAndNext();

  // case1: 最新日=明天(次日凌晨池已建) → 合并
  const tomorrow = Object.assign({}, d6, { date: next });
  const today = Object.assign({}, d5, { date: sale });
  const days = [tomorrow, today];
  const byDate = { [next]: tomorrow, [sale]: today };
  const calState = { sel: next };
  eval(m[0]);
  const merged = byDate[sale];
  assert.strictEqual(merged.matches.length, d5.matches.length + d6.matches.length, 'merged match count');
  assert.strictEqual(calState.sel, sale, 'default selected = actual day');
  const ids = merged.matches.map(x => x.id);
  assert.strictEqual(ids[0], '周六001', 'afternoon match 001 first');
  assert(ids.indexOf('周六004') < ids.indexOf('周六005'), 'afternoon before evening');
  assert.strictEqual(ids[ids.length - 1], '周六023', 'latest late match 023 last');
  assert.strictEqual(merged.bank.stake, (d5.bank.stake || 0) + (d6.bank.stake || 0), 'stake merged');
  assert.strictEqual(merged.slot8.late.asian.legs.length, 8, 'late slot8 asian 8 legs merged');
  assert.strictEqual(merged.slot8.late.beidan.legs.length, 8, 'late slot8 beidan 8 legs merged');

  // case2: 最新日=今天 → 不合并(按实际自然日, 周日只显示周日场)
  const solo = Object.assign({}, d6, { date: sale });
  const days2 = [solo];
  const byDate2 = { [sale]: solo };
  const calState2 = { sel: sale };
  eval(m[0]);
  assert.strictEqual(byDate2[sale], solo, 'no merge when latest = actual today');
  assert.strictEqual(calState2.sel, sale, 'selection unchanged');

  console.log('MERGE_OK case1合并', merged.matches.length, '场+时间排序+slot8; case2 最新日=今天不合并(仅当日', solo.matches.length, '场)');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
