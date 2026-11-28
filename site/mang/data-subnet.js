// Nhóm "Chia subnet": CIDR, cách chia, VLSM, công cụ tính (tools.js), bài tập.
PAGES.push(
  { id: 'cidr', group: 'Chia subnet', title: 'Subnet mask và CIDR',
    lead: 'Subnet mask chia địa chỉ IP thành phần mạng và phần máy. Hiểu ở mức bit một lần thì mọi bài chia subnet chỉ còn là phép tính.',
    sections: [
      { h: 'Mask là gì', html: ul([
        '<code>255.255.255.0</code> viết nhị phân là 24 bit 1 rồi 8 bit 0. Viết gọn là <code>/24</code> (CIDR).',
        'Bit 1 = phần mạng (giữ nguyên trong cả mạng), bit 0 = phần máy (đánh số từng máy).',
        'Lấy IP AND mask ra <b>địa chỉ mạng</b>. Bật hết bit phần máy lên 1 ra <b>địa chỉ broadcast</b>.',
        'Số máy dùng được = 2<sup>số bit máy</sup> − 2 (trừ địa chỉ mạng và broadcast).',
      ]) },
      { h: 'Ví dụ ở mức bit: 192.168.10.130/26', html: '<div class="bits">'
        + '<div>IP&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="n">11000000.10101000.00001010.10</span><span class="h">000010</span><small>192.168.10.130</small></div>'
        + '<div>Mask&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="n">11111111.11111111.11111111.11</span><span class="h">000000</span><small>255.255.255.192 (/26)</small></div>'
        + '<div>Mạng&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="n">11000000.10101000.00001010.10</span><span class="h">000000</span><small>192.168.10.128</small></div>'
        + '<div>Broadcast<span class="n">11000000.10101000.00001010.10</span><span class="h">111111</span><small>192.168.10.191</small></div></div>'
        + '<p>26 bit mạng (cam), 6 bit máy (xanh): 2<sup>6</sup> − 2 = 62 máy, từ <code>.129</code> tới <code>.190</code>.</p>' },
      { h: 'Bảng tra CIDR', html: table(['CIDR', 'Subnet mask', 'Wildcard', 'Số địa chỉ', 'Máy dùng được', 'Hay dùng cho'], [
        ['/8', '255.0.0.0', '0.255.255.255', '16.777.216', '16.777.214', 'Cả dải 10.0.0.0/8'],
        ['/16', '255.255.0.0', '0.0.255.255', '65.536', '65.534', 'Cả một chi nhánh lớn'],
        ['/20', '255.255.240.0', '0.0.15.255', '4.096', '4.094', ''],
        ['/21', '255.255.248.0', '0.0.7.255', '2.048', '2.046', ''],
        ['/22', '255.255.252.0', '0.0.3.255', '1.024', '1.022', 'Wi-Fi khách đông người'],
        ['/23', '255.255.254.0', '0.0.1.255', '512', '510', 'VLAN nhân viên 300–500 máy'],
        ['/24', '255.255.255.0', '0.0.0.255', '256', '254', 'VLAN thông dụng'],
        ['/25', '255.255.255.128', '0.0.0.127', '128', '126', ''],
        ['/26', '255.255.255.192', '0.0.0.63', '64', '62', 'Camera, phòng ban nhỏ'],
        ['/27', '255.255.255.224', '0.0.0.31', '32', '30', 'Máy in, điện thoại IP'],
        ['/28', '255.255.255.240', '0.0.0.15', '16', '14', 'Quản trị thiết bị, server'],
        ['/29', '255.255.255.248', '0.0.0.7', '8', '6', 'Dải IP tĩnh nhà mạng cấp'],
        ['/30', '255.255.255.252', '0.0.0.3', '4', '2', 'Nối router với router'],
        ['/31', '255.255.255.254', '0.0.0.1', '2', '2 (RFC 3021)', 'Nối điểm–điểm, không có broadcast'],
        ['/32', '255.255.255.255', '0.0.0.0', '1', '1', 'Một máy (luật firewall, route)'],
      ]) + callout('ok', 'Mẹo nhớ', 'Mỗi lần thêm 1 bit vào prefix thì mạng nhỏ đi một nửa: /24 có 256 địa chỉ, /25 có 128, /26 có 64, /27 có 32. Các số trong octet mask chỉ có thể là 0, 128, 192, 224, 240, 248, 252, 254, 255.') },
      { h: 'Wildcard mask', html: '<p>Wildcard = 255.255.255.255 trừ mask, tức đảo bit của mask. Dùng trong ACL của Cisco và OSPF: <code>192.168.10.0 0.0.0.63</code> nghĩa là cả mạng <code>192.168.10.0/26</code>.</p>' },
    ] },

  { id: 'chia-subnet', group: 'Chia subnet', title: 'Chia subnet bằng bước nhảy',
    lead: 'Cách tính nhẩm nhanh nhất: tìm "bước nhảy" (block size) ở octet đang bị chia, rồi đếm theo bước đó.',
    sections: [
      { h: 'Ba bước', html: ol([
        'Tìm <b>octet đang bị chia</b>: octet đầu tiên trong mask không phải 255.',
        'Tính <b>bước nhảy</b> = 256 − giá trị octet đó. Vd /26 có octet cuối 192 → bước nhảy 64.',
        'Các mạng con bắt đầu ở 0, 64, 128, 192. IP rơi vào khoảng nào thì đó là mạng của nó; broadcast = đầu mạng kế tiếp − 1.',
      ]) },
      { h: 'Ví dụ 1: chia 192.168.10.0/24 thành 4 mạng', html: '<p>4 mạng cần 2 bit (2<sup>2</sup> = 4) → /24 + 2 = <b>/26</b>, bước nhảy 64.</p>' + table(['Mạng', 'Dải máy', 'Broadcast', 'Gateway gợi ý'], [
        ['192.168.10.0/26', '.1 → .62', '.63', '.1'], ['192.168.10.64/26', '.65 → .126', '.127', '.65'],
        ['192.168.10.128/26', '.129 → .190', '.191', '.129'], ['192.168.10.192/26', '.193 → .254', '.255', '.193'],
      ]) },
      { h: 'Ví dụ 2: IP 192.168.10.130/27 thuộc mạng nào', html: ul([
        '/27 → octet cuối 224 → bước nhảy 32 → các mạng 0, 32, 64, 96, <b>128</b>, 160…',
        '130 nằm trong 128 → 159. Mạng <code>192.168.10.128</code>, broadcast <code>.159</code>, máy <code>.129 → .158</code> (30 máy).',
      ]) },
      { h: 'Ví dụ 3: octet thứ ba, 172.16.5.200/22', html: ul([
        '/22 → mask 255.255.252.0, octet bị chia là octet thứ ba (252) → bước nhảy 4 → các mạng 0, 4, 8…',
        '5 nằm trong 4 → 7. Mạng <code>172.16.4.0</code>, broadcast <code>172.16.7.255</code>, máy từ <code>172.16.4.1</code> tới <code>172.16.7.254</code> (1.022 máy).',
        'Chú ý: <code>172.16.5.0</code> và <code>172.16.5.255</code> là IP máy hợp lệ trong mạng /22 này, không phải địa chỉ mạng hay broadcast.',
      ]) },
      { h: 'Ngược lại: cần N máy thì chọn prefix nào', html: table(['Cần tối đa', 'Prefix', 'Vì'], [
        ['2 máy', '/30', '4 − 2'], ['6', '/29', '8 − 2'], ['14', '/28', '16 − 2'], ['30', '/27', '32 − 2'], ['62', '/26', '64 − 2'],
        ['126', '/25', '128 − 2'], ['254', '/24', '256 − 2'], ['510', '/23', '512 − 2'], ['1.022', '/22', '1.024 − 2'],
      ]) + callout('warn', 'Chừa chỗ', 'Tính cả máy sẽ thêm trong 2–3 năm, điện thoại, laptop thứ hai, máy khách. Thường lấy số hiện tại nhân 2 rồi mới chọn prefix.') },
    ] },

  { id: 'vlsm', group: 'Chia subnet', title: 'VLSM: chia theo nhu cầu từng phòng',
    lead: 'Không phải phòng nào cũng cần một /24. VLSM cấp mỗi nhóm đúng cỡ cần, cấp nhóm lớn trước để các khối không chồng nhau.',
    sections: [
      { h: 'Đề bài', html: '<p>Công ty được dùng dải <code>10.20.0.0/22</code> (1.024 địa chỉ) cho một văn phòng. Nhu cầu: nhân viên 300 máy, Wi-Fi khách 120, camera 50, máy in và điện thoại IP 25, server 12, quản trị thiết bị (switch, AP, firewall) 10.</p>' },
      { h: 'Cách làm', html: ol([
        'Sắp xếp nhu cầu từ lớn tới nhỏ.',
        'Với mỗi nhu cầu, chọn prefix nhỏ nhất đủ chỗ (bảng ở bài trước).',
        'Cấp lần lượt từ đầu dải; mỗi khối phải bắt đầu ở bội số của kích thước của nó (khối /26 bắt đầu ở .0, .64, .128, .192).',
      ]) },
      { h: 'Kết quả', html: table(['Nhóm', 'Cần', 'Cấp', 'Mạng', 'Dải máy', 'Broadcast'], [
        ['Nhân viên', '300', '/23 (510)', '10.20.0.0/23', '10.20.0.1 → 10.20.1.254', '10.20.1.255'],
        ['Wi-Fi khách', '120', '/25 (126)', '10.20.2.0/25', '10.20.2.1 → 10.20.2.126', '10.20.2.127'],
        ['Camera', '50', '/26 (62)', '10.20.2.128/26', '10.20.2.129 → 10.20.2.190', '10.20.2.191'],
        ['Máy in, IP phone', '25', '/27 (30)', '10.20.2.192/27', '10.20.2.193 → 10.20.2.222', '10.20.2.223'],
        ['Server', '12', '/28 (14)', '10.20.2.224/28', '10.20.2.225 → 10.20.2.238', '10.20.2.239'],
        ['Quản trị thiết bị', '10', '/28 (14)', '10.20.2.240/28', '10.20.2.241 → 10.20.2.254', '10.20.2.255'],
        ['(còn trống)', '', '/24', '10.20.3.0/24', 'để dành mở rộng', ''],
      ]) + '<p>Tổng đã dùng 512 + 128 + 64 + 32 + 16 + 16 = 768 địa chỉ, còn 256. Tự thử với nhu cầu khác ở trang <a href="#cong-cu">Công cụ tính subnet</a>.</p>' },
      { h: 'Gộp mạng (summarization)', html: ul([
        'Nhiều mạng liền nhau có thể viết gọn thành một: <code>10.20.0.0/24</code> + <code>10.20.1.0/24</code> = <code>10.20.0.0/23</code>.',
        'Bốn mạng <code>192.168.4.0/24</code> → <code>192.168.7.0/24</code> = <code>192.168.4.0/22</code> (4 bắt đầu đúng ở bội số của 4).',
        'Dùng khi khai route sang chi nhánh, luật firewall, VPN: một dòng thay cho nhiều dòng. Không gộp được nếu khối không thẳng hàng (vd 192.168.5.0 → 192.168.8.0).',
      ]) },
      { h: 'Kinh nghiệm đặt dải cho công ty', html: ul([
        '<b>Tránh 192.168.0.0/24 và 192.168.1.0/24</b>: trùng với router ở nhà nhân viên, vào VPN sẽ không truy cập được máy chủ công ty.',
        'Dùng <code>10.x</code> có quy ước: <code>10.&lt;chi nhánh&gt;.&lt;VLAN&gt;.0/24</code>, vd VLAN 20 ở chi nhánh 1 là <code>10.1.20.0/24</code>. Nhìn IP là biết máy ở đâu, thuộc nhóm nào.',
        'Gateway thống nhất một kiểu (luôn <code>.1</code> hoặc luôn <code>.254</code>).',
        'Ghi lại kế hoạch IP (IPAM) trong một bảng: VLAN, dải, gateway, DHCP scope, IP đặt tay. Người sau không phải dò.',
      ]) },
    ] },

  { id: 'cong-cu', group: 'Chia subnet', title: 'Công cụ tính subnet', tool: 'subnet',
    lead: 'Gõ một IP kèm prefix để xem mạng, broadcast, dải máy và các bit. Phần dưới chia VLSM tự động từ danh sách nhu cầu.',
    sections: [
      { h: 'Tính một mạng', html: `<div class="tool" id="calc">
        <label for="calcIn">IP/prefix (hoặc IP mask), vd <code>192.168.10.130/26</code> hay <code>172.16.5.200 255.255.252.0</code></label>
        <input id="calcIn" value="192.168.10.130/26" autocomplete="off" spellcheck="false">
        <div id="calcOut"></div></div>` },
      { h: 'Chia VLSM', html: `<div class="tool" id="vlsm">
        <div class="row2"><label for="vlsmBase">Dải được cấp<input id="vlsmBase" value="10.20.0.0/22" autocomplete="off" spellcheck="false"></label></div>
        <label for="vlsmNeeds">Mỗi dòng: tên, số máy cần (công cụ tự cộng 2 cho địa chỉ mạng và broadcast)
        <textarea id="vlsmNeeds" spellcheck="false">Nhân viên, 300
Wi-Fi khách, 120
Camera, 50
Máy in và IP phone, 25
Server, 12
Quản trị thiết bị, 10</textarea></label>
        <button class="run" id="vlsmRun" type="button">Chia</button>
        <div id="vlsmOut"></div></div>` },
    ] },

  { id: 'bai-tap', group: 'Chia subnet', title: 'Bài tập có đáp án',
    lead: 'Tự làm ra giấy rồi mới bấm xem đáp án. Làm hết 12 câu là đủ dùng cho công việc helpdesk và phỏng vấn.',
    sections: [
      { h: 'Câu hỏi', html: qa([
        ['1. IP <code>192.168.1.100/26</code> thuộc mạng nào, broadcast là gì?', 'Bước nhảy 64 → mạng <code>192.168.1.64</code>, broadcast <code>192.168.1.127</code>, máy <code>.65 → .126</code>.'],
        ['2. Một mạng /27 dùng được bao nhiêu máy?', '2<sup>5</sup> − 2 = <b>30</b>.'],
        ['3. Cần 500 máy trong một VLAN, chọn prefix nào?', '<b>/23</b> (510 máy). /24 chỉ có 254.'],
        ['4. <code>10.10.10.10</code> với mask <code>255.255.255.240</code>: mạng nào, CIDR bao nhiêu?', '/28, bước nhảy 16 → mạng <code>10.10.10.0/28</code>, broadcast <code>.15</code>, máy <code>.1 → .14</code>.'],
        ['5. <code>192.168.1.10/25</code> và <code>192.168.1.200/25</code> có cùng mạng không?', '<b>Không</b>. /25 chia thành 0–127 và 128–255. Hai máy phải nói chuyện qua router.'],
        ['6. Máy đặt IP <code>192.168.1.50/24</code>, gateway <code>192.168.2.1</code>. Có vấn đề gì?', 'Gateway không cùng mạng với máy nên máy không gửi được gói ra ngoài mạng /24 của nó. Sửa gateway thành IP router trong <code>192.168.1.0/24</code>.'],
        ['7. Gộp <code>172.16.4.0/24</code> → <code>172.16.7.0/24</code> thành một dải?', '<code>172.16.4.0/22</code>.'],
        ['8. Nối 2 router với nhau dùng prefix nào cho đỡ phí?', '<b>/30</b> (2 máy) hoặc <b>/31</b> nếu thiết bị hỗ trợ RFC 3021.'],
        ['9. Wildcard mask của /27?', '<code>0.0.0.31</code>.'],
        ['10. Chia <code>10.0.0.0/8</code> thành các mạng /16 thì được bao nhiêu mạng?', '2<sup>8</sup> = <b>256</b> mạng (10.0.0.0/16 → 10.255.0.0/16).'],
        ['11. Nhân viên ở nhà dùng router <code>192.168.1.0/24</code>, công ty cũng dùng <code>192.168.1.0/24</code>. Vào VPN không mở được file server. Vì sao?', 'Hai dải trùng nhau: máy coi <code>192.168.1.x</code> là mạng nhà mình nên không gửi vào đường VPN. Lâu dài: đổi dải công ty sang <code>10.x</code> ít trùng.'],
        ['12. Dải <code>172.32.0.0/16</code> có phải dải nội bộ không?', '<b>Không</b>. Dải nội bộ 172 chỉ từ <code>172.16.0.0/16</code> tới <code>172.31.0.0/16</code> (gộp lại là <code>172.16.0.0/12</code>).'],
      ]) },
    ] },
);
