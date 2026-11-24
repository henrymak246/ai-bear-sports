/* 11-20 池比分盯梢: 8 场(澳超 1[16:40]+日职 2[18:00]+德乙/荷乙/德甲/法甲/西甲 5[11-21 01:30-04:00])
   ESPN 主通道(aus.1 / jpn.1 / ger.2 / ned.2 / ger.1 / fra.1 / esp.1, ESPN date=20261120)
   +出奇比分兜底(跨中日界线窗口: 11-20 12:00 起 至 11-21 12:00 前)。
   用法: node tools/_live1120.js [--probe] */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const SKILL = path.join(process.env.HOME || process.env.USERPROFILE, '.agents', 'skills', 'football-result-collect', 'espn_score.js');
const probe = process.argv.includes('--probe');
const LEAGUES = {
  '周五001': 'aus.1', '周五002': 'jpn.1', '周五003': 'jpn.1', '周五004': 'ger.2',
  '周五005': 'ned.2', '周五006': 'ger.1', '周五007': 'fra.1', '周五008': 'esp.1'
};
const TEAM = {
  '西悉尼': 'Western Sydney Wanderers', '阿德莱德': 'Adelaide United',
  '柏太阳神': 'Kashiwa Reysol', '千叶市原': 'JEF United',
  '鹿岛鹿角': 'Kashima Antlers', '清水鼓动': 'Shimizu S-Pulse',
  '比勒费': 'Arminia Bielefeld', '马格德堡': 'Magdeburg',
  '登博思': 'Den Bosch', '芬洛': 'Venlo',
  '拜仁': 'Bayern Munich', '科隆': 'Cologne',
  '特鲁瓦': 'Troyes', '勒阿弗尔': 'Le Havre',
  '毕尔巴鄂': 'Athletic Club', '西班牙人': 'Espanyol'
};
const ESPN_DATE = {};
for (const id of Object.keys(LEAGUES)) ESPN_DATE[id] = '20261120';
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
  const p = path.join(__dirname, 'cq_1120.json');
  if (!fs.existsSync(p) || Date.now() - fs.statSync(p).mtimeMs > 3 * 3600e3) {
    try { execSync('node "' + path.join(__dirname, '_cq_fetch.js') + '" 1120', { timeout: 60000 }); } catch (e) {}
  }
  try { return JSON.parse(fs.readFileSync(p, 'utf8')).matches || []; } catch (e) { return []; }
}
function cqScore(mm) {
  const rows = cqSnap().filter(r => {
    if (String(r.status) !== '30') return false;
    const t = String(r.time || '');
    const dayOk = t.startsWith('2026-11-20') ? Number(t.slice(11, 13)) >= 12 : t.startsWith('2026-11-21') ? Number(t.slice(11, 13)) < 12 : false;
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
  const days = JSON.parse(m[3]), day = days.find(d => d.date === '2026-11-20');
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
