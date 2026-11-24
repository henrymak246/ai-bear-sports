/* tools/_patch1122_0040.js — 11-23 00:40 赛中结算(ESPN 已核 003-010, 幂等) */
'use strict';
const fs = require('fs');
const path = require('path');
const S = require(path.join(__dirname, '..', 'stats.js'));
const J = require(path.join(__dirname, '..', 'miniprogram', 'utils', 'judge.js'));
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-22');
if (!d) throw new Error('无 2026-11-22');
const SCORES = { '周日003': '2-1', '周日004': '4-0', '周日005': '2-2', '周日006': '3-2', '周日007': '1-5', '周日008': '1-1', '周日009': '0-2', '周日010': '3-1' };
let touched = 0;
const setIf = (o, k, v) => { if (o && JSON.stringify(o[k]) !== JSON.stringify(v)) { o[k] = v; touched++; } };
const findM = id => d.matches.find(m => m.id === id);
for (const [id, sc] of Object.entries(SCORES)) {
  const m = findM(id); if (!m) throw new Error('无 ' + id);
  if (m.finalScore && m.finalScore !== sc) throw new Error(id + ' 赛果冲突 ' + m.finalScore + ' vs ' + sc);
  setIf(m, 'finalScore', sc);
}
const findByRef = ref => d.matches.find(m => String(ref).includes(m.home) && String(ref).includes(m.away)) || d.matches.find(m => String(ref).includes(m.id));
function ahResult(pick, m) { const home = String(pick).includes(m.home); return J.judgeAh(pick, m.finalScore, home ? 'home' : 'away'); }
for (const l of d.asianPool.legs) {
  const m = findByRef(l.match); if (!m || !m.finalScore) continue;
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', ahResult(l.pick, m));
}
for (const slot of Object.values(d.slot8 || {})) {
  for (const l of (slot.asian && slot.asian.legs) || []) {
    const m = findByRef(l.match); if (!m || !m.finalScore) continue;
    setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', ahResult(l.pick, m));
  }
}
const night = d.slot8.night.asian;
if (night.legs.length === 1 && night.legs[0].id === '周日009' && night.legs[0].result === 'hit') setIf(night, 'result', 'hit');
function bdResult(l, score) {
  const s = S.parseScore(score), h = parseInt(l.handicap, 10) || 0, adj = s.home + h;
  const actual = adj > s.away ? '3' : adj < s.away ? '0' : '1';
  return String(l.pick).split('/').includes(actual) ? 'hit' : 'miss';
}
for (const l of d.beidan310.legs) {
  const m = findByRef(l.match); if (!m || !m.finalScore) continue;
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', bdResult(l, m.finalScore));
}
setIf(d.beidan310, 'result', d.beidan310.legs.every(l => l.result === 'hit') ? 'hit' : d.beidan310.legs.some(l => l.result === 'miss') ? 'miss' : null);
for (const l of d.score3.legs) {
  const m = findByRef(l.match); if (!m || !m.finalScore) continue;
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', l.pick.some(p => p.replace(':', '-') === m.finalScore) ? 'hit' : 'miss');
}
for (const l of d.dream7.legs) {
  const m = findByRef(l.match); if (!m || !m.finalScore) continue;
  const s = S.parseScore(m.finalScore), home = String(l.pick).includes(m.home), h = Number(m.spHandicap) || 0;
  const ah = home ? s.home + h : s.home, aa = home ? s.away : s.away - h;
  const hit = /让球主胜/.test(l.pick) ? ah > aa : /让球客胜/.test(l.pick) ? aa > ah : null;
  if (hit == null) continue;
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', hit ? 'hit' : 'miss');
}
/* 足彩已确定断票: 第2腿奥格斯堡单1实3-1, 第4腿博洛尼亚单3实1-1; 任九含博洛尼亚3同步灭 */
const z = d.zucai310;
for (const l of z.legs) {
  const m = findByRef(l.match); if (!m || !m.finalScore) continue;
  const r = bdResult({ pick: l.pick, handicap: 0 }, m.finalScore);
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', r);
}
setIf(z, 'result', 'miss'); setIf(z.rensuan9, 'result', 'miss');
setIf(z, 'note', String(z.note).split('【00:40赛判】')[0] + '【00:40赛判】第2腿奥格斯堡单1实3-1、第4腿博洛尼亚单3实1-1，14场票确定灭；任九含博洛尼亚单3，亦确定灭。其余未完腿继续回填。');
for (const r of d.betPlan.rows) {
  if (/热那亚/.test(r.detail)) setIf(r, 'result', 'hit');
  if (/胜负彩/.test(r.name)) setIf(r, 'result', 'miss');
}
const card = n => (d.plan || []).find(p => p.name === n);
const cz = card('🌍 胜负彩'); if (cz) setIf(cz, 'result', 'miss');
const tag = '11-23 00:40 赛中结算(003-010)';
const text = 'ESPN核验完赛: 003特温特2-1/004尤文4-0/005伯恩利2-2/006巴萨3-2/007鹿斯巴达1-5阿尔克马尔/008博洛尼亚1-1/009萨索洛0-2热那亚/010奥格斯堡3-1。有效方向已赛6场5红1黑(001金泉黑; 002/003/004/006/009红)。★实投: 夜场热那亚-0单腿全赢, 按1.88回37.60; 北单首腿254热那亚1/0红, 余利物浦/萨普斯堡待赛; 混选两腿均待赛; 深夜国米待赛。★足彩第2腿奥格斯堡单1与第4腿博洛尼亚单3已黑, 14场票及任九均确定灭。011桑坦德当前2-2未完场不采用。bank终值待全部实投完赛后结算。';
const i = (d.updates || []).findIndex(u => u.tag === tag);
if (i >= 0) setIf(d.updates[i], 'text', text); else { (d.updates = d.updates || []).push({ tag, text }); touched++; }
if (process.env.DRY === '1') { console.log('DRY ok', { touched, filled: Object.keys(SCORES).filter(id => findM(id).finalScore === SCORES[id]).length, night: night.result, bd: d.beidan310.legs.map(l => l.result), zc: z.result, rs: z.rensuan9.result }); process.exit(0); }
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n', 'utf8');
console.log('✓ 00:40 赛中结算 touched=' + touched);
