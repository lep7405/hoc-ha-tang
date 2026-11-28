// Nội dung trang Mạng: mỗi phần tử PAGES là một trang (hash #id). Kiến thức chung, IP trong ví dụ chỉ dùng dải nội bộ
// (10/8, 172.16/12, 192.168/16) và dải dành cho tài liệu (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24).
const ul = (items) => '<ul>' + items.map((x) => `<li>${x}</li>`).join('') + '</ul>';
const ol = (items) => '<ol>' + items.map((x) => `<li>${x}</li>`).join('') + '</ol>';
const callout = (kind, title, body) => `<div class="callout ${kind}"><b>${title}</b><div>${body}</div></div>`;
const table = (head, rows) => '<div class="tablewrap"><table><thead><tr>' + head.map((h) => `<th>${h}</th>`).join('') + '</tr></thead><tbody>'
  + rows.map((r) => '<tr>' + r.map((c) => `<td>${c}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>';
const code = (s) => `<pre><code>${s.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code></pre>`;
const qa = (items) => items.map(([q, a]) => `<details class="qa"><summary>${q}</summary><div>${a}</div></details>`).join('');
const flow = (steps) => '<div class="flow">' + steps.map(([t, body]) => `<div class="st"><b>${t}</b><div>${body}</div></div>`).join('') + '</div>';

const PAGES = [
  // ---------- Nền tảng ----------
  { id: 'mo-hinh', group: 'Nền tảng', title: 'Mô hình tầng: OSI và TCP/IP',
    lead: 'Mạng được chia thành nhiều tầng, mỗi tầng lo một việc. Người làm helpdesk dùng mô hình này để khoanh vùng lỗi: hỏng ở cáp, ở IP, hay ở ứng dụng.',
    sections: [
      { h: 'Bảy tầng OSI và bốn tầng TCP/IP', html: table(['Tầng OSI', 'Tầng TCP/IP', 'Lo việc gì', 'Ví dụ', 'Thiết bị'], [
        ['7. Application', 'Application', 'Dịch vụ người dùng thấy', 'HTTP, DNS, SMTP, RDP', 'Proxy, WAF'],
        ['6. Presentation', 'Application', 'Định dạng, mã hoá dữ liệu', 'TLS, JPEG, UTF-8', ''],
        ['5. Session', 'Application', 'Mở, giữ, đóng phiên', 'Phiên RDP, SMB', ''],
        ['4. Transport', 'Transport', 'Chuyển dữ liệu giữa 2 ứng dụng, cổng', 'TCP, UDP, cổng 443', 'Firewall (theo cổng)'],
        ['3. Network', 'Internet', 'Địa chỉ IP, định tuyến giữa các mạng', 'IPv4, IPv6, ICMP (ping)', 'Router, switch lớp 3'],
        ['2. Data Link', 'Link', 'Gửi khung trong cùng một mạng, địa chỉ MAC', 'Ethernet, Wi-Fi, VLAN, ARP', 'Switch, access point'],
        ['1. Physical', 'Link', 'Tín hiệu điện, sóng, ánh sáng', 'Cáp đồng, cáp quang, sóng 5 GHz', 'Cáp, hub, bộ phát quang'],
      ]) },
      { h: 'Khoanh vùng lỗi theo tầng', html: ul([
        '<b>Tầng 1</b>: đèn cổng mạng tắt, cáp lỏng, Wi-Fi không thấy sóng. Kiểm bằng mắt: đèn link, biểu tượng mạng.',
        '<b>Tầng 2</b>: cắm đúng cáp nhưng vào nhầm VLAN, cổng switch bị khoá. Máy có thể không nhận IP hoặc nhận IP của mạng khác.',
        '<b>Tầng 3</b>: IP sai, không có gateway, IP trùng. Kiểm bằng <code>ipconfig</code>, <code>ping</code> gateway.',
        '<b>Tầng 4</b>: firewall chặn cổng. Ping được nhưng không mở được web hay RDP. Kiểm bằng <code>Test-NetConnection máy -Port 3389</code>.',
        '<b>Tầng 7</b>: DNS sai, proxy sai, chứng chỉ hết hạn, dịch vụ chết. Ping IP được nhưng gõ tên không được.',
      ]) + callout('ok', 'Thói quen tốt', 'Kiểm từ dưới lên: có link chưa → có IP chưa → ping gateway → ping 8.8.8.8 → phân giải tên → mở dịch vụ. Dừng ở bước đầu tiên hỏng, đó là tầng cần sửa.') },
      { h: 'Gói tin đi qua các tầng', html: '<p>Khi mở một trang web, dữ liệu được "bọc" từng lớp: HTTP → thêm header TCP (cổng nguồn, cổng đích 443) → thêm header IP (IP nguồn, IP đích) → thêm khung Ethernet (MAC nguồn, MAC của gateway) → thành tín hiệu trên cáp. Bên nhận bóc ngược lại.</p>'
        + callout('warn', 'Chỗ hay hiểu nhầm', 'MAC chỉ có ý nghĩa trong <b>một mạng</b>. Đi qua router thì MAC đổi, IP đích giữ nguyên (trừ khi có NAT). Vì vậy máy gửi gói ra Internet tới MAC của <b>gateway</b>, không phải MAC của Google.') },
    ] },

  { id: 'ip-mac', group: 'Nền tảng', title: 'Địa chỉ IP, MAC và ARP',
    lead: 'IP cho biết máy nằm ở mạng nào; MAC là địa chỉ phần cứng của card mạng. ARP nối hai thứ này lại trong cùng một mạng.',
    sections: [
      { h: 'IPv4', html: ul([
        '32 bit, viết thành 4 số từ 0 đến 255: <code>192.168.1.25</code>.',
        'Gồm phần <b>mạng</b> và phần <b>máy</b>, ranh giới do subnet mask quyết định (<code>255.255.255.0</code> = <code>/24</code>: 24 bit đầu là mạng).',
        'Hai máy cùng mạng thì nói chuyện thẳng với nhau; khác mạng thì phải qua <b>gateway</b> (router).',
      ]) },
      { h: 'Dải IP đặc biệt cần thuộc', html: table(['Dải', 'Là gì', 'Gặp ở đâu'], [
        ['<code>10.0.0.0/8</code>', 'IP nội bộ (RFC 1918)', 'Mạng công ty lớn'],
        ['<code>172.16.0.0/12</code> (172.16 → 172.31)', 'IP nội bộ', 'Công ty, Docker (172.17.x.x)'],
        ['<code>192.168.0.0/16</code>', 'IP nội bộ', 'Router gia đình, văn phòng nhỏ'],
        ['<code>127.0.0.0/8</code>', 'Loopback, chính máy mình', '<code>127.0.0.1</code> = localhost'],
        ['<code>169.254.0.0/16</code>', 'APIPA: máy <b>không xin được IP từ DHCP</b> nên tự đặt', 'Dấu hiệu lỗi DHCP hoặc cáp, VLAN'],
        ['<code>100.64.0.0/10</code>', 'CGNAT của nhà mạng', 'WAN của router nhận IP dải này = không có IP public thật'],
        ['<code>224.0.0.0/4</code>', 'Multicast', 'IPTV, mDNS, OSPF'],
        ['<code>255.255.255.255</code>', 'Broadcast toàn mạng', 'Gói DHCP Discover'],
        ['<code>192.0.2.0/24</code>, <code>198.51.100.0/24</code>, <code>203.0.113.0/24</code>', 'Dành cho tài liệu, ví dụ', 'Sách, trang hướng dẫn (như trang này)'],
      ]) + callout('bad', 'Thấy 169.254.x.x', 'Máy không nhận được IP. Đừng sửa tay IP. Kiểm cáp/Wi-Fi, cổng switch có đúng VLAN không, DHCP server còn sống và còn IP trống không.') },
      { h: 'IP public và IP private', html: ul([
        '<b>Private</b>: dùng trong nội bộ, không đi ra Internet trực tiếp được. Nhiều công ty dùng trùng dải 192.168.1.0/24 mà không sao.',
        '<b>Public</b>: duy nhất trên Internet, nhà mạng cấp. Router dùng <b>NAT</b> để cả văn phòng đi ra Internet bằng một (hoặc vài) IP public.',
        'Xem IP public của mình: mở trang "what is my IP" hoặc <code>curl ifconfig.me</code>. Khác với IP trên card mạng (private) là bình thường.',
      ]) },
      { h: 'IPv6 trong 1 phút', html: ul([
        '128 bit, viết hệ 16: <code>2001:db8:1::25</code> (<code>2001:db8::/32</code> là dải dành cho tài liệu). <code>::</code> là viết tắt một chuỗi số 0.',
        '<code>fe80::/10</code>: link-local, card mạng nào bật IPv6 cũng có, chỉ dùng trong cùng mạng.',
        '<code>::1</code> là loopback. Thường mỗi mạng LAN là một <code>/64</code>.',
        'Nhà mạng ở Việt Nam đã cấp IPv6 cho cáp quang gia đình; máy có thể đi ra ngoài bằng IPv6 dù IPv4 lỗi, và ngược lại.',
      ]) },
      { h: 'MAC và ARP', html: ul([
        'MAC 48 bit, viết <code>3C-52-82-1A-2B-3C</code>. 3 byte đầu (OUI) cho biết hãng sản xuất: tra OUI để đoán thiết bị lạ là máy in hay camera.',
        'Điện thoại, Windows 10/11 bật <b>MAC ngẫu nhiên</b> cho Wi-Fi: lọc MAC hay đặt IP cố định theo MAC sẽ hỏng nếu không tắt tính năng này cho mạng công ty.',
        '<b>ARP</b>: máy hỏi "ai giữ IP 192.168.1.1? cho tôi MAC". Xem bảng ARP: <code>arp -a</code>.',
        '<b>IP trùng</b>: hai máy cùng IP thì bảng ARP của các máy khác lật qua lật lại, kết nối chập chờn. Windows báo "IP address conflict".',
      ]) },
    ] },

  { id: 'tcp-udp', group: 'Nền tảng', title: 'TCP, UDP và cổng (port)',
    lead: 'IP đưa gói tới đúng máy; cổng đưa tới đúng ứng dụng trên máy đó. Firewall chủ yếu mở hay chặn theo cổng.',
    sections: [
      { h: 'TCP và UDP khác nhau thế nào', html: table(['', 'TCP', 'UDP'], [
        ['Kết nối', 'Bắt tay 3 bước (SYN → SYN-ACK → ACK) trước khi gửi', 'Gửi luôn, không bắt tay'],
        ['Mất gói', 'Tự gửi lại, đúng thứ tự', 'Mất là mất'],
        ['Dùng cho', 'Web, mail, file, RDP, SSH', 'DNS, DHCP, gọi thoại/video (VoIP, Teams), game, NTP'],
        ['Khi lỗi thấy gì', 'Timeout, "connection refused"', 'Tiếng rè, hình giật, không có thông báo lỗi rõ'],
      ]) + '<p>"Connection refused" nghĩa là tới được máy nhưng không có dịch vụ nghe ở cổng đó. "Timed out" thường là firewall chặn, hoặc máy không tồn tại.</p>' },
      { h: 'Cổng cần thuộc', html: table(['Cổng', 'Giao thức', 'Dịch vụ'], [
        ['20, 21', 'TCP', 'FTP'], ['22', 'TCP', 'SSH, SFTP'], ['23', 'TCP', 'Telnet (không mã hoá, nên tắt)'],
        ['25', 'TCP', 'SMTP giữa các mail server'], ['587, 465', 'TCP', 'SMTP gửi mail từ máy người dùng (có đăng nhập)'],
        ['53', 'UDP, TCP', 'DNS'], ['67, 68', 'UDP', 'DHCP (server 67, client 68)'], ['80', 'TCP', 'HTTP'],
        ['110, 995', 'TCP', 'POP3, POP3S'], ['123', 'UDP', 'NTP (đồng bộ giờ)'], ['143, 993', 'TCP', 'IMAP, IMAPS'],
        ['161, 162', 'UDP', 'SNMP (giám sát thiết bị)'], ['389, 636', 'TCP', 'LDAP, LDAPS (Active Directory)'],
        ['443', 'TCP (và UDP cho HTTP/3)', 'HTTPS'], ['445', 'TCP', 'SMB: chia sẻ file Windows'],
        ['1433', 'TCP', 'SQL Server'], ['3306', 'TCP', 'MySQL'], ['3389', 'TCP', 'RDP (Remote Desktop)'],
        ['5060, 5061', 'UDP, TCP', 'SIP (tổng đài IP)'], ['9100', 'TCP', 'In thẳng qua mạng (RAW)'],
      ]) },
      { h: 'Kiểm một cổng có mở không', html: code('# Windows PowerShell\nTest-NetConnection fileserver01 -Port 445\n\n# macOS / Linux\nnc -vz fileserver01 445\n\n# Máy mình đang nghe những cổng nào\nnetstat -ano | findstr LISTENING') + callout('ok', 'Đọc kết quả', '<code>TcpTestSucceeded : True</code> là tới được dịch vụ. False mà <code>PingSucceeded : True</code> thì máy sống nhưng cổng bị chặn hoặc dịch vụ không chạy.') },
    ] },

  // ---------- Internet ----------
  { id: 'internet', group: 'Internet', title: 'Từ máy tính ra tới Internet',
    lead: 'Một request đi qua card mạng, switch, router, nhà mạng rồi mới ra Internet. Biết từng chặng thì biết hỏi đúng chỗ khi "mạng chậm".',
    sections: [
      { h: 'Các chặng', html: ol([
        '<b>Máy tính</b> có IP private (vd <code>192.168.10.25</code>), gateway <code>192.168.10.1</code>, DNS do DHCP cấp.',
        '<b>Switch / access point</b>: chuyển khung trong mạng LAN theo MAC.',
        '<b>Router / firewall</b> (gateway): quyết định gói đi đâu, làm <b>NAT</b> đổi IP private thành IP public của công ty.',
        '<b>ONT/modem</b> của nhà mạng: đổi tín hiệu Ethernet sang cáp quang (FTTH/GPON). Nhiều nơi ONT kiêm luôn router.',
        '<b>Nhà mạng (ISP)</b>: VNPT, Viettel, FPT… nối với nhau ở các điểm trao đổi trong nước và ra quốc tế qua cáp quang biển, cáp đất liền.',
        '<b>Internet</b>: hàng chục nghìn mạng tự trị (AS) trao đổi đường đi với nhau bằng BGP.',
      ]) },
      { h: 'NAT', html: ul([
        'Router ghi bảng: máy <code>192.168.10.25:51234</code> → ra ngoài thành <code>203.0.113.10:40001</code>. Gói trả về được đổi ngược lại.',
        'Vì vậy máy bên ngoài <b>không tự gọi vào</b> máy trong LAN được. Muốn mở dịch vụ ra ngoài phải làm <b>port forwarding</b> (DNAT) trên firewall.',
        '<b>Double NAT</b>: ONT làm router, sau đó lại có router công ty. Mở port, VPN, game, camera hay lỗi. Cách sửa: cho ONT chạy <b>bridge</b>, router công ty quay PPPoE.',
        '<b>CGNAT</b>: nhà mạng NAT thêm một lớp, WAN của router nhận IP <code>100.64.x.x</code>. Lúc đó port forwarding không bao giờ chạy; phải xin IP tĩnh hoặc IP public.',
      ]) },
      { h: 'IP tĩnh và IP động', html: table(['', 'IP động (mặc định)', 'IP tĩnh'], [
        ['Cấp', 'Đổi khi reset ONT hoặc định kỳ', 'Cố định, thường trả thêm tiền'],
        ['Hợp với', 'Văn phòng chỉ lướt web', 'VPN site-to-site, máy chủ, camera xem từ ngoài, whitelist IP với đối tác'],
        ['Không có IP tĩnh mà vẫn cần', 'Dùng DDNS (tên miền tự cập nhật IP)', ''],
      ]) },
      { h: '"Mạng chậm" chậm ở đâu', html: ul([
        'Chậm mọi web, cả trong nước: thường là đường truyền văn phòng (đầy băng thông, ONT lỗi) hoặc Wi-Fi.',
        'Chỉ chậm web nước ngoài, nhiều nơi cùng bị: hay do sự cố cáp quang biển quốc tế. Theo dõi tin nhà mạng, không sửa được ở công ty.',
        'Một máy chậm, máy khác bình thường: card mạng, Wi-Fi yếu, máy nhiễm mã độc, đang đồng bộ OneDrive/cập nhật Windows.',
        'Đo: speedtest tới máy chủ trong nước và nước ngoài; <code>ping -n 50 8.8.8.8</code> xem tỉ lệ mất gói; <code>tracert</code> xem chậm từ chặng nào.',
      ]) },
    ] },

  { id: 'dns', group: 'Internet', title: 'DNS: đổi tên thành IP',
    lead: 'Gần một nửa các ca "không vào được web" là lỗi DNS. Dấu hiệu kinh điển: ping IP được, ping tên không được.',
    sections: [
      { h: 'Một lần phân giải tên', html: ol([
        'Máy xem <b>cache</b> của mình và file <code>hosts</code> (Windows: <code>C:\\Windows\\System32\\drivers\\etc\\hosts</code>).',
        'Không có thì hỏi <b>DNS server được cấu hình</b> (resolver): DNS của router, của AD, hoặc 8.8.8.8, 1.1.1.1.',
        'Resolver hỏi lần lượt: root server → máy chủ của <code>.vn</code> → máy chủ quản lý tên miền (authoritative) → lấy được IP.',
        'Kết quả được cache theo <b>TTL</b>. Đổi bản ghi rồi mà người dùng vẫn vào chỗ cũ: chờ hết TTL hoặc xoá cache.',
      ]) },
      { h: 'Loại bản ghi', html: table(['Loại', 'Dùng để', 'Ví dụ'], [
        ['A', 'Tên → IPv4', '<code>www → 203.0.113.10</code>'], ['AAAA', 'Tên → IPv6', '<code>www → 2001:db8::10</code>'],
        ['CNAME', 'Tên này là bí danh của tên khác', '<code>mail → ghs.googlehosted.com</code>'],
        ['MX', 'Mail của tên miền gửi về đâu', 'Google Workspace, Microsoft 365'],
        ['TXT', 'Ghi chú, xác minh, chống giả mạo mail', 'SPF, DKIM, DMARC, mã xác minh domain'],
        ['NS', 'Máy chủ nào quản lý tên miền', 'Đổi nhà cung cấp DNS = đổi NS'],
        ['PTR', 'IP → tên (tra ngược)', 'Mail server cần PTR đúng'],
        ['SRV', 'Dịch vụ nằm ở máy nào, cổng nào', 'Active Directory, SIP'],
      ]) },
      { h: 'DNS nội bộ trong công ty', html: ul([
        'Công ty có Active Directory thì máy trạm <b>phải dùng DNS của domain controller</b>. Đặt DNS 8.8.8.8 cho máy trong domain là lỗi: không join domain, không đăng nhập được, không thấy ổ mạng.',
        'DNS nội bộ tự chuyển tiếp (forwarder) các tên ngoài Internet ra DNS của nhà mạng hoặc 8.8.8.8.',
        '<b>Split DNS</b>: cùng tên <code>portal.congty.vn</code> trong công ty trả IP nội bộ, ngoài Internet trả IP public.',
      ]) },
      { h: 'Lệnh kiểm', html: code('nslookup portal.congty.vn            # hỏi DNS đang dùng\nnslookup portal.congty.vn 8.8.8.8    # hỏi thẳng 8.8.8.8 để so\nipconfig /displaydns                 # xem cache\nipconfig /flushdns                   # xoá cache\n\n# macOS / Linux\ndig portal.congty.vn +short\ndig MX congty.vn') + callout('ok', 'Cách đọc', 'Hỏi DNS nội bộ ra kết quả khác 8.8.8.8 có thể là đúng (split DNS) hoặc DNS nội bộ đang giữ bản cũ. "Non-existent domain" = tên chưa có bản ghi. "Request timed out" = không hỏi được DNS server (sai IP DNS, firewall chặn cổng 53).') },
    ] },

  { id: 'dhcp', group: 'Internet', title: 'DHCP: tự cấp IP',
    lead: 'DHCP cấp cho máy IP, mask, gateway, DNS. Hầu hết lỗi "không có mạng" ở văn phòng là lỗi DHCP hoặc đi kèm nó.',
    sections: [
      { h: 'Bốn bước DORA', html: ol([
        '<b>Discover</b>: máy mới vào mạng phát broadcast "có ai cấp IP không?".',
        '<b>Offer</b>: DHCP server đề nghị một IP còn trống.',
        '<b>Request</b>: máy nhận lời.',
        '<b>Acknowledge</b>: server xác nhận, ghi thời hạn thuê (lease). Hết nửa thời hạn máy tự xin gia hạn.',
      ]) + '<p>Không ai trả lời Offer thì Windows tự đặt IP <code>169.254.x.x</code>.</p>' },
      { h: 'Các thông số (option) hay gặp', html: table(['Option', 'Cấp gì'], [
        ['1, 3', 'Subnet mask, gateway (router)'], ['6', 'DNS server'], ['15', 'Tên miền (vd <code>congty.local</code>)'],
        ['42', 'NTP server'], ['43', 'Dữ liệu riêng hãng: access point tìm controller'], ['66, 67', 'TFTP server và file boot: cài Windows qua mạng (PXE), điện thoại IP lấy cấu hình'],
      ]) },
      { h: 'Trong mạng công ty', html: ul([
        '<b>Scope</b>: mỗi VLAN một dải cấp phát. Chừa đầu dải cho thiết bị đặt tay (gateway, máy in, server).',
        '<b>Reservation</b>: cố định IP theo MAC cho máy in, camera. Tốt hơn đặt IP tay trên thiết bị vì quản lý ở một chỗ.',
        '<b>DHCP relay</b> (<code>ip helper-address</code>): DHCP server nằm ở VLAN server, các VLAN khác cần router/switch lớp 3 chuyển tiếp broadcast tới nó.',
        '<b>Thời hạn thuê</b>: mạng khách, Wi-Fi đông người đặt ngắn (2–4 giờ) để IP được thu hồi nhanh; mạng nhân viên 1–8 ngày.',
      ]) + callout('bad', 'Rogue DHCP', 'Ai đó cắm một router Wi-Fi gia đình vào mạng công ty bằng cổng LAN: nó phát IP <code>192.168.1.x</code>, máy nhận IP này mất mạng. Dấu hiệu: vài máy có gateway lạ. Chống: bật <b>DHCP snooping</b> trên switch.') },
      { h: 'Lệnh', html: code('ipconfig /all        # xem DHCP Server, Lease Obtained, DNS\nipconfig /release\nipconfig /renew      # xin lại IP\n\n# macOS\nsudo ipconfig set en0 DHCP') },
    ] },

  { id: 'https', group: 'Internet', title: 'Web, HTTPS và chứng chỉ',
    lead: 'Mở một trang web gồm: phân giải tên, kết nối TCP 443, bắt tay TLS, rồi mới gửi HTTP. Lỗi ở bước nào thì trình duyệt báo khác nhau.',
    sections: [
      { h: 'Trình duyệt báo gì, lỗi ở đâu', html: table(['Thông báo', 'Hỏng ở bước', 'Xem gì'], [
        ['<code>DNS_PROBE_FINISHED_NXDOMAIN</code>', 'DNS', 'Gõ sai tên, DNS nội bộ thiếu bản ghi'],
        ['<code>ERR_CONNECTION_TIMED_OUT</code>', 'TCP', 'Firewall, proxy, server tắt'],
        ['<code>ERR_CONNECTION_REFUSED</code>', 'TCP', 'Tới được máy nhưng dịch vụ không chạy ở cổng đó'],
        ['<code>NET::ERR_CERT_DATE_INVALID</code>', 'TLS', 'Chứng chỉ hết hạn, <b>hoặc giờ máy tính sai</b>'],
        ['<code>NET::ERR_CERT_AUTHORITY_INVALID</code>', 'TLS', 'Chứng chỉ tự ký, thiếu CA nội bộ, firewall soi HTTPS'],
        ['<code>ERR_PROXY_CONNECTION_FAILED</code>', 'Proxy', 'Máy đặt proxy nhưng proxy không chạy'],
        ['403, 404, 500, 502', 'Ứng dụng', 'Đã tới server; lỗi phía web, không phải mạng'],
      ]) },
      { h: 'Chứng chỉ HTTPS', html: ul([
        'Chứng chỉ chứng minh "đây đúng là <code>congty.vn</code>", do CA (Let\'s Encrypt, DigiCert, Sectigo…) ký. Trình duyệt tin CA vì có sẵn danh sách CA gốc.',
        'Chứng chỉ có ngày bắt đầu và ngày hết hạn. <b>Đồng hồ máy sai</b> (pin CMOS hết, múi giờ sai) làm mọi trang HTTPS báo lỗi.',
        'Firewall có tính năng soi HTTPS (SSL inspection) phải cài chứng chỉ CA của firewall lên máy trạm, không thì web nào cũng báo lỗi chứng chỉ.',
      ]) },
      { h: 'Proxy và PAC', html: ul([
        'Công ty dùng proxy để lọc web: cấu hình ở Windows Settings → Network → Proxy, hoặc file PAC tự động.',
        'Laptop mang về nhà vẫn để proxy công ty thì không vào được mạng: tắt proxy hoặc dùng PAC/WPAD để tự nhận biết.',
        'Kiểm proxy của Windows cho các dịch vụ hệ thống: <code>netsh winhttp show proxy</code>.',
      ]) },
    ] },
];
