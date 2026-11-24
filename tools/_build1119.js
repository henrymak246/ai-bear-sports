/* tools/_build1119.js — 2026-11-19 周四池(6 场; 幂等)
   池面: 竞彩周四001-004(巴甲第35轮 2+美职外卡淘汰赛 2, 明晨 06:30-11:00)+北单 26116 期补 2 场(024 弗雷德里西亚[丹甲 02:00]/026 瓦斯科[巴甲])。
   ★极薄日连续第二天: 窗口内无晚场(最早明晨 02:00), 两池合计 6 场(下限 15 放开)=迷你池。
   数据: 竞彩 jc_had/hhad/ttg/crs_1119(4 场在售, 单关全 0) + 北单 bd500_1119(26116 期, 500.com 实证当前期未切) + 出奇 11:15 快照(_ah_1119.json)+三公司互证 _ahfund_1119.json。
   五式: 丁酉日(丁火坐酉金, 干克支=主队温和得利连续第二日; 丁干四化 太阴禄/天同权/天机科/**巨门化忌**=分歧暗昧日, 9-10 丁亥日同忌先例=历史首次双空仓);
        六爻(梅花午时: 年支午7+十月10+十一11=28, +午7=35)**雷火丰**(六五动「来章, 有庆誉, 吉」)→**泽火革**(光明来章而后变革, 与昨日噬嗑→颐同属排除障碍系)。
   ★V4.12 互证: strong 3/3=026 瓦斯科主(半/一 1.80 低水)/002 弗鲁米嫩塞客(平/半 1.79)/004 皇家盐湖城客(半球 1.85);
     strong 2/3=001 布拉干蒂诺客(平手 1.85); none=003 奥兰多(平手均势, 盘降)/024 弗雷德里西亚(球半均势 1.90/1.90)。
   战意(ESPN/双源实证): 巴甲第 35 轮(剩 3 轮)——**维多利亚 38 分第 15/巴西国际 38 分第 16=双双仅高降级区 1 分保级生死战**;
     弗鲁米嫩塞 57 分第 4 争三(距第 3 克鲁塞罗 3 分); 美职两场=**外卡单场淘汰赛(90 分钟结算, 平则加时点球)**, 奥兰多/西雅图分列东西部第 8 主场对第 9。
   定案: 0 胆 0 单选(巨门忌 9-10 同忌先例双空仓; 弗雷德里西亚 70% 共识但小联赛+无竞彩定价/瓦斯科北单场无胆通道),
        6 场全双选(主 3 客 3), 0 弃选(001/003 高分歧场双选降权表达);
        大小弃(001 大 2.5/002 小 2.25 各 ★1 仅展示, 忌日+大小连黑不硬凑); 深夜仅 024 独场不成串。
   💰64 极薄日。用法: node tools/_build1119.js
*/
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const bd = JSON.parse(fs.readFileSync(path.join(__dirname, 'bd500_1119.json'), 'utf8').replace(/^[^\[]*/, ''));
const bdByNum = Object.fromEntries(bd.map(b => [b.num, b]));
const had = require('./jc_had_1119.json');
const hhad = require('./jc_hhad_1119.json');
const crs = require('./jc_crs_1119.json');
const AHFUND = require('./_ahfund_1119.json');
const AHSNAP = require('./_ah_1119.json');

const DATE = '2026-11-19';
if (days.some(d => d.date === DATE)) { days.splice(days.findIndex(d => d.date === DATE), 1); console.log('重建 ' + DATE + '（已移除旧版）'); }

const hadArr = had.matchList || had, hhadArr = hhad.matchList || hhad, crsArr = crs.matchList || crs;
const hadOf = num => { const x = hadArr.find(y => y.num === num); return x ? [Number(x.sp.h), Number(x.sp.d), Number(x.sp.a)] : null; };
const hhadOf = num => { const x = hhadArr.find(y => y.num === num); return x ? [Number(x.sp.h), Number(x.sp.d), Number(x.sp.a)] : null; };
const goalLineOf = num => { const x = hhadArr.find(y => y.num === num); return x ? Number(x.sp.goalLine) : null; };
const crsOf = (num, sc) => { const x = crsArr.find(y => y.num === num); const v = x && x.sp && x.sp[sc]; return v == null ? null : Number(v); };
const bdSp = num => { const b = bdByNum[num]; return b ? b.sp.map(Number) : null; };
const bdHcp = num => { const b = bdByNum[num]; return b ? Number(b.handicap) : 0; };

/* 出奇澳彩即时盘(11:15 快照) */
const AH = Object.fromEntries(Object.entries(AHSNAP).map(([k, v]) => [k, v.ah]));
const OU = Object.fromEntries(Object.entries(AHSNAP).map(([k, v]) => [k, v.ou]));

const M = [
  { id: '北单024', bdNum: '024', lg: '丹甲', time: '02:00', home: '弗雷德里西亚', away: '希勒罗德', d: '主胜', tag: '双选', c: 2,
    sy: '主胜(双选)——丹甲第 3(23 分)追前二直接升超 vs 第 8(15 分)中游; 主场 4 胜 3 平不败场均 1.86 球, 首回合客场已 2-0 赢过, 外部共识 70%+(Wincomparator/theyscored 2-1); 但盘口球半水位均势(none 无互证)+小联赛, 降权不做单选',
    n: '信息面: 双方无伤停报告; 丹甲场均 2.7 球中性偏大。盘口: 球半 主1.90/客1.90。' },
  { id: '周四001', bdNum: '025', lg: '巴甲', time: '06:30', home: '维多利亚', away: '布拉干蒂诺RB', d: '客胜', tag: '双选', c: 1,
    sy: '客不败(双选, 跟互证资金)——维多利亚 38 分第 15 仅高降级区 1 分=保级生死战+换帅首秀(Jair Ventura 下课, Rafael Lacerda 首战)+主场 17 战 10 胜+主场 H2H 两连胜; 布拉干 47 分第 8 争六但客场 8 轮不胜; 三公司 2/3 低水站布拉干(strong 客), 与主队四重利好对撞=高分歧, 跟资金但降 ★1',
    n: '信息面: 维多利亚 7 人伤缺+2 人租借回避; 布拉干 Lucas Barbosa 停赛; Forebet 客胜 1-2 vs SM/FP 1-1 平=共识分歧。盘口: 平手 主1.93/客1.85。' },
  { id: '北单026', bdNum: '026', lg: '巴甲', time: '06:30', home: '瓦斯科达伽马', away: '巴西国际', d: '主胜', tag: '双选', c: 2,
    sy: '主胜(双选, 准单选级)——瓦斯科两连胜+主场收官争位; **国际 38 分第 16 仅高降级区 1 分但客场赛季 51 分只拿 15 分+近 4 客 1 平 3 负+7 人伤缺含 Maripan 停赛=残阵保级队客场**; 三公司 3/3 半/一主低水(strong 主 3/3)+外部共识 65-70% 主胜(SM 2-1/Forebet 主胜); 北单场无竞彩胆通道, 经亚盘/北单表达',
    n: '信息面: 交锋国际近 10 次 6 胜占优+首回合 4-1, 但近况/伤停完全倒向瓦斯科; Bruno Duarte 上轮双响。盘口: 半/一 主1.80/客1.98。' },
  { id: '周四002', bdNum: '027', lg: '巴甲', time: '08:30', home: '圣保罗', away: '弗鲁米嫩塞', d: '客胜', tag: '双选', c: 1,
    sy: '客不败(双选, 跟互证资金)——圣保罗 3 轮不胜+Luciano/Ferreirinha/Newton 三停赛, 但**主场 17 战 10 胜 4 平仅 3 负+主场只失 13 球=硬反证**; 弗鲁米嫩塞 57 分第 4 争三+两连胜, 交锋近两次全胜含 6-0 血洗, 但客场 4 胜 7 负; 三公司 3/3 低水站弗鲁米嫩塞(strong 客), 跟资金降 ★1',
    n: '信息面: 模型派(Forebet 客 40%/SM 1-2/SG 客 1-0)一致偏客, 赔率略偏主; Sportsgambler 推小 2.5。盘口: 平/半 主1.99/客1.79。' },
  { id: '周四003', bdNum: '028', lg: '美职', time: '08:30', home: '奥兰多城', away: '辛辛那提FC', d: '主胜', tag: '双选', c: 1,
    sy: '主不败(双选)——**MLS 东部外卡单场淘汰赛(90 分钟结算, 平则加时点球)**, 第 8 主场打第 9(同 46 分); 奥兰多主场近 7 场 6 胜 1 平不败+格列兹曼加盟后 13 场赢 9 场, 市场捧主; 但辛辛那提交锋近 4 次不败+今年 5 月 6-2 血洗+攻防数据(67/75)略优(63/78), 资金 none 无互证=高分歧降 ★1',
    n: '信息面: 辛辛那提 Nwobodo 停赛, 奥兰多 Jansson 缺/Iago 解禁; 两队失球联盟倒数 2/3, 奥兰多近 9 场 8 场 ≥4 球=大球温床(OU 3.75 太高不出)。盘口: 平手 主1.87/客1.91。' },
  { id: '周四004', bdNum: '029', lg: '美职', time: '11:00', home: '西雅图海湾人', away: '皇家盐湖城', d: '客胜', tag: '双选', c: 2,
    sy: '客不败(双选, 跟互证资金+媒体)——**MLS 西部外卡单场淘汰赛**, 第 8(46 分)主场打第 9(45 分); 西雅图近 6 场仅 1 胜+5 人伤缺(A.Roldan/Musovski/Petkovic/Yeimar/de la Vega), 盐湖城近 5 场 4 胜 1 负状态明显更好; **媒体一致捧客(SM 0-0 点球/Whispers 1-2/Forebet 客胜)+三公司 3/3 低水站客(strong 客)=双重互证**; 反证=西雅图季后赛主场十年仅 1 负+RSL 客场对西北区 0 分, 市场 1.80 捧主=市场 vs 熊对照场',
    n: '信息面: RSL 核心 Diego Luna+Eneli 膝伤缺阵(已计入); RSL 近两次淘汰赛对西雅图全胜含 2021 客场点球淘汰。盘口: 半球 主1.93/客1.85。' }
];

function mk(m) {
  const isJc = /^周四/.test(m.id);
  return {
    id: m.id, league: m.lg, time: m.time, home: m.home, away: m.away,
    direction: m.d, confidence: m.c,
    sp: isJc ? hadOf(m.id) : null,
    spHandicap: isJc ? goalLineOf(m.id) : bdHcp(m.bdNum),
    hhad: isJc ? hhadOf(m.id) : bdSp(m.bdNum),
    ah: AH[m.id] ? { goals: String(AH[m.id].goals), name: AH[m.id].name, home: String(AH[m.id].home), away: String(AH[m.id].away) } : { goals: '待补', name: '待补', home: '—', away: '—' },
    ahPick: null, ahConf: null,
    ahFund: AHFUND[m.id] || null,
    ouOdds: OU[m.id] ? { goals: String(OU[m.id].line), name: String(OU[m.id].line), over: String(OU[m.id].over), under: String(OU[m.id].under) } : { goals: '', name: '待补', over: '—', under: '—' },
    ouPick: null, ouConf: null,
    score: [], scoreSp: [], ttgSp: null,
    synthesis: m.sy, note: m.n, dirTag: m.tag
  };
}
const matches = M.map(mk);
const byId = Object.fromEntries(matches.map(m => [m.id, m]));

/* ahPick(V4.4 不留空; 站互证资金侧, 无互证/反证场降星) */
const AHP = {
  '北单026': ['瓦斯科达伽马-0.75', 2], '周四004': ['皇家盐湖城+0.5', 2],
  '周四002': ['弗鲁米嫩塞+0.25', 1], '周四001': ['布拉干蒂诺RB-0', 1],
  '周四003': ['奥兰多城-0', 1], '北单024': ['弗雷德里西亚-1.5', null]
};
matches.forEach(m => { if (AHP[m.id]) { m.ahPick = AHP[m.id][0]; m.ahConf = AHP[m.id][1]; } });
matches.forEach(m => {
  const a = AH[m.id]; if (!a) return;
  const f = m.ahFund;
  const ftxt = f && f.side ? '三公司互证站' + f.side + '队(' + f.strength + '/3, ' + f.signal + (f.move ? ', 盘路' + f.move : '') + ')' : '无互证信号';
  m.note += '盘口: ' + a.name + ' 主' + a.home + '/客' + a.away + '; ' + ftxt + '。';
});

/* ouPick(展示: 001 大 2.5 ★1 大水低+模型偏大; 002 小 2.25 ★1 圣保罗主场失 0.76+SG 推小) */
const m001 = byId['周四001'], m002 = byId['周四002'];
m001.ouPick = '大2.5'; m001.ouConf = 1;
m002.ouPick = '小2.25'; m002.ouConf = 1;

/* 比分 3 场×3(展示, 竞彩场) */
const SCORE = [
  { id: '周四002', picks: ['1:1', '0:1', '1:2'] },
  { id: '周四004', picks: ['1:1', '1:2', '0:1'] },
  { id: '周四003', picks: ['2:1', '1:1', '2:2'] }
];
const score3 = {
  result: null,
  legs: SCORE.map(s => ({
    match: s.id + ' ' + byId[s.id].home + ' vs ' + byId[s.id].away,
    pick: s.picks,
    odds: s.picks.map(p => { const v = crsOf(s.id, p); return v == null ? '—' : v.toFixed(2); }),
    result: null, finalScore: null
  })),
  note: '比分只展示不串关: 002/004 闷战档(跟资金客侧)/003 大球档(两队失球倒数 2/3)。'
};

/* 混选 2 关(单关全 0; 双腿 strong 资金客侧, SP≥1.5 V4.10) */
const COMBO = [
  { id: '周四001', play: '胜平负', pick: '客胜', odds: hadOf('周四001')[2], reason: 'strong 客 2/3 平手低水, 布拉干争六; 主保级换帅反证已降 ★1。' },
  { id: '周四002', play: '胜平负', pick: '客胜', odds: hadOf('周四002')[2], reason: 'strong 客 3/3+模型派一致+交锋 6-0 前科; 圣保罗主场极强反证已降 ★1。' }
];
const comboOdds = COMBO.reduce((n, l) => n * l.odds, 1);

/* 北单腿池(按信心排名, 期号=26116 跨天未切) */
const BD_POOL = [
  { num: '026', id: '北单026', pick: '3/1', rank: 1, conf: 2, note: '瓦斯科让-1 场 3/1=让球后不败: strong 主 3/3+国际残阵客场虫, 防赢 1 球让平。' },
  { num: '029', id: '周四004', pick: '0/1', rank: 2, conf: 2, note: '西雅图场让 0: 盐湖城不败(strong 客 3/3+媒体一致捧客)。' },
  { num: '024', id: '北单024', pick: '3/1', rank: 3, conf: 1, note: '弗雷德里西亚让-1 场 3/1: 70% 共识主胜但盘口无互证, 防赢 1 球让平/不穿。' },
  { num: '025', id: '周四001', pick: '0/1', rank: 4, conf: 1, note: '维多利亚场让 0: 布拉干不败(strong 客 2/3, 主保级换帅降 ★1)。' },
  { num: '027', id: '周四002', pick: '0/1', rank: 5, conf: 1, note: '圣保罗场让 0: 弗鲁米嫩塞不败(strong 客 3/3, 圣保罗主场极强降 ★1)。' },
  { num: '028', id: '周四003', pick: '3/1', rank: 6, conf: 1, note: '奥兰多场让 0: 主不败(外卡主场 7 场不败, 交锋 4 场不胜反证降 ★1)。' }
];
const beidan310 = {
  issue: '26116', result: null,
  legs: BD_POOL.map(l => ({
    match: l.num + ' ' + byId[l.id].home + ' vs ' + byId[l.id].away,
    bdNum: l.num, pick: l.pick,
    handicap: String(bdHcp(l.num)),
    sp3: bdSp(l.num), rank: l.rank, conf: l.conf, note: l.note, result: null, finalScore: null
  })),
  note: '北单 26116 期腿池(6 腿按信心排名, 实下一票=早场 3 关); 期号 500.com 实证跨天未切(非日增); 让球场一律双选防让平。'
};

/* 梦想 3 关(展示) */
const DREAM = [
  { id: '周四001', pick: '布拉干蒂诺RB 让球客胜(+1)', odds: String(hhadOf('周四001')[2]), reason: '跟资金穿盘幻想。' },
  { id: '周四003', pick: '奥兰多城 让球主胜(-1)', odds: String(hhadOf('周四003')[0]), reason: '外卡主场大球局穿盘幻想。' },
  { id: '周四004', pick: '皇家盐湖城 让球客胜(+1)', odds: String(hhadOf('周四004')[2]), reason: '媒体+资金双互证客侧幻想。' }
];
const dreamOdds = DREAM.reduce((n, l) => n * (Number(l.odds) || 1), 1);
const dream7 = {
  totalOdds: '约' + dreamOdds.toFixed(1) + '倍', result: null,
  legs: DREAM.map(l => ({ league: byId[l.id].league, match: (byId[l.id].bdNum || '') + ' ' + byId[l.id].home + ' vs ' + byId[l.id].away, pick: l.pick, odds: l.odds, reason: l.reason, result: null, finalScore: null })),
  note: '高赔幻想关展示不投注。'
};

/* 三时段(024 凌晨 02:00=深夜档独场; 025-029 明晨 06:30-11:00=早场档) */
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
  { num: '025', id: '周四001', pick: '0/1', note: '跟互证资金(降 ★1)' },
  { num: '026', id: '北单026', pick: '3/1' },
  { num: '029', id: '周四004', pick: '0/1' }
];
const toAsian = legs => legs.map(l => ({
  id: l.id, match: l.id + ' ' + byId[l.id].home + ' vs ' + byId[l.id].away, league: byId[l.id].league,
  pick: l.pick, play: '亚盘', odds: l.odds, reason: l.reason, result: null
}));
const earlyAsianLegs = [
  { id: '北单026', pick: '瓦斯科达伽马-0.75', odds: '1.80', reason: 'strong 主 3/3+国际残阵客场虫。' },
  { id: '周四004', pick: '皇家盐湖城+0.5', odds: '1.85', reason: 'strong 客 3/3+媒体一致捧客+西雅图残阵。' }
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
    review: '早场(06:00-17:59)5 场明晨开球: 亚盘 2 腿 20 元(瓦斯科-0.75/皇家盐湖城+0.5) + 北单 3 关 8 注×3=24 元(025/026/029)。'
  },
  night: {
    asian: { legs: [], cost: 0, totalOdds: '0', result: null },
    beidan: { issue: '26116', legs: [], stakes: 0, unit: 2, cost: 0, result: null },
    review: '夜场(18:00-23:59)无场次(极薄日, 全天最早明晨 02:00 开球)。'
  },
  late: {
    asian: { legs: [], cost: 0, totalOdds: '0', result: null },
    beidan: { issue: '26116', legs: [], stakes: 0, unit: 2, cost: 0, result: null },
    review: '深夜(次日00:00-05:59)仅 024 弗雷德里西亚一场(02:00), 独场不成串不硬凑; 腿留腿池展示。'
  }
};

/* asianPool(6 腿按信心) */
const asianPool = {
  note: '亚盘腿池(6 腿按信心排名, 出奇 11:15 三公司; 实下=早场 2 腿 20 元):',
  legs: [
    { rank: 1, conf: 2, play: '亚盘让球', match: '北单026 瓦斯科达伽马 vs 巴西国际', pick: '瓦斯科达伽马-0.75', odds: '1.80', note: 'strong 主 3/3+国际 7 伤 1 停+客场 51 分只拿 15 分, 全池最干净。', result: null },
    { rank: 2, conf: 2, play: '亚盘让球', match: '周四004 西雅图海湾人 vs 皇家盐湖城', pick: '皇家盐湖城+0.5', odds: '1.85', note: 'strong 客 3/3+媒体一致捧客+西雅图 5 伤近 6 场 1 胜; 季后赛主场十年 1 负反证注记。', result: null },
    { rank: 3, conf: 1, play: '亚盘让球', match: '周四002 圣保罗 vs 弗鲁米嫩塞', pick: '弗鲁米嫩塞+0.25', odds: '1.79', note: 'strong 客 3/3+交锋 6-0 前科; 圣保罗主场 17 战 10 胜硬反证降 ★1。', result: null },
    { rank: 4, conf: 1, play: '亚盘让球', match: '周四001 维多利亚 vs 布拉干蒂诺RB', pick: '布拉干蒂诺RB-0', odds: '1.85', note: 'strong 客 2/3; 维多利亚保级生死战+换帅+主场 H2H 两连反证降 ★1。', result: null },
    { rank: 5, conf: 1, play: '亚盘让球', match: '周四003 奥兰多城 vs 辛辛那提FC', pick: '奥兰多城-0', odds: '1.87', note: '外卡主场 7 场不败; 交锋 4 场不胜+6-2 前科反证, none 无互证降 ★1。', result: null },
    { rank: 6, conf: null, play: '亚盘让球', match: '北单024 弗雷德里西亚 vs 希勒罗德', pick: '弗雷德里西亚-1.5', odds: '1.90', note: 'none 无互证(球半均势水), 深盘穿盘不测, 无星。', result: null }
  ]
};

const plan = [
  { market: 'jc', name: '🎯 胜平负', pct: '0胆0单选6双选', result: null,
    text: '零胆零单选(巨门化忌 9-10 同忌先例双空仓): 最强候选=瓦斯科(strong 主 3/3+国际残阵, 北单场无竞彩胆通道)与弗雷德里西亚(70% 共识, 小联赛+无竞彩定价+盘口无互证), 双双按纪律降双选。★竞彩 4 场单关全 0, 无单关产品(V4.9)。' },
  { market: 'jc', name: '🔵 双选方向', pct: '6双选主3客3', result: null,
    text: '双选 6 场: 主胜=026 瓦斯科(strong 3/3+国际残阵)/024 弗雷德里西亚(70% 共识)/003 奥兰多(外卡主场 7 场不败); 客胜=004 盐湖城(strong 3/3+媒体一致)/002 弗鲁米嫩塞(strong 3/3, 圣保罗主场反证)/001 布拉干(strong 2/3, 主保级换帅反证)。主 3 客 3=50% 过 V4.4 复核。' },
  { market: 'jc', name: '🌏 亚洲让球', pct: '腿池6腿+早场2腿20元', result: null,
    text: '亚盘腿池 6 腿(V4.4 不留空): ★2=瓦斯科-0.75/皇家盐湖城+0.5; ★1=弗鲁米嫩塞+0.25/布拉干蒂诺RB-0/奥兰多城-0(各带反证); 无星=弗雷德里西亚-1.5(无互证深盘不测)。实下: 早场 2 腿 20。' },
  { market: 'jc', name: '🟣 大小盘', pct: '弃(忌日不硬凑)', result: null,
    text: '大小弃: 001 大 2.5 ★1(大水 1.76 低+Forebet/Betimate 偏大)/002 小 2.25 ★1(小水 1.82+圣保罗主场场均失 0.76+SG 推小 2.5)仅展示——一正一反自相矛盾, 且大小串连黑两日+巨门忌日, 不出票。003 奥兰多场大球温床(两队失球倒数 2/3)但 OU 3.75 线太高不碰。' },
  { market: 'jc', name: '🏅 比分', pct: '3场×3', result: null,
    text: '比分只展示: 002 圣保罗场 1:1/0:1/1:2; 004 西雅图场 1:1/1:2/0:1(闷战跟客侧); 003 奥兰多场 2:1/1:1/2:2(大球档)。' },
  { market: 'bd', name: '🀄 北单310', pct: '腿池6腿+早场3关24元', result: null,
    text: '北单 26116 期腿池 6 腿按信心(026 瓦斯科/029 盐湖城/024 弗雷德里西亚领衔); 实下一票: 早场 3 关 8 注×3=24(025/026/029), 全双选合规; 024 深夜独场不成串留腿池。' },
  { market: 'jc', name: '🌍 胜负彩', pct: '今日无新期', result: null,
    text: '足彩今日无新期(26166 期明晚停售, 首场 11-21 凌晨开球, 归明日 11-20 池建票)。' },
  { market: 'jc', name: '💰 投注建议', pct: '方案64元', result: null,
    text: '💰64 元(极薄日连续第二天)=混选 2 关 20(约 ' + comboOdds.toFixed(1) + ' 倍: 布拉干×弗鲁米嫩塞, 双腿 strong 资金客侧) + 北单早场 3 关 24(025/026/029) + 亚盘早场 2 腿 20(瓦斯科-0.75×盐湖城+0.5)。0 胆 0 单关 0 弃选 大小弃; 比分/梦想 3 关只展示。★单队敞口: 瓦斯科 44/盐湖城 44/布拉干 44/弗鲁米嫩塞 20/弗雷德里西亚 0(均 ≤44)。' }
];

const dayNote = '★11-19 周四池=**极薄日 6 场连续第二天**(竞彩 4 场[巴甲第 35 轮 2+美职外卡淘汰赛 2]+北单 26116 期补 2 场[丹甲弗雷德里西亚+巴甲瓦斯科]; 窗口内无晚场, 最早明晨 02:00 开球)。五式: **丁酉日**(丁火克酉金=干克支, 主队温和得利连续第二日; 丁干四化 太阴禄·天同权·天机科·**巨门化忌**=分歧暗昧日, 9-10 丁亥日同忌先例=双空仓); 六爻(梅花午时 7+10+11=28+7=35)**雷火丰**(六五动「来章, 有庆誉, 吉」)→**泽火革**(光明来章而后变革)。**★V4.12 互证**: strong 3/3=026 瓦斯科主/002 弗鲁米嫩塞客/004 皇家盐湖城客; strong 2/3=001 布拉干客; none=003/024。**★战意**: 维多利亚(38 分 15)与国际(38 分 16)双双仅高降级区 1 分=保级生死战; 弗鲁米嫩塞 57 分第 4 争三; 美职两场=外卡单场淘汰赛(90 分钟结算)。**结论=0 胆 0 单选(巨门忌先例)+6 场全双选(主 3 客 3)+大小弃(一正一反不硬凑)**; 无足彩新期(26166 归明日)。⚠️仅供娱乐参考, 不构成投注建议。';

const dailyPost = {
  title: '周四 6 场迷你池: 巴甲保级生死连环, 美职外卡一夜定生死',
  content: '连续第二天极薄日, 全天只有明晨 6 场球。两条主线: 一是**巴甲保级生死战连环**——维多利亚(38 分第 15)和国际(38 分第 16)都只高出降级区 1 分, 但两场钱的方向完全相反: 国际客场一整个赛季只拿 15 分+7 人伤缺, 三家公司 3/3 低水全站瓦斯科, 这是今天最干净的方向(半/一 1.80 低水); 维多利亚那边换帅首秀+主场 17 战 10 胜+主场对布拉干两连胜, 四重利好对撞资金 2/3 站布拉干, 高分歧只跟资金不重仓。二是**美职外卡淘汰赛**(90 分钟打平就加时点球): 奥兰多主场 7 场不败打辛辛那提, 但今年 5 月被对手 6-2 血洗过, 只给双选; 西雅图 5 人伤兵打盐湖城, **市场 1.80 捧主, 但媒体一致捧客+三家公司 3/3 低水也站客**——市场 vs 熊对照场, 跟资金媒体走客不败。\n\n**方案 64 元**: 混选 2 关 20(布拉干×弗鲁米嫩塞, 约 6.3 倍)+北单早场 3 关 24(025/026/029)+亚盘早场 2 腿 20(瓦斯科-0.75×盐湖城+0.5)。大小球今天 001 大/002 小一正一反, 忌日不硬凑放弃。弗雷德里西亚(丹甲第 3 追升超)凌晨 2 点独场, 70% 共识主胜但盘口没站队, 留腿池观赏。\n\n仅供娱乐参考, 不构成投注建议。'
};

const betPlan = {
  total: 64,
  note: '北单为浮动 SP，全中回报以官方开奖为准；比分与梦想 3 关只展示不计投入。',
  rows: [
    { rank: 1, tier: '稳定', name: '混选 2 关', detail: '001 布拉干蒂诺RB 客胜 2.32(strong 客 2/3) / 002 弗鲁米嫩塞 客胜 2.70(strong 客 3/3)', stake: 20, odds: comboOdds.toFixed(1), payout: (20 * comboOdds).toFixed(1) },
    { rank: 2, tier: '早场', name: '北单 3 关', detail: '025 0/1 · 026 3/1 · 029 0/1（8 注×3 元）', stake: 24, odds: '浮动 SP', payout: '以官方为准' },
    { rank: 3, tier: '早场', name: '亚盘 2 腿', detail: '瓦斯科达伽马-0.75 / 皇家盐湖城+0.5', stake: 20, odds: earlyAsianOdds.toFixed(1), payout: (20 * earlyAsianOdds).toFixed(1) }
  ]
};

const day = {
  date: DATE,
  dayPillar: '丙午年·己亥月·丁酉日',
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
console.log('混选 2 关约 ' + comboOdds.toFixed(1) + ' 倍(布拉干×弗鲁米嫩塞) / 北单 3 关 24 / 亚盘 2 腿 20 / 💰64 / 无足彩新期');
