---
description: Bước 2 - code một tính năng theo plan đã duyệt (tdd, chạy test liên quan, cập nhật docs), xuất plan và handoff ra HTML
argument-hint: <đường dẫn plan, ví dụ docs/plans/YYYY-MM-DD-<tên>.md>
---

Plan cần làm: $ARGUMENTS. Nếu để trống thì lấy plan mới nhất trong `docs/plans/` có `Trạng thái: đang dở`, không có thì plan mới nhất có `Trạng thái: đã duyệt`.

Đây là bước 2 trong 3 bước: `/plan-feature` → `/implement <plan>` → `/review-impl <plan>`.

Trước khi bắt đầu, đọc plan, các ADR mà plan link tới, file nguồn của mockup (`docs/design/mockups/`), `CLAUDE.md`, `PRODUCT.md`, `DESIGN.md`, file token, `docs/structure.md`, `docs/coding-standards.md` và `docs/handoff.md` (file nào chưa có thì bỏ qua).

**Cách hỏi user:** mọi câu hỏi (phỏng vấn, chọn phương án, duyệt, xác nhận) đều hỏi bằng tool `AskUserQuestion` theo cách `CLAUDE.md` ghi, không viết câu hỏi thành văn bản rồi chờ (chỉ hỏi bằng chữ khi session không có tool này).

**Ghi quyết định bằng ADR:** quyết định quan trọng chốt trong lúc code thì ghi ADR ngay, theo mẫu trong `.claude/commands/plan-feature.md`.

**Trình duyệt:** UAT dùng trình duyệt có sẵn của Claude (tool `mcp__Claude_Browser__*`). User muốn chạy trên Chrome thật của mình thì dùng Claude in Chrome (tool `mcp__claude-in-chrome__*`). Trình duyệt đang dùng không chạy được thì báo user và hỏi bằng `AskUserQuestion` trước khi chuyển sang cái còn lại, không tự đổi. Cách mở app theo stack:
- **HTML:** chạy lệnh Dev trong `CLAUDE.md` rồi vào địa chỉ localhost mà log của nó in ra (`npm run dev`, mặc định `http://localhost:5173`), cho cả UAT lẫn so UI.
- **Go + Wails, UAT:** chạy `wails3 task run:server` rồi mở `http://localhost:8080`, ở đó frontend gọi được về Go qua binding. Đây là bản đã build, nên sửa code thì dừng và chạy lại lệnh này.
- **Go + Wails, so UI bằng `?state=`:** chạy dev server của Vite (`npm --prefix frontend run dev`) rồi mở `http://localhost:9245`, vì fake chỉ bật khi dev. `wails3 dev` đang chạy thì cổng này đã có sẵn: dùng luôn, không bật thêm.
- **Go + Wails, kịch bản cần cửa sổ, hộp thoại chọn file, menu hoặc tray của hệ điều hành:** không chạy được trên trình duyệt. Kiểm trên cửa sổ `wails3 dev`; không tự thao tác được cửa sổ đó thì nhờ user làm và ghi kết quả user báo.

Cách chụp để so UI nằm ở mục "So UI với mockup" cuối file này.

**Ai chốt:** như ghi trong `.claude/commands/plan-feature.md`. Agent tự chốt điểm kỹ thuật nảy sinh khi code, thêm dòng vào bảng quyết định của plan (ADR nếu quan trọng). Điều chạm tới nghiệp vụ, giao diện, dữ liệu hoặc phạm vi thì hỏi user.

**Giới hạn số lần sửa:** một lần sửa là một lần đổi code rồi chạy lại để kiểm. Cùng một lỗi (một test, một kịch bản UAT hoặc một section UI) mà sửa 3 lần chưa xong thì dừng lỗi đó, hoàn tác phần sửa thử không có ích, và ghi vào mục `## Lỗi chưa xong` của plan: cách tái hiện, các hướng đã thử và kết quả từng hướng. Rồi hỏi user bằng `AskUserQuestion`: thử hướng khác (nêu hướng đó, được thêm 3 lần), để lại sau, hay đổi plan; ghi lựa chọn của user vào cùng mục đó. Không nới test, bỏ test hay hạ tiêu chuẩn để lỗi biến mất.

## 1. Kiểm tra plan
- Theo `Trạng thái` ở đầu plan:
  - `đã duyệt`: bắt đầu làm; bước nào đã có dấu `[x]` (plan được duyệt lại giữa chừng) thì không làm lại.
  - `đang dở`: làm tiếp từ bước chưa có dấu `[x]` và các mục còn lại ghi trong plan.
  - `đang soạn`, `chờ duyệt`, hoặc không tìm thấy plan: dừng lại và gợi ý `Bước kế tiếp: /plan-feature <tính năng>`.
  - `đã code`, `đã review`: dừng lại và gợi ý `/review-impl <plan>` hoặc `/plan-feature <phần làm thêm>`.
- Plan thiếu thông tin để code (file theo layer, danh sách test, kịch bản UAT) thì tự bổ sung phần kỹ thuật vào plan. Thiếu nghiệp vụ, giao diện hoặc kịch bản UAT thì hỏi user bằng `AskUserQuestion`: chốt và bổ sung plan ngay, hay quay về `/plan-feature`.
- Có thay đổi chưa commit không phải của tính năng này thì hỏi user bằng `AskUserQuestion` trước khi bắt đầu. User để nguyên không commit thì ghi các file đó vào mục `## Thay đổi có sẵn` của plan, để `/review-impl` không tính vào tính năng. Không hỏi về file do `/plan-feature` vừa tạo hoặc sửa (mọi file trong `docs/`, `PRODUCT.md`, `DESIGN.md`, file token, ảnh trong thư mục asset) và code đang làm dở của chính plan này.
- Project có git thì ghi commit hiện tại vào đầu plan (`Commit gốc: <hash>`) trước khi code, để `/review-impl` xem đúng phần đã đổi bằng `git diff <hash>`. Plan đã có `Commit gốc` (làm tiếp) thì giữ nguyên, vì ghi đè sẽ làm `/review-impl` bỏ sót phần đã code trước đó.
- Trước lần sửa code đầu tiên, so danh sách file và các bước trong plan với code hiện tại, vì code có thể đã đổi từ lúc duyệt plan: file còn đó không, đã đổi tên hay chuyển chỗ chưa, interface plan dựa vào còn đúng không, có phần nào đã được làm rồi không. Khác thì tự cập nhật plan, ghi một dòng `Cập nhật YYYY-MM-DD: <đổi gì, vì sao>` và làm tiếp. Chỉ hỏi user khi chỗ khác đó làm đổi nghiệp vụ, giao diện, dữ liệu hoặc phạm vi.
- Chạy test hiện có của các package hoặc component sắp sửa. Test nào đã đỏ từ trước thì ghi riêng vào mục `## Test đỏ trước khi code` của plan, không tính là lỗi của tính năng và không tự sửa nếu plan không yêu cầu. Không có test đỏ thì vẫn ghi mục đó là `không có`. Plan đã có mục này từ trước thì giữ danh sách đã ghi, không ghi lại, vì test đỏ lúc này có thể do phần code dở.
- Kiểm xong thì đổi đầu plan thành `Trạng thái: đang dở`, để session đứt giữa chừng vẫn làm tiếp được.

## 2. Làm
- Code theo các bước trong plan, dùng skill `tdd` (mattpocock): viết test trước, chạy cho đỏ, code cho xanh, rồi refactor. Happy path viết integration test, edge case viết unit test, đúng danh sách test trong plan.
- Code xong mỗi phần (một bước trong plan) thì chạy ngay các test liên quan tới phần đó: unit test và integration test của package hoặc component vừa sửa (lệnh test ở `CLAUDE.md`, giới hạn vào phần vừa sửa; ví dụ Go + Wails: `go test -tags=integration ./internal/<package>/...` (có tag mới chạy cả integration test), `npm --prefix frontend test -- <file>`; HTML: `npm test -- <file>`). Test xanh rồi mới sang phần kế tiếp (trừ test đã đỏ từ trước, và lỗi đã dừng theo "Giới hạn số lần sửa" mà user chọn để lại sau), và đánh dấu `[x]` bước đó trong plan.
- Tuân thủ `CLAUDE.md`, `docs/structure.md`, `docs/coding-standards.md`, `DESIGN.md` và file token. UI phải khớp artifact đã duyệt trong plan (cách làm gọn: giữ nguyên bố cục đang có).
- Thư viện đã ghi trong plan được duyệt thì cài bằng package manager của project, không hỏi lại. Cần thêm thư viện ngoài plan thì tự chọn theo quy tắc research trong `CLAUDE.md`, ghi vào bảng quyết định và ADR rồi cài. Cài công cụ vào máy (ngoài project) thì vẫn hỏi user trước.
- Thêm, đổi tên hoặc xóa thư mục thì cập nhật `docs/structure.md`.
- Icon dùng bộ ghi trong `DESIGN.md`; `DESIGN.md` chưa ghi bộ icon thì quay về `/plan-feature`. Project chưa cài package của bộ đó thì cài bằng package manager của project; import từng icon để bản build chỉ có icon được dùng. Illustration và ảnh chỉ dùng file có sẵn trong thư mục asset và có dòng trong `docs/credits.md`; cần ảnh mới thì quay về `/plan-feature`.
- Không sửa `DESIGN.md` và không thêm token mới trong bước này: chỉ đọc và làm theo. UI chỉ dùng token đã có trong file token. Cần màu, font, spacing hay component chưa có trong `DESIGN.md`, hoặc cần đổi design vì lý do khác, thì làm theo "Quay về `/plan-feature`" cuối bước này.
- So UI đã code với mockup theo mục "So UI với mockup" cuối file này. Đầu plan ghi `So UI: không` thì bỏ qua. Lệch "code sai" thì sửa luôn, trong giới hạn 3 lần ở trên. Section xin ngoại lệ (ví dụ chữ thật thay chữ mẫu) thì gom lại hỏi user một lần bằng `AskUserQuestion` và ghi lý do, không tự duyệt. Ghi bảng điểm vào mục `## UI parity` của plan.
- Đối chiếu thêm màu, chữ, khoảng cách với `DESIGN.md` và file token, và chạy `impeccable detect` trên các file UI vừa sửa.
- Code thấy plan sai hoặc thiếu về nghiệp vụ, giao diện, dữ liệu hoặc phạm vi thì không tự đổi. Cần đổi design thì quay về `/plan-feature`. Cần đổi nghiệp vụ, dữ liệu hoặc phạm vi thì hỏi user bằng `AskUserQuestion`, ghi ADR, sửa plan và xuất lại HTML rồi mới làm tiếp. Chỉ sai về kỹ thuật (layer, file, interface, thư viện) thì tự chốt, sửa plan, ghi ADR nếu quan trọng, rồi làm tiếp.
- Không chạy toàn bộ test trong bước này. Trước khi sang UAT, chạy lại các test liên quan tới mọi phần đã sửa của tính năng, gồm cả test của package hoặc component gọi tới phần vừa sửa, và báo kết quả thật. Test đỏ thì nói rõ. Toàn bộ test chạy ở `/review-impl`.
- **Quay về `/plan-feature`:** hỏi user bằng `AskUserQuestion` trước (nêu điều cần đổi và vì sao). User đồng ý thì ghi điều cần đổi vào mục `## Cần đổi` của plan, đổi đầu plan thành `Trạng thái: đang soạn` kèm `Bước tiếp theo: <bước của /plan-feature phải làm lại>`, rồi dừng và gợi ý `Bước kế tiếp: /plan-feature <tính năng>`. User không đồng ý thì làm bằng token và component đã có, và ghi lựa chọn đó vào bảng quyết định. `DESIGN.md`, file token và mockup chỉ được đổi ở đó, cùng một lúc, để ba nơi luôn khớp nhau.

## 3. UAT tự động bằng trình duyệt
- Mở app bằng trình duyệt (xem mục Trình duyệt) và đi lần lượt từng kịch bản UAT trong plan: bấm, gõ phím, kiểm kết quả trên màn hình, chụp ảnh làm bằng chứng. Ảnh lưu vào `docs/plans/<tên-plan>-uat/<kịch-bản>.png`: màn hình mở được bằng URL thì chụp bằng `impeccable shot <url> --viewport <rộng>x<cao> --out .impeccable/review/uat/<kịch-bản>` (`--out` là thư mục), rồi chép ảnh `<rộng>x<cao>.png` trong đó thành file PNG trên. Màn hình chỉ tới được sau khi bấm mà trình duyệt không lưu được ảnh ra file thì ghi lại điều đã thấy, không bịa ảnh.
- Ghi kết quả từng kịch bản (đạt hoặc không đạt, kèm đường dẫn ảnh) vào mục `## UAT YYYY-MM-DD` trong plan.
- Kịch bản không đạt thì sửa, thêm test bắt được lỗi đó, chạy các test liên quan, rồi chạy lại kịch bản, trong giới hạn 3 lần ở trên. Sửa chạm tới UI thì so lại section đó với mockup.
- Chỉ đưa user những kịch bản trình duyệt không tự kiểm được (hộp thoại hệ thống, cấp quyền của hệ điều hành, menu của app desktop, kéo thả file từ máy…), kèm các bước để tự thử.

## 4. Tự soát một lượt
Đọc lại toàn bộ thay đổi: `git diff <Commit gốc>` và các file mới trong `git status` (không có git thì các file trong plan). Tìm: mục trong plan chưa làm, file thừa, code không ai gọi, log để debug còn sót, dữ liệu fake lọt vào bản build.
- Lỗi nằm trong phạm vi plan thì sửa một lượt, rồi chạy lại các test liên quan và kịch bản UAT bị ảnh hưởng. Sửa chạm tới UI thì so lại section đó.
- Việc ngoài phạm vi thì không sửa, ghi vào mục `## Việc để sau` của plan.
- Chỉ soát một lượt, không lặp lại. Review kỹ là việc của `/review-impl`.

## 5. Kết thúc
- Dừng mọi server do lần chạy này bật (dev server, và `wails3 task run:server` với Go + Wails); server user đã bật từ trước thì để nguyên.
- Mọi bước đã làm, và lỗi còn trong `## Lỗi chưa xong` (nếu có) đều được user chọn để lại sau, thì đổi đầu plan thành `Trạng thái: đã code`. Còn bước chưa làm thì giữ `đang dở` và ghi việc còn lại. Kiểm tra mọi quyết định quan trọng của tính năng đã có ADR. Cập nhật `docs/handoff.md`, rồi xuất plan (bản cuối), handoff và ADR mới của tính năng (kể cả ADR ghi ở `/plan-feature`) ra HTML bằng skill `md-document-html`. Xuất ADR thì xử lý front matter như `CLAUDE.md` ghi.
- Kết thúc bằng gợi ý bước kế tiếp, ghi đúng đường dẫn plan:
  `Bước kế tiếp: /review-impl docs/plans/YYYY-MM-DD-<tên-tính-năng>.md` (plan còn `đang dở` thì gợi ý `/implement` với cùng đường dẫn)

---

## So UI với mockup
Mục này dùng chung cho `/implement` và `/review-impl`, và là ghi chú dự án của skill `verify-ui`. Đọc `.claude/skills/verify-ui/SKILL.md` và `references/ui-parity.md` của nó trước lần so đầu (project không cài thì dùng bản của session). `<skill>` là thư mục đó, `<work>` là thư mục làm việc skill quy định. Cách tách section, 7 tiêu chí, thang điểm và bảng điểm theo skill; những điểm sau thì theo mục này:

- **Cách chạy skill:** kiểu "có hỏi", với ba điểm khác: không hỏi trước khi sửa (`/implement` sửa luôn lệch "code sai", `/review-impl` bước 1 không sửa), ngoại lệ gom lại hỏi một lần, và chấm xong thì để server chạy tiếp cho UAT (Go + Wails: UAT dùng server khác, xem mục "Trình duyệt").
- **Phạm vi:** mọi trạng thái, nền và cỡ cửa sổ ghi trong plan. Mỗi dòng bảng điểm là một section của một trạng thái ở một nền, ghi nền vào cột Trạng thái, ví dụ `lỗi · dark`. Section đạt từ 95 trở lên, với Copy và Trạng thái đều 100. Không kết luận từ ảnh cả màn hình.
- **Dữ liệu:** mở app bằng `?state=<trạng-thái>&theme=<nền>` với dữ liệu mẫu như plan ghi. Đây là cách dựng trạng thái chính thức của project, thay cho quy tắc "không mock trong app" và lượt seed dữ liệu của skill. Các fake này chỉ bật khi dev; luồng thật do integration test và UAT kiểm.
- **Mockup:** lấy từ file nguồn `docs/design/mockups/<màn-hình>.html`, không chụp trang artifact trên claude.ai vì trang đó cần đăng nhập. Script đo chỉ nhận đường dẫn file, không nhận `?state=`, nên với mỗi bộ trạng thái, nền và cỡ cửa sổ, chép mockup thành `<work>/canvas/<màn-hình>.<trạng-thái>-<nền>-<rộng>x<cao>.html` và chèn ngay sau thẻ `<head>`:
  ```html
  <script>history.replaceState(null, "", "?state=<trạng-thái>&theme=<nền>")</script>
  ```
  rồi đo:
  ```
  node <skill>/scripts/measure-artboard.mjs <work>/canvas/<màn-hình>.<trạng-thái>-<nền>-<rộng>x<cao>.html <work>/ref --width <rộng> --height <cao>
  ```
  Mở ảnh ra xem đã đúng trạng thái và nền chưa rồi mới chấm. Không sửa file mockup gốc.
- **App:** chụp bằng `impeccable shot "<địa-chỉ-localhost>/?state=<trạng-thái>&theme=<nền>" --viewport <rộng>x<cao> --out <work>/app/<màn-hình>.<trạng-thái>-<nền>-<rộng>x<cao>`; ảnh là `<rộng>x<cao>.png` trong thư mục đó. Mở cùng địa chỉ bằng trình duyệt của Claude ở cùng cỡ cửa sổ để đọc vùng (`getBoundingClientRect()`), chữ và style (`getComputedStyle()`) của từng section.
- **Ảnh so:** mỗi section một ảnh.
  ```
  node <skill>/scripts/crop-compare.mjs --ref <work>/ref/<màn-hình>.<trạng-thái>-<nền>-<rộng>x<cao>.png --ref-find "<chữ, path hoặc role>" --app <work>/app/<màn-hình>.<trạng-thái>-<nền>-<rộng>x<cao>/<rộng>x<cao>.png --app-rect <x,y,w,h> --app-width-pt <rộng> --label "<section> · <trạng-thái> · <nền>" --out <work>/compare/<số>-<section>.png
  ```
- **Máy không phải macOS, hoặc không có Google Chrome hay skill `verify-ui`:** chụp cả mockup (`file://<đường-dẫn-tuyệt-đối-của-project>/docs/design/mockups/<màn-hình>.html?state=<trạng-thái>&theme=<nền>`) lẫn app bằng `impeccable shot`, mở hai ảnh và chấm bằng mắt từng section theo cùng 7 tiêu chí (bố cục, khoảng cách, màu và token, chữ, thành phần, copy, trạng thái), mỗi tiêu chí 100, 90, 50 hoặc 0. Ghi trên bảng điểm là chấm bằng mắt.
- **Trạng thái plan ghi là so bằng mắt:** mở bằng trình duyệt ở cùng cỡ cửa sổ, so từng section và ghi rõ là so bằng mắt. Không tự thêm trạng thái vào danh sách này; trạng thái nào không mở được bằng `?state=` thì hỏi user bằng `AskUserQuestion`.
- **Sửa và dừng:** `/implement` sửa lệch "code sai" theo giới hạn 3 lần của command, thay cho giới hạn 2 vòng và luật "cùng một lệch vẫn còn sau một lần sửa" của skill. `/review-impl` bước 1 chỉ chấm và báo cáo, không sửa. Sửa làm section khác tụt điểm thì hoàn tác.
