/* tools/_patch1118_midday.js — 11-18 池午后盘路复核登记(幂等, 2026-11-18 13:45)
   数据: 竞彩官方 SP(_fetch_jc 12:47-12:52 更新) + 出奇 13:42 盘口快照(澳彩即时盘)。
   结论: 003 单选级锚腿双重强化, 全池无反向信号, 不撤腿不降仓。
   写入: day.updates 追加一条【午后盘路复核】(幂等, tag 去重)。 */
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-18');
if (!d) { console.error('无 11-18'); process.exit(1); }
d.updates = d.updates || [];
const TAG = '11-18 午后 盘路复核';
if (d.updates.some(u => u.tag === TAG)) { console.log('✓ 已登记, 无变更'); process.exit(0); }
d.updates.push({
  tag: TAG,
  text: '竞彩SP: 003 科林蒂安主胜 1.75→1.69 大降(客胜 3.65→4.11 升) + 亚盘半球主水 1.83→1.81/客水 1.95→1.97 = 单选级锚腿竞彩亚盘双重强化✓; 001 桑托斯客胜 1.92→1.85 续降, 与客侧 strong 资金同向; 004 格雷米奥微动(平 3.28→3.20, 主 2.13→2.14); 002 弗拉门戈大小球 3.25→3 降盘(大小已弃选无影响); 020 雷莫 conflict 维持弃选。全池无反向信号, 不撤腿不降仓, 💰64 不变; 混选按现 SP ≈1.69×2.78≈4.7 倍。'
});
const header = '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\n';
fs.writeFileSync(file, header + 'const PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n', 'utf8');
console.log('✓ 午后盘路复核已登记');
