#!/usr/bin/env bash
# Kiểm trước khi deploy: cú pháp JS, file được trỏ tới có thật, không lộ IP/key.
set -euo pipefail
cd "$(dirname "$0")/.."
for d in site/aws site/cloudflare site/mang; do
  cat $(grep -oE 'src="[^"]+\.js"' "$d/index.html" | sed -E 's/src="(.*)"/'"${d//\//\\/}"'\/\1/') > /tmp/all.js
  node --check /tmp/all.js
  for f in $(grep -oE '(src|href)="[^"/:#]+\.(js|css)"' "$d/index.html" | sed -E 's/.*="(.*)"/\1/'); do test -f "$d/$f" || { echo "Thiếu $d/$f"; exit 1; }; done
done
# Chạy thử dữ liệu trang Cloudflare: mọi mục phải dựng ra HTML (chuỗi). node --check không bắt được lỗi chèn sai vị trí.
node -e "
const fs=require('fs'); global.window={addEventListener(){}};
eval(fs.readFileSync('site/cloudflare/data.js','utf8')+fs.readFileSync('site/cloudflare/zone.js','utf8')+';globalThis.P=PAGES;');
const bad=[]; P.forEach(p=>p.sections.forEach(s=>{ if(typeof s.html!=='string') bad.push(p.id+'/'+s.h); }));
const imgs=[...(fs.readFileSync('site/cloudflare/data.js','utf8')+fs.readFileSync('site/cloudflare/zone.js','utf8')).matchAll(/shot\\('([^']+)'/g)].map(m=>m[1]).filter(f=>!fs.existsSync('site/cloudflare/img/'+f+'.png'));
if(bad.length||imgs.length){ console.log('Mục hỏng:',bad,'Ảnh thiếu:',imgs); process.exit(1);} console.log('PAGES', P.length, 'OK');"
# Chạy thử dữ liệu và công cụ trang Mạng: mọi mục dựng ra HTML; phép tính subnet đúng vài đáp án đã biết.
node -e "
const fs=require('fs'); global.window={addEventListener(){}};
eval(['data.js','data-subnet.js','data-congty.js','data-helpdesk.js','tools.js'].map(f=>fs.readFileSync('site/mang/'+f,'utf8')).join('\n')+';globalThis.P=PAGES;globalThis.T=TOOLS;');
const bad=[]; P.forEach(p=>p.sections.forEach(s=>{ if(typeof s.html!=='string') bad.push(p.id+'/'+s.h); }));
const ids=P.map(p=>p.id); if(new Set(ids).size!==ids.length) bad.push('id trùng');
const t=T._test, n=(s)=>{const r=t.parse(s), x=t.info(r.ip,r.p); return [t.intToIp(x.net), t.intToIp(x.bc), x.usable].join(' ');};
const want={'192.168.10.130/26':'192.168.10.128 192.168.10.191 62','172.16.5.200 255.255.252.0':'172.16.4.0 172.16.7.255 1022','10.10.10.10/28':'10.10.10.0 10.10.10.15 14','10.0.0.1/8':'10.0.0.0 10.255.255.255 16777214','192.168.1.1/32':'192.168.1.1 192.168.1.1 1'};
for(const k in want){ if(n(k)!==want[k]) bad.push('tính sai '+k+': '+n(k)); }
if(!t.parse('1.2.3.4 255.0.255.0').err) bad.push('mask lỗi không bị bắt');
if(t.freeBlocks(t.ipToInt('10.20.3.0'),t.ipToInt('10.20.3.255')).join()!=='10.20.3.0/24') bad.push('freeBlocks sai');
if(bad.length){ console.log('Trang Mạng hỏng:',bad); process.exit(1);} console.log('Mạng PAGES', P.length, 'OK');"
# IP trong site/: chỉ cho phép dải nội bộ, dải đặc biệt, dải dành cho tài liệu, vài DNS công cộng, và địa chỉ viết dạng CIDR (có /n).
# Bắt từng địa chỉ (không bắt theo dòng) để một dòng có IP hợp lệ không che IP lạ nằm cùng dòng.
LAI=$(grep -rhoE '([0-9]{1,3}\.){3}[0-9]{1,3}(/[0-9]{1,2})?' site --include=*.js --include=*.html | grep -v / | sort -u \
  | grep -vE '^(10|127|0|255)\.|^169\.254\.|^192\.168\.|^172\.(1[6-9]|2[0-9]|3[01])\.|^100\.(6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7])\.|^2(2[4-9]|3[0-9]|4[0-9]|5[0-4])\.|^192\.0\.2\.|^198\.51\.100\.|^203\.0\.113\.' \
  | grep -vxE '8\.8\.8\.8|8\.8\.4\.4|1\.1\.1\.1|1\.0\.0\.1|9\.9\.9\.9' || true)
if [ -n "$LAI" ]; then echo "Có IP lạ trong site/:"; echo "$LAI"; grep -rnF "$(echo "$LAI" | head -1)" site | head -3; exit 1; fi
if grep -rnE 'AKIA[0-9A-Z]{16}|-----BEGIN|Bearer [A-Za-z0-9_-]{20,}' site; then echo "Có thứ giống secret"; exit 1; fi
echo "check OK"
