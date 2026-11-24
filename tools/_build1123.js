/* tools/_build1123.js — 2026-11-23 周一薄池(15 场; 幂等)
   池面: 竞彩周一001-008 + 北单26117期 314/317/321/323/327/328/330。
   数据: 竞彩官方四彩池 11-23 晚间快照 + 500.com 北单 + 出奇 23:25 三公司盘口。
   门禁: strong 不逆资金 / conflict 必弃 / soft 不作胆或单选。
   缩量: 0胆0单选, 三张飞票不重复任何一队; 💰60=混选20+亚盘20+北单单关20。
   五式只作仓位结构闸门, 不作赛果证据。用法: node tools/_build1123.js */
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const had = require('./jc_had_1123.json');
const hhad = require('./jc_hhad_1123.json');
const crs = require('./jc_crs_1123.json');
const AH = require('./_ah_1123.json');
const FUND = require('./_ahfund_1123.json');
const BD = JSON.parse(fs.readFileSync(path.join(__dirname, 'bd500_1123.json'), 'utf8').replace(/^[^\[]*/, ''));
const DATE = '2026-11-23';
if (days.some(d => d.date === DATE)) { days.splice(days.findIndex(d => d.date === DATE), 1); console.log('重建 ' + DATE); }
const hadArr = had.matchList || had, hhadArr = hhad.matchList || hhad, crsArr = crs.matchList || crs;
const hadOf = id => { const x = hadArr.find(y => y.num === id); return x ? [Number(x.sp.h), Number(x.sp.d), Number(x.sp.a)] : null; };
const hhadOf = id => { const x = hhadArr.find(y => y.num === id); return x ? [Number(x.sp.h), Number(x.sp.d), Number(x.sp.a)] : null; };
const goalLineOf = id => { const x = hhadArr.find(y => y.num === id); return x ? Number(x.sp.goalLine) : null; };
const crsOf = (id, sc) => { const x = crsArr.find(y => y.num === id); const v = x && x.sp && x.sp[sc]; return v == null ? null : Number(v); };
const bdOf = n => BD.find(x => x.num === n) || null;
const bdId = id => id.replace('北单', '');
const ftext = id => { const f = FUND[id]; return f ? `${f.signal}${f.side ? ' ' + f.side + f.strength : ''}${f.move ? ' ' + f.move + '盘' : ''}` : '无信号'; };

/* d=方向, tag=统计口径, c=星级; sy 只写已取得的基本面/盘口证据与反证。 */
const M = [
  { id:'周一001', lg:'瑞超', time:'02:00', home:'厄格里特', away:'卡尔马', d:'放弃', tag:'弃选', c:1,
    sy:'弃选——基本面偏卡尔马，但三公司为 soft 主2且降盘，两个层面没有形成同向证据；不逆资金、也不把静态低水当必胜。',
    n:'竞彩主3.40/平3.45/客1.80；受半球主1.78/客2.00。' },
  { id:'周一002', lg:'瑞超', time:'02:00', home:'哈马比', away:'哥德堡', d:'主胜', tag:'双选', c:2,
    sy:'主胜(★2双选)——哈马比联赛5连胜、对哥德堡4连胜；三家公司两/两球半水位接近且同步升盘，none 不宣称跟资金。反证=官方只开让-2，主胜方向不等于净胜3球。',
    n:'官方无普通胜平负，仅让-2(主2.17/平3.70/客2.45)；亚盘两/两球半主1.88/客1.90。' },
  { id:'周一003', lg:'意甲', time:'03:45', home:'蒙扎', away:'佛罗伦萨', d:'客胜', tag:'双选', c:1,
    sy:'客胜(★1双选)——蒙扎4连败，佛罗伦萨实力与客场定价占优；受半球三公司均水且无互证，故只双选，不放大到穿盘。',
    n:'竞彩客1.60；受半球主1.90/客1.94，none。' },
  { id:'周一004', lg:'法乙', time:'03:45', home:'索肖', away:'敦刻尔克', d:'客胜', tag:'双选', c:2,
    sy:'客胜(★2双选)——敦刻尔克不败方向与 strong 客3 同向；澳彩/伟德由主让平/半退到平手且客低水，资金站客。反证=竞彩主胜2.46仍低于客胜2.76，必须兜平。',
    n:'平手主1.88/客1.82；strong 客3、降盘。' },
  { id:'周一005', lg:'英超', time:'04:00', home:'布伦特福德', away:'埃弗顿', d:'放弃', tag:'弃选', c:1,
    sy:'弃选——主场基本面有支持，但 strong 客3 与埃弗顿3连胜同向，且主队锋线停赛反证明确；两个叙事相撞，不硬选主也不逆资金。',
    n:'平/半主1.98/客1.86；strong 客3、降盘。' },
  { id:'周一006', lg:'西甲', time:'04:00', home:'莱万特', away:'埃尔切', d:'主胜', tag:'双选', c:2,
    sy:'主胜(★2双选)——主不败与 strong 主3 同向，三公司平/半均为主低水；反证=埃尔切客场防守与保级六分战平局风险，不让-1进实投。',
    n:'竞彩主1.73；平/半主1.88/客1.96；strong 主3。' },
  { id:'周一007', lg:'巴甲', time:'07:00', home:'博塔弗戈', away:'圣保罗', d:'放弃', tag:'弃选', c:1,
    sy:'弃选——双方赛季波动且情报完整度不足，三公司只有单一低水票、none，无法构成互证；不凭主场名气出方向。',
    n:'平/半主1.91/客1.87；none。' },
  { id:'周一008', lg:'美职', time:'09:00', home:'圣路易斯城', away:'洛杉矶FC', d:'放弃', tag:'弃选', c:1,
    sy:'弃选——本池信息完整度最低场之一；soft 主2且降盘只能作为降权信号，不能替代阵容与状态证据。',
    n:'平手主1.87/客1.91；soft 主2、降盘。' },
  { id:'北单314', lg:'丹超', time:'01:50', home:'布隆德比', away:'中日德兰', d:'客胜', tag:'双选', c:1, bd:'314',
    sy:'客胜(★1双选)——中日德兰14轮9胜5平不败、客场4胜3平，9月曾4-1胜布隆德比；反证=官方确认6人伤缺且进入10天4连客，布隆德比主场两连胜，只客不败。',
    n:'北单让0 SP 2.42/3.63/2.55；平手主1.88/客1.90，none。' },
  { id:'北单317', lg:'罗甲', time:'01:50', home:'塞普西', away:'布加勒斯特快速', d:'放弃', tag:'弃选', c:1, bd:'317',
    sy:'弃选——客队实力与北单客胜定价占优，但 soft 主2 的资金侧在主；方向不得逆资金，也不把相互冲突的两面硬合成主胜。',
    n:'北单让0 SP 3.66/3.31/1.92；受半/一主1.80/客2.00，soft 主2。' },
  { id:'北单321', lg:'西乙', time:'03:20', home:'休达', away:'阿尔梅里亚', d:'客胜', tag:'双选', c:2, bd:'321',
    sy:'客胜(★2双选)——休达14轮仅5分、10:32且联赛5连败，阿尔梅里亚14轮32分、近5场3胜2平；反证=客队Ely/Melamed/Pulido缺阵且休达上次主场曾3-2取胜，不作稳胆。',
    n:'北单让+1 SP 3.54/3.54/1.92；受半球主1.80/客1.98，none。' },
  { id:'北单323', lg:'法乙', time:'03:35', home:'南特', away:'格勒诺布尔', d:'放弃', tag:'弃选', c:0, bd:'323',
    sy:'弃选——南特只比榜尾区域多1分，Tati/Sow/Robinet伤缺且Doucouré停赛；soft 主3 又要求降权，南特-1的3/1不进实单。',
    n:'北单让-1 SP 1.45/4.07/6.64；一球主1.70/客2.00，soft 主3。' },
  { id:'北单327', lg:'阿职联', time:'03:50', home:'拉普拉塔体操', away:'纽维尔老男孩', d:'放弃', tag:'弃选', c:1, bd:'327',
    sy:'弃选(V4.12 conflict)——升盘与客队低水并存，conflict 客2；盘路矛盾场必须弃选。',
    n:'北单让0 SP 2.09/3.08/3.54；半球主1.99/客1.79，conflict 客2。' },
  { id:'北单328', lg:'巴西甲', time:'06:20', home:'巴西国际', away:'维多利亚', d:'主胜', tag:'双选', c:1, bd:'328',
    sy:'主胜(★1双选)——三公司主低水3/3，但 soft 主3、盘口降；保留主不败方向，降权且不进实投。',
    n:'北单让-1 SP 1.62/3.77/5.20；半/一主1.78/客2.00，soft 主3。' },
  { id:'北单330', lg:'巴西甲', time:'07:50', home:'桑托斯', away:'格雷米奥', d:'主胜', tag:'双选', c:1, bd:'330',
    sy:'主胜(★1双选)——strong 主2，格雷米奥客场胜率仅6%；反证=桑托斯近5个联赛主场1胜4平且有防线减员，格雷米奥两主力解禁、首回合曾3-2取胜，只观察不进实单。',
    n:'北单让-1 SP 1.61/4.10/4.72；半/一主1.77/客2.01，strong 主2。' }
];
function mk(m) {
  const north = m.id.startsWith('北单'), b = north ? bdOf(bdId(m.id)) : null;
  const a = AH[m.id] && AH[m.id].ah, ou = AH[m.id] && AH[m.id].ou;
  return {
    id:m.id, league:m.lg, time:m.time, home:m.home, away:m.away,
    direction:m.d, confidence:m.c, dirTag:m.tag,
    sp:north ? null : hadOf(m.id), spHandicap:north ? parseInt(b.handicap,10) : goalLineOf(m.id),
    hhad:north ? b.sp.map(Number) : hhadOf(m.id),
    ah:a ? { goals:String(a.goals), name:a.name, home:String(a.home), away:String(a.away) } : { goals:'', name:'待补', home:'—', away:'—' },
    ahPick:null, ahConf:null, ahFund:FUND[m.id] || null,
    ouOdds:ou ? { goals:String(ou.line), name:String(ou.line), over:String(ou.over), under:String(ou.under) } : { goals:'', name:'待补', over:'—', under:'—' },
    ouPick:null, ouConf:null, score:[], scoreSp:[], ttgSp:null,
    synthesis:m.sy, note:m.n + (FUND[m.id] ? ' 三公司=' + ftext(m.id) + '。' : ''),
    bdNum:m.bd || null
  };
}
const matches = M.map(mk), byId = Object.fromEntries(matches.map(m => [m.id,m]));
/* 亚盘全池留档；null=无星，只给盘口意见。 */
const AHP = {
  '周一001':['厄格里特+0.5',null], '周一002':['哈马比-2.25',1], '周一003':['佛罗伦萨-0.5',1],
  '周一004':['敦刻尔克-0',2], '周一005':['埃弗顿+0.25',1], '周一006':['莱万特-0.25',2],
  '周一007':['圣保罗+0.25',null], '周一008':['圣路易斯城-0',null], '北单314':['中日德兰-0',1],
  '北单317':['塞普西+0.75',1], '北单321':['阿尔梅里亚-0.5',2], '北单323':['格勒诺布尔+1',null],
  '北单327':['纽维尔老男孩+0.5',null], '北单328':['巴西国际-0.75',1], '北单330':['桑托斯-0.75',1]
};
for (const m of matches) { m.ahPick=AHP[m.id][0]; m.ahConf=AHP[m.id][1]; }

/* 比分仅展示 */
const SCORE = [
  { id:'周一003', picks:['0:1','1:2','1:1'] },
  { id:'周一004', picks:['0:1','1:1','1:2'] },
  { id:'周一006', picks:['1:0','1:1','2:1'] }
];
const score3 = { result:null, legs:SCORE.map(s => ({
  match:s.id+' '+byId[s.id].home+' vs '+byId[s.id].away, pick:s.picks,
  odds:s.picks.map(p => { const v=crsOf(s.id,p); return v==null?'—':v.toFixed(2); }), result:null, finalScore:null
})), note:'比分只展示不串关；每场三项，未开售场不硬填。' };

/* 混选2关20: 两场均有效且不与亚盘/北单实投票重复。 */
const COMBO = [
  { id:'周一003', pick:'客胜', odds:hadOf('周一003')[2], reason:'蒙扎4连败，佛罗伦萨客胜定价1.60；只取直盘。' },
  { id:'周一006', pick:'主胜', odds:hadOf('周一006')[0], reason:'strong 主3与主不败同向；保级战只取直盘。' }
];
const comboOdds = COMBO.reduce((n,l)=>n*l.odds,1);
const DREAM = [
  { id:'周一002', pick:'哈马比 让球主胜(-2)', odds:String(hhadOf('周一002')[0]), reason:'联赛5连胜+交锋4连胜的净胜3球幻想；官方仅让-2，展示不投注。' },
  { id:'周一006', pick:'莱万特 让球主胜(-1)', odds:String(hhadOf('周一006')[0]), reason:'strong 主3 的穿盘幻想；与直盘实投严格区分。' }
];
const dreamOdds=DREAM.reduce((n,l)=>n*Number(l.odds),1);
const dream7={ totalOdds:'约'+dreamOdds.toFixed(1)+'倍', result:null,
  legs:DREAM.map(l=>({ league:byId[l.id].league, match:byId[l.id].home+' vs '+byId[l.id].away, pick:l.pick, odds:l.odds, reason:l.reason, result:null, finalScore:null })),
  note:'高赔幻想关展示不投注；方向双选不得擅自加深为实投穿盘。' };
const toAsian = legs => legs.map(l=>({ id:l.id, match:l.id+' '+byId[l.id].home+' vs '+byId[l.id].away, league:byId[l.id].league, pick:l.pick, play:'亚盘', odds:l.odds, reason:l.reason, result:null }));
const lateAsianLegs=[{ id:'周一004', pick:'敦刻尔克-0', odds:'1.82', reason:'strong 客3；澳彩/伟德平/半退平手且客低水。单腿，不与混选或北单重复。' }];
const lateAsianOdds=lateAsianLegs.reduce((n,l)=>n*Number(l.odds),1);
const emptyAsian=()=>({ legs:[], cost:0, totalOdds:'0', result:null });
const emptyBd=()=>({ issue:'', legs:[], stakes:0, unit:2, cost:0, result:null });
const slot8={
  early:{ asian:emptyAsian(), beidan:emptyBd(), review:'早场(06:00-17:59)无池内开球场，空票。' },
  night:{ asian:emptyAsian(), beidan:emptyBd(), review:'夜场(18:00-23:59)无池内开球场，空票；不为凑票提前跨日。' },
  late:{ asian:{ legs:toAsian(lateAsianLegs), cost:20, totalOdds:lateAsianOdds.toFixed(1), result:null }, beidan:emptyBd(), review:'深夜15场集中01:50-09:00；实下仅敦刻尔克-0单腿20元，其他亚盘只留档。' }
};
const poolOrder=['周一004','周一006','北单330','周一002','周一003','周一005','北单323','北单328','北单317','北单321','周一001','周一007','周一008','北单314','北单327'];
const asianPool={ note:'亚盘腿池15场全覆盖；实下只有周一004敦刻尔克-0单腿20元，其余只展示。', legs:poolOrder.map((id,i)=>{
  const m=byId[id], ditched=m.dirTag==='弃选';
  return { rank:i+1, conf:m.ahConf, play:'亚盘让球', match:id+' '+m.home+' vs '+m.away+(ditched?'(弃选场资金/盘口留档)':''), pick:m.ahPick,
    odds:m.ah.home==='—'?'—':(m.ahPick.includes(m.home)?m.ah.home:m.ah.away), note:m.sy+(id==='周一004'?' 实下。':' 只展示。'), result:null };
}) };
const BDLEGS=[
  { id:'北单321', pick:'1/0', note:'休达让+1取1/0=阿尔梅里亚90分钟客胜：休达14轮5分+5连败，阿尔梅里亚14轮32分；不含原始平局。' }
];
const beidan310={ issue:'26117', result:null, legs:BDLEGS.map(l=>{
  const m=byId[l.id], b=bdOf(bdId(l.id));
  return { bdNum:bdId(l.id), match:l.id+' '+m.home+' vs '+m.away, league:m.league, pick:l.pick, odds:b.sp.join('/'), handicap:b.handicap, note:l.note, result:null, finalScore:null };
}), stakes:2, unit:10, cost:20, note:'单关1腿双选2注×2元×5倍=20元；只取研究首选321，不与混选或亚盘实下重复。' };
const betPlan={ total:60, note:'薄池缩量；比分与梦想只展示。三张飞票无任何重复球队，避免同一风险源重复归零。',
  rows:[
    { rank:1, tier:'稳定', name:'混选 2 关', detail:'003 佛罗伦萨 客胜 1.60 / 006 莱万特 主胜 1.73', stake:20, odds:comboOdds.toFixed(1), payout:(20*comboOdds).toFixed(1), result:null },
    { rank:2, tier:'深夜', name:'亚盘 1 腿', detail:'敦刻尔克-0 (1.82)', stake:20, odds:lateAsianOdds.toFixed(1), payout:(20*lateAsianOdds).toFixed(1), result:null },
    { rank:3, tier:'北单', name:'北单 26117 期 单关5倍', detail:'321 休达 让+1 1/0(阿尔梅里亚客胜)', stake:20, odds:'2注×5倍', payout:'以开奖 SP 为准', result:null }
  ] };
const plan=[
  { market:'jc', name:'🎯 胜平负', pct:'0胆0单选 有效8场 弃选7场', result:null,
    text:'有效8场全双选：主侧002/006/328/330，客侧003/004/314/321。弃选=001(基本面与soft资金不一致)/005(主场叙事对strong客)/007(none且信息不足)/008(soft且信息不足)/317(基本面客优但soft资金在主)/323(伤停+soft降权)/327(conflict必弃)。0胆0单选；002官方仅让-2，无普通胜平负。' },
  { market:'jc', name:'🔵 双选方向', pct:'8场全双选', result:null,
    text:'★2=002哈马比主胜/004敦刻尔克客胜/006莱万特主胜/321阿尔梅里亚客胜；★1=003佛罗伦萨客胜/314中日德兰客胜/328巴西国际主胜/330桑托斯主胜。双选均兜平，主胜不等于让球穿盘。' },
  { market:'jc', name:'🌏 亚洲让球', pct:'腿池15腿 实下1腿', result:null,
    text:'出奇23:25三公司盘口已覆盖15场。实下仅周一004敦刻尔克-0单腿20元(strong客3)；其他14腿只留档。soft场001/008/317/323/328不作胆或单选，327 conflict弃选。' },
  { market:'jc', name:'🟣 大小盘', pct:'弃', result:null,
    text:'大小弃：虽有23:25 OU快照，但缺乏基本面与盘路双证；不沿用单日水位硬凑大小串。' },
  { market:'jc', name:'🏅 比分', pct:'3场×3', result:null,
    text:'只展示：003蒙扎0:1/1:2/1:1；004索肖0:1/1:1/1:2；006莱万特1:0/1:1/2:1。' },
  { market:'bd', name:'🀄 北单310', pct:'26117期 单关2注5倍20元', result:null,
    text:'只取赛前研究首选321：休达让+1选1/0=阿尔梅里亚90分钟客胜(不含原始平局)，2注×2元×5倍=20元；与混选、亚盘实下不重复球队。314为第三备选但不加票，323/327/328/330不进实单。' },
  { market:'jc', name:'🌍 胜负彩', pct:'无新期', result:null,
    text:'今日无足彩新期；26169为11-25欧冠期，不能挂到11-23账上。' },
  { market:'jc', name:'💰 投注建议', pct:'方案60元', result:null,
    text:'💰60=混选2关20(佛罗伦萨客胜×莱万特主胜≈'+comboOdds.toFixed(1)+')+深夜亚盘单腿20(敦刻尔克-0 1.82)+北单26117期单关5倍20(休达+1选1/0=阿尔梅里亚客胜)。三票不重复球队；0胆0单选，大小弃，比分/梦想只展示。' }
];
const dayNote='★11-23周一薄池=15场(竞彩周一001-008+北单26117期7场补足)，开球集中11-24 01:50-09:00；周二欧冠004-011归11-24，不混入。五式=辛丑日(巨门禄·太阳权·文曲科·文昌忌)+梅花子时地天泰六三→地泽临、互雷泽归妹，只作仓位结构闸门。三公司23:25快照15/15覆盖：strong=004客3/005客3/006主3/330主2；conflict=327必弃；soft=001/008/317/323/328。定案=有效8场全双选+弃选7场，0胆0单选；北单研究首选321阿尔梅里亚客胜，323伤停+soft弃选。💰60=混选20+亚盘20+北单单关20，三票不重复球队；无足彩新期，大小弃。⚠️仅供娱乐参考，不构成投注建议。';
const dailyPost={ title:'周一15场薄池：只留三张不重复的票', content:'今天是15场薄池，且全部集中在后半夜。盘口最重要的不是低水，而是有没有互证：北单327升盘却站客队低水，触发conflict，即使基本面偏主不败也直接弃选；001和005的基本面与资金叙事没有对齐，也不硬选。\n\n实投缩到60元。混选用佛罗伦萨客胜和莱万特主胜；亚盘只留敦刻尔克平手单腿；北单只取研究首选321，休达+1选1/0，实际表达阿尔梅里亚90分钟客胜，原始平局不含在内。三张票不重复任何球队，避免再出现同一队同时拖死两张票。哈马比虽然主胜方向较强，但官方只开让-2，主胜与净胜三球必须分开。\n\n0胆0单选，大小球继续放弃，比分和梦想只展示。仅供娱乐参考，不构成投注建议。' };
const day={ date:DATE, dayPillar:'丙午年·己亥月·辛丑日', dayNote, matches, dailyPost, plan, betPlan, slot8, dream7,
  asian7:null, ou2:null, asianPool, score3, beidan310, zucai310:null,
  bank:{ stake:60, ret:null, net:null }, review:'', updates:[{ tag:'11-23 23:5x 建池(三公司23:25快照)', text:'15场三公司盘口齐全。定案有效8场全双选+弃选7场，0胆0单选；327 conflict必弃，soft场不作胆/单选。北单研究后321改阿尔梅里亚客胜、314改中日德兰客不败、323弃选，317因资金门禁弃选。💰60三票不重复球队。无足彩新期；后续临场若改判必须登记updates，并同步betPlan/腿级conf与note。' }] };
days.unshift(day);
const header='/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\n';
fs.writeFileSync(file, header+'const PREDICTION_DAYS = '+JSON.stringify(days,null,1)+';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n','utf8');
console.log('✓ 已写入 '+DATE+'：'+matches.length+'场，有效8/弃选7，💰60，混选约'+comboOdds.toFixed(1)+'倍');
