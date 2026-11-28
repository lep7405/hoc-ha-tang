// Nhóm "Helpdesk": quy trình chẩn đoán, lệnh, tình huống, bảo mật, câu hỏi phỏng vấn.
PAGES.push(
  { id: 'quy-trinh', group: 'Helpdesk: xử lý sự cố', title: 'Quy trình khi người dùng báo "mất mạng"',
    lead: 'Hỏi đúng câu và kiểm theo thứ tự từ dưới lên thì phần lớn ca xử lý trong 5 phút, và biết lúc nào phải chuyển lên cấp cao hơn.',
    sections: [
      { h: 'Hỏi trước khi đụng vào máy', html: ul([
        '<b>Một người hay nhiều người?</b> Cả phòng, cả tầng cùng mất thì lỗi ở switch, AP, đường truyền; một người thì lỗi ở máy đó hoặc cổng/dây của họ.',
        '<b>Mất hẳn hay chỉ một trang, một ứng dụng?</b> Chỉ một dịch vụ thì thường là DNS, firewall hoặc dịch vụ đó chết.',
        '<b>Từ lúc nào, vừa thay đổi gì?</b> Chuyển chỗ ngồi, cắm lại dây, cập nhật Windows, đổi mật khẩu, mang laptop về nhà.',
        '<b>Dây hay Wi-Fi? Trong văn phòng hay ở nhà qua VPN?</b>',
      ]) },
      { h: 'Kiểm từ dưới lên', html: flow([
        ['Có link không', 'Đèn cổng mạng, biểu tượng mạng, Wi-Fi có kết nối. <span class="no">Không</span>: dây, ổ tường, cổng switch, Wi-Fi tắt, chế độ máy bay.'],
        ['Có IP đúng dải không', '<code>ipconfig /all</code>: IP, mask, gateway, DNS, DHCP server. <span class="no">169.254.x.x</span>: không xin được DHCP. <span class="no">IP lạ (192.168.1.x)</span>: rogue DHCP hoặc nhầm Wi-Fi.'],
        ['Ping được gateway không', '<code>ping 10.1.20.1</code>. <span class="no">Không</span>: VLAN sai, IP trùng, firewall cục bộ, switch lỗi.'],
        ['Ra Internet bằng IP không', '<code>ping 8.8.8.8</code>. <span class="no">Không</span> mà gateway được: đường truyền, firewall, NAT. Hỏi xem người khác có bị không.'],
        ['Phân giải tên được không', '<code>nslookup google.com</code>. <span class="no">Không</span> mà ping 8.8.8.8 được: lỗi DNS.'],
        ['Mở được dịch vụ không', 'Trình duyệt, <code>Test-NetConnection host -Port 443</code>. <span class="no">Không</span>: proxy, chứng chỉ, firewall chặn cổng, dịch vụ chết.'],
      ]) },
      { h: 'Khi nào chuyển lên trên', html: ul([
        'Nhiều người cùng mất, hoặc thiết bị mạng (switch, firewall, AP) có đèn lỗi.',
        'Cần đổi cấu hình switch, firewall, DHCP mà mình không có quyền.',
        'Nghi bị tấn công: mạng chậm bất thường cả công ty, máy gửi lưu lượng lạ, nhiều tài khoản bị khoá cùng lúc.',
      ]) + callout('ok', 'Ghi ticket cho người sau đọc được', 'Ghi: triệu chứng, phạm vi (ai, ở đâu), các bước đã kiểm và kết quả (dán output <code>ipconfig /all</code>), nguyên nhân, cách sửa. Lần sau gặp lại chỉ cần tìm.') },
    ] },

  { id: 'lenh', group: 'Helpdesk: xử lý sự cố', title: 'Lệnh mạng và cách đọc kết quả',
    lead: 'Mười mấy lệnh dưới đây đủ cho gần hết công việc chẩn đoán mạng ở máy trạm.',
    sections: [
      { h: 'Windows', html: table(['Lệnh', 'Dùng để', 'Đọc gì'], [
        ['<code>ipconfig /all</code>', 'Xem cấu hình mạng', 'IPv4, Subnet Mask, Default Gateway, DNS Servers, DHCP Server, Physical Address (MAC), Lease Obtained'],
        ['<code>ipconfig /release</code>, <code>/renew</code>', 'Xin lại IP', 'Báo lỗi "unable to contact DHCP server": DHCP hoặc VLAN'],
        ['<code>ipconfig /flushdns</code>', 'Xoá cache DNS', 'Dùng sau khi đổi bản ghi DNS'],
        ['<code>ping -t 10.1.20.1</code>', 'Kiểm thông, đo độ trễ liên tục', '<code>time=</code> nhảy lớn, <code>Request timed out</code> xen kẽ = chập chờn'],
        ['<code>tracert 8.8.8.8</code>', 'Xem gói đi qua những chặng nào', 'Chặng nào bắt đầu mất hoặc trễ tăng vọt. Vài chặng <code>*</code> là bình thường (router không trả lời ping)'],
        ['<code>pathping 8.8.8.8</code>', 'Như tracert nhưng đo mất gói từng chặng', 'Cột "Lost/Sent" ở chặng cuối mới đáng quan tâm'],
        ['<code>nslookup tên [dns]</code>', 'Hỏi DNS', 'Server trả lời là ai, tên ra IP nào'],
        ['<code>arp -a</code>', 'Bảng IP ↔ MAC', 'MAC của gateway lạ = có thiết bị lạ hoặc trùng IP'],
        ['<code>netstat -ano</code>', 'Kết nối và cổng đang mở, kèm PID', 'Tìm tiến trình đang chiếm cổng hoặc kết nối lạ'],
        ['<code>route print</code>', 'Bảng định tuyến', 'Có route tới dải công ty khi lên VPN chưa'],
        ['<code>netsh wlan show interfaces</code>', 'Thông số Wi-Fi', 'Signal (%), kênh, băng tần, tốc độ thu/phát'],
        ['<code>Test-NetConnection host -Port 445</code>', 'Kiểm một cổng', 'TcpTestSucceeded'],
        ['<code>Get-NetAdapter</code>', 'Card mạng và tốc độ link', 'LinkSpeed 100 Mbps trên máy lẽ ra 1 Gbps = dây hoặc cổng có vấn đề'],
      ]) },
      { h: 'macOS và Linux', html: table(['Lệnh', 'Tương đương'], [
        ['<code>ip a</code> (Linux), <code>ifconfig</code> (macOS)', 'ipconfig'], ['<code>ip r</code>, <code>netstat -rn</code>', 'route print'],
        ['<code>dig tên</code>, <code>dig @8.8.8.8 tên</code>', 'nslookup'], ['<code>traceroute</code>, <code>mtr</code>', 'tracert, pathping'],
        ['<code>ss -tulpn</code>', 'netstat -ano'], ['<code>nc -vz host 443</code>', 'Test-NetConnection'],
        ['<code>networksetup -getinfo Wi-Fi</code> (macOS)', 'Thông tin Wi-Fi'],
      ]) },
      { h: 'Mẫu output cần nhận ra', html: code(
`Ethernet adapter Ethernet:
   Autoconfiguration IPv4 Address. . : 169.254.37.12   ← không nhận được DHCP
   Subnet Mask . . . . . . . . . . . : 255.255.0.0
   Default Gateway . . . . . . . . . :                 ← không có gateway

Wireless LAN adapter Wi-Fi:
   IPv4 Address. . . . . . . . . . . : 192.168.1.105
   Default Gateway . . . . . . . . . : 192.168.1.1     ← dải lạ trong văn phòng: rogue DHCP
   DHCP Server . . . . . . . . . . . : 192.168.1.1        hoặc đang vào nhầm Wi-Fi`) },
    ] },

  { id: 'tinh-huong', group: 'Helpdesk: xử lý sự cố', title: 'Tình huống thường gặp',
    lead: 'Mỗi tình huống: dấu hiệu, nguyên nhân hay gặp, cách xử lý. Bấm để mở.',
    sections: [
      { h: 'Máy trạm', html: qa([
        ['Máy nhận IP 169.254.x.x', 'Không xin được IP. Kiểm: dây và đèn link; cổng switch đúng VLAN; DHCP scope còn IP trống không (hết dải là lỗi rất hay gặp ở Wi-Fi khách); DHCP relay trên switch lõi. <code>ipconfig /renew</code> sau khi sửa.'],
        ['Báo "Windows has detected an IP address conflict"', 'Hai máy cùng IP: thường là ai đó đặt IP tay trùng với dải DHCP, hoặc máy in đặt IP tĩnh nằm trong dải cấp phát. Tìm bằng <code>arp -a</code> (MAC nào đang giữ IP), chuyển thiết bị đặt tay ra ngoài dải DHCP hoặc dùng reservation.'],
        ['Ping được 8.8.8.8 nhưng không vào được web nào', 'Lỗi DNS. Kiểm DNS máy đang dùng (<code>ipconfig /all</code>), thử <code>nslookup google.com 8.8.8.8</code>. Máy trong domain phải dùng DNS nội bộ; DNS server nội bộ chết hoặc mất forwarder thì cả công ty bị.'],
        ['Mọi trang HTTPS báo lỗi chứng chỉ', 'Đồng hồ máy sai (kiểm ngày giờ, múi giờ, pin CMOS), hoặc firewall soi HTTPS mà máy chưa có CA của firewall.'],
        ['Mạng chỉ 100 Mbps, thỉnh thoảng rớt', 'Dây hỏng một cặp lõi, đầu bấm lỏng, dây quá 100 m, cổng switch lỗi. Đổi dây, đổi cổng; xem LinkSpeed.'],
        ['Không vào được một trang, người khác vẫn vào', 'Cache DNS cũ (<code>ipconfig /flushdns</code>), file hosts bị sửa, proxy/extension trình duyệt, IP của máy bị chặn. Thử trình duyệt ẩn danh và thử bằng mạng 4G để khoanh vùng.'],
      ]) },
      { h: 'Wi-Fi và họp trực tuyến', html: qa([
        ['Wi-Fi "connected, no internet"', 'Thường không nhận được IP (hết DHCP của VLAN đó) hoặc SSID gắn VLAN không thông lên lõi. Kiểm bằng một máy khác cùng SSID; nếu tất cả bị thì là AP/VLAN/DHCP.'],
        ['Teams, Zoom giật hình, tiếng rè', 'Thoại/video cần độ trễ và dao động trễ (jitter) thấp, không cần nhiều băng thông. Kiểm Wi-Fi (Signal), đường truyền có đang bị chiếm (ai đó tải lớn, sao lưu), cắm dây thử. Firewall nên ưu tiên (QoS) lưu lượng họp.'],
        ['Máy in mạng "offline"', 'Máy in đổi IP (DHCP cấp IP mới) trong khi máy tính trỏ cổng in vào IP cũ. Dùng reservation cho máy in và cài máy in theo tên hoặc qua print server.'],
      ]) },
      { h: 'Cả văn phòng', html: qa([
        ['Cả mạng đứng hình vài phút, đèn switch nháy loạn', 'Loop mạng: ai đó cắm một dây nối hai ổ tường, hoặc cắm switch nhỏ tạo vòng. Rút dây nghi ngờ; bật Spanning Tree và loop protection trên switch.'],
        ['Một nhóm máy nhận IP 192.168.1.x lạ', 'Rogue DHCP: router Wi-Fi gia đình cắm vào mạng bằng cổng LAN. Tìm MAC của DHCP server lạ (<code>ipconfig /all</code> → DHCP Server, rồi <code>arp -a</code>), lần theo bảng MAC của switch để ra cổng. Bật DHCP snooping.'],
        ['Internet mất hẳn, mạng nội bộ vẫn chạy', 'Xem firewall: WAN có IP không, ONT có đèn LOS đỏ không. Gọi nhà mạng kèm mã hợp đồng; nếu có đường dự phòng kiểm failover đã chạy chưa.'],
      ]) },
      { h: 'VPN và làm việc từ xa', html: qa([
        ['Lên VPN được nhưng không mở được ổ chung', 'Trùng dải IP với mạng nhà, thiếu route, DNS chưa trỏ về nội bộ, hoặc firewall chưa mở từ dải VPN tới file server. Thử truy cập bằng IP: được thì là DNS, không được thì là route/firewall.'],
        ['VPN rớt liên tục khi ở khách sạn, quán cà phê', 'Mạng đó chặn cổng/giao thức của VPN (IPsec UDP 500/4500). Dùng chế độ SSL VPN qua TCP 443 nếu có. Còn captive portal chưa đăng nhập thì VPN không lên.'],
      ]) },
    ] },

  { id: 'bao-mat', group: 'Helpdesk: xử lý sự cố', title: 'Bảo mật mạng cho người làm helpdesk',
    lead: 'Phần lớn sự cố bảo mật ở doanh nghiệp vừa và nhỏ đi qua những lỗ rất cơ bản. Đây là danh sách nên kiểm định kỳ.',
    sections: [
      { h: 'Danh sách kiểm', html: ul([
        'Đổi mật khẩu mặc định của router, switch, AP, camera, máy in. Tắt quản trị từ phía Internet (WAN).',
        'Cập nhật firmware firewall, AP, NAS: nhiều lỗ hổng bị khai thác hàng loạt ngay sau khi công bố.',
        'Tách VLAN cho khách, camera, IoT; khách không thấy mạng nội bộ.',
        'Không mở RDP, SMB, giao diện quản trị ra Internet. Truy cập từ xa qua VPN có MFA.',
        'Wi-Fi nhân viên dùng 802.1X, mật khẩu Wi-Fi khách đổi định kỳ.',
        'Bật DHCP snooping, port security/802.1X cho cổng có dây ở khu vực công cộng (sảnh, phòng họp).',
        'Lọc DNS (chặn tên miền độc hại, mới đăng ký) là lớp chặn mã độc và lừa đảo rẻ mà hiệu quả.',
        'Giữ log firewall đủ lâu để tra lại khi có sự cố.',
      ]) },
      { h: 'Dấu hiệu nên báo lên ngay', html: ul([
        'Một máy gửi lưu lượng lớn bất thường ra ngoài hoặc dò nhiều máy trong mạng.',
        'Nhiều người cùng nhận mail lừa đăng nhập, hoặc nhiều tài khoản bị khoá cùng lúc.',
        'File trên ổ chung đổi đuôi lạ hàng loạt (dấu hiệu mã độc tống tiền): rút dây máy nghi ngờ khỏi mạng, không tắt máy, báo ngay.',
      ]) },
    ] },

  { id: 'phong-van', group: 'Helpdesk: xử lý sự cố', title: 'Câu hỏi phỏng vấn helpdesk về mạng',
    lead: 'Các câu hay được hỏi ở vị trí IT helpdesk, kèm ý chính cần trả lời. Trả lời kèm một ví dụ thực tế sẽ ăn điểm hơn thuộc lòng.',
    sections: [
      { h: 'Câu hỏi', html: qa([
        ['Gõ google.com vào trình duyệt thì chuyện gì xảy ra?', 'DNS phân giải tên ra IP → máy thấy IP ngoài mạng nên gửi tới gateway (ARP lấy MAC gateway) → router NAT ra Internet → bắt tay TCP 443 → bắt tay TLS, kiểm chứng chỉ → gửi HTTP GET → nhận trang về và hiển thị.'],
        ['Switch khác router thế nào?', 'Switch chuyển khung trong một mạng theo MAC (lớp 2). Router chuyển gói giữa các mạng theo IP (lớp 3). Switch lớp 3 làm được cả hai.'],
        ['DHCP chạy thế nào? Máy không nhận được IP thì bạn làm gì?', 'DORA. Thấy 169.254: kiểm link, VLAN của cổng, scope còn IP không, relay, rồi renew.'],
        ['TCP khác UDP?', 'TCP có bắt tay, đảm bảo đến đủ và đúng thứ tự (web, file); UDP gửi luôn, nhanh, không đảm bảo (DNS, thoại, video).'],
        ['/24 có bao nhiêu máy? 255.255.255.192 là /mấy?', '254 máy. 255.255.255.192 là /26 (62 máy).'],
        ['VLAN là gì, vì sao dùng?', 'Chia một switch thành nhiều mạng riêng: tách khách, camera, nhân viên; giảm broadcast; dễ áp chính sách.'],
        ['Người dùng nói "Internet chậm". Bạn bắt đầu từ đâu?', 'Hỏi phạm vi (một người hay nhiều), chậm mọi thứ hay một trang, dây hay Wi-Fi; đo speedtest, ping mất gói, tracert; kiểm có ai đang chiếm băng thông.'],
        ['NAT là gì?', 'Đổi IP nội bộ thành IP public khi ra Internet, để nhiều máy dùng chung một IP public.'],
        ['DNS hỏng thì triệu chứng là gì?', 'Ping IP được, gõ tên không được; trong domain thì không đăng nhập, không nhận GPO, không thấy ổ mạng.'],
        ['APIPA là gì?', 'Địa chỉ 169.254.x.x máy Windows tự đặt khi không có DHCP. Là dấu hiệu lỗi, không phải cách chạy bình thường.'],
      ]) },
    ] },

  { id: 'tra-nhanh', group: 'Tra nhanh', title: 'Bảng tra nhanh',
    lead: 'Gom những con số hay phải tra lại vào một trang.',
    sections: [
      { h: 'Dải IP', html: table(['Dải', 'Là'], [
        ['10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16', 'Nội bộ'], ['127.0.0.0/8', 'Loopback'], ['169.254.0.0/16', 'APIPA (lỗi DHCP)'],
        ['100.64.0.0/10', 'CGNAT nhà mạng'], ['224.0.0.0/4', 'Multicast'], ['0.0.0.0/0', 'Mọi địa chỉ (default route)'],
      ]) },
      { h: 'Prefix → số máy', html: table(['/30', '/29', '/28', '/27', '/26', '/25', '/24', '/23', '/22'], [['2', '6', '14', '30', '62', '126', '254', '510', '1.022']]) },
      { h: 'Cổng', html: table(['Dịch vụ', 'Cổng'], [
        ['DNS', '53'], ['DHCP', '67/68 UDP'], ['HTTP / HTTPS', '80 / 443'], ['SSH', '22'], ['RDP', '3389'], ['SMB', '445'],
        ['LDAP / LDAPS', '389 / 636'], ['Kerberos', '88'], ['SMTP gửi mail', '587, 465'], ['IMAPS / POP3S', '993 / 995'], ['NTP', '123 UDP'], ['SNMP', '161 UDP'],
      ]) },
      { h: 'Wi-Fi và cáp', html: ul([
        'Kênh 2,4 GHz không chồng nhau: <b>1, 6, 11</b>.',
        'Cáp đồng tối đa <b>100 m</b> một đoạn. Cat6A cho 10 Gbps đủ 100 m.',
        'Giờ lệch quá <b>5 phút</b> với domain controller là lỗi đăng nhập Kerberos.',
      ]) },
    ] },
);
