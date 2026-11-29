# Hướng dẫn chỉnh sửa website portfolio

Tài liệu này dành cho Quỳnh Anh. Bạn **không cần biết lập trình**. Gần như mọi thứ hiển thị trên website (tên, chức danh, email, dự án, ảnh, đoạn giới thiệu...) đều nằm trong **một file duy nhất: `data.json`**. Muốn đổi nội dung nào, bạn chỉ sửa chữ trong file đó, rồi lưu lại.

> Lưu ý nhỏ: website là tiếng Anh, nên nội dung bạn gõ vào `data.json` cũng là tiếng Anh. Các chữ cố định như "Works", "About", "Contact", "Resume", "Available for work" không nằm trong `data.json` và không đổi ở đây.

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
- `id` là "mã" để dự án gắn vào nhóm. **Đừng đổi `id`** nếu chưa chắc, vì nếu đổi thì phải đổi `"categories"` của mọi dự án thuộc nhóm đó cho khớp.
- Thứ tự các nút lọc trên trang Works giống thứ tự trong danh sách này (nút **All** luôn đứng đầu).
- Nhóm chưa có dự án nào thì khi bấm sẽ hiện dòng "Chưa có dự án nào trong mảng này."

### Một dự án trong danh sách (`projects` trong `data.json`)

```json
{
  "id": "vinpearl-safari-mascot",
  "project": "Vinpearl Safari Mascot Design",
  "categories": ["digital-illustration", "visual-design", "brand-identity"],
  "year": 2025,
  "company": "Vingroup",
  "cover": "images/projects/vinpearl-safari-mascot/cover.webp",
  "layout": "projects/vinpearl-safari-mascot.json"
}
```

Từng mục nghĩa là gì:

- **`id`**: mã riêng của dự án, dùng để tạo đường dẫn (`project.html?id=vinpearl-safari-mascot`). Chỉ dùng **chữ thường không dấu, số và dấu gạch ngang**. **Mỗi dự án phải có `id` khác nhau.**
- **`project`**: tên hiện trên thẻ ở trang Works (thẻ chỉ đủ chỗ cho khoảng 28 ký tự; tên dài hơn bị cắt bằng dấu "…").
- **`categories`**: các mảng của dự án, mỗi mã một chuỗi trong ngoặc kép. Một dự án có thể thuộc nhiều mảng; khi lọc theo mảng nào trên trang Works, dự án hiện ở mọi mảng nó thuộc về. Mã phải có trong danh sách `categories` ở trên, gõ sai thì mã đó bị bỏ qua (và nếu không còn mã nào đúng thì cả dự án bị bỏ qua) kèm thông báo cảnh báo.
- **`year`** và **`company`**: hiện thành dòng "2025 . Vingroup" dưới tên trên thẻ và trên trang dự án. `year` là số, **không** có ngoặc kép. Dự án dạng bộ sưu tập (ví dụ Digital & Social Design) có thể bỏ hai mục này.
- **`cover`**: ảnh bìa trên thẻ ở trang Works (ô vuông hoặc ô rộng, ảnh được cắt giữa để lấp đầy ô).
- **`layout`**: file nội dung trang chi tiết của dự án (xem phần dưới).

### Trang chi tiết dự án (`projects/<id>.json`)

Mỗi trang chi tiết được dựng **đúng theo trang dự án trong Figma**: mỗi ảnh, mỗi đoạn chữ nằm đúng vị trí và kích thước như thiết kế. Các số `x`, `y`, `w`, `h` là toạ độ trong khung Figma rộng 1920px, **không nên sửa tay**. Những chỗ có thể sửa an toàn:

- **`title`**: tên lớn màu cam ở đầu trang dự án (in hoa tự động). Ký hiệu `\n` là xuống dòng.
- **`"text": "..."`** trong từng khối: nội dung các đoạn chữ. Sửa câu chữ thoải mái, nhưng nếu viết dài hơn nhiều thì đoạn chữ có thể chạm vào ảnh bên dưới.
- Đoạn có chữ đậm dùng `"runs"`: danh sách các mẩu chữ, mẩu `{ "text": "...", "bold": true }` là chữ đậm.

Muốn thay một ảnh trên trang chi tiết: tải ảnh mới lên **đè đúng tên file cũ** (ví dụ `images/projects/tendoo-ai/02.webp`), giữ **đúng tỉ lệ khung hình** của ảnh cũ để không bị méo. Muốn đổi bố cục hay thêm dự án mới có trang chi tiết riêng, hãy làm trên Figma rồi nhờ người làm web dựng lại trang từ Figma.

### Xóa, đổi thứ tự dự án

- **Xóa dự án:** xóa cả khối `{ ... }` của nó trong `data.json`, nhớ giữ cho dấu phẩy đúng (mục 8).
- **Thứ tự trên trang Works:** khi xem **All**, các dự án được xếp ngẫu nhiên mỗi lần vào trang (tránh hai dự án cùng mảng chính đứng cạnh nhau; mảng chính là mã đầu tiên trong `categories`). Khi lọc theo một mảng, thứ tự đúng bằng thứ tự trong danh sách `projects`.

---

## 5. Cách thêm/đổi ảnh

1. Ảnh của các dự án nằm trong `images/projects/<id của dự án>/`: `cover.webp` là ảnh bìa trên trang Works, `01.webp`, `02.webp`, ... là các ảnh của trang chi tiết theo thứ tự từ trên xuống. Ảnh chung (chân dung trang chủ, ảnh About) nằm thẳng trong `images/`.
2. Tải ảnh lên đúng thư mục (trên github.com: mở thư mục đó > **Add file** > **Upload files**). Tải file **trùng tên** thì file cũ được thay.
3. Đường dẫn trong `data.json` phải ghi **y hệt tên file đã tải lên**, ví dụ:
   `"cover": "images/projects/tendoo-ai/cover.webp"`
4. **Tên file phân biệt chữ hoa/chữ thường** (`Cover.webp` khác `cover.webp`) trên GitHub Pages. Nên đặt tên **chữ thường, không dấu, không khoảng trắng**, dùng dấu gạch ngang.
5. **Định dạng nên dùng:** `webp`, `jpg` hoặc `png`. Ảnh trang chi tiết đang được xuất từ Figma ở **gấp đôi kích thước thiết kế** (ví dụ khối rộng 1520px thì ảnh rộng 3040px) để nét trên màn hình Retina; ảnh bìa rộng 1200px là đủ. Nên nén ảnh (ví dụ bằng Squoosh) trước khi tải lên.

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

## 8. Bốn lỗi thường gặp khi sửa `data.json`

Nếu `data.json` bị sai, website sẽ hiện thông báo tiếng Việt như: **"File data.json đang bị lỗi ở dòng 25, cột 7..."**. Hãy mở `data.json`, nhìn quanh **số dòng** đó (thường lỗi nằm ở dòng đó hoặc ngay dòng liền trước), sửa rồi lưu lại. Bốn lỗi hay gặp nhất:

**1. Có dấu phẩy sau mục cuối cùng.** Mục cuối của một danh sách hoặc một khối thì **không** có dấu phẩy.

```json
Sai:  "categories": ["digital-illustration", "visual-design",]
Đúng: "categories": ["digital-illustration", "visual-design"]
```

**2. Thiếu dấu phẩy giữa hai mục.** Giữa hai mục liền nhau (hai dòng, hai khối `{ }`) phải có dấu phẩy.

```json
Sai:  "year": 2019
      "company": "Unstatic Co."
Đúng: "year": 2019,
      "company": "Unstatic Co."
```

**3. Dùng ngoặc kép cong “ ”.** Khi gõ trong Word, Google Docs hay ghi chú, ngoặc kép thường bị tự đổi thành “ ” (cong). JSON chỉ nhận ngoặc kép thẳng `"`. Nếu soạn nội dung ở nơi khác rồi dán vào, hãy kiểm tra và thay lại bằng `"` thẳng cho dấu bao quanh giá trị.

```json
Sai:  “project”: “Habitify”
Đúng: "project": "Habitify"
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
- **Khung cảnh báo đầu trang** (nền màu be, viền dưới màu cam) ("Dữ liệu trong data.json có vấn đề nhỏ..."): website vẫn chạy nhưng đã bỏ qua một số dự án (hoặc một số mảng của dự án) có mã trong `categories` không tồn tại hoặc `id` bị trùng. Đọc dòng cảnh báo để biết dự án nào, rồi sửa lại.
- **Ảnh không hiện, chỉ thấy ô xám:** kiểm tra tên file và đường dẫn trong `data.json` (đúng chữ hoa/thường, đúng thư mục, đúng đuôi `.jpg`/`.png`).

---

## 10. Khi đã có GitHub

Hiện tại bạn chưa cần làm gì với GitHub. Khi bạn đã có tài khoản, **người làm web sẽ đăng website lên và bật chế độ hiển thị** (GitHub Pages), rồi gửi bạn đường link website cùng đường link kho mã nguồn. Sau đó, việc sửa nội dung chỉ là làm theo mục 7: mở `data.json`, sửa bằng cây bút chì, **Commit changes**, đợi khoảng 1 phút. Việc tải ảnh lên (mục 5) và đổi CV (mục 6) cũng làm ngay trên github.com, không cần cài thêm phần mềm nào.
