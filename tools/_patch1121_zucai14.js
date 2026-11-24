/* tools/_patch1121_zucai14.js — 11-21 19:2x 临场重点复核(011/014) + 足彩第 14 腿 1/0→3/1(幂等)
   动因: 用户要求重点分析足彩第 11(柏林联合 vs RB莱比锡)、第 14(塞维利亚 vs 贝蒂斯)两场并起卦。
   新证据: ① 贝尔纳尔停赛 4 场覆盖本场(腾讯/西班牙足协 10-21 公告 + 虎扑 11-21 名单确认), 此前"两源冲突"已定;
          ② 塞维利亚本季主场仅马竞与巴萨取胜过(懂球帝 11-19); ③ 贝蒂斯客场 6 场仅进 8 球 + 本季客场落后最终输球率 100%
          (中国足彩网 11-22); ④ 库乔已恢复训练预计进名单(此前记"大概率缺", 更正)。
   玄学: 戌时起卦 年支午7+十月10+十三13=30→坎为上卦; +戌11=41→乾为下卦; 41 mod 6=5 九五动
        → 水天需九五「需于酒食, 贞吉」, 互卦火泽睽, 变卦地天泰 = 守方得意、平局权重上升、分歧场。
   处置: 足彩第 14 腿 1/0 → 3/1(主不败, 与资金侧一致); 第 11 腿 3/1 维持(资金站柏林联受让+主场 3 场不败 2 零封)。
        注数不变(6 双 8 单=64 注 128 元), 任九第 9 拖同步改 3/1(仍 3 双 8 注 16 元)。
   DRY=1 只校验打印。 */
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-21');
if (!d) throw new Error('无 2026-11-21');
let touched = 0;
const setIf = (o, k, v) => { if (o && JSON.stringify(o[k]) !== JSON.stringify(v)) { o[k] = v; touched++; } };

/* ① 足彩第 14 腿(塞维利亚 vs 贝蒂斯) 1/0 → 3/1 */
const leg14 = d.zucai310.legs[13];
if (!/塞维利亚/.test(leg14.match)) throw new Error('第 14 腿不是塞维利亚场: ' + leg14.match);
setIf(leg14, 'pick', '3/1');
setIf(leg14, 'note', '主不败(19:2x 临场改判)。新证据: 贝尔纳尔停赛 4 场确认覆盖本场(贝蒂斯中场屏障缺)+塞维利亚本季主场仅马竞与巴萨取胜过+贝蒂斯客场 6 场仅进 8 球且本季客场落后最终输球率 100%+资金侧澳彩受平/半主水 1.80 低=钱站主队; 反证=贝蒂斯近 8 次德比仅 1 负+上季客场赢过皮斯胡安+近 3 轮不败, 故留 1。玄学需卦九五「需于酒食」=守方得利。');

/* ② 任九第 9 拖同步 */
const tuo = d.zucai310.rensuan9.tuo;
const i9 = tuo.findIndex(t => /塞维利亚/.test(t));
if (i9 < 0) throw new Error('任九拖里没有塞维利亚');
setIf(tuo, i9, '塞维利亚 3/1');

/* ③ plan 🌍 文案补两场重点结论 */
const card = (d.plan || []).find(p => /胜负彩/.test(p.name));
if (card) {
  const add = ' ★19:2x 重点复核(用户要求): 第 11 腿 柏林联合 vs RB莱比锡 **维持 3/1**——资金站柏林联受让一球/球半(主 1.82 低水)+主场 3 场不败 2 零封+德国杯 0-5 后主场止跌动机+莱比锡近 6 次做客柏林联 4 次被零封, 但莱比锡全季 0 平+客胜 1.28 隐含 78%, 是本票最险一腿; 第 14 腿 塞维利亚 vs 贝蒂斯 **1/0 改 3/1**——贝尔纳尔停赛确认+塞维利亚本季主场仅马竞/巴萨取胜+贝蒂斯客场落后即输 100%, 与资金侧一致; 卦=水天需九五「需于酒食」, 互卦睽(分歧)变泰(趋和), 两场均指守方不败、平局权重升。';
  if (!String(card.text).includes('19:2x 重点复核')) setIf(card, 'text', String(card.text) + add);
}

/* ④ day.updates 登记(幂等) */
const tag = '11-21 19:2x 临场重点复核(011/014+起卦)';
if (!(d.updates || []).some(u => u.tag === tag)) {
  (d.updates = d.updates || []).push({
    tag,
    text: '① **011 柏林联合 vs RB莱比锡(足彩第 11 腿)维持 3/1**: 资金站柏林联受让(受一/球半主 1.82 低水, soft)+柏林联主场 3 场不败 2 零封+德国杯 0-5 惨败科隆后主场止跌动机+莱比锡近 6 次做客柏林联 4 次被零封+莱比锡全季 0 平而柏林联 4 平; 反证=莱比锡 27 球/客胜 1.28 隐含 78%, 柏林联 7 球倒数第二攻击力, 故只双选不单选。② **014 塞维利亚 vs 贝蒂斯(足彩第 14 腿)1/0 → 3/1**: 贝尔纳尔停赛 4 场确认覆盖本场(此前两源冲突已定)+塞维利亚本季主场仅马竞与巴萨取胜过+贝蒂斯客场 6 场仅 8 球且客场落后最终输球率 100%+库乔已恢复训练(此前记大概率缺, 更正)+资金站主队; 反证=贝蒂斯近 8 次德比仅 1 负/上季客场赢过/近 3 轮不败。③ 注数不变: 足彩 6 双 8 单=64 注 128 元, 任九 3 双 8 注 16 元, 💰228 不变。④ 玄学(戌时起卦): 年支午 7+十月 10+十三 13=30→坎上卦; +戌 11=41→乾下卦; 41 mod 6=5 九五动 → **水天需**九五「需于酒食, 贞吉」, 互卦**火泽睽**(三方分歧)变**地天泰**(趋和) = 守方/主方不败、平局权重上升, 与两场判断同侧; 纪律上玄学只作仓位结构闸门, 本次不改仓位。'
  });
  touched++;
}

/* ⑤ 自检 */
const dbl = d.zucai310.legs.filter(l => l.pick.includes('/')).length;
if (dbl !== 6) throw new Error('双选数应 6, 实 ' + dbl);
if (d.zucai310.legs[10].pick !== '3/1') throw new Error('第 11 腿应 3/1');
if (d.zucai310.legs[13].pick !== '3/1') throw new Error('第 14 腿应 3/1');
const rsDbl = d.zucai310.rensuan9.tuo.filter(t => t.includes('/')).length;
if (rsDbl !== 3) throw new Error('任九双选应 3, 实 ' + rsDbl);

if (process.env.DRY === '1') {
  console.log('DRY ok: 足彩双选', dbl, '/64 注 | 第11腿', d.zucai310.legs[10].pick, '| 第14腿', d.zucai310.legs[13].pick, '| 任九双选', rsDbl, '/8 注 | touched', touched);
  process.exit(0);
}
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n');
console.log('✓ 落地 touched=' + touched + ' | 第14腿=' + d.zucai310.legs[13].pick + ' | 足彩 6 双=64 注 | 任九 8 注 | 💰228 不变');
