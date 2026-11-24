/* tools/_patch1121_bd8.js — 11-21 夜场北单 9 关(最终: 5 单 4 双 = 16 注 32 元; 幂等)
   用户: 8 关 → 少双选(4 单 4 双) → 再加 1 场 ⇒ **9 关 5 单 4 双**, 加的是让 0 的单选(成本不变)。
   5 单(全部让 0 场, 门禁: 让球场禁单选):
     186 塞维利亚 3(有情报+22:26 资金 strong 主 2) / 191 乌德勒支 3(让 0 场最低主赔 1.91)
     / 194 恩波利场 0(比萨客 1.87) / 205 朗斯 3(法甲主场 2.02) / 192 邓迪场 0(哈茨客 2.03, 苏超强弱分明)
   4 双: 179 帕尔马+2 3/1 / 204 那不勒斯-1 3/1 / 185 纽卡+1 1/0 / 187 沙尔克+1 1/0
   ★诚实: 191/192/194/205 四场不在竞彩池、无深度情报, 单选依据=北单 SP 低赔侧+联赛位置, 属盘口单选。
   DRY=1 只校验打印。 */
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-21');
if (!d) throw new Error('无 2026-11-21');
const BD = JSON.parse(fs.readFileSync(path.join(__dirname, 'bd500_1121.json'), 'utf8').replace(/^[^\[]*/, ''));
let touched = 0;
const setIf = (o, k, v) => { if (o && JSON.stringify(o[k]) !== JSON.stringify(v)) { o[k] = v; touched++; } };

const NINE = [
  ['186', '3', '塞维利亚 让0 → **3**(单选): 贝尔纳尔停赛+本季主场仅马竞/巴萨赢过+贝蒂斯客场 6 场 8 球且落后即输 100%+22:26 资金 strong 主 2; 反证=贝蒂斯近 8 次德比仅 1 负。'],
  ['191', '3', '乌德勒支 让0 → **3**(单选, 让 0 场最低主赔 1.91): 荷甲主场对坎布尔(保级区), 纯盘口单选, 无深度情报。'],
  ['194', '0', '恩波利场 让0 → **0**(单选, 1.87 全场让 0 最低=比萨客胜): 意乙比萨排名状态高于恩波利, 纯盘口单选。'],
  ['205', '3', '朗斯 让0 → **3**(单选, 2.02): 法甲主场对图卢兹, 朗斯主场常年强势, 纯盘口单选。'],
  ['192', '0', '邓迪FC 让0 → **0**(单选, 哈茨客 2.03): 苏超哈茨常年争三 vs 邓迪中下游, 纯盘口单选。'],
  ['179', '3/1', '帕尔马 让+2 → **3/1**: 受让两球, 罗马赢 0-3 球全中, 只有赢 4+ 才黑, 最宽一腿。'],
  ['204', '3/1', '那不勒斯 让-1 → **3/1**: 3=赢 2+/1=赢 1(让平), 覆盖那不勒斯主场赢球。'],
  ['185', '1/0', '纽卡 让+1 → **1/0**: 覆盖阿森纳不败(赢 1 让平/赢 2+ 让客胜)。'],
  ['187', '1/0', '沙尔克 让+1 → **1/0**: 覆盖斯图加特赢; 反证=斯图缺斯蒂勒+双停赛。'],
];
const legs = NINE.map(([num, pick, note]) => {
  const b = BD.find(x => x.num === num);
  if (!b) throw new Error('北单无 ' + num);
  return { bdNum: num, match: b.home + ' vs ' + b.away, league: b.league, pick, odds: b.sp.join('/'), handicap: b.handicap, note, result: null, finalScore: null };
});
const dbl = legs.filter(l => l.pick.includes('/')).length;
const single = legs.length - dbl;
const stakes = Math.pow(2, dbl);
const cost = stakes * 2;
if (legs.length !== 9 || single !== 5 || dbl !== 4 || stakes !== 16 || cost !== 32) throw new Error('结构异常 ' + [legs.length, single, dbl, stakes, cost].join('/'));
for (const l of legs) if (!l.pick.includes('/') && Number(l.handicap) !== 0) throw new Error('让球场单选违规: ' + l.bdNum);

setIf(d.slot8.night, 'beidan', { issue: '26117', legs, stakes, unit: 2, cost, result: null });
setIf(d.slot8.night, 'review', String(d.slot8.night.review).split('★夜场北单')[0] +
  '★夜场北单 9 关(16 注 32 元): **5 单 4 双**——单选只能取自让 0 场(门禁: 让球场禁单选)=186 塞维利亚 3/191 乌德勒支 3/194 恩波利场 0/205 朗斯 3/192 邓迪场 0; 双选=179 帕尔马+2 3/1、204 那不勒斯-1 3/1、185 纽卡+1 1/0、187 沙尔克+1 1/0。191/192/194/205 四场不在竞彩池、无深度情报, 属盘口单选。');

/* betPlan */
const rows = d.betPlan.rows;
for (let i = rows.length - 1; i >= 0; i--) if (/^北单 \d 关$/.test(rows[i].name)) rows.splice(i, 1);
rows.push({
  rank: rows.length + 1, tier: '北单夜场', name: '北单 9 关',
  detail: '5 单: 186 塞维利亚0(3) / 191 乌德勒支0(3) / 194 恩波利场0(0) / 205 朗斯0(3) / 192 邓迪场0(0) | 4 双: 179 帕尔马+2(3/1) / 204 那不勒斯-1(3/1) / 185 纽卡+1(1/0) / 187 沙尔克+1(1/0)',
  stake: cost, odds: stakes + '注', payout: '以开奖 SP 为准', result: null
});
setIf(d.betPlan, 'total', 220);
setIf(d.bank, 'stake', 220);
const sum = rows.reduce((n, r) => n + Number(r.stake || 0), 0);
if (sum !== 220) throw new Error('行合计应 220, 实 ' + sum);

const c6 = (d.plan || []).find(p => /北单310/.test(p.name));
if (c6) {
  setIf(c6, 'pct', '26117 期 3关24元 + 夜场9关32元');
  setIf(c6, 'text', String(c6.text).split('★**夜场北单')[0] +
    '★**夜场北单 9 关(5 单 4 双 16 注 32 元)**: 单选只能取自让 0 场(让球场禁单选)=186 塞维利亚 3/191 乌德勒支 3(1.91)/194 恩波利场 0(比萨 1.87)/205 朗斯 3(2.02)/192 邓迪场 0(哈茨 2.03); 双选=179 帕尔马+2 3/1、204 那不勒斯-1 3/1、185 纽卡+1 1/0、187 沙尔克+1 1/0。⚠️191/192/194/205 四场无深度情报, 属纯盘口单选; 5 单一票全中概率低, 成本 32 元。');
}
const c8 = (d.plan || []).find(p => /投注建议/.test(p.name));
if (c8) {
  setIf(c8, 'pct', '方案220元(+夜场北单9关32)');
  setIf(c8, 'text', String(c8.text).split('★**追加夜场北单')[0] +
    '★**追加夜场北单 9 关 32 元**(5 单 4 双 16 注): 单=186 塞维利亚0 **3** / 191 乌德勒支0 **3** / 194 恩波利场0 **0** / 205 朗斯0 **3** / 192 邓迪场0 **0**; 双=179 帕尔马+2 3/1 / 204 那不勒斯-1 3/1 / 185 纽卡+1 1/0 / 187 沙尔克+1 1/0。💰188→**220**。');
}

const tag = '11-21 22:5x 追加夜场北单 9 关';
const txt = '用户先要 8 关→少双选(4 单 4 双)→再加 1 场 ⇒ 最终 **9 关 5 单 4 双 = 16 注 32 元**(加的是让 0 单选, 成本不变)。5 单全取自让 0 场(门禁: 北单让球场禁单选): 186 塞维利亚 **3**、191 乌德勒支 **3**(1.91)、194 恩波利场 **0**(比萨 1.87)、205 朗斯 **3**(2.02)、192 邓迪场 **0**(哈茨 2.03); 4 双: 179 帕尔马+2 3/1、204 那不勒斯-1 3/1、185 纽卡+1 1/0、187 沙尔克+1 1/0。★诚实: 191/192/194/205 不在竞彩池、无深度情报, 纯盘口单选, 5 单结构全中概率低。💰188→220。';
const ui = (d.updates || []).findIndex(u => /追加夜场北单|夜场北单票/.test(u.tag));
if (ui >= 0) { d.updates[ui].tag = tag; if (JSON.stringify(d.updates[ui].text) !== JSON.stringify(txt)) { d.updates[ui].text = txt; touched++; } }
else { (d.updates = d.updates || []).push({ tag, text: txt }); touched++; }

if (process.env.DRY === '1') {
  console.log('DRY ok: ' + legs.length + ' 关 | 单 ' + single + ' 双 ' + dbl + ' | 注 ' + stakes + ' | 成本 ' + cost + ' | 行合计 ' + sum + ' | bank ' + d.bank.stake + ' | touched ' + touched);
  process.exit(0);
}
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n');
console.log('✓ 夜场北单 9 关(5 单 4 双)落地: ' + stakes + ' 注 ' + cost + ' 元 | 行合计 ' + sum + ' | 💰' + d.bank.stake);
legs.forEach(l => console.log('  ' + l.bdNum + ' ' + l.match + ' 让' + l.handicap + ' → ' + l.pick));
