/* 11-22 池比分盯梢: 18 场(竞彩周日001-018)
   ESPN 主通道(kor.1/ned.1/ita.1/eng.2/esp.1/ger.1/eng.1/nor.1/fra.1, date=20261122) + 出奇比分兜底。
   用法: node tools/_live1122.js [--probe] */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const SKILL = path.join(process.env.HOME || process.env.USERPROFILE, '.agents', 'skills', 'football-result-collect', 'espn_score.js');
const probe = process.argv.includes('--probe');
const LEAGUES = {
  '周日001': 'kor.1',
  '周日002': 'kor.1',
  '周日003': 'ned.1',
  '周日004': 'ita.1',
  '周日005': 'eng.2',
  '周日006': 'esp.1',
  '周日007': 'ned.1',
  '周日008': 'ita.1',
  '周日009': 'ita.1',
  '周日010': 'ger.1',
  '周日011': 'esp.1',
  '周日012': 'eng.1',
  '周日013': 'ger.1',
  '周日014': 'ita.1',
  '周日015': 'nor.1',
  '周日016': 'ita.1',
  '周日017': 'fra.1',
  '周日018': 'esp.1'
};
const TEAM = {
  '金泉尚武': 'Gimcheon Sangmu',
  '济州SK': 'Jeju',
  '光州FC': 'Gwangju',
  '富川FC': 'Bucheon',
  '特温特': 'Twente',
  '威廉二世': 'Willem II',
  '尤文图斯': 'Juventus',
  '威尼斯': 'Venezia',
  '伯恩利': 'Burnley',
  '布莱克本': 'Blackburn',
  '巴塞罗那': 'Barcelona',
  '比利亚雷亚尔': 'Villarreal',
  '鹿特丹斯巴达': 'Sparta Rotterdam',
  '阿尔克马尔': 'AZ Alkmaar',
  '博洛尼亚': 'Bologna',
  '乌迪内斯': 'Udinese',
  '萨索洛': 'Sassuolo',
  '热那亚': 'Genoa',
  '奥格斯堡': 'Augsburg',
  '美因茨': 'Mainz',
  '桑坦德竞技': 'Racing Santander',
  '皇家社会': 'Real Sociedad',
  '利物浦': 'Liverpool',
  '曼彻斯特联': 'Manchester United',
  '云达不莱梅': 'Werder Bremen',
  '汉堡': 'Hamburg SV',
  'AC米兰': 'AC Milan',
  '弗罗西诺内': 'Frosinone',
  '萨普斯堡': 'Sarpsborg',
  '利勒斯特罗姆': 'Lillestrom',
  '亚特兰大': 'Atalanta',
  '国际米兰': 'Internazionale',
  '马赛': 'Marseille',
  '勒芒': 'Le Mans',
  '赫塔费': 'Getafe',
  '马德里竞技': 'Atlético Madrid'
};
const ESPN_DATE = {};
for (const id of Object.keys(LEAGUES)) ESPN_DATE[id] = '20261122';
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
  const p = path.join(__dirname, 'cq_1122.json');
  if (!fs.existsSync(p) || Date.now() - fs.statSync(p).mtimeMs > 3 * 3600e3) {
    try { execSync('node "' + path.join(__dirname, '_cq_fetch.js') + '" 1122', { timeout: 60000 }); } catch (e) {}
  }
  try { return JSON.parse(fs.readFileSync(p, 'utf8')).matches || []; } catch (e) { return []; }
}
function cqScore(mm) {
  const rows = cqSnap().filter(r => {
    if (String(r.status) !== '30') return false;
    const t = String(r.time || '');
    const dayOk = t.startsWith('2026-11-22') ? Number(t.slice(11, 13)) >= 12 : t.startsWith('2026-11-23') ? Number(t.slice(11, 13)) < 12 : false;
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
  const days = JSON.parse(m[3]), day = days.find(d => d.date === '2026-11-22');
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
