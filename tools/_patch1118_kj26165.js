/* tools/_patch1118_kj26165.js — 足彩 26165 官方开奖回填+对阵勘误(幂等, 2026-11-18)
   官方开奖号 1 3 3 3 3 3 0 3 3 0 1 3 1 0(2026-11-18, 源=中国足彩网 zgzcw):
   与官方对阵(500.com 现售页实证)逐位互证——1 中国 2-2 平/2 法罗 1-0/3 爱沙尼亚 2-1/4 冰岛 3-0/5 德国 5-0/
   6 希腊 1-0/7 北马其顿 0-3/8 瑞士 4-0/9 波黑 2-1/10 丹麦 2-3/11 匈牙利 1-1/12 爱尔兰 3-0/13 波兰 1-1/14 威尔士 2-3 ✓
   ★对阵勘误: 官方 14 场含「中国 vs 巴林」(腿1)而无「哈萨克 vs 斯洛伐克」; 本票 11-16 建站时所抓 500.com 对阵
   将哈萨克误列为腿 2、漏列中国——无论按哪种映射票均灭(本票腿判定第 1 腿法罗黑/按官方顺序映射第 2 腿法罗黑),
   账目(11-16 净 -179.5)不变。教训=足彩建站抓对阵后须停售前二次复核(临售换场/漏场)。
   写入: ① zucai310.note 追加【开奖回填+对阵勘误】 ② rensuan9.note 追加。奖金明细官方未出, 待补。 */
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d16 = days.find(x => x.date === '2026-11-16');
if (!d16 || !d16.zucai310) { console.error('无 11-16 zucai310'); process.exit(1); }
const z = d16.zucai310;
let touched = 0;

/* ① 开奖回填(幂等) */
const KJ = '【开奖回填】官方开奖号 1 3 3 3 3 3 0 3 3 0 1 3 1 0(2026-11-18 开奖, 源=中国足彩网): 与官方对阵逐位互证一致(中国 2-2 平/法罗 1-0/爱沙尼亚 2-1/冰岛 3-0/德国 5-0/希腊 1-0/北马其顿 0-3/瑞士 4-0/波黑 2-1/丹麦 2-3/匈牙利 1-1/爱尔兰 3-0/波兰 1-1/威尔士 2-3); 本票 8红6黑 64 注与任九全灭(灭于第 1 腿法罗站资金侧客黑), 奖金明细官方公告未出待补。';
if (!(z.note || '').includes('开奖回填')) { z.note = (z.note || '') + KJ; touched++; }

/* ② 对阵勘误(幂等) */
const CORR = '【对阵勘误】官方 26165 实际对阵腿 1=中国 vs 巴林(友谊赛), 14 场无哈萨克 vs 斯洛伐克; 本票建站时所抓 500.com 对阵将哈萨克误列为腿 2 且漏列中国(两处错位)。无论按哪种映射票均灭(本票判定第 1 腿法罗黑/按官方顺序映射第 2 腿法罗黑), 账目(11-16 净 -179.5)不变。★教训: 足彩建站抓对阵后须停售前二次复核(临售换场/漏场), 今后建票日下午补一次对阵复核进盘路重审流程。';
if (!(z.note || '').includes('对阵勘误')) { z.note = (z.note || '') + CORR; touched++; }

/* ③ 任九注记(幂等) */
const r9 = z.rensuan9;
if (r9 && !(r9.note || '').includes('开奖')) {
  r9.note = (r9.note || '') + ' 开奖: 拖腿 8红4黑(德国 3✓/爱沙尼亚 1/0✗2-1/斯洛文尼亚 0✓/丹麦 3✗2-3/波兰 3✗1-1/葡萄牙 0✓/法罗群岛 1/0✗1-0/冰岛 3✓/希腊 3/1✓1-0), 8 注全灭。';
  touched++;
}
if (!touched) { console.log('✓ 已是最终态, 无变更'); process.exit(0); }
const header = '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\n';
fs.writeFileSync(file, header + 'const PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n', 'utf8');
console.log('✓ 26165 开奖回填+对阵勘误落地, touched=' + touched);
