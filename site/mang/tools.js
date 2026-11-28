// Công cụ trên trang "Công cụ tính subnet": tính một mạng và chia VLSM. Tính bằng số nguyên 32 bit không dấu (>>> 0).
const TOOLS = {};
(function () {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (n) => n.toLocaleString('vi-VN');
  const ipToInt = (s) => {
    const p = String(s).trim().split('.');
    if (p.length !== 4) return null;
    let n = 0;
    for (const x of p) { if (!/^\d{1,3}$/.test(x) || +x > 255) return null; n = n * 256 + +x; }
    return n >>> 0;
  };
  const intToIp = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  const maskOf = (p) => (p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0);
  const prefixOfMask = (m) => { let p = 0; while (p < 32 && ((m >>> (31 - p)) & 1)) p++; return maskOf(p) === m ? p : null; };

  // "192.168.1.10/26", "192.168.1.10 255.255.255.192"
  function parse(str) {
    const s = String(str).trim().replace(/\s+/g, ' ');
    let m = s.match(/^([\d.]+) ?\/ ?(\d{1,2})$/), ip, p;
    if (m) { ip = ipToInt(m[1]); p = +m[2]; }
    else if ((m = s.match(/^([\d.]+) ([\d.]+)$/))) {
      ip = ipToInt(m[1]); const mk = ipToInt(m[2]);
      p = mk === null ? null : prefixOfMask(mk);
      if (p === null) return { err: 'Mask không hợp lệ: các bit 1 phải liền nhau từ bên trái (vd 255.255.255.192), không phải dạng 255.255.0.255.' };
    } else return { err: 'Gõ theo dạng IP/prefix (192.168.1.10/26) hoặc IP rồi mask (192.168.1.10 255.255.255.192).' };
    if (ip === null) return { err: 'IP không hợp lệ: cần 4 số từ 0 đến 255, cách nhau bằng dấu chấm.' };
    if (p > 32) return { err: 'Prefix chỉ từ /0 đến /32.' };
    return { ip, p };
  }

  function info(ip, p) {
    const mask = maskOf(p), net = (ip & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0, size = 2 ** (32 - p);
    let first, last, usable;
    if (p === 32) { first = last = net; usable = 1; }
    else if (p === 31) { first = net; last = bc; usable = 2; }
    else { first = net + 1; last = bc - 1; usable = size - 2; }
    return { mask, net, bc, size, first, last, usable, wildcard: (~mask) >>> 0 };
  }

  const inRange = (ip, base, p) => ((ip & maskOf(p)) >>> 0) === ipToInt(base);
  function kind(ip) {
    if (inRange(ip, '10.0.0.0', 8) || inRange(ip, '172.16.0.0', 12) || inRange(ip, '192.168.0.0', 16)) return 'Nội bộ (private, RFC 1918)';
    if (inRange(ip, '127.0.0.0', 8)) return 'Loopback (chính máy này)';
    if (inRange(ip, '169.254.0.0', 16)) return 'APIPA: máy không nhận được DHCP';
    if (inRange(ip, '100.64.0.0', 10)) return 'CGNAT của nhà mạng';
    if (inRange(ip, '192.0.2.0', 24) || inRange(ip, '198.51.100.0', 24) || inRange(ip, '203.0.113.0', 24)) return 'Dành cho tài liệu, ví dụ';
    if (inRange(ip, '224.0.0.0', 4)) return 'Multicast';
    if (inRange(ip, '240.0.0.0', 4)) return 'Dành riêng (không dùng)';
    if (inRange(ip, '0.0.0.0', 8)) return '"Mạng này" (0.x.x.x, không gán cho máy)';
    return 'Public (dùng trên Internet)';
  }
  const klass = (ip) => { const a = ip >>> 24; return a < 128 ? 'A' : a < 192 ? 'B' : a < 224 ? 'C' : a < 240 ? 'D (multicast)' : 'E'; };

  function bits(n, p) {
    let out = '', i = 0;
    for (const s of [24, 16, 8, 0]) {
      if (s !== 24) out += '.';
      for (const ch of ((n >>> s) & 255).toString(2).padStart(8, '0')) { out += `<span class="${i < p ? 'n' : 'h'}">${ch}</span>`; i++; }
    }
    return out;
  }

  function renderCalc() {
    const out = document.getElementById('calcOut');
    const r = parse(document.getElementById('calcIn').value);
    if (r.err) { out.innerHTML = `<p class="err">${r.err}</p>`; return; }
    const { ip, p } = r, x = info(ip, p);
    const kv = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    let note = '';
    if (p < 31 && ip === x.net) note = 'IP vừa gõ chính là <b>địa chỉ mạng</b>: không gán cho máy nào.';
    else if (p < 31 && ip === x.bc) note = 'IP vừa gõ chính là <b>địa chỉ broadcast</b>: không gán cho máy nào.';
    out.innerHTML = `<dl class="kv">
        ${kv('Địa chỉ mạng', intToIp(x.net) + '/' + p)}${kv('Broadcast', p >= 31 ? 'không có' : intToIp(x.bc))}
        ${kv('Máy đầu tiên', intToIp(x.first))}${kv('Máy cuối cùng', intToIp(x.last))}
        ${kv('Số máy dùng được', fmt(x.usable))}${kv('Tổng số địa chỉ', fmt(x.size))}
        ${kv('Subnet mask', intToIp(x.mask))}${kv('Wildcard', intToIp(x.wildcard))}
        ${kv('Loại IP', kind(ip))}${kv('Lớp cũ (classful)', klass(ip))}
      </dl>
      ${note ? `<p class="err">${note}</p>` : ''}
      <div class="bits">
        <div>${bits(ip, p)}<small>IP ${intToIp(ip)}</small></div>
        <div>${bits(x.mask, p)}<small>mask /${p}</small></div>
        <div>${bits(x.net, p)}<small>mạng</small></div>
        <div>${bits(x.bc, p)}<small>broadcast</small></div>
      </div>
      <p style="font-size:13px;color:var(--muted)">Cam: ${p} bit phần mạng. Xanh: ${32 - p} bit phần máy.</p>`;
  }

  // Chia khoảng [from, to] thành các khối CIDR thẳng hàng lớn nhất có thể (để liệt kê phần còn trống)
  function freeBlocks(from, to) {
    const out = [];
    while (from <= to) {
      let p = 32;
      while (p > 0) {
        const size = 2 ** (32 - (p - 1));
        if (from % size !== 0 || from + size - 1 > to) break;
        p--;
      }
      out.push(intToIp(from) + '/' + p);
      from += 2 ** (32 - p);
      if (out.length > 20) { out.push('…'); break; }
    }
    return out;
  }

  function renderVlsm() {
    const out = document.getElementById('vlsmOut');
    const b = parse(document.getElementById('vlsmBase').value);
    if (b.err) { out.innerHTML = `<p class="err">Dải được cấp: ${b.err}</p>`; return; }
    const base = info(b.ip, b.p);
    const needs = [], bad = [];
    document.getElementById('vlsmNeeds').value.split('\n').map((l) => l.trim()).filter(Boolean).forEach((l, i) => {
      const m = l.match(/^(.*?)[,;:\t]\s*(\d+)\s*$/) || l.match(/^(.*\S)\s+(\d+)$/);
      if (!m || +m[2] < 1) { bad.push(l); return; }
      needs.push({ name: m[1].trim() || 'Nhóm ' + (i + 1), n: +m[2], order: i });
    });
    if (bad.length) { out.innerHTML = `<p class="err">Không đọc được dòng: ${bad.map(esc).join(' | ')}. Mỗi dòng ghi "tên, số máy".</p>`; return; }
    if (!needs.length) { out.innerHTML = '<p class="err">Chưa có nhu cầu nào.</p>'; return; }
    needs.sort((a, c) => c.n - a.n || a.order - c.order);
    let cur = base.net;
    const rows = [];
    for (const x of needs) {
      const p = 32 - Math.ceil(Math.log2(x.n + 2));
      const size = 2 ** (32 - p);
      cur = Math.ceil(cur / size) * size;
      if (p < b.p || cur + size - 1 > base.bc) {
        out.innerHTML = `<p class="err">Hết chỗ khi cấp "${esc(x.name)}" (cần ${fmt(x.n)} máy, tức một khối /${p}). Dải ${intToIp(base.net)}/${b.p} không đủ: chọn dải lớn hơn hoặc giảm nhu cầu.</p>`;
        return;
      }
      const r = info(cur, p);
      rows.push([esc(x.name), fmt(x.n), `/${p} (${fmt(r.usable)})`, `<code>${intToIp(r.net)}/${p}</code>`, `<code>${intToIp(r.first)}</code>`,
        `${intToIp(r.first)} → ${intToIp(r.last)}`, intToIp(r.bc), fmt(r.usable - x.n)]);
      cur += size;
    }
    const used = cur - base.net;
    out.innerHTML = (b.ip !== base.net ? `<p class="err">Đã đổi về địa chỉ mạng ${intToIp(base.net)}/${b.p}.</p>` : '')
      + table(['Nhóm', 'Cần', 'Cấp', 'Mạng', 'Gateway gợi ý', 'Dải máy', 'Broadcast', 'Còn dư'], rows)
      + `<p>Đã dùng ${fmt(used)} / ${fmt(base.size)} địa chỉ. Còn trống: ${cur <= base.bc ? freeBlocks(cur, base.bc).map((s) => `<code>${s}</code>`).join(', ') : 'không còn'}.</p>`
      + '<p style="font-size:13px;color:var(--muted)">Cấp nhóm lớn trước để các khối thẳng hàng, không chồng nhau. Gateway gợi ý là máy đầu tiên của mỗi mạng.</p>';
  }

  TOOLS.subnet = () => {
    const calcIn = document.getElementById('calcIn');
    calcIn.addEventListener('input', renderCalc);
    renderCalc();
    document.getElementById('vlsmRun').addEventListener('click', renderVlsm);
    renderVlsm();
  };
  // Cho phép kiểm bằng node (scripts/check.sh)
  TOOLS._test = { parse, info, intToIp, ipToInt, freeBlocks };
})();
