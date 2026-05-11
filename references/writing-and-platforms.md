# Writing and Platforms

## Ngó Nghiên Writing Style

- fact-first
- nhiều thông tin hơn insight
- ngắn hơn bài phân tích
- tránh mở bài dài
- tránh thesis lớn gượng ép

## Item Shape

Mỗi item nên theo form:

- headline trực tiếp
- Facebook: 1-2 đoạn văn, mỗi đoạn 2-3 câu ngắn
- Telegram: 1 headline + 1-2 câu fact/context nén gọn
- đoạn đầu nêu sự kiện, nguồn, fact chính
- đoạn sau giải thích bối cảnh, lợi thế, tác động hoặc vì sao đáng chú ý

## News Title Rules

Headline cho caption và visual phải là câu tin tức tự nhiên, nói thẳng
`chuyện gì xảy ra`, không dùng kiểu nhãn kỹ thuật, nội bộ ngành hoặc headline
quá cụt. Ưu tiên tiếng Việt báo chí, dễ hiểu với độc giả phổ thông: chủ thể rõ,
động từ rõ, kết quả cụ thể.

Headline có thể hấp dẫn hơn phần thân bài, nhưng phần thân bài phải giải thích
đúng mức chắc chắn của claim. Nếu deal, funding, valuation, launch hoặc benchmark
chưa được xác nhận là đã chốt, headline có thể nêu góc nóng, nhưng body phải nói
rõ đó là offer, đàm phán, report hoặc chưa phải public launch.

Ưu tiên:

- `Anthropic được định giá 900 tỷ đô`
- `Repo OpenAI giả phát tán malware`
- `Meta giới thiệu AI mua sắm trên Instagram`
- `Codex chạy trực tiếp trong Chrome`
- `Xem quảng cáo khi dùng ChatGPT`
- `GPT-5.5 là model mặc định của ChatGPT`
- `Chính phủ Mỹ được test trước AI`
- `Đưa AI vào hạ tầng Quốc Phòng`
- `Anthropic lập công ty AI mới`
- `xAI tung Grok 4.3`

Tránh:

- `Valuation được nhắc quanh $900B`
- `Muse Spark nhắm agent shopping`
- `Codex chạy native`
- `Fake OpenAI repo phát tán malware`
- `GPT-5.5 Instant thành mặc định`
- `Mỹ test model trước phát hành`
- `AI vào classified networks`
- `Claude vào finance + thêm compute`
- `Grok 4.3 đánh vào giá API`

Facebook weekly recap nên cân độ dài giữa các item. Nếu một tin có nhiều lớp
context, nén thành 1 block gọn và không để nó dài gấp đôi các tin còn lại.

## Platform Split

### Facebook

- dài hơn Telegram, giàu thông tin hơn, đọc như bản tin ngắn
- mỗi tin 1-2 đoạn văn; mỗi đoạn 2-3 câu ngắn
- đoạn 1 nêu sự kiện, nguồn, ngày/số liệu/tên sản phẩm nếu có
- đoạn 2 nêu bối cảnh, lợi thế, tác động hoặc vì sao đáng chú ý
- tránh viết mỗi item thành một đoạn dài liền mạch
- tránh giọng note nội bộ như `Ý chính:` hoặc `Phần đáng chú ý:`
- văn phong báo chí: rõ, thẳng, nhiều thông tin hơn nhận định

### Telegram

Có 2 mode:

- `single-photo`: caption ảnh nên nằm trong khoảng **850-1000 visible characters**
- `long-text-after-facebook`: đăng text dài gần Facebook, không kèm ảnh, có link Facebook ở cuối
- `linked-preview`: đăng text dài gần Facebook, có preview ảnh qua link ẩn trên
  một dấu `.` trong title

Rule chung:

- ưu tiên giữ số liệu, ngày, tên model, tên công ty
- bớt lời dẫn dư
- single-photo dùng HTML caption file `telegram-caption.html`
- long-text-after-facebook lấy từ `facebook-caption.md`, có thể nén nhẹ nếu vượt
  giới hạn Telegram message
- footer long-text phải là `Đọc thêm: Ngó Nghiên Fanpage » (<facebook_post_url>)`
- linked-preview dùng HTML: title và heading từng tin bọc `<b>`, link ảnh gắn vào
  dấu `.` trong dòng title, footer Facebook là hyperlink

## Upside/Coin98 Learnings

Học cấu trúc, không copy văn phong:

- item rhythm rõ
- headline rõ ràng
- fact packet sạch
- số liệu/tên riêng đặt đúng chỗ
