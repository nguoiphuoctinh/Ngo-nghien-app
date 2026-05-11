# Daily Operations

## Daily Fast Mode

1. Quét `assets/source-watchlist.json`.
2. Chạy trend scan nhanh từ X + Google News AI.
3. Tạo radar 10-15 tin.
4. Chấm nhanh và shortlist 5-8 tin.
5. Chỉ expand context cho shortlist.
6. Chọn 5-6 tin final.
7. Ghi tất cả vào `raw-context.md`.

## Selection Heuristics

Ưu tiên tin vừa đúng vừa đáng kéo mắt. Không chọn một tin chỉ vì đủ nguồn nếu nó
kém hấp dẫn hơn các tin cùng ngày. Khi user đưa radar hoặc danh sách tin, vẫn
phải review lại độ hấp dẫn, độ mới, độ trùng với bài đã đăng trước đó và độ chắc
của nguồn.

Tier cao nên ưu tiên:

- Big Tech hoặc frontier lab
- model launch hoặc product launch/update rõ ràng
- browser/agent workflow, coding agent, shopping agent hoặc assistant mới
- revenue, ARR, funding, valuation hoặc M&A có số liệu lớn
- security incident có số liệu cụ thể như downloads, CVE, affected users
- policy/safety issue có nguồn official hoặc ảnh hưởng trực tiếp tới frontier AI

Nhóm tin thường được ưu tiên:

- model launch
- product launch/update
- pricing/API change
- funding/M&A
- policy/safety/security issue
- concrete metrics or dates

Với claim quá lớn hoặc dễ gây hiểu nhầm:

- phải verify bằng nguồn chính hoặc nhiều nguồn uy tín trước khi đưa vào final
- không viết như deal đã chốt nếu nguồn chỉ nói offer, talks, reportedly hoặc under consideration
- ví dụ: có thể viết headline `Anthropic được định giá 900 tỷ đô`, nhưng context
  phải nói rõ là đang nhận/cân nhắc funding offer quanh mốc này nếu chưa có deal
  xác nhận
- nếu đã đăng trước đó, loại khỏi final hoặc chỉ giữ làm context phụ khi thật cần

## Context Standard

Mỗi tin final nên có:

- official source
- 1-3 nguồn phụ tốt
- fact chính
- số liệu hoặc tên model / ngày / feature cụ thể nếu có
- 1 câu giải thích vì sao đáng chú ý

## QA Standard

Không publish nếu:

- thiếu source chính
- context quá mỏng
- visual lỗi
- Telegram caption vượt target nếu intended single-photo mode

## Lean Artifact Rule

Không tạo thêm radar/source packet/QA riêng nếu không cần debug.
