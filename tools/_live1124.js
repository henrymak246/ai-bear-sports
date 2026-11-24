/* 11-24 池比分盯梢: 10 场(竞彩周二002-011)
   ESPN 主通道(date=20261124, ESPN 赛历日) + 出奇比分兜底。
   用法: node tools/_live1124.js [--probe] */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const SKILL = path.join(process.env.HOME || process.env.USERPROFILE, '.agents', 'skills', 'football-result-collect', 'espn_score.js');
const probe = process.argv.includes('--probe');
const LEAGUES = {
  '周二002': 'afc.champions', '周二003': 'afc.champions',
  '周二004': 'uefa.champions', '周二005': 'uefa.champions', '周二006': 'uefa.champions',
  '周二007': 'uefa.champions', '周二008': 'uefa.champions', '周二009': 'uefa.champions',
  '周二010': 'uefa.champions', '周二011': 'uefa.champions'
};
const TEAM = {
  '大田韩亚市民': 'Daejeon Hana Citizen FC', '北京国安': 'Beijing Guoan',
  '上海海港': 'Shanghai Port FC', '布里兰': 'Buriram United',
  '加拉塔萨雷': 'Galatasaray', '阿斯顿维拉': 'Aston Villa',
  '博德闪耀': 'Bodo/Glimt', 'LASK林茨': 'LASK Linz',
  '科莫': 'Como', '雅典AEK': 'AEK Athens',
  'RB莱比锡': 'RB Leipzig', '朗斯': 'Lens',
  '阿森纳': 'Arsenal', '多特蒙德': 'Borussia Dortmund',
  '曼彻斯特城': 'Manchester City', '那不勒斯': 'Napoli',
  '布拉迪斯拉发': 'Slovan Bratislava', '皇家贝蒂斯': 'Real Betis',
  '费耶诺德': 'Feyenoord Rotterdam', '波尔图': 'FC Porto'
};
const ESPN_DATE = {};
for (const id of Object.keys(LEAGUES)) ESPN_DATE[id] = '20261124';
function runEspn(lg, date, home, away) {
  if (!lg) return null;
  try {
    const out = execSync(`node "${SKILL}" find ${lg} ${date} "${home}" "${away}"`, { encoding: 'utf8', timeout: 30000 });
    const m = out.match(/(\d+)\s*-\s*(\d+)/);
    if (/FULL_TIME|FT|FINAL/.test(out) && m) return { home: +m[1], away: +m[2] };
    return null;
  } catch (e) { return null; }
}
function cqSnap() {
  const p = path.join(__dirname, 'cq_1124.json');
  if (!fs.existsSync(p) || Date.now() - fs.statSync(p).mtimeMs > 3 * 3600e3) {
    try { execSync('node "' + path.join(__dirname, '_cq_fetch.js') + '" 1124', { timeout: 60000 }); } catch (e) {}
  }
  try { return JSON.parse(fs.readFileSync(p, 'utf8')).matches || []; } catch (e) { return []; }
}
function cqScore(mm) {
  const rows = cqSnap().filter(r => {
    if (String(r.status) !== '30') return false;
    const t = String(r.time || '');
    const dayOk = t.startsWith('2026-11-24') ? Number(t.slice(11, 13)) >= 12 : t.startsWith('2026-11-25') ? Number(t.slice(11, 13)) < 12 : false;
    if (!dayOk) return false;
    const sc = r.score || (r.hs != null && r.as != null ? r.hs + '-' + r.as : null);
    if (!sc || !/^\d+-\d+$/.test(String(sc))) return false;
    return String(r.label) === mm.id || (String(r.home).indexOf(mm.home) >= 0 && String(r.away).indexOf(mm.away) >= 0);
  });
  for (const r of rows) {
    const sc = r.score || (r.hs + '-' + r.as);
    return { home: +String(sc).split('-')[0], away: +String(sc).split('-')[1] };
  }
  return null;
}
function main() {
  const code = fs.readFileSync(file, 'utf8');
  const m = code.match(/^([\s\S]*?)(const PREDICTION_DAYS\s*=\s*)([\s\S]*?)(;\s*\n\s*if \(typeof module[\s\S]*)$/);
  if (!m) { console.error('parse failed'); process.exit(1); }
  const days = JSON.parse(m[3]), day = days.find(d => d.date === '2026-11-24');
  if (!day) { console.error('no day'); process.exit(1); }
  let filled = 0;
  for (const mm of day.matches) {
    if (mm.finalScore) continue;
    const lg = LEAGUES[mm.id];
    let sc = null;
    if (lg && TEAM[mm.home] && TEAM[mm.away]) sc = runEspn(lg, ESPN_DATE[mm.id], TEAM[mm.home], TEAM[mm.away]);
    if (!sc) sc = cqScore(mm);
    if (sc) { mm.finalScore = sc.home + '-' + sc.away; filled++; console.log(mm.id, mm.home, 'vs', mm.away, '=>', sc.home + '-' + sc.away); }
    else if (probe) console.log('[probe]', mm.id, mm.home, 'vs', mm.away);
  }
  if (filled) {
    fs.writeFileSync(file, m[1] + m[2] + JSON.stringify(days, null, 1) + m[4], 'utf8');
    console.log('✓ 回填 ' + filled + ' 场');
  } else console.log('无新赛果');
}
main();
