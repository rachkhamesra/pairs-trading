#!/usr/bin/env bash
# Reruns every test from the frozen data, rebuilds the workbooks and does the separate Python recounts. Needs node 20+, python3, pandas, openpyxl.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p workbooks logs
j(){ echo "$1"; n=$(echo "$*" | tr ' /' '__'); node --max-old-space-size=6000 "$@" > "logs/$n.txt"; }
j rank.js; j rule.js; j walk.js; j walk2.js; j walkx.js
j dbl.js linked; j dbl.js all; j tight.js linked; j tight.js all; j next3.js; j jump.js linked; j jump.js all
j bb.js; j bb2.js; j bbs.js; j cool.js; j pre.js; j wid.js; j base.js; j one.js
node -e "const {sim}=require('./bbs.js'),{LIST}=require('./bb.js');require('fs').writeFileSync('t275.json',JSON.stringify(LIST.flatMap(x=>sim(x.a,x.b,{k:1.95,mv:2.75}))))"
j explorer.js
for f in book*.py verify*.py; do echo "$f"; python3 "$f" > "logs/$f.txt"; done
node check_page_rules.js
node summary.js
