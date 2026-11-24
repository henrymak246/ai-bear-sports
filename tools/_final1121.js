/* tools/_final1121.js — 11-21 终审收口: 022 摩纳哥 1-1 欧塞尔(幂等) */
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-21');
if (!d) throw new Error('无 2026-11-21');
const m = d.matches.find(x => x.id === '周六022');
if (!m || m.finalScore !== '1-1') throw new Error('022 赛果应为 1-1');
let touched = 0;
const setIf = (o, k, v) => { if (JSON.stringify(o[k]) !== JSON.stringify(v)) { o[k] = v; touched++; } };
for (const l of d.asianPool.legs) {
  if (/摩纳哥/.test(l.match)) { setIf(l, 'finalScore', '1-1'); setIf(l, 'result', 'miss'); }
}
let review = String(d.review || '');
review = review.replace('【11-21 终审】19 场已赛 18 场(022 摩纳哥 03:45 场未完, 当前 0-1 欧塞尔, 赛果稍后补)。', '【11-21 终审】19 场全部完赛。');
review = review.replace('弃选 11 场已赛解剖:', '弃选 12 场解剖:');
review = review.replace('**代价 5 场**(012 伯恩茅斯 2-0 主胜/014 维拉 0-0/019 纽卡 2-2/020 沙尔克 0-0/021 塞维利亚 1-1——四场平局若按双选都会红)。', '**代价 6 场**(012 伯恩茅斯 2-0 主胜/014 维拉 0-0/019 纽卡 2-2/020 沙尔克 0-0/021 塞维利亚 1-1/022 摩纳哥 1-1——后五场平局若按双选都会红)。');
review = review.replace('亚盘腿池 18 腿 10赢 2走水 1赢半 5输(022 待赛)。', '亚盘腿池 19 腿 10赢 2走水 1赢半 6输(022 摩纳哥-1.25 输)。');
if (!review.includes('022 最终补判')) review += '★**022 最终补判**: 摩纳哥 1-1 欧塞尔，弃选方向躲过主胜黑，但若按初版主不败双选会红，计弃选代价；亚盘摩纳哥-1.25 输。19 场赛果至此全部落库。';
setIf(d, 'review', review);
const tag = '11-22 终审收口 022';
const text = '022 摩纳哥 1-1 欧塞尔已回填：弃选代价+1（初版主不败双选本可红），亚盘摩纳哥-1.25 判输。11-21 池 19/19 场全部完赛；终值方向 4红3黑、双选 5红2黑、弃选 12 场正确 6/代价 6、腿池 10赢2走1赢半6输，💰220 回 20 净 -200。';
const i = (d.updates || []).findIndex(u => u.tag === tag);
if (i >= 0) setIf(d.updates[i], 'text', text); else { (d.updates = d.updates || []).push({ tag, text }); touched++; }
if (process.env.DRY === '1') { console.log('DRY ok', { touched, pending: d.matches.filter(x => !x.finalScore).length, stake: d.bank.stake, net: d.bank.net }); process.exit(0); }
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n', 'utf8');
console.log('✓ 11-21 终审收口 touched=' + touched);
