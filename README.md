# Thị trấn Cánh Bướm

![Cả thung lũng nhìn từ trên cao: Phố Cũ ở giữa, quanh đó là ruộng sen, lò gốm, rừng tre, đồi chè và dãy phố ven sông](anh/bia.jpg)

Chơi ngay: **https://phn217.github.io/thi-tran-canh-buom/**

Một trăm người đang sống ở Phố Cũ. Bốn ngày nữa có một đám cưới còn thiếu tiền. Bạn vừa xuống xe.

Bạn đi dạo dưới phố, bắt chuyện với bất kỳ ai, đứng vào làm cùng mọi người, và chọn cách xử lý khi gặp chuyện. Mỗi lựa chọn làm cuộc đời ai đó rẽ sang hướng khác. Lúc bạn lên xe về, trò chơi đặt hai thị trấn cạnh nhau: một bên có bạn, một bên không có bạn.

Trò chơi chạy hoàn toàn trong trình duyệt. Không cần tài khoản, không tốn tiền, không gọi dịch vụ nào bên ngoài.

![Bốn màn hình: đi dạo ở Bến Sông, bản đồ chín vùng, tủ đồ, và căn nhà đã mua ở Làng Gốm](anh/man-hinh.jpg)

## Trong thị trấn có gì

- **Chín vùng.** Đi tới đâu bản đồ mở tới đó: Phố Cũ, Bến Sông, Ga Cũ, Đồi Chè, Đồng Sen, Rừng Tre, Xóm Mới, Làng Gốm, Xóm Chài. Vùng nào cũng có bản đồ riêng, và có một tấm lớn cho cả thung lũng.
- **160 người**, ai cũng có tên, tính cách, giờ giấc. Hơn 90 chuyện để gặp, chuyện nào cũng phải chọn.
- **Đất trống.** Mỗi vùng có một lô, bạn quyết định xây gì trong ba cách. Cách nào cũng có người mừng và có người giận. Xây xong thì có người dọn tới ở.
- **Việc làm.** 12 việc lãnh tiền theo buổi, như chèo đò, hái chè, tráng men, đếm vịt. Mỗi ngày còn có vài món đồ cần chở giùm từ vùng này qua vùng kia.
- **Đồ mặc.** 61 món để mua và phối, thêm kiểu tóc và màu tóc. Mặc món mới ra đường thì có người khen.
- **Nhà đất.** Bốn căn nhà và ba miếng đất đang bán. Mua rồi thì sơn tường, đổi mái, bày đồ trước sân, trồng rau, mở quán nước, cho thuê phòng, hoặc bán lại.

## Cách chơi

| Trên máy tính | Việc |
|---|---|
| `W` `A` `S` `D` hoặc phím mũi tên | Đi, giữ `Shift` để chạy |
| Kéo chuột, hoặc `Q` `R` | Nhìn quanh |
| `E` | Nói chuyện, ngồi xuống, đọc bảng tin |
| `V` | Lên cao, xoay nhìn cả thị trấn |
| `F` | Nhìn bằng mắt mình |
| `1` đến `4` | Chọn nhanh câu trả lời |
| `N`, `M` | Sổ tay, bản đồ |
| `B`, `T` | Ví tiền, tủ đồ |
| `L` | Tắt tiếng, bật tiếng |
| Lăn chuột, hoặc `+` `-` | Lại gần, ra xa |
| `Esc` | Đóng, hoặc mở cài đặt |

| Trên điện thoại | Việc |
|---|---|
| Kéo ở nửa trái màn hình | Đi, kéo xa để chạy |
| Kéo ở nửa phải màn hình | Nhìn quanh |
| Chụm hoặc mở hai ngón | Ra xa, lại gần |
| Chạm một người | Tới bắt chuyện |
| Chạm mặt đường, hoặc chạm dấu chỉ đường | Tự đi tới đó |

Ván chơi tự lưu trong trình duyệt của máy đang dùng. Xóa dữ liệu trình duyệt thì mất ván đang chơi.

Máy chạy chậm thì vào Cài đặt, chọn mức "Nhẹ máy". Xoay hay đi nhanh quá cũng chỉnh ở đó. Tiếng bước chân, giọng nói, cảnh vật, nút bấm thì mỗi thứ có một thanh to nhỏ riêng.

Cần trình duyệt còn mới: Chrome hoặc Edge từ bản 105, Firefox từ bản 121, Safari từ bản 16.4.

## Chạy trên máy mình

Cần [Node.js](https://nodejs.org). Không phải cài thêm gì.

```
git clone https://github.com/phn217/thi-tran-canh-buom.git
cd thi-tran-canh-buom
node serve.mjs
```

Rồi mở http://localhost:5199. Sửa tệp nào thì lưu lại và tải lại trang là thấy.

Bấm đúp vào `index.html` thì không chạy được, vì trình duyệt không cho tệp mở thẳng từ máy nạp các tệp mã khác.

## Muốn sửa gì thì mở tệp nào

### Câu chuyện và lời thoại

Gần như toàn chữ, nằm hết trong thư mục `data/`. Đổi câu nào thì sửa đúng câu đó, không cần đụng tới chỗ khác. Mấy dòng đầu mỗi tệp có ghi cách viết.

| Muốn sửa | Mở |
|---|---|
| Tình huống và các lựa chọn | `data/situations/`, xem bảng ngay dưới |
| Câu trả lời khi bạn bắt chuyện ngoài đường | `data/chat.js` |
| Lời người ta nói với nhau, hiện trong bong bóng | `data/talk.js` |
| Bản tin, tin đồn, rao vặt, thơ, lý do | `data/words.js` |
| Một trăm người Phố Cũ: tên, tuổi, việc, tính cách | `data/residents.js` |
| Sáu mươi người ở tám vùng chung quanh, và giờ giấc của họ | `data/newcomers.js` |
| Áo, tóc, nón của từng người, và của bạn | `data/looks.js` |
| Thói quen của từng người lúc rảnh | `data/habits.js` |
| Loại quán, giá bán, giờ mở cửa | `data/shops.js` |
| Việc bạn đứng vào làm cùng: câu cá, dưỡng sinh, quét lá | `data/join.js` |
| Chín vùng: tên, lời tả, chỗ xe thả xuống, lô đất trống nằm ở đâu | `data/regions.js` |
| Xây gì trên đất trống, ai chịu, ai không chịu | `data/buildings.js` |
| Ai ghé những chỗ mới xây, vào giờ nào | `data/visitors.js` |
| Việc làm kiếm tiền và tiền công | `data/jobs.js` |
| Đồ cần chở giùm | `data/errands.js` |
| Đồ mặc: tên, giá, bán ở đâu, lời khen | `data/clothes.js` |
| Nhà đất đang bán, màu sơn, đồ trang trí, tiền lời | `data/property.js` |
| Đồ trong túi | `data/items.js` |
| Bài hát, món khách gọi, thứ cần nhặt trong trò nhỏ | `data/games.js` |
| Thư bà Sáu và tên gọi ở màn kết | `data/ending.js` |

| Mạch chuyện | Tệp trong `data/situations/` |
|---|---|
| Ngày đầu: xuống xe, nhận phòng, cái ví rơi | `den.js` |
| Lan và Minh giành chỗ để xe | `ho-xe.js` |
| Trước đám cưới của Hạnh và Tuấn | `cuoi.js` |
| Ngày cưới | `ngay-cuoi.js` |
| Những người thương thầm | `thuong.js` |
| Tài, sổ nợ cô Ba, vé số bà Chín | `tien.js` |
| Thắng, Trang, Vinh, Ngân và chuyện làm ăn | `viec-lam.js` |
| Bé Na và con mèo Mít | `meo-mit.js` |
| Tụi nhỏ | `tre-con.js` |
| Người lớn tuổi | `nguoi-gia.js` |
| Ngoài chợ | `cho.js` |
| Buổi tối | `dem.js` |
| Chuyến xe về | `ve.js` |
| Bến Sông, Ga Cũ, Đồi Chè, Đồng Sen | `ben-song.js`, `ga-cu.js`, `doi-che.js`, `dam-sen.js` |
| Rừng Tre, Xóm Mới, Làng Gốm, Xóm Chài | `rung-tre.js`, `xom-moi.js`, `lang-gom.js`, `xom-chai.js` |
| Sau khi bạn mua nhà, mở quán, cho thuê phòng | `nha-dat.js` |
| Chuyện xảy ra thật ngay cạnh bạn | `song.js` |

### Màn hình

Mỗi màn hình có một tệp chữ và nút trong `src/ui/`, và một tệp màu sắc, kích thước **cùng tên** trong `css/`.

| Màn hình | Tên tệp |
|---|---|
| Mở đầu, phiếu khai báo | `title`, `form` |
| Lịch, tiền, thiệp cưới, mẩu tin | `hud` |
| Sáu nút góc phải | `nav` |
| Dấu chỉ đường, tên người, bong bóng | `labels` |
| Khung nói chuyện, trò nhỏ | `dialog`, `games` (mỗi trò một tệp trong `src/ui/games/`) |
| Sổ tay, hồ sơ người, cài đặt | `notebook`, `person`, `settings` |
| Bản đồ lớn, bản đồ vùng, bản đồ nhỏ ở góc | `map` (các mảnh nằm trong `src/ui/map/`) |
| Ví tiền, việc làm, đồ cần chở | `purse` |
| Tủ đồ, cửa hàng | `wardrobe`, `shop`, chung một tệp `css/wardrobe.css` |
| Chọn xây gì trên đất trống | `build` |
| Nhà đất của bạn | `property` |
| Vì sao chuyện này xảy ra | `why` |
| Bảng tin, cuối ngày, màn kết | `board`, `day`, `ending` |

Màu và kiểu chữ dùng chung cho cả trang nằm ở đầu `css/base.css`.

### Đi lại, giờ giấc, cảnh vật

| Muốn sửa | Mở |
|---|---|
| Phím bấm và cách dùng ngón tay | `src/player/input.js` |
| Đi nhanh hay chậm | `SPEED` trong `src/player/walk.js` |
| Xoay nhanh hay chậm, trên máy tính và điện thoại | `src/player/feel.js` |
| Máy quay | `src/player/camera.js` |
| Giờ ở thị trấn trôi nhanh hay chậm | `PACE` trong `src/play/clock.js` |
| Tiền mang theo, tiền cưới cần có | `START_MONEY`, `WEDDING` trong `src/sim/acts.js` |
| Vị trí nhà, đường, ao, chợ ở Phố Cũ | `src/world/map.js` |
| Dáng của từng nơi ở Phố Cũ | `src/world/places/`, mỗi nơi một tệp |
| Cảnh của tám vùng chung quanh | `src/world/regions/`, mỗi vùng một tệp |
| Dáng của những thứ xây trên đất trống | `src/world/regions/lots/`, mỗi vùng một tệp |
| Dáng nhà đất của bạn, đồ trang trí, vườn rau, quán nước | `src/world/property/` |
| Nhà phố, đường sá, trời mây | `houses.js`, `street.js`, `sky.js` trong `src/world/` |
| Hình người, dáng điệu, quần áo | `bodies.js`, `poses.js`, `clothing.js` trong `src/world/` |
| Tìm đường đi bộ | `src/world/path.js` |
| Xe cộ, chó, gà vịt, khói bếp | `src/world/life/` |
| Chỗ nào chặn đường, chỗ nào che máy quay | `src/world/solid.js` |

Thêm vật mới vào thị trấn thì khai báo luôn trong cùng tệp đó, như các tệp trong `places/` đang làm: `rect` hoặc `disc` để người đi không xuyên qua, `roof` cho mái che và `crown` cho tán cây để máy quay biết mà né.

### Âm thanh

Tiếng nào cũng vẽ bằng công thức lúc đang chơi, không có tệp ghi âm nào.

| Muốn sửa | Mở |
|---|---|
| Bước chân trên gạch, nhựa đường, đất, cỏ, cát, gỗ, sỏi | `src/sound/steps.js` |
| Chỗ nào là gạch, chỗ nào là cát | `kind` lúc khai báo mặt đất, xem đầu `src/world/ground.js` |
| Giọng nói: cao thấp theo tuổi, lên xuống theo dấu của chữ | `src/sound/voice.js` |
| Ai nói giọng nào | `src/play/voices.js` |
| Chữ trong khung nói chuyện chạy nhanh hay chậm | `SPEED` trong `src/ui/dialog.js` |
| Nút bấm, trò nhỏ, tiền bạc, chuông loa phường | `src/sound/chimes.js` |
| Chim, dế, ếch, ve, giọt mưa, sấm | `src/sound/nature.js` |
| Xe máy, xe đạp, tiếng đám đông | `src/sound/street.js` |
| Gió, lá, suối, sóng biển | `src/sound/air.js` |
| Đứng ở đâu thì nghe gì, xa gần ra sao | `src/play/hear.js` |
| Lúc chưa chỉnh gì thì đường tiếng nào to, đường nào nhỏ | `BASE` trong `src/sound/mixer.js` |

### Luật của thị trấn

| Muốn sửa | Mở trong `src/sim/` |
|---|---|
| Giờ nào ai đi đâu | `going.js` |
| Nói chuyện, tin đồn, cãi nhau | `chatting.js`, `rumor.js`, `quarrel.js` |
| Yêu đương, đám cưới | `love.js` |
| Tiền bạc, việc làm, quán xá | `money.js`, `work.js` |
| Lựa chọn của bạn đổi được những gì | `acts.js` |
| Bao lâu xây xong, ai dọn tới Xóm Mới | `growth.js` |
| Tiền lời, tiền thuê, giá bán lại nhà đất | `property.js` |

Đổi luật hoặc đổi người dân thì cùng một thị trấn sẽ ra câu chuyện khác trước. Đó là bình thường.

## Thêm một tình huống

Mở một tệp trong `data/situations/`, thêm một mục vào danh sách:

```js
{
  id: 'cai_kinh',
  ten: 'Ông Thiện tìm cái kính',
  ngay: [1, 5],
  gio: [9, 11],
  noi: 'ao',
  ai: ['Ông Thiện'],
  uu: 9,
  dang: { 'Ông Thiện': 'nghi' },
  canh: [
    'Ông Thiện (lo): Con có thấy cái kính của ông đâu không?',
    'Ông vỗ túi áo, vỗ túi quần. Cái kính nằm ngay trên trán ông.',
  ],
  chon: [
    {
      cau: 'Ông sờ thử lên trán đi ông.',
      nhan: 'hoa',
      thoai: ['Ông Thiện (cười): Trời, ông tìm nó từ hôm qua!'],
      lam: [['quy', 'Ông Thiện', 'bạn', 8]],
      ke: 'Bạn tìm ra cái kính cho ông Thiện.',
    },
    {
      cau: 'Dạ con không thấy.',
      nhan: 'im',
      thoai: ['Ông Thiện (buồn): Thôi để ông tìm tiếp.'],
      lam: [['vui', 'Ông Thiện', -5]],
      ke: 'Bạn không nói gì về cái kính trên trán ông Thiện.',
    },
  ],
},
```

- `id` là mã riêng, không được trùng.
- `uu` từ 8 trở lên thì được xếp chỗ trước, bỏ trống thì có hôm gặp có hôm không. Mỗi lúc chỉ có vài tình huống, và một người không thể ở hai chỗ.
- Ý nghĩa các mục còn lại ghi ở đầu `data/situations/index.js`.
- Tên các chỗ diễn (`ao`, `cho`, `ben`...) nằm ở đầu `src/story/stage.js`. Chuyện ở ngoài Phố Cũ thì ghi thêm `vung`, và `noi: ['song', 5, 1, 0]` là một điểm trong vùng đó. `noi: 'ban:nha'` là trước nhà của bạn.
- Tâm trạng trong ngoặc (`lo`, `cười`, `buồn`...) nằm ở đầu `src/story/script.js`.
- Các lệnh trong `lam` nằm ở `src/sim/acts.js`.

Muốn xem ngay thì thêm `?xem=` và mã vào cuối địa chỉ, ví dụ http://localhost:5199/?xem=cai_kinh. Bạn đứng sẵn trước mặt người đó, đúng ngày giờ đã ghi. Tình huống nào cũng xem được bằng cách này, và ván đang chơi không bị đụng tới.

Viết xong chạy `npm test`. Gõ sai tên người, chỗ hay lệnh thì máy chỉ ra sai ở đâu.

## Kiểm tra

```
npm test
```

Máy kiểm tra câu chữ, tình huống, người ở, việc làm, đồ mặc, nhà đất, đường đi, âm thanh, rồi tự chơi thử vài thị trấn từ đầu tới cuối. Mất chưa tới nửa phút.

```
node tools/thu-thi-tran.mjs 58 77
```

Máy chơi thử từng thị trấn theo hai kiểu người và kể lại chuyện gì khác đi. Muốn thêm thị trấn mới vào `data/towns.js` thì thử bằng lệnh này trước.

## Đưa bản sửa lên mạng

Sửa vài chữ thì làm ngay trên GitHub: mở tệp, bấm hình cây bút, sửa, rồi bấm Commit changes.

Sửa trên máy thì gõ:

```
git add .
git commit -m "Sửa lời thoại ở chợ"
git push
```

Khoảng một phút sau thì trang trên mạng đổi theo. Ai đang mở sẵn thì tải lại trang.

## Đồ dùng chung

- [three.js](https://threejs.org) vẽ cảnh ba chiều, giấy phép MIT.
- Phông chữ Bungee và Be Vietnam Pro, giấy phép SIL Open Font License.

Cả hai đã nằm sẵn trong `vendor/`. Muốn nâng phiên bản thì chạy `npm install` rồi `node tools/vendor.mjs`.
