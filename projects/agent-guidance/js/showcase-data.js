/**
 * Agent-Guidance v2.1.1 Executive & HR Showcase Registry
 * 100% Offline-friendly: attaches to window.AgShowcaseData
 */
(function () {
    const UI_I18N = {
        vi: {
            back_home: "← Portfolio",
            mode_hr: "Góc nhìn HR & Quản lý",
            mode_tech: "Góc nhìn Kỹ thuật (6 MCP Tools)",
            view_repo: "GitHub ↗",
            hero_kicker: "TRÌNH DIỄN GIÁ TRỊ · GIÁM SÁT AI CỤC BỘ v2.1.1",
            hero_title: "Giữ trợ lý AI lập trình tỉnh táo suốt nhiều tuần, không chỉ vài phút",
            hero_sub: "Hệ thống giám sát 100% cục bộ bằng Rust 2024 kết hợp Code Graph + Vector DB theo từng dự án và ML Int8 ONNX cục bộ với các chốt phản biện, hoàn thành kế hoạch, đánh giá rủi ro và an toàn kiểm thử cho 8 công cụ AI.",
            kpi_reads: "Giảm dung lượng đọc mã",
            kpi_clean: "Lượt gọi sạch (kiểm chứng 227k LOC)",
            kpi_skills: "Quy chuẩn nhúng sẵn (Tự động/Thủ công)",
            kpi_ides: "100% cục bộ · Client mỏng ~15 MB",
            ba_kicker: "MÔ PHỎNG GIÁ TRỊ · DỄ HIỂU CHO NGƯỜI KHÔNG CHUYÊN IT",
            ba_title: "So sánh Trước và Sau khi có Agent-Guidance v2.1.1",
            ba_lead: "Chọn từng tình huống thực tế bên dưới để thấy rõ cách hệ thống chống ảo giác phiên dài, bảo vệ chất lượng mã nguồn và tối ưu bước đọc code.",
            gates_kicker: "6 CHỐT KIỂM SOÁT TỰ ĐỘNG",
            gates_title: "AI được dẫn dắt theo quy trình chuẩn như kỹ sư thực thụ",
            gates_lead: "Mỗi bước làm việc của AI đều đi qua cổng kiểm tra rõ ràng: phản biện trước khi làm, bám sát đến khi hoàn tất và kiểm chứng an toàn trước khi bàn giao.",
            deck_kicker: "TỔNG QUAN BẢNG ĐIỀU KHIỂN HTML",
            deck_title: "Bảng điều khiển HTML & 3 Biểu đồ mã nguồn tương tác",
            deck_caption: "Sơ đồ kiến trúc bảng điều khiển HTML nhúng sẵn (v2.1.1): 3 biểu đồ mã nguồn tương tác, thống kê lượng đọc mã đã tiết kiệm, quản lý 629 quy chuẩn AI + ML và chỉnh quy tắc không cần biên dịch lại.",
            eco_kicker: "TRIỂN KHAI CỤC BỘ ĐỒNG BỘ CHO ĐỘI NGŨ",
            eco_title: "Dùng chung 1 bộ quy chuẩn cho 8 công cụ AI phổ biến nhất",
            eco_lead: "Chạy 100% cục bộ trên Windows, macOS, Linux qua một tiến trình nền dùng chung (tự ngủ khi rảnh 60 giây) hoặc tách máy chủ ML nội bộ qua mạng LAN.",
            cta_tech: "Xem & Chạy thử 6 Công cụ Kỹ thuật (MCP) →",
            cta_note: "Dành cho Tech Lead / Hiring Manager muốn kiểm chứng payload & phản hồi v2.1.1",
            stats_saved: "TOKEN ĐỌC MÃ ĐÃ TRÁNH",
            stats_rate: "MỨC GIẢM ĐỌC MÃ",
            stats_ram: "DAEMON CỤC BỘ / MỎNG",
            stats_skills: "KHO QUY CHUẨN",
            presets_label: "KỊCH BẢN KỸ THUẬT v2.1.1 (1-CLICK)",
            tools_label: "6 CÔNG CỤ MCP v2.1.1",
            payload_label: "DỮ LIỆU ĐẦU VÀO (JSON PAYLOAD)",
            run_btn: "Chạy Mô Phỏng Tool",
            clear_btn: "Xóa Nhật Ký",
            stream_label: "KẾT QUẢ (TÓM TẮT DỄ HIỂU + PHẢN HỒI MCP)",
            before_label: "KHÔNG CÓ AGENT-GUIDANCE",
            after_label: "CÓ AGENT-GUIDANCE v2.1.1",
            takeaway_label: "Ý nghĩa với Quản lý / HR:",
            plain_note_prefix: "Giải thích dễ hiểu: "
        },
        en: {
            back_home: "← Portfolio",
            mode_hr: "HR & Management View",
            mode_tech: "Technical / MCP (6 Tools)",
            view_repo: "GitHub ↗",
            hero_kicker: "EXECUTIVE SHOWCASE · LOCAL-FIRST AI ENGINEERING SUPERVISOR v2.1.1",
            hero_title: "Keep AI Coding Agents Grounded for Weeks, Not Minutes",
            hero_sub: "A 100% local-first Rust 2024 supervisor that pairs a per-project Code Graph + Vector DB and local Int8 ONNX ML with upfront critique, plan-completion, risk, and test-safety gates across 8 AI IDEs.",
            kpi_reads: "Smaller Code-Read Payloads",
            kpi_clean: "Clean Calls (227k-LOC Verified)",
            kpi_skills: "Embedded Skills (Auto/Manual)",
            kpi_ides: "100% Local · ~15 MB Thin",
            ba_kicker: "VALUE SIMULATOR · PLAIN-LANGUAGE GUIDE",
            ba_title: "Before vs. After Agent-Guidance v2.1.1",
            ba_lead: "Select an everyday team scenario below to see how automated supervision keeps long sessions grounded, safe, and scoped honestly.",
            gates_kicker: "6 AUTOMATED CHECKPOINTS",
            gates_title: "How Every AI Task Stays Structured from Plan to Handover",
            gates_lead: "Every AI action passes clear checkpoints: challenge flawed plans upfront, finish every approved step, and verify safely before reporting done.",
            deck_kicker: "EMBEDDED HTML COMMAND DECK",
            deck_title: "HTML Command Deck & 3 Interactive Code Graphs",
            deck_caption: "Architectural overview of the embedded HTML Command Deck (v2.1.1): 3 interactive code graphs, live code-read savings analytics, AI + ML skill curation, and zero-recompile rule controls.",
            eco_kicker: "LOCAL-FIRST TEAM GOVERNANCE",
            eco_title: "One Quality Standard Across 8 Major AI Coding Assistants",
            eco_lead: "Runs 100% locally on Windows, macOS, and Linux via one shared background daemon (60s idle auto-sleep), or connects to an optional private LAN ML worker.",
            cta_tech: "Inspect 6 Live MCP Tools →",
            cta_note: "For Tech Leads & Hiring Managers: test real v2.1.1 payloads & outputs",
            stats_saved: "CODE-READ TOKENS AVOIDED",
            stats_rate: "CODE-READ PAYLOAD CUT",
            stats_ram: "LOCAL DAEMON / THIN",
            stats_skills: "EMBEDDED SKILLS",
            presets_label: "1-CLICK v2.1.1 TECHNICAL PRESETS",
            tools_label: "6 MCP TOOLS (v2.1.1 SURFACE)",
            payload_label: "TOOL INPUT (JSON PAYLOAD)",
            run_btn: "Run Tool Simulation",
            clear_btn: "Clear Stream",
            stream_label: "EXECUTION OUTPUT (HR SUMMARY + MCP JSON)",
            before_label: "WITHOUT AGENT-GUIDANCE",
            after_label: "WITH AGENT-GUIDANCE v2.1.1",
            takeaway_label: "Business / HR Impact:",
            plain_note_prefix: "Plain-language summary: "
        }
    };

    const HR_SCENARIOS = [
        {
            id: "quality_safety",
            tag: "01 · ENDURANCE & SAFETY",
            name_vi: "Chống ảo giác phiên dài & Sửa an toàn",
            name_en: "Long-Session Stability & Safe Edits",
            before_title_vi: "AI đồng ý bừa, dừng giữa chừng & sửa lặp vô tận",
            before_title_en: "AI nods along, stops mid-plan & loops blindly",
            before_points_vi: [
                "Đồng tình với yêu cầu còn thiếu sót, không phân tích rủi ro trước khi sửa tệp quan trọng.",
                "Dễ báo xong khi mới làm được một nửa danh sách hoặc quên bối cảnh sau vài ngày làm việc.",
                "Chạy nhầm lệnh kiểm thử chạm dữ liệu thật và sửa đi sửa lại hàng chục lần khi gặp lỗi."
            ],
            before_points_en: [
                "Agrees to flawed specs without flagging trade-offs, cross-feature impacts, or high-risk files.",
                "Reports done halfway through a plan or hallucinates symbol names across multi-week threads.",
                "Risks running unsafe test commands or spinning in repetitive edit-fail loops."
            ],
            before_metric_label_vi: "Rủi ro lệch hướng & lỗi lặp",
            before_metric_label_en: "Drift & loop failure risk",
            before_pct: 86,
            after_title_vi: "Phản biện trước, đánh giá rủi ro, hoàn tác 1 lệnh & ngắt 3 lần",
            after_title_en: "Upfront critique, risk scoring, rollback & 3-try breaker",
            after_points_vi: [
                "Bắt buộc phản biện và kiểm tra ảnh hưởng chéo trước khi duyệt; không cho đóng việc khi còn mục chưa xong.",
                "Chấm điểm rủi ro trước mỗi lần sửa, khóa tệp đang chỉnh, chặn lệnh kiểm thử nguy hiểm và lưu bản sao lưu hoàn tác 1 lệnh.",
                "Thực tế kiểm chứng trên dự án 40k–227k+ dòng mã: 99.6%+ lượt gọi sạch, 51/54 phiên dài không phải sửa lặp, tự ngắt sau 3 lần thử lỗi."
            ],
            after_points_en: [
                "Requires upfront critique and cross-feature impact review; blocks completion while approved checklist items remain.",
                "Scores edit risk before changes, leases active files, blocks destructive test commands, and keeps 1-command rollback snapshots.",
                "Verified on 40k–227k+ LOC repos over 5+ weeks: 99.6%+ clean calls, 51/54 long sessions with 0 retries, and automatic 3-try circuit breaking."
            ],
            after_metric_label_vi: "Độ ổn định đã kiểm chứng thực tế",
            after_metric_label_en: "Verified execution stability",
            after_pct: 99,
            takeaway_vi: "Giữ chất lượng ổn định qua nhiều tuần mà quản lý không phải rà soát lại cùng một lỗi.",
            takeaway_en: "Keeps quality steady across multi-week delivery without repeated manual rework audits.",
            pill_vi: "99.6%+ Lượt gọi sạch",
            pill_en: "99.6%+ Clean Calls"
        },
        {
            id: "cost_tokens",
            tag: "02 · CODE-READ SHIELD",
            name_vi: "Giảm dung lượng đọc mã trung thực",
            name_en: "Honest Code-Read Payload Shield",
            before_title_vi: "Quét thư mục thủ công & đọc tràn lan toàn bộ tệp lớn",
            before_title_en: "Linear scans & repeated full-file dumps",
            before_points_vi: [
                "AI phải đọc nguyên tệp hàng nghìn dòng chỉ để tìm đúng 1 hàm cần sửa.",
                "Lặp lại nhiều vòng dò tìm bằng từ khóa làm nhanh đầy bộ nhớ hội thoại.",
                "Nhiều công cụ phóng đại mức tiết kiệm toàn hóa đơn mà không nói rõ đang đo lớp nào."
            ],
            before_points_en: [
                "Reads entire multi-thousand-line files just to inspect a single function or caller.",
                "Repeats keyword scans that quickly crowd the context window.",
                "Inflated claims often confuse code retrieval savings with total conversation billing."
            ],
            before_metric_label_vi: "Dung lượng đọc mã dư thừa",
            before_metric_label_en: "Redundant code-read volume",
            before_pct: 84,
            after_title_vi: "ML tìm đúng chỗ + Đồ thị liên kết + Cắt lát AST (không bóp méo code)",
            after_title_en: "ML search + Code Graph traversal + AST slicing",
            after_points_vi: [
                "Tìm đúng điểm neo bằng ngôn ngữ tự nhiên nhờ ML cục bộ, duyệt tiếp các hàm liên kết qua Code Graph rồi chỉ trả về phần mã cần thiết.",
                "Giảm 57.7%–85.9% dung lượng đọc mã trên dự án 40k–227k+ dòng mã (qua 22,188 lượt gọi trên 10 kho mã); giữ nguyên vẹn nội dung code.",
                "Nêu rõ phạm vi: chỉ giảm ở lớp dò và đọc mã nguồn, không tính giảm câu hỏi người dùng, suy luận hay câu trả lời đầu ra."
            ],
            after_points_en: [
                "Local ML locates the target symbol from natural language, traverses linked graph edges, and slices only the relevant AST context.",
                "Cuts code-read payloads by 57.7%–85.9% across 40k–227k+ LOC repos (22,188 calls across 10 repos); returned source code stays intact.",
                "Honest scope: savings apply strictly to code retrieval payloads—not user prompts, reasoning tokens, or generated output."
            ],
            after_metric_label_vi: "Hiệu quả giảm tải đọc mã đã đo",
            after_metric_label_en: "Measured code-read reduction",
            after_pct: 86,
            takeaway_vi: "Đo lường trung thực, AI tìm đúng mã liên quan nhanh hơn và giữ cửa sổ ngữ cảnh thoáng cho các phiên dài.",
            takeaway_en: "Honest engineering metrics: faster linked-code discovery with more headroom for long sessions.",
            pill_vi: "Giảm 57.7%–85.9% Đọc mã",
            pill_en: "57.7%–85.9% Smaller Reads"
        },
        {
            id: "skills_precision",
            tag: "03 · AI + ML SKILL ROUTING",
            name_vi: "Chọn 629 quy chuẩn Tự động & Thủ công",
            name_en: "629-Skill Routing (Auto & Manual)",
            before_title_vi: "Nhồi nhét hướng dẫn rời rạc hoặc bỏ quên tiêu chuẩn",
            before_title_en: "Prompt bloat or forgotten team standards",
            before_points_vi: [
                "Dán cùng lúc hàng chục tài liệu quy chuẩn làm AI nhiễu thông tin và giảm tập trung.",
                "Mỗi thành viên nhắc nhở một kiểu khiến chất lượng mã đầu ra thiếu đồng nhất.",
                "Người dùng không có cơ chế bật/tắt linh hoạt giữa tự động và duyệt tay."
            ],
            before_points_en: [
                "Stuffing static checklists into every prompt dilutes focus and misses domain specifics.",
                "Ad-hoc prompting across engineers produces uneven code quality.",
                "No clean toggle between autonomous routing and manual confirmation."
            ],
            before_metric_label_vi: "Độ lệch chuẩn giữa các phiên",
            before_metric_label_en: "Cross-session inconsistency",
            before_pct: 79,
            after_title_vi: "ML Int8 ONNX cục bộ + AI đánh giá, toàn quyền kiểm soát thủ công",
            after_title_en: "Local Int8 ONNX ML + AI eval + full manual control",
            after_points_vi: [
                "Mô hình ML cục bộ phân tích yêu cầu ngôn ngữ tự nhiên kết hợp bối cảnh mã nguồn để xếp hạng kho 629 quy chuẩn ngay trên máy.",
                "Mặc định AI tự đánh giá và nạp đúng quy chuẩn phù hợp (tự cắt gọn ~800 token) để tiết kiệm thao tác lặp.",
                "Người dùng luôn giữ toàn quyền: chuyển sang chế độ hỏi duyệt trong Dashboard, gọi thẳng tên quy chuẩn trong câu lệnh hoặc tự chọn thủ công."
            ],
            after_points_en: [
                "Local Int8 ONNX ML matches natural-language prompts plus code context to rank 629 embedded skills on-device with zero external API keys.",
                "By default, the AI agent evaluates and loads relevant matches automatically (sliced to ~800 tokens per oversized guide).",
                "Full manual control anytime: switch to confirmation mode in the Dashboard, pin skills directly in prompts, or curate org-local standards."
            ],
            after_metric_label_vi: "Độ đồng nhất & chủ động kiểm soát",
            after_metric_label_en: "Standard alignment & user control",
            after_pct: 95,
            takeaway_vi: "Nhân sự mới vẫn áp đúng tiêu chuẩn kỹ thuật đội ngũ mà không tốn công soạn prompt dài.",
            takeaway_en: "Every contributor hits team standards without pasting massive manual prompt packs.",
            pill_vi: "629 Quy chuẩn · Tự động/Thủ công",
            pill_en: "629 Skills · Auto/Manual"
        },
        {
            id: "lightweight_rollout",
            tag: "04 · LOCAL-FIRST TEAM ROLLOUT",
            name_vi: "Chạy 100% cục bộ cho 8 IDE & Bàn giao chéo",
            name_en: "100% Local-First · 8 IDEs & Handoff",
            before_title_vi: "Nặng máy khi mở nhiều IDE & lo lộ mã lên mây",
            before_title_en: "Heavy per-window ML & cloud privacy worries",
            before_points_vi: [
                "Chạy mô hình AI riêng trong từng cửa sổ IDE ngốn hàng GB RAM khiến máy nhân viên chậm.",
                "Đổi giữa Claude Code, Cursor, Copilot hay Gemini CLI dễ đứt mạch bối cảnh.",
                "Gửi cấu trúc mã nội bộ lên dịch vụ phân tích bên thứ ba gây rủi ro bảo mật."
            ],
            before_points_en: [
                "Spawning ML runtimes inside every IDE window wastes gigabytes of RAM.",
                "Switching across Claude Code, Cursor, Copilot, or Gemini CLI loses session continuity.",
                "Uploading proprietary code indices to external analytics clouds creates security risk."
            ],
            before_metric_label_vi: "Gánh nặng tài nguyên & rủi ro dữ liệu",
            before_metric_label_en: "Resource & data-exposure overhead",
            before_pct: 83,
            after_title_vi: "Daemon dùng chung (~15 MB), theo dõi tệp sống & Zero Cloud",
            after_title_en: "Shared daemon (~15 MB), live watcher & zero cloud",
            after_points_vi: [
                "Một tiến trình nền dùng chung cho cả 8 IDE (tự ngủ sau 60 giây rảnh), chế độ mỏng ~15 MB hoặc kết nối máy chủ ML nội bộ qua mạng LAN.",
                "Bộ theo dõi tệp hệ điều hành tự cập nhật đồ thị mã nguồn theo thời gian thực và hỗ trợ bàn giao phiên làm việc giữa các IDE.",
                "100% dữ liệu, đồ thị và vector nằm hoàn toàn trên máy hoặc mạng nội bộ — không tải mã nguồn lên đám mây."
            ],
            after_points_en: [
                "One shared singleton daemon serves all 8 IDEs (60s idle auto-sleep); ~15 MB thin client optionally offloads ML to a private LAN worker.",
                "Live OS file watcher keeps code graphs synced in real time, and cross-IDE handoff preserves context when switching assistants.",
                "100% local-first privacy: every graph, vector, and session snapshot stays on your machine or LAN with zero cloud code uploads."
            ],
            after_metric_label_vi: "Độ gọn nhẹ & bảo mật nội bộ",
            after_metric_label_en: "Runtime lightness & local privacy",
            after_pct: 97,
            takeaway_vi: "Triển khai an toàn cho doanh nghiệp nhạy cảm dữ liệu mà không bị khóa vào một hãng AI duy nhất.",
            takeaway_en: "Safe for security-sensitive teams without locking into a single AI IDE vendor.",
            pill_vi: "100% Cục bộ · ~15 MB Mỏng",
            pill_en: "100% Local · ~15 MB Thin"
        }
    ];

    const CONTROL_GATES = [
        { step_vi: "1. Khởi tạo, Kiến trúc & Lối đi nhanh", step_en: "1. Kickoff, Blueprint & Fast-Path", tool: "task_pipeline", desc_vi: "Nhận diện kiến trúc và ngưỡng độ gắn kết thích ứng theo dự án ngay lượt đầu, hỗ trợ lối đi nhanh cho sửa nhỏ và xếp hạng 629 quy chuẩn bằng ML.", desc_en: "Detects architecture and project-adaptive cohesion on Turn 1, offers a Minor Task Fast-Path, and ranks 629 standards with local ML." },
        { step_vi: "2. Nạp 629 quy chuẩn (Tự động/Thủ công)", step_en: "2. Skill Selection (Auto/Manual)", tool: "select_skills", desc_vi: "Mặc định AI tự chọn các quy chuẩn khớp nhất (tự cắt gọn ~800 token), hoặc chuyển sang chế độ hỏi duyệt thủ công ngay trên Dashboard.", desc_en: "Auto-loads top relevant standards by default (~800-token task slice) or switches to manual confirmation mode in the Dashboard." },
        { step_vi: "3. ML cục bộ, An toàn test & CI", step_en: "3. Local ML, Test Safety & CI", tool: "guidance", desc_vi: "Tìm kiếm Int8 ONNX + xếp hạng chéo ngay trên máy, chặn lệnh kiểm thử chạm dữ liệu thật, kiểm chứng bằng chứng thật và chạy kiểm tra độc lập trong CI.", desc_en: "Runs local Int8 ONNX + Cross-Encoder search, blocks unsafe/prod test targets, demands empirical proof, and exposes a standalone CI check." },
        { step_vi: "4. Đồ thị mã nguồn & Đọc mã gọn", step_en: "4. Code Graph & Read Shield", tool: "project_context", desc_vi: "Kết hợp Code Graph + Vector DB riêng từng dự án, tìm kiếm lai 6 bước, duyệt các tệp liên kết và cắt lát AST giúp giảm 57.7%–85.9% dung lượng đọc mã.", desc_en: "Per-project Code Graph + Vector DB with 6-stage hybrid ML search, linked traversal, and AST slicing cutting code-read payloads 57.7%–85.9%." },
        { step_vi: "5. Phản biện, Rủi ro, Sao lưu & Ngắt lỗi", step_en: "5. Critique, Risk, Rollback & Breaker", tool: "workflow_gate", desc_vi: "Buộc phản biện và hoàn tất mọi mục kế hoạch, chấm điểm rủi ro trước khi sửa, khóa tệp đang chỉnh, hoàn tác 1 lệnh và ngắt mạch sau 3 lần lỗi.", desc_en: "Enforces upfront critique and full plan completion, scores pre-edit risk, leases files, saves 1-command rollback snapshots, and trips at 3 fails." },
        { step_vi: "6. Ghi nhớ & Bàn giao chéo IDE", step_en: "6. Memory & Cross-IDE Handoff", tool: "session_continuity", desc_vi: "Lưu bài học dự án, đối soát thay đổi từ snapshot thật và tạo tóm tắt bàn giao gọn giữa 8 công cụ AI khác nhau.", desc_en: "Persists pinned learnings, real snapshot diffs, and crisp handover briefs across all 8 supported AI coding IDEs." }
    ];

    const DASHBOARD_HIGHLIGHTS = [
        { title_vi: "3 Biểu đồ mã nguồn tương tác thời gian thực", title_en: "3 Interactive Code Graphs (Live Sync)", desc_vi: "Bản đồ cụm phụ thuộc 2D, cấu trúc kiến trúc 3D và biểu đồ gom cạnh vòng tròn tự đồng bộ theo bộ theo dõi tệp hệ điều hành.", desc_en: "2D dependency clusters, 3D architectural topology, and radial edge bundling synced live via the OS file watcher." },
        { title_vi: "Thống kê lượng đọc mã minh bạch (24H / 7D / 30D / ALL)", title_en: "Transparent Code-Read Analytics (24H / 7D / 30D / ALL)", desc_vi: "Đối chiếu lượng token đọc mã gốc so với sau khi cắt lát AST và theo dõi độ trễ của từng công cụ theo dự án.", desc_en: "Compares raw vs. AST-sliced code-read payloads and per-tool latency across registered local repositories." },
        { title_vi: "Bật/tắt Tự động chọn quy chuẩn (/#rules)", title_en: "Live Micro-Rules & Auto/Manual Toggle (/#rules)", desc_vi: "Chuyển nhanh giữa tự động nạp quy chuẩn và xác nhận thủ công, hoặc chỉnh nhắc nhở theo dự án ngay trên trình duyệt.", desc_en: "Toggle between Auto Skill Selection and Manual Confirmation, or tune project rules directly in the browser." },
        { title_vi: "Quản trị & Thử khớp 629 quy chuẩn (/#skills)", title_en: "629-Skill Catalog & ML Matcher (/#skills)", desc_vi: "Duyệt kho quy chuẩn, thử nghiệm điểm khớp ML Int8 ONNX cục bộ, bổ sung tài liệu nội bộ hoặc ẩn mục không dùng.", desc_en: "Browse standards, test local Int8 ONNX ML matching, add org-specific skills, or disable unused entries." }
    ];

    const SUPPORTED_IDES = [
        "Antigravity IDE", "Claude Code & Desktop", "Cursor", "GitHub Copilot (VS Code)",
        "Google Gemini CLI", "Windsurf", "OpenCode", "Codex", "100% Local-First", "Singleton Daemon / LAN Worker"
    ];

    window.AgShowcaseData = { UI_I18N, HR_SCENARIOS, CONTROL_GATES, DASHBOARD_HIGHLIGHTS, SUPPORTED_IDES };
})();
