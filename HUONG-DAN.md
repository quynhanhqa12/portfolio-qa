# Hướng dẫn chỉnh sửa website portfolio

Tài liệu này dành cho Quỳnh Anh. Bạn **không cần biết lập trình**. Gần như mọi thứ hiển thị trên website (tên, chức danh, email, dự án, ảnh, đoạn giới thiệu...) đều nằm trong **một file duy nhất: `data.json`**. Muốn đổi nội dung nào, bạn chỉ sửa chữ trong file đó, rồi lưu lại.

> Lưu ý nhỏ: website có hai ngôn ngữ, tiếng Anh và tiếng Việt (nút **EN / VI** cạnh menu). Mỗi chữ tiếng Anh trong `data.json` và file dự án có thể có một bản tiếng Việt đi kèm, xem mục 11. Các chữ cố định như "Works", "Resume", "Available for work" không nằm trong `data.json`; bản tiếng Việt của chúng nằm trong `js/core/i18n.js`.

---

## 1. Đọc `data.json` như thế nào

`data.json` là một danh sách các mục, mỗi mục có **tên** và **giá trị** nằm trong dấu ngoặc kép, ví dụ:

```json
"email": "quynhanh.qa1236@gmail.com",
```

Bạn chỉ sửa phần **giá trị** (phần bên phải dấu hai chấm, nằm trong ngoặc kép). **Không sửa phần tên** (như `"email"`), vì website tìm đúng theo tên đó.

Các mục lớn trong `data.json` và chúng điều khiển gì:

| Mục | Điều khiển |
|---|---|
| `site` | Thông tin chung: tên, chức danh, email, CV, địa điểm, trạng thái nhận việc, mạng xã hội |
| `home` | Ảnh chân dung ở trang chủ |
| `works` | Đoạn giới thiệu ở đầu trang Works |
| `about` | Trang About: đoạn tiểu sử, ảnh, 4 mảng dịch vụ |
| `categories` | Các nhóm (mảng) dự án, hiện thành các nút lọc ở trang Works |
| `projects` | Toàn bộ dự án (mỗi dự án là một khối `{ ... }`) |

---

## 2. Mục `site`: thông tin chung

```json
"site": {
  "name": "Quỳnh Anh",
  "heroName": "Quynh Anh",
  "titles": ["Senior Graphic Designer", "Visual Artist"],
  "email": "quynhanh.qa1236@gmail.com",
  "resume": "files/cv.pdf",
  "location": "Hanoi, VN",
  "availableForWork": true,
  "social": [
    { "name": "Behance", "url": "" },
    { "name": "Dribbble", "url": "" }
  ]
}
```

- **`name`**: tên đầy đủ (có dấu). Hiện ở dòng bản quyền cuối trang Contact và trong tiêu đề tab trình duyệt.
- **`heroName`**: tên viết ở dòng chào lớn trang chủ ("Welcome to Art space of ..."). Cả tên hiện màu cam. Các từ đứng trước được viết hoa kiểu chữ có chân; riêng từ **cuối cùng**, **chữ cái đầu** là chữ to kiểu thư pháp, các chữ còn lại viết hoa kiểu có chân (ví dụ "Quynh Anh": "QUYNH" viết hoa, còn trong "Anh" thì chữ **A** to kiểu thư pháp, "NH" viết hoa theo sau).
- **`titles`**: chức danh ở trang chủ. Hiển thị tối đa 2 chức danh, nối nhau bằng dấu `&` ("Senior Graphic Designer & Visual Artist"). Nếu chỉ có 1 chức danh thì chỉ hiện chức danh đó, không có dấu `&`.
- **`email`**: hiện ở trang Works (khung email cuối trang) và trang Contact; bấm vào sẽ mở thư mới. Để trống `""` thì khung email ở trang Works biến mất; ở trang Contact khung vẫn còn nhưng chỉ có câu mời liên hệ, không có địa chỉ email.
- **`resume`**: đường dẫn file CV cho nút **Resume** ở thanh trên cùng. Hiện tại là `files/cv.pdf`. **Để trống `""` thì nút Resume biến mất.** Cách thay file CV: xem mục 6.
- **`location`**: hiện ở trang Contact cùng đồng hồ ("Hanoi, VN — 08:32 AM"). Giờ luôn là giờ Hà Nội.
- **`availableForWork`**: `true` thì trang Contact hiện dòng **"Available for work"** với chấm tròn màu cam phía trước. Đổi thành `false` thì dòng đó ẩn đi. Chỉ gõ `true` hoặc `false`, **không** có ngoặc kép, viết thường.
- **`social`**: các mạng xã hội ở góc trên bên phải trang Contact (chỗ nút Resume ở các trang khác).
  - Có link: `{ "name": "Behance", "url": "https://www.behance.net/ten-cua-ban" }` thì chữ Behance bấm được và mở tab mới.
  - **Để `"url": ""` (trống) thì chữ vẫn hiện nhưng chỉ là chữ thường, không bấm được.** Hiện tại cả 4 mạng đều đang để trống; khi có link, dán vào giữa 2 dấu ngoặc kép.
  - Muốn bớt một mạng xã hội: xóa cả khối `{ "name": ..., "url": ... }` của nó (nhớ xử lý dấu phẩy, xem mục 8).

---

## 3. Mục `home`, `works`, `about`

```json
"home":  { "photo": "images/home-portrait.jpg" },
"works": { "intro": "Below are selected projects I have worked on ..." },
"about": {
  "bio": "Đoạn 1...\n\nĐoạn 2...\n\nĐoạn 3...",
  "photo": "images/about-photo.jpg",
  "services": [
    { "name": "Digital Illustration", "description": "...", "icon": "assets/illustrations/service-digital-illustration.svg" }
  ],
  "process": ["The Brief & Keywords", "Brainstorm & Moodboard", "..."]
}
```

- **`home.photo`**: ảnh chân dung trang chủ. **`about.photo`**: ảnh trang About. Muốn đổi ảnh: tải ảnh mới lên (mục 5) rồi sửa đường dẫn cho khớp.
- **`works.intro`**: đoạn chữ giới thiệu ở đầu trang Works.
- **`works.order`**: thứ tự **cố định** các dự án khi vào trang Works (mục **All**): danh sách mã dự án (tên file, không có `.json`), dự án nào đứng trước ghi trước. Thêm dự án mới thì nhớ thêm mã vào đây; dự án không có trong danh sách sẽ hiện cuối, xếp ngẫu nhiên. Khi sắp, tránh để hai dự án cùng `look` (cùng kiểu ảnh bìa) đứng cạnh nhau.
- **`about.bio`**: đoạn tiểu sử ở trang About. **Cách xuống đoạn mới:** trong `data.json`, mỗi giá trị chữ phải nằm trên **một dòng duy nhất** (không bấm Enter giữa chừng). Để tách đoạn, gõ `\n\n` (dấu gạch chéo ngược, chữ n, lặp 2 lần, viết liền, không có khoảng trắng ở giữa) vào chỗ muốn ngắt. Ví dụ:

  ```json
  "bio": "Đoạn thứ nhất.\n\nĐoạn thứ hai.\n\nĐoạn thứ ba."
  ```

  Trên website, mỗi đoạn sẽ nằm riêng với một khoảng cách ở giữa. Muốn thêm đoạn thứ tư: thêm `\n\n` rồi viết tiếp trước dấu ngoặc kép cuối.

  **In đậm một cụm chữ:** đặt cụm đó giữa hai cặp dấu sao `**`, viết liền, không có khoảng trắng giữa dấu sao và chữ. Ví dụ `"I am **Quỳnh Anh**, a Senior..."` sẽ hiện "Quỳnh Anh" in đậm. Thiếu một cặp `**` thì dấu sao hiện ra nguyên văn, không có gì hỏng.
- **`about.services`**: các thẻ dịch vụ, mỗi thẻ gồm `name` (tên), `description` (mô tả ngắn) và `icon` (đường dẫn tới hình vẽ nhỏ bên trái thẻ; để `""` thì thẻ không có hình). Các thẻ tự chia thành hai cột hai bên hình cô gái. Muốn thêm một thẻ: sao chép cả một khối `{ "name": ..., "description": ..., "icon": ... }`, dán nối tiếp (cách nhau bằng dấu phẩy) rồi sửa chữ.
- **`about.process`**: các bước trong mục "Design Approach Process" ở trang About. Mỗi bước là một chuỗi trong ngoặc kép, cách nhau dấu phẩy; số thứ tự 1, 2, 3… trong vòng tròn cam được tự đánh theo thứ tự.

---

## 4. Dự án và các nhóm dự án

### Các nhóm (`categories`)

```json
"categories": [
  { "id": "digital-illustration", "name": "Digital Illustration" },
  { "id": "visual-design", "name": "Visual Design" },
  { "id": "brand-identity", "name": "Brand Identity" },
  { "id": "digital-social-design", "name": "Digital & Social Design" },
  { "id": "print-creative-ads", "name": "Print & Creative Ads" }
]
```

- `name` là chữ hiện ở nút lọc trên trang Works và trong danh sách mảng ở góc phải trang dự án. Bạn có thể sửa thoải mái.
- Thêm `"filter": false` vào một nhóm thì nhóm đó **không hiện trong bộ lọc** ở trang Works (vẫn hiện trong danh sách mảng ở trang dự án). Hiện `visual-design` (Visual Design) đang được ẩn như vậy.
- `id` là "mã" để dự án gắn vào nhóm. **Đừng đổi `id`** nếu chưa chắc, vì nếu đổi thì phải đổi `"categories"` của mọi dự án thuộc nhóm đó cho khớp.
- Thứ tự các nút lọc trên trang Works giống thứ tự trong danh sách này (nút **All** luôn đứng đầu).
- Nhóm chưa có dự án nào thì khi bấm sẽ hiện dòng "Chưa có dự án nào trong mảng này."

### Mỗi dự án là một file (`projects/<id>.json`)

Mỗi dự án nằm trong **một file riêng** trong thư mục `projects/`. **Tên file chính là `id` của dự án** (dùng trong đường dẫn `project.html?id=...`): chữ thường không dấu, số và dấu gạch ngang, ví dụ `projects/vinpearl-safari-mascot.json`.

- **Thêm dự án:** tạo file mới trong `projects/` (cách dễ nhất: sao chép file mẫu `projects/_template.json`, đổi tên, điền nội dung), tải ảnh lên `images/projects/<id>/`. Xong. Dự án tự hiện trên trang Works sau khoảng 1-2 phút.
- **Sửa dự án:** sửa file của nó. Trang tự cập nhật sau khi GitHub đăng lại (khoảng 1 phút).
- **Xóa dự án:** xóa file của nó.
- **Tạm ẩn một dự án / để bản nháp:** đặt tên file bắt đầu bằng dấu gạch dưới, ví dụ `_du-an-nhap.json`. File như vậy không hiện trên website.

Danh sách dự án mà website đọc (`projects/index.json`) được **tự động** cập nhật mỗi khi có thay đổi trong thư mục `projects/` (một GitHub Action tên "Update project list" làm việc này, xem ở tab **Actions** của repo). Không cần sửa `index.json` bằng tay.

Phần đầu của mỗi file (thông tin chung):

```json
{
  "name": "Vinpearl Safari Mascot Design",
  "title": "Vinpearl Safari\nMascot Design",
  "year": 2025,
  "company": "Vingroup",
  "categories": ["digital-illustration", "visual-design", "brand-identity"],
  "cover": "images/projects/vinpearl-safari-mascot/cover.webp",
  "look": "illustration",
  "order": 4,
  ...
}
```

- **`name`**: tên trên thẻ dự án (ở trang Works và trong danh sách **More work** cuối mỗi trang dự án; thẻ chỉ đủ chỗ cho khoảng 28 ký tự; tên dài hơn bị cắt bằng dấu "…").
- **`title`**: tên lớn màu cam ở đầu trang dự án (in hoa tự động). `\n` là xuống dòng. Không có `title` thì dùng `name`.
- **`year`** và **`company`**: dòng "2025 . Vingroup". `year` là số, **không** có ngoặc kép. Có thể bỏ (dự án dạng bộ sưu tập).
- **`categories`**: các mảng của dự án (mã trong danh sách `categories` của `data.json`). Một dự án có thể thuộc nhiều mảng. Mã sai bị bỏ qua kèm cảnh báo; không còn mã nào đúng thì cả dự án bị bỏ qua.
- **`cover`**: ảnh bìa trên thẻ ở trang Works và trong **More work**. Mọi thẻ đều là **ô vuông**; nên dùng ảnh vuông (như ô vuông 700x700 đặt dưới mỗi trang dự án trong Figma, xuất 1200x1200). Ảnh không vuông sẽ bị cắt giữa.
- **`order`**: số thứ tự. Số nhỏ đứng trước; dự án không có `order` đứng sau cùng, xếp theo tên file. Thứ tự này dùng cho danh sách **More work** cuối mỗi trang dự án (hiện các dự án đứng sau theo thứ tự này, hết danh sách thì quay lại từ dự án đầu tiên) và cho trang Works khi lọc theo một mảng. Khi xem **All**, trang Works dùng thứ tự cố định `works.order` trong data.json.
- **`look`**: kiểu ảnh bìa. Dự án không có trong `works.order` được xếp ngẫu nhiên ở cuối trang Works, và hai dự án cùng `look` sẽ không đứng cạnh nhau. Đang dùng: `phone` (mockup điện thoại), `screen` (máy tính bảng, màn hình máy tính), `character` (nhân vật 3D), `illustration` (minh hoạ phẳng), `print` (ấn phẩm in), `logo` (logo trên nền màu), `mockup` (vật dụng in thương hiệu). Có thể đặt tên kiểu mới.

### Nội dung trang dự án: hai cách

**Cách 1 — đơn giản (`content`), dùng khi tự thêm dự án.** Liệt kê nội dung từ trên xuống dưới; website tự dàn theo khuôn trang dự án trong Figma (ảnh rộng 1520px, đoạn chữ ở giữa rộng 1287px, cách nhau 120px):

```json
  "content": [
    { "image": "images/projects/ten-du-an-moi/01.webp" },
    { "text": "Đoạn giới thiệu. Viết **chữ đậm** bằng hai dấu sao mỗi bên." },
    { "images": ["images/projects/ten-du-an-moi/02.webp", "images/projects/ten-du-an-moi/03.webp"] },
    { "text": "Đoạn tiếp theo." }
  ]
```

- `{ "image": "..." }`: một ảnh rộng hết khung.
- `{ "images": ["...", "..."] }`: hai (hoặc ba) ảnh đặt cạnh nhau, chia đều chiều ngang (trên điện thoại xếp chồng).
- `{ "text": "..." }`: một đoạn chữ. `\n` là xuống dòng.

**Cách 2 — đúng từng vị trí như Figma (`blocks`).** 10 dự án hiện tại dùng cách này: mỗi ảnh, mỗi đoạn chữ có toạ độ `x`, `y`, `w`, `h` lấy từ khung Figma rộng 1920px, kèm `height` (chiều cao trang) và `figma` (mã khung trong Figma). Các số này **không nên sửa tay**. Có thể sửa an toàn: chữ trong `"text": "..."`; đoạn có chữ đậm dùng `"runs"` (mẩu `{ "text": "...", "bold": true }` là chữ đậm). Muốn thay một ảnh: tải ảnh mới lên **đè đúng tên file cũ**, giữ **đúng tỉ lệ khung hình** để không bị méo. Muốn dựng trang mới theo đúng thiết kế Figma, hãy làm trên Figma rồi nhờ người làm web dựng lại.

---

## 5. Cách thêm/đổi ảnh

1. Ảnh của các dự án nằm trong `images/projects/<id của dự án>/`: `cover.webp` là ảnh bìa trên trang Works, `01.webp`, `02.webp`, ... là các ảnh của trang chi tiết theo thứ tự từ trên xuống. Ảnh chung (chân dung trang chủ, ảnh About) nằm thẳng trong `images/`.
2. Tải ảnh lên đúng thư mục (trên github.com: mở thư mục đó > **Add file** > **Upload files**). Tải file **trùng tên** thì file cũ được thay.
3. Đường dẫn trong `data.json` phải ghi **y hệt tên file đã tải lên**, ví dụ:
   `"cover": "images/projects/tendoo-ai/cover.webp"`
4. **Tên file phân biệt chữ hoa/chữ thường** (`Cover.webp` khác `cover.webp`) trên GitHub Pages. Nên đặt tên **chữ thường, không dấu, không khoảng trắng**, dùng dấu gạch ngang.
5. **Định dạng nên dùng:** `webp`, `jpg` hoặc `png`. Ảnh trang chi tiết đang được xuất từ Figma ở **gấp đôi kích thước thiết kế** (ví dụ khối rộng 1520px thì ảnh rộng 3040px) để nét trên màn hình Retina; ảnh bìa vuông 1200x1200px là đủ. Nên nén ảnh (ví dụ bằng Squoosh) trước khi tải lên.

---

## 6. Thay file CV (nút Resume)

1. Chuẩn bị file CV mới, **đặt tên `cv.pdf`**.
2. Trên github.com, mở thư mục `files`, chọn **Add file** > **Upload files**, tải `cv.pdf` lên (cùng tên thì file mới sẽ thay file cũ).
3. Không cần sửa `data.json` nếu giữ nguyên tên `cv.pdf` (mục `"resume": "files/cv.pdf"`).

Nếu muốn **ẩn nút Resume**: sửa thành `"resume": ""`.

---

## 7. Cách sửa file trên github.com và chờ thay đổi

Khi website đã được đăng lên (xem mục 10), cách sửa như sau:

1. Vào trang kho (repository) của website trên github.com, đăng nhập.
2. Bấm vào file **`data.json`**.
3. Bấm biểu tượng **cây bút chì** (Edit this file) ở góc phải phía trên nội dung file.
4. Sửa chữ cần đổi. Chỉ sửa trong phạm vi dấu ngoặc kép, đừng xóa dấu `,` `{` `}` `[` `]` `"`.
5. Bấm nút xanh **Commit changes...**, rồi bấm **Commit changes** lần nữa trong hộp hiện ra (để trống ô mô tả cũng được).
6. **Đợi khoảng 1 phút** để GitHub cập nhật website. Mở website và nhấn **tải lại cứng** nếu chưa thấy đổi: `Ctrl + Shift + R` (Windows) hoặc `Cmd + Shift + R` (Mac). Trên điện thoại, đóng hẳn tab rồi mở lại.

Mẹo: sửa **từng chút một**, lưu, rồi xem thử. Nếu có lỗi, bạn biết ngay lỗi nằm ở chỗ vừa sửa.

---

## 8. Bốn lỗi thường gặp khi sửa `data.json` hoặc file dự án

Nếu `data.json` bị sai, website sẽ hiện thông báo tiếng Việt như: **"File data.json đang bị lỗi ở dòng 25, cột 7..."**. Hãy mở `data.json`, nhìn quanh **số dòng** đó (thường lỗi nằm ở dòng đó hoặc ngay dòng liền trước), sửa rồi lưu lại. Bốn lỗi hay gặp nhất:

**1. Có dấu phẩy sau mục cuối cùng.** Mục cuối của một danh sách hoặc một khối thì **không** có dấu phẩy.

```json
Sai:  "categories": ["digital-illustration", "visual-design",]
Đúng: "categories": ["digital-illustration", "visual-design"]
```

**2. Thiếu dấu phẩy giữa hai mục.** Giữa hai mục liền nhau (hai dòng, hai khối `{ }`) phải có dấu phẩy.

```json
Sai:  "year": 2025
      "company": "Vingroup"
Đúng: "year": 2025,
      "company": "Vingroup"
```

**3. Dùng ngoặc kép cong “ ”.** Khi gõ trong Word, Google Docs hay ghi chú, ngoặc kép thường bị tự đổi thành “ ” (cong). JSON chỉ nhận ngoặc kép thẳng `"`. Nếu soạn nội dung ở nơi khác rồi dán vào, hãy kiểm tra và thay lại bằng `"` thẳng cho dấu bao quanh giá trị.

```json
Sai:  “name”: “Tendoo AI”
Đúng: "name": "Tendoo AI"
```

**4. Có dấu ngoặc kép `"` nằm trong đoạn chữ.** Nếu trong câu có dấu `"`, phải viết thành `\"` (thêm gạch chéo ngược phía trước), nếu không website tưởng đoạn chữ đã kết thúc ở đó.

```json
Sai:  "bio": "I believe every project has its own "personality.""
Đúng: "bio": "I believe every project has its own \"personality.\""
```

(Đoạn `bio` thật trong `data.json` đang dùng đúng cách này.) Cách đơn giản nhất: tránh dùng ngoặc kép trong nội dung, hoặc dùng dấu nháy đơn `'`.

Ngoài ra: **đừng bấm Enter xuống dòng ở giữa một đoạn chữ** trong dấu ngoặc kép (JSON không cho). Để xuống đoạn trong `bio`, dùng `\n\n` như mục 3.

Nếu sửa xong mà website không lên và bạn không tìm ra lỗi: bấm **Cancel changes** (nếu chưa lưu), hoặc mở lịch sử file (**History**) trên github.com để quay lại bản trước, rồi nhờ người làm web xem giúp.

---

## 9. Một vài thông báo khác có thể gặp

- **"Không tìm thấy dự án."**: đường dẫn dự án sai hoặc `id` dự án đã bị đổi/xóa.
- **Khung cảnh báo đầu trang** (nền màu be, viền dưới màu cam) ("Dữ liệu (data.json hoặc file dự án) có vấn đề nhỏ..."): website vẫn chạy nhưng đã bỏ qua một số dự án (hoặc một số mảng của dự án) có mã trong `categories` không tồn tại, hoặc file dự án bị lỗi JSON (cảnh báo ghi rõ tên file, ví dụ "Đã bỏ qua dự án ... File projects/....json đang bị lỗi ở dòng ..."). Các dự án khác vẫn hiện bình thường. Đọc dòng cảnh báo để biết dự án nào, rồi sửa lại.
- **Ảnh không hiện, chỉ thấy ô xám:** kiểm tra tên file và đường dẫn trong `data.json` hoặc file dự án (đúng chữ hoa/thường, đúng thư mục, đúng đuôi `.jpg`/`.png`).

---

## 10. Khi đã có GitHub

Hiện tại bạn chưa cần làm gì với GitHub. Khi bạn đã có tài khoản, **người làm web sẽ đăng website lên và bật chế độ hiển thị** (GitHub Pages), rồi gửi bạn đường link website cùng đường link kho mã nguồn. Sau đó, việc sửa nội dung chỉ là làm theo mục 7: mở `data.json`, sửa bằng cây bút chì, **Commit changes**, đợi khoảng 1 phút. Việc tải ảnh lên (mục 5) và đổi CV (mục 6) cũng làm ngay trên github.com, không cần cài thêm phần mềm nào.

---

## 11. Bản tiếng Việt (nút EN / VI)

Nút **EN / VI** nằm ngay sau menu Works · About · Contact. Ngôn ngữ đang xem hiện màu cam. Trình duyệt nhớ lựa chọn này cho lần sau. Muốn gửi thẳng link bản tiếng Việt, thêm `?lang=vi` vào cuối địa chỉ, ví dụ `https://quynhanhqa12.github.io/portfolio-qa/about.html?lang=vi`.

**Cách viết bản tiếng Việt:** ngay dưới dòng tiếng Anh, thêm một dòng cùng tên nhưng có `_vi` ở cuối tên:

```json
"intro": "Below are selected projects I have worked on...",
"intro_vi": "Dưới đây là một số dự án tiêu biểu tôi đã thực hiện...",
```

- Áp dụng cho mọi chữ: `bio_vi`, `name_vi`, `description_vi`, `location_vi`, `process_vi` (cả danh sách), và trong file dự án là `text_vi` (đoạn chữ thường) hoặc `runs_vi` (đoạn có chữ đậm).
- **Không có dòng `_vi`** thì bản tiếng Việt hiện chữ tiếng Anh, nên không bao giờ bị trống.
- Các tiêu đề lớn (Welcome to Art space of Quynh Anh, Works, About, Contact, More work, dòng chữ chạy ngang, chức danh ở trang chủ) và tên dự án **giữ tiếng Anh** ở cả hai bản: font của chúng không có dấu tiếng Việt, và giữ như thiết kế Figma.
- Đoạn chữ ở trang dự án nằm trong khung cố định theo Figma. Bản tiếng Việt nên dài **bằng số dòng** bản tiếng Anh; dài hơn thì chữ có thể chồng lên ảnh bên dưới.
