/* tools/_patch1118_kj26165b.js — 足彩 26165 奖金明细补回填(幂等, 2026-11-18)
   奖金明细(2026-11-18 开奖, 双源互证=中彩网官方开奖表 + 懂球帝报道):
   一等奖 899 注×8,190 元 / 二等奖 14,540 注×217 元 / 任选九 72,091 注×117 元;
   销量 14 场 16,435,522 元 / 任九 13,227,558 元。
   写入: zucai310.note 的「奖金明细官方公告未出待补」句替换为正式奖金明细(幂等)。 */
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d16 = days.find(x => x.date === '2026-11-16');
if (!d16 || !d16.zucai310) { console.error('无 11-16 zucai310'); process.exit(1); }
const z = d16.zucai310;

const OLD = '奖金明细官方公告未出待补';
const NEW = '奖金明细: 一等奖 899 注×8190 元, 二等奖 14540 注×217 元, 任九 72091 注×117 元(销量 14 场 1643.6 万/任九 1322.8 万, 源=中彩网官方开奖表与懂球帝双源互证)';

let touched = 0;
if ((z.note || '').includes('奖金明细: 一等奖 899')) {
  console.log('✓ 已是最终态, 无变更'); process.exit(0);
}
if (!(z.note || '').includes(OLD)) {
  // 兜底: 旧占位句不在(已被改写)则直接追加
  z.note = (z.note || '') + '【奖金明细】一等奖 899 注×8190 元, 二等奖 14540 注×217 元, 任九 72091 注×117 元(销量 14 场 1643.6 万/任九 1322.8 万, 源=中彩网官方开奖表与懂球帝双源互证, 2026-11-18 补)。';
  touched++;
} else {
  z.note = z.note.replace(OLD, NEW);
  touched++;
}
if (!touched) { console.log('✓ 已是最终态, 无变更'); process.exit(0); }
const header = '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\n';
fs.writeFileSync(file, header + 'const PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n', 'utf8');
console.log('✓ 26165 奖金明细落地, touched=' + touched);
