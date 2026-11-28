// Nhóm "Mạng công ty": thiết bị, mô hình, VLAN, thiết kế mẫu, Wi-Fi, firewall, VPN, mạng và Active Directory.
PAGES.push(
  { id: 'thiet-bi', group: 'Mạng công ty', title: 'Thiết bị và cáp',
    lead: 'Biết thiết bị nào làm việc gì để khi sự cố biết khởi động lại cái gì, gọi ai, và đừng cắm nhầm.',
    sections: [
      { h: 'Thiết bị', html: table(['Thiết bị', 'Làm gì', 'Lưu ý khi vận hành'], [
        ['ONT / modem', 'Đầu cuối cáp quang của nhà mạng', 'Thuộc nhà mạng. Đèn LOS đỏ = đứt quang, gọi tổng đài. Nên để chế độ bridge.'],
        ['Firewall / router', 'Gateway ra Internet, NAT, luật chặn mở, VPN', 'Điểm chết chung của cả văn phòng: cần UPS, sao lưu cấu hình.'],
        ['Switch lớp 3 (core)', 'Định tuyến giữa các VLAN tốc độ cao', 'Văn phòng nhỏ thường gộp vai trò này vào firewall.'],
        ['Switch lớp 2 (access)', 'Cắm máy tính, AP, camera; chia VLAN theo cổng', 'Switch PoE cấp điện cho AP, camera, điện thoại IP qua dây mạng: kiểm tổng công suất PoE.'],
        ['Access point (AP)', 'Phát Wi-Fi, mỗi SSID gắn một VLAN', 'Nhiều AP nên quản lý tập trung (controller hoặc cloud).'],
        ['UPS', 'Giữ điện khi mất điện', 'Mất điện vài giây là switch, firewall khởi động lại, rớt mạng vài phút.'],
        ['Patch panel, tủ rack', 'Gom dây từ các phòng về một chỗ', 'Đánh số cổng tường ↔ patch panel ↔ cổng switch, ghi vào sổ.'],
      ]) },
      { h: 'Cáp', html: table(['Loại', 'Tốc độ', 'Khoảng cách', 'Ghi chú'], [
        ['Cat5e', '1 Gbps', '100 m', 'Đủ cho máy trạm'], ['Cat6', '1 Gbps (10 Gbps tới khoảng 55 m)', '100 m', 'Thông dụng khi đi dây mới'],
        ['Cat6A', '10 Gbps', '100 m', 'AP Wi-Fi 6/7 tốc độ cao, đường trục'],
        ['Quang multimode (OM3/OM4)', '10–100 Gbps', 'Vài trăm mét', 'Nối tủ mạng trong một toà nhà'],
        ['Quang singlemode (OS2)', '1–100 Gbps', 'Hàng km', 'Nối toà nhà, nhà mạng kéo vào'],
      ]) + callout('warn', 'Dấu hiệu cáp hỏng', 'Máy chỉ nhận 100 Mbps thay vì 1 Gbps (xem tốc độ link trong Network Status), mạng lúc có lúc mất khi xê dịch dây. Đổi dây, đổi cổng trước khi nghi ngờ thứ khác. Một dây Ethernet đồng không được dài quá 100 m.') },
      { h: 'SFP và cổng uplink', html: ul([
        'Cổng SFP/SFP+ cắm module quang hoặc đồng. Module phải đúng chuẩn (1G, 10G), đúng loại cáp (SM/MM) và nhiều hãng chỉ nhận module chính hãng.',
        'Hai đầu một sợi quang phải cùng loại module và cùng bước sóng. Đèn link không lên: thử đảo hai lõi quang (TX/RX).',
      ]) },
    ] },

  { id: 'so-do', group: 'Mạng công ty', title: 'Mô hình mạng văn phòng',
    lead: 'Mạng doanh nghiệp xếp thành lớp: lõi, phân phối, truy cập. Văn phòng vừa và nhỏ gộp hai lớp đầu thành một (collapsed core).',
    sections: [
      { h: 'Ba lớp', html: table(['Lớp', 'Thiết bị', 'Vai trò'], [
        ['Core (lõi)', 'Switch lớp 3 mạnh, thường 2 cái dự phòng', 'Chuyển gói giữa các khu vực thật nhanh, không lọc phức tạp'],
        ['Distribution (phân phối)', 'Switch lớp 3 mỗi toà/tầng', 'Định tuyến giữa VLAN, áp chính sách, gom các switch tầng'],
        ['Access (truy cập)', 'Switch lớp 2 PoE ở từng tầng, AP', 'Nơi người dùng và thiết bị cắm vào'],
      ]) },
      { h: 'Sơ đồ văn phòng 150 người, 3 tầng', html: code(
`Internet ── ISP 1 (cáp quang chính) ──┐
          └─ ISP 2 (dự phòng) ──────┤
                                     ▼
                          [ Firewall (HA) ]  ← NAT, VPN, lọc web
                                     │ trunk (mọi VLAN)
                          [ Switch lõi lớp 3 ] ← gateway các VLAN, DHCP relay
                ┌──────────────┼───────────────┐
           trunk│         trunk│          trunk│
        [SW tầng 1 PoE]  [SW tầng 2 PoE]  [SW tầng 3 PoE]
         │   │   │        │   │   │         │   │
        PC  AP  Cam      PC  AP  Máy in     PC  AP
                          │
                  [ Phòng server: AD/DNS/DHCP, file, NAS ]`) },
      { h: 'Dự phòng', html: ul([
        '<b>Hai đường Internet</b> của hai nhà mạng khác nhau, firewall tự chuyển (failover) hoặc chia tải.',
        '<b>Hai firewall</b> chạy cặp HA; switch lõi xếp chồng (stack) hoặc hai cái chạy song song.',
        'Nối vòng giữa các switch phải có <b>Spanning Tree (STP)</b>, không thì sinh <b>loop</b>: broadcast chạy vòng quanh, cả mạng tê liệt trong vài giây.',
        'Cắm nhầm hai đầu một dây vào cùng một switch (hoặc qua hai ổ tường) là cách gây loop phổ biến nhất ở văn phòng. Bật BPDU guard / loop protection trên cổng của người dùng.',
      ]) },
    ] },

  { id: 'vlan', group: 'Mạng công ty', title: 'VLAN: chia mạng ảo trên cùng switch',
    lead: 'VLAN tách một switch vật lý thành nhiều mạng riêng. Mỗi VLAN là một subnet, một miền broadcast; đi từ VLAN này sang VLAN khác phải qua router hoặc firewall.',
    sections: [
      { h: 'Vì sao chia VLAN', html: ul([
        '<b>Bảo mật</b>: khách, camera, máy in không nhìn thấy máy kế toán. Luật giữa các VLAN đặt ở một chỗ (firewall/switch lớp 3).',
        '<b>Giảm broadcast</b>: mạng phẳng vài trăm máy thì broadcast (ARP, DHCP, mDNS) làm mạng ì.',
        '<b>Dễ quản lý</b>: nhìn IP biết nhóm thiết bị; ưu tiên băng thông cho thoại (QoS).',
      ]) },
      { h: 'Cổng access và cổng trunk', html: table(['', 'Access port', 'Trunk port'], [
        ['Mang bao nhiêu VLAN', 'Một', 'Nhiều, mỗi khung gắn thẻ 802.1Q (VLAN ID)'],
        ['Nối tới', 'Máy tính, máy in, camera', 'Switch khác, AP (mỗi SSID một VLAN), firewall, máy ảo'],
        ['Thiết bị cuối có biết VLAN không', 'Không', 'Có, phải hiểu thẻ 802.1Q'],
      ]) + ul([
        '<b>Native VLAN</b>: VLAN đi trên trunk mà không gắn thẻ. Hai đầu trunk phải giống nhau, lệch là lẫn mạng.',
        '<b>Voice VLAN</b>: điện thoại IP cắm vào cổng, máy tính cắm qua điện thoại; cổng đó gửi thoại ở VLAN thoại (có thẻ), dữ liệu ở VLAN thường.',
      ]) },
      { h: 'Định tuyến giữa các VLAN', html: ul([
        '<b>SVI trên switch lớp 3</b>: mỗi VLAN có một interface <code>VlanX</code> mang IP gateway (vd <code>10.1.20.1</code>). Nhanh, thông dụng nhất.',
        '<b>Router-on-a-stick</b>: một dây trunk lên router/firewall, router có sub-interface cho từng VLAN. Rẻ, hợp văn phòng nhỏ; lọc được bằng firewall.',
        'VLAN đặt gateway trên firewall thì mọi lưu lượng giữa VLAN đi qua firewall: dễ chặn mở, nhưng firewall phải đủ mạnh.',
      ]) },
      { h: 'Cấu hình mẫu (cú pháp kiểu Cisco)', html: code(
`vlan 20
 name NHAN-VIEN
!
interface GigabitEthernet1/0/5        ! cổng máy tính
 switchport mode access
 switchport access vlan 20
 spanning-tree portfast
!
interface GigabitEthernet1/0/48       ! lên switch lõi
 switchport mode trunk
 switchport trunk allowed vlan 10,20,30,40,50,99
!
interface Vlan20                      ! trên switch lõi lớp 3
 ip address 10.1.20.1 255.255.255.0
 ip helper-address 10.1.99.10         ! DHCP server ở VLAN server`) + callout('ok', 'Kiểm nhanh', '<code>show vlan brief</code> (cổng nào thuộc VLAN nào), <code>show interfaces trunk</code> (VLAN nào được phép đi qua trunk). Máy cắm vào không nhận IP: kiểm cổng đó đúng VLAN chưa và VLAN đó có được cho qua trunk lên lõi không.') },
    ] },

  { id: 'thiet-ke', group: 'Mạng công ty', title: 'Thiết kế mạng mẫu cho công ty 150 người',
    lead: 'Ví dụ trọn vẹn: chia VLAN, cấp dải IP, DHCP, luật giữa các VLAN. Dùng làm mẫu khi dựng mới hoặc soát lại mạng đang có.',
    sections: [
      { h: 'Kế hoạch VLAN và IP (chi nhánh 1, dải 10.1.0.0/16)', html: table(['VLAN', 'Tên', 'Dải', 'Gateway', 'DHCP cấp', 'Ghi chú'], [
        ['10', 'Quản trị thiết bị', '10.1.10.0/24', '10.1.10.1', 'Không (đặt tay)', 'Switch, AP, firewall, UPS. Chỉ IT vào được.'],
        ['20', 'Nhân viên (dây)', '10.1.20.0/23', '10.1.20.1', '10.1.20.50 → 10.1.21.250', '/23 = 510 máy, đủ cho máy bàn + laptop.'],
        ['30', 'Wi-Fi nhân viên', '10.1.30.0/23', '10.1.30.1', '10.1.30.20 → 10.1.31.250', 'Xác thực 802.1X bằng tài khoản công ty.'],
        ['40', 'Wi-Fi khách', '10.1.40.0/22', '10.1.40.1', '10.1.40.20 → 10.1.43.250, thuê 2 giờ', 'Chỉ ra Internet, cách ly máy với máy.'],
        ['50', 'Máy in, máy chấm công', '10.1.50.0/26', '10.1.50.1', 'Reservation theo MAC', ''],
        ['60', 'Camera', '10.1.60.0/25', '10.1.60.1', 'Reservation', 'Chỉ đầu ghi (NVR) được vào.'],
        ['70', 'Điện thoại IP', '10.1.70.0/25', '10.1.70.1', '10.1.70.20 → 10.1.70.120', 'Voice VLAN, ưu tiên QoS.'],
        ['99', 'Server', '10.1.99.0/27', '10.1.99.1', 'Không', 'AD/DNS/DHCP <code>10.1.99.10</code>, <code>.11</code>; file server <code>.20</code>.'],
      ]) },
      { h: 'Luật giữa các VLAN', html: table(['Từ \\ Tới', 'Server', 'Máy in', 'Camera', 'Quản trị', 'Internet'], [
        ['Nhân viên (dây, Wi-Fi)', 'Cho phép dịch vụ cần (DNS, AD, SMB, web nội bộ)', 'Cho phép (in 9100, 631)', 'Chặn', 'Chặn', 'Cho phép (qua lọc web)'],
        ['Khách', 'Chặn', 'Chặn', 'Chặn', 'Chặn', 'Cho phép, giới hạn băng thông'],
        ['Camera', 'Chỉ tới NVR', 'Chặn', '', 'Chặn', 'Chặn (tránh camera bị chiếm làm botnet)'],
        ['Máy in', 'Chỉ tới print server nếu có', '', 'Chặn', 'Chặn', 'Chặn hoặc chỉ cập nhật firmware'],
        ['IT (máy quản trị)', 'Cho phép', 'Cho phép', 'Cho phép', 'Cho phép (SSH, HTTPS)', 'Cho phép'],
      ]) + callout('ok', 'Nguyên tắc', 'Mặc định chặn, chỉ mở thứ cần. Viết luật theo nhóm (alias) thay vì từng IP. Ghi lý do và người yêu cầu cho từng luật mở thêm.') },
      { h: 'Đặt tên và tài liệu', html: ul([
        'Tên thiết bị theo quy ước: <code>HN-T2-SW01</code> (chi nhánh Hà Nội, tầng 2, switch 1), <code>HN-T2-AP03</code>.',
        'Bảng IPAM: dải, VLAN, IP đặt tay, MAC của reservation. Bảng cổng: ổ tường ↔ patch panel ↔ cổng switch ↔ VLAN.',
        'Sao lưu cấu hình firewall, switch tự động mỗi ngày; giữ mật khẩu thiết bị trong kho mật khẩu của IT, không để mặc định.',
      ]) },
    ] },

  { id: 'wifi', group: 'Mạng công ty', title: 'Wi-Fi doanh nghiệp',
    lead: 'Wi-Fi là nguồn phàn nàn số một. Phần lớn lỗi do phủ sóng, kênh trùng, hoặc cách xác thực, không phải do "mạng Internet yếu".',
    sections: [
      { h: 'Băng tần', html: table(['Băng', 'Ưu', 'Nhược', 'Kênh dùng'], [
        ['2,4 GHz', 'Xuyên tường tốt, đi xa', 'Chậm, chỉ 3 kênh không chồng nhau, nhiễu (lò vi sóng, Bluetooth)', '1, 6, 11'],
        ['5 GHz', 'Nhanh, nhiều kênh', 'Yếu khi qua tường', '36–48, 149–165 (và kênh DFS)'],
        ['6 GHz (Wi-Fi 6E/7)', 'Rất nhiều kênh sạch', 'Cần thiết bị mới, phủ ngắn', 'Tuỳ quy định từng nước'],
      ]) },
      { h: 'Bảo mật', html: table(['Kiểu', 'Cách đăng nhập', 'Dùng cho'], [
        ['WPA2/WPA3-Personal (PSK)', 'Một mật khẩu chung', 'Khách, thiết bị IoT. Nghỉ việc phải đổi mật khẩu cho cả công ty.'],
        ['WPA2/WPA3-Enterprise (802.1X)', 'Tài khoản riêng từng người hoặc chứng chỉ máy, qua RADIUS (NPS của Windows, FreeRADIUS, dịch vụ cloud)', 'Nhân viên. Khoá tài khoản là mất Wi-Fi ngay.'],
        ['Captive portal', 'Trang đăng nhập/điều khoản trên trình duyệt', 'Khách, sự kiện'],
      ]) + callout('warn', 'Lọc MAC không phải bảo mật', 'MAC giả được dễ dàng, và điện thoại đổi MAC ngẫu nhiên. Chỉ dùng như một lớp quản lý, không dựa vào đó để chặn người lạ.') },
      { h: 'Thiết kế phủ sóng', html: ul([
        'Nhiều AP công suất vừa tốt hơn một AP công suất lớn: điện thoại phát yếu, AP nghe được điện thoại mới là kết nối tốt.',
        'AP cạnh nhau dùng kênh khác nhau. Để controller tự chọn kênh và công suất là đủ cho văn phòng.',
        'Khoảng một AP cho 25–35 người dùng đồng thời trong phòng đông; hội trường cần tính riêng.',
        'Cùng tên SSID trên mọi AP để máy tự chuyển (roaming) khi đi lại.',
      ]) },
      { h: 'Lỗi hay gặp', html: ul([
        '"Kết nối được nhưng không có Internet": đã vào Wi-Fi nhưng không nhận IP (hết dải DHCP của VLAN khách) hoặc VLAN của SSID không được cho qua trunk tới AP.',
        'Rớt mạng khi đi giữa các phòng: roaming kém, AP cũ chưa thả máy. Bật 802.11k/v/r nếu thiết bị hỗ trợ.',
        'Chậm vào giờ cao điểm: quá nhiều người trên một AP, hoặc máy cũ chỉ chạy 2,4 GHz kéo cả kênh chậm theo.',
        'Laptop Windows không thấy mạng 5 GHz: card cũ không hỗ trợ, hoặc driver cài chế độ "2.4GHz only".',
      ]) },
    ] },

  { id: 'firewall', group: 'Mạng công ty', title: 'Firewall, NAT và DMZ',
    lead: 'Firewall là cửa ra vào của mạng công ty: quyết định gói nào được đi, đổi địa chỉ (NAT), và thường kiêm VPN, lọc web.',
    sections: [
      { h: 'Luật firewall chạy thế nào', html: ul([
        'Luật được xét <b>từ trên xuống</b>, gặp luật khớp đầu tiên là dừng. Luật cuối cùng ngầm định là chặn hết.',
        'Firewall <b>stateful</b> nhớ kết nối: cho phép chiều đi thì gói trả về tự được cho qua, không cần luật chiều ngược.',
        'Mỗi luật gồm: nguồn, đích, dịch vụ (cổng), hành động, ghi log. Luật "any → any" là dấu hiệu cần soát lại.',
      ]) },
      { h: 'NAT và mở cổng', html: table(['Kiểu', 'Làm gì', 'Ví dụ'], [
        ['Source NAT / PAT', 'Nhiều máy nội bộ đi ra Internet bằng IP public của công ty', 'Mặc định cho mọi VLAN ra Internet'],
        ['Destination NAT (port forwarding)', 'Mở một dịch vụ nội bộ ra Internet', '<code>203.0.113.10:443</code> → <code>10.1.99.30:443</code>'],
        ['1:1 NAT', 'Một IP public gắn với một máy nội bộ', 'Mail server, tổng đài'],
      ]) + callout('bad', 'Đừng mở RDP (3389) ra Internet', 'RDP mở thẳng ra ngoài bị dò mật khẩu liên tục và là đường vào phổ biến của mã độc tống tiền. Cho người dùng vào qua VPN có MFA.') },
      { h: 'DMZ', html: '<p>DMZ là một vùng riêng cho máy chủ phải nhận kết nối từ Internet (web, mail gateway). Internet vào được DMZ; DMZ chỉ vào được nội bộ ở đúng vài cổng cần thiết. Máy trong DMZ bị chiếm thì kẻ xâm nhập vẫn chưa ở trong mạng nhân viên.</p>' },
      { h: 'Tính năng hay có (UTM / NGFW)', html: ul([
        '<b>Lọc web theo danh mục</b>: chặn trang cờ bạc, độc hại.',
        '<b>IPS</b>: chặn mẫu tấn công đã biết. <b>Diệt virus ở cổng</b>.',
        '<b>Soi HTTPS (SSL inspection)</b>: phải cài CA của firewall lên máy trạm; một số ứng dụng (ngân hàng, cập nhật) cần loại trừ.',
        '<b>Nhận diện ứng dụng</b>: chặn hoặc giới hạn băng thông theo ứng dụng (vd YouTube) thay vì theo cổng.',
      ]) },
    ] },

  { id: 'vpn', group: 'Mạng công ty', title: 'VPN',
    lead: 'VPN tạo đường hầm mã hoá qua Internet: nối hai văn phòng với nhau, hoặc cho nhân viên ở ngoài vào mạng công ty.',
    sections: [
      { h: 'Hai kiểu VPN', html: table(['', 'Site-to-site', 'Remote access'], [
        ['Nối', 'Văn phòng ↔ văn phòng, văn phòng ↔ cloud', 'Laptop nhân viên ↔ công ty'],
        ['Giao thức hay dùng', 'IPsec (IKEv2)', 'SSL VPN, IPsec IKEv2, WireGuard'],
        ['Người dùng có biết không', 'Không, chạy giữa hai firewall', 'Phải mở phần mềm VPN, đăng nhập (nên có MFA)'],
        ['Hỏng thì', 'Cả chi nhánh mất kết nối về trụ sở', 'Một người không vào được'],
      ]) },
      { h: 'Split tunnel và full tunnel', html: ul([
        '<b>Full tunnel</b>: mọi lưu lượng của laptop đi về công ty rồi mới ra Internet. Kiểm soát chặt, nhưng tốn băng thông công ty, họp video có thể giật.',
        '<b>Split tunnel</b>: chỉ lưu lượng tới dải nội bộ (vd <code>10.0.0.0/8</code>) đi qua VPN; web thường đi thẳng.',
      ]) },
      { h: 'Lỗi hay gặp', html: ul([
        '<b>Kết nối được VPN nhưng không vào được server</b>: trùng dải IP với mạng nhà (xem bài tập 11 ở phần subnet), thiếu route cho dải đó, hoặc firewall chưa mở từ dải VPN tới server.',
        '<b>Vào được bằng IP, không vào được bằng tên</b>: DNS khi lên VPN chưa trỏ về DNS nội bộ.',
        '<b>VPN chập chờn, web lớn không tải được</b>: MTU (gói bị cắt vì đường hầm thêm header). Giảm MTU/MSS trên VPN.',
        '<b>Site-to-site không lên</b>: hai bên lệch tham số pha 1/pha 2 (mã hoá, hash, DH group, thời gian sống), sai pre-shared key, hoặc ISP đổi IP public.',
      ]) },
    ] },

  { id: 'ad-mang', group: 'Mạng công ty', title: 'Mạng và Active Directory',
    lead: 'Máy trong domain phụ thuộc vào mạng nhiều hơn người ta nghĩ: DNS, giờ hệ thống và vài cổng phải đúng thì mới đăng nhập, nhận chính sách, vào ổ chung được.',
    sections: [
      { h: 'Ba điều kiện', html: ol([
        '<b>DNS trỏ về domain controller</b>: máy tìm DC qua bản ghi SRV (<code>_ldap._tcp.dc._msdcs.congty.local</code>). DNS sai là join domain, đăng nhập, GPO đều lỗi.',
        '<b>Giờ lệch dưới 5 phút</b> so với DC (Kerberos). Lệch nhiều thì báo lỗi đăng nhập khó hiểu. Kiểm: <code>w32tm /query /status</code>.',
        '<b>Thông các cổng</b> tới DC: 53 (DNS), 88 (Kerberos), 135 và dải cổng động (RPC), 389/636 (LDAP), 445 (SMB, GPO), 464 (đổi mật khẩu).',
      ]) },
      { h: 'Lệnh kiểm', html: code('nltest /dsgetdc:congty.local          # tìm được DC nào\nnslookup -type=SRV _ldap._tcp.dc._msdcs.congty.local\nw32tm /query /status                    # nguồn giờ, độ lệch\ngpresult /r                             # đã nhận GPO nào\nTest-ComputerSecureChannel -Verbose     # quan hệ tin cậy máy - domain còn tốt không')
        + callout('warn', '"The trust relationship between this workstation and the primary domain failed"', 'Máy mất quan hệ tin cậy với domain (khôi phục từ bản sao cũ, đổi mật khẩu máy lỗi). Đăng nhập bằng tài khoản quản trị cục bộ rồi chạy <code>Test-ComputerSecureChannel -Repair -Credential congty\\admin</code>, hoặc gỡ ra và join lại domain.') },
    ] },
);
