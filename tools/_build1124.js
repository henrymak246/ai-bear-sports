/* tools/_build1124.js — 2026-11-24 周二池(10 场; 幂等)
   池面: 竞彩周二002-011(亚冠2+欧冠8), 北单26118期补研究腿031, 足彩26169期。
   数据: 竞彩官方四彩池 11-24 午后快照 + 出奇10:08三公司盘口 + 500北单/足彩。
   门禁: strong不逆资金/conflict必弃/soft不作胆单选; 0胆0单选, 不加深实投穿盘。
   用法: node tools/_build1124.js */
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const had = require('./jc_had_1124.json');
const hhad = require('./jc_hhad_1124.json');
const crs = require('./jc_crs_1124.json');
const AH = require('./_ah_1124.json');
const FUND = require('./_ahfund_1124.json');
const BD = JSON.parse(fs.readFileSync(path.join(__dirname, 'bd500_1124.json'), 'utf8').replace(/^[^\[]*/, ''));
const DATE = '2026-11-24';
if (days.some(d => d.date === DATE)) { days.splice(days.findIndex(d => d.date === DATE), 1); console.log('重建 ' + DATE); }
const hadArr = had.matchList || had, hhadArr = hhad.matchList || hhad, crsArr = crs.matchList || crs;
const hadOf = id => { const x = hadArr.find(y => y.num === id); return x ? [Number(x.sp.h), Number(x.sp.d), Number(x.sp.a)] : null; };
const hhadOf = id => { const x = hhadArr.find(y => y.num === id); return x ? [Number(x.sp.h), Number(x.sp.d), Number(x.sp.a)] : null; };
const goalLineOf = id => { const x = hhadArr.find(y => y.num === id); return x ? Number(x.sp.goalLine) : null; };
const crsOf = (id, sc) => { const x = crsArr.find(y => y.num === id); const v = x && x.sp && x.sp[sc]; return v == null ? null : Number(v); };
const bdOf = n => BD.find(x => x.num === n) || null;
const ftext = id => { const f = FUND[id]; return f ? `${f.signal}${f.side ? ' ' + f.side + f.strength : ''}${f.move ? ' ' + f.move + '盘' : ''}` : '无信号'; };

const M = [
  { id:'周二002', lg:'亚冠精英', time:'18:00', home:'大田韩亚市民', away:'北京国安', d:'放弃', tag:'弃选', c:1,
    sy:'弃选——strong主3与大田不轮换同向，但大田亚冠4轮仅2球、连续两场被零封，1.31定价过满；国安法比奥/张玉宁等缺阵又使客胜不宜作主推，放弃。',
    n:'竞彩主1.31；一球主1.84/客1.94；strong主3升盘。' },
  { id:'周二003', lg:'亚冠精英', time:'20:15', home:'上海海港', away:'布里兰', d:'主胜', tag:'双选', c:2,
    sy:'主胜(★2双选)——海港近两场正式比赛进8球且阵容完整，布里兰4轮仅2球；反证=海港本季亚冠主场0胜、布里兰客场两连平且上季曾2-0胜海港，soft主3只双选。',
    n:'竞彩主1.59；半球主1.82/客1.96；soft主3降盘。' },
  { id:'周二004', lg:'欧冠', time:'01:45', home:'加拉塔萨雷', away:'阿斯顿维拉', d:'放弃', tag:'弃选', c:1,
    sy:'弃选——加拉塔萨雷7连胜且英格兰球队近10次作客9场不胜，但奥斯梅恩等锋线缺阵、soft主3与维拉客胜定价相碰；不逆资金，也不忽视主场。',
    n:'竞彩客1.92；受平/半主1.88/客1.96；soft主3降盘。' },
  { id:'周二005', lg:'欧冠', time:'01:45', home:'博德闪耀', away:'LASK林茨', d:'放弃', tag:'弃选', c:1,
    sy:'弃选(V4.12 conflict)——博德主场强与林茨5连胜互相冲突，盘口升但客队低水，conflict客3；1.27主胜不追。',
    n:'竞彩主1.27；一/球半主1.96/客1.88；conflict客3升盘。' },
  { id:'周二006', lg:'欧冠', time:'04:00', home:'科莫', away:'雅典AEK', d:'主胜', tag:'双选', c:2,
    sy:'主胜(★2双选)——科莫4轮19球、两个欧冠主场均4-1，AEK欧冠三连败且历史客场0胜；strong主3同向。反证=1.12已过度计价，科莫锋线有缺，双选不等于让-2实投。',
    n:'竞彩主1.12；球半/两球主1.84/客2.00；strong主3升盘。' },
  { id:'周二007', lg:'欧冠', time:'04:00', home:'RB莱比锡', away:'朗斯', d:'主胜', tag:'双选', c:1,
    sy:'主胜(★1双选)——莱比锡国内4连胜、刚5-1，朗斯欧冠三连败且上轮1-9；双方同积3分抢分。反证=莱比锡欧冠4轮丢11球，none不宣称跟资金。',
    n:'竞彩主1.20；球半主1.96/客1.88；none升盘。' },
  { id:'周二008', lg:'欧冠', time:'04:00', home:'阿森纳', away:'多特蒙德', d:'主胜', tag:'双选', c:1,
    sy:'主胜(★1双选)——阿森纳欧冠10分且本季主场全胜；多特各项8场不败、刚登顶德甲。反证=阿森纳拉亚/萨卡/祖比门迪缺阵且1.27偏深，必须兜平。',
    n:'竞彩主1.27；一/球半主1.91/客1.93；none。' },
  { id:'周二009', lg:'欧冠', time:'04:00', home:'曼彻斯特城', away:'那不勒斯', d:'主胜', tag:'双选', c:1,
    sy:'主胜(★1双选)——那不勒斯欧冠仅3分且客场5负，曼城交锋3连胜；反证=曼城近4轮联赛1平3负、近7主场丢14球，1.14不可当稳胆。',
    n:'竞彩主1.14；球半/两球主1.91/客1.93；none升盘。' },
  { id:'周二010', lg:'欧冠', time:'04:00', home:'布拉迪斯拉发', away:'皇家贝蒂斯', d:'客胜', tag:'双选', c:2,
    sy:'客胜(★2双选)——主队欧冠4战0分、进1丢17，贝蒂斯3胜1负且strong客3同向，是池内最清晰方向；反证=主队近两轮一胜一平且贝蒂斯刚负多特，不放大到-1.75实投。',
    n:'竞彩客1.12；受球半/两球主1.98/客1.86；strong客3。' },
  { id:'周二011', lg:'欧冠', time:'04:00', home:'费耶诺德', away:'波尔图', d:'放弃', tag:'弃选', c:1,
    sy:'弃选——波尔图状态占优，但两队欧冠同积3分，波尔图近4次客战荷兰球队2平2负且杯赛踢满120分钟；soft主3与客胜定价不合，放弃。',
    n:'竞彩客1.87；受平/半主1.82/客2.02；soft主3降盘。' }
];
function mk(m) {
  const a = AH[m.id] && AH[m.id].ah, ou = AH[m.id] && AH[m.id].ou;
  return {
    id:m.id, league:m.lg, time:m.time, home:m.home, away:m.away,
    direction:m.d, confidence:m.c, dirTag:m.tag,
    sp:hadOf(m.id), spHandicap:goalLineOf(m.id), hhad:hhadOf(m.id),
    ah:a ? { goals:String(a.goals), name:a.name, home:String(a.home), away:String(a.away) } : { goals:'', name:'待补', home:'—', away:'—' },
    ahPick:null, ahConf:null, ahFund:FUND[m.id] || null,
    ouOdds:ou ? { goals:String(ou.line), name:String(ou.line), over:String(ou.over), under:String(ou.under) } : { goals:'', name:'待补', over:'—', under:'—' },
    ouPick:null, ouConf:null, score:[], scoreSp:[], ttgSp:null,
    synthesis:m.sy, note:m.n + (FUND[m.id] ? ' 三公司=' + ftext(m.id) + '。' : ''), bdNum:null
  };
}
const matches = M.map(mk), byId = Object.fromEntries(matches.map(m => [m.id,m]));
const AHP = {
  '周二002':['大田韩亚市民-1',null], '周二003':['上海海港-0.5',2], '周二004':['阿斯顿维拉-0.25',null],
  '周二005':['博德闪耀-1.25',null], '周二006':['科莫-1.75',2], '周二007':['RB莱比锡-1.5',1],
  '周二008':['阿森纳-1.25',1], '周二009':['曼彻斯特城-1.75',1], '周二010':['皇家贝蒂斯-1.75',2], '周二011':['波尔图-0.25',null]
};
for (const m of matches) { m.ahPick=AHP[m.id][0]; m.ahConf=AHP[m.id][1]; }

const SCORE = [
  { id:'周二003', picks:['2:0','2:1','1:1'] },
  { id:'周二006', picks:['3:0','3:1','2:0'] },
  { id:'周二010', picks:['0:2','0:3','1:3'] }
];
const score3 = { result:null, legs:SCORE.map(s => ({
  match:s.id+' '+byId[s.id].home+' vs '+byId[s.id].away, pick:s.picks,
  odds:s.picks.map(p => { const v=crsOf(s.id,p); return v==null?'—':v.toFixed(2); }), result:null, finalScore:null
})), note:'比分只展示不串关；主胜/客胜方向不等于穿盘。' };

const COMBO = [
  { id:'周二003', pick:'主胜', odds:hadOf('周二003')[0], reason:'海港进攻状态与阵容完整度占优，布里兰4轮仅2球；兜平在方向层，串关只取直盘。' },
  { id:'周二010', pick:'客胜', odds:hadOf('周二010')[2], reason:'布拉迪欧冠0分且进1丢17，strong客3同向。' }
];
const comboOdds = COMBO.reduce((n,l)=>n*l.odds,1);
const DREAM = [
  { id:'周二006', pick:'科莫 让球主胜(-2)', odds:String(hhadOf('周二006')[0]), reason:'科莫主场进攻火力的穿盘幻想，展示不投注。' },
  { id:'周二010', pick:'皇家贝蒂斯 让球客胜(-2)', odds:String(hhadOf('周二010')[2]), reason:'主队欧冠0分背景的穿盘幻想，与客胜实投严格区分。' }
];
const dreamOdds=DREAM.reduce((n,l)=>n*Number(l.odds),1);
const dream7={ totalOdds:'约'+dreamOdds.toFixed(1)+'倍', result:null,
  legs:DREAM.map(l=>({ league:byId[l.id].league, match:byId[l.id].home+' vs '+byId[l.id].away, pick:l.pick, odds:l.odds, reason:l.reason, result:null, finalScore:null })),
  note:'高赔幻想关展示不投注；双选方向不得擅自加深为实投穿盘。' };
const emptyAsian=()=>({ legs:[], cost:0, totalOdds:'0', result:null });
const emptyBd=()=>({ issue:'', legs:[], stakes:0, unit:2, cost:0, result:null });
const slot8={
  early:{ asian:emptyAsian(), beidan:emptyBd(), review:'早场只有002/003，002弃选；003只进混选，不另开重复票。' },
  night:{ asian:emptyAsian(), beidan:emptyBd(), review:'夜场无独立池内开球场，空票。' },
  late:{ asian:emptyAsian(), beidan:emptyBd(), review:'深夜8场欧冠，实下不加深-1.5/-1.75穿盘；只保留031北单和足彩。' }
};
const poolOrder=['周二010','周二006','周二003','周二007','周二008','周二009','周二002','周二004','周二005','周二011'];
const asianPool={ note:'亚盘腿池10场全覆盖，实下0腿；不将双选方向放大为穿盘。', legs:poolOrder.map((id,i)=>{
  const m=byId[id], ditched=m.dirTag==='弃选';
  return { rank:i+1, conf:m.ahConf, play:'亚盘让球', match:id+' '+m.home+' vs '+m.away+(ditched?'(弃选场盘口留档)':''), pick:m.ahPick,
    odds:m.ah.home==='—'?'—':(m.ahPick.includes(m.home)?m.ah.home:m.ah.away), note:m.sy+' 只展示。', result:null };
}) };

/* 北单26118期031单关5倍：RB莱比锡让-1选3/1，覆盖赢1球与赢2+。 */
const bd = bdOf('031');
const beidan310={ issue:'26118', result:null,
  legs:[{ bdNum:'031', match:'周二007 RB莱比锡 vs 朗斯', league:'欧冠', pick:'3/1', odds:bd.sp.join('/'), handicap:bd.handicap,
    note:'RB莱比锡让-1选3/1：覆盖净胜1球(让平)与净胜2球以上(让胜)，不含原始平局/客胜；朗斯欧冠三连败且上轮1-9，但莱比锡欧冠防线仍须防风险。', result:null, finalScore:null }],
  stakes:2, unit:10, cost:20, note:'单关1腿双选2注×2元×5倍=20元；只取031，不与混选重复球队。' };

/* 足彩26169期(500官方页实证11-24 22:00停售): 6双8单=64注128元+任九8注16元。 */
const ZUCAI = [
  { pick:'1/0', match:'博德闪耀 vs LASK林茨', note:'平/客——conflict客3不作单选，博德欧冠4轮仅4球，林茨5连胜。' },
  { pick:'3/1', match:'加拉塔萨雷 vs 阿斯顿维拉', note:'主不败——soft主3与主场强势同向；奥斯梅恩缺阵故留平。' },
  { pick:'3', match:'阿森纳 vs 多特蒙德', note:'主胜——主场全胜，但多特8场不败，属控注数单腿。' },
  { pick:'3', match:'科莫 vs 雅典AEK', note:'主胜——strong主3，科莫主场火力与AEK客场0胜同向。' },
  { pick:'3/1', match:'费耶诺德 vs 波尔图', note:'主不败——soft主3，且波尔图近4次客战荷兰球队2平2负。' },
  { pick:'3', match:'曼彻斯特城 vs 那不勒斯', note:'主胜——那不勒斯欧冠客场弱，曼城交锋3连胜；近期状态只作反证。' },
  { pick:'3', match:'RB莱比锡 vs 朗斯', note:'主胜——莱比锡国内4连胜，朗斯欧冠三连败且上轮1-9。' },
  { pick:'0', match:'布拉迪斯拉发 vs 皇家贝蒂斯', note:'客胜——strong客3，主队欧冠0分且进1丢17。' },
  { pick:'1/0', match:'布里斯托尔城 vs 雷克瑟姆', note:'客不败——平/半客低水，信息不足故双选。' },
  { pick:'3', match:'米德尔斯堡 vs 斯旺西', note:'主胜——主胜定价与主场方向，控注数单腿。' },
  { pick:'0', match:'朴茨茅斯 vs 西汉姆联', note:'客胜——客让半球低水，客胜方向。' },
  { pick:'3/1', match:'谢菲尔德联 vs 南安普顿', note:'主不败——平手盘信息不足，主场双选。' },
  { pick:'1/0', match:'诺维奇 vs 女王公园巡游者', note:'客不败——主让半球但客队低水，双选。' },
  { pick:'3', match:'狼队 vs 德比郡', note:'主胜——主让球半与主胜定价同向，控注数单腿。' }
];
const zuDbl = ZUCAI.filter(l => l.pick.includes('/')).length;
const zuStakes = Math.pow(2, zuDbl);
const zucai310 = {
  period:'26169', result:null,
  legs:ZUCAI.map(l => ({ pick:l.pick, match:l.match, note:l.note, result:null, finalScore:null })),
  rensuan9:{ dan:[], tuo:['阿森纳 3','科莫 3','曼彻斯特城 3','RB莱比锡 3','皇家贝蒂斯 0','米德尔斯堡 3','朴茨茅斯 0','狼队 3','博德闪耀 1/0'], note:'任九0胆9拖(1双8单)=8注16元；全部取自主票腿。', result:null },
  note:'胜负彩26169期(500.com官方页实证当前期, 停售 **11-24 22:00**): 8单6双='+zuStakes+'注 '+(zuStakes*2)+'元 + 任九8注16元。与竞彩重叠场同向，博德冲突场不作单腿。'
};
const betPlan={ total:40+zuStakes*2+16, note:'混选与北单不重复球队；足彩按建票日挂账。亚盘0实下，比分与梦想只展示。',
  rows:[
    { rank:1, tier:'稳定', name:'混选 2 关', detail:'003 上海海港 主胜 1.59 / 010 皇家贝蒂斯 客胜 1.12', stake:20, odds:comboOdds.toFixed(1), payout:(20*comboOdds).toFixed(1), result:null },
    { rank:2, tier:'北单', name:'北单 26118 期 单关5倍', detail:'031 RB莱比锡 让-1 3/1(净胜1球或2+)', stake:20, odds:'2注×5倍', payout:'以开奖 SP 为准', result:null },
    { rank:3, tier:'足彩', name:'胜负彩 26169', detail:'14场8单6双='+zuStakes+'注('+(zuStakes*2)+'元)+任九8注(16元,计入本行)', stake:zuStakes*2+16, odds:'—', payout:'以开奖为准', result:null }
  ] };
const plan=[
  { market:'jc', name:'🎯 胜平负', pct:'0胆0单选 有效6场 弃选4场', result:null,
    text:'有效6场全双选：主侧003/006/007/008/009，客侧010。弃选=002(1.31过满且大田亚冠乏力)/004(soft主场对维拉)/005(conflict必弃)/011(soft主场对波尔图客场题材)。0胆0单选；所有深赔场不将方向放大为穿盘。' },
  { market:'jc', name:'🔵 双选方向', pct:'6场全双选', result:null,
    text:'★2=003上海海港主胜/006科莫主胜/010皇家贝蒂斯客胜；★1=007莱比锡主胜/008阿森纳主胜/009曼城主胜。双选均兜平，主胜不等于让球穿盘。' },
  { market:'jc', name:'🌏 亚洲让球', pct:'腿池10腿 实下0腿', result:null,
    text:'出奇10:08三公司盘口覆盖10场。strong=002主/006主/010客；conflict=005必弃；soft=003/004/011不作胆或单选。实下0腿，避免双选方向放大为-1.5/-1.75。' },
  { market:'jc', name:'🟣 大小盘', pct:'弃', result:null,
    text:'大小弃：虽有OU快照，但不做单日水位硬凑；002小3低水等信号与球队结构未形成足够双证。' },
  { market:'jc', name:'🏅 比分', pct:'3场×3', result:null,
    text:'只展示：003海港2:0/2:1/1:1；006科莫3:0/3:1/2:0；010布拉迪0:2/0:3/1:3。' },
  { market:'bd', name:'🀄 北单310', pct:'26118期 单关2注5倍20元', result:null,
    text:'只取031 RB莱比锡让-1选3/1：覆盖净胜1球和净胜2球以上，2注×2元×5倍=20元；不与混选重复球队。' },
  { market:'jc', name:'🌍 胜负彩', pct:'26169期64注128+任九16', result:null,
    text:'26169期11-24 22:00停售：14场8单6双=64注128元+任九8注16元。博德conflict改1/0，加拉塔/费耶诺德soft改3/1，避免冲突场继续单选。' },
  { market:'jc', name:'💰 投注建议', pct:'方案184元', result:null,
    text:'💰184=混选20(海港主胜×贝蒂斯客胜≈'+comboOdds.toFixed(1)+')+北单单关20(莱比锡让-1 3/1)+足彩128+任九16。混选与北单不重复球队；亚盘0实下，大小弃，比分/梦想只展示。' }
];
const dayNote='★11-24周二池=10场(亚冠2+欧冠8)，周二002-011；五式=壬寅日(天梁禄·紫微权·左辅科·武曲忌)+大六壬干生支(主队气势外泄,深盘热门防赢球输盘)+梅花申时天泽履上九「视履考祥,其旋元吉」→兑为泽、互风火家人，只作仓位结构闸门。三公司10:08快照：strong=002/006/010，conflict=005必弃，soft=003/004/011。定案=有效6场全双选+弃选4场，0胆0单选，实下不加深穿盘。💰184=混选20+北单20+足彩128+任九16，混选与北单不重复球队。⚠️仅供娱乐参考，不构成投注建议。';
const dailyPost={ title:'周二10场：跟住互证，但不追穿盘', content:'今天池面是两场亚冠和八场欧冠。最容易误判的是把主胜直接当成让球大胜：科莫、阿森纳、曼城、莱比锡都有主胜依据，但盘口已经很深，所以方向全部双选，实下不做-1.5/-1.75。\n\n博德闪耀升盘却出现客队低水，触发conflict，直接弃选。大田虽然strong主3，但亚冠连续被零封，1.31太满，也不硬追。真正的混选只留上海海港主胜和贝蒂斯客胜，北单另用莱比锡让-1的3/1覆盖净胜一球与两球以上，两张票不重复球队。\n\n足彩26169期今晚22点停售，64注128元加任九16元，冲突场继续双选。仅供娱乐参考，不构成投注建议。' };
const day={ date:DATE, dayPillar:'丙午年·己亥月·壬寅日', dayNote, matches, dailyPost, plan, betPlan, slot8, dream7,
  asian7:null, ou2:null, asianPool, score3, beidan310, zucai310,
  bank:{ stake:40+zuStakes*2+16, ret:null, net:null }, review:'', updates:[{ tag:'11-24 17:xx 建池(三公司10:08快照)', text:'有效6场全双选+弃选4场，0胆0单选；005 conflict必弃。混选003×010，北单031让-1选3/1，不重复球队；足彩26169期64注128+任九16。后续改判必须登记updates并同步betPlan/腿级conf/note。' }] };
days.unshift(day);
const header='/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\n';
fs.writeFileSync(file, header+'const PREDICTION_DAYS = '+JSON.stringify(days,null,1)+';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n','utf8');
console.log('✓ 已写入 '+DATE+'：'+matches.length+'场，有效6/弃选4，💰'+day.bank.stake+'，混选约'+comboOdds.toFixed(1)+'倍，足彩'+zuStakes+'注');
