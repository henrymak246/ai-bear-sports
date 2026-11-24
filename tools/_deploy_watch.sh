#!/bin/bash
# 小熊站: 本机 → 东京服务器 盯梢脚本部署(每日建日后跑一次; ssh config 别名 tokyo-via-proxy 走 10809 代理)
# 用法: bash tools/_deploy_watch.sh [MMDD ...]   (无参数=今天+昨天)
# 传送: tools/_live<MMDD>*.js + tools/_review<MMDD>.js + tools/_d<MMDD>/ 目录 + data/predictions.js(回填基准) + stats.js(判定库)
set -e
cd "$(dirname "$0")/.."
DAYS=${@:-$(date +%m%d) $(date -d yesterday +%m%d)}
for D in $DAYS; do
  for f in tools/_live${D}.js tools/_live${D}_espn.js tools/_review${D}.js; do
    [ -f "$f" ] && scp -q "$f" tokyo-via-proxy:/root/football/tools/
  done
  [ -d "tools/_d${D}" ] && scp -q -r "tools/_d${D}" tokyo-via-proxy:/root/football/tools/
done
# 数据基准与判定库(每次必传, 防分叉: 服务器回填以最新本机版为底)
scp -q data/predictions.js tokyo-via-proxy:/root/football/data/
scp -q stats.js tokyo-via-proxy:/root/football/
# 小程序判定/ESPN 映射也需同步, 否则远端复盘函数与每日队名会落后
scp -q miniprogram/utils/judge.js tokyo-via-proxy:/root/football/miniprogram/utils/
scp -q miniprogram/utils/espn_matches.js tokyo-via-proxy:/root/football/miniprogram/utils/
echo "✓ 部署完成: $DAYS"
