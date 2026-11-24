/* tools/_build1118.js — 2026-11-18 周三池(5 场; 幂等)
   池面: 竞彩周三001-004 全巴甲末轮阶段(明晨 06:30-08:30 开球)+北单 26116 期补 1 场(020 雷莫 vs 沙佩科恩斯, 巴西乙)。
   ★极薄日: 窗口内无晚场, 北单候选仅 5 场(下限 15 放开), 两池同时薄=迷你池。
   数据: 竞彩 jc_had/hhad/ttg/crs_1118 + 北单 bd500_1118 + 出奇 11:14 快照(_ah_1118.json)+三公司互证 _ahfund_1118.json。
   五式: 丙申日(丙火坐申金偏财, 干克支=主温和; 丙干四化 天同禄/天机权/文昌科/**廉贞化忌**=纪律事件预警[红牌/点球/VAR], 9-29 丙午日同忌先例);
        六爻(梅花: 年支午7+十月10+初十10=27)火雷噬嗑(九四动「噬干胏得金矢, 利艰贞吉」)→山雷颐(排除障碍, 自求口实)。
   ★V4.12 互证: strong 3/3=003 科林蒂安主(半球低水)/004 巴伊亚客(平/半低水)/001 桑托斯客(365 平手→受平/半降盘=静态定价降权);
     none=002 弗拉门戈(超深 1.11, 盘口升但水位均势); conflict=北单020 雷莫(升盘+受让低水 3/3=诱下弃选级)。
   积分榜(ESPN 实证, 34 轮): 弗拉门戈 76 榜首/巴竞技 54(5)/巴伊亚 53(6)/桑托斯 47(9)/博塔弗戈 42(12)/科里蒂巴 42(13)/
     **科林蒂安 37(17)与格雷米奥 37(18)=双双保级生死战**。
   定案: 0 胆(弗拉门戈 1.11 超区间/科林蒂安 1.75 超 1.50 上限)+1 单选级 003 科林蒂安 1.75★2(strong 主 3/3+保级生死战主场+博塔弗戈无欲)
        ——★竞彩单关全 0, 单选只进混选不出单关产品(V4.9); 弃选 1 场(020); 大小弃(全线 >2.5 或平水, 无双证)。
   💰64 极薄日。用法: node tools/_build1118.js
*/
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const bd = JSON.parse(fs.readFileSync(path.join(__dirname, 'bd500_1118.json'), 'utf8').replace(/^[^\[]*/, ''));
const bdByNum = Object.fromEntries(bd.map(b => [b.num, b]));
const had = require('./jc_had_1118.json');
const hhad = require('./jc_hhad_1118.json');
const crs = require('./jc_crs_1118.json');
const AHFUND = require('./_ahfund_1118.json');

const DATE = '2026-11-18';
if (days.some(d => d.date === DATE)) { days.splice(days.findIndex(d => d.date === DATE), 1); console.log('重建 ' + DATE + '（已移除旧版）'); }

const hadArr = had.matchList || had, hhadArr = hhad.matchList || hhad, crsArr = crs.matchList || crs;
const hadOf = num => { const x = hadArr.find(y => y.num === num); return x ? [Number(x.sp.h), Number(x.sp.d), Number(x.sp.a)] : null; };
const hhadOf = num => { const x = hhadArr.find(y => y.num === num); return x ? [Number(x.sp.h), Number(x.sp.d), Number(x.sp.a)] : null; };
const goalLineOf = num => { const x = hhadArr.find(y => y.num === num); return x ? Number(x.sp.goalLine) : null; };
const crsOf = (num, sc) => { const x = crsArr.find(y => y.num === num); const v = x && x.sp && x.sp[sc]; return v == null ? null : Number(v); };
const bdSp = num => { const b = bdByNum[num]; return b ? b.sp.map(Number) : null; };
const bdHcp = num => { const b = bdByNum[num]; return b ? Number(b.handicap) : 0; };

/* 出奇澳彩即时盘(11:14 快照) */
const AH = {
  '周三001': { g: '-0.25', name: '受平/半', home: '1.99', away: '1.79' },
  '周三002': { g: '1.75', name: '球半/两球', home: '1.87', away: '1.91' },
  '周三003': { g: '0.5', name: '半球', home: '1.83', away: '1.95' },
  '周三004': { g: '0.25', name: '平/半', home: '1.95', away: '1.83' },
  '北单020': { g: '1', name: '一球', home: '1.96', away: '1.82' }
};
const OU = {
  '周三001': { goals: '2.75', over: '1.83', under: '1.89' },
  '周三002': { goals: '3.25', over: '1.96', under: '1.76' },
  '周三003': { goals: '2.5', over: '1.85', under: '1.87' },
  '周三004': { goals: '2.75', over: '1.85', under: '1.87' },
  '北单020': { goals: '3', over: '1.90', under: '1.82' }
};

const M = [
  { id: '周三001', bdNum: '019', lg: '巴甲', time: '06:30', home: '科里蒂巴', away: '桑托斯', d: '客胜', tag: '双选', c: 1,
    sy: '客不败(V4.8 跟互证资金, 降权)——桑托斯 47 分第 9 冲南美杯席位, 科里蒂巴 42 分第 13 基本安全; 三公司 3/3 低水站桑托斯(strong 客), 但 365 平手→受平/半降盘=静态定价无资金流佐证(11-16 苏格兰同型教训: 降+客低水只配不得逆不配跟, 降 ★1)',
    n: '信息面: 桑托斯内马尔领衔, 科里蒂巴主场库托佩雷拉; 盘口: 受平/半 主1.99/客1.79。' },
  { id: '周三002', bdNum: '021', lg: '巴甲', time: '07:30', home: '弗拉门戈', away: '巴拉纳竞技', d: '主胜', tag: '双选', c: 1,
    sy: '主胜防平——弗拉门戈 76 分榜首争冠关键期, 巴竞技 54 分第 5 争解放者杯席位=双方有战意; 1.11 超深热(胆区间外不做单腿), 盘口球半→球半/两球升盘但水位均势(none 无互证信号), 防赢球不穿/冷平',
    n: '信息面: 马拉卡纳主场, 弗拉门戈 23 胜 7 平 4 负+42 净胜球碾压级; 巴竞技客场虫但摆大巴专业户。' },
  { id: '周三003', bdNum: '023', lg: '巴甲', time: '08:30', home: '科林蒂安', away: '博塔弗戈', d: '主胜', tag: '单选', c: 2,
    sy: '单选级·主胜——**科林蒂安 37 分第 17=主场保级生死战**, 博塔弗戈 42 分第 12 基本安全无欲; 三公司 3/3 半球主低水全同向(strong 主)+战意=全池最干净方向; ★竞彩单关未开售, 经混选表达',
    n: '信息面: 新化学竞技场保级氛围拉满, 科林蒂安近 4 轮 2 胜 2 平抢分势头; 博塔弗戈夺冠后解体, 客场 3 连败。盘口: 半球 主1.83/客1.95。' },
  { id: '周三004', bdNum: '022', lg: '巴甲', time: '08:30', home: '格雷米奥', away: '巴伊亚', d: '客胜', tag: '双选', c: 1,
    sy: '客不败(V4.8 跟互证资金)——格雷米奥 37 分第 18 同样保级生死战 vs 巴伊亚 53 分第 6 争解放者杯=战意对撞; 但三公司 3/3 低水站巴伊亚受让(strong 客, 平/半盘无降盘静态问题), 不逆资金+主场战意降信心',
    n: '信息面: 格雷米奥主场氛围+巴伊亚客场 4 轮不败; 两队同分厮杀, 平/半 主1.95/客1.83。' },
  { id: '北单020', bdNum: '020', lg: '巴西乙', time: '07:00', home: '雷莫', away: '沙佩科恩斯', d: '放弃', tag: '弃选', c: 1,
    sy: '弃选(V4.12 conflict)——雷莫主热, 三公司半/一→一球升盘+受让方沙佩科恩斯低水 3/3=升盘+受让低水=诱下预警',
    n: '信息面: 巴西乙升级区争夺; 盘路矛盾场不碰。' }
];

function mk(m) {
  const isJc = /^周三/.test(m.id);
  return {
    id: m.id, league: m.lg, time: m.time, home: m.home, away: m.away,
    direction: m.d, confidence: m.c,
    sp: isJc ? hadOf(m.id) : null,
    spHandicap: isJc ? goalLineOf(m.id) : bdHcp(m.bdNum),
    hhad: isJc ? hhadOf(m.id) : bdSp(m.bdNum),
    ah: AH[m.id] ? { goals: AH[m.id].g, name: AH[m.id].name, home: AH[m.id].home, away: AH[m.id].away } : { goals: '待补', name: '待补', home: '—', away: '—' },
    ahPick: null, ahConf: null,
    ahFund: AHFUND[m.id] || null,
    ouOdds: OU[m.id] ? { goals: OU[m.id].goals, name: OU[m.id].goals, over: OU[m.id].over, under: OU[m.id].under } : { goals: '', name: '待补', over: '—', under: '—' },
    ouPick: null, ouConf: null,
    score: [], scoreSp: [], ttgSp: null,
    synthesis: m.sy, note: m.n, dirTag: m.tag
  };
}
const matches = M.map(mk);
const byId = Object.fromEntries(matches.map(m => [m.id, m]));

/* ahPick(V4.4 不留空; 站互证资金侧, 降盘静态/深盘场降星) */
const AHP = {
  '周三001': ['桑托斯-0.25', 1], '周三002': ['弗拉门戈-1.75', null],
  '周三003': ['科林蒂安-0.5', 2], '周三004': ['巴伊亚+0.25', 2], '北单020': ['沙佩科恩斯+1', 1]
};
matches.forEach(m => { if (AHP[m.id]) { m.ahPick = AHP[m.id][0]; m.ahConf = AHP[m.id][1]; } });
matches.forEach(m => {
  const a = AH[m.id]; if (!a) return;
  const f = m.ahFund;
  const ftxt = f && f.side ? '三公司互证站' + f.side + '队(' + f.strength + '/3, ' + f.signal + (f.move ? ', 盘路' + f.move : '') + ')' : '无互证信号';
  m.note += '盘口: ' + a.name + ' 主' + a.home + '/客' + a.away + '; ' + ftxt + '。';
});

/* ouPick(002 小 3.25 小低水 ★1, 全线 >2.5 不出大小产品) */
const m2ou = matches.find(m => m.id === '周三002');
m2ou.ouPick = '小3.25'; m2ou.ouConf = 1;

/* 比分 3 场×3(展示) */
const SCORE = [
  { id: '周三003', picks: ['1:0', '2:1', '2:0'] },
  { id: '周三001', picks: ['0:1', '1:2', '1:1'] },
  { id: '周三004', picks: ['1:1', '0:1', '1:2'] }
];
const score3 = {
  result: null,
  legs: SCORE.map(s => ({
    match: s.id + ' ' + byId[s.id].home + ' vs ' + byId[s.id].away,
    pick: s.picks,
    odds: s.picks.map(p => { const v = crsOf(s.id, p); return v == null ? '—' : v.toFixed(2); }),
    result: null, finalScore: null
  })),
  note: '比分只展示不串关: 003 科林蒂安保级档/001 桑托斯跟资金档/004 巴伊亚跟资金档。'
};

/* 混选 2 关(单关全 0, 单选经混选表达; 双腿 SP≥1.5 V4.10) */
const COMBO = [
  { id: '周三003', play: '胜平负', pick: '主胜', odds: hadOf('周三003')[0], reason: '单选级: strong 主 3/3+保级生死战主场, 博塔弗戈无欲。' },
  { id: '周三004', play: '胜平负', pick: '客胜', odds: hadOf('周三004')[2], reason: 'strong 客 3/3 无降盘静态问题, 巴伊亚争解放者杯席位。' }
];
const comboOdds = COMBO.reduce((n, l) => n * l.odds, 1);

/* 北单腿池(按信心排名, 期号=26116) */
const BD_POOL = [
  { num: '023', id: '周三003', pick: '3/1', rank: 1, conf: 2, note: '科林蒂安让 0 主不败: strong 主 3/3+保级生死战, 全池最干净。' },
  { num: '022', id: '周三004', pick: '0/1', rank: 2, conf: 2, note: '格雷米奥场让 0: 巴伊亚不败(strong 客 3/3)。' },
  { num: '019', id: '周三001', pick: '0/1', rank: 3, conf: 1, note: '科里蒂巴场让 0: 桑托斯不败(strong 客 3/3 但 365 降盘=静态定价降 ★1)。' },
  { num: '021', id: '周三002', pick: '3/1', rank: 4, conf: 1, note: '弗拉门戈-2 场 3/1=弗拉门戈赢 2 球起: 超深争冠局, 防赢球不穿。' },
  { num: '020', id: '北单020', pick: '0/1', rank: 5, conf: 1, note: '雷莫场弃选场腿站互证资金侧: 沙佩科恩斯+1(雷莫赢不到 2 球)。' }
];
const beidan310 = {
  issue: '26116', result: null,
  legs: BD_POOL.map(l => ({
    match: l.num + ' ' + byId[l.id].home + ' vs ' + byId[l.id].away,
    bdNum: l.num, pick: l.pick,
    handicap: String(bdHcp(l.num)),
    sp3: bdSp(l.num), rank: l.rank, conf: l.conf, note: l.note, result: null, finalScore: null
  })),
  note: '北单 26116 期腿池(5 腿按信心排名, 实下一票=早场 3 关); 让 0 腿所选 SP 均 ≥1.5(V4.10); 弃选场腿站互证资金侧(V4.12)。'
};

/* 梦想 3 关(展示, 弃选场不进) */
const DREAM = [
  { id: '周三003', pick: '科林蒂安 让球主胜(-1)', odds: String(hhadOf('周三003')[0]), reason: '保级生死战穿盘幻想。' },
  { id: '周三002', pick: '弗拉门戈 让球主胜(-2)', odds: String(hhadOf('周三002')[0]), reason: '榜首碾压局穿盘幻想。' },
  { id: '周三001', pick: '桑托斯 让球客胜(+1)', odds: String(hhadOf('周三001')[2]), reason: '跟资金穿盘幻想。' }
];
const dreamOdds = DREAM.reduce((n, l) => n * (Number(l.odds) || 1), 1);
const dream7 = {
  totalOdds: '约' + dreamOdds.toFixed(1) + '倍', result: null,
  legs: DREAM.map(l => ({ league: byId[l.id].league, match: (byId[l.id].bdNum || '') + ' ' + byId[l.id].home + ' vs ' + byId[l.id].away, pick: l.pick, odds: l.odds, reason: l.reason, result: null, finalScore: null })),
  note: '高赔幻想关展示不投注。'
};

/* 三时段(全部明晨场=早场档 06:00-17:59) */
const mkBd = (legs, unit) => {
  const dbl = legs.filter(l => String(l.pick).includes('/')).length;
  const u = unit == null ? 2 : unit;
  return { issue: '26116', legs, stakes: 2 ** dbl, unit: u, cost: 2 ** dbl * u, result: null };
};
const toBd = legs => legs.map(l => ({
  bdNum: l.num, match: l.num + ' ' + byId[l.id].home + ' vs ' + byId[l.id].away,
  pick: l.pick, handicap: bdHcp(l.num), sp3: bdSp(l.num), note: l.note || '与方向同向', result: null
}));
const earlyBdLegs = [
  { num: '019', id: '周三001', pick: '0/1', note: '跟互证资金(降 ★1)' },
  { num: '022', id: '周三004', pick: '0/1' },
  { num: '023', id: '周三003', pick: '3/1' }
];
const toAsian = legs => legs.map(l => ({
  id: l.id, match: l.id + ' ' + byId[l.id].home + ' vs ' + byId[l.id].away, league: byId[l.id].league,
  pick: l.pick, play: '亚盘', odds: l.odds, reason: l.reason, result: null
}));
const earlyAsianLegs = [
  { id: '周三003', pick: '科林蒂安-0.5', odds: '1.83', reason: 'strong 主 3/3+保级生死战。' },
  { id: '周三004', pick: '巴伊亚+0.25', odds: '1.83', reason: 'strong 客 3/3 全同向。' }
];
const mkAsian = (legs, cost) => {
  const sum = legs.reduce((n, l) => n * Number(l.odds), 1);
  return { legs, cost: cost == null ? 2 : cost, totalOdds: sum.toFixed(1), result: null };
};
const earlyAsianOdds = earlyAsianLegs.reduce((n, l) => n * Number(l.odds), 1);
const slot8 = {
  early: {
    asian: mkAsian(toAsian(earlyAsianLegs), 20),
    beidan: mkBd(toBd(earlyBdLegs), 3),
    review: '早场(06:00-17:59)=全部 5 场明晨开球: 亚盘 2 腿 20 元(科林蒂安-0.5/巴伊亚+0.25) + 北单 3 关 8 注×3=24 元(019/022/023)。'
  },
  night: {
    asian: { legs: [], cost: 0, totalOdds: '0', result: null },
    beidan: { issue: '26116', legs: [], stakes: 0, unit: 2, cost: 0, result: null },
    review: '夜场(18:00-23:59)无场次(极薄日, 全天最早明晨 06:20 开球)。'
  },
  late: {
    asian: { legs: [], cost: 0, totalOdds: '0', result: null },
    beidan: { issue: '26116', legs: [], stakes: 0, unit: 2, cost: 0, result: null },
    review: '深夜(次日00:00-05:59)无场次。'
  }
};

/* asianPool(5 腿按信心) */
const asianPool = {
  note: '亚盘腿池(5 腿按信心排名, 出奇 11:14 三公司; 实下=早场 2 腿 20 元):',
  legs: [
    { rank: 1, conf: 2, play: '亚盘让球', match: '周三003 科林蒂安 vs 博塔弗戈', pick: '科林蒂安-0.5', odds: '1.83', note: 'strong 主 3/3+保级生死战主场, 全池最干净。', result: null },
    { rank: 2, conf: 2, play: '亚盘让球', match: '周三004 格雷米奥 vs 巴伊亚', pick: '巴伊亚+0.25', odds: '1.83', note: 'strong 客 3/3 无降盘静态问题; 格雷米奥保级战意注记。', result: null },
    { rank: 3, conf: 1, play: '亚盘让球', match: '周三001 科里蒂巴 vs 桑托斯', pick: '桑托斯-0.25', odds: '1.79', note: 'strong 客 3/3 但 365 降盘=静态定价无资金流佐证, 降 ★1(苏格兰同型教训)。', result: null },
    { rank: 4, conf: 1, play: '亚盘让球', match: '北单020 雷莫 vs 沙佩科恩斯', pick: '沙佩科恩斯+1', odds: '1.82', note: '弃选场站互证资金侧(conflict=升盘+受让低水诱下)。', result: null },
    { rank: 5, conf: null, play: '亚盘让球', match: '周三002 弗拉门戈 vs 巴拉纳竞技', pick: '弗拉门戈-1.75', odds: '1.87', note: 'none 无互证, 超深穿盘不测, 无星。', result: null }
  ]
};

const plan = [
  { market: 'jc', name: '🎯 胜平负', pct: '1单选级0胆+1场弃选', result: null,
    text: '单选级=003 科林蒂安 1.75★2(strong 主 3/3 半球低水+**37 分第 17 保级生死战主场**+博塔弗戈无欲)——★竞彩 4 场单关全 0, 单选只进混选不出单关产品(V4.9)。零胆: 弗拉门戈 1.11 超胆区间/科林蒂安 1.75 超 1.50 上限。弃选 1 场=北单020 雷莫(conflict 升盘+受让低水 3/3 诱下)。' },
  { market: 'jc', name: '🔵 双选方向', pct: '3双选+1单选+1弃选', result: null,
    text: '双选 3 场: 001 桑托斯客(3/3 但 365 降盘=静态定价降 ★1)/004 巴伊亚客(3/3 无降盘问题)+002 弗拉门戈主(超深防平); 003 科林蒂安单选级。主 2 客 2=50% 过 V4.4 复核。' },
  { market: 'jc', name: '🌏 亚洲让球', pct: '腿池5腿+早场2腿20元', result: null,
    text: '亚盘腿池 5 腿(V4.4 不留空): ★2=科林蒂安-0.5/巴伊亚+0.25; ★1=桑托斯-0.25(365 降盘静态)/沙佩科恩斯+1(弃选场互证侧); 无星=弗拉门戈-1.75(超深不测)。实下: 早场 2 腿 20。' },
  { market: 'jc', name: '🟣 大小盘', pct: '弃(无双证)', result: null,
    text: '大小弃: 全线 >2.5(001/004/002 均 2.75-3.25)或平水, 不符合线位 ≤2.5+水位同向双证口径, 不硬凑。002 弗拉门戈场小 3.25 ★1 仅展示(小水 1.76 低, 榜首控制局)。' },
  { market: 'jc', name: '🏅 比分', pct: '3场×3', result: null,
    text: '比分只展示: 003 科林蒂安场 1:0/2:1/2:0; 001 科里蒂巴场 0:1/1:2/1:1; 004 格雷米奥场 1:1/0:1/1:2。' },
  { market: 'bd', name: '🀄 北单310', pct: '腿池5腿+早场3关24元', result: null,
    text: '北单 26116 期腿池 5 腿按信心(023 科林蒂安/022 巴伊亚/019 桑托斯 领衔); 实下一票: 早场 3 关 8 注×3=24(019/022/023), 全双选合规。' },
  { market: 'jc', name: '🌍 胜负彩', pct: '今日无新期', result: null,
    text: '足彩今日无新期(26165 已开奖, 26166 未开)。★26165 对阵勘误教训已入流程: 今后建票停售前二次复核对阵。' },
  { market: 'jc', name: '💰 投注建议', pct: '方案64元', result: null,
    text: '💰64 元(极薄日迷你池)=混选 2 关 20(约 ' + comboOdds.toFixed(1) + ' 倍: 科林蒂安×巴伊亚) + 北单早场 3 关 24 + 亚盘早场 2 腿 20。0 胆 0 单关 1 弃选 大小弃; 比分/梦想 3 关只展示。★单队敞口: 科林蒂安 44/巴伊亚 40/桑托斯 44(均 ≤44, 薄日可控)。' }
];

const dayNote = '★11-18 周三池=**极薄日 5 场**(竞彩 4 场全巴甲[明晨 06:30-08:30]+北单 26116 期补 1 场巴西乙雷莫; 窗口内无晚场, 两池同时薄=迷你池)。五式: **丙申日**(丙火坐申金偏财, 干克支=主温和; 丙干四化 天同禄·天机权·文昌科·**廉贞化忌**=纪律事件预警[红牌/点球/VAR], 9-29 丙午日同忌先例); 六爻(梅花 7+10+10=27)**火雷噬嗑**(九四动「噬干胏得金矢, 利艰贞吉」)→**山雷颐**(排除障碍, 自求口实)。**★V4.12 互证**: strong 3/3=003 科林蒂安主/004 巴伊亚客/001 桑托斯客(365 降盘=静态定价降 ★1); none=002 弗拉门戈; conflict=020 雷莫(弃选)。**★积分榜战意(ESPN 实证): 科林蒂安 37 分第 17+格雷米奥 37 分第 18=双双保级生死战**; 弗拉门戈 76 分榜首争冠。**结论=0 胆+1 单选级 003 科林蒂安 1.75★2(单关未售→混选表达)+弃选 1 场+大小弃(无双证)**; 无足彩新期。⚠️仅供娱乐参考, 不构成投注建议。';

const dailyPost = {
  title: '周三 5 场迷你池: 巴甲保级双生死战, 单选科林蒂安主场抢命',
  content: '国际比赛周刚结束, 今天全天只有明晨 5 场球(4 场巴甲+1 场巴西乙), 迷你池小注。头戏是两场保级生死战: **科林蒂安(37 分第 17)主场打无欲的博塔弗戈(42 分第 12)**——三家公司半球盘全部低水站主队(3/3 全同向), 这是今天唯一够硬的方向, 单选 1.75★2(可惜单关没开, 只能进混选); 另一场格雷米奥(37 分第 18)主场打巴伊亚(53 分第 6), 战意和资金对撞, 资金 3/3 站巴伊亚受让, 按纪律跟资金走客不败。\n\n弗拉门戈(76 分榜首争冠)主场 1.11 超深, 盘口升到球半/两球但水位没站队, 防赢球不穿, 只给双选防平; 桑托斯客战科里蒂巴, 资金 3/3 站客队, 但 365 降盘没有资金流佐证(跟 11-16 苏格兰一个形态), 降到 ★1 只出不重仓。雷莫场升盘+受让低水=诱下预警, 弃选。\n\n**方案 64 元**(极薄日): 混选 2 关 20(科林蒂安×巴伊亚, 约 4.8 倍)+北单早场 3 关 24+亚盘早场 2 腿 20。大小球今天放弃(盘口全线开 2.75 以上, 不符合双证)。\n\n仅供娱乐参考, 不构成投注建议。'
};

const betPlan = {
  total: 64,
  note: '北单为浮动 SP，全中回报以官方开奖为准；比分与梦想 3 关只展示不计投入。',
  rows: [
    { rank: 1, tier: '稳定', name: '混选 2 关', detail: '003 科林蒂安 主胜 1.75(单选级·保级生死战) / 004 巴伊亚 客胜 2.74', stake: 20, odds: comboOdds.toFixed(1), payout: (20 * comboOdds).toFixed(1) },
    { rank: 2, tier: '早场', name: '北单 3 关', detail: '019 0/1 · 022 0/1 · 023 3/1（8 注×3 元）', stake: 24, odds: '浮动 SP', payout: '以官方为准' },
    { rank: 3, tier: '早场', name: '亚盘 2 腿', detail: '科林蒂安-0.5 / 巴伊亚+0.25', stake: 20, odds: earlyAsianOdds.toFixed(1), payout: (20 * earlyAsianOdds).toFixed(1) }
  ]
};

const day = {
  date: DATE,
  dayPillar: '丙午年·己亥月·丙申日',
  dayNote,
  matches,
  dailyPost,
  plan,
  betPlan,
  slot8,
  dream7,
  asian7: null,
  ou2: null,
  asianPool,
  score3,
  beidan310,
  zucai310: null,
  bank: { stake: 64, ret: null, net: null },
  review: ''
};

days.unshift(day);

const header = '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\n';
fs.writeFileSync(file, header + 'const PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n', 'utf8');
console.log('✓ 已写入 ' + DATE + ' 池, ' + matches.length + ' 场: ' + matches.map(m => m.id).join(','));
console.log('混选 2 关约 ' + comboOdds.toFixed(1) + ' 倍(科林蒂安×巴伊亚) / 北单 3 关 24 / 亚盘 2 腿 20 / 💰64 / 无足彩新期');
