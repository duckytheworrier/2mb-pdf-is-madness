# 2MB PDF is madness

🇻🇳 Tiếng Việt | 🇬🇧 [English version below](#english) (bản tiếng Anh ở bên dưới)

---

## Tiếng Việt

Plugin Figma xuất các frame đã chọn thành **một file PDF nhỏ gọn, với chữ thật có thể bôi đen và tìm kiếm**.

### Vì sao mình làm plugin này

Xuất PDF mặc định của Figma thật sự quá điên rồ. Một thiết kế đơn giản vài trang, ít chữ, vẫn có thể ra file PDF **hơn 2MB**, vì font bị nhúng nguyên bộ và nhiều nội dung bị xuất thành dữ liệu vector nặng. Gửi vài file như vậy qua email hoặc upload lên form giới hạn dung lượng là dính ngay.

Cách né thường dùng là biến mọi thứ thành ảnh, nhưng khi đó chữ không còn bôi đen hay tìm kiếm được nữa.

Plugin này đi đường giữa:

- Mỗi trang là một **ảnh PNG nền** (frame đã ẩn chữ).
- Một **lớp chữ thật** được vẽ đè lên trên, nên vẫn chọn, copy và tìm kiếm được.
- Font được **subset**, chỉ nhúng những ký tự bạn thực sự dùng (khoảng 5-15KB mỗi độ đậm font, thay vì ~330KB).
- Hỗ trợ tiếng Việt, và các layer bị ẩn sẽ không được xuất.

Kết quả: file PDF nhẹ hơn nhiều mà chữ vẫn là chữ.

### Cài đặt

Bạn cần dùng **Figma desktop app** để import plugin từ file manifest.

1. Vào [bản release mới nhất](https://github.com/duckytheworrier/2mb-pdf-is-madness/releases/latest) và tải `2mb-pdf-is-madness-v1.0.0.zip`.
2. Giải nén vào một thư mục cố định. Figma đọc plugin từ thư mục này nên đừng xóa nó sau đó. Bạn sẽ thấy `manifest.json` và thư mục `dist`.
3. Mở Figma desktop app và mở một file thiết kế bất kỳ.
4. Vào **Menu > Plugins > Development > Import plugin from manifest...**
5. Chọn file `manifest.json` vừa giải nén.

Chạy plugin tại **Menu > Plugins > Development > 2MB PDF is madness**.

### Sử dụng

1. Chọn một hoặc nhiều frame.
2. Chạy plugin.
3. Bấm export. Bạn sẽ nhận một file PDF, mỗi frame là một trang.

### Build từ mã nguồn

```powershell
npm install
npm run build
```

Sau đó import `manifest.json` vào Figma như trên. Dùng `npm run watch` khi phát triển.

Xem [HANDOFF.md](HANDOFF.md) để biết kiến trúc và các quyết định về pipeline font.

### Quyền riêng tư

Plugin không cần truy cập mạng. Font được đóng gói sẵn và mọi thứ chạy cục bộ trong Figma.

---

## English

A Figma plugin that exports selected frames as **one small PDF with real, selectable and searchable text**.

### Why I made this

Figma's default PDF export is madness. A simple 2-page design with a bit of text can come out as a **2MB+ PDF**, because every font gets embedded in full and a lot of the content is exported as heavy vector data. Send a few of those by email or upload them to a form with a size limit, and you hit a wall.

The workaround is to flatten everything to images, but then the text is no longer selectable or searchable.

This plugin takes the middle road:

- Each page is a **raster PNG background** (the frame with text hidden).
- A **real text layer** is drawn on top, so you can still select, copy and search it.
- Fonts are **subset**, so only the glyphs you actually used are embedded (roughly 5-15KB per font weight instead of ~330KB).
- Vietnamese text works, and hidden layers are excluded.

Result: a much smaller PDF where text is still text.

### Install

You need the Figma **desktop app** to import a plugin from a manifest file.

1. Go to the [latest release](https://github.com/duckytheworrier/2mb-pdf-is-madness/releases/latest) and download `2mb-pdf-is-madness-v1.0.0.zip`.
2. Unzip it somewhere permanent. Figma reads the plugin from this folder, so don't delete it afterwards. You should see `manifest.json` and a `dist` folder.
3. Open the Figma desktop app and open any design file.
4. Go to **Menu > Plugins > Development > Import plugin from manifest...**
5. Select the unzipped `manifest.json`.

Run it from **Menu > Plugins > Development > 2MB PDF is madness**.

### Use

1. Select one or more frames.
2. Run the plugin.
3. Click export. One PDF is downloaded, with one page per frame.

### Build from source

```powershell
npm install
npm run build
```

Then import `manifest.json` into Figma as above. Use `npm run watch` while developing.

See [HANDOFF.md](HANDOFF.md) for architecture notes and the font pipeline decisions.

### Privacy

The plugin needs no network access. Fonts are bundled and everything runs locally in Figma.
