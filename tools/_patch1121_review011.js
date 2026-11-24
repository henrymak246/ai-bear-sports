/* tools/_patch1121_review011.js — 11-21 复盘追加: 011 柏林联 3/1 专项归因(幂等)
   背景: 用户指出「柏林联我都单独问你了, 足彩还是推 3/1」——19:2x 重点复核时确实给了维持 3/1, 结果 1-5。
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

const PARA = '★**专项归因(011 柏林联合 1-5 RB莱比锡, 用户追问)**: 19:2x 重点复核时我自己已写明「莱比锡 27 球、客胜 1.28 隐含 78%、柏林联 9 轮仅 7 球倒数第二攻击力」, 并把它标成「本票最险一腿」, 却仍按「资金站柏林联受让(受一/球半主 1.82 低水)+主场 3 场不败 2 零封+德国杯 0-5 后主场止跌」维持 **3/1** —— **识别了风险却没有执行降级, 是纪律执行失败, 不是运气**。更根本的口径错误: **fundSide 低水只代表「受让方便宜」, 不等于弱队不败**; 柏林联受让 1.25 的低水本质是「钱买莱比锡赢 1 球左右」, 该用亚盘 柏林联+1.25 表达, 不该换算成胜平负 3/1。另外「德国杯 0-5 后止跌」是叙事不是证据, 反而说明防线已崩。**新规: 实力差 ≥2 档(积分/攻击力) + 弱队主场 + soft(降盘+主低水) ⇒ 方向层弃选、足彩取强队侧或 1/0, 禁止摆 3/1**; 重点场的「最险一腿」标注必须伴随动作(降级或改侧), 只标注不动=无效风控。';
if (!String(d.review).includes('专项归因(011')) setIf(d, 'review', String(d.review) + PARA);

const tag = '11-21 复盘追加 011 归因';
const txt = '用户追问「柏林联都单独问了还推 3/1」⇒ 复盘归因: 19:2x 我已识别莱比锡实力差(客胜 1.28 隐含 78%、柏林联 9 轮 7 球)并标注「最险一腿」, 却仍按资金低水+主场不败维持 3/1, 结果 1-5。**错误两层**: ①识别风险不执行降级=纪律执行失败; ②fundSide 低水≠弱队不败, 受让低水该用亚盘 柏林联+1.25 表达, 不该换算成胜平负 3/1。**新规=实力差≥2 档+弱队主场+soft 主低水 ⇒ 方向弃选、足彩取强队侧或 1/0, 禁止摆 3/1; 重点场「最险腿」标注必须伴随降级动作**。';
const ui = (d.updates || []).findIndex(u => u.tag === tag);
if (ui >= 0) { if (JSON.stringify(d.updates[ui].text) !== JSON.stringify(txt)) { d.updates[ui].text = txt; touched++; } }
else { (d.updates = d.updates || []).push({ tag, text: txt }); touched++; }

if (process.env.DRY === '1') { console.log('DRY ok: review 长度', String(d.review).length, '| updates', d.updates.length, '| touched', touched); process.exit(0); }
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n');
console.log('✓ 011 归因追加, review 长度 ' + String(d.review).length + ' | touched ' + touched);
